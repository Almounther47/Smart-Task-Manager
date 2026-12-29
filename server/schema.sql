-- ============================================================
-- STUDYQUEST — PHASE 2 & 3 ADDITIONS (Run in Supabase SQL Editor)
-- ============================================================

-- 1. Add email and role columns to profiles
alter table public.profiles
  add column if not exists email text;

alter table public.profiles
  add column if not exists role text not null default 'student'
  check (role in ('student', 'faculty'));

-- Backfill existing profile emails from auth.users
update public.profiles p
set email = lower(u.email)
from auth.users u
where p.id = u.id and (p.email is null or p.email = '');

-- Keep email synced on new signups
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    lower(new.email),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

-- 2. Focus Sessions table (Pomodoro timer)
create table if not exists public.focus_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  duration_minutes integer not null default 25,
  xp_earned integer not null default 15,
  completed_at timestamptz not null default now()
);

alter table public.focus_sessions enable row level security;

drop policy if exists "Users manage own focus sessions" on public.focus_sessions;
create policy "Users manage own focus sessions"
  on public.focus_sessions for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 3. Activity Logs table (Task update audit trail)
create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  action text not null,
  created_at timestamptz not null default now()
);

create index if not exists activity_logs_task_idx on public.activity_logs (task_id, created_at desc);

alter table public.activity_logs enable row level security;

drop policy if exists "Users view logs for accessible tasks" on public.activity_logs;
create policy "Users view logs for accessible tasks"
  on public.activity_logs for select
  using (
    exists (
      select 1 from public.tasks t
      where t.id = task_id
        and (t.user_id = auth.uid() or (t.workspace_id is not null and public.is_workspace_member(t.workspace_id)))
    )
  );

drop policy if exists "Users insert own activity logs" on public.activity_logs;
create policy "Users insert own activity logs"
  on public.activity_logs for insert
  with check (auth.uid() = user_id);

-- 4. Faculty RLS policy on profiles (allows faculty to SELECT all profiles)
create or replace function public.is_faculty()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'faculty'
  );
$$;

drop policy if exists "Faculty can view all profiles" on public.profiles;
create policy "Faculty can view all profiles"
  on public.profiles for select
  using (public.is_faculty());

-- 5. Streak Freeze Shop purchase helper (50 XP -> +1 streak_freezes)
create or replace function public.buy_streak_freeze()
returns public.profiles
language plpgsql
security definer set search_path = public
as $$
declare
  p public.profiles;
begin
  select * into p from public.profiles where id = auth.uid();
  if p.id is null then
    raise exception 'Profile not found';
  end if;
  if p.xp_points < 50 then
    raise exception 'Not enough XP (50 XP required)';
  end if;

  update public.profiles
    set xp_points = xp_points - 50,
        streak_freezes = streak_freezes + 1
    where id = auth.uid()
    returning * into p;

  return p;
end;
$$;
