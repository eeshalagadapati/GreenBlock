export type CleanupEventStatus = "scheduled" | "ongoing" | "completed";

export interface CleanupEventItem {
  id: string;
  title: string;
  description: string;
  location: string;
  neighbourhood: string;
  dateLabel: string;
  timeRange: string;
  organizerName: string;
  status: CleanupEventStatus;
  xpReward: number;
  pointsReward: number;
  registeredCount: number;
  capacity: number;
  isRegistered: boolean;
  checklist: string[];
  impactFocus: string;
}

export type RewardCategory =
  | "all"
  | "vouchers"
  | "ecoGear"
  | "plantTree"
  | "transit";

export interface RewardCatalogItem {
  id: string;
  title: string;
  partner: string;
  description: string;
  category: Exclude<RewardCategory, "all">;
  pointsCost: number;
  stockLabel: string;
  badgeText?: string;
}

export interface RewardTransactionItem {
  id: string;
  reason: string;
  pointsDelta: number;
  balanceAfter: number;
  dateLabel: string;
  referenceType: "cleanup_event" | "waste_segregation" | "redemption" | "challenge";
}

export type ChallengeStatus = "active" | "completed" | "upcoming";
export type ChallengeCategory = "all" | "waste" | "transit" | "community" | "energy";

export interface EcoChallengeItem {
  id: string;
  title: string;
  description: string;
  category: Exclude<ChallengeCategory, "all">;
  status: ChallengeStatus;
  progress: number;
  target: number;
  unit: string;
  xpReward: number;
  pointsReward: number;
  participantsCount: number;
  daysLeftLabel: string;
  joined: boolean;
}

export type NgoCause =
  | "all"
  | "waste"
  | "forestry"
  | "lakes"
  | "ewaste"
  | "education";

export interface NgoPartnerItem {
  id: string;
  name: string;
  tagline: string;
  cause: Exclude<NgoCause, "all">;
  causeLabel: string;
  city: string;
  verifiedSince: string;
  impactStat: string;
  description: string;
  activeDrive: string;
  nextVolunteerDate: string;
  followersCount: number;
  isFollowing: boolean;
  volunteered: boolean;
}

export type RecognitionFilter = "all" | "earned" | "inProgress";

export interface EcoBadgeItem {
  id: string;
  slug: string;
  name: string;
  description: string;
  tier: "Bronze" | "Silver" | "Gold" | "Platinum";
  earned: boolean;
  earnedDate?: string;
  progress: number;
  target: number;
  xpBonus: number;
}

export interface CommunityShoutoutItem {
  id: string;
  recipientName: string;
  recipientInitials: string;
  neighbourhood: string;
  fromName: string;
  message: string;
  category: string;
  applauseCount: number;
  hasApplauded: boolean;
  timeAgo: string;
}
