import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from './components/ui/sonner';
import { AppLayout } from './components/layout/AppLayout';
import { useUiStore } from './store/uiStore';
import { useAuthStore } from './hooks/useAuth';
import { RequireAuth, RedirectIfAuthed, AuthPage } from './components/auth/AuthPage';
import {
  DashboardPage,
  TasksPage,
  CalendarPage,
  AssistantPage,
  LeaderboardPage,
  AnalyticsPage,
  FacultyPage,
  TrashPage,
  WorkspacesPage,
  WorkspaceDetailPage,
  NotFoundPage,
} from './pages';

export default function App() {
  // Sync sidebar collapse on small screens once, on mount, and load initial auth session
  useEffect(() => {
    if (window.innerWidth < 768) useUiStore.getState().setSidebarOpen(false);
    void useAuthStore.getState().refresh();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
    <BrowserRouter>
      <Routes>
        <Route
          path="/auth/sign-in"
          element={
            <RedirectIfAuthed>
              <AuthPage mode="signin" />
            </RedirectIfAuthed>
          }
        />
        <Route
          path="/auth/sign-up"
          element={
            <RedirectIfAuthed>
              <AuthPage mode="signup" />
            </RedirectIfAuthed>
          }
        />
        <Route
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="assistant" element={<AssistantPage />} />
          <Route path="leaderboard" element={<LeaderboardPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="faculty" element={<FacultyPage />} />
          <Route path="trash" element={<TrashPage />} />
          <Route path="workspaces" element={<WorkspacesPage />} />
          <Route path="workspaces/:workspaceId" element={<WorkspaceDetailPage />} />
        </Route>
        <Route path="/auth" element={<Navigate to="/auth/sign-in" replace />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <Toaster position="bottom-right" richColors />
    </BrowserRouter>
    </QueryClientProvider>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000, refetchOnWindowFocus: false },
  },
});
