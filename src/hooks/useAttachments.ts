/**
 * Attachment hooks: list, upload (file), add (link), delete.
 * Real mode uploads to the task-attachments storage bucket.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { isSupabaseConfigured } from '../lib/supabase';
import * as mock from '../lib/mockDb';
import * as real from '../lib/supabaseApi';

const backend = isSupabaseConfigured ? real : mock;

const key = (taskId: string) => ['attachments', taskId];

export function useAttachments(taskId: string) {
  return useQuery({
    queryKey: key(taskId),
    queryFn: () => backend.getAttachments(taskId),
  });
}

export function useAddAttachment(taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { file_url: string; file_type: 'file' | 'link'; file_name?: string | null }) =>
      backend.addAttachment({
        task_id: taskId,
        file_url: input.file_url,
        file_type: input.file_type,
        file_name: input.file_name ?? null,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(taskId) }),
    onError: () => toast.error('Could not save the attachment.'),
  });
}

export function useUploadAttachment(taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      if (isSupabaseConfigured) {
        return real.uploadAttachment(taskId, file);
      }
      // Mock: no real storage; keep a local object URL
      return mock.addAttachment({
        task_id: taskId,
        file_url: URL.createObjectURL(file),
        file_type: 'file',
        file_name: file.name,
      });
    },
    onSuccess: () => {
      toast.success('File uploaded');
      queryClient.invalidateQueries({ queryKey: key(taskId) });
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : 'Upload failed. Please try again.'),
  });
}

export function useDeleteAttachment(taskId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (attachmentId: string) => backend.deleteAttachment(attachmentId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key(taskId) }),
    onError: () => toast.error('Could not remove the attachment.'),
  });
}
