export interface UserProfile {
  id: string;
  username: string;
  fullName: string;
  email: string;
  location: string;
  memberSince: string;
  avatarUrl: string | null;
  initials: string;
  bio: string;
  xp: number;
  level: number;
  dailyStreak: number;
}

export interface EnvironmentalStat {
  id: string;
  label: string;
  value: number;
  unit: string;
  trend: string;
  iconName: "waste" | "cleanup" | "disposal" | "plastic";
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  dateEarned?: string;
  iconName: "cleanup" | "plastic" | "segregation" | "community" | "streak" | "planet";
  colorFrom: string;
  colorTo: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  type: "Cleanup" | "Report" | "Segregation" | "NGO Event";
  date: string;
  xpEarned: number;
  location: string;
}

export interface CommunityCardItem {
  id: string;
  title: string;
  description: string;
  route: string;
  iconName: "trophy" | "leaf" | "gift" | "target" | "handshake" | "star";
  gradient: string;
}

export interface LevelInfo {
  level: number;
  title: string;
  minXp: number;
  maxXp: number;
}
