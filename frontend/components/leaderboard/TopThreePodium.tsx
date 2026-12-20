"use client";

import type { RankedEcoUser } from "@shared/types/leaderboard";
import { AnimatedXP } from "./AnimatedXP";
import {
  CrownIcon,
  SparkleIcon,
  TrendDownIcon,
  TrendUpIcon,
} from "./LeaderboardIcons";
import { UserAvatar } from "./UserAvatar";

interface PodiumSpotProps {
  user: RankedEcoUser;
  onSelectUser: (user: RankedEcoUser) => void;
}

function RankDeltaBadge({ delta }: { delta: number }) {
  if (delta > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-100">
        <TrendUpIcon className="h-2.5 w-2.5 text-[#A3E635]" />
        {delta}
      </span>
    );
  }
  if (delta < 0) {
    return (
      <span className="inline-flex items-center gap-0.5 rounded-full bg-rose-500/25 px-1.5 py-0.5 text-[10px] font-bold text-rose-100">
        <TrendDownIcon className="h-2.5 w-2.5 text-rose-300" />
        {Math.abs(delta)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-white/80">
      —
    </span>
  );
}

export function FirstPlace({ user, onSelectUser }: PodiumSpotProps) {
  return (
    <div
      className="eco-animate-podium relative flex flex-col items-center"
      style={{ animationDelay: "60ms" }}
    >
      {/* Golden aura behind champion */}
      <div
        aria-hidden="true"
        className="eco-animate-gold-pulse pointer-events-none absolute -top-6 h-44 w-44 rounded-full bg-[#EAB308]/30 blur-2xl"
      />

      <button
        type="button"
        onClick={() => onSelectUser(user)}
        aria-label={`Rank 1 ${user.username}, ${user.activeXP} XP, Eco Champion. View profile`}
        className="group relative flex w-full flex-col items-center focus-visible:outline-none"
      >
        {/* ECO CHAMPION label */}
        <span className="eco-shine-sweep mb-2 inline-flex items-center gap-1 rounded-full border border-[#FDE047]/70 bg-gradient-to-r from-[#CA8A04] via-[#EAB308] to-[#CA8A04] px-2.5 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-[#422006] shadow-lg shadow-amber-950/35 sm:px-3.5 sm:py-1 sm:text-[10px]">
          Eco Champion
        </span>

        {/* Golden Crown + floating sparkles */}
        <div className="relative mb-1 flex items-center justify-center">
          <SparkleIcon className="eco-animate-sparkle absolute -left-5 -top-1 h-3 w-3 text-[#FDE047]" />
          <SparkleIcon
            className="eco-animate-sparkle absolute -right-5 top-0 h-2.5 w-2.5 text-[#FEF08A]"
            style={{ animationDelay: "0.9s" }}
          />
          <SparkleIcon
            className="eco-animate-sparkle absolute -top-3 right-2 h-2 w-2 text-white/90"
            style={{ animationDelay: "1.6s" }}
          />
          <CrownIcon className="h-7 w-7 text-[#FACC15] drop-shadow-[0_4px_12px_rgba(234,179,8,0.65)] transition-transform duration-300 group-hover:-translate-y-1 sm:h-9 sm:w-9" />
        </div>

        {/* Avatar with golden ring & gold medal */}
        <div className="relative transition-transform duration-300 group-hover:scale-105">
          <UserAvatar
            user={user}
            size="xl"
            ringClassName="ring-[3px] ring-[#FACC15] ring-offset-2 ring-offset-[#14532D] shadow-[0_0_28px_rgba(234,179,8,0.55)]"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-2 left-1/2 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-full border-2 border-[#FEF08A] bg-gradient-to-br from-[#FDE047] via-[#EAB308] to-[#A16207] text-xs font-black text-[#422006] shadow-md sm:h-8 sm:w-8 sm:text-sm"
          >
            1
          </span>
        </div>

        {/* Identity & stats */}
        <div className="mt-4 flex w-full flex-col items-center px-1 text-center">
          <div className="flex max-w-full items-center justify-center gap-1">
            <span className="truncate text-xs font-bold text-white drop-shadow-xs sm:text-base">
              {user.username}
            </span>
            {user.isCurrentUser && (
              <span className="shrink-0 rounded-full bg-[#A3E635] px-1.5 py-0.5 text-[9px] font-extrabold text-[#064E3B]">
                YOU
              </span>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-center justify-center gap-1">
            <span className="rounded-full bg-[#EAB308]/25 px-2 py-0.5 text-[10px] font-bold text-[#FEF08A] ring-1 ring-[#FACC15]/40 sm:text-xs">
              Lvl {user.level}
            </span>
            <RankDeltaBadge delta={user.activeRankChange} />
          </div>

          <p className="mt-1.5 text-sm font-extrabold tracking-tight text-[#FDE047] sm:text-lg">
            <AnimatedXP value={user.activeXP} />
          </p>

          <p className="mt-0.5 hidden truncate text-[11px] font-medium text-emerald-100/85 md:block">
            {user.segregationCount} sorts · {user.cleanupCount} clean-ups
          </p>
        </div>

        {/* 3D Gold Podium Pedestal */}
        <div className="mt-3 w-full">
          {/* Top 3D bevel */}
          <div
            className="mx-auto h-3 w-[94%] rounded-t-xl border-t border-white/60 bg-gradient-to-b from-[#FEF08A] to-[#EAB308]"
            style={{ transform: "perspective(360px) rotateX(22deg)" }}
          />
          <div className="eco-shine-sweep relative flex h-28 w-full flex-col items-center justify-center rounded-b-2xl rounded-t-md border border-[#FDE047]/65 bg-gradient-to-b from-[#FACC15] via-[#EAB308] to-[#A16207] px-2 shadow-[0_20px_45px_-12px_rgba(234,179,8,0.6)] transition-transform duration-300 group-hover:brightness-105 sm:h-36">
            <span className="text-2xl font-black tracking-tight text-[#422006]/85 sm:text-4xl">
              #1
            </span>
            <span className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[#422006]/75 sm:text-[11px]">
              Gold Tier
            </span>
          </div>
        </div>
      </button>
    </div>
  );
}

export function SecondPlace({ user, onSelectUser }: PodiumSpotProps) {
  return (
    <div
      className="eco-animate-podium relative flex flex-col items-center"
      style={{ animationDelay: "140ms" }}
    >
      <button
        type="button"
        onClick={() => onSelectUser(user)}
        aria-label={`Rank 2 ${user.username}, ${user.activeXP} XP. View profile`}
        className="group relative flex w-full flex-col items-center focus-visible:outline-none"
      >
        <div className="relative transition-transform duration-300 group-hover:scale-105">
          <UserAvatar
            user={user}
            size="lg"
            ringClassName="ring-[3px] ring-[#E2E8F0] ring-offset-2 ring-offset-[#14532D] shadow-[0_0_22px_rgba(192,192,192,0.45)]"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-2 left-1/2 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#F8FAFC] via-[#C0C0C0] to-[#64748B] text-[11px] font-black text-slate-900 shadow-md sm:h-7 sm:w-7 sm:text-xs"
          >
            2
          </span>
        </div>

        <div className="mt-3.5 flex w-full flex-col items-center px-1 text-center">
          <div className="flex max-w-full items-center justify-center gap-1">
            <span className="truncate text-xs font-bold text-white drop-shadow-xs sm:text-sm">
              {user.username}
            </span>
            {user.isCurrentUser && (
              <span className="shrink-0 rounded-full bg-[#A3E635] px-1.5 py-0.5 text-[9px] font-extrabold text-[#064E3B]">
                YOU
              </span>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-center justify-center gap-1">
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold text-slate-100 ring-1 ring-white/25 sm:text-xs">
              Lvl {user.level}
            </span>
            <RankDeltaBadge delta={user.activeRankChange} />
          </div>

          <p className="mt-1.5 text-xs font-extrabold tracking-tight text-slate-100 sm:text-base">
            <AnimatedXP value={user.activeXP} />
          </p>

          <p className="mt-0.5 hidden truncate text-[11px] font-medium text-emerald-100/80 md:block">
            {user.segregationCount} sorts · {user.cleanupCount} clean-ups
          </p>
        </div>

        {/* 3D Silver Podium Pedestal */}
        <div className="mt-3 w-full">
          <div
            className="mx-auto h-2.5 w-[94%] rounded-t-xl border-t border-white/75 bg-gradient-to-b from-[#F1F5F9] to-[#C0C0C0]"
            style={{ transform: "perspective(360px) rotateX(22deg)" }}
          />
          <div className="flex h-20 w-full flex-col items-center justify-center rounded-b-2xl rounded-t-md border border-white/50 bg-gradient-to-b from-[#E2E8F0] via-[#C0C0C0] to-[#64748B] px-2 shadow-[0_18px_36px_-12px_rgba(15,23,42,0.45)] transition-transform duration-300 group-hover:brightness-105 sm:h-28">
            <span className="text-xl font-black tracking-tight text-slate-900/80 sm:text-3xl">
              #2
            </span>
            <span className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-slate-900/65 sm:text-[10px]">
              Silver Tier
            </span>
          </div>
        </div>
      </button>
    </div>
  );
}

export function ThirdPlace({ user, onSelectUser }: PodiumSpotProps) {
  return (
    <div
      className="eco-animate-podium relative flex flex-col items-center"
      style={{ animationDelay: "220ms" }}
    >
      <button
        type="button"
        onClick={() => onSelectUser(user)}
        aria-label={`Rank 3 ${user.username}, ${user.activeXP} XP. View profile`}
        className="group relative flex w-full flex-col items-center focus-visible:outline-none"
      >
        <div className="relative transition-transform duration-300 group-hover:scale-105">
          <UserAvatar
            user={user}
            size="lg"
            ringClassName="ring-[3px] ring-[#FDBA74] ring-offset-2 ring-offset-[#14532D] shadow-[0_0_20px_rgba(205,127,50,0.45)]"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-2 left-1/2 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full border-2 border-[#FED7AA] bg-gradient-to-br from-[#FDBA74] via-[#CD7F32] to-[#7C2D12] text-[11px] font-black text-white shadow-md sm:h-7 sm:w-7 sm:text-xs"
          >
            3
          </span>
        </div>

        <div className="mt-3.5 flex w-full flex-col items-center px-1 text-center">
          <div className="flex max-w-full items-center justify-center gap-1">
            <span className="truncate text-xs font-bold text-white drop-shadow-xs sm:text-sm">
              {user.username}
            </span>
            {user.isCurrentUser && (
              <span className="shrink-0 rounded-full bg-[#A3E635] px-1.5 py-0.5 text-[9px] font-extrabold text-[#064E3B]">
                YOU
              </span>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-center justify-center gap-1">
            <span className="rounded-full bg-amber-900/35 px-2 py-0.5 text-[10px] font-bold text-amber-100 ring-1 ring-[#CD7F32]/50 sm:text-xs">
              Lvl {user.level}
            </span>
            <RankDeltaBadge delta={user.activeRankChange} />
          </div>

          <p className="mt-1.5 text-xs font-extrabold tracking-tight text-amber-100 sm:text-base">
            <AnimatedXP value={user.activeXP} />
          </p>

          <p className="mt-0.5 hidden truncate text-[11px] font-medium text-emerald-100/80 md:block">
            {user.segregationCount} sorts · {user.cleanupCount} clean-ups
          </p>
        </div>

        {/* 3D Bronze Podium Pedestal */}
        <div className="mt-3 w-full">
          <div
            className="mx-auto h-2.5 w-[94%] rounded-t-xl border-t border-[#FED7AA]/75 bg-gradient-to-b from-[#FDBA74] to-[#CD7F32]"
            style={{ transform: "perspective(360px) rotateX(22deg)" }}
          />
          <div className="flex h-16 w-full flex-col items-center justify-center rounded-b-2xl rounded-t-md border border-[#FDBA74]/50 bg-gradient-to-b from-[#EA9E56] via-[#CD7F32] to-[#78350F] px-2 shadow-[0_18px_36px_-12px_rgba(120,53,15,0.5)] transition-transform duration-300 group-hover:brightness-105 sm:h-22">
            <span className="text-xl font-black tracking-tight text-amber-950/85 sm:text-3xl">
              #3
            </span>
            <span className="mt-0.5 text-[9px] font-bold uppercase tracking-widest text-amber-950/70 sm:text-[10px]">
              Bronze Tier
            </span>
          </div>
        </div>
      </button>
    </div>
  );
}

interface TopThreePodiumProps {
  first: RankedEcoUser | null;
  second: RankedEcoUser | null;
  third: RankedEcoUser | null;
  transitionKey: string;
  onSelectUser: (user: RankedEcoUser) => void;
}

export function TopThreePodium({
  first,
  second,
  third,
  transitionKey,
  onSelectUser,
}: TopThreePodiumProps) {
  if (!first) {
    return null;
  }

  return (
    <section
      aria-label="Top three eco champions podium"
      className="relative z-20 mt-7 sm:mt-9"
    >
      {/* Subtle glass stage glow beneath podium */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 bottom-0 h-8 rounded-full bg-[#064E3B]/35 blur-xl"
      />

      <div
        key={transitionKey}
        className="relative mx-auto grid max-w-4xl grid-cols-3 items-end gap-2 sm:gap-5 lg:gap-7"
      >
        {/* Left: 2nd Place */}
        <div className="min-w-0">
          {second ? (
            <SecondPlace user={second} onSelectUser={onSelectUser} />
          ) : null}
        </div>

        {/* Centre: 1st Place */}
        <div className="min-w-0">
          <FirstPlace user={first} onSelectUser={onSelectUser} />
        </div>

        {/* Right: 3rd Place */}
        <div className="min-w-0">
          {third ? (
            <ThirdPlace user={third} onSelectUser={onSelectUser} />
          ) : null}
        </div>
      </div>
    </section>
  );
}
