"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
  type ReactNode,
  type SVGProps,
} from "react";
import { logoutAction } from "@/app/login/actions";
import { LitterRunGame } from "@/components/litter-run/LitterRunGame";
import { WasteSegregationGame } from "@/components/waste-game/WasteSegregationGame";
import {
  ChevronDownIcon,
  GamepadIcon,
  HomeFilledIcon,
  HomeIcon,
  LeafMarkIcon,
  RecycleIcon,
  RefreshIcon,
  ReportIcon,
  UserIcon,
} from "@/components/icons";
import { ProfileDashboard } from "@/components/profile/ProfileDashboard";
import { ReportIssueModule } from "@/components/report/ReportIssueModule";
import { MyReportsDashboard } from "@/components/report/MyReportsDashboard";
import {
  applyGlobalTheme,
} from "@/components/settings/SettingsModule";

type TabId = "home" | "report" | "games" | "profile";
type ReportSubTabId = "create-report" | "my-reports";
type GamesSubTabId = "waste-segregation" | "litter-run" | "quiz";
type ProfileSubTabId = "leaderboard" | "badges-levels" | "cleanup-activities";

interface NavItem {
  id: TabId;
  label: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  ActiveIcon?: ComponentType<SVGProps<SVGSVGElement>>;
}

interface SubTabItem<T extends string> {
  id: T;
  label: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: "home", label: "Home", Icon: HomeIcon, ActiveIcon: HomeFilledIcon },
  { id: "report", label: "Report", Icon: ReportIcon },
  { id: "games", label: "Games", Icon: GamepadIcon },
  { id: "profile", label: "Profile", Icon: UserIcon },
];

const GAMES_SUB_TABS: readonly SubTabItem<GamesSubTabId>[] = [
  { id: "waste-segregation", label: "Waste Segregation" },
  { id: "litter-run", label: "Litter Run" },
  { id: "quiz", label: "Quiz" },
];

const PROFILE_SUB_TABS: readonly SubTabItem<ProfileSubTabId>[] = [
  { id: "leaderboard", label: "Leaderboard" },
  { id: "badges-levels", label: "Badges & Levels" },
  { id: "cleanup-activities", label: "Cleanup Activities" },
];

interface SubTabsProps<T extends string> {
  idPrefix: string;
  ariaLabel: string;
  tabs: readonly SubTabItem<T>[];
  activeTab: T;
  onSelect: (tabId: T) => void;
  renderContent?: (activeTab: T) => ReactNode;
}

function SubTabs<T extends string>({
  idPrefix,
  ariaLabel,
  tabs,
  activeTab,
  onSelect,
  renderContent,
}: SubTabsProps<T>) {
  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextTab = tabs[nextIndex];
      onSelect(nextTab.id);
      document.getElementById(`${idPrefix}-tab-${nextTab.id}`)?.focus();
    }
  };

  return (
    <div className="mt-5 flex flex-1 flex-col sm:mt-6">
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="flex w-full flex-col gap-1 rounded-[20px] border border-[var(--gb-border)] bg-white p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:inline-flex sm:w-auto sm:flex-row sm:items-center sm:self-start sm:rounded-full sm:p-1"
      >
        {tabs.map(({ id, label }, index) => {
          const isSelected = activeTab === id;

          return (
            <button
              key={id}
              id={`${idPrefix}-tab-${id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`${idPrefix}-panel-${id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelect(id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-[0.875rem] transition-colors sm:px-5 sm:py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-light)] focus-visible:ring-offset-2 focus-visible:ring-offset-white ${
                isSelected
                  ? "bg-[var(--gb-shell)] font-semibold text-white"
                  : "font-medium text-[var(--gb-muted)] hover:bg-[var(--gb-surface)] hover:text-[var(--gb-ink)]"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div
        id={`${idPrefix}-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`${idPrefix}-tab-${activeTab}`}
        className="flex flex-1 flex-col"
      >
        {renderContent?.(activeTab)}
      </div>
    </div>
  );
}

export interface ShellUser {
  displayName: string;
  email: string;
  initials: string;
}

interface GreenblockShellProps {
  user?: ShellUser | null;
}

export function GreenblockShell({ user }: GreenblockShellProps) {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [activeReportTab, setActiveReportTab] =
    useState<ReportSubTabId>("create-report");
  const [activeGamesTab, setActiveGamesTab] =
    useState<GamesSubTabId>("waste-segregation");
  const [activeProfileTab, setActiveProfileTab] =
    useState<ProfileSubTabId>("leaderboard");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showHomeNotifications, setShowHomeNotifications] = useState(false);
  const [homeNotifications, setHomeNotifications] = useState([
    {
      id: "hn1",
      text: "Someone liked your neighbourhood cleanup post.",
      time: "10m ago",
      unread: true,
    },
    {
      id: "hn2",
      text: "Your reported issue status changed to Under Review.",
      time: "2h ago",
      unread: true,
    },
    {
      id: "hn3",
      text: "You earned +150 XP and moved up on the Leaderboard!",
      time: "1d ago",
      unread: false,
    },
  ]);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);

  const displayName = user?.displayName || "Eco Member";
  const displayEmail = user?.email || "Not signed in";
  const displayInitials = user?.initials || "GB";

  useEffect(() => {
    const saved =
      (localStorage.getItem("gb_theme") as "light" | "dark" | "system") ||
      "light";
    applyGlobalTheme(saved);

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = () => {
      if (localStorage.getItem("gb_theme") === "system") {
        applyGlobalTheme("system");
      }
    };
    media.addEventListener("change", onSystemChange);
    return () => media.removeEventListener("change", onSystemChange);
  }, []);

  useEffect(() => {
    if (!accountMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setAccountMenuOpen(false);
      }
    };

    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [accountMenuOpen]);

  const currentTab =
    NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => setIsRefreshing(false), 500);
  };

  return (
    <div className="min-h-dvh w-full overflow-x-clip bg-[var(--gb-page)] px-2.5 pb-[calc(5.5rem+env(safe-area-inset-bottom))] pt-2.5 sm:px-5 sm:pb-[calc(6rem+env(safe-area-inset-bottom))] sm:pt-5 lg:h-dvh lg:overflow-hidden lg:px-7 lg:py-7">
      <div className="mx-auto flex min-h-[calc(100dvh-6.25rem-env(safe-area-inset-bottom))] w-full max-w-[1440px] flex-col rounded-[28px] bg-[var(--gb-shell)] p-2.5 shadow-[0_32px_80px_-28px_rgba(13,15,16,0.38)] sm:min-h-[calc(100dvh-7.25rem-env(safe-area-inset-bottom))] sm:rounded-[34px] sm:p-3 lg:h-full lg:min-h-0 lg:flex-row lg:gap-1.5 lg:overflow-hidden lg:p-3">
        {/* Sidebar (top brand bar on mobile, full left rail on desktop) */}
        <aside
          className={`flex shrink-0 flex-col px-2 pb-2.5 pt-1.5 transition-all duration-300 sm:px-3 lg:h-full lg:px-3 lg:pb-3 lg:pt-4 ${
            isSidebarCollapsed ? "lg:w-[82px]" : "lg:w-[236px]"
          }`}
        >
          <div className="flex items-center justify-between gap-2 px-1.5 lg:px-1">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--gb-lime)] text-[var(--gb-shell)]">
                <LeafMarkIcon className="h-5 w-5" />
              </div>
              {!isSidebarCollapsed && (
                <span className="truncate text-[1.15rem] font-bold tracking-[-0.025em] text-white">
                  Greenblock
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsSidebarCollapsed((v) => !v)}
              aria-label={
                isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
              }
              title={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-white transition hover:bg-white/20 lg:flex"
            >
              {isSidebarCollapsed ? "»" : "«"}
            </button>
          </div>

          {/* Single Navigation Bar: fixed bottom on mobile, left sidebar on desktop */}
          <nav
            aria-label="Main navigation"
            className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[var(--gb-shell)]/95 px-2 pt-2 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(13,15,16,0.28)] backdrop-blur-md lg:static lg:inset-x-auto lg:bottom-auto lg:z-auto lg:mt-8 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none"
          >
            <div className="mx-auto grid w-full max-w-[560px] grid-cols-4 gap-1 sm:gap-1.5 lg:flex lg:max-w-none lg:flex-col lg:gap-2.5">
              {NAV_ITEMS.map(({ id, label, Icon, ActiveIcon }) => {
                const isActive = activeTab === id;
                const RenderIcon = isActive && ActiveIcon ? ActiveIcon : Icon;

                return (
                  <div key={id} className="space-y-1">
                    <button
                      type="button"
                      aria-current={isActive ? "page" : undefined}
                      title={isSidebarCollapsed ? label : undefined}
                      onClick={() => setActiveTab(id)}
                      className={`flex min-h-[52px] min-w-0 w-full flex-col items-center justify-center gap-1 rounded-2xl px-1.5 py-1.5 text-[0.72rem] transition-colors sm:px-3 lg:min-h-[46px] lg:flex-row lg:gap-3 lg:rounded-full lg:py-3 lg:text-[0.9rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-lime)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--gb-shell)] ${
                        isSidebarCollapsed
                          ? "lg:justify-center lg:px-2"
                          : "lg:justify-start lg:px-4"
                      } ${
                        isActive
                          ? "bg-white font-semibold text-[var(--gb-ink)] shadow-sm"
                          : "font-medium text-[var(--gb-muted-on-dark)] hover:bg-white/[0.07] hover:text-white"
                      }`}
                    >
                      <RenderIcon className="h-[18px] w-[18px] shrink-0" />
                      <span
                        className={`max-w-full truncate ${
                          isSidebarCollapsed ? "lg:hidden" : ""
                        }`}
                      >
                        {label}
                      </span>
                    </button>

                    {id === "report" &&
                      isActive &&
                      !isSidebarCollapsed && (
                        <div className="ml-4 hidden flex-col gap-1 border-l border-white/15 pl-3 lg:flex">
                          {(
                            [
                              ["create-report", "Create Report"],
                              ["my-reports", "My Reports"],
                            ] as const
                          ).map(([subId, subLabel]) => (
                            <button
                              key={subId}
                              type="button"
                              onClick={() => setActiveReportTab(subId)}
                              className={`rounded-full px-3 py-1.5 text-left text-xs transition ${
                                activeReportTab === subId
                                  ? "bg-[var(--gb-lime)] font-bold text-[var(--gb-shell)]"
                                  : "text-[var(--gb-muted-on-dark)] hover:bg-white/10 hover:text-white"
                              }`}
                            >
                              {subLabel}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>
                );
              })}
            </div>
          </nav>
        </aside>

        {/* Main Workspace (scrolls independently on desktop) */}
        <div className="flex min-w-0 flex-1 flex-col rounded-[22px] bg-[var(--gb-surface)] px-5 py-4 pb-6 sm:rounded-[26px] sm:px-7 sm:py-5 lg:h-full lg:overflow-y-auto lg:overflow-x-hidden lg:px-9 lg:py-6">
          {/* Compact Top Bar */}
          <header className="flex items-center justify-between gap-4">
            <div ref={accountMenuRef} className="relative min-w-0">
              <button
                type="button"
                aria-expanded={accountMenuOpen}
                aria-haspopup="menu"
                aria-label={`Account menu for ${displayName}`}
                onClick={() => setAccountMenuOpen((prev) => !prev)}
                className="flex min-w-0 items-center gap-3 rounded-full py-1 pl-0.5 pr-2 text-left transition-colors hover:bg-black/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-light)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--gb-surface)]"
              >
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--gb-avatar)] text-[0.82rem] font-semibold text-white"
                >
                  {displayInitials}
                </span>
                <span className="min-w-0 leading-tight">
                  <span className="block truncate text-[0.875rem] font-semibold text-[var(--gb-ink)]">
                    {displayName}
                  </span>
                  <span className="block truncate text-[0.75rem] text-[var(--gb-muted)]">
                    {displayEmail}
                  </span>
                </span>
                <ChevronDownIcon
                  className={`ml-0.5 h-3.5 w-3.5 shrink-0 text-[var(--gb-ink)] transition-transform ${
                    accountMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {accountMenuOpen && (
                <div
                  role="menu"
                  aria-label="Account actions"
                  className="absolute left-0 top-full z-40 mt-2 w-56 rounded-2xl border border-[var(--gb-border)] bg-white p-1.5 shadow-[0_16px_40px_-14px_rgba(13,15,16,0.22)]"
                >
                  <div className="border-b border-[var(--gb-border)] px-3 py-2">
                    <div className="truncate text-[0.84rem] font-semibold text-[var(--gb-ink)]">
                      {displayName}
                    </div>
                    <div className="truncate text-[0.74rem] text-[var(--gb-muted)]">
                      {displayEmail}
                    </div>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setActiveTab("profile");
                      setAccountMenuOpen(false);
                    }}
                    className="mt-1 flex w-full items-center rounded-xl px-3 py-2 text-left text-[0.84rem] font-medium text-[var(--gb-ink)] transition-colors hover:bg-[var(--gb-surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-light)]"
                  >
                    View Profile
                  </button>
                  <form action={logoutAction}>
                    <button
                      type="submit"
                      role="menuitem"
                      className="flex w-full items-center rounded-xl px-3 py-2 text-left text-[0.84rem] font-semibold text-rose-700 transition-colors hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                    >
                      Log out
                    </button>
                  </form>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {activeTab === "home" && (
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowHomeNotifications((v) => !v)}
                    aria-label="Notifications"
                    className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[var(--gb-border)] bg-[var(--gb-card)] text-[var(--gb-ink)] shadow-sm hover:bg-[var(--gb-surface)]"
                  >
                    🔔
                    {homeNotifications.some((n) => n.unread) && (
                      <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white">
                        {homeNotifications.filter((n) => n.unread).length}
                      </span>
                    )}
                  </button>
                  {showHomeNotifications && (
                    <div className="absolute right-0 z-30 mt-2 w-72 rounded-2xl border border-[var(--gb-border)] bg-[var(--gb-card)] p-3.5 shadow-xl">
                      <div className="flex items-center justify-between pb-2">
                        <span className="text-xs font-bold">Notifications</span>
                        <button
                          type="button"
                          onClick={() =>
                            setHomeNotifications((prev) =>
                              prev.map((n) => ({ ...n, unread: false }))
                            )
                          }
                          className="text-[11px] font-semibold text-emerald-600 hover:underline"
                        >
                          Mark all read
                        </button>
                      </div>
                      <div className="space-y-2">
                        {homeNotifications.map((n) => (
                          <div
                            key={n.id}
                            className={`rounded-xl p-2.5 text-xs ${
                              n.unread
                                ? "bg-[#D2ED72]/25 font-medium"
                                : "bg-[var(--gb-surface)] opacity-75"
                            }`}
                          >
                            <p>{n.text}</p>
                            <p className="mt-0.5 text-[10px] text-[var(--gb-muted)]">
                              {n.time}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={handleRefresh}
                aria-label="Refresh"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--gb-border)] bg-white text-[var(--gb-ink)] shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors hover:border-[#cfd3cc] hover:bg-[#fafbf9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-light)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--gb-surface)]"
              >
                <RefreshIcon
                  className={`h-[17px] w-[17px] transition-transform duration-500 ${
                    isRefreshing ? "rotate-360" : ""
                  }`}
                />
              </button>
            </div>
          </header>

          {/* Page Heading & Content Area */}
          <main
            aria-labelledby="page-heading"
            className="mt-6 flex flex-1 flex-col sm:mt-7 lg:mt-8"
          >
            <h1
              id="page-heading"
              className="text-[1.85rem] font-bold tracking-[-0.03em] text-[var(--gb-ink)] sm:text-[2.15rem]"
            >
              {currentTab.label}
            </h1>

            {activeTab === "games" ? (
              <SubTabs
                idPrefix="games"
                ariaLabel="Games"
                tabs={GAMES_SUB_TABS}
                activeTab={activeGamesTab}
                onSelect={setActiveGamesTab}
                renderContent={(tab) =>
                  tab === "waste-segregation" ? (
                    <div className="mt-5 sm:mt-6">
                      <WasteSegregationGame />
                    </div>
                  ) : tab === "litter-run" ? (
                    <div className="mt-5 sm:mt-6">
                      <LitterRunGame />
                    </div>
                  ) : null
                }
              />
            ) : activeTab === "profile" ? (
              <div className="mt-5 flex-1">
                <ProfileDashboard />
              </div>
            ) : activeTab === "report" ? (
              <div className="mt-5 flex-1">
                {activeReportTab === "my-reports" ? (
                  <MyReportsDashboard
                    onCreateReport={() => setActiveReportTab("create-report")}
                  />
                ) : (
                  <ReportIssueModule
                    onBackToDashboard={() => setActiveTab("home")}
                  />
                )}
              </div>
            ) : (
              <div className="flex-1" />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
