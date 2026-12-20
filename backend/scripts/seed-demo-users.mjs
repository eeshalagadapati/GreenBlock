import { createClient } from "@supabase/supabase-js";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

/**
 * Loads simple KEY=VALUE entries from .env.local without extra dependencies.
 */
function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;

  const lines = readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const rawValue = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = rawValue.replace(/^["']|["']$/g, "");
    }
  }
}

loadEnvLocal();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment / .env.local.",
  );
  console.error(
    "Add SUPABASE_SERVICE_ROLE_KEY (server-only, never NEXT_PUBLIC_) and re-run: node backend/scripts/seed-demo-users.mjs",
  );
  process.exit(1);
}

const DEMO_ACCOUNTS = [
  {
    email: "maya.patel@greenblock.local",
    password: "GreenblockDemo1!",
    displayName: "Maya Patel",
  },
  {
    email: "arjun.nair@greenblock.local",
    password: "GreenblockDemo2!",
    displayName: "Arjun Nair",
  },
];

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

async function seedDemoUsers() {
  const { data: existingList, error: listError } =
    await supabase.auth.admin.listUsers({ perPage: 200 });

  if (listError) {
    throw listError;
  }

  const existingByEmail = new Map(
    (existingList?.users ?? []).map((u) => [u.email?.toLowerCase(), u]),
  );

  for (const account of DEMO_ACCOUNTS) {
    const existing = existingByEmail.get(account.email.toLowerCase());
    if (existing) {
      console.log(`Already exists: ${account.email} (${existing.id})`);
      continue;
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email: account.email,
      password: account.password,
      email_confirm: true,
      user_metadata: {
        display_name: account.displayName,
      },
    });

    if (error) {
      throw new Error(`Failed to create ${account.email}: ${error.message}`);
    }

    console.log(`Created demo user: ${account.email} (${data.user.id})`);
  }
}

seedDemoUsers().catch((err) => {
  console.error(err);
  process.exit(1);
});
