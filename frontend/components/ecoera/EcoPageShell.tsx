"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { LeafMarkIcon } from "@frontend/components/icons";
import {
  ArrowLeftIcon,
  AwardIcon,
  CalendarIcon,
  GiftIcon,
  HeartHandshakeIcon,
  TargetIcon,
  TrophyIcon,
} from "./EcoIcons";

export type EcoRoutePath =
  | "/leaderboard"
  | "/cleanup-events"
  | "/rewards"
  | "/challenges"
  | "/ngo"
  | "/recognition";

interface NavPill {
  href: EcoRoutePath;
  label: string;
  Icon: typeof TrophyIcon;
}

const ECO_ROUTE_PILLS: readonly NavPill[] = [
  { href: "/leaderboard", label: "Leaderboard", Icon: TrophyIcon },
  { href: "/cleanup-events", label: "Clean-ups", Icon: CalendarIcon },
  { href: "/rewards", label: "Rewards", Icon: GiftIcon },
  { href: "/challenges", label: "Challenges", Icon: TargetIcon },
  { href: "/ngo", label: "NGOs", Icon: HeartHandshakeIcon },
  { href: "/recognition", label: "Recognition", Icon: AwardIcon },
];

interface EcoPageShellProps {
  activeRoute: EcoRoutePath;
  badgeText: string;
  title: string;
  subtitle: string;
  headerIcon: ReactNode;
  headerAside?: ReactNode;
  children: ReactNode;
}

export function EcoPageShell({
  activeRoute,
  badgeText,
  title,
  subtitle,
  headerIcon,
  headerAside,
  children,
}: EcoPageShellProps) {
  return (
    <div className="relative min-h-dvh w-full overflow-x-clip bg-[#F0FDF4] text-[#14532D]">
      {/* Nature-inspired forest-to-emerald atmospheric header backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[360px] overflow-hidden select-none sm:h-[380px]"
      >
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(166deg, #064E3B 0%, #14532D 45%, #0E6B47 76%, #DCFCE7 94%, #F0FDF4 100%)",
          }}
        />
        <div className="eco-animate-orb absolute -left-20 top-8 h-64 w-64 rounded-full bg-[#10B981]/25 blur-[85px]" />
        <div
          className="eco-animate-orb absolute -right-16 top-10 h-72 w-72 rounded-full bg-[#A3E635]/20 blur-[95px]"
          style={{ animationDelay: "3s" }}
        />
        <svg
          viewBox="0 0 24 24"
          className="eco-animate-leaf absolute left-[8%] top-20 h-6 w-6 text-[#A3E635]/30"
          fill="currentColor"
        >
          <path d="M19 4C13 4 7 7.5 5 14c4 1 9.5-.5 12.5-4.5 1.3-1.8 1.6-3.7 1.5-5.5Z" />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className="eco-animate-leaf-alt absolute right-[9%] top-24 h-7 w-7 text-[#10B981]/30"
          fill="currentColor"
          style={{ animationDelay: "1.8s" }}
        >
          <path d="M19 4C13 4 7 7.5 5 14c4 1 9.5-.5 12.5-4.5 1.3-1.8 1.6-3.7 1.5-5.5Z" />
        </svg>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col px-4 pb-16 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-md transition-all hover:border-white/40 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635]"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              <span>GreenBlock</span>
            </Link>

            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#A3E635] to-[#10B981] text-[#064E3B] shadow-md">
                <LeafMarkIcon className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <span className="block text-base font-bold tracking-tight text-white">
                  GreenBlock
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A3E635]">
                  Community &amp; Impact
                </span>
              </div>
            </div>
          </div>

          {/* Quick route pills across Part B pages */}
          <nav
            aria-label="GreenBlock section navigation"
            className="flex w-full items-center gap-1.5 overflow-x-auto pb-1 sm:w-auto sm:pb-0"
          >
            {ECO_ROUTE_PILLS.map(({ href, label, Icon }) => {
              const isActive = activeRoute === href;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635] ${
                    isActive
                      ? "bg-[#A3E635] text-[#064E3B] shadow-sm"
                      : "border border-white/20 bg-white/10 text-emerald-50/90 backdrop-blur-md hover:bg-white/20 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Hero title row */}
        <header className="mt-6 flex flex-col justify-between gap-4 sm:mt-8 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#A3E635] backdrop-blur-md">
              {badgeText}
            </span>

            <div className="mt-3 flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-[#A3E635] shadow-lg backdrop-blur-md sm:h-14 sm:w-14">
                {headerIcon}
              </div>
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white drop-shadow-xs sm:text-3xl lg:text-4xl">
                  {title}
                </h1>
                <p className="mt-1 max-w-2xl text-sm font-medium text-emerald-100/90 sm:text-base">
                  {subtitle}
                </p>
              </div>
            </div>
          </div>

          {headerAside ? <div className="shrink-0">{headerAside}</div> : null}
        </header>

        {/* Main page content */}
        <main className="mt-7 flex-1">{children}</main>
      </div>
    </div>
  );
}
