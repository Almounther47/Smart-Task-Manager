/** AI-proposed hierarchical plan card (Sections -> Subsections) with inline editing and "Add to Calendar". */
import { useState } from 'react';
import { motion } from 'framer-motion';
import { CalendarPlus, Check, Loader2 } from 'lucide-react';
import { Button } from '../ui/button';
import { Checkbox } from '../ui/checkbox';
import { useCreateTask } from '../../hooks/useTasks';
import { toast } from 'sonner';
import type { ProposedSubtask, ProposedTask } from '../../types';

interface ProposedPlanProps {
  tasks: ProposedTask[];
  workspaceId?: string | null;
  onAdded?: () => void;
}

interface EditableSection extends ProposedTask {
  selected: boolean;
  subtasks?: (ProposedSubtask & { selected: boolean })[];
}

export function ProposedPlan({ tasks, workspaceId, onAdded }: ProposedPlanProps) {
  const createTask = useCreateTask();
  const [added, setAdded] = useState(false);
  const [items, setItems] = useState<EditableSection[]>(() =>
    tasks.map((t) => ({
      ...t,
      selected: true,
      subtasks: t.subtasks?.map((s) => ({ ...s, selected: true })),
    })),
  );

  const toggleSection = (sIdx: number) => {
    setItems((prev) =>
      prev.map((sec, i) => {
        if (i !== sIdx) return sec;
        const nextSelected = !sec.selected;
        return {
          ...sec,
          selected: nextSelected,
          subtasks: sec.subtasks?.map((sub) => ({ ...sub, selected: nextSelected })),
        };
      }),
    );
  };

  const toggleSubtask = (sIdx: number, subIdx: number) => {
    setItems((prev) =>
      prev.map((sec, i) => {
        if (i !== sIdx || !sec.subtasks) return sec;
        const subtasks = sec.subtasks.map((sub, j) =>
          j === subIdx ? { ...sub, selected: !sub.selected } : sub,
        );
        return {
          ...sec,
          selected: subtasks.some((s) => s.selected),
          subtasks,
        };
      }),
    );
  };

  const updateSubtaskField = (
    sIdx: number,
    subIdx: number,
    field: 'due_date' | 'start_time',
    value: string,
  ) => {
    setItems((prev) =>
      prev.map((sec, i) => {
        if (i !== sIdx || !sec.subtasks) return sec;
        return {
          ...sec,
          subtasks: sec.subtasks.map((sub, j) =>
            j === subIdx ? { ...sub, [field]: value || null } : sub,
          ),
        };
      }),
    );
  };

  const updateSectionField = (
    sIdx: number,
    field: 'due_date' | 'start_time',
    value: string,
  ) => {
    setItems((prev) =>
      prev.map((sec, i) => (i === sIdx ? { ...sec, [field]: value || null } : sec)),
    );
  };

  const addAll = async () => {
    let createdCount = 0;
    for (const sec of items) {
      const selectedSubs = sec.subtasks?.filter((s) => s.selected) ?? [];
      if (!sec.selected && selectedSubs.length === 0) continue;

      const parent = await createTask.mutateAsync({
        title: sec.title,
        due_date: sec.due_date,
        start_time: sec.start_time ?? null,
        priority: sec.priority,
        category: sec.category,
        workspace_id: workspaceId ?? null,
      });
      createdCount += 1;

      for (const sub of selectedSubs) {
        await createTask.mutateAsync({
          title: sub.title,
          due_date: sub.due_date,
          start_time: sub.start_time ?? null,
          priority: sub.priority,
          category: sec.category,
          workspace_id: workspaceId ?? null,
          parent_task_id: parent.id,
        });
        createdCount += 1;
      }
    }
    setAdded(true);
    toast.success(`${createdCount} tasks added to your calendar`);
    onAdded?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border bg-card p-4 shadow-sm"
    >
      <div className="space-y-3">
        {items.map((sec, sIdx) => (
          <div key={sIdx} className="space-y-1.5 rounded-xl border bg-background/60 p-3">
            <div className="flex items-center gap-2 text-sm">
              <Checkbox
                checked={sec.selected}
                disabled={added}
                onCheckedChange={() => toggleSection(sIdx)}
              />
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                {sIdx + 1}
              </span>
              <span className="flex-1 font-medium">{sec.title}</span>
              {!sec.subtasks?.length && (
                <div className="flex items-center gap-1">
                  <input
                    type="date"
                    disabled={added}
                    value={sec.due_date ?? ''}
                    onChange={(e) => updateSectionField(sIdx, 'due_date', e.target.value)}
                    className="rounded border bg-background px-1.5 py-0.5 text-[11px] text-muted-foreground"
                  />
                  <input
                    type="time"
                    disabled={added}
                    value={sec.start_time ?? ''}
                    onChange={(e) => updateSectionField(sIdx, 'start_time', e.target.value)}
                    className="rounded border bg-background px-1.5 py-0.5 text-[11px] text-muted-foreground"
                  />
                </div>
              )}
            </div>

            {sec.subtasks && sec.subtasks.length > 0 && (
              <div className="ml-6 space-y-1.5 border-l pl-3 pt-1">
                {sec.subtasks.map((sub, subIdx) => (
                  <div
                    key={subIdx}
                    className="flex flex-wrap items-center gap-2 text-xs"
                  >
                    <Checkbox
                      checked={sub.selected}
                      disabled={added}
                      onCheckedChange={() => toggleSubtask(sIdx, subIdx)}
                      className="h-3.5 w-3.5"
                    />
                    <span className={sub.selected ? 'flex-1' : 'flex-1 text-muted-foreground line-through'}>
                      {sub.title}
                    </span>
                    <div className="flex items-center gap-1">
                      <input
                        type="date"
                        disabled={added}
                        value={sub.due_date ?? ''}
                        onChange={(e) => updateSubtaskField(sIdx, subIdx, 'due_date', e.target.value)}
                        className="rounded border bg-background px-1.5 py-0.5 text-[11px] text-muted-foreground"
                      />
                      <input
                        type="time"
                        disabled={added}
                        value={sub.start_time ?? ''}
                        onChange={(e) => updateSubtaskField(sIdx, subIdx, 'start_time', e.target.value)}
                        className="rounded border bg-background px-1.5 py-0.5 text-[11px] text-muted-foreground"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <Button
        size="sm"
        className="mt-3 w-full gap-2"
        onClick={addAll}
        disabled={added || createTask.isPending}
      >
        {added ? (
          <>
            <Check className="h-4 w-4" /> Added to calendar
          </>
        ) : createTask.isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <CalendarPlus className="h-4 w-4" /> Add to Calendar
          </>
        )}
      </Button>
    </motion.div>
  );
}
