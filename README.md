This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Database Setup (Supabase)

The initial PostgreSQL migration lives at [`backend/supabase/migrations/20261219170500_initial_schema.sql`](backend/supabase/migrations/20261219170500_initial_schema.sql).

### Tables

- **Issue reports**
  - `issue_categories` — Seeded category lookup table (5 default categories).
  - `issue_reports` — User-submitted reports with `title`, `description`, `category_id`, `photo_path`, GPS `latitude`/`longitude`, and trigger-maintained `upvote_count`.
  - `report_upvotes` — One upvote per user per report; owners cannot upvote their own reports.
- **Profiles, XP, levels, and badges**
  - `profiles` — One row per `auth.users` account with `display_name`, `xp`, and `level` (auto-created on signup).
  - `xp_ledger` — Append-only history of XP awards and their `reason`.
  - `badges` — Badge definitions.
  - `user_badges` — Badges earned by users (unique per user and badge).
- **Cleanup events**
  - `cleanup_events` — Event `title`, `description`, `location`, `starts_at`/`ends_at`, `organizer_id`/`organizer_name`, and `status`.
  - `event_registrations` — One registration per user per event.
- **Reward points (separate from XP; 100 points = ₹1)**
  - `reward_balances` — One balance row per user with `balance_points` and generated `balance_inr`.
  - `reward_transactions` — Auditable transaction history with `points_delta`, generated `amount_inr`, `balance_after`, and `reason`.
- **Games and achievements**
  - `game_sessions` — Completed sessions for `waste_segregation`, `litter_run`, and `quiz`, with `score` and `completed_at`.
  - `achievements` — Achievement definitions (seeded with 3 dummy achievements).
  - `user_achievements` — Achievements earned by users (unique per user and achievement).

### How to Apply the Migration

**Option A — Supabase CLI:**

```bash
supabase login
supabase link --project-ref mbrzvnmwjkpvpqdqlxsr
supabase db push --workdir backend
```

**Option B — Supabase Dashboard SQL Editor:**

1. Open your project in the Supabase Dashboard → **SQL Editor**.
2. Paste and run the contents of `backend/supabase/migrations/20261219170500_initial_schema.sql`.

### Key Assumptions

- **Signed-in access only:** All app tables enable RLS and grant access only to `authenticated` (no `anon` access). Profiles are readable by signed-in users because they contain no email or private contact fields.
- **Trusted server-side writes:** XP, levels, reward balances/transactions, badge awards, achievement awards, and cleanup event management are restricted to `service_role` (server-side code). Use the RPC helpers `public.award_xp(...)` and `public.record_reward_transaction(...)` to keep balances and audit ledgers consistent.
- **Column-level protection:** Clients can only update `profiles.display_name` and cannot supply or modify `issue_reports.upvote_count`.
- **Level formula:** `award_xp` computes `level = 1 + floor(xp / 100)` (100 XP per level).
- **Reward conversion:** Encoded via generated columns at **100 reward points = ₹1.00** (`round(points::numeric / 100, 2)`).
- **Storage paths only:** `photo_path` and `icon_path` store relative object paths (not `http(s)://` URLs). No Storage buckets are created by this migration.

## Authentication & Login Setup

Greenblock uses **Supabase Auth** (`@supabase/ssr` cookie-based sessions) with a Next.js 16 **`proxy.ts`** guard that validates sessions with `supabase.auth.getUser()` and redirects unauthenticated visitors to `/login`.

### Required Environment Variables

Copy `.env.example` to `.env.local` and configure:

- `NEXT_PUBLIC_SUPABASE_URL` — Your Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Your Supabase publishable/anon key.
- `SUPABASE_SERVICE_ROLE_KEY` — Server-only secret key (never prefix with `NEXT_PUBLIC_`), required only when running `backend/scripts/seed-demo-users.mjs`.

### Seed the 2 Demo Accounts

**Option A — Recommended (official Supabase Auth Admin API):**

```bash
node backend/scripts/seed-demo-users.mjs
```

**Option B — SQL Editor / Supabase CLI (`supabase db reset --workdir backend`):**

Run `backend/supabase/seed.sql`, which hashes both passwords with `pgcrypto` bcrypt (`extensions.crypt(..., extensions.gen_salt('bf'))`).

| Display Name | Email | Password |
| --- | --- | --- |
| Maya Patel | `maya.patel@greenblock.local` | `GreenblockDemo1!` |
| Arjun Nair | `arjun.nair@greenblock.local` | `GreenblockDemo2!` |

These accounts are development/demo seeds stored in Supabase Auth (`auth.users`); passwords are never stored in plain text in the database and no credentials are hardcoded in client code.

## Project Structure

- `app/` & `proxy.ts` — Next.js 16 App Router routes, Server Actions, and auth guard (kept at root as required by Next.js).
- `public/` — Static assets served by Next.js.
- `frontend/` — UI components (`components/`), React hooks (`hooks/`), mini-games (`game/`), client utilities (`utils/`), mock/sample data (`data/`, `lib/`), and browser Supabase client (`lib/supabase/client.ts`).
- `backend/` — Server-side Supabase helpers (`supabase/{server,middleware}.ts`), SQL migrations & seed (`supabase/`), and admin scripts (`scripts/seed-demo-users.mjs`).
- `shared/` — TypeScript types shared across routes, frontend, and backend (`types/`).
- Root configs — `.env.local` (gitignored), `.env.example`, `package.json`, `tsconfig.json` (path aliases `@frontend/*`, `@backend/*`, `@shared/*`), `next.config.ts`, `eslint.config.mjs`, `AGENTS.md`, `README.md`.
