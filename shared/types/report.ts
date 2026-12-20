export type ReportCategory =
  | "overflowing_bin"
  | "illegal_dump"
  | "missed_collection"
  | "litter_hotspot"
  | "other";

export type ReportStatus =
  | "reported"
  | "acknowledged"
  | "in_progress"
  | "resolved";

export type VoteValue = 1 | 0 | -1;

export type FeedSort = "hot" | "new" | "top" | "nearby";

export interface ReportLocation {
  lat: number;
  lng: number;
  areaName: string;
}

export interface ReportAuthor {
  id: string;
  name: string;
  avatarUrl: string;
  level: number;
}

export interface Report {
  id: string;
  title: string;
  description: string;
  category: ReportCategory;
  photoUrl: string;
  location: ReportLocation;
  distanceKm: number;
  author: ReportAuthor;
  createdAt: string;
  status: ReportStatus;
  assignedTo?: string;
  upvotes: number;
  downvotes: number;
  commentCount: number;
  userVote: VoteValue;
}

export interface FeedFilters {
  category?: ReportCategory;
  status?: ReportStatus;
}

export interface FeedParams {
  sort: FeedSort;
  filters?: FeedFilters;
  cursor?: string | null;
  limit?: number;
}

export interface FeedPage {
  items: Report[];
  nextCursor: string | null;
}

export interface VoteResult {
  upvotes: number;
  downvotes: number;
  userVote: VoteValue;
}

export const REPORT_CATEGORY_LABELS: Readonly<Record<ReportCategory, string>> =
  {
    overflowing_bin: "Overflowing Bin",
    illegal_dump: "Illegal Dump",
    missed_collection: "Missed Collection",
    litter_hotspot: "Litter Hotspot",
    other: "Other",
  };

export const REPORT_STATUS_LABELS: Readonly<Record<ReportStatus, string>> = {
  reported: "Reported",
  acknowledged: "Acknowledged",
  in_progress: "In Progress",
  resolved: "Resolved",
};
