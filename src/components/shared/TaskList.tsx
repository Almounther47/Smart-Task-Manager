/** Animated task list with filter tabs, collapsible Completed section, and auto-clean. */
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { CheckSquare, ChevronDown, Trash2 } from 'lucide-react';
import { TaskCard } from '../tasks/TaskCard';
import { EmptyState, ListSkeleton } from './EmptyState';
import { useTasks, useSoftDeleteTask } from '../../hooks/useTasks';
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs';
import { Button } from '../ui/button';
import { getCompletedRetention } from '../../lib/preferences';
import type { Priority, Task } from '../../types';

type Filter = 'all' | 'active' | 'overdue' | 'done';

export function TaskList() {
  const { data: tasks, isLoading, isError } = useTasks();
  const softDelete = useSoftDeleteTask();
  const [filter, setFilter] = useState<Filter>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [showCompleted, setShowCompleted] = useState(false);
  const autoCleaned = useRef(false);

  // Auto-clean old completed tasks based on user preference
  useEffect(() => {
    if (!tasks || autoCleaned.current) return;
    const retention = getCompletedRetention();
    if (retention === 'never') return;
    autoCleaned.current = true;
    const cutoffMs = Date.now() - Number(retention) * 24 * 60 * 60 * 1000;
    const stale = tasks.filter(
      (t) => t.status === 'done' && t.completed_at && new Date(t.completed_at).getTime() < cutoffMs,
    );
    stale.forEach((t) => softDelete.mutate(t.id));
  }, [tasks, softDelete]);

  if (isLoading) return <ListSkeleton />;
  if (isError) {
    return (
      <EmptyState
        icon={CheckSquare}
        title="Something went wrong"
        description="We couldn't load your tasks. Try refreshing the page."
      />
    );
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const all = (tasks ?? []).filter((t) =>
    priorityFilter === 'all' ? true : t.priority === priorityFilter,
  );
  const activeTasks = all.filter((t) => t.status !== 'done');
  const doneTasks = all.filter((t) => t.status === 'done');
  const overdueTasks = activeTasks.filter((t) => Boolean(t.due_date && t.due_date < todayIso));

  const visible =
    filter === 'active'
      ? activeTasks
      : filter === 'overdue'
        ? overdueTasks
        : filter === 'done'
          ? doneTasks
          : activeTasks;

  const clearCompleted = () => {
    doneTasks.forEach((t) => softDelete.mutate(t.id));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
          <TabsList className="rounded-full">
            <TabsTrigger value="all" className="rounded-full">All</TabsTrigger>
            <TabsTrigger value="active" className="rounded-full">Active</TabsTrigger>
            <TabsTrigger value="overdue" className="rounded-full">
              Overdue{overdueTasks.length > 0 ? ` (${overdueTasks.length})` : ''}
            </TabsTrigger>
            <TabsTrigger value="done" className="rounded-full">Done</TabsTrigger>
          </TabsList>
        </Tabs>

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value as Priority | 'all')}
          aria-label="Filter by priority"
          className="h-9 rounded-full border bg-background px-3 text-xs outline-none"
        >
          <option value="all">All priorities</option>
          <option value="urgent">Urgent</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {visible.length === 0 && (filter !== 'all' || doneTasks.length === 0) ? (
        <EmptyState
          icon={CheckSquare}
          title={
            filter === 'done'
              ? 'Nothing completed yet'
              : filter === 'overdue'
                ? 'No overdue tasks'
                : 'Your list is clear'
          }
          description={
            filter === 'done'
              ? 'Complete a task and it will show up here.'
              : filter === 'overdue'
                ? "You're caught up on every deadline."
                : 'Add your first task with the quick-add bar above — try typing "Read chapter 5 tomorrow".'
          }
        />
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence initial={false}>
            {visible.map((task: Task) => <TaskCard key={task.id} task={task} />)}
          </AnimatePresence>
        </div>
      )}

      {filter === 'all' && doneTasks.length > 0 && (
        <div className="pt-2">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setShowCompleted((s) => !s)}
              className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${showCompleted ? 'rotate-180' : ''}`}
              />
              Completed ({doneTasks.length})
            </button>
            {showCompleted && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 gap-1 text-xs text-muted-foreground hover:text-destructive"
                onClick={clearCompleted}
              >
                <Trash2 className="h-3 w-3" /> Clear completed
              </Button>
            )}
          </div>
          {showCompleted && (
            <div className="mt-2.5 space-y-2">
              {doneTasks.map((task: Task) => <TaskCard key={task.id} task={task} />)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
