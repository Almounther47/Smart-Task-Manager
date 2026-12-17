import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Circle, Sparkles, X, ArrowRight } from 'lucide-react';
import { Card } from '../ui/card';
import type { Task, Workspace } from '../../types';

const DISMISS_KEY = 'smart_tasks_quickstart_dismissed';

interface QuickStartCardProps {
  tasks: Task[];
  workspaces: Workspace[];
}

export function QuickStartCard({ tasks, workspaces }: QuickStartCardProps) {
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem(DISMISS_KEY) === '1',
  );

  const steps = [
    {
      label: 'Create or generate your first task with AI',
      done: tasks.length > 0,
      to: '/assistant',
    },
    {
      label: 'Schedule a task on a day or start time',
      done: tasks.some((t) => Boolean(t.due_date || t.start_time)),
      to: '/calendar',
    },
    {
      label: 'Complete a task to earn +10–30 XP',
      done: tasks.some((t) => t.status === 'done'),
      to: '/tasks',
    },
    {
      label: 'Create a shared workspace for group projects',
      done: workspaces.length > 0,
      to: '/workspaces',
    },
  ];

  const completedCount = steps.filter((s) => s.done).length;
  if (dismissed || completedCount === steps.length) return null;

  const dismiss = () => {
    localStorage.setItem(DISMISS_KEY, '1');
    setDismissed(true);
  };

  return (
    <Card className="rounded-2xl border-primary/20 bg-primary/[0.03] p-4 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <div>
            <h2 className="text-sm font-semibold">
              Quick Start ({completedCount}/{steps.length})
            </h2>
            <p className="text-xs text-muted-foreground">
              Four quick steps to get comfortable with the app
            </p>
          </div>
        </div>
        <button
          onClick={dismiss}
          className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          aria-label="Dismiss quick start"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {steps.map((step) => (
          <Link
            key={step.to}
            to={step.to}
            className="group flex items-center gap-2.5 rounded-xl border bg-background px-3 py-2 text-xs transition-colors hover:border-primary/40"
          >
            {step.done ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
            ) : (
              <Circle className="h-4 w-4 shrink-0 text-muted-foreground/50" />
            )}
            <span className={step.done ? 'flex-1 text-muted-foreground line-through' : 'flex-1 font-medium'}>
              {step.label}
            </span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </Link>
        ))}
      </div>
    </Card>
  );
}
