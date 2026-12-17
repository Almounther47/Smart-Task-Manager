/**
 * In-browser mock database.
 *
 * Mirrors the exact interface of the real Supabase data layer (src/lib/db.ts)
 * so swapping backends is a one-line change. Data persists in localStorage,
 * so a page reload keeps your tasks, XP and streak.
 */
import type {
  Attachment,
  Badge,
  DailyQuest,
  Profile,
  ProposedTask,
  Task,
  Workspace,
  WorkspaceMember,
} from '../types';

const STORAGE_KEY = 'stm-mock-db-v1';

/** MVP hardcodes 3 daily quests; the generator below is data-driven so this is configurable later. */
export const DAILY_QUEST_COUNT = 3;

/** XP awarded per completed task / early-completion bonus (mirrors the SQL helper). */
export const XP_PER_TASK = 10;
export const XP_EARLY_BONUS = 20;

export interface MockDatabase {
  currentUserId: string;
  profiles: Profile[];
  tasks: Task[];
  workspaces: Workspace[];
  workspace_members: WorkspaceMember[];
  attachments: Attachment[];
  badges: Badge[];
}

const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `id-${Math.random().toString(36).slice(2)}${Date.now()}`;

/** yyyy-MM-dd offset from today, for seed dates that always look current. */
const dayOffset = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
};

const isoOffset = (days: number, hours = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(d.getHours() + hours);
  return d.toISOString();
};

function seedDatabase(): MockDatabase {
  const me = 'me-0001';
  const teammateA = 'user-alia';
  const teammateB = 'user-omar';

  const meProfile: Profile = {
    id: me,
    full_name: 'You',
    avatar_url: null,
    productivity_mode: 'chill',
    xp_points: 240,
    current_streak: 4,
    streak_freezes: 1,
    last_task_completed_at: isoOffset(0, -22),
    league: 'silver',
    created_at: isoOffset(-30),
  };

  const tasks: Task[] = [
    {
      id: uid(),
      user_id: me,
      workspace_id: null,
      assignee_id: null,
      title: 'Finish lab report for CS204',
      description: 'Include the measurement tables and write the conclusion.',
      due_date: dayOffset(0),
      start_time: null,
      priority: 'high',
      category: 'Studies',
      status: 'in_progress',
      parent_task_id: null,
      is_recurring: false,
      recurrence_rule: null,
      is_time_block: false,
      completed_at: null,
      deleted_at: null,
      created_at: isoOffset(-3),
    },
    {
      id: uid(),
      user_id: me,
      workspace_id: null,
      assignee_id: null,
      title: 'Review lecture 8 slides',
      description: null,
      due_date: dayOffset(0),
      start_time: null,
      priority: 'medium',
      category: 'Studies',
      status: 'todo',
      parent_task_id: null,
      is_recurring: false,
      recurrence_rule: null,
      is_time_block: false,
      completed_at: null,
      deleted_at: null,
      created_at: isoOffset(-1),
    },
    {
      id: uid(),
      user_id: me,
      workspace_id: null,
      assignee_id: null,
      title: 'Gym session',
      description: null,
      due_date: dayOffset(0),
      start_time: '18:00:00',
      priority: 'low',
      category: 'Health',
      status: 'todo',
      parent_task_id: null,
      is_recurring: false,
      recurrence_rule: null,
      is_time_block: true,
      completed_at: null,
      deleted_at: null,
      created_at: isoOffset(-2),
    },
    {
      id: uid(),
      user_id: me,
      workspace_id: null,
      assignee_id: null,
      title: 'Call the bank about card',
      description: null,
      due_date: dayOffset(1),
      start_time: null,
      priority: 'urgent',
      category: 'Personal',
      status: 'todo',
      parent_task_id: null,
      is_recurring: false,
      recurrence_rule: null,
      is_time_block: false,
      completed_at: null,
      deleted_at: null,
      created_at: isoOffset(-1),
    },
    {
      id: uid(),
      user_id: me,
      workspace_id: null,
      assignee_id: null,
      title: 'Buy groceries',
      description: 'Milk, eggs, coffee, rice.',
      due_date: dayOffset(2),
      start_time: null,
      priority: 'low',
      category: 'Personal',
      status: 'todo',
      parent_task_id: null,
      is_recurring: false,
      recurrence_rule: null,
      is_time_block: false,
      completed_at: null,
      deleted_at: null,
      created_at: isoOffset(0),
    },
    {
      id: uid(),
      user_id: me,
      workspace_id: null,
      assignee_id: null,
      title: 'Water the plants',
      description: null,
      due_date: dayOffset(0),
      start_time: null,
      priority: 'low',
      category: 'Home',
      status: 'todo',
      parent_task_id: null,
      is_recurring: true,
      recurrence_rule: 'weekly',
      is_time_block: false,
      completed_at: null,
      deleted_at: null,
      created_at: isoOffset(-7),
    },
    // Completed earlier this week — feeds streak/quest progress
    {
      id: uid(),
      user_id: me,
      workspace_id: null,
      assignee_id: null,
      title: 'Submit quiz 5',
      description: null,
      due_date: dayOffset(-1),
      start_time: null,
      priority: 'high',
      category: 'Studies',
      status: 'done',
      parent_task_id: null,
      is_recurring: false,
      recurrence_rule: null,
      is_time_block: false,
      completed_at: isoOffset(-1, -5),
      deleted_at: null,
      created_at: isoOffset(-2),
    },
    {
      id: uid(),
      user_id: me,
      workspace_id: null,
      assignee_id: null,
      title: 'Read chapter 4',
      description: null,
      due_date: dayOffset(0),
      start_time: null,
      priority: 'medium',
      category: 'Studies',
      status: 'done',
      parent_task_id: null,
      is_recurring: false,
      recurrence_rule: null,
      is_time_block: false,
      completed_at: isoOffset(0, -6),
      deleted_at: null,
      created_at: isoOffset(-1),
    },
    // A parent task with subtasks — demonstrates the subtask engine
    {
      id: 'parent-project',
      user_id: me,
      workspace_id: 'ws-group-project',
      assignee_id: null,
      title: 'Prepare group presentation',
      description: 'Due end of week — split across the team.',
      due_date: dayOffset(3),
      start_time: null,
      priority: 'high',
      category: 'Studies',
      status: 'in_progress',
      parent_task_id: null,
      is_recurring: false,
      recurrence_rule: null,
      is_time_block: false,
      completed_at: null,
      deleted_at: null,
      created_at: isoOffset(-4),
    },
    {
      id: uid(),
      user_id: me,
      workspace_id: 'ws-group-project',
      assignee_id: teammateA,
      title: 'Design slides for intro section',
      description: null,
      due_date: dayOffset(2),
      start_time: null,
      priority: 'medium',
      category: 'Studies',
      status: 'todo',
      parent_task_id: 'parent-project',
      is_recurring: false,
      recurrence_rule: null,
      is_time_block: false,
      completed_at: null,
      deleted_at: null,
      created_at: isoOffset(-3),
    },
    {
      id: uid(),
      user_id: me,
      workspace_id: 'ws-group-project',
      assignee_id: me,
      title: 'Write speaker notes',
      description: null,
      due_date: dayOffset(2),
      start_time: null,
      priority: 'medium',
      category: 'Studies',
      status: 'todo',
      parent_task_id: 'parent-project',
      is_recurring: false,
      recurrence_rule: null,
      is_time_block: false,
      completed_at: null,
      deleted_at: null,
      created_at: isoOffset(-3),
    },
    // One trashed task so the Trash view has content
    {
      id: uid(),
      user_id: me,
      workspace_id: null,
      assignee_id: null,
      title: 'Old: reorganize desk',
      description: null,
      due_date: null,
      start_time: null,
      priority: 'low',
      category: 'Home',
      status: 'todo',
      parent_task_id: null,
      is_recurring: false,
      recurrence_rule: null,
      is_time_block: false,
      completed_at: null,
      deleted_at: isoOffset(-5),
      created_at: isoOffset(-10),
    },
  ];

  return {
    currentUserId: me,
    profiles: [
      meProfile,
      { ...meProfile, id: teammateA, full_name: 'Alia', xp_points: 410, current_streak: 9, league: 'gold' },
      { ...meProfile, id: teammateB, full_name: 'Omar', xp_points: 110, current_streak: 1, league: 'bronze' },
    ],
    tasks,
    workspaces: [{ id: 'ws-group-project', name: 'CS204 Group Project', owner_id: me, created_at: isoOffset(-6) }],
    workspace_members: [
      { workspace_id: 'ws-group-project', user_id: me, role: 'owner' },
      { workspace_id: 'ws-group-project', user_id: teammateA, role: 'member' },
      { workspace_id: 'ws-group-project', user_id: teammateB, role: 'member' },
    ],
    attachments: [],
    badges: [
      { id: uid(), user_id: me, badge_name: 'First Steps', unlocked_at: isoOffset(-28) },
      { id: uid(), user_id: me, badge_name: 'Streak Starter', unlocked_at: isoOffset(-4) },
    ],
  };
}

let db: MockDatabase | null = null;

/** Clones plain objects/arrays so callers can never mutate the store directly. */
const clone = <T,>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

function loadDb(): MockDatabase {
  if (db) return db;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      db = JSON.parse(raw) as MockDatabase;
      return db;
    }
  } catch {
    // Corrupted storage falls through to a fresh seed.
  }
  db = seedDatabase();
  persist();
  return db;
}

function persist() {
  if (db) localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

/** Simulates network latency so loading skeletons are exercised in mock mode. */
const latency = () => new Promise((resolve) => setTimeout(resolve, 120 + Math.random() * 180));

// ---------------------------------------------------------------------------
// Profiles
// ---------------------------------------------------------------------------

export async function getProfile(userId: string): Promise<Profile> {
  await latency();
  const store = loadDb();
  const profile = store.profiles.find((p) => p.id === userId);
  if (!profile) throw new Error('Profile not found');
  return clone(profile);
}

export async function updateProfile(userId: string, updates: Partial<Profile>): Promise<Profile> {
  await latency();
  const store = loadDb();
  const profile = store.profiles.find((p) => p.id === userId);
  if (!profile) throw new Error('Profile not found');
  Object.assign(profile, updates);
  persist();
  return clone(profile);
}

// ---------------------------------------------------------------------------
// Tasks
// ---------------------------------------------------------------------------

export interface TaskFilters {
  /** yyyy-MM-dd; returns tasks due exactly this day */
  dueDate?: string;
  /** Non-null excludes trashed tasks; false returns only trashed tasks */
  includeDeleted?: boolean;
  workspaceId?: string;
  /** Only tasks whose parent matches (used to fetch subtasks) */
  parentTaskId?: string;
  /** When true, include subtasks alongside top-level tasks (e.g. Calendar) */
  includeSubtasks?: boolean;
}

export async function getTasks(userId: string, filters: TaskFilters = {}): Promise<Task[]> {
  await latency();
  const store = loadDb();
  let rows = store.tasks.filter((t) => t.user_id === userId);

  if (filters.dueDate) rows = rows.filter((t) => t.due_date === filters.dueDate);
  if (filters.workspaceId) rows = rows.filter((t) => t.workspace_id === filters.workspaceId);
  if (filters.parentTaskId) rows = rows.filter((t) => t.parent_task_id === filters.parentTaskId);

  // includeDeleted=true -> only trashed (Trash view); false -> active only;
  // undefined -> default list hides trashed tasks and collapsed subtask children
  if (filters.includeDeleted === true) rows = rows.filter((t) => t.deleted_at);
  else if (filters.includeDeleted === false) {
    rows = rows.filter((t) => !t.deleted_at && (filters.includeSubtasks || filters.parentTaskId || !t.parent_task_id));
  } else rows = rows.filter((t) => !t.deleted_at && !t.parent_task_id);

  return clone(rows);
}

export async function getSubtasks(parentId: string): Promise<Task[]> {
  await latency();
  const store = loadDb();
  return clone(store.tasks.filter((t) => t.parent_task_id === parentId && !t.deleted_at));
}

export async function createTask(input: Partial<Task>): Promise<Task> {
  await latency();
  const store = loadDb();
  const now = new Date().toISOString();
  const task: Task = {
    id: uid(),
    user_id: input.user_id ?? store.currentUserId,
    workspace_id: input.workspace_id ?? null,
    assignee_id: input.assignee_id ?? null,
    title: input.title ?? 'Untitled task',
    description: input.description ?? null,
    due_date: input.due_date ?? null,
    start_time: input.start_time ?? null,
    priority: input.priority ?? 'medium',
    category: input.category ?? null,
    status: input.status ?? 'todo',
    parent_task_id: input.parent_task_id ?? null,
    is_recurring: input.is_recurring ?? false,
    recurrence_rule: input.recurrence_rule ?? null,
    is_time_block: input.is_time_block ?? false,
    completed_at: null,
    deleted_at: null,
    created_at: now,
  };
  store.tasks.push(task);
  persist();
  return clone(task);
}

export async function updateTask(taskId: string, updates: Partial<Task>): Promise<Task> {
  await latency();
  const store = loadDb();
  const task = store.tasks.find((t) => t.id === taskId);
  if (!task) throw new Error('Task not found');
  Object.assign(task, updates);
  persist();
  return clone(task);
}

/**
 * Completing a task awards XP and advances the streak, mirroring the
 * complete_task SQL helper on the real backend.
 */
export async function completeTask(taskId: string): Promise<Task> {
  await latency();
  const store = loadDb();
  const task = store.tasks.find((t) => t.id === taskId);
  if (!task) throw new Error('Task not found');
  task.status = 'done';
  task.completed_at = new Date().toISOString();

  const profile = store.profiles.find((p) => p.id === task.user_id);
  if (profile) {
    const wasOnTime =
      task.due_date && task.completed_at.slice(0, 10) <= task.due_date ? XP_EARLY_BONUS : 0;
    profile.xp_points += XP_PER_TASK + wasOnTime;
    profile.current_streak += 1;
    profile.last_task_completed_at = task.completed_at;
    // Bronze < 300, Silver < 800, Gold >= 800 (mirrors the real engine)
    profile.league = profile.xp_points >= 800 ? 'gold' : profile.xp_points >= 300 ? 'silver' : 'bronze';
  }
  persist();
  return clone(task);
}

export async function reopenTask(taskId: string): Promise<Task> {
  await latency();
  const store = loadDb();
  const task = store.tasks.find((t) => t.id === taskId);
  if (!task) throw new Error('Task not found');
  task.status = 'todo';
  task.completed_at = null;
  const profile = store.profiles.find((p) => p.id === task.user_id);
  if (profile) {
    profile.xp_points = Math.max(0, profile.xp_points - XP_PER_TASK);
    profile.current_streak = Math.max(0, profile.current_streak - 1);
  }
  persist();
  return clone(task);
}

export async function deleteTask(taskId: string, hard = false): Promise<void> {
  await latency();
  const store = loadDb();
  if (hard) {
    // Hard delete removes the task and its subtasks
    store.tasks = store.tasks.filter((t) => t.id !== taskId && t.parent_task_id !== taskId);
  } else {
    const task = store.tasks.find((t) => t.id === taskId);
    if (task) task.deleted_at = new Date().toISOString();
  }
  persist();
}

export async function restoreTask(taskId: string): Promise<void> {
  await latency();
  const store = loadDb();
  const task = store.tasks.find((t) => t.id === taskId);
  if (task) task.deleted_at = null;
  persist();
}

// ---------------------------------------------------------------------------
// Attachments
// ---------------------------------------------------------------------------

export async function getAttachments(taskId: string): Promise<Attachment[]> {
  await latency();
  return clone(loadDb().attachments.filter((a) => a.task_id === taskId));
}

export async function addAttachment(input: Omit<Attachment, 'id' | 'created_at'>): Promise<Attachment> {
  await latency();
  const store = loadDb();
  const attachment: Attachment = {
    id: uid(),
    task_id: input.task_id,
    file_url: input.file_url,
    file_type: input.file_type,
    file_name: input.file_name ?? null,
    created_at: new Date().toISOString(),
  };
  store.attachments.push(attachment);
  persist();
  return clone(attachment);
}

export async function deleteAttachment(attachmentId: string): Promise<void> {
  await latency();
  const store = loadDb();
  store.attachments = store.attachments.filter((a) => a.id !== attachmentId);
  persist();
}

// ---------------------------------------------------------------------------
// Workspaces
// ---------------------------------------------------------------------------

export async function getWorkspaces(userId: string): Promise<Workspace[]> {
  await latency();
  const store = loadDb();
  const memberOf = store.workspace_members.filter((m) => m.user_id === userId).map((m) => m.workspace_id);
  return clone(store.workspaces.filter((w) => w.owner_id === userId || memberOf.includes(w.id)));
}

export async function createWorkspace(userId: string, name: string): Promise<Workspace> {
  await latency();
  const store = loadDb();
  const join_code = Math.random().toString(36).substring(2, 8).toUpperCase();
  const workspace: Workspace = { id: uid(), name, owner_id: userId, join_code, created_at: new Date().toISOString() };
  store.workspaces.push(workspace);
  store.workspace_members.push({ workspace_id: workspace.id, user_id: userId, role: 'owner' });
  persist();
  return clone(workspace);
}

export async function joinWorkspaceByCode(code: string): Promise<Workspace> {
  await latency();
  const store = loadDb();
  const ws = store.workspaces.find((w) => w.join_code?.toUpperCase() === code.trim().toUpperCase());
  if (!ws) throw new Error('Invalid workspace code');
  persist();
  return clone(ws);
}

export async function deleteWorkspace(workspaceId: string): Promise<void> {
  await latency();
  const store = loadDb();
  store.workspaces = store.workspaces.filter((w) => w.id !== workspaceId);
  store.workspace_members = store.workspace_members.filter((m) => m.workspace_id !== workspaceId);
  persist();
}

export async function getWorkspaceMembers(workspaceId: string): Promise<WorkspaceMember[]> {
  await latency();
  const store = loadDb();
  return clone(
    store.workspace_members
      .filter((m) => m.workspace_id === workspaceId)
      .map((m) => ({ ...m, profile: store.profiles.find((p) => p.id === m.user_id) })),
  );
}

/** Mock invite: "finds" an existing user by email prefix or creates a placeholder profile. */
export async function inviteMember(workspaceId: string, email: string): Promise<WorkspaceMember> {
  await latency();
  const store = loadDb();
  const name = email.split('@')[0].replace(/[._-]/g, ' ');
  let profile = store.profiles.find((p) => p.full_name.toLowerCase() === name.toLowerCase());
  if (!profile) {
    profile = {
      id: uid(),
      full_name: name,
      avatar_url: null,
      productivity_mode: 'chill',
      xp_points: 0,
      current_streak: 0,
      streak_freezes: 1,
      last_task_completed_at: null,
      league: 'bronze',
      created_at: new Date().toISOString(),
    };
    store.profiles.push(profile);
  }
  const exists = store.workspace_members.some(
    (m) => m.workspace_id === workspaceId && m.user_id === profile!.id,
  );
  if (!exists) store.workspace_members.push({ workspace_id: workspaceId, user_id: profile.id, role: 'member' });
  persist();
  return clone({ workspace_id: workspaceId, user_id: profile.id, role: 'member', profile });
}

export async function removeMember(workspaceId: string, userId: string): Promise<void> {
  await latency();
  const store = loadDb();
  store.workspace_members = store.workspace_members.filter(
    (m) => !(m.workspace_id === workspaceId && m.user_id === userId),
  );
  persist();
}

// ---------------------------------------------------------------------------
// Badges + leaderboard
// ---------------------------------------------------------------------------

export async function getBadges(userId: string): Promise<Badge[]> {
  await latency();
  return clone(loadDb().badges.filter((b) => b.user_id === userId));
}

export async function awardBadge(userId: string, badgeName: string): Promise<Badge | null> {
  await latency();
  const store = loadDb();
  if (store.badges.some((b) => b.user_id === userId && b.badge_name === badgeName)) return null;
  const badge: Badge = { id: uid(), user_id: userId, badge_name: badgeName, unlocked_at: new Date().toISOString() };
  store.badges.push(badge);
  persist();
  return clone(badge);
}

export async function getLeaderboard(): Promise<Profile[]> {
  await latency();
  return clone([...loadDb().profiles].sort((a, b) => b.xp_points - a.xp_points));
}

// ---------------------------------------------------------------------------
// Daily quests (3 per day, generated deterministically per user per day)
// ---------------------------------------------------------------------------

interface QuestTemplate {
  title: string;
  description: string;
  target: number;
  xpReward: number;
  /** Computes current progress from the user's tasks */
  progress: (tasks: Task[], todayIso: string) => number;
}

const QUEST_TEMPLATES: QuestTemplate[] = [
  {
    title: 'Complete 3 tasks today',
    description: 'Tick off three tasks from your list.',
    target: 3,
    xpReward: 30,
    progress: (tasks, today) => tasks.filter((t) => t.status === 'done' && t.completed_at?.slice(0, 10) === today).length,
  },
  {
    title: 'Clear 1 high-priority task',
    description: 'Finish anything marked high or urgent.',
    target: 1,
    xpReward: 25,
    progress: (tasks, today) =>
      tasks.filter(
        (t) =>
          t.status === 'done' &&
          t.completed_at?.slice(0, 10) === today &&
          (t.priority === 'high' || t.priority === 'urgent'),
      ).length,
  },
  {
    title: 'Plan tomorrow',
    description: 'Add at least 2 tasks with a due date of tomorrow.',
    target: 2,
    xpReward: 20,
    progress: (tasks, today) =>
      tasks.filter((t) => t.due_date && t.due_date > today && !t.deleted_at).length,
  },
];

export async function getDailyQuests(userId: string, tasks: Task[]): Promise<DailyQuest[]> {
  await latency();
  const today = new Date().toISOString().slice(0, 10);
  // Rotate templates daily so the set feels fresh but stays deterministic per day
  const dayIndex = Math.floor(new Date(today).getTime() / 86_400_000);
  const picked = [0, 1, 2].map((i) => QUEST_TEMPLATES[(dayIndex + i) % QUEST_TEMPLATES.length]);

  return picked.map((template, i) => {
    const progress = Math.min(template.progress(tasks, today), template.target);
    return {
      id: `${userId}-${today}-${i}`,
      title: template.title,
      description: template.description,
      target: template.target,
      progress,
      xpReward: template.xpReward,
      completed: progress >= template.target,
    };
  });
}

// ---------------------------------------------------------------------------
// Mocked AI scheduler
// ---------------------------------------------------------------------------

/** Simulates the AI: parses the prompt for keywords and returns proposed tasks. */
export async function mockAiSchedule(prompt: string, mode: 'chill' | 'crunch'): Promise<ProposedTask[]> {
  await new Promise((resolve) => setTimeout(resolve, 900));
  const today = new Date();
  const inDays = (n: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };

  const lower = prompt.toLowerCase();
  const isExam = /exam|quiz|test|midterm|final/.test(lower);
  const isProject = /project|report|presentation|assignment/.test(lower);
  const isChores = /clean|grocer|laundry|organiz/.test(lower);

  if (mode === 'crunch') {
    if (isExam) {
      return [
        { title: 'Make a revision sheet', due_date: inDays(1), priority: 'urgent', category: 'Studies' },
        { title: 'Solve 3 past papers', due_date: inDays(2), priority: 'urgent', category: 'Studies' },
        { title: 'Review weak topics', due_date: inDays(3), priority: 'high', category: 'Studies' },
        { title: 'Final skim the morning before', due_date: inDays(4), priority: 'medium', category: 'Studies' },
      ];
    }
    return [
      { title: 'Break the work into 4 chunks', due_date: inDays(0), priority: 'high', category: 'Studies' },
      { title: 'Deep work block #1 (90 min)', due_date: inDays(0), priority: 'high', category: 'Studies' },
      { title: 'Deep work block #2 (90 min)', due_date: inDays(1), priority: 'high', category: 'Studies' },
      { title: 'Review and polish', due_date: inDays(2), priority: 'medium', category: 'Studies' },
    ];
  }

  if (isExam) {
    return [
      { title: 'Gather notes and slides', due_date: inDays(2), priority: 'medium', category: 'Studies' },
      { title: 'Skim key chapters', due_date: inDays(4), priority: 'medium', category: 'Studies' },
      { title: 'One practice run', due_date: inDays(6), priority: 'low', category: 'Studies' },
    ];
  }
  if (isProject) {
    return [
      { title: 'Outline the structure', due_date: inDays(1), priority: 'medium', category: 'Studies' },
      { title: 'Draft first section', due_date: inDays(3), priority: 'medium', category: 'Studies' },
      { title: 'Review with the group', due_date: inDays(5), priority: 'low', category: 'Studies' },
    ];
  }
  if (isChores) {
    return [
      { title: 'Tidy for 15 minutes', due_date: inDays(1), priority: 'low', category: 'Home' },
      { title: 'Restock supplies', due_date: inDays(3), priority: 'low', category: 'Home' },
    ];
  }
  return [
    { title: 'Plan the week ahead', due_date: inDays(1), priority: 'medium', category: 'Personal' },
    { title: 'Take a proper break', due_date: inDays(0), priority: 'low', category: 'Health' },
  ];
}
