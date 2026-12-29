import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { expressApi } from '../lib/expressApi';
import { useAuthStore } from './useAuth';

export function useAnalytics() {
  const userId = useAuthStore((s) => s.user?.id ?? '');
  return useQuery({
    queryKey: ['analytics', userId],
    queryFn: () => expressApi.getAnalytics(),
    enabled: Boolean(userId),
  });
}

export function useCompleteFocusSession() {
  const userId = useAuthStore((s) => s.user?.id ?? '');
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (durationMinutes?: number) =>
      expressApi.completeFocusSession(durationMinutes ?? 25),
    onSuccess: () => {
      toast.success('+15 XP for completing a focus session!');
      queryClient.invalidateQueries({ queryKey: ['profile', userId] });
      queryClient.invalidateQueries({ queryKey: ['analytics', userId] });
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : 'Could not save focus session.');
    },
  });
}
