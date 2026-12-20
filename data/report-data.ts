import type { IssueCategory } from "@/types/report";

export const ISSUE_CATEGORIES: readonly IssueCategory[] = [
  {
    id: "overflowing-dustbin",
    title: "Overflowing Dustbin",
    description: "Public bins full or spilling onto streets.",
    icon: "🗑️",
  },
  {
    id: "illegal-dumping",
    title: "Illegal Waste Dumping",
    description: "Unauthorised garbage piles in open plots.",
    icon: "⚠️",
  },
  {
    id: "roadside-littering",
    title: "Roadside Littering",
    description: "Scattered plastic, bottles, or street litter.",
    icon: "🛣️",
  },
  {
    id: "waste-segregation",
    title: "Waste Segregation Problem",
    description: "Mixed wet and dry waste at collection points.",
    icon: "♻️",
  },
  {
    id: "missed-collection",
    title: "Missed Garbage Collection",
    description: "Scheduled pickup skipped in your street.",
    icon: "🚛",
  },
  {
    id: "open-burning",
    title: "Open Waste Burning",
    description: "Smoke or burning of plastic and dry waste.",
    icon: "🔥",
  },
  {
    id: "blocked-drainage",
    title: "Blocked Drainage",
    description: "Clogged drains causing waterlogging or odour.",
    icon: "💧",
  },
  {
    id: "other",
    title: "Other Issues",
    description: "Any other neighbourhood environmental concern.",
    icon: "📌",
  },
];
