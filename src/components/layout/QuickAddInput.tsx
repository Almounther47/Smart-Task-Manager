/**
 * Quick-add with natural-language due dates.
 * Typing "Submit essay tomorrow" or "Gym today high" sets the due date
 * and priority automatically — one input, zero forms, one Enter press.
 */
import { useEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { useUiStore } from '../../store/uiStore';
import { useCreateTask } from '../../hooks/useTasks';
import { parseQuickAdd } from './parseQuickAdd';
import type { Task } from '../../types';

export function QuickAddInput({ defaults }: { defaults?: Partial<Task> }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');
  const quickAddFocusSignal = useUiStore((s) => s.quickAddFocusSignal);
  const createTask = useCreateTask();

  useEffect(() => {
    if (quickAddFocusSignal > 0) inputRef.current?.focus();
  }, [quickAddFocusSignal]);

  const handleSubmit = () => {
    const title = value.trim();
    if (!title) return;
    const parsed = parseQuickAdd(title);
    createTask.mutate({ ...parsed, ...defaults });
    setValue('');
  };

  const preview = parseQuickAdd(value);

  return (
    <div className="relative w-full max-w-md">
      <Plus className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        ref={inputRef}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
        placeholder="Add a task… try “Report tomorrow high”"
        className="h-9 w-full rounded-xl border bg-muted/50 pl-9 pr-14 text-sm outline-none transition-all placeholder:text-muted-foreground focus:border-primary/40 focus:bg-background focus:ring-2 focus:ring-primary/20"
      />
      {/* Live confirmation of what the parser understood */}
      {value.trim() !== '' && (preview.due_date || preview.priority !== 'medium') && (
        <div className="absolute top-full left-0 z-10 mt-1.5 flex gap-1.5 rounded-lg border bg-popover px-2.5 py-1.5 text-[11px] text-muted-foreground shadow-md">
          {preview.priority !== 'medium' && <span>Priority: {preview.priority}</span>}
          {preview.due_label && <span>Due: {preview.due_label}</span>}
        </div>
      )}
    </div>
  );
}
