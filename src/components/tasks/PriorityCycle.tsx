/** One click cycles priority: low → medium → high → urgent → low. */
import { Flag } from 'lucide-react';
import { useUpdateTask } from '../../hooks/useTasks';
import { cn } from '../../lib/utils';
import type { Priority, Task } from '../../types';

const ORDER: Priority[] = ['low', 'medium', 'high', 'urgent'];

const flagColor: Record<Priority, string> = {
  low: 'text-slate-400',
  medium: 'text-sky-500',
  high: 'text-amber-500',
  urgent: 'text-red-500',
};

export function PriorityCycle({ task }: { task: Task }) {
  const updateTask = useUpdateTask();

  const cycle = () => {
    const next = ORDER[(ORDER.indexOf(task.priority) + 1) % ORDER.length];
    updateTask.mutate({ taskId: task.id, updates: { priority: next } });
  };

  return (
    <button
      onClick={cycle}
      className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground opacity-0 transition-opacity hover:bg-accent group-hover:opacity-100"
      aria-label={`Priority: ${task.priority}. Click to change.`}
      title={`Priority: ${task.priority} — click to change`}
    >
      <Flag className={cn('h-3.5 w-3.5', flagColor[task.priority])} fill="currentColor" />
    </button>
  );
}
