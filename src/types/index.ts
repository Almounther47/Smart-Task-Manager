/**
 * Shared domain types for Smart Task Manager.
 * Every layer (mock adapter, Supabase adapter, hooks, UI) speaks these types,
 * so swapping the backend never touches the UI.
 */

export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type RecurrenceRule = 'daily' | 'weekly' | 'monthly' | null;
export type ProductivityMode = 'chill' | 'crunch';
export type League = 'bronze' | 'silver' | 'gold';
export type WorkspaceRole = 'owner' | 'member';
export type AttachmentType = 'file' | 'link';

export interface Task {
  id: string;
  user_id: string;
  workspace_id: string | null;
  assignee_id: string | null;
  title: string;
  description: string | null;
  /** ISO date string (yyyy-MM-dd) or null */
  due_date: string | null;
  /** ISO time string (HH:mm:ss) or null */
  start_time: string | null;
  priority: Priority;
  category: string | null;
  status: TaskStatus;
  parent_task_id: string | null;
  is_recurring: boolean;
  recurrence_rule: RecurrenceRule;
  /** True for calendar "time blocks" like "Gym" — not real tasks */
  is_time_block: boolean;
  completed_at: string | null;
  /** Soft-delete timestamp; non-null means the task sits in Trash */
  deleted_at: string | null;
  created_at: string;
}

export interface Profile {
  id: string;
  email?: string;
  full_name: string;
  avatar_url: string | null;
  role?: 'student' | 'faculty';
  productivity_mode: ProductivityMode;
  xp_points: number;
  current_streak: number;
  streak_freezes: number;
  last_task_completed_at: string | null;
  league: League;
  created_at: string;
}

export interface TaskFilters {
  dueDate?: string;
  includeDeleted?: boolean;
  workspaceId?: string;
  parentTaskId?: string;
  includeSubtasks?: boolean;
}

export interface ActivityLog {
  id: string;
  task_id: string;
  user_id: string;
  action: string;
  created_at: string;
}

export interface FocusSession {
  id: string;
  user_id: string;
  duration_minutes: number;
  xp_earned: number;
  completed_at: string;
}

export interface Workspace {
  id: string;
  name: string;
  owner_id: string;
  join_code?: string | null;
  created_at: string;
}

export interface WorkspaceMember {
  workspace_id: string;
  user_id: string;
  role: WorkspaceRole;
  /** Joined profile data for display */
  profile?: Profile;
}

export interface Attachment {
  id: string;
  task_id: string;
  file_url: string;
  file_type: AttachmentType;
  file_name: string | null;
  created_at: string;
}

export interface Badge {
  id: string;
  user_id: string;
  badge_name: string;
  unlocked_at: string;
}

/** A single daily quest; the MVP hardcodes 3 per day (see DAILY_QUEST_COUNT). */
export interface DailyQuest {
  id: string;
  title: string;
  description: string;
  target: number;
  progress: number;
  xpReward: number;
  completed: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  /** Tasks the assistant proposed; shown as an accept/reject card */
  proposedTasks?: ProposedTask[];
  createdAt: number;
}

export interface ProposedSubtask {
  title: string;
  due_date: string | null;
  start_time?: string | null;
  priority: Priority;
}

export interface ProposedTask {
  title: string;
  due_date: string | null;
  start_time?: string | null;
  priority: Priority;
  category: string | null;
  subtasks?: ProposedSubtask[];
}
