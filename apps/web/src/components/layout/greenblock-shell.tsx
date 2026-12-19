"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { UserRole } from "@greenblock/shared";
import { ClipboardCheck, FilePlus2, Gamepad2, Home, LogIn, LogOut, User } from "lucide-react";
import { AppShell, type ShellNavItem } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export interface SessionUserInfo {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly role: UserRole;
  readonly neighborhood?: string | null;
}

export function extractSessionUser(sessionData: unknown): SessionUserInfo | null {
  if (!sessionData || typeof sessionData !== "object") {
    return null;
  }
  const user = (sessionData as { user?: Record<string, unknown> }).user;
  if (!user || typeof user["id"] !== "string" || typeof user["email"] !== "string") {
    return null;
  }
  const rawRole = user["role"];
  const role: UserRole =
    rawRole === UserRole.ADMIN
      ? UserRole.ADMIN
      : rawRole === UserRole.REVIEWER
        ? UserRole.REVIEWER
        : UserRole.RESIDENT;

  return {
    id: user["id"],
    name: typeof user["name"] === "string" ? user["name"] : user["email"],
    email: user["email"],
    role,
    neighborhood: typeof user["neighborhood"] === "string" ? user["neighborhood"] : null,
  };
}

export function GreenBlockPageShell({
  title,
  subtitle,
  headerExtra,
  hidePageHeader = false,
  children,
}: {
  title: string;
  subtitle?: string;
  headerExtra?: ReactNode;
  hidePageHeader?: boolean;
  children: ReactNode;
}) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const { data: sessionData, isPending } = authClient.useSession();
  const user = extractSessionUser(sessionData);
  const isReviewer = user?.role === UserRole.REVIEWER || user?.role === UserRole.ADMIN;

  // Strictly preserve the exact 4-item GreenBlock sidebar structure:
  // Home, Report, Games, Profile.
  const navItems: readonly ShellNavItem[] = [
    {
      id: "home",
      label: "Home",
      href: "/",
      icon: <Home className="h-[18px] w-[18px]" />,
      active: pathname === "/",
    },
    {
      id: "report",
      label: "Report",
      href: "/report",
      icon: <FilePlus2 className="h-[18px] w-[18px]" />,
      active: pathname.startsWith("/report"),
    },
    {
      id: "games",
      label: "Games",
      href: "/games",
      icon: <Gamepad2 className="h-[18px] w-[18px]" />,
      active: pathname.startsWith("/games"),
    },
    {
      id: "profile",
      label: "Profile",
      href: "/profile",
      icon: <User className="h-[18px] w-[18px]" />,
      active: pathname.startsWith("/profile"),
    },
  ];

  const handleSignOut = async () => {
    await authClient.signOut();
    router.refresh();
  };

  return (
    <AppShell
      title={title}
      subtitle={subtitle}
      hideHeading={hidePageHeader}
      navItems={navItems}
      headerActions={
        <div className="flex flex-wrap items-center gap-2.5">
          {headerExtra}
          {isPending ? null : user ? (
            <div className="flex flex-wrap items-center gap-2 rounded-[var(--gb-radius-pill)] border border-[var(--gb-border)] bg-white py-1 pl-3 pr-1.5 shadow-[var(--gb-shadow-xs)]">
              <Link
                href="/profile"
                className="max-w-[150px] truncate text-xs font-semibold text-[var(--gb-ink)] hover:underline"
              >
                {user.name}
              </Link>
              <Badge tone={isReviewer ? "info" : "neutral"}>
                {user.role === UserRole.ADMIN
                  ? "Admin"
                  : user.role === UserRole.REVIEWER
                    ? "Reviewer"
                    : "Resident"}
              </Badge>
              {isReviewer ? (
                <Link href="/reviewer">
                  <Button type="button" variant="outline" size="sm" className="h-7 px-2.5 text-xs">
                    <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Reviewer
                  </Button>
                </Link>
              ) : null}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                aria-label="Sign out"
                className="h-7 px-2 text-xs"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          ) : (
            <Link href={`/auth?next=${encodeURIComponent(pathname || "/")}`}>
              <Button type="button" variant="outline" size="sm">
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                Sign In
              </Button>
            </Link>
          )}
        </div>
      }
    >
      {children}
    </AppShell>
  );
}
