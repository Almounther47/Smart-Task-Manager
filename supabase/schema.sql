-- ============================================================
-- STUDYQUEST — FULL SCHEMA (Supabase)
-- Run this entire file in Supabase Dashboard -> SQL Editor -> New query
-- Safe to re-run: every statement is idempotent.
-- ============================================================

-- ------------------------------------------------------------
-- 1. PROFILES (one row per user, auto-created on signup)
-- ------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  productivity_mode text not null default 'chill'
    check (productivity_mode in ('chill', 'crunch')),
  xp_points integer not null default 0,
  current_streak integer not null default 0,
  streak_freezes integer not null default 1,
  last_task_completed_at timestamptz,
  league text not null default 'bronze' check (league in ('bronze', 'silver', 'gold')),
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 2. TASKS (with soft delete for Trash/Archive)
-- ------------------------------------------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  workspace_id uuid, -- filled later; FK added after workspaces table exists
  assignee_id uuid references auth.users (id) on delete set null,
  title text not null,
  description text,
  due_date date,
  start_time time,          -- optional; used for time blocks
  priority text not null default 'medium'
    check (priority in ('low', 'medium', 'high', 'urgent')),
  category text,
  status text not null default 'todo' check (status in ('todo', 'in_progress', 'done')),
  parent_task_id uuid references public.tasks (id) on delete cascade, -- subtasks
  is_recurring boolean not null default false,
  recurrence_rule text check (recurrence_rule in ('daily', 'weekly', 'monthly')),
  is_time_block boolean not null default false, -- e.g. "Gym" calendar block
  completed_at timestamptz, -- used to award bonus XP for early completion
  deleted_at timestamptz,   -- soft delete -> Trash view
  created_at timestamptz not null default now()
);

create index if not exists tasks_user_due_idx on public.tasks (user_id, due_date);
create index if not exists tasks_parent_idx on public.tasks (parent_task_id);

-- ------------------------------------------------------------
-- 3. WORKSPACES
-- ------------------------------------------------------------
create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references auth.users (id) on delete cascade,
  join_code text unique,
  created_at timestamptz not null default now()
);

alter table public.workspaces
  add column if not exists join_code text unique;

-- ------------------------------------------------------------
-- 4. WORKSPACE MEMBERS
-- ------------------------------------------------------------
create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  primary key (workspace_id, user_id)
);

-- Now that workspaces exists, wire tasks.workspace_id to it
alter table public.tasks
  drop constraint if exists tasks_workspace_fk;
alter table public.tasks
  add constraint tasks_workspace_fk
  foreign key (workspace_id) references public.workspaces (id) on delete set null;

-- ------------------------------------------------------------
-- 5. ATTACHMENTS (files + links)
-- ------------------------------------------------------------
create table if not exists public.attachments (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  file_url text not null,
  file_type text not null default 'file' check (file_type in ('file', 'link')),
  file_name text,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- 6. BADGES (unlocked trophies)
-- ------------------------------------------------------------
create table if not exists public.badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  badge_name text not null,
  unlocked_at timestamptz not null default now(),
  unique (user_id, badge_name)
);

-- ============================================================
-- AUTO-CREATE PROFILE ON SIGNUP
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- ROW LEVEL SECURITY — each user sees only their own data
-- ============================================================
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.attachments enable row level security;
alter table public.badges enable row level security;

-- Profiles: readable by everyone (leaderboard), updatable only by the owner
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Tasks: full control of your own tasks
drop policy if exists "Users manage own tasks" on public.tasks;
create policy "Users manage own tasks"
  on public.tasks for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Helper functions (security definer) to avoid RLS recursion between workspaces and workspace_members
create or replace function public.is_workspace_member(ws_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.workspace_members
    where workspace_id = ws_id and user_id = auth.uid()
  );
$$;

create or replace function public.is_workspace_owner(ws_id uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.workspaces
    where id = ws_id and owner_id = auth.uid()
  );
$$;

-- Tasks shared via a workspace: members can view and work on them
drop policy if exists "Workspace members view workspace tasks" on public.tasks;
create policy "Workspace members view workspace tasks"
  on public.tasks for select
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Workspace members update workspace tasks" on public.tasks;
create policy "Workspace members update workspace tasks"
  on public.tasks for update
  using (public.is_workspace_member(workspace_id));

drop policy if exists "Workspace members insert workspace tasks" on public.tasks;
create policy "Workspace members insert workspace tasks"
  on public.tasks for insert
  with check (workspace_id is not null and public.is_workspace_member(workspace_id));

drop policy if exists "Workspace members delete workspace tasks" on public.tasks;
create policy "Workspace members delete workspace tasks"
  on public.tasks for delete
  using (workspace_id is not null and public.is_workspace_member(workspace_id));

-- Workspaces: members view; owners manage
drop policy if exists "Users view their workspaces" on public.workspaces;
create policy "Users view their workspaces"
  on public.workspaces for select
  using (
    owner_id = auth.uid()
    or public.is_workspace_member(id)
  );

drop policy if exists "Owners manage own workspaces" on public.workspaces;
create policy "Owners manage own workspaces"
  on public.workspaces for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Workspace members: see the rosters you belong to or own; owners manage
drop policy if exists "Members view member lists" on public.workspace_members;
create policy "Members view member lists"
  on public.workspace_members for select
  using (
    user_id = auth.uid()
    or public.is_workspace_member(workspace_id)
    or public.is_workspace_owner(workspace_id)
  );

drop policy if exists "Owners manage members" on public.workspace_members;
create policy "Owners manage members"
  on public.workspace_members for all
  using (public.is_workspace_owner(workspace_id))
  with check (public.is_workspace_owner(workspace_id));

drop policy if exists "Members can leave workspaces" on public.workspace_members;
create policy "Members can leave workspaces"
  on public.workspace_members for delete
  using (auth.uid() = user_id);

-- Attachments: follow the parent task's ownership
drop policy if exists "Users manage own attachments" on public.attachments;
create policy "Users manage own attachments"
  on public.attachments for all
  using (exists (select 1 from public.tasks t where t.id = task_id and t.user_id = auth.uid()))
  with check (exists (select 1 from public.tasks t where t.id = task_id and t.user_id = auth.uid()));

-- Badges: readable by everyone (leaderboard), insertable only by the owner
drop policy if exists "Badges are viewable by everyone" on public.badges;
create policy "Badges are viewable by everyone"
  on public.badges for select using (true);

drop policy if exists "Users create own badges" on public.badges;
create policy "Users create own badges"
  on public.badges for insert with check (auth.uid() = user_id);

-- ============================================================
-- STORAGE BUCKET FOR ATTACHMENTS
-- ============================================================
insert into storage.buckets (id, name, public)
values ('task-attachments', 'task-attachments', true)
on conflict (id) do nothing;

drop policy if exists "Authenticated users upload attachments" on storage.objects;
create policy "Authenticated users upload attachments"
  on storage.objects for insert
  with check (bucket_id = 'task-attachments' and auth.role() = 'authenticated');

drop policy if exists "Anyone can view attachments" on storage.objects;
create policy "Anyone can view attachments"
  on storage.objects for select
  using (bucket_id = 'task-attachments');

-- ============================================================
-- HELPER: complete a task + award XP/streak/league/badges atomically
-- ============================================================
create or replace function public.complete_task(task_id uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  actor uuid := auth.uid();
  t public.tasks;
  p public.profiles;
  xp_gain integer;
  new_xp integer;
  new_streak integer;
  new_freezes integer;
  new_league text;
  last_day date;
  today date := (now() at time zone 'utc')::date;
  early_count integer;
begin
  if actor is null then
    raise exception 'Not authenticated';
  end if;

  select * into t from public.tasks where id = task_id;
  if t.id is null then
    raise exception 'Task not found';
  end if;

  if t.user_id <> actor and not (t.workspace_id is not null and public.is_workspace_member(t.workspace_id)) then
    raise exception 'Not authorized to complete this task';
  end if;

  -- Avoid double-awarding if already done
  if t.status = 'done' then
    return;
  end if;

  update public.tasks
    set status = 'done', completed_at = now()
    where id = task_id;

  select * into p from public.profiles where id = actor;
  if p.id is null then
    return;
  end if;

  -- +10 XP base; +20 bonus when completed on/before the due date
  xp_gain := 10 + case when t.due_date is null or today <= t.due_date then 20 else 0 end;
  new_xp := p.xp_points + xp_gain;

  -- Real daily streak logic (increments once per calendar day; uses freeze if 1 day missed)
  last_day := case when p.last_task_completed_at is null then null else (p.last_task_completed_at at time zone 'utc')::date end;
  new_freezes := p.streak_freezes;

  if last_day = today then
    new_streak := greatest(p.current_streak, 1);
  elsif last_day = today - 1 then
    new_streak := p.current_streak + 1;
  elsif last_day = today - 2 and p.streak_freezes > 0 then
    new_freezes := p.streak_freezes - 1;
    new_streak := p.current_streak + 1;
  else
    new_streak := 1;
  end if;

  new_league := case
    when new_xp >= 500 then 'gold'
    when new_xp >= 200 then 'silver'
    else 'bronze'
  end;

  update public.profiles
    set xp_points = new_xp,
        current_streak = new_streak,
        streak_freezes = new_freezes,
        league = new_league,
        last_task_completed_at = now()
    where id = actor;

  -- Auto-award badges
  insert into public.badges (user_id, badge_name)
    values (actor, 'First Steps')
    on conflict (user_id, badge_name) do nothing;

  if new_streak >= 3 then
    insert into public.badges (user_id, badge_name)
      values (actor, 'Streak Starter')
      on conflict (user_id, badge_name) do nothing;
  end if;

  if new_streak >= 7 then
    insert into public.badges (user_id, badge_name)
      values (actor, 'Consistency King')
      on conflict (user_id, badge_name) do nothing;
  end if;

  if new_xp >= 500 then
    insert into public.badges (user_id, badge_name)
      values (actor, 'Level 5')
      on conflict (user_id, badge_name) do nothing;
  end if;

  select count(*) into early_count
    from public.tasks
   where user_id = actor
     and status = 'done'
     and due_date is not null
     and completed_at is not null
     and (completed_at at time zone 'utc')::date <= due_date;

  if early_count >= 5 then
    insert into public.badges (user_id, badge_name)
      values (actor, 'Early Bird')
      on conflict (user_id, badge_name) do nothing;
  end if;
end;
$$;

-- ============================================================
-- HELPER: reopen a task + deduct XP cleanly (prevents XP farming)
-- ============================================================
create or replace function public.reopen_task(task_id uuid)
returns void
language plpgsql
security definer set search_path = public
as $$
declare
  actor uuid := auth.uid();
  t public.tasks;
  p public.profiles;
  xp_loss integer;
  new_xp integer;
  new_league text;
begin
  if actor is null then
    raise exception 'Not authenticated';
  end if;

  select * into t from public.tasks where id = task_id;
  if t.id is null or t.status <> 'done' then
    return;
  end if;

  if t.user_id <> actor and not (t.workspace_id is not null and public.is_workspace_member(t.workspace_id)) then
    raise exception 'Not authorized';
  end if;

  update public.tasks
    set status = 'todo', completed_at = null
    where id = task_id;

  select * into p from public.profiles where id = actor;
  if p.id is null then
    return;
  end if;

  xp_loss := 10 + case
    when t.due_date is null or (t.completed_at at time zone 'utc')::date <= t.due_date then 20
    else 0
  end;
  new_xp := greatest(0, p.xp_points - xp_loss);
  new_league := case
    when new_xp >= 500 then 'gold'
    when new_xp >= 200 then 'silver'
    else 'bronze'
  end;

  update public.profiles
    set xp_points = new_xp,
        league = new_league
    where id = actor;
end;
$$;

-- ============================================================
-- HELPER: look up a user's UUID by exact email for workspace invites
-- ============================================================
create or replace function public.get_user_id_by_email(lookup_email text)
returns uuid
language sql
security definer
stable
set search_path = public, auth
as $$
  select id from auth.users
  where lower(email) = lower(trim(lookup_email))
  limit 1;
$$;

revoke all on function public.get_user_id_by_email(text) from public;
grant execute on function public.get_user_id_by_email(text) to authenticated;

-- ============================================================
-- HELPER: join a workspace using a shareable join code
-- ============================================================
create or replace function public.join_workspace_by_code(code text)
returns public.workspaces
language plpgsql
security definer
set search_path = public
as $$
declare
  ws public.workspaces;
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select * into ws
    from public.workspaces
   where upper(join_code) = upper(trim(code))
   limit 1;

  if ws.id is null then
    raise exception 'Invalid workspace code';
  end if;

  insert into public.workspace_members (workspace_id, user_id, role)
  values (ws.id, auth.uid(), 'member')
  on conflict (workspace_id, user_id) do nothing;

  return ws;
end;
$$;

revoke all on function public.join_workspace_by_code(text) from public;
grant execute on function public.join_workspace_by_code(text) to authenticated;

-- ============================================================
-- OPTIONAL: seed demo data for the MVP
-- Inserts two teammate profiles WITHOUT auth users for
-- leaderboard demo purposes only. Delete this block if unwanted.
-- ============================================================
-- Note: rows here have no auth.users backing; skip this block entirely
-- if you prefer a clean production start.
