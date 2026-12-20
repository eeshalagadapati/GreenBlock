-- Extend public.reports for Resolution Verification & Escalation Tracking
alter table public.reports
  add column if not exists resolution_image_urls text[] not null default '{}',
  add column if not exists reopened_image_urls text[] not null default '{}',
  add column if not exists resolved_at timestamptz,
  add column if not exists escalation_level integer not null default 0,
  add column if not exists escalated_to_higher_authority_at timestamptz,
  add column if not exists last_status_update timestamptz not null default now(),
  add column if not exists user_verification_note text;

-- Allow authenticated users to update their own reports for resolution verification
create policy "Users can update their own reports for verification"
  on public.reports
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Escalation history table (prevents duplicate escalation events per level)
create table if not exists public.report_escalation_events (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  escalation_level integer not null,
  event_title text not null,
  notes text default '',
  created_at timestamptz not null default now(),
  unique (report_id, escalation_level)
);

alter table public.report_escalation_events enable row level security;

create policy "Users can view escalation events for their own reports"
  on public.report_escalation_events
  for select
  to authenticated
  using (
    exists (
      select 1 from public.reports r
      where r.id = report_id and r.user_id = auth.uid()
    )
  );

-- Scheduled backend function for automatic escalation (run via pg_cron or Edge Function)
create or replace function public.escalate_overdue_reports()
returns void
language plpgsql
security definer
as $$
declare
  rec record;
  days_open integer;
begin
  for rec in
    select id, created_at, escalation_level, status
    from public.reports
    where status <> 'Resolved'
  loop
    days_open := floor(extract(epoch from (now() - rec.created_at)) / 86400);

    if days_open >= 3 and rec.escalation_level < 1 then
      insert into public.report_escalation_events (report_id, escalation_level, event_title, notes)
      values (rec.id, 1, 'Escalation Level 1', 'Pending too long (Day 3-5)')
      on conflict (report_id, escalation_level) do nothing;

      update public.reports
      set escalation_level = 1, last_status_update = now()
      where id = rec.id and escalation_level < 1;
    end if;

    if days_open >= 6 and rec.escalation_level < 2 then
      insert into public.report_escalation_events (report_id, escalation_level, event_title, notes)
      values (rec.id, 2, 'Escalation Level 2', 'Delayed resolution (Day 6-9)')
      on conflict (report_id, escalation_level) do nothing;

      update public.reports
      set escalation_level = 2, last_status_update = now()
      where id = rec.id and escalation_level < 2;
    end if;

    if days_open >= 10 and rec.escalation_level < 3 then
      insert into public.report_escalation_events (report_id, escalation_level, event_title, notes)
      values (rec.id, 3, 'Escalated to Higher Authority', 'Critical delay (Day 10+)')
      on conflict (report_id, escalation_level) do nothing;

      update public.reports
      set escalation_level = 3,
          escalated_to_higher_authority_at = coalesce(escalated_to_higher_authority_at, now()),
          last_status_update = now()
      where id = rec.id and escalation_level < 3;
    end if;
  end loop;
end;
$$;
