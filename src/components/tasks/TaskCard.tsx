/**
 * A single task row. Follows the UX rules:
 * - One click on the checkbox completes (animated strike-through)
 * - Click the title or due date to edit inline
 * - One click cycles priority
 * - Chevron expands description/subtasks/recurrence (progressive disclosure)
 */
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Trash2, Clock } from 'lucide-react';
import { Checkbox } from '../ui/checkbox';
import { Badge } from '../ui/badge';
import { InlineTitle } from './InlineTitle';
import { InlineDueDate } from './InlineDueDate';
import { PriorityCycle } from './PriorityCycle';
import { TaskDetails } from './TaskDetails';
import { useToggleTask, useSoftDeleteTask } from '../../hooks/useTasks';
import { cn } from '../../lib/utils';
import type { Task } from '../../types';

interface TaskCardProps {
  task: Task;
  /** Trashed cards render restore actions instead of edit affordances */
  trashed?: boolean;
}

const priorityRing: Record<Task['priority'], string> = {
  low: 'border-l-slate-300 dark:border-l-slate-600',
  medium: 'border-l-sky-400',
  high: 'border-l-amber-400',
  urgent: 'border-l-red-500',
};

export function TaskCard({ task, trashed }: TaskCardProps) {
  const [expanded, setExpanded] = useState(false);
  const toggleTask = useToggleTask();
  const softDelete = useSoftDeleteTask();

  const isDone = task.status === 'done';
  const todayIso = new Date().toISOString().slice(0, 10);
  const isOverdue = Boolean(!isDone && !trashed && task.due_date && task.due_date < todayIso);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.15 } }}
      className={cn(
        'group rounded-xl border bg-card shadow-sm transition-shadow hover:shadow-md',
        'border-l-4',
        priorityRing[task.priority],
        isDone && 'opacity-60',
      )}
    >
      <div className="flex items-center gap-3 px-4 py-3">
        <Checkbox
          checked={isDone}
          onCheckedChange={() => !trashed && toggleTask.mutate(task)}
          className="h-5 w-5 rounded-full"
          aria-label={isDone ? 'Mark as not done' : 'Mark as done'}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <InlineTitle task={task} trashed={trashed} />
            {task.is_recurring && (
              <Badge variant="outline" className="shrink-0 text-[10px]">
                {task.recurrence_rule}
              </Badge>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <InlineDueDate task={task} trashed={trashed} />
            {task.start_time && (
              <span className="inline-flex items-center gap-1 rounded bg-muted px-1.5 py-0.5">
                <Clock className="h-3 w-3" />
                {task.start_time.slice(0, 5)}
              </span>
            )}
            {isOverdue && (
              <span className="rounded bg-destructive/15 px-1.5 py-0.5 font-medium text-destructive">
                Overdue
              </span>
            )}
            {task.category && <span className="rounded bg-muted px-1.5 py-0.5">{task.category}</span>}
          </div>
        </div>

        {!trashed && (
          <div className="flex shrink-0 items-center gap-1">
            <PriorityCycle task={task} />
            <button
              onClick={() => softDelete.mutate(task.id)}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
              aria-label="Move to trash"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setExpanded((e) => !e)}
              className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-label={expanded ? 'Hide details' : 'Show details'}
            >
              <motion.span animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                <ChevronDown className="h-4 w-4" />
              </motion.span>
            </button>
          </div>
        )}
      </div>

      {expanded && !trashed && <TaskDetails task={task} />}
    </motion.div>
  );
}
