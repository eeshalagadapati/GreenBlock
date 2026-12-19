-- Add resolution_cycle to public.reports
alter table public.reports
  add column if not exists resolution_cycle integer not null default 1;

-- Create report_feedback table linked to report_id and resolution_cycle
create table if not exists public.report_feedback (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  resolution_cycle integer not null default 1,
  rating integer not null check (rating >= 1 and rating <= 5),
  category text not null,
  comments text default '',
  created_at timestamptz not null default now(),
  unique (report_id, resolution_cycle)
);

alter table public.report_feedback enable row level security;

create policy "Users can insert their own report feedback"
  on public.report_feedback
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can view their own report feedback"
  on public.report_feedback
  for select
  to authenticated
  using (auth.uid() = user_id);
