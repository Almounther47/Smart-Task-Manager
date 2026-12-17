/**
 * Profile + gamification hooks. Reads the profile, awards come from the
 * task completion flow (mock mirrors complete_task; real mode uses the
 * SQL helper server-side).
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { isSupabaseConfigured } from '../lib/supabase';
import * as mock from '../lib/mockDb';
import * as real from '../lib/supabaseApi';
import { useAuthStore } from './useAuth';
import type { Profile, Task } from '../types';

const backend = isSupabaseConfigured ? real : mock;

export function useProfile() {
  const userId = useAuthStore((s) => s.user?.id ?? '');
  return useQuery({
    queryKey: ['profile', userId],
    queryFn: () => backend.getProfile(userId),
    enabled: Boolean(userId),
  });
}

export function useDailyQuests(tasks: Task[] | undefined) {
  const userId = useAuthStore((s) => s.user?.id ?? '');
  return useQuery({
    queryKey: ['quests', userId, tasks?.length],
    queryFn: () => backend.getDailyQuests(userId, tasks ?? []),
    enabled: Boolean(userId) && tasks !== undefined,
  });
}

export function useLeaderboard() {
  return useQuery({
    queryKey: ['leaderboard'],
    queryFn: () => backend.getLeaderboard(),
  });
}

export function useBadges() {
  const userId = useAuthStore((s) => s.user?.id ?? '');
  return useQuery({
    queryKey: ['badges', userId],
    queryFn: () => backend.getBadges(userId),
    enabled: Boolean(userId),
  });
}

export function useUpdateProfile() {
  const userId = useAuthStore((s) => s.user?.id ?? '');
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (updates: Partial<Profile>) => backend.updateProfile(userId, updates),
    onSuccess: () => {
      toast.success('Profile updated');
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : 'Could not update profile.'),
  });
}
