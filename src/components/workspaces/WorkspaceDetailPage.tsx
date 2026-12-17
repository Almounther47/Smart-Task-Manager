/** Workspace detail: shared task board with member assignment and invites. */
import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, UserPlus, Users, Copy, Trash2, LogOut, CalendarDays, CheckSquare } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../shared/PageHeader';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { WeekCalendar } from '../calendar/WeekCalendar';
import {
  useWorkspaces,
  useWorkspaceMembers,
  useInviteMember,
  useRemoveMember,
  useDeleteWorkspace,
} from '../../hooks/useWorkspaces';
import { useTasks, useCreateTask, useUpdateTask, useToggleTask, useSoftDeleteTask } from '../../hooks/useTasks';
import { useAuthStore } from '../../hooks/useAuth';
import type { Task } from '../../types';

export function WorkspaceDetailPage() {
  const { workspaceId = '' } = useParams();
  const navigate = useNavigate();
  const { data: workspaces = [] } = useWorkspaces();
  const workspace = workspaces.find((w) => w.id === workspaceId);
  const { data: members = [] } = useWorkspaceMembers(workspaceId);
  const invite = useInviteMember(workspaceId);
  const removeMember = useRemoveMember(workspaceId);
  const deleteWorkspace = useDeleteWorkspace();
  const { data: tasks } = useTasks({ workspaceId });
  const { user } = useAuthStore();
  const [email, setEmail] = useState('');

  const workspaceTasks = (tasks ?? []).filter((t) => t.workspace_id === workspaceId);
  const isOwner = Boolean(user && workspace && workspace.owner_id === user.id);

  const copyCode = async () => {
    if (!workspace?.join_code) return;
    await navigator.clipboard.writeText(workspace.join_code);
    toast.success(`Copied join code ${workspace.join_code}`);
  };

  const handleLeaveOrDelete = () => {
    if (!user) return;
    if (isOwner) {
      deleteWorkspace.mutate(workspaceId, {
        onSuccess: () => navigate('/workspaces', { replace: true }),
      });
    } else {
      removeMember.mutate(user.id, {
        onSuccess: () => {
          toast.success('Left workspace');
          navigate('/workspaces', { replace: true });
        },
      });
    }
  };

  const submitInvite = () => {
    const e = email.trim();
    if (!e) return;
    invite.mutate(e);
    setEmail('');
  };

  return (
    <>
      <PageHeader
        title={workspace?.name ?? 'Workspace'}
        icon={Users}
        description="Shared board — assign tasks to members"
        actions={
          <div className="flex items-center gap-2">
            {workspace?.join_code && (
              <Button variant="outline" size="sm" className="gap-1.5 font-mono text-xs" onClick={copyCode}>
                <Copy className="h-3 w-3" /> Code: {workspace.join_code}
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-destructive hover:text-destructive"
              onClick={handleLeaveOrDelete}
            >
              {isOwner ? <Trash2 className="h-3.5 w-3.5" /> : <LogOut className="h-3.5 w-3.5" />}
              {isOwner ? 'Delete' : 'Leave'}
            </Button>
            <Link to="/workspaces">
              <Button variant="ghost" size="sm" className="gap-1.5">
                <ArrowLeft className="h-3.5 w-3.5" /> All workspaces
              </Button>
            </Link>
          </div>
        }
      />
      <div className="space-y-6 p-6">
        {/* Members + invite */}
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4 shadow-sm">
          <div className="flex -space-x-2">
            {members.map((m) => (
              <Avatar key={m.user_id} className="h-8 w-8 ring-2 ring-card">
                <AvatarFallback className="bg-primary/15 text-xs font-semibold text-primary">
                  {(m.profile?.full_name ?? '?').charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            ))}
          </div>
          <span className="text-sm text-muted-foreground">
            {members.length} {members.length === 1 ? 'member' : 'members'}
          </span>
          <div className="ml-auto flex gap-2">
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && submitInvite()}
              placeholder="teammate@mec.edu.om"
              className="h-9 w-56"
            />
            <Button size="sm" className="gap-1.5" onClick={submitInvite} disabled={invite.isPending}>
              <UserPlus className="h-3.5 w-3.5" /> Invite
            </Button>
          </div>
        </div>

        <Tabs defaultValue="tasks" className="space-y-4">
          <TabsList className="rounded-full">
            <TabsTrigger value="tasks" className="gap-1.5 rounded-full">
              <CheckSquare className="h-3.5 w-3.5" /> Tasks
            </TabsTrigger>
            <TabsTrigger value="calendar" className="gap-1.5 rounded-full">
              <CalendarDays className="h-3.5 w-3.5" /> Shared Calendar
            </TabsTrigger>
          </TabsList>

          <TabsContent value="tasks" className="space-y-4">
            {/* Shared quick-add for this workspace */}
            <WorkspaceQuickAdd workspaceId={workspaceId} members={members} />

            {/* Shared task list */}
            {workspaceTasks.length === 0 ? (
              <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                No shared tasks yet — add one above or generate a plan in AI Assistant.
              </p>
            ) : (
              <div className="space-y-2.5">
                {workspaceTasks.map((t) => (
                  <WorkspaceTaskRow key={t.id} task={t} members={members} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="calendar">
            <WeekCalendar workspaceId={workspaceId} />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

function WorkspaceQuickAdd({
  workspaceId,
  members,
}: {
  workspaceId: string;
  members: { user_id: string; profile?: { full_name: string } }[];
}) {
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [assignee, setAssignee] = useState('');
  const create = useCreateTask();

  const submit = () => {
    const t = title.trim();
    if (!t) return;
    create.mutate({
      title: t,
      workspace_id: workspaceId,
      due_date: dueDate || null,
      start_time: startTime || null,
      assignee_id: assignee || null,
    });
    setTitle('');
    setDueDate('');
    setStartTime('');
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
        placeholder="Add a shared task…"
        className="min-w-[200px] flex-1"
      />
      <input
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
        aria-label="Due date"
        className="h-9 rounded-xl border bg-background px-2 text-xs"
      />
      <input
        type="time"
        value={startTime}
        onChange={(e) => setStartTime(e.target.value)}
        aria-label="Start time"
        className="h-9 rounded-xl border bg-background px-2 text-xs"
      />
      <select
        value={assignee}
        onChange={(e) => setAssignee(e.target.value)}
        className="h-9 rounded-xl border bg-background px-2 text-xs"
        aria-label="Assign to"
      >
        <option value="">Unassigned</option>
        {members.map((m) => (
          <option key={m.user_id} value={m.user_id}>
            {m.profile?.full_name ?? 'Member'}
          </option>
        ))}
      </select>
      <Button onClick={submit} className="shrink-0">Add</Button>
    </div>
  );
}

function WorkspaceTaskRow({
  task,
  members,
}: {
  task: Task;
  members: { user_id: string; profile?: { full_name: string } }[];
}) {
  const toggleTask = useToggleTask();
  const update = useUpdateTask();
  const softDelete = useSoftDeleteTask();

  return (
    <div className="flex flex-wrap items-center gap-2.5 rounded-xl border bg-card px-4 py-3 shadow-sm">
      <input
        type="checkbox"
        checked={task.status === 'done'}
        onChange={() => toggleTask.mutate(task)}
        className="h-5 w-5 rounded-full"
      />
      <span className={`min-w-[140px] flex-1 truncate text-sm ${task.status === 'done' ? 'text-muted-foreground line-through' : ''}`}>
        {task.title}
      </span>
      <input
        type="date"
        value={task.due_date ?? ''}
        onChange={(e) =>
          update.mutate({ taskId: task.id, updates: { due_date: e.target.value || null } })
        }
        aria-label="Task due date"
        className="h-7 rounded-lg border bg-background px-2 text-xs text-muted-foreground"
      />
      <input
        type="time"
        value={(task.start_time ?? '').slice(0, 5)}
        onChange={(e) =>
          update.mutate({ taskId: task.id, updates: { start_time: e.target.value || null } })
        }
        aria-label="Task start time"
        className="h-7 rounded-lg border bg-background px-2 text-xs text-muted-foreground"
      />
      <select
        value={task.assignee_id ?? ''}
        onChange={(e) =>
          update.mutate({ taskId: task.id, updates: { assignee_id: e.target.value || null } })
        }
        aria-label="Assign member"
        className="h-7 rounded-lg border bg-background px-2 text-xs"
      >
        <option value="">Unassigned</option>
        {members.map((m) => (
          <option key={m.user_id} value={m.user_id}>
            {m.profile?.full_name ?? 'Member'}
          </option>
        ))}
      </select>
      <button
        onClick={() => softDelete.mutate(task.id)}
        className="rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
        aria-label="Delete shared task"
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
