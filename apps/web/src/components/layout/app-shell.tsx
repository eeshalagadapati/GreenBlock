"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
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
  hideHeading?: boolean;
  navItems: readonly ShellNavItem[];
  sidebarFooter?: ReactNode;
  headerActions?: ReactNode;
  children: ReactNode;
}

const SIDEBAR_STORAGE_KEY = "greenblock.sidebar.collapsed";
const SIDEBAR_CHANGE_EVENT = "gb-sidebar-collapse-change";

function subscribeSidebarCollapsed(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", listener);
  window.addEventListener(SIDEBAR_CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(SIDEBAR_CHANGE_EVENT, listener);
  };
}

function getSidebarCollapsedSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function AppShell({
  title,
  subtitle,
  hideHeading = false,
  navItems,
  sidebarFooter,
  headerActions,
  children,
}: AppShellProps) {
  const collapsed = useSyncExternalStore(
    subscribeSidebarCollapsed,
    getSidebarCollapsedSnapshot,
    () => false,
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleCollapsed = () => {
    const next = !collapsed;
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      window.dispatchEvent(new Event(SIDEBAR_CHANGE_EVENT));
    } catch {
      // Ignore storage access restrictions.
    }
  };

  // Lock background page scroll and close on Escape while the mobile drawer is open.
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [mobileOpen]);

  return (
    <div className="flex min-h-dvh w-full flex-col overflow-x-hidden bg-[var(--gb-shell)] lg:h-screen lg:overflow-hidden">
      {/* Desktop Fixed Full-Height Collapsible Sidebar */}
      <aside
        aria-label="Sidebar"
        data-collapsed={collapsed ? "true" : "false"}
        className={cn(
          "hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-40 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:border-r lg:border-white/10 lg:bg-[var(--gb-shell)] lg:px-3 lg:py-4 lg:transition-[width] lg:duration-200 lg:ease-out",
          collapsed ? "lg:w-[84px]" : "lg:w-[248px]",
        )}
      >
        <div className="flex flex-col">
          <div
            className={cn(
              "flex items-center gap-2",
              collapsed ? "flex-col gap-3 px-0" : "justify-between px-1.5",
            )}
          >
            <Link
              href="/"
              aria-label="GreenBlock Home"
              className="inline-flex items-center gap-2.5 rounded-[var(--gb-radius-md)] p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring-dark)]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--gb-lime)] text-[var(--gb-shell)]">
                <LeafMarkIcon className="h-5 w-5" />
              </span>
              {!collapsed ? (
                <span className="truncate text-[1.15rem] font-bold tracking-[-0.025em] text-white">
                  GreenBlock
                </span>
              ) : null}
            </Link>

            <button
              type="button"
              onClick={toggleCollapsed}
              aria-expanded={!collapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--gb-radius-md)] text-[var(--gb-ink-muted-on-dark)] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring-dark)]"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>

          <nav aria-label="Primary navigation" className="mt-7 flex flex-col gap-2">
            {navItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                aria-label={item.label}
                className={cn(
                  "group relative flex items-center rounded-[var(--gb-radius-pill)] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring-dark)]",
                  collapsed
                    ? "mx-auto h-11 w-11 justify-center px-0"
                    : "w-full justify-start gap-3 px-4 py-3 text-sm",
                  item.active
                    ? "bg-white font-semibold text-[var(--gb-ink)] shadow-sm"
                    : "font-medium text-[var(--gb-ink-muted-on-dark)] hover:bg-white/[0.08] hover:text-white",
                )}
              >
                <span className="shrink-0" aria-hidden="true">
                  {item.icon}
                </span>
                {!collapsed ? <span className="truncate">{item.label}</span> : null}

                {collapsed ? (
                  <span
                    role="tooltip"
                    className="pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-[var(--gb-radius-sm)] bg-[var(--gb-shell-elevated)] px-2.5 py-1 text-xs font-semibold text-white opacity-0 shadow-md ring-1 ring-white/15 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    {item.label}
                  </span>
                ) : null}
              </Link>
            ))}
          </nav>
        </div>

        {sidebarFooter && !collapsed ? <div className="mt-6">{sidebarFooter}</div> : null}
      </aside>

      {/* Mobile Top Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[var(--gb-shell)] px-4 py-3 text-white lg:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-[var(--gb-radius-md)] py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring-dark)]"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[var(--gb-lime)] text-[var(--gb-shell)]">
            <LeafMarkIcon className="h-4 w-4" />
          </span>
          <span className="text-base font-bold tracking-[-0.025em] text-white">GreenBlock</span>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-sidebar-drawer"
          aria-label="Open navigation menu"
          className="flex h-10 w-10 items-center justify-center rounded-[var(--gb-radius-md)] border border-white/15 bg-white/5 text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring-dark)]"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Mobile Backdrop Overlay */}
      {mobileOpen ? (
        <div
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/55 backdrop-blur-[1px] lg:hidden"
        />
      ) : null}

      {/* Mobile Slide-In Drawer */}
      <div
        id="mobile-sidebar-drawer"
        role="dialog"
        aria-modal="true"
        aria-hidden={!mobileOpen}
        aria-label="Navigation menu"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col justify-between bg-[var(--gb-shell)] px-4 py-4 text-white shadow-2xl transition-transform duration-200 ease-out lg:hidden",
          mobileOpen ? "translate-x-0" : "-translate-x-full pointer-events-none invisible",
        )}
      >
        <div>
          <div className="flex items-center justify-between px-1">
            <Link
              href="/"
              tabIndex={mobileOpen ? undefined : -1}
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-2.5 rounded-[var(--gb-radius-md)] py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring-dark)]"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-[var(--gb-lime)] text-[var(--gb-shell)]">
                <LeafMarkIcon className="h-4 w-4" />
              </span>
              <span className="text-base font-bold tracking-[-0.025em] text-white">GreenBlock</span>
            </Link>

            <button
              type="button"
              tabIndex={mobileOpen ? undefined : -1}
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-[var(--gb-radius-md)] text-[var(--gb-ink-muted-on-dark)] transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring-dark)]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile navigation" className="mt-6 flex flex-col gap-2">
            {navItems.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                tabIndex={mobileOpen ? undefined : -1}
                aria-current={item.active ? "page" : undefined}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-[var(--gb-radius-pill)] px-4 py-3 text-sm transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-ring-dark)]",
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

        {sidebarFooter ? <div className="mt-6">{sidebarFooter}</div> : null}
      </div>

      {/* Independent Right-Side Workspace (adjusts width smoothly when sidebar collapses) */}
      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col px-2.5 pb-2.5 pt-2 sm:px-4 sm:pb-4 lg:h-screen lg:overflow-hidden lg:py-3 lg:pr-3 lg:transition-[padding-left] lg:duration-200 lg:ease-out",
          collapsed ? "lg:pl-[96px]" : "lg:pl-[260px]",
        )}
      >
        <div
          data-testid="main-scroll-container"
          className="flex min-w-0 flex-1 flex-col rounded-[22px] bg-[var(--gb-surface)] px-5 py-5 sm:rounded-[26px] sm:px-7 sm:py-6 lg:h-full lg:overflow-y-auto lg:px-9 lg:py-7"
        >
          {!hideHeading || headerActions ? (
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--gb-border)] pb-5">
              {!hideHeading ? (
                <div>
                  <h1 className="text-2xl font-bold tracking-[-0.03em] text-[var(--gb-ink)] sm:text-[2rem]">
                    {title}
                  </h1>
                  {subtitle ? (
                    <p className="mt-1 text-sm text-[var(--gb-ink-muted)]">{subtitle}</p>
                  ) : null}
                </div>
              ) : (
                <div />
              )}
              {headerActions ? (
                <div className="flex items-center gap-2.5">{headerActions}</div>
              ) : null}
            </header>
          ) : null}

          <main className="mt-6 flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
