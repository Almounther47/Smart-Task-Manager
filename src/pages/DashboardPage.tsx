/** Dashboard: today's tasks (priority-ordered), quests, gamification strip. */
import { useEffect, useMemo, useRef } from 'react';
import { LayoutDashboard, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '../components/shared/PageHeader';
import { EmptyState, ListSkeleton } from '../components/shared/EmptyState';
import { TaskCard } from '../components/tasks/TaskCard';
import { GamificationStrip } from '../components/gamification/GamificationStrip';
import { QuestRow } from '../components/gamification/QuestRow';
import { FocusTimer } from '../components/gamification/FocusTimer';
import { QuickStartCard } from '../components/shared/QuickStartCard';
import { Card } from '../components/ui/card';
import { useTasks } from '../hooks/useTasks';
import { useDailyQuests } from '../hooks/useProfile';
import { useWorkspaces } from '../hooks/useWorkspaces';
import { celebrateQuestsComplete } from '../lib/celebrate';
import { isToday } from 'date-fns';
import type { Task } from '../types';

/** AI priority score: urgent/high first, overdue and due-today boosted. */
function priorityScore(t: Task): number {
  const base = { urgent: 4, high: 3, medium: 2, low: 1 }[t.priority];
  let score = base * 10;
  if (t.due_date && isToday(new Date(t.due_date + 'T00:00:00'))) score += 25;
  if (t.status === 'in_progress') score += 5;
  return score;
}

export function DashboardPage() {
  const { data: tasks, isLoading } = useTasks();
  const { data: workspaces = [] } = useWorkspaces();
  const { data: quests } = useDailyQuests(tasks);
  const celebrated = useRef(false);

  // Confetti the first time all 3 quests complete in this session
  useEffect(() => {
    if (!quests || quests.length === 0) return;
    const allDone = quests.every((q) => q.completed);
    if (allDone && !celebrated.current) {
      celebrated.current = true;
      celebrateQuestsComplete();
      toast.success('All daily quests complete — incredible!');
    }
    if (!allDone) celebrated.current = false;
  }, [quests]);

  const todays = useMemo(
    () =>
      (tasks ?? [])
        .filter((t) => t.due_date && isToday(new Date(t.due_date + 'T00:00:00')) && t.status !== 'done')
        .sort((a, b) => priorityScore(b) - priorityScore(a)),
    [tasks],
  );

  return (
    <>
      <PageHeader
        title="Dashboard"
        icon={LayoutDashboard}
        description="Your day at a glance"
      />
      <div className="space-y-6 p-6">
        <GamificationStrip />
        <QuickStartCard tasks={tasks ?? []} workspaces={workspaces} />

        <div className="grid gap-6 lg:grid-cols-5">
          <section className="space-y-3 lg:col-span-3">
            <h2 className="text-sm font-semibold">Today's tasks</h2>
            {isLoading ? (
              <ListSkeleton rows={3} />
            ) : todays.length === 0 ? (
              <EmptyState
                icon={LayoutDashboard}
                title="Nothing due today"
                description="Enjoy the clear runway, or pull a task forward with the quick-add bar."
              />
            ) : (
              <div className="space-y-2.5">
                {todays.map((t) => <TaskCard key={t.id} task={t} />)}
              </div>
            )}
          </section>

          <div className="space-y-6 lg:col-span-2">
            <FocusTimer />

            <section className="space-y-3">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold">
                <Sparkles className="h-4 w-4 text-primary" />
                AI priority list
              </h2>
              <Card className="rounded-2xl p-4 shadow-sm">
                {todays.length === 0 ? (
                  <p className="py-4 text-center text-sm text-muted-foreground">
                    Add tasks for today and the AI ordering will appear here.
                  </p>
                ) : (
                  <ol className="space-y-2">
                    {todays.slice(0, 3).map((t, i) => (
                      <li key={t.id} className="flex items-center gap-2.5 text-sm">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-bold text-primary">
                          {i + 1}
                        </span>
                        <span className="truncate">{t.title}</span>
                      </li>
                    ))}
                  </ol>
                )}
              </Card>
            </section>

            <section className="space-y-3">
              <h2 className="text-sm font-semibold">Daily quests</h2>
              <Card className="divide-y rounded-2xl px-4 py-1 shadow-sm">
                {(quests ?? []).map((q) => <QuestRow key={q.id} quest={q} />)}
              </Card>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
