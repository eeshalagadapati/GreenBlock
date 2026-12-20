"use client";

import type { ComponentType, SVGProps } from "react";
import { CURRENT_CITY, CURRENT_NEIGHBOURHOOD } from "@frontend/lib/leaderboard/sample-data";
import type { LeaderboardScope } from "@shared/types/leaderboard";
import {
  BuildingCityIcon,
  MapPinIcon,
  UsersIcon,
} from "./LeaderboardIcons";

interface TabMeta {
  id: LeaderboardScope;
  label: string;
  locationBadge: string;
  description: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const COMPETITION_TABS: readonly TabMeta[] = [
  {
    id: "local",
    label: "Local",
    locationBadge: CURRENT_NEIGHBOURHOOD,
    description: "Compete with users from your neighbourhood",
    Icon: MapPinIcon,
  },
  {
    id: "city",
    label: "City",
    locationBadge: CURRENT_CITY,
    description: "Compete with users across your city",
    Icon: BuildingCityIcon,
  },
  {
    id: "friends",
    label: "Friends",
    locationBadge: "Eco Circle",
    description: "Compete head-to-head with friends",
    Icon: UsersIcon,
  },
];

interface TabButtonProps {
  tab: TabMeta;
  isActive: boolean;
  onSelect: (scope: LeaderboardScope) => void;
}

function CompetitionTabButton({ tab, isActive, onSelect }: TabButtonProps) {
  const { Icon } = tab;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => onSelect(tab.id)}
      className={`relative z-10 flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-center transition-colors duration-300 sm:flex-row sm:gap-2.5 sm:px-4 sm:py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635] ${
        isActive
          ? "text-white"
          : "text-emerald-100/85 hover:bg-white/[0.08] hover:text-white"
      }`}
    >
      <span
        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors duration-300 sm:h-8 sm:w-8 ${
          isActive
            ? "bg-white/20 text-[#A3E635]"
            : "bg-white/10 text-emerald-200/90"
        }`}
      >
        <Icon className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
      </span>

      <span className="min-w-0 text-center sm:text-left">
        <span className="block truncate text-xs font-bold tracking-wide sm:text-sm">
          {tab.label}
        </span>
        <span
          className={`hidden truncate text-[11px] font-medium md:block ${
            isActive ? "text-emerald-100" : "text-emerald-200/70"
          }`}
        >
          {tab.locationBadge}
        </span>
      </span>
    </button>
  );
}

export function LocalTab(props: Omit<TabButtonProps, "tab">) {
  return <CompetitionTabButton tab={COMPETITION_TABS[0]} {...props} />;
}

export function CityTab(props: Omit<TabButtonProps, "tab">) {
  return <CompetitionTabButton tab={COMPETITION_TABS[1]} {...props} />;
}

export function FriendsTab(props: Omit<TabButtonProps, "tab">) {
  return <CompetitionTabButton tab={COMPETITION_TABS[2]} {...props} />;
}

interface CompetitionTabsProps {
  activeScope: LeaderboardScope;
  onChangeScope: (scope: LeaderboardScope) => void;
  scopeDescription: string;
  locationLabel: string;
}

export function CompetitionTabs({
  activeScope,
  onChangeScope,
  scopeDescription,
  locationLabel,
}: CompetitionTabsProps) {
  const activeIndex = Math.max(
    0,
    COMPETITION_TABS.findIndex((t) => t.id === activeScope),
  );

  return (
    <section aria-label="Competition category" className="relative z-20 mt-6">
      <div
        role="tablist"
        aria-label="Leaderboard scope"
        className="relative mx-auto grid max-w-2xl grid-cols-3 gap-1.5 rounded-2xl border border-white/20 bg-white/10 p-1.5 shadow-xl shadow-emerald-950/20 backdrop-blur-xl"
      >
        {/* Smooth sliding active emerald gradient pill */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1.5 left-1.5 top-1.5 rounded-xl bg-gradient-to-r from-[#10B981] to-[#14532D] shadow-md shadow-emerald-950/35 ring-1 ring-[#A3E635]/40 transition-transform duration-300 ease-out"
          style={{
            width: "calc((100% - 0.75rem - 0.75rem) / 3)",
            transform: `translateX(calc(${activeIndex} * (100% + 0.375rem)))`,
          }}
        />

        <LocalTab
          isActive={activeScope === "local"}
          onSelect={onChangeScope}
        />
        <CityTab
          isActive={activeScope === "city"}
          onSelect={onChangeScope}
        />
        <FriendsTab
          isActive={activeScope === "friends"}
          onSelect={onChangeScope}
        />
      </div>

      {/* Active scope context pill */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-center text-xs text-emerald-100/90 sm:text-sm">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#064E3B]/55 px-3 py-1 text-xs font-semibold text-[#A3E635] backdrop-blur-md">
          {locationLabel}
        </span>
        <span className="font-medium text-emerald-50/95">
          {scopeDescription}
        </span>
      </div>
    </section>
  );
}
