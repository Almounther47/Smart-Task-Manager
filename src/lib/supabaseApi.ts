/**
 * Real Supabase implementation of the data layer.
 * Same function signatures as the mock, so hooks and UI never change.
 * Auth-only helpers live in lib/auth.
 */
import { supabase } from './supabase';
import type {
  ActivityLog,
  Attachment,
  Badge,
  DailyQuest,
  Profile,
  Task,
  TaskFilters,
  Workspace,
  WorkspaceMember,
} from '../types';

// ---------------------------------------------------------------------------
// Profiles
// ---------------------------------------------------------------------------

export async function getProfile(userId: string): Promise<Profile> {
  const { data, error } = await supabase!.from('profiles').select('*').eq('id', userId).single();
  if (error) throw error;
  return data as Profile;
}

export async function updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile> {
  const { data, error } = await supabase!
    .from('profiles')
    .update(updates)
    .eq('id', userId)
    .select()
    .single();
  if (error) throw error;
  return data as Profile;
}

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------

export async function getTasks(userId: string, filters: TaskFilters = {}): Promise<Task[]> {
  let query = supabase!.from('tasks').select('*');
  if (filters.workspaceId) {
    query = query.eq('workspace_id', filters.workspaceId);
  } else {
    query = query.eq('user_id', userId);
  }

  // true -> only trashed; false -> active (optionally including subtasks); undefined -> active top-level
  if (filters.includeDeleted === true) query = query.not('deleted_at', 'is', null);
  else if (filters.includeDeleted === false) {
    query = query.is('deleted_at', null);
    if (!filters.includeSubtasks && !filters.parentTaskId) {
      query = query.is('parent_task_id', null);
    }
  } else query = query.is('deleted_at', null).is('parent_task_id', null);

  if (filters.dueDate) query = query.eq('due_date', filters.dueDate);

  const { data, error } = await query.order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Task[];
}

export async function getSubtasks(parentId: string): Promise<Task[]> {
  const { data, error } = await supabase!
    .from('tasks')
    .select('*')
    .eq('parent_task_id', parentId)
    .is('deleted_at', null)
    .order('created_at');
  if (error) throw error;
  return (data ?? []) as Task[];
}

export async function createTask(input: Partial<Task>): Promise<Task> {
  const { data, error } = await supabase!.from('tasks').insert(input).select().single();
  if (error) throw error;
  return data as Task;
}

export async function updateTask(taskId: string, updates: Partial<Task>): Promise<Task> {
  const { data, error } = await supabase!
    .from('tasks')
    .update(updates)
    .eq('id', taskId)
    .select()
    .single();
  if (error) throw error;
  return data as Task;
}

/** Uses the complete_task SQL helper so XP/streak stay atomic server-side. */
export async function completeTask(taskId: string): Promise<Task> {
  const { error } = await supabase!.rpc('complete_task', { task_id: taskId });
  if (error) throw error;
  const { data, error: fetchError } = await supabase!
    .from('tasks')
    .select('*')
    .eq('id', taskId)
    .single();
  if (fetchError) throw fetchError;
  return data as Task;
}

export async function reopenTask(taskId: string): Promise<Task> {
  const { error } = await supabase!.rpc('reopen_task', { task_id: taskId });
  if (error) throw error;
  const { data, error: fetchError } = await supabase!
    .from('tasks')
    .select('*')
    .eq('id', taskId)
    .single();
  if (fetchError) throw fetchError;
  return data as Task;
}

export async function deleteTask(taskId: string, hard = false): Promise<void> {
  if (hard) {
    const { error } = await supabase!.from('tasks').delete().eq('id', taskId);
    if (error) throw error;
  } else {
    await updateTask(taskId, { deleted_at: new Date().toISOString() });
  }
}

export async function restoreTask(taskId: string): Promise<void> {
  await updateTask(taskId, { deleted_at: null });
}

// ---------------------------------------------------------------------------
// Attachments
// ---------------------------------------------------------------------------

export async function getAttachments(taskId: string): Promise<Attachment[]> {
  const { data, error } = await supabase!
    .from('attachments')
    .select('*')
    .eq('task_id', taskId)
    .order('created_at');
  if (error) throw error;
  return (data ?? []) as Attachment[];
}

/** Uploads to the task-attachments bucket, then records a row. */
export async function uploadAttachment(
  taskId: string,
  file: File,
): Promise<Attachment> {
  const path = `${taskId}/${Date.now()}-${file.name}`;
  const { error: uploadError } = await supabase!.storage
    .from('task-attachments')
    .upload(path, file);
  if (uploadError) throw uploadError;

  const { data } = supabase!.storage.from('task-attachments').getPublicUrl(path);
  return addAttachment({
    task_id: taskId,
    file_url: data.publicUrl,
    file_type: 'file',
    file_name: file.name,
  });
}

export async function addAttachment(
  input: Omit<Attachment, 'id' | 'created_at'>,
): Promise<Attachment> {
  const { data, error } = await supabase!.from('attachments').insert(input).select().single();
  if (error) throw error;
  return data as Attachment;
}

export async function deleteAttachment(attachmentId: string): Promise<void> {
  const { error } = await supabase!.from('attachments').delete().eq('id', attachmentId);
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Workspaces
// ---------------------------------------------------------------------------

export async function getWorkspaces(userId: string): Promise<Workspace[]> {
  const { data: memberIds, error: memberError } = await supabase!
    .from('workspace_members')
    .select('workspace_id')
    .eq('user_id', userId);
  if (memberError) throw memberError;

  const ids = (memberIds ?? []).map((m: { workspace_id: string }) => m.workspace_id);
  const { data, error } = await supabase!.from('workspaces').select('*').or(
    ids.length ? `owner_id.eq.${userId},id.in.(${ids.join(',')})` : `owner_id.eq.${userId}`,
  );
  if (error) throw error;
  return (data ?? []) as Workspace[];
}

export async function createWorkspace(userId: string, name: string): Promise<Workspace> {
  const joinCode = Math.random().toString(36).substring(2, 8).toUpperCase();
  const { data, error } = await supabase!
    .from('workspaces')
    .insert({ name, owner_id: userId, join_code: joinCode })
    .select()
    .single();
  if (error) throw error;
  const { error: memberError } = await supabase!
    .from('workspace_members')
    .insert({ workspace_id: data.id, user_id: userId, role: 'owner' });
  if (memberError) throw memberError;
  return data as Workspace;
}

export async function joinWorkspaceByCode(code: string): Promise<Workspace> {
  const { data, error } = await supabase!.rpc('join_workspace_by_code', {
    code: code.trim(),
  });
  if (error) throw error;
  return data as Workspace;
}

export async function deleteWorkspace(workspaceId: string): Promise<void> {
  const { error } = await supabase!.from('workspaces').delete().eq('id', workspaceId);
  if (error) throw error;
}

export async function getWorkspaceMembers(workspaceId: string): Promise<WorkspaceMember[]> {
  const { data, error } = await supabase!
    .from('workspace_members')
    .select('*')
    .eq('workspace_id', workspaceId);
  if (error) throw error;
  const members = (data ?? []) as WorkspaceMember[];
  if (members.length === 0) return [];

  const userIds = members.map((m) => m.user_id);
  const { data: profiles } = await supabase!
    .from('profiles')
    .select('*')
    .in('id', userIds);

  const byId = new Map<string, Profile>(
    ((profiles ?? []) as Profile[]).map((p) => [p.id, p]),
  );
  return members.map((m) => ({
    ...m,
    profile: byId.get(m.user_id),
  }));
}

export async function inviteMember(workspaceId: string, email: string): Promise<WorkspaceMember> {
  const { data: profile, error: lookupError } = await supabase!
    .from('profiles')
    .select('id')
    .eq('email', email.trim().toLowerCase())
    .maybeSingle();

  if (lookupError) throw lookupError;
  if (!profile) throw new Error('No user found with that email yet.');

  const { data, error } = await supabase!
    .from('workspace_members')
    .insert({ workspace_id: workspaceId, user_id: profile.id, role: 'member' })
    .select()
    .single();
  if (error) throw error;
  return data as WorkspaceMember;
}

export async function removeMember(workspaceId: string, userId: string): Promise<void> {
  const { error } = await supabase!
    .from('workspace_members')
    .delete()
    .eq('workspace_id', workspaceId)
    .eq('user_id', userId);
  if (error) throw error;
}

// ---------------------------------------------------------------------------
// Badges + leaderboard
// ---------------------------------------------------------------------------

export async function getBadges(userId: string): Promise<Badge[]> {
  const { data, error } = await supabase!
    .from('badges')
    .select('*')
    .eq('user_id', userId)
    .order('unlocked_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Badge[];
}

export async function awardBadge(userId: string, badgeName: string): Promise<Badge | null> {
  const { data, error } = await supabase!
    .from('badges')
    .insert({ user_id: userId, badge_name: badgeName })
    .select()
    .single();
  if (error) return null; // unique violation = already earned
  return data as Badge;
}

export async function getLeaderboard(): Promise<Profile[]> {
  const { data, error } = await supabase!
    .from('profiles')
    .select('*')
    .order('xp_points', { ascending: false })
    .limit(50);
  if (error) throw error;
  return (data ?? []) as Profile[];
}

export async function getAllProfiles(): Promise<Profile[]> {
  const { data, error } = await supabase!
    .from('profiles')
    .select('*')
    .order('xp_points', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Profile[];
}

export async function getActivityLogs(taskId: string): Promise<ActivityLog[]> {
  const { data, error } = await supabase!
    .from('activity_logs')
    .select('*')
    .eq('task_id', taskId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as ActivityLog[];
}

// ---------------------------------------------------------------------------
// Daily quests — computed client-side from tasks (3 per day, MVP)
// ---------------------------------------------------------------------------

export async function getDailyQuests(userId: string, tasks: Task[]): Promise<DailyQuest[]> {
  const today = new Date().toISOString().slice(0, 10);
  const doneToday = tasks.filter(
    (t) => t.status === 'done' && t.completed_at?.slice(0, 10) === today,
  );
  const highDoneToday = doneToday.filter((t) => t.priority === 'high' || t.priority === 'urgent');
  const plannedAhead = tasks.filter((t) => t.due_date && t.due_date > today && !t.deleted_at);

  return [
    { id: `${userId}-${today}-0`, title: 'Complete 3 tasks today', description: 'Tick off three tasks from your list.', target: 3, progress: Math.min(doneToday.length, 3), xpReward: 30, completed: doneToday.length >= 3 },
    { id: `${userId}-${today}-1`, title: 'Clear 1 high-priority task', description: 'Finish anything marked high or urgent.', target: 1, progress: Math.min(highDoneToday.length, 1), xpReward: 25, completed: highDoneToday.length >= 1 },
    { id: `${userId}-${today}-2`, title: 'Plan tomorrow', description: 'Add at least 2 tasks with a due date of tomorrow.', target: 2, progress: Math.min(plannedAhead.length, 2), xpReward: 20, completed: plannedAhead.length >= 2 },
  ];
}
