"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserRole } from "@greenblock/shared";
import { ClipboardCheck, LogIn, LogOut } from "lucide-react";
import { extractSessionUser, GreenBlockPageShell } from "@/components/layout/greenblock-shell";
import { Button } from "@/components/ui/button";
import { LoadingPanel } from "@/components/ui/state-feedback";
import { authClient } from "@/lib/auth-client";

export default function ProfilePage() {
  const router = useRouter();
  const { data: sessionData, isPending } = authClient.useSession();
  const user = extractSessionUser(sessionData);
  const isReviewer = user?.role === UserRole.REVIEWER || user?.role === UserRole.ADMIN;

  const handleSignOut = async () => {
    await authClient.signOut();
    router.refresh();
  };

  return (
    <GreenBlockPageShell title="Profile">
      {isPending ? (
        <LoadingPanel label="Loading account session" />
      ) : !user ? (
        <div className="flex flex-col items-start gap-4 pt-2">
          <p className="text-sm text-[var(--gb-ink-secondary)]">Not signed in.</p>
          <Link href="/auth?next=%2Fprofile">
            <Button size="md">
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Login
            </Button>
          </Link>
        </div>
      ) : (
        <div className="max-w-md space-y-4 pt-2">
          <div className="space-y-1">
            <p className="text-base font-semibold text-[var(--gb-ink)]">{user.name}</p>
            <p className="text-sm text-[var(--gb-ink-muted)]">{user.email}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {isReviewer ? (
              <Link href="/reviewer">
                <Button variant="secondary" size="sm">
                  <ClipboardCheck className="h-4 w-4" aria-hidden="true" />
                  Reviewer Console
                </Button>
              </Link>
            ) : null}
            <Button type="button" variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign Out
            </Button>
          </div>
        </div>
      )}
    </GreenBlockPageShell>
  );
}
