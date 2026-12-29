/** Expanded task details: description, subtasks, recurrence. */
import { useState } from 'react';
import { Plus, Repeat, Clock, History } from 'lucide-react';
import { Textarea } from '../ui/textarea';
import { Checkbox } from '../ui/checkbox';
import { Button } from '../ui/button';
import { useUpdateTask, useCreateTask, useToggleTask, useSubtasks, useTaskActivityLogs } from '../../hooks/useTasks';
import { AttachmentsSection } from './AttachmentsSection';
import { motion } from 'framer-motion';
import type { RecurrenceRule, Task } from '../../types';

const RECURRENCE_OPTIONS: { value: RecurrenceRule; label: string }[] = [
  { value: null, label: 'Once' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export function TaskDetails({ task }: { task: Task }) {
  const [description, setDescription] = useState(task.description ?? '');
  const [subtaskTitle, setSubtaskTitle] = useState('');
  const updateTask = useUpdateTask();
  const createTask = useCreateTask();
  const toggleTask = useToggleTask();
  const { data: subtasks = [] } = useSubtasks(task.id);
  const { data: logs = [] } = useTaskActivityLogs(task.id);

  const saveDescription = () => {
    if ((task.description ?? '') !== description) {
      updateTask.mutate({ taskId: task.id, updates: { description } });
    }
  };

  const addSubtask = () => {
    const title = subtaskTitle.trim();
    if (!title) return;
    createTask.mutate({ title, parent_task_id: task.id, category: task.category });
    setSubtaskTitle('');
  };

  const setRecurrence = (rule: RecurrenceRule) => {
    updateTask.mutate({
      taskId: task.id,
      updates: { recurrence_rule: rule, is_recurring: rule !== null },
    });
  };

  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="overflow-hidden border-t bg-muted/30 px-4 py-3"
    >
      <div className="space-y-3">
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onBlur={saveDescription}
          placeholder="Add notes… (saved automatically)"
          className="min-h-[60px] border-none bg-transparent p-0 text-sm shadow-none focus-visible:ring-0"
        />

        {subtasks.length > 0 && (
          <div className="space-y-1.5">
            {subtasks.map((st) => (
              <div key={st.id} className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={st.status === 'done'}
                  onCheckedChange={() => toggleTask.mutate(st)}
                  className="h-4 w-4 rounded-full"
                />
                <span className={st.status === 'done' ? 'text-muted-foreground line-through' : ''}>
                  {st.title}
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          <Plus className="h-3.5 w-3.5 text-muted-foreground" />
          <input
            value={subtaskTitle}
            onChange={(e) => setSubtaskTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addSubtask()}
            placeholder="Add a subtask and press Enter"
            className="w-full bg-transparent py-1 text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <div className="flex items-center gap-1.5">
            <Repeat className="h-3.5 w-3.5 text-muted-foreground" />
            {RECURRENCE_OPTIONS.map((opt) => (
              <Button
                key={opt.label}
                size="sm"
                variant={task.recurrence_rule === opt.value ? 'secondary' : 'ghost'}
                className="h-7 rounded-full px-2.5 text-xs"
                onClick={() => setRecurrence(opt.value)}
              >
                {opt.label}
              </Button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="time"
              value={(task.start_time ?? '').slice(0, 5)}
              onChange={(e) =>
                updateTask.mutate({
                  taskId: task.id,
                  updates: { start_time: e.target.value || null },
                })
              }
              aria-label="Start time"
              className="h-7 rounded-lg border bg-background px-2 text-xs outline-none focus:border-primary/40"
            />
            {task.start_time && (
              <Button
                size="sm"
                variant="ghost"
                className="h-7 px-2 text-xs text-muted-foreground"
                onClick={() => updateTask.mutate({ taskId: task.id, updates: { start_time: null } })}
              >
                Clear
              </Button>
            )}
          </div>
        </div>

        <AttachmentsSection task={task} />

        {logs.length > 0 && (
          <div className="space-y-1.5 border-t pt-2.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <History className="h-3.5 w-3.5" /> Activity
            </p>
            <div className="space-y-1">
              {logs.slice(0, 5).map((log) => (
                <div key={log.id} className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{log.action}</span>
                  <span>{new Date(log.created_at).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
