/**
 * 7-day calendar (Trello-style columns).
 * Drag a task chip between day columns to reschedule instantly (optimistic).
 * Click a day's empty area or the + button to create a time block.
 */
import { useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { format, addDays, startOfWeek, isToday } from 'date-fns';
import { Plus, GripVertical, Clock, Check, Trash2 } from 'lucide-react';
import { useTasks, useUpdateTask, useCreateTask, useToggleTask, useSoftDeleteTask } from '../../hooks/useTasks';
import { useWorkspaces } from '../../hooks/useWorkspaces';
import { ListSkeleton } from '../shared/EmptyState';
import { cn } from '../../lib/utils';
import type { Task } from '../../types';

const DAY_COUNT = 7;

export function WeekCalendar({ workspaceId }: { workspaceId?: string } = {}) {
  const [weekStart, setWeekStart] = useState(() =>
    startOfWeek(new Date(), { weekStartsOn: 1 }),
  );
  const [scope, setScope] = useState<string>(workspaceId ?? 'all');
  const effectiveWorkspaceId = workspaceId ?? (scope !== 'all' && scope !== 'personal' ? scope : undefined);
  const { data: workspaces = [] } = useWorkspaces();
  const { data: tasks, isLoading } = useTasks({
    includeSubtasks: true,
    ...(effectiveWorkspaceId ? { workspaceId: effectiveWorkspaceId } : {}),
  });
  const updateTask = useUpdateTask();
  const createTask = useCreateTask();
  const [dragging, setDragging] = useState<Task | null>(null);

  const visibleTasks = useMemo(() => {
    const list = tasks ?? [];
    if (!workspaceId && scope === 'personal') {
      return list.filter((t) => !t.workspace_id);
    }
    return list;
  }, [tasks, workspaceId, scope]);

  const parentTitles = useMemo(
    () => new Map(visibleTasks.map((t) => [t.id, t.title])),
    [visibleTasks],
  );

  const days = useMemo(
    () => Array.from({ length: DAY_COUNT }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  );

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const onDragStart = (e: DragStartEvent) => {
    setDragging((e.active.data.current?.task as Task) ?? null);
  };

  const onDragEnd = (e: DragEndEvent) => {
    setDragging(null);
    const targetDay = e.over?.id as string | undefined;
    const task = e.active.data.current?.task as Task | undefined;
    if (!targetDay || !task || task.due_date === targetDay) return;
    // Optimistic reschedule; the mutation rolls back + toasts on failure
    updateTask.mutate({ taskId: task.id, updates: { due_date: targetDay } });
  };

  const addTimeBlock = (day: Date, title: string, startTime: string) => {
    createTask.mutate({
      title: title.trim(),
      due_date: format(day, 'yyyy-MM-dd'),
      start_time: startTime || null,
      workspace_id: effectiveWorkspaceId ?? null,
      is_time_block: true,
      category: 'Time block',
      priority: 'low',
    });
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWeekStart((w) => addDays(w, -7))}
            className="rounded-lg border px-3 py-1.5 text-sm hover:bg-accent"
          >
            Prev
          </button>
          <button
            onClick={() => setWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))}
            className="rounded-lg border px-3 py-1.5 text-sm hover:bg-accent"
          >
            This week
          </button>
          <button
            onClick={() => setWeekStart((w) => addDays(w, 7))}
            className="rounded-lg border px-3 py-1.5 text-sm hover:bg-accent"
          >
            Next
          </button>
          {!workspaceId && workspaces.length > 0 && (
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              aria-label="Filter calendar by workspace"
              className="h-9 rounded-lg border bg-background px-2.5 text-xs outline-none"
            >
              <option value="all">All tasks</option>
              <option value="personal">Personal only</option>
              {workspaces.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  Workspace: {ws.name}
                </option>
              ))}
            </select>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {format(weekStart, 'MMM d')} – {format(addDays(weekStart, 6), 'MMM d')}
        </p>
      </div>

      {isLoading ? (
        <ListSkeleton rows={3} />
      ) : (
        <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd}>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-7">
            {days.map((day) => {
              const iso = format(day, 'yyyy-MM-dd');
              const dayTasks = visibleTasks
                .filter((t) => t.due_date === iso)
                .sort((a, b) => {
                  if (a.start_time && b.start_time) return a.start_time.localeCompare(b.start_time);
                  if (a.start_time) return -1;
                  if (b.start_time) return 1;
                  return 0;
                });
              return (
                <DayColumn
                  key={iso}
                  day={day}
                  iso={iso}
                  tasks={dayTasks}
                  parentTitles={parentTitles}
                  onAddBlock={(title, startTime) => addTimeBlock(day, title, startTime)}
                />
              );
            })}
          </div>
          <DragOverlay>
            {dragging && (
              <div className="rounded-lg border bg-card px-2 py-1.5 text-xs shadow-lg">
                {dragging.title}
              </div>
            )}
          </DragOverlay>
        </DndContext>
      )}
    </div>
  );
}

function DayColumn({
  day,
  iso,
  tasks,
  parentTitles,
  onAddBlock,
}: {
  day: Date;
  iso: string;
  tasks: Task[];
  parentTitles: Map<string, string>;
  onAddBlock: (title: string, startTime: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: iso });
  const today = isToday(day);
  const [adding, setAdding] = useState(false);
  const [blockTitle, setBlockTitle] = useState('');
  const [blockTime, setBlockTime] = useState('09:00');

  const submitBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockTitle.trim()) return;
    onAddBlock(blockTitle, blockTime);
    setBlockTitle('');
    setAdding(false);
  };

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'flex min-h-[220px] flex-col rounded-2xl border bg-card p-2 transition-colors',
        today && 'border-primary/40',
        isOver && 'bg-primary/5 ring-2 ring-primary/30',
      )}
    >
      <div className="mb-2 flex items-center justify-between px-1">
        <div>
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
            {format(day, 'EEE')}
          </p>
          <p className={cn('text-sm font-semibold', today && 'text-primary')}>
            {format(day, 'MMM d')}
          </p>
        </div>
        <button
          onClick={() => setAdding((v) => !v)}
          className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          aria-label="Add time block"
          title="Add timed task or block"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      {adding && (
        <form onSubmit={submitBlock} className="mb-2 space-y-1.5 rounded-xl border bg-background p-2">
          <input
            autoFocus
            value={blockTitle}
            onChange={(e) => setBlockTitle(e.target.value)}
            placeholder="Title (e.g. Gym)"
            className="w-full rounded border bg-transparent px-2 py-1 text-xs outline-none focus:border-primary/40"
          />
          <div className="flex items-center gap-1">
            <input
              type="time"
              value={blockTime}
              onChange={(e) => setBlockTime(e.target.value)}
              className="flex-1 rounded border bg-transparent px-1.5 py-1 text-xs outline-none"
            />
            <button
              type="submit"
              className="rounded bg-primary px-2 py-1 text-[11px] font-medium text-primary-foreground"
            >
              Add
            </button>
          </div>
        </form>
      )}

      <div className="flex-1 space-y-1.5">
        {tasks.map((t) => (
          <CalendarChip
            key={t.id}
            task={t}
            parentTitle={t.parent_task_id ? parentTitles.get(t.parent_task_id) : undefined}
          />
        ))}
      </div>
    </div>
  );
}

function CalendarChip({ task, parentTitle }: { task: Task; parentTitle?: string }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });
  const toggleTask = useToggleTask();
  const updateTask = useUpdateTask();
  const softDelete = useSoftDeleteTask();
  const [editingTime, setEditingTime] = useState(false);
  const timeLabel = task.start_time ? task.start_time.slice(0, 5) : null;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={cn(
        'group rounded-lg border bg-background px-2 py-1.5 text-xs shadow-sm transition-opacity',
        task.is_time_block && 'border-dashed bg-accent/40',
        isDragging && 'opacity-30',
        task.status === 'done' && 'opacity-55',
      )}
    >
      <div className="flex cursor-grab items-center gap-1 active:cursor-grabbing">
        <GripVertical className="h-3 w-3 shrink-0 text-muted-foreground/50" />
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => toggleTask.mutate(task)}
          aria-label={task.status === 'done' ? 'Mark as not done' : 'Mark as done'}
          className={cn(
            'flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border transition-colors',
            task.status === 'done'
              ? 'border-primary bg-primary text-primary-foreground'
              : 'border-muted-foreground/40 hover:border-primary',
          )}
        >
          {task.status === 'done' && <Check className="h-2.5 w-2.5" />}
        </button>
        <div className="min-w-0 flex-1">
          {parentTitle && (
            <p className="truncate text-[10px] font-medium text-primary/80">{parentTitle}</p>
          )}
          <span className={cn('block truncate', task.status === 'done' && 'line-through')}>
            {task.title}
          </span>
        </div>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => setEditingTime((v) => !v)}
          title="Set start time"
          className="inline-flex shrink-0 items-center gap-0.5 rounded bg-muted px-1 py-0.5 text-[10px] font-medium text-muted-foreground hover:text-foreground"
        >
          <Clock className="h-2.5 w-2.5" />
          {timeLabel ?? '--:--'}
        </button>
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={() => softDelete.mutate(task.id)}
          aria-label="Delete task"
          className="hidden shrink-0 text-muted-foreground hover:text-destructive group-hover:inline-flex"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>

      {editingTime && (
        <div
          onPointerDown={(e) => e.stopPropagation()}
          className="mt-1.5 flex items-center gap-1 border-t pt-1.5"
        >
          <input
            type="time"
            value={timeLabel ?? ''}
            onChange={(e) => {
              updateTask.mutate({
                taskId: task.id,
                updates: { start_time: e.target.value || null },
              });
              setEditingTime(false);
            }}
            className="flex-1 rounded border bg-transparent px-1 py-0.5 text-[11px] outline-none"
          />
          {timeLabel && (
            <button
              type="button"
              onClick={() => {
                updateTask.mutate({ taskId: task.id, updates: { start_time: null } });
                setEditingTime(false);
              }}
              className="text-[10px] text-muted-foreground hover:text-foreground"
            >
              Clear
            </button>
          )}
        </div>
      )}
    </div>
  );
}
