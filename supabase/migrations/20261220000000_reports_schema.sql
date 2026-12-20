-- GreenBlock Report an Issue Schema & Storage Bucket
-- Run this migration in your Supabase SQL Editor if not already applied.

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  issue_category text not null,
  description text not null,
  severity text not null check (severity in ('Low', 'Medium', 'High')),
  image_urls text[] not null default '{}',
  village text default '',
  town text default '',
  pincode text default '',
  mandal text default '',
  district text default '',
  state text default '',
  country text default '',
  latitude double precision,
  longitude double precision,
  status text not null default 'Pending Verification',
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;

create policy "Authenticated users can insert reports"
  on public.reports
  for insert
  to authenticated
  with check (auth.uid() = user_id);

create policy "Users can view their own reports"
  on public.reports
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Storage bucket for report photographs
insert into storage.buckets (id, name, public)
values ('report-images', 'report-images', true)
on conflict (id) do nothing;

create policy "Authenticated users can upload report images"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'report-images');

create policy "Public read access for report images"
  on storage.objects
  for select
  to public
  using (bucket_id = 'report-images');
