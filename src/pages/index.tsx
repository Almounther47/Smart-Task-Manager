import { CheckSquare, CalendarDays } from 'lucide-react';
import { PageHeader } from '../components/shared/PageHeader';
import { TaskList } from '../components/shared/TaskList';
import { TrashView } from '../components/shared/TrashView';
import { DashboardPage } from './DashboardPage';
import { WeekCalendar } from '../components/calendar/WeekCalendar';
import { WorkspacesPage as WorkspacesHub } from '../components/workspaces/WorkspacesPage';
import { WorkspaceDetailPage as WorkspaceDetail } from '../components/workspaces/WorkspaceDetailPage';
import { AiAssistantPage } from '../components/ai/AiAssistantPage';
import { LeaderboardPage as LeaderboardView } from '../components/gamification/LeaderboardPage';
import { AnalyticsPage as AnalyticsView } from '../components/analytics/AnalyticsPage';
import { FacultyPage as FacultyView } from '../components/faculty/FacultyPage';

export { DashboardPage };

export function TasksPage() {
  return (
    <>
      <PageHeader title="Tasks" icon={CheckSquare} description="Everything on your plate" />
      <div className="p-6">
        <TaskList />
      </div>
    </>
  );
}

export function CalendarPage() {
  return (
    <>
      <PageHeader
        title="Calendar"
        icon={CalendarDays}
        description="Drag tasks between days to reschedule"
      />
      <div className="p-6">
        <WeekCalendar />
      </div>
    </>
  );
}

export function AssistantPage() {
  return <AiAssistantPage />;
}

export function LeaderboardPage() {
  return <LeaderboardView />;
}

export function AnalyticsPage() {
  return <AnalyticsView />;
}

export function FacultyPage() {
  return <FacultyView />;
}

export function TrashPage() {
  return <TrashView />;
}

export function WorkspacesPage() {
  return <WorkspacesHub />;
}

export function WorkspaceDetailPage() {
  return <WorkspaceDetail />;
}

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background p-8 text-center">
      <p className="text-6xl font-bold text-primary">404</p>
      <p className="text-muted-foreground">This page doesn't exist.</p>
    </div>
  );
}
