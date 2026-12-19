-- Initial GreenBlock database schema
-- Features: issue reports & upvotes, profiles/XP/levels/badges,
-- cleanup events & registrations, reward points (100 pts = ₹1),
-- and mini-game sessions & achievements.
--
-- Security model:
-- - Every app table has Row Level Security (RLS) enabled.
-- - Table grants for anon/authenticated are revoked first, then granted minimally.
-- - Clients cannot directly mutate upvote_count, xp, level, reward balances,
--   XP/reward ledgers, badge awards, or achievement awards.
-- - Server-side logic using the Supabase service_role key performs trusted awards.

begin;

-- ============================================================================
-- Shared trigger helpers
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

revoke execute on function public.set_updated_at() from public, anon, authenticated;

-- ============================================================================
-- 1. Issue reports
-- ============================================================================

create table public.issue_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:_[a-z0-9]+)*$'),
  name text not null unique check (length(trim(name)) > 0 and length(name) <= 80),
  description text check (description is null or length(description) <= 300),
  created_at timestamptz not null default timezone('utc', now())
);

create table public.issue_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users (id) on delete cascade,
  category_id uuid not null references public.issue_categories (id) on delete restrict,
  title text not null check (length(trim(title)) > 0 and length(title) <= 160),
  description text not null check (length(trim(description)) > 0 and length(description) <= 4000),
  -- Store object storage path only (e.g. "reports/<user_id>/<file>.jpg"), not public URLs.
  photo_path text check (
    photo_path is null
    or (length(trim(photo_path)) > 0 and photo_path !~* '^https?://')
  ),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  upvote_count integer not null default 0 check (upvote_count >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index issue_reports_reporter_id_idx on public.issue_reports (reporter_id);
create index issue_reports_category_id_idx on public.issue_reports (category_id);
create index issue_reports_created_at_idx on public.issue_reports (created_at desc);
create index issue_reports_location_idx on public.issue_reports (latitude, longitude);

create trigger issue_reports_set_updated_at
  before update of category_id, title, description, photo_path, latitude, longitude
  on public.issue_reports
  for each row
  execute function public.set_updated_at();

create table public.report_upvotes (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.issue_reports (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (report_id, user_id)
);

create index report_upvotes_user_id_idx on public.report_upvotes (user_id);

-- Defense-in-depth: block self-upvotes even for trusted/server-side inserts.
create or replace function public.prevent_self_upvote()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_reporter_id uuid;
begin
  select r.reporter_id
    into v_reporter_id
  from public.issue_reports r
  where r.id = new.report_id;

  if not found then
    raise exception 'Issue report not found: %', new.report_id;
  end if;

  if v_reporter_id = new.user_id then
    raise exception 'Report owners cannot upvote their own reports';
  end if;

  return new;
end;
$$;

revoke execute on function public.prevent_self_upvote() from public, anon, authenticated;

create trigger report_upvotes_prevent_self_upvote
  before insert on public.report_upvotes
  for each row
  execute function public.prevent_self_upvote();

-- Keep issue_reports.upvote_count synchronized with report_upvotes.
create or replace function public.sync_report_upvote_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.issue_reports
    set upvote_count = upvote_count + 1
    where id = new.report_id;
    return new;
  elsif tg_op = 'DELETE' then
    update public.issue_reports
    set upvote_count = greatest(0, upvote_count - 1)
    where id = old.report_id;
    return old;
  end if;
  return null;
end;
$$;

revoke execute on function public.sync_report_upvote_count() from public, anon, authenticated;

create trigger report_upvotes_sync_count
  after insert or delete on public.report_upvotes
  for each row
  execute function public.sync_report_upvote_count();

-- ============================================================================
-- 2. User profiles, XP, levels, and badges
-- ============================================================================

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (length(trim(display_name)) > 0 and length(display_name) <= 80),
  xp integer not null default 0 check (xp >= 0),
  level integer not null default 1 check (level >= 1),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

create table public.xp_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  amount integer not null check (amount <> 0),
  reason text not null check (length(trim(reason)) > 0 and length(reason) <= 200),
  reference_type text check (reference_type is null or length(trim(reference_type)) > 0),
  reference_id uuid,
  created_at timestamptz not null default timezone('utc', now())
);

create index xp_ledger_user_id_created_at_idx on public.xp_ledger (user_id, created_at desc);

create table public.badges (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:_[a-z0-9]+)*$'),
  name text not null unique check (length(trim(name)) > 0 and length(name) <= 80),
  description text not null check (length(trim(description)) > 0 and length(description) <= 300),
  icon_path text check (
    icon_path is null
    or (length(trim(icon_path)) > 0 and icon_path !~* '^https?://')
  ),
  created_at timestamptz not null default timezone('utc', now())
);

create table public.user_badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  badge_id uuid not null references public.badges (id) on delete cascade,
  reason text check (reason is null or length(reason) <= 200),
  awarded_at timestamptz not null default timezone('utc', now()),
  unique (user_id, badge_id)
);

create index user_badges_badge_id_idx on public.user_badges (badge_id);

-- ============================================================================
-- 3. Cleanup events
-- ============================================================================

create table public.cleanup_events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) > 0 and length(title) <= 160),
  description text not null check (length(trim(description)) > 0 and length(description) <= 4000),
  location text not null check (length(trim(location)) > 0 and length(location) <= 300),
  starts_at timestamptz not null,
  ends_at timestamptz check (ends_at is null or ends_at > starts_at),
  organizer_id uuid references auth.users (id) on delete set null,
  organizer_name text not null check (length(trim(organizer_name)) > 0 and length(organizer_name) <= 120),
  status text not null default 'scheduled' check (
    status in ('draft', 'scheduled', 'ongoing', 'completed', 'cancelled')
  ),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index cleanup_events_starts_at_idx on public.cleanup_events (starts_at);
create index cleanup_events_status_idx on public.cleanup_events (status);
create index cleanup_events_organizer_id_idx on public.cleanup_events (organizer_id);

create trigger cleanup_events_set_updated_at
  before update on public.cleanup_events
  for each row
  execute function public.set_updated_at();

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.cleanup_events (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  unique (event_id, user_id)
);

create index event_registrations_user_id_idx on public.event_registrations (user_id);

-- ============================================================================
-- 4. Reward points (separate from XP; 100 reward points = ₹1)
-- ============================================================================

create table public.reward_balances (
  user_id uuid primary key references auth.users (id) on delete cascade,
  balance_points integer not null default 0 check (balance_points >= 0),
  balance_inr numeric(12, 2) generated always as (round(balance_points::numeric / 100, 2)) stored,
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger reward_balances_set_updated_at
  before update on public.reward_balances
  for each row
  execute function public.set_updated_at();

create table public.reward_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  points_delta integer not null check (points_delta <> 0),
  amount_inr numeric(12, 2) generated always as (round(points_delta::numeric / 100, 2)) stored,
  balance_after integer not null check (balance_after >= 0),
  reason text not null check (length(trim(reason)) > 0 and length(reason) <= 200),
  reference_type text check (reference_type is null or length(trim(reference_type)) > 0),
  reference_id uuid,
  created_at timestamptz not null default timezone('utc', now())
);

create index reward_transactions_user_id_created_at_idx
  on public.reward_transactions (user_id, created_at desc);

-- ============================================================================
-- 5. Simple games and achievements
-- ============================================================================

create table public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  game_type text not null check (game_type in ('waste_segregation', 'litter_run', 'quiz')),
  score integer not null check (score >= 0),
  completed_at timestamptz not null default timezone('utc', now()),
  created_at timestamptz not null default timezone('utc', now())
);

create index game_sessions_user_id_completed_at_idx
  on public.game_sessions (user_id, completed_at desc);
create index game_sessions_game_type_completed_at_idx
  on public.game_sessions (game_type, completed_at desc);

create table public.achievements (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:_[a-z0-9]+)*$'),
  name text not null unique check (length(trim(name)) > 0 and length(name) <= 80),
  description text not null check (length(trim(description)) > 0 and length(description) <= 300),
  icon_path text check (
    icon_path is null
    or (length(trim(icon_path)) > 0 and icon_path !~* '^https?://')
  ),
  created_at timestamptz not null default timezone('utc', now())
);

create table public.user_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  achievement_id uuid not null references public.achievements (id) on delete cascade,
  earned_at timestamptz not null default timezone('utc', now()),
  unique (user_id, achievement_id)
);

create index user_achievements_achievement_id_idx on public.user_achievements (achievement_id);

-- ============================================================================
-- Auth user provisioning (profiles & reward_balances)
-- ============================================================================

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_display_name text;
begin
  v_display_name := left(
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Eco Member'
    ),
    80
  );

  insert into public.profiles (id, display_name)
  values (new.id, v_display_name)
  on conflict (id) do nothing;

  insert into public.reward_balances (user_id, balance_points)
  values (new.id, 0)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Backfill existing auth users if any already exist before this migration runs.
insert into public.profiles (id, display_name)
select
  u.id,
  left(
    coalesce(
      nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''),
      nullif(trim(u.raw_user_meta_data ->> 'full_name'), ''),
      nullif(split_part(coalesce(u.email, ''), '@', 1), ''),
      'Eco Member'
    ),
    80
  )
from auth.users u
on conflict (id) do nothing;

insert into public.reward_balances (user_id, balance_points)
select u.id, 0
from auth.users u
on conflict (user_id) do nothing;

-- ============================================================================
-- Trusted server-side functions (service_role only)
-- ============================================================================

-- Atomic XP award: logs to xp_ledger and updates profiles.xp and profiles.level.
-- Level formula: level 1 starts at 0 XP; +1 level every 100 XP.
create or replace function public.award_xp(
  p_user_id uuid,
  p_amount integer,
  p_reason text,
  p_reference_type text default null,
  p_reference_id uuid default null
)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profile public.profiles;
begin
  if p_amount <= 0 then
    raise exception 'XP award amount must be positive';
  end if;

  if length(trim(coalesce(p_reason, ''))) = 0 then
    raise exception 'XP award reason is required';
  end if;

  update public.profiles
  set
    xp = xp + p_amount,
    level = greatest(1, 1 + floor((xp + p_amount) / 100.0)::integer)
  where id = p_user_id
  returning * into v_profile;

  if not found then
    raise exception 'Profile not found for user %', p_user_id;
  end if;

  insert into public.xp_ledger (
    user_id,
    amount,
    reason,
    reference_type,
    reference_id
  ) values (
    p_user_id,
    p_amount,
    trim(p_reason),
    nullif(trim(p_reference_type), ''),
    p_reference_id
  );

  return v_profile;
end;
$$;

revoke execute on function public.award_xp(uuid, integer, text, text, uuid)
  from public, anon, authenticated;
grant execute on function public.award_xp(uuid, integer, text, text, uuid)
  to service_role;

-- Atomic reward points adjustment (positive credit or negative debit).
-- Prevents negative balance under concurrent updates and records an audit row.
create or replace function public.record_reward_transaction(
  p_user_id uuid,
  p_points_delta integer,
  p_reason text,
  p_reference_type text default null,
  p_reference_id uuid default null
)
returns public.reward_transactions
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_new_balance integer;
  v_tx public.reward_transactions;
begin
  if p_points_delta = 0 then
    raise exception 'Reward points delta must be non-zero';
  end if;

  if length(trim(coalesce(p_reason, ''))) = 0 then
    raise exception 'Reward transaction reason is required';
  end if;

  insert into public.reward_balances (user_id, balance_points)
  values (p_user_id, 0)
  on conflict (user_id) do nothing;

  update public.reward_balances
  set balance_points = balance_points + p_points_delta
  where user_id = p_user_id
    and balance_points + p_points_delta >= 0
  returning balance_points into v_new_balance;

  if not found then
    raise exception 'Insufficient reward points balance for user %', p_user_id;
  end if;

  insert into public.reward_transactions (
    user_id,
    points_delta,
    balance_after,
    reason,
    reference_type,
    reference_id
  ) values (
    p_user_id,
    p_points_delta,
    v_new_balance,
    trim(p_reason),
    nullif(trim(p_reference_type), ''),
    p_reference_id
  )
  returning * into v_tx;

  return v_tx;
end;
$$;

revoke execute on function public.record_reward_transaction(uuid, integer, text, text, uuid)
  from public, anon, authenticated;
grant execute on function public.record_reward_transaction(uuid, integer, text, text, uuid)
  to service_role;

-- ============================================================================
-- Grants (least privilege)
-- ============================================================================

revoke all on table public.issue_categories from anon, authenticated;
revoke all on table public.issue_reports from anon, authenticated;
revoke all on table public.report_upvotes from anon, authenticated;
revoke all on table public.profiles from anon, authenticated;
revoke all on table public.xp_ledger from anon, authenticated;
revoke all on table public.badges from anon, authenticated;
revoke all on table public.user_badges from anon, authenticated;
revoke all on table public.cleanup_events from anon, authenticated;
revoke all on table public.event_registrations from anon, authenticated;
revoke all on table public.reward_balances from anon, authenticated;
revoke all on table public.reward_transactions from anon, authenticated;
revoke all on table public.game_sessions from anon, authenticated;
revoke all on table public.achievements from anon, authenticated;
revoke all on table public.user_achievements from anon, authenticated;

grant select on table public.issue_categories to authenticated;

grant select, delete on table public.issue_reports to authenticated;
grant insert (reporter_id, category_id, title, description, photo_path, latitude, longitude)
  on table public.issue_reports to authenticated;
grant update (category_id, title, description, photo_path, latitude, longitude)
  on table public.issue_reports to authenticated;

grant select, delete on table public.report_upvotes to authenticated;
grant insert (report_id, user_id) on table public.report_upvotes to authenticated;

grant select on table public.profiles to authenticated;
grant update (display_name) on table public.profiles to authenticated;

grant select on table public.xp_ledger to authenticated;
grant select on table public.badges to authenticated;
grant select on table public.user_badges to authenticated;

grant select on table public.cleanup_events to authenticated;

grant select, delete on table public.event_registrations to authenticated;
grant insert (event_id, user_id) on table public.event_registrations to authenticated;

grant select on table public.reward_balances to authenticated;
grant select on table public.reward_transactions to authenticated;

grant select on table public.game_sessions to authenticated;
grant insert (user_id, game_type, score, completed_at)
  on table public.game_sessions to authenticated;

grant select on table public.achievements to authenticated;
grant select on table public.user_achievements to authenticated;

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================

alter table public.issue_categories enable row level security;
alter table public.issue_reports enable row level security;
alter table public.report_upvotes enable row level security;
alter table public.profiles enable row level security;
alter table public.xp_ledger enable row level security;
alter table public.badges enable row level security;
alter table public.user_badges enable row level security;
alter table public.cleanup_events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.reward_balances enable row level security;
alter table public.reward_transactions enable row level security;
alter table public.game_sessions enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;

-- issue_categories: readable by signed-in users; managed server-side.
create policy "issue_categories_select_authenticated"
  on public.issue_categories
  for select
  to authenticated
  using (true);

-- issue_reports: signed-in users can view all; owners create/update/delete their own.
create policy "issue_reports_select_authenticated"
  on public.issue_reports
  for select
  to authenticated
  using (true);

create policy "issue_reports_insert_own"
  on public.issue_reports
  for insert
  to authenticated
  with check (reporter_id = (select auth.uid()));

create policy "issue_reports_update_own"
  on public.issue_reports
  for update
  to authenticated
  using (reporter_id = (select auth.uid()))
  with check (reporter_id = (select auth.uid()));

create policy "issue_reports_delete_own"
  on public.issue_reports
  for delete
  to authenticated
  using (reporter_id = (select auth.uid()));

-- report_upvotes: signed-in users can view; insert once on another user's report; delete own.
create policy "report_upvotes_select_authenticated"
  on public.report_upvotes
  for select
  to authenticated
  using (true);

create policy "report_upvotes_insert_other_reports"
  on public.report_upvotes
  for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.issue_reports r
      where r.id = report_id
        and r.reporter_id <> (select auth.uid())
    )
  );

create policy "report_upvotes_delete_own"
  on public.report_upvotes
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- profiles: signed-in users can view profiles (no private contact fields);
-- users can only update their own display_name (column grant blocks xp/level).
create policy "profiles_select_authenticated"
  on public.profiles
  for select
  to authenticated
  using (true);

create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- xp_ledger: users read only their own history; writes are server-side only.
create policy "xp_ledger_select_own"
  on public.xp_ledger
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- badges: catalog readable by signed-in users; managed server-side.
create policy "badges_select_authenticated"
  on public.badges
  for select
  to authenticated
  using (true);

-- user_badges: users read only their own earned badges; awards are server-side only.
create policy "user_badges_select_own"
  on public.user_badges
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- cleanup_events: signed-in users view non-draft events (organizers can also see drafts).
-- Creating/updating events is restricted to server-side logic.
create policy "cleanup_events_select_visible"
  on public.cleanup_events
  for select
  to authenticated
  using (status <> 'draft' or organizer_id = (select auth.uid()));

-- event_registrations: users view/delete own registrations (event organizers can view
-- attendees for their own events); users can register for scheduled/ongoing events.
create policy "event_registrations_select_own_or_organizer"
  on public.event_registrations
  for select
  to authenticated
  using (
    user_id = (select auth.uid())
    or exists (
      select 1
      from public.cleanup_events e
      where e.id = event_id
        and e.organizer_id = (select auth.uid())
    )
  );

create policy "event_registrations_insert_own_open_event"
  on public.event_registrations
  for insert
  to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (
      select 1
      from public.cleanup_events e
      where e.id = event_id
        and e.status in ('scheduled', 'ongoing')
    )
  );

create policy "event_registrations_delete_own"
  on public.event_registrations
  for delete
  to authenticated
  using (user_id = (select auth.uid()));

-- reward_balances: users read only their own balance; updates are server-side only.
create policy "reward_balances_select_own"
  on public.reward_balances
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- reward_transactions: users read only their own history; writes are server-side only.
create policy "reward_transactions_select_own"
  on public.reward_transactions
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- game_sessions: users create and view only their own completed sessions.
create policy "game_sessions_select_own"
  on public.game_sessions
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "game_sessions_insert_own"
  on public.game_sessions
  for insert
  to authenticated
  with check (user_id = (select auth.uid()));

-- achievements: catalog readable by signed-in users; managed server-side.
create policy "achievements_select_authenticated"
  on public.achievements
  for select
  to authenticated
  using (true);

-- user_achievements: users read only their own earned achievements; awards are server-side only.
create policy "user_achievements_select_own"
  on public.user_achievements
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- ============================================================================
-- Seed data
-- ============================================================================

insert into public.issue_categories (slug, name, description)
values
  ('illegal_dumping', 'Illegal Dumping', 'Unlawful dumping of household, construction, or bulk waste.'),
  ('overflowing_bin', 'Overflowing Bin', 'Public waste bin that is full or spilling over.'),
  ('litter_hotspot', 'Litter Hotspot', 'Streets, parks, or open spaces with accumulated litter.'),
  ('blocked_drain', 'Blocked Drain', 'Storm drain or gutter clogged by waste or debris.'),
  ('damaged_bin', 'Damaged Bin', 'Broken, missing, or unusable public waste bin.')
on conflict (slug) do nothing;

insert into public.achievements (slug, name, description)
values
  ('first_report', 'First Report', 'Submit your first issue report.'),
  ('cleanup_helper', 'Cleanup Helper', 'Register for your first cleanup event.'),
  ('eco_gamer', 'Eco Gamer', 'Complete your first mini-game session.')
on conflict (slug) do nothing;

commit;
