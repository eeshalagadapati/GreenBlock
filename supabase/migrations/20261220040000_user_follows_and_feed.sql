-- Following relationships table
create table if not exists public.user_follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  following_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

alter table public.user_follows enable row level security;

create policy "Authenticated users can view follows"
  on public.user_follows for select to authenticated using (true);

create policy "Users can follow others"
  on public.user_follows for insert to authenticated
  with check (auth.uid() = follower_id);

create policy "Users can unfollow others"
  on public.user_follows for delete to authenticated
  using (auth.uid() = follower_id);

-- Allow users to view reports from users they follow in the social feed
create policy "Users can view reports of followed users"
  on public.reports for select to authenticated
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.user_follows uf
      where uf.follower_id = auth.uid()
        and uf.following_id = public.reports.user_id
    )
  );
