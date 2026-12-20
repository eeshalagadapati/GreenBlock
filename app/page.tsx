import { cookies } from "next/headers";
import { Suspense } from "react";
import {
  GreenblockShell,
  type ShellUser,
} from "@frontend/components/greenblock-shell";
import { createClient } from "@backend/supabase/server";

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "GB";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

async function AuthenticatedHome() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  let shellUser: ShellUser | null = null;

  if (supabaseUrl && supabaseKey) {
    const cookieStore = await cookies();
    const supabase = createClient(cookieStore);
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .maybeSingle();

      const metadataName =
        typeof user.user_metadata?.display_name === "string"
          ? user.user_metadata.display_name.trim()
          : "";
      const fallbackName = user.email?.split("@")[0] ?? "Eco Member";
      const displayName =
        profile?.display_name?.trim() || metadataName || fallbackName;

      shellUser = {
        displayName,
        email: user.email ?? "",
        initials: getInitials(displayName),
      };
    }
  }

  return <GreenblockShell user={shellUser} />;
}

export default function Page() {
  return (
    <Suspense fallback={<GreenblockShell user={null} />}>
      <AuthenticatedHome />
    </Suspense>
  );
}
