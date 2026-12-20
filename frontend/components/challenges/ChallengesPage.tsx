"use client";

import { useState } from "react";
import {
  CheckIcon,
  FlameIcon,
  PlusIcon,
  SparkleIcon,
  TargetIcon,
  UsersIcon,
} from "@frontend/components/ecoera/EcoIcons";
import { EcoPageShell } from "@frontend/components/ecoera/EcoPageShell";
import { INITIAL_CHALLENGES } from "@frontend/lib/ecoera/sample-data";
import type {
  ChallengeCategory,
  ChallengeStatus,
  EcoChallengeItem,
} from "@shared/types/ecoera";

type StatusFilter = "all" | ChallengeStatus;

const CATEGORY_LABEL: Record<ChallengeCategory, string> = {
  all: "All Categories",
  waste: "Waste & Sorting",
  transit: "Green Transit",
  community: "Community",
  energy: "E-Waste & Energy",
};

export function ChallengesPage() {
  const [challenges, setChallenges] =
    useState<EcoChallengeItem[]>(INITIAL_CHALLENGES);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [categoryFilter, setCategoryFilter] =
    useState<ChallengeCategory>("all");
  const [toast, setToast] = useState<string | null>(null);

  const handleJoin = (challengeId: string) => {
    setChallenges((prev) =>
      prev.map((ch) =>
        ch.id === challengeId
          ? {
              ...ch,
              joined: true,
              participantsCount: ch.participantsCount + 1,
            }
          : ch,
      ),
    );
    setToast("Joined challenge! Log your daily eco-actions to earn XP.");
  };

  const handleLogProgress = (challengeId: string) => {
    setChallenges((prev) =>
      prev.map((ch) => {
        if (ch.id !== challengeId || ch.status !== "active") return ch;
        const nextProgress = Math.min(ch.target, ch.progress + 1);
        const completedNow = nextProgress >= ch.target;
        if (completedNow) {
          setToast(
            `Challenge complete: "${ch.title}"! +${ch.xpReward} XP & +${ch.pointsReward} pts unlocked.`,
          );
        } else {
          setToast(
            `Progress logged (${nextProgress}/${ch.target} ${ch.unit}) for "${ch.title}".`,
          );
        }
        return {
          ...ch,
          joined: true,
          progress: nextProgress,
          status: completedNow ? "completed" : ch.status,
          daysLeftLabel: completedNow ? "Completed" : ch.daysLeftLabel,
        };
      }),
    );
  };

  const filtered = challenges.filter((ch) => {
    if (statusFilter !== "all" && ch.status !== statusFilter) return false;
    if (categoryFilter !== "all" && ch.category !== categoryFilter) return false;
    return true;
  });

  const activeJoinedCount = challenges.filter(
    (c) => c.joined && c.status === "active",
  ).length;
  const completedCount = challenges.filter(
    (c) => c.status === "completed",
  ).length;

  return (
    <EcoPageShell
      activeRoute="/challenges"
      badgeText="GreenBlock Missions"
      title="Challenges"
      subtitle="Build sustainable habits through weekly neighbourhood sprints, streaks, and zero-waste missions."
      headerIcon={<TargetIcon className="h-6 w-6 sm:h-7 sm:w-7" />}
      headerAside={
        <div className="flex items-center gap-2.5">
          <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-white backdrop-blur-md">
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
              <FlameIcon className="h-3.5 w-3.5" />
              Active Streak
            </span>
            <span className="text-lg font-extrabold">12 Days</span>
          </div>
          <div className="rounded-2xl border border-white/20 bg-white/10 px-4 py-2.5 text-white backdrop-blur-md">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[#A3E635]">
              Joined / Done
            </span>
            <span className="text-lg font-extrabold">
              {activeJoinedCount} / {completedCount}
            </span>
          </div>
        </div>
      }
    >
      {toast && (
        <div
          role="status"
          className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-[#10B981]/35 bg-emerald-50 px-4 py-3 text-xs font-semibold text-[#14532D] shadow-sm sm:text-sm"
        >
          <span>{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="rounded-full px-2 py-0.5 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-900/10 bg-white/90 p-3.5 shadow-sm backdrop-blur-md lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", label: "All Missions" },
              { id: "active", label: "Active" },
              { id: "completed", label: "Completed" },
              { id: "upcoming", label: "Upcoming" },
            ] as const
          ).map((item) => {
            const active = statusFilter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                onClick={() => setStatusFilter(item.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? "bg-[#14532D] text-white"
                    : "bg-emerald-50 text-[#14532D] hover:bg-emerald-100"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(Object.keys(CATEGORY_LABEL) as ChallengeCategory[]).map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors ${
                  active
                    ? "bg-[#10B981] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-emerald-50 hover:text-[#14532D]"
                }`}
              >
                {CATEGORY_LABEL[cat]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Challenge cards */}
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {filtered.length === 0 ? (
          <div className="col-span-full rounded-3xl border border-emerald-900/10 bg-white/85 p-10 text-center shadow-sm">
            <p className="text-sm font-bold text-[#14532D]">
              No challenges match these filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("all");
                setCategoryFilter("all");
              }}
              className="mt-3 rounded-full bg-[#14532D] px-4 py-2 text-xs font-bold text-white"
            >
              Reset filters
            </button>
          </div>
        ) : (
          filtered.map((ch) => {
            const pct = Math.min(
              100,
              Math.round((ch.progress / Math.max(1, ch.target)) * 100),
            );
            const isCompleted = ch.status === "completed";

            return (
              <article
                key={ch.id}
                className="flex flex-col justify-between rounded-3xl border border-emerald-900/10 bg-white/90 p-5 shadow-md shadow-emerald-950/[0.04] backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-[#10B981]/45 hover:shadow-lg"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        isCompleted
                          ? "bg-emerald-100 text-[#14532D]"
                          : ch.status === "upcoming"
                            ? "bg-amber-50 text-amber-800"
                            : "bg-[#A3E635]/35 text-[#064E3B]"
                      }`}
                    >
                      {ch.daysLeftLabel}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-[#14532D]">
                        <SparkleIcon className="h-3 w-3 text-[#10B981]" />+
                        {ch.xpReward} XP
                      </span>
                      <span className="rounded-full bg-lime-100 px-2.5 py-0.5 text-[11px] font-extrabold text-[#064E3B]">
                        +{ch.pointsReward} pts
                      </span>
                    </div>
                  </div>

                  <h2 className="mt-3 text-lg font-extrabold text-[#14532D]">
                    {ch.title}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                    {ch.description}
                  </p>

                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-[#14532D]">
                      <span>
                        {ch.progress} / {ch.target} {ch.unit}
                      </span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-emerald-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#14532D] via-[#10B981] to-[#A3E635] transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2.5 border-t border-emerald-900/10 pt-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <UsersIcon className="h-3.5 w-3.5 text-[#10B981]" />
                    {ch.participantsCount} joined
                  </span>

                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3.5 py-2 text-xs font-extrabold text-[#14532D]">
                      <CheckIcon className="h-3.5 w-3.5 text-[#10B981]" />
                      Completed
                    </span>
                  ) : ch.status === "upcoming" ? (
                    <button
                      type="button"
                      onClick={() => handleJoin(ch.id)}
                      disabled={ch.joined}
                      className={`rounded-full px-4 py-2 text-xs font-bold ${
                        ch.joined
                          ? "bg-emerald-50 text-[#14532D]"
                          : "border border-[#10B981] bg-white text-[#14532D] hover:bg-emerald-50"
                      }`}
                    >
                      {ch.joined ? "Reminder Set ✓" : "Notify Me"}
                    </button>
                  ) : ch.joined ? (
                    <button
                      type="button"
                      onClick={() => handleLogProgress(ch.id)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#14532D] to-[#10B981] px-4 py-2 text-xs font-bold text-white shadow-sm hover:brightness-105"
                    >
                      <PlusIcon className="h-3.5 w-3.5" />
                      <span>Log +1 {ch.unit.replace(/s$/, "")}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleJoin(ch.id)}
                      className="rounded-full bg-[#14532D] px-4 py-2 text-xs font-bold text-[#A3E635] shadow-sm hover:bg-[#064E3B]"
                    >
                      Join Challenge
                    </button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </EcoPageShell>
  );
}
