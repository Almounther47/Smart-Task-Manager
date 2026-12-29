import { supabase } from './supabase';
import type { Profile, Task, TaskFilters } from '../types';

const API_BASE = 'http://localhost:3001/api';

async function authFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!supabase) throw new Error('Supabase is not configured');
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error('Not authenticated');

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(init.headers || {}),
    },
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }

  return res.json() as Promise<T>;
}

export interface AnalyticsResponse {
  xpOverTime: Array<{ date: string; xp: number }>;
  categoryBreakdown: Array<{ category: string; total: number; completed: number }>;
  totalFocusMinutes: number;
  totalCompleted: number;
  totalTasks: number;
}

export const expressApi = {
  getTasks: (filters: TaskFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.includeDeleted !== undefined) {
      params.set('includeDeleted', String(filters.includeDeleted));
    }
    if (filters.workspaceId) params.set('workspaceId', filters.workspaceId);
    if (filters.dueDate) params.set('dueDate', filters.dueDate);
    if (filters.includeSubtasks) params.set('includeSubtasks', 'true');
    if (filters.parentTaskId) params.set('parentTaskId', filters.parentTaskId);
    const qs = params.toString();
    return authFetch<Task[]>(`/tasks${qs ? `?${qs}` : ''}`);
  },

  completeTask: (taskId: string) =>
    authFetch<Task>('/tasks/complete', {
      method: 'POST',
      body: JSON.stringify({ taskId }),
    }),

  updateTask: (taskId: string, updates: Partial<Task>) =>
    authFetch<Task>('/tasks/update', {
      method: 'POST',
      body: JSON.stringify({ taskId, updates }),
    }),

  getAnalytics: () => authFetch<AnalyticsResponse>('/analytics'),

  completeFocusSession: (durationMinutes = 25) =>
    authFetch<{ xp_points: number; league: string }>('/focus-session', {
      method: 'POST',
      body: JSON.stringify({ duration_minutes: durationMinutes }),
    }),

  getLeaderboard: () => authFetch<Profile[]>('/leaderboard'),
};
