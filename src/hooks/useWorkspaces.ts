/**
 * Workspace hooks: list, create, members, invite (mock-friendly).
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { isSupabaseConfigured } from '../lib/supabase';
import * as mock from '../lib/mockDb';
import * as real from '../lib/supabaseApi';
import { useAuthStore } from './useAuth';

const backend = isSupabaseConfigured ? real : mock;

export function useWorkspaces() {
  const userId = useAuthStore((s) => s.user?.id ?? '');
  return useQuery({
    queryKey: ['workspaces', userId],
    queryFn: () => backend.getWorkspaces(userId),
    enabled: Boolean(userId),
  });
}

export function useCreateWorkspace() {
  const userId = useAuthStore((s) => s.user?.id ?? '');
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (name: string) => backend.createWorkspace(userId, name),
    onSuccess: () => {
      toast.success('Workspace created');
      queryClient.invalidateQueries({ queryKey: ['workspaces', userId] });
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : 'Could not create the workspace.'),
  });
}

export function useJoinWorkspace() {
  const userId = useAuthStore((s) => s.user?.id ?? '');
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => backend.joinWorkspaceByCode(code),
    onSuccess: (ws) => {
      toast.success(`Joined "${ws.name}"`);
      queryClient.invalidateQueries({ queryKey: ['workspaces', userId] });
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : 'Invalid workspace code.'),
  });
}

export function useDeleteWorkspace() {
  const userId = useAuthStore((s) => s.user?.id ?? '');
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (workspaceId: string) => backend.deleteWorkspace(workspaceId),
    onSuccess: () => {
      toast.success('Workspace deleted');
      queryClient.invalidateQueries({ queryKey: ['workspaces', userId] });
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : 'Could not delete workspace.'),
  });
}

export function useWorkspaceMembers(workspaceId: string) {
  return useQuery({
    queryKey: ['workspace-members', workspaceId],
    queryFn: () => backend.getWorkspaceMembers(workspaceId),
  });
}

export function useInviteMember(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (email: string) => backend.inviteMember(workspaceId, email),
    onSuccess: () => {
      toast.success('Invitation sent');
      queryClient.invalidateQueries({ queryKey: ['workspace-members', workspaceId] });
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : 'Could not invite that member.'),
  });
}

export function useRemoveMember(workspaceId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => backend.removeMember(workspaceId, userId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['workspace-members', workspaceId] }),
    onError: () => toast.error('Could not remove the member.'),
  });
}
