"use client";

import Link from "next/link";
import { useState } from "react";
import { LeafMarkIcon } from "@frontend/components/icons";
import { SEASON_BANNER_TEXT } from "@frontend/lib/leaderboard/sample-data";
import type { EcoNotification } from "@shared/types/leaderboard";
import {
  ArrowLeftIcon,
  BellIcon,
  CheckIcon,
  SparkleIcon,
  TrophyFilledIcon,
} from "./LeaderboardIcons";

interface LeaderboardHeaderProps {
  notifications: EcoNotification[];
  onMarkAllRead: () => void;
}

export function LeaderboardHeader({
  notifications,
  onMarkAllRead,
}: LeaderboardHeaderProps) {
  const [openNotifications, setOpenNotifications] = useState(false);
  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <header className="relative z-20">
      {/* Top navigation & brand bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white/95 backdrop-blur-md transition-all hover:border-white/35 hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635]"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            <span>GreenBlock</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#A3E635] to-[#10B981] text-[#064E3B] shadow-md shadow-emerald-950/30">
              <LeafMarkIcon className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <span className="block text-base font-bold tracking-tight text-white">
                GreenBlock
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#A3E635]">
                The Eco Arena
              </span>
            </div>
          </div>
        </div>

        {/* Right side: Seasonal Competition Pill + Notification Bell */}
        <div className="flex items-center gap-2.5">
          <div className="hidden items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#064E3B]/65 px-3.5 py-1.5 text-xs font-medium text-emerald-50 backdrop-blur-md md:inline-flex">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#A3E635] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#A3E635]" />
            </span>
            <span>{SEASON_BANNER_TEXT}</span>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenNotifications((prev) => !prev)}
              aria-expanded={openNotifications}
              aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/12 text-white backdrop-blur-md transition-all hover:bg-white/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635]"
            >
              <BellIcon className="h-4.5 w-4.5" />
              {unreadCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-[#EAB308] px-1 text-[10px] font-bold text-[#064E3B] shadow-sm">
                  {unreadCount}
                </span>
              )}
            </button>

            {openNotifications && (
              <div
                role="region"
                aria-label="Arena notifications"
                className="absolute right-0 mt-2.5 w-[min(90vw,340px)] rounded-2xl border border-emerald-900/15 bg-white/95 p-3.5 text-slate-900 shadow-2xl backdrop-blur-xl"
              >
                <div className="flex items-center justify-between border-b border-emerald-900/10 pb-2.5">
                  <span className="text-sm font-bold text-[#14532D]">
                    Arena Alerts
                  </span>
                  {unreadCount > 0 ? (
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-[#14532D] transition-colors hover:bg-emerald-100"
                    >
                      <CheckIcon className="h-3 w-3" />
                      Mark all read
                    </button>
                  ) : (
                    <span className="text-[11px] font-medium text-emerald-700">
                      All caught up
                    </span>
                  )}
                </div>

                <ul className="mt-2.5 space-y-2">
                  {notifications.map((item) => (
                    <li
                      key={item.id}
                      className={`rounded-xl p-2.5 text-xs transition-colors ${
                        item.unread
                          ? "border border-emerald-500/20 bg-emerald-50/70"
                          : "bg-slate-50/80"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[#14532D]">
                          {item.title}
                        </span>
                        <span className="shrink-0 text-[10px] text-slate-500">
                          {item.timeAgo}
                        </span>
                      </div>
                      <p className="mt-1 leading-relaxed text-slate-600">
                        {item.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile seasonal banner */}
      <div className="mt-3 flex justify-center md:hidden">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#A3E635]/35 bg-[#064E3B]/65 px-3 py-1 text-[11px] font-medium text-emerald-50 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#A3E635]" />
          <span>{SEASON_BANNER_TEXT}</span>
        </div>
      </div>

      {/* Main Hero Title Block */}
      <div className="mt-5 flex flex-col items-center text-center sm:mt-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A3E635] backdrop-blur-md">
          <SparkleIcon className="h-3 w-3 text-[#EAB308]" />
          <span>The Eco Arena – Compete for a Greener Planet</span>
        </div>

        <div className="mt-3.5 flex items-center justify-center gap-3 sm:gap-4">
          <div className="eco-shine-sweep flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EAB308]/45 bg-gradient-to-br from-[#EAB308]/25 to-[#10B981]/25 text-[#FACC15] shadow-lg shadow-emerald-950/30 backdrop-blur-md sm:h-14 sm:w-14">
            <TrophyFilledIcon className="h-6 w-6 sm:h-7 sm:w-7" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-4xl lg:text-[2.65rem]">
            Leaderboard
          </h1>
        </div>

        <p className="mt-2.5 max-w-xl text-sm font-medium text-emerald-100/90 sm:text-base">
          Every action counts. Every contribution makes a difference.
        </p>
      </div>
    </header>
  );
}
