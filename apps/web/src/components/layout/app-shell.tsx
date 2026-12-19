"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { LeafMarkIcon } from "@/components/icons/brand-icons";
import { cn } from "@/lib/utils";

export interface ShellNavItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly icon: ReactNode;
  readonly active?: boolean;
}

export interface AppShellProps {
  title: string;
  subtitle?: string;
  navItems: readonly ShellNavItem[];
  sidebarFooter?: ReactNode;
  headerActions?: ReactNode;
  children: ReactNode;
}

export function AppShell({
  title,
  subtitle,
  navItems,
  sidebarFooter,
  headerActions,
  children,
}: AppShellProps) {
  return (
    <div className="min-h-dvh w-full bg-[var(--gb-canvas)] px-2.5 py-2.5 sm:px-5 sm:py-5 lg:px-7 lg:py-7">
      <div className="mx-auto flex min-h-[calc(100dvh-1.25rem)] w-full max-w-[1440px] flex-col rounded-[28px] bg-[var(--gb-shell)] p-2.5 shadow-[var(--gb-shadow-shell)] sm:min-h-[calc(100dvh-2.5rem)] sm:rounded-[var(--gb-radius-shell)] sm:p-3 lg:min-h-[calc(100dvh-3.5rem)] lg:flex-row lg:gap-1.5 lg:p-3">
        <aside className="flex shrink-0 flex-col px-2 pb-3 pt-2 sm:px-3 lg:w-[244px] lg:justify-between lg:px-3 lg:pb-3 lg:pt-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-3 rounded-[var(--gb-radius-md)] px-1.5 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring-dark)] lg:px-2"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--gb-lime)] text-[var(--gb-shell)]">
                <LeafMarkIcon className="h-5 w-5" />
              </span>
              <span className="text-[1.15rem] font-bold tracking-[-0.025em] text-white">
                GreenBlock
              </span>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="mt-5 grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2 lg:mt-8 lg:flex lg:flex-col lg:gap-2"
            >
              {navItems.map((item) => (
                <Link
                  key={item.id}
                  href={item.href}
                  aria-current={item.active ? "page" : undefined}
                  className={cn(
                    "flex w-full items-center justify-center gap-3 rounded-[var(--gb-radius-pill)] px-4 py-2.5 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring-dark)] lg:justify-start lg:py-3",
                    item.active
                      ? "bg-white font-semibold text-[var(--gb-ink)] shadow-sm"
                      : "font-medium text-[var(--gb-ink-muted-on-dark)] hover:bg-white/[0.08] hover:text-white",
                  )}
                >
                  <span className="shrink-0" aria-hidden="true">
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                </Link>
              ))}
            </nav>
          </div>

          {sidebarFooter ? <div className="mt-8 hidden lg:block">{sidebarFooter}</div> : null}
        </aside>

        <div className="flex flex-1 flex-col rounded-[22px] bg-[var(--gb-surface)] px-5 py-5 sm:rounded-[26px] sm:px-7 sm:py-6 lg:px-9 lg:py-7">
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--gb-border)] pb-5">
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.03em] text-[var(--gb-ink)] sm:text-[2rem]">
                {title}
              </h1>
              {subtitle ? (
                <p className="mt-1 text-sm text-[var(--gb-ink-muted)]">{subtitle}</p>
              ) : null}
            </div>
            {headerActions ? (
              <div className="flex items-center gap-2.5">{headerActions}</div>
            ) : null}
          </header>

          <main className="mt-6 flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
