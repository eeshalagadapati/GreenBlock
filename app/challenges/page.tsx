import type { Metadata } from "next";
import { ChallengesPage } from "@/components/challenges/ChallengesPage";

export const metadata: Metadata = {
  title: "Challenges | EcoEra",
  description:
    "Join weekly EcoEra sustainability challenges, track streaks, and unlock XP bonuses.",
};

export default function Page() {
  return <ChallengesPage />;
}
