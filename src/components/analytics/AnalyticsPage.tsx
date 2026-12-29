import { BarChart3, Clock, CheckCircle2, Layers } from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from 'recharts';
import { PageHeader } from '../shared/PageHeader';
import { Card } from '../ui/card';
import { ListSkeleton } from '../shared/EmptyState';
import { useAnalytics } from '../../hooks/useAnalytics';

export function AnalyticsPage() {
  const { data, isLoading, isError } = useAnalytics();

  return (
    <>
      <PageHeader
        title="Analytics"
        icon={BarChart3}
        description="XP progression, focus time, and category breakdown"
      />
      <div className="space-y-6 p-6">
        {isLoading ? (
          <ListSkeleton rows={3} />
        ) : isError || !data ? (
          <Card className="rounded-2xl p-6 text-sm text-muted-foreground">
            Could not load analytics. Make sure the Express server is running on port 3001.
          </Card>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <Card className="flex items-center gap-3 rounded-2xl p-4 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Completed tasks</p>
                  <p className="text-xl font-bold">
                    {data.totalCompleted} / {data.totalTasks}
                  </p>
                </div>
              </Card>

              <Card className="flex items-center gap-3 rounded-2xl p-4 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Focus time</p>
                  <p className="text-xl font-bold">{data.totalFocusMinutes} min</p>
                </div>
              </Card>

              <Card className="flex items-center gap-3 rounded-2xl p-4 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Categories</p>
                  <p className="text-xl font-bold">{data.categoryBreakdown.length}</p>
                </div>
              </Card>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <Card className="rounded-2xl p-5 shadow-sm">
                <h2 className="mb-4 text-sm font-semibold">XP over time</h2>
                {data.xpOverTime.length === 0 ? (
                  <p className="py-12 text-center text-sm text-muted-foreground">
                    Complete tasks or focus sessions to see your XP trend.
                  </p>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data.xpOverTime}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Area
                          type="monotone"
                          dataKey="xp"
                          stroke="#6366f1"
                          fill="#6366f1"
                          fillOpacity={0.2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>

              <Card className="rounded-2xl p-5 shadow-sm">
                <h2 className="mb-4 text-sm font-semibold">Tasks by category</h2>
                {data.categoryBreakdown.length === 0 ? (
                  <p className="py-12 text-center text-sm text-muted-foreground">
                    Add tasks with categories to view the breakdown.
                  </p>
                ) : (
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.categoryBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="completed" fill="#6366f1" radius={[4, 4, 0, 0]} name="Done" />
                        <Bar dataKey="total" fill="#cbd5e1" radius={[4, 4, 0, 0]} name="Total" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Card>
            </div>
          </>
        )}
      </div>
    </>
  );
}
