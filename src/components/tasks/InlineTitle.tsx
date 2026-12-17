/** Click-to-edit task title with instant save on blur/Enter. */
import { useEffect, useRef, useState } from 'react';
import { useUpdateTask } from '../../hooks/useTasks';
import { cn } from '../../lib/utils';
import type { Task } from '../../types';

interface InlineTitleProps {
  task: Task;
  trashed?: boolean;
}

export function InlineTitle({ task, trashed }: InlineTitleProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(task.title);
  const updateTask = useUpdateTask();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commit = () => {
    setEditing(false);
    const title = value.trim();
    if (!title || title === task.title) {
      setValue(task.title);
      return;
    }
    // Optimistic: setQueryData handled by invalidation; pass through mutation
    updateTask.mutate({ taskId: task.id, updates: { title } });
  };

  if (editing && !trashed) {
    return (
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') {
            setValue(task.title);
            setEditing(false);
          }
        }}
        className="w-full rounded-md border border-primary/40 bg-background px-1.5 py-0.5 text-sm font-medium outline-none ring-2 ring-primary/20"
      />
    );
  }

  return (
    <button
      onClick={() => !trashed && setEditing(true)}
      className={cn(
        'truncate text-left text-sm font-medium',
        task.status === 'done' && 'line-through decoration-2',
        !trashed && 'cursor-text hover:bg-accent/60 rounded-md px-1.5 -mx-1.5 py-0.5 transition-colors',
      )}
      title={trashed ? undefined : 'Click to rename'}
    >
      {task.title}
    </button>
  );
}
