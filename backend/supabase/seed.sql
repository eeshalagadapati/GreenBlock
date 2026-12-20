-- Development / demo seed: creates exactly two sample Supabase Auth accounts.
-- Passwords are stored ONLY as bcrypt hashes via pgcrypto (extensions.crypt + gen_salt('bf')).
-- Run via `supabase db reset` / `supabase db execute` or Supabase Dashboard SQL Editor.
-- For hosted projects, `node backend/scripts/seed-demo-users.mjs` (using SUPABASE_SERVICE_ROLE_KEY)
-- is the preferred option because it uses the official Auth Admin API.

begin;

-- Demo account 1: maya.patel@greenblock.local / GreenblockDemo1!
insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
)
values (
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-4111-8111-111111111101',
  'authenticated',
  'authenticated',
  'maya.patel@greenblock.local',
  extensions.crypt('GreenblockDemo1!', extensions.gen_salt('bf')),
  timezone('utc', now()),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"display_name":"Maya Patel"}'::jsonb,
  timezone('utc', now()),
  timezone('utc', now()),
  '',
  '',
  '',
  ''
)
on conflict (id) do nothing;

insert into auth.identities (
  id,
  user_id,
  provider_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
)
values (
  '22222222-2222-4222-8222-222222222201',
  '11111111-1111-4111-8111-111111111101',
  '11111111-1111-4111-8111-111111111101',
  jsonb_build_object(
    'sub', '11111111-1111-4111-8111-111111111101',
    'email', 'maya.patel@greenblock.local',
    'email_verified', true
  ),
  'email',
  timezone('utc', now()),
  timezone('utc', now()),
  timezone('utc', now())
)
on conflict (provider, provider_id) do nothing;

-- Demo account 2: arjun.nair@greenblock.local / GreenblockDemo2!
insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  encrypted_password,
  email_confirmed_at,
  raw_app_meta_data,
  raw_user_meta_data,
  created_at,
  updated_at,
  confirmation_token,
  email_change,
  email_change_token_new,
  recovery_token
)
values (
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-4111-8111-111111111102',
  'authenticated',
  'authenticated',
  'arjun.nair@greenblock.local',
  extensions.crypt('GreenblockDemo2!', extensions.gen_salt('bf')),
  timezone('utc', now()),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"display_name":"Arjun Nair"}'::jsonb,
  timezone('utc', now()),
  timezone('utc', now()),
  '',
  '',
  '',
  ''
)
on conflict (id) do nothing;

insert into auth.identities (
  id,
  user_id,
  provider_id,
  identity_data,
  provider,
  last_sign_in_at,
  created_at,
  updated_at
)
values (
  '22222222-2222-4222-8222-222222222202',
  '11111111-1111-4111-8111-111111111102',
  '11111111-1111-4111-8111-111111111102',
  jsonb_build_object(
    'sub', '11111111-1111-4111-8111-111111111102',
    'email', 'arjun.nair@greenblock.local',
    'email_verified', true
  ),
  'email',
  timezone('utc', now()),
  timezone('utc', now()),
  timezone('utc', now())
)
on conflict (provider, provider_id) do nothing;

-- Ensure matching app profiles & reward balances exist even if trigger didn't run.
insert into public.profiles (id, display_name)
values
  ('11111111-1111-4111-8111-111111111101', 'Maya Patel'),
  ('11111111-1111-4111-8111-111111111102', 'Arjun Nair')
on conflict (id) do nothing;

insert into public.reward_balances (user_id, balance_points)
values
  ('11111111-1111-4111-8111-111111111101', 0),
  ('11111111-1111-4111-8111-111111111102', 0)
on conflict (user_id) do nothing;

commit;
