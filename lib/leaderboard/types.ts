export type LeaderboardScope = "local" | "city" | "friends";

export type CompetitionPeriod = "weekly" | "monthly" | "allTime";

export interface PeriodXPBreakdown {
  weekly: number;
  monthly: number;
  allTime: number;
}

export interface EcoUser {
  userId: string;
  username: string;
  initials: string;
  avatarGradient: string;
  profileImage?: string;
  location: string;
  city: string;
  neighbourhood: string;
  /** Verified competitive XP values per period */
  totalXP: number;
  weeklyXP: number;
  monthlyXP: number;
  /** Optional unverified pending XP excluded from competitive ranking */
  pendingUnverifiedXP?: number;
  /** Level calculated from verified total XP (1 + floor(totalXP / 100)) */
  level: number;
  /** Environmental contribution counters (verified actions) */
  cleanupCount: number;
  segregationCount: number;
  disposalCount: number;
  litterPreventionCount: number;
  treePlantationCount: number;
  /** Rank delta for the active period (+ improved, - dropped, 0 unchanged) */
  rankChange: number;
  rankChangeByPeriod?: {
    weekly: number;
    monthly: number;
    allTime: number;
  };
  /** Whether user's activities are verified for seasonal competition */
  isVerifiedParticipant: boolean;
  isCurrentUser?: boolean;
  isFriend?: boolean;
  title?: string;
  streakDays?: number;
  badges?: string[];
}

export interface RankedEcoUser extends EcoUser {
  rank: number;
  activeXP: number;
  activeRankChange: number;
  totalActivities: number;
}

export interface LeaderboardComputation {
  rankedUsers: RankedEcoUser[];
  podium: {
    first: RankedEcoUser | null;
    second: RankedEcoUser | null;
    third: RankedEcoUser | null;
  };
  remainingUsers: RankedEcoUser[];
  currentUser: RankedEcoUser | null;
  nextHigherUser: RankedEcoUser | null;
  xpToNextRank: number;
  progressToNextRank: number;
  scopeSummary: {
    totalParticipants: number;
    totalVerifiedActions: number;
    locationLabel: string;
    description: string;
  };
}

export interface EcoNotification {
  id: string;
  title: string;
  detail: string;
  timeAgo: string;
  unread: boolean;
}
