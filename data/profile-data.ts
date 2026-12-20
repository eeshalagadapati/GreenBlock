import type {
  ActivityItem,
  BadgeItem,
  CommunityCardItem,
  EnvironmentalStat,
  LevelInfo,
  UserProfile,
} from "@/types/profile";

export const LEVELS: readonly LevelInfo[] = [
  { level: 1, title: "Eco Beginner", minXp: 0, maxXp: 500 },
  { level: 2, title: "Green Explorer", minXp: 500, maxXp: 1200 },
  { level: 3, title: "Eco Warrior", minXp: 1200, maxXp: 2500 },
  { level: 4, title: "Green Champion", minXp: 2500, maxXp: 4500 },
  { level: 5, title: "Planet Protector", minXp: 4500, maxXp: 8000 },
];

export const INITIAL_USER_PROFILE: UserProfile = {
  id: "usr_maya_patel_01",
  username: "Maya Patel",
  fullName: "Maya Patel",
  email: "maya.patel@greenblock.org",
  location: "Maple Ave, Green Valley",
  memberSince: "March 2025",
  avatarUrl: null,
  initials: "MP",
  bio: "Community gardener & weekend cleanup volunteer passionate about zero-waste neighborhoods.",
  xp: 1850,
  level: 3,
  dailyStreak: 12,
};

export const ENVIRONMENTAL_STATS: readonly EnvironmentalStat[] = [
  {
    id: "waste-collected",
    label: "Total Waste Collected",
    value: 142,
    unit: "kg",
    trend: "+18% this month",
    iconName: "waste",
  },
  {
    id: "cleanup-activities",
    label: "Cleanup Activities Completed",
    value: 24,
    unit: "events",
    trend: "4 this month",
    iconName: "cleanup",
  },
  {
    id: "responsible-disposal",
    label: "Responsible Disposal Activities",
    value: 58,
    unit: "logs",
    trend: "98% sorted",
    iconName: "disposal",
  },
  {
    id: "plastic-reduced",
    label: "Plastic Waste Reduced",
    value: 36,
    unit: "kg",
    trend: "~720 bottles saved",
    iconName: "plastic",
  },
];

export const INITIAL_BADGES: readonly BadgeItem[] = [
  {
    id: "first-cleanup",
    title: "First Cleanup",
    description: "Completed your very first neighborhood cleanup drive.",
    unlocked: true,
    dateEarned: "Mar 18, 2025",
    iconName: "cleanup",
    colorFrom: "#10B981",
    colorTo: "#14532D",
  },
  {
    id: "plastic-free-hero",
    title: "Plastic-Free Hero",
    description: "Diverted over 25 kg of single-use plastic from landfills.",
    unlocked: true,
    dateEarned: "May 04, 2025",
    iconName: "plastic",
    colorFrom: "#34D399",
    colorTo: "#059669",
  },
  {
    id: "waste-segregation-expert",
    title: "Waste Segregation Expert",
    description: "Logged 50+ verified responsible waste sorting activities.",
    unlocked: true,
    dateEarned: "Jul 12, 2025",
    iconName: "segregation",
    colorFrom: "#A3E635",
    colorTo: "#15803D",
  },
  {
    id: "community-champion",
    title: "Community Champion",
    description: "Invited 5 neighbors and led a local green initiative.",
    unlocked: true,
    dateEarned: "Sep 22, 2025",
    iconName: "community",
    colorFrom: "#22C55E",
    colorTo: "#14532D",
  },
  {
    id: "eco-streak-master",
    title: "Eco Streak Master",
    description: "Maintain a 30-day consecutive sustainability action streak.",
    unlocked: false,
    iconName: "streak",
    colorFrom: "#84CC16",
    colorTo: "#3F6212",
  },
  {
    id: "planet-protector",
    title: "Planet Protector",
    description: "Reach Level 5 and collect 300 kg of community waste.",
    unlocked: false,
    iconName: "planet",
    colorFrom: "#10B981",
    colorTo: "#064E3B",
  },
];

export const INITIAL_ACTIVITIES: readonly ActivityItem[] = [
  {
    id: "act-1",
    title: "Participated in a neighbourhood cleanup",
    type: "Cleanup",
    date: "Dec 16, 2026",
    xpEarned: 150,
    location: "Maple Ave Park",
  },
  {
    id: "act-2",
    title: "Reported an overflowing dustbin",
    type: "Report",
    date: "Dec 12, 2026",
    xpEarned: 60,
    location: "Oak & 4th Street",
  },
  {
    id: "act-3",
    title: "Completed waste segregation",
    type: "Segregation",
    date: "Dec 09, 2026",
    xpEarned: 90,
    location: "Home Drop-off",
  },
  {
    id: "act-4",
    title: "Participated in an NGO cleanup event",
    type: "NGO Event",
    date: "Dec 02, 2026",
    xpEarned: 220,
    location: "Green Valley Riverbank",
  },
];

export const COMMUNITY_CARDS: readonly CommunityCardItem[] = [
  {
    id: "leaderboard",
    title: "NEIGHBORHOOD LEADERBOARD",
    description:
      "See how your neighbourhood ranks in environmental contributions.",
    route: "/leaderboard",
    iconName: "trophy",
    gradient: "from-[#14532D] via-[#166534] to-[#10B981]",
  },
  {
    id: "cleanup-events",
    title: "CLEANUP EVENTS",
    description: "Discover and participate in community cleanup activities.",
    route: "/cleanup-events",
    iconName: "leaf",
    gradient: "from-[#065F46] via-[#059669] to-[#34D399]",
  },
  {
    id: "rewards",
    title: "POINTS & REWARDS",
    description: "Explore your earned points and available rewards.",
    route: "/rewards",
    iconName: "gift",
    gradient: "from-[#14532D] via-[#15803D] to-[#84CC16]",
  },
  {
    id: "challenges",
    title: "COMMUNITY CHALLENGES",
    description:
      "Take part in environmental challenges and make a difference.",
    route: "/challenges",
    iconName: "target",
    gradient: "from-[#064E3B] via-[#047857] to-[#10B981]",
  },
  {
    id: "ngo",
    title: "NGO COLLABORATIONS",
    description:
      "Connect with NGOs and participate in environmental initiatives.",
    route: "/ngo",
    iconName: "handshake",
    gradient: "from-[#1E3A2F] via-[#14532D] to-[#22C55E]",
  },
  {
    id: "recognition",
    title: "COMMUNITY RECOGNITION",
    description:
      "Celebrate the individuals and communities creating positive change.",
    route: "/recognition",
    iconName: "star",
    gradient: "from-[#14532D] via-[#059669] to-[#A3E635]",
  },
];
