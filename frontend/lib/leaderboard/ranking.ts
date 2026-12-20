import {
  CURRENT_CITY,
  CURRENT_NEIGHBOURHOOD,
  CURRENT_USER_ID,
} from "./sample-data";
import type {
  CompetitionPeriod,
  EcoUser,
  LeaderboardComputation,
  LeaderboardScope,
  RankedEcoUser,
} from "@shared/types/leaderboard";

export function getPeriodXP(user: EcoUser, period: CompetitionPeriod): number {
  switch (period) {
    case "weekly":
      return user.weeklyXP;
    case "monthly":
      return user.monthlyXP;
    case "allTime":
      return user.totalXP;
  }
}

export function getPeriodRankChange(
  user: EcoUser,
  period: CompetitionPeriod,
): number {
  if (user.rankChangeByPeriod) {
    return user.rankChangeByPeriod[period];
  }
  return user.rankChange;
}

export function getVerifiedActivityCount(user: EcoUser): number {
  return (
    user.cleanupCount +
    user.segregationCount +
    user.disposalCount +
    user.litterPreventionCount +
    user.treePlantationCount
  );
}

export function isEligibleForLeaderboard(user: EcoUser): boolean {
  return user.isVerifiedParticipant && getVerifiedActivityCount(user) > 0;
}

export function filterUsersByScope(
  users: readonly EcoUser[],
  scope: LeaderboardScope,
  currentUserNeighbourhood = CURRENT_NEIGHBOURHOOD,
  currentUserCity = CURRENT_CITY,
): EcoUser[] {
  const eligible = users.filter(isEligibleForLeaderboard);

  switch (scope) {
    case "local":
      return eligible.filter(
        (u) => u.neighbourhood === currentUserNeighbourhood,
      );
    case "city":
      return eligible.filter((u) => u.city === currentUserCity);
    case "friends":
      return eligible.filter((u) => u.isFriend || u.isCurrentUser);
  }
}

export function getScopeMeta(
  scope: LeaderboardScope,
  participantCount: number,
): { locationLabel: string; description: string } {
  switch (scope) {
    case "local":
      return {
        locationLabel: CURRENT_NEIGHBOURHOOD,
        description: `Compete with verified eco-warriors in ${CURRENT_NEIGHBOURHOOD} (${participantCount} active)`,
      };
    case "city":
      return {
        locationLabel: CURRENT_CITY,
        description: `Compete across neighbourhoods in ${CURRENT_CITY} (${participantCount} active)`,
      };
    case "friends":
      return {
        locationLabel: "Eco Circle",
        description: `Head-to-head sustainability challenge with ${participantCount} friends`,
      };
  }
}

/**
 * Pure ranking computation ready to consume either sample data or live Supabase rows.
 * - Sorts descending by verified period XP with deterministic tie-breakers.
 * - Assigns standard competition ranks (equal activeXP receives equal rank).
 */
export function computeLeaderboard(
  users: readonly EcoUser[],
  scope: LeaderboardScope,
  period: CompetitionPeriod,
  currentUserId = CURRENT_USER_ID,
): LeaderboardComputation {
  const scopedUsers = filterUsersByScope(users, scope);

  const sorted = [...scopedUsers].sort((a, b) => {
    const xpDiff = getPeriodXP(b, period) - getPeriodXP(a, period);
    if (xpDiff !== 0) return xpDiff;

    const activityDiff =
      getVerifiedActivityCount(b) - getVerifiedActivityCount(a);
    if (activityDiff !== 0) return activityDiff;

    const totalDiff = b.totalXP - a.totalXP;
    if (totalDiff !== 0) return totalDiff;

    return a.username.localeCompare(b.username);
  });

  let previousXP: number | null = null;
  let assignedRank = 0;

  const rankedUsers: RankedEcoUser[] = sorted.map((user, index) => {
    const activeXP = getPeriodXP(user, period);
    if (previousXP === null || activeXP !== previousXP) {
      assignedRank = index + 1;
      previousXP = activeXP;
    }

    return {
      ...user,
      rank: assignedRank,
      activeXP,
      activeRankChange: getPeriodRankChange(user, period),
      totalActivities: getVerifiedActivityCount(user),
    };
  });

  const currentIndex = rankedUsers.findIndex(
    (u) => u.userId === currentUserId || u.isCurrentUser,
  );
  const currentUser = currentIndex >= 0 ? rankedUsers[currentIndex] : null;

  // Find the nearest competitor strictly ahead in XP so the gap is actionable.
  let nextHigherUser: RankedEcoUser | null = null;
  if (currentUser && currentIndex > 0) {
    for (let i = currentIndex - 1; i >= 0; i -= 1) {
      if (rankedUsers[i].activeXP > currentUser.activeXP) {
        nextHigherUser = rankedUsers[i];
        break;
      }
    }
  }

  const xpToNextRank =
    currentUser && nextHigherUser
      ? Math.max(0, nextHigherUser.activeXP - currentUser.activeXP)
      : 0;

  let progressToNextRank = 100;
  if (currentUser && nextHigherUser) {
    const lowerUser =
      currentIndex + 1 < rankedUsers.length
        ? rankedUsers[currentIndex + 1]
        : null;
    const floorXP = lowerUser
      ? lowerUser.activeXP
      : Math.max(0, currentUser.activeXP - 150);
    const span = Math.max(1, nextHigherUser.activeXP - floorXP);
    const gained = Math.max(0, currentUser.activeXP - floorXP);
    progressToNextRank = Math.min(
      96,
      Math.max(12, Math.round((gained / span) * 100)),
    );
  }

  const totalVerifiedActions = rankedUsers.reduce(
    (sum, u) => sum + u.totalActivities,
    0,
  );
  const meta = getScopeMeta(scope, rankedUsers.length);

  return {
    rankedUsers,
    podium: {
      first: rankedUsers[0] ?? null,
      second: rankedUsers[1] ?? null,
      third: rankedUsers[2] ?? null,
    },
    remainingUsers: rankedUsers.slice(3),
    currentUser,
    nextHigherUser,
    xpToNextRank,
    progressToNextRank,
    scopeSummary: {
      totalParticipants: rankedUsers.length,
      totalVerifiedActions,
      locationLabel: meta.locationLabel,
      description: meta.description,
    },
  };
}

export function formatXP(xp: number): string {
  return xp.toLocaleString("en-US");
}
