-- Social Profile & Posts Schema for GreenBlock
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  username text not null default '',
  mobile text default '',
  bio text default '',
  avatar_url text,
  cover_url text,
  followers_count integer not null default 0,
  following_count integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by authenticated users"
  on public.profiles for select to authenticated using (true);

create policy "Users can insert their own profile"
  on public.profiles for insert to authenticated with check (auth.uid() = id);

create policy "Users can update their own profile"
  on public.profiles for update to authenticated using (auth.uid() = id);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  content text not null,
  image_url text,
  likes_count integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.posts enable row level security;

create policy "Posts are viewable by authenticated users"
  on public.posts for select to authenticated using (true);

create policy "Users can create their own posts"
  on public.posts for insert to authenticated with check (auth.uid() = user_id);

create policy "Users can delete their own posts"
  on public.posts for delete to authenticated using (auth.uid() = user_id);

create policy "Users can update posts for likes"
  on public.posts for update to authenticated using (true);

create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.post_comments enable row level security;

create policy "Comments are viewable by authenticated users"
  on public.post_comments for select to authenticated using (true);

create policy "Users can add comments"
  on public.post_comments for insert to authenticated with check (auth.uid() = user_id);
