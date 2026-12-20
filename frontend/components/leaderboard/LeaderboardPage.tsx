"use client";

import { useMemo, useRef, useState } from "react";
import { computeLeaderboard } from "@frontend/lib/leaderboard/ranking";
import {
  ECO_NOTIFICATIONS,
  SAMPLE_ECO_USERS,
} from "@frontend/lib/leaderboard/sample-data";
import type {
  CompetitionPeriod,
  EcoNotification,
  LeaderboardScope,
  RankedEcoUser,
} from "@shared/types/leaderboard";
import { CompetitionTabs } from "./CompetitionTabs";
import { EcoArenaBackground } from "./EcoArenaBackground";
import { LeaderboardHeader } from "./LeaderboardHeader";
import { NextRankChallenge } from "./NextRankChallenge";
import { PeriodFilter } from "./PeriodFilter";
import { PersonalRankCard } from "./PersonalRankCard";
import { RankingList } from "./RankingList";
import { TopThreePodium } from "./TopThreePodium";
import { UserProfileModal } from "./UserProfileModal";

export function LeaderboardPage() {
  const [scope, setScope] = useState<LeaderboardScope>("local");
  const [period, setPeriod] = useState<CompetitionPeriod>("weekly");
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [highlightedUserId, setHighlightedUserId] = useState<string | null>(
    null,
  );
  const [kudosSentIds, setKudosSentIds] = useState<Record<string, boolean>>({});
  const [notifications, setNotifications] =
    useState<EcoNotification[]>(ECO_NOTIFICATIONS);
  const highlightTimeoutRef = useRef<number | null>(null);

  const computation = useMemo(
    () => computeLeaderboard(SAMPLE_ECO_USERS, scope, period),
    [scope, period],
  );

  const selectedUser: RankedEcoUser | null = useMemo(() => {
    if (!selectedUserId) return null;
    return (
      computation.rankedUsers.find((u) => u.userId === selectedUserId) ?? null
    );
  }, [computation.rankedUsers, selectedUserId]);

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const handleToggleKudos = (userId: string) => {
    setKudosSentIds((prev) => ({ ...prev, [userId]: !prev[userId] }));
  };

  const handleJumpToMe = () => {
    if (!computation.currentUser) return;

    const rowElement = document.getElementById("current-user-rank-row");
    const targetElement =
      rowElement ?? document.getElementById("eco-arena-podium");

    if (targetElement) {
      targetElement.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    setHighlightedUserId(computation.currentUser.userId);
    if (highlightTimeoutRef.current !== null) {
      window.clearTimeout(highlightTimeoutRef.current);
    }
    highlightTimeoutRef.current = window.setTimeout(() => {
      setHighlightedUserId(null);
    }, 1800);
  };

  const hasCurrentUserInList = Boolean(
    computation.currentUser &&
      computation.remainingUsers.some(
        (u) => u.userId === computation.currentUser?.userId,
      ),
  );

  return (
    <div className="relative min-h-dvh w-full overflow-x-clip bg-[#F0FDF4] text-[#14532D]">
      <EcoArenaBackground />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col px-3.5 pb-10 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        <LeaderboardHeader
          notifications={notifications}
          onMarkAllRead={handleMarkAllRead}
        />

        <CompetitionTabs
          activeScope={scope}
          onChangeScope={setScope}
          scopeDescription={computation.scopeSummary.description}
          locationLabel={computation.scopeSummary.locationLabel}
        />

        <PeriodFilter
          activePeriod={period}
          onChangePeriod={setPeriod}
          totalVerifiedActions={computation.scopeSummary.totalVerifiedActions}
        />

        <div id="eco-arena-podium">
          <TopThreePodium
            first={computation.podium.first}
            second={computation.podium.second}
            third={computation.podium.third}
            transitionKey={`${scope}-${period}`}
            onSelectUser={(user) => setSelectedUserId(user.userId)}
          />
        </div>

        <NextRankChallenge
          currentUser={computation.currentUser}
          nextHigherUser={computation.nextHigherUser}
          xpToNextRank={computation.xpToNextRank}
          progressToNextRank={computation.progressToNextRank}
          onSelectUser={(user) => setSelectedUserId(user.userId)}
        />

        <RankingList
          users={computation.remainingUsers}
          scope={scope}
          highlightedUserId={highlightedUserId}
          onSelectUser={(user) => setSelectedUserId(user.userId)}
          onJumpToMe={handleJumpToMe}
          hasCurrentUserInList={hasCurrentUserInList}
        />

        <PersonalRankCard
          currentUser={computation.currentUser}
          nextHigherUser={computation.nextHigherUser}
          xpToNextRank={computation.xpToNextRank}
          progressToNextRank={computation.progressToNextRank}
          onJumpToMe={handleJumpToMe}
          onOpenMyProfile={(user) => setSelectedUserId(user.userId)}
        />
      </div>

      <UserProfileModal
        user={selectedUser}
        currentUser={computation.currentUser}
        period={period}
        hasSentKudos={
          selectedUser ? Boolean(kudosSentIds[selectedUser.userId]) : false
        }
        onToggleKudos={handleToggleKudos}
        onClose={() => setSelectedUserId(null)}
      />
    </div>
  );
}
