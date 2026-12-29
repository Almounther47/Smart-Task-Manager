/**
 * Task hooks with React Query: loading/error states plus optimistic
 * mutations — the UI updates instantly and rolls back with an error
 * toast if the backend rejects the change.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { taskApi, type TaskFilters } from '../lib/taskApi';
import { getActivityLogs } from '../lib/supabaseApi';
import { useAuthStore } from './useAuth';
import type { Task } from '../types';

const TASKS_KEY = 'tasks';

function useUserId(): string {
  const user = useAuthStore((s) => s.user);
  if (!user) throw new Error('useTasks requires a signed-in user');
  return user.id;
}

/** All active (non-deleted) top-level tasks for the signed-in user or workspace. */
export function useTasks(filters?: TaskFilters) {
  const userId = useUserId();
  return useQuery({
    queryKey: [TASKS_KEY, userId, filters?.workspaceId ?? 'personal', filters?.includeSubtasks ?? false, 'active'],
    queryFn: () => taskApi.list(userId, { includeDeleted: false, ...filters }),
  });
}

/** Trashed tasks. */
export function useTrashedTasks() {
  const userId = useUserId();
  return useQuery({
    queryKey: [TASKS_KEY, userId, 'trashed'],
    queryFn: () => taskApi.list(userId, { includeDeleted: true }),
  });
}

/** Subtasks of a parent, fetched on demand (expanded card only). */
export function useSubtasks(parentId: string | null) {
  return useQuery({
    queryKey: [TASKS_KEY, 'subtasks', parentId],
    queryFn: () => taskApi.listSubtasks(parentId!),
    enabled: parentId !== null,
  });
}

function useInvalidate() {
  const queryClient = useQueryClient();
  const userId = useAuthStore((s) => s.user?.id);
  return () => {
    if (!userId) return;
    queryClient.invalidateQueries({ queryKey: [TASKS_KEY, userId] });
    // Profile XP/streak and analytics also change on task updates
    queryClient.invalidateQueries({ queryKey: ['profile', userId] });
    queryClient.invalidateQueries({ queryKey: ['analytics', userId] });
    queryClient.invalidateQueries({ queryKey: ['activity-logs'] });
  };
}

export function useCreateTask() {
  const userId = useUserId();
  const invalidate = useInvalidate();

  return useMutation({
    mutationFn: (input: Partial<Task>) => taskApi.create({ ...input, user_id: userId }),
    onSuccess: () => invalidate(),
    onError: () => toast.error('Could not create the task. Please try again.'),
  });
}

export function useUpdateTask() {
  const invalidate = useInvalidate();

  return useMutation({
    mutationFn: ({ taskId, updates }: { taskId: string; updates: Partial<Task> }) =>
      taskApi.update(taskId, updates),
    onSuccess: () => invalidate(),
    onError: () => toast.error('Could not save the change. Reverted.'),
  });
}

/**
 * Completion is optimistic: the checkbox flips and the XP toast fires
 * before the backend confirms. Recurring tasks spawn their next
 * occurrence on completion.
 */
export function useToggleTask() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidate();

  const markDoneLocally = (task: Task) => {
    // Optimistically flip every cached task list the task appears in
    queryClient.setQueriesData<Task[]>({ queryKey: [TASKS_KEY] }, (old) =>
      old?.map((t) =>
        t.id === task.id ? { ...t, status: 'done', completed_at: new Date().toISOString() } : t,
      ),
    );
  };

  return useMutation({
    mutationFn: async (task: Task) => {
      if (task.status === 'done') {
        await taskApi.reopen(task.id);
        return { task, completed: false, earlyBonus: false };
      }
      markDoneLocally(task);
      const updated = await taskApi.complete(task.id);
      // +20 bonus when finished on/before the due date
      const earlyBonus =
        Boolean(task.due_date) &&
        Boolean(updated.completed_at) &&
        task.due_date !== null &&
        updated.completed_at !== null &&
        updated.completed_at.slice(0, 10) <= task.due_date;
      // Recurring: queue the next occurrence with its due date advanced
      if (task.is_recurring && task.recurrence_rule && task.due_date) {
        const next = new Date(task.due_date + 'T00:00:00');
        if (task.recurrence_rule === 'daily') next.setDate(next.getDate() + 1);
        if (task.recurrence_rule === 'weekly') next.setDate(next.getDate() + 7);
        if (task.recurrence_rule === 'monthly') next.setMonth(next.getMonth() + 1);
        // Destructure id and completed_at to prevent PK conflict on recurring tasks
        const { id, completed_at, ...rest } = task;
        void id;
        void completed_at;
        await taskApi.create({
          ...rest,
          status: 'todo',
          completed_at: null,
          due_date: next.toISOString().slice(0, 10),
        });
      }
      return { task: updated, completed: true, earlyBonus };
    },
    onSuccess: ({ completed, earlyBonus }) => {
      if (completed) {
        toast.success(earlyBonus ? '+30 XP — done early!' : '+10 XP');
      } else {
        toast('Task reopened');
      }
      invalidate();
      void queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      void queryClient.invalidateQueries({ queryKey: ['badges'] });
    },
    onError: () => {
      toast.error('Could not update the task. Reverted.');
      invalidate();
    },
  });
}

export function useSoftDeleteTask() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (taskId: string) => taskApi.softDelete(taskId),
    onSuccess: () => {
      toast.success('Moved to Trash');
      invalidate();
    },
    onError: () => toast.error('Could not move the task to Trash.'),
  });
}

export function useRestoreTask() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (taskId: string) => taskApi.restore(taskId),
    onSuccess: () => {
      toast.success('Task restored');
      invalidate();
    },
    onError: () => toast.error('Could not restore the task.'),
  });
}

export function useTaskActivityLogs(taskId: string) {
  return useQuery({
    queryKey: ['activity-logs', taskId],
    queryFn: () => getActivityLogs(taskId),
    enabled: Boolean(taskId),
  });
}

export function useHardDeleteTask() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (taskId: string) => taskApi.hardDelete(taskId),
    onSuccess: () => {
      toast.success('Deleted forever');
      invalidate();
    },
    onError: () => toast.error('Could not delete the task.'),
  });
}
