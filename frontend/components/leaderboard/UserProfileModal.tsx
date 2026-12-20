"use client";

import { useEffect } from "react";
import type { CompetitionPeriod, RankedEcoUser } from "@shared/types/leaderboard";
import { AnimatedXP } from "./AnimatedXP";
import {
  CheckIcon,
  CloseIcon,
  CrownIcon,
  FlameIcon,
  ShieldCheckIcon,
  SparkleIcon,
  TreePineIcon,
} from "./LeaderboardIcons";
import { UserAvatar } from "./UserAvatar";

interface UserProfileModalProps {
  user: RankedEcoUser | null;
  currentUser: RankedEcoUser | null;
  period: CompetitionPeriod;
  hasSentKudos: boolean;
  onToggleKudos: (userId: string) => void;
  onClose: () => void;
}

const PERIOD_LABEL: Record<CompetitionPeriod, string> = {
  weekly: "Weekly XP",
  monthly: "Monthly XP",
  allTime: "All-Time XP",
};

export function UserProfileModal({
  user,
  currentUser,
  period,
  hasSentKudos,
  onToggleKudos,
  onClose,
}: UserProfileModalProps) {
  useEffect(() => {
    if (!user) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [user, onClose]);

  if (!user) return null;

  const isMe = Boolean(user.isCurrentUser);
  const xpIntoLevel = user.totalXP % 100;
  const xpDiffFromMe =
    currentUser && !isMe ? user.activeXP - currentUser.activeXP : 0;

  const contributions = [
    {
      label: "Waste Segregation",
      value: user.segregationCount,
      hint: "Verified sorts",
    },
    {
      label: "Litter Prevention",
      value: user.litterPreventionCount,
      hint: "Reports & patrols",
    },
    {
      label: "Responsible Disposal",
      value: user.disposalCount,
      hint: "Certified drop-offs",
    },
    {
      label: "Community Clean-ups",
      value: user.cleanupCount,
      hint: "Events completed",
    },
    {
      label: "Tree Plantation",
      value: user.treePlantationCount,
      hint: "Saplings cared",
    },
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="eco-profile-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close profile modal"
        onClick={onClose}
        className="absolute inset-0 bg-[#064E3B]/65 backdrop-blur-sm"
      />

      {/* Modal Panel */}
      <div className="relative z-10 max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-emerald-900/15 bg-white shadow-2xl">
        {/* Top gradient header */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#064E3B] via-[#14532D] to-[#10B981] px-5 pb-6 pt-5 text-white sm:px-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#A3E635]"
          >
            <CloseIcon className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-4">
            <div className="relative">
              <UserAvatar
                user={user}
                size="lg"
                ringClassName={
                  user.rank === 1
                    ? "ring-[3px] ring-[#FACC15]"
                    : "ring-[3px] ring-white/80"
                }
              />
              {user.rank === 1 && (
                <CrownIcon className="absolute -right-1 -top-3 h-6 w-6 rotate-12 text-[#FACC15]" />
              )}
            </div>

            <div className="min-w-0 pr-8">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-extrabold text-[#A3E635]">
                  Rank #{user.rank}
                </span>
                {user.rank === 1 && (
                  <span className="rounded-full bg-[#EAB308] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#422006]">
                    Eco Champion
                  </span>
                )}
                {isMe && (
                  <span className="rounded-full bg-[#A3E635] px-2 py-0.5 text-[10px] font-extrabold text-[#064E3B]">
                    YOU
                  </span>
                )}
              </div>

              <h3
                id="eco-profile-modal-title"
                className="mt-1.5 truncate text-xl font-extrabold tracking-tight text-white"
              >
                {user.username}
              </h3>

              <p className="text-xs font-medium text-emerald-100/90">
                {user.title ? `${user.title} · ` : ""}
                {user.location}
              </p>
            </div>
          </div>

          {/* XP summary strip */}
          <div className="mt-5 grid grid-cols-3 gap-2 rounded-2xl border border-white/15 bg-black/15 p-3 backdrop-blur-md">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
                {PERIOD_LABEL[period]}
              </span>
              <span className="mt-0.5 block text-base font-extrabold text-[#A3E635]">
                <AnimatedXP value={user.activeXP} suffix="" /> XP
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
                Level
              </span>
              <span className="mt-0.5 block text-base font-extrabold text-white">
                Level {user.level}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
                Streak
              </span>
              <span className="mt-0.5 inline-flex items-center gap-1 text-base font-extrabold text-amber-300">
                <FlameIcon className="h-4 w-4" />
                {user.streakDays ?? 5}d
              </span>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="space-y-5 p-5 sm:p-6">
          {/* Level progression bar */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Level {user.level} Progress</span>
              <span className="text-[#14532D]">{xpIntoLevel} / 100 XP</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-emerald-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#14532D] to-[#10B981]"
                style={{ width: `${Math.max(6, xpIntoLevel)}%` }}
              />
            </div>
          </div>

          {/* Comparison callout against current user */}
          {currentUser && !isMe && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-900/10 bg-[#F0FDF4] px-4 py-3 text-xs">
              <span className="font-medium text-slate-700">
                {xpDiffFromMe > 0 ? (
                  <>
                    <strong className="text-[#14532D]">{user.username}</strong>{" "}
                    leads you by{" "}
                    <strong className="text-[#10B981]">
                      {xpDiffFromMe.toLocaleString("en-US")} XP
                    </strong>{" "}
                    in this view.
                  </>
                ) : xpDiffFromMe < 0 ? (
                  <>
                    You lead{" "}
                    <strong className="text-[#14532D]">{user.username}</strong>{" "}
                    by{" "}
                    <strong className="text-[#10B981]">
                      {Math.abs(xpDiffFromMe).toLocaleString("en-US")} XP
                    </strong>
                    !
                  </>
                ) : (
                  <>
                    Tied at{" "}
                    <strong className="text-[#14532D]">
                      {user.activeXP.toLocaleString("en-US")} XP
                    </strong>
                    !
                  </>
                )}
              </span>
            </div>
          )}

          {/* Environmental contributions */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h4 className="flex items-center gap-1.5 text-sm font-bold text-[#14532D]">
                <TreePineIcon className="h-4 w-4 text-[#10B981]" />
                Verified Environmental Contributions
              </h4>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <ShieldCheckIcon className="h-3.5 w-3.5" />
                Verified
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {contributions.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-emerald-900/10 bg-[#F0FDF4]/70 p-3"
                >
                  <p className="text-lg font-extrabold text-[#14532D]">
                    {item.value}
                  </p>
                  <p className="text-xs font-bold text-slate-800">
                    {item.label}
                  </p>
                  <p className="text-[10px] text-slate-500">{item.hint}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Badges */}
          {user.badges && user.badges.length > 0 && (
            <div>
              <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Earned Badges
              </h4>
              <div className="flex flex-wrap gap-2">
                {user.badges.map((badge) => (
                  <span
                    key={badge}
                    className="inline-flex items-center gap-1 rounded-full border border-[#10B981]/30 bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#14532D]"
                  >
                    <SparkleIcon className="h-3 w-3 text-[#10B981]" />
                    {badge}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Footer actions */}
          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
            {!isMe && (
              <button
                type="button"
                onClick={() => onToggleKudos(user.userId)}
                className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981] ${
                  hasSentKudos
                    ? "border border-[#10B981] bg-emerald-50 text-[#14532D]"
                    : "bg-gradient-to-r from-[#14532D] to-[#10B981] text-white shadow-sm hover:brightness-105"
                }`}
              >
                {hasSentKudos ? (
                  <>
                    <CheckIcon className="h-3.5 w-3.5 text-[#10B981]" />
                    <span>Eco Kudos Sent!</span>
                  </>
                ) : (
                  <>
                    <SparkleIcon className="h-3.5 w-3.5 text-[#A3E635]" />
                    <span>Send Eco Kudos</span>
                  </>
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
