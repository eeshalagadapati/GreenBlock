"use client";

import {
  useState,
  type ComponentType,
  type KeyboardEvent,
  type ReactNode,
  type SVGProps,
} from "react";
import { LitterRunGame } from "@/components/litter-run/LitterRunGame";
import { WasteSegregationGame } from "@/components/waste-game/WasteSegregationGame";
import {
  ChevronDownIcon,
  GamepadIcon,
  HomeFilledIcon,
  HomeIcon,
  LeafMarkIcon,
  RefreshIcon,
  ReportIcon,
  UserIcon,
} from "@/components/icons";
import { ProfileDashboard } from "@/components/profile/ProfileDashboard";

type TabId = "home" | "report" | "games" | "profile";
type GamesSubTabId = "waste-segregation" | "litter-run" | "quiz";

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

export function GreenblockShell() {
  const [activeTab, setActiveTab] = useState<TabId>("home");
  const [activeGamesTab, setActiveGamesTab] =
    useState<GamesSubTabId>("waste-segregation");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const currentTab =
    NAV_ITEMS.find((item) => item.id === activeTab) ?? NAV_ITEMS[0];

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => setIsRefreshing(false), 500);
  };

  return (
    <div className="min-h-dvh w-full bg-[var(--gb-page)] px-2.5 pb-[calc(5.25rem+env(safe-area-inset-bottom))] pt-2.5 sm:px-5 sm:pb-[calc(5.75rem+env(safe-area-inset-bottom))] sm:pt-5 lg:px-7 lg:py-7">
      <div className="mx-auto flex min-h-[calc(100dvh-6rem-env(safe-area-inset-bottom))] w-full max-w-[1440px] flex-col rounded-[28px] bg-[var(--gb-shell)] p-2.5 shadow-[0_32px_80px_-28px_rgba(13,15,16,0.38)] sm:min-h-[calc(100dvh-7rem-env(safe-area-inset-bottom))] sm:rounded-[34px] sm:p-3 lg:min-h-[calc(100dvh-3.5rem)] lg:flex-row lg:gap-1.5 lg:p-3">
        {/* Sidebar (brand bar on mobile/tablet, full left rail on desktop) */}
        <aside className="flex shrink-0 flex-col px-2 pb-2.5 pt-2 sm:px-3 lg:w-[236px] lg:px-3 lg:pb-3 lg:pt-4">
          <div>
            {/* Brand */}
            <div className="flex items-center gap-3 px-1.5 lg:px-2">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--gb-lime)] text-[var(--gb-shell)]">
                <LeafMarkIcon className="h-5 w-5" />
              </div>
              <span className="text-[1.15rem] font-bold tracking-[-0.025em] text-white">
                Greenblock
              </span>
            </div>

            {/* Desktop Navigation */}
            <nav
              aria-label="Main navigation"
              className="mt-8 hidden lg:flex lg:flex-col lg:gap-2.5"
            >
              {NAV_ITEMS.map(({ id, label, Icon, ActiveIcon }) => {
                const isActive = activeTab === id;
                const RenderIcon = isActive && ActiveIcon ? ActiveIcon : Icon;

                return (
                  <button
                    key={id}
                    type="button"
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => setActiveTab(id)}
                    className={`flex w-full items-center justify-start gap-3 rounded-full px-4 py-3 text-[0.9rem] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-lime)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--gb-shell)] ${
                      isActive
                        ? "bg-white font-semibold text-[var(--gb-ink)] shadow-sm"
                        : "font-medium text-[var(--gb-muted-on-dark)] hover:bg-white/[0.07] hover:text-white"
                    }`}
                  >
                    <RenderIcon className="h-[18px] w-[18px] shrink-0" />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex flex-1 flex-col rounded-[22px] bg-[var(--gb-surface)] px-5 py-4 sm:rounded-[26px] sm:px-7 sm:py-5 lg:px-9 lg:py-6">
          {/* Compact Top Bar */}
          <header className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              aria-label="Account menu for Maya Patel, Maple Ave"
              className="flex min-w-0 items-center gap-3 rounded-full py-1 pl-0.5 pr-2 text-left transition-colors hover:bg-black/[0.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-focus-light)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--gb-surface)]"
            >
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--gb-avatar)] text-[0.82rem] font-semibold text-white"
              >
                MP
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[0.875rem] font-semibold text-[var(--gb-ink)]">
                  Maya Patel
                </span>
                <span className="block truncate text-[0.75rem] text-[var(--gb-muted)]">
                  Maple Ave
                </span>
              </span>
              <ChevronDownIcon className="ml-0.5 h-3.5 w-3.5 shrink-0 text-[var(--gb-ink)]" />
            </button>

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
          </header>

          {/* Page Heading & Content Area */}
          <main
            aria-label={activeTab === "profile" ? "Profile" : undefined}
            aria-labelledby={activeTab === "profile" ? undefined : "page-heading"}
            className="mt-6 flex flex-1 flex-col sm:mt-7 lg:mt-8"
          >
            {activeTab !== "profile" && (
              <h1
                id="page-heading"
                className="text-[1.85rem] font-bold tracking-[-0.03em] text-[var(--gb-ink)] sm:text-[2.15rem]"
              >
                {currentTab.label}
              </h1>
            )}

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
            ) : (
              <div className="flex-1" />
            )}
          </main>
        </div>
      </div>

      {/* Mobile / Tablet Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[var(--gb-shell)]/95 px-2 pt-2 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(13,15,16,0.28)] backdrop-blur-md lg:hidden"
      >
        <div className="mx-auto grid max-w-[560px] grid-cols-4 gap-1.5">
          {NAV_ITEMS.map(({ id, label, Icon, ActiveIcon }) => {
            const isActive = activeTab === id;
            const RenderIcon = isActive && ActiveIcon ? ActiveIcon : Icon;

            return (
              <button
                key={id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => setActiveTab(id)}
                className={`flex min-h-[52px] flex-col items-center justify-center gap-1 rounded-2xl px-2 py-1.5 text-[0.72rem] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gb-lime)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--gb-shell)] ${
                  isActive
                    ? "bg-white font-semibold text-[var(--gb-ink)] shadow-sm"
                    : "font-medium text-[var(--gb-muted-on-dark)] hover:bg-white/[0.07] hover:text-white"
                }`}
              >
                <RenderIcon className="h-[18px] w-[18px] shrink-0" />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
