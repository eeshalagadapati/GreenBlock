export type CleanupCategory =
  | "Street Cleanup"
  | "Park Cleanup"
  | "Lake/River Cleanup"
  | "Plastic Collection Drive"
  | "Campus Cleanup"
  | "Community Waste Segregation Drive";

export type CleanupEventStatus =
  | "Published"
  | "Pending Approval"
  | "Live Today"
  | "Completed"
  | "Cancelled";

export type DateFilterOption =
  | "all"
  | "this-week"
  | "this-month"
  | "completed";

export interface EventParticipant {
  userId: string;
  name: string;
  initials: string;
  neighbourhood: string;
  registrationStatus: "Registered" | "Checked In" | "Verified";
  attendanceVerified: boolean;
  beforeAfterSubmitted: boolean;
  beforePhotoLabel?: string;
  afterPhotoLabel?: string;
  wasteCollectedKg: number;
}

export interface CleanupEvent {
  id: string;
  name: string;
  description: string;
  category: CleanupCategory;
  location: string;
  neighbourhood: string;
  /** ISO YYYY-MM-DD date string */
  date: string;
  /** 24h HH:MM start time */
  startTime: string;
  duration: string;
  maxParticipants: number;
  organizerId: string;
  organizerName: string;
  organizerContact: string;
  status: CleanupEventStatus;
  xpReward: number;
  posterImageUrl?: string;
  instructions: string[];
  participants: EventParticipant[];
  checkInCode: string;
  totalWasteCollectedKg: number;
  isCreatedByCurrentUser: boolean;
  completionVerified: boolean;
}

export interface CreateEventInput {
  name: string;
  description: string;
  category: CleanupCategory;
  location: string;
  date: string;
  startTime: string;
  duration: string;
  maxParticipants: number;
  posterImageUrl?: string;
  organizerContact: string;
}

export interface CleanupXpLogItem {
  id: string;
  rewardKey: string;
  eventId: string;
  eventName: string;
  reason: string;
  xpAmount: number;
  awardedAt: string;
}
