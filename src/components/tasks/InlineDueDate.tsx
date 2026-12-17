/** Click-to-edit due date: a compact popover with a native date input. */
import { useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { useUpdateTask } from '../../hooks/useTasks';
import { isToday, isTomorrow, isPast, format } from 'date-fns';
import type { Task } from '../../types';

export function friendlyDueDate(task: Task): { label: string; overdue: boolean } {
  if (!task.due_date) return { label: 'No date', overdue: false };
  const d = new Date(task.due_date + 'T00:00:00');
  if (isToday(d)) return { label: 'Today', overdue: task.status !== 'done' };
  if (isTomorrow(d)) return { label: 'Tomorrow', overdue: false };
  const overdue = isPast(d) && task.status !== 'done';
  return { label: format(d, 'MMM d'), overdue };
}

export function InlineDueDate({ task, trashed }: { task: Task; trashed?: boolean }) {
  const [open, setOpen] = useState(false);
  const updateTask = useUpdateTask();
  const { label, overdue } = friendlyDueDate(task);

  const change = (value: string) => {
    setOpen(false);
    updateTask.mutate({ taskId: task.id, updates: { due_date: value || null } });
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger disabled={trashed}>
        <span
          className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 transition-colors hover:bg-accent ${
            overdue ? 'font-semibold text-red-500' : ''
          }`}
        >
          <CalendarDays className="h-3.5 w-3.5" />
          {label}
        </span>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-3" align="start">
        <input
          type="date"
          value={task.due_date ?? ''}
          onChange={(e) => change(e.target.value)}
          className="rounded-md border bg-background px-2 py-1.5 text-sm outline-none"
        />
        {task.due_date && (
          <button
            onClick={() => change('')}
            className="ml-2 text-xs text-muted-foreground hover:text-destructive"
          >
            Clear
          </button>
        )}
      </PopoverContent>
    </Popover>
  );
}
