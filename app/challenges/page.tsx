import type { Metadata } from "next";
import { ChallengesPage } from "@/components/challenges/ChallengesPage";

export const metadata: Metadata = {
  title: "Challenges | GreenBlock",
  description:
    "Join weekly GreenBlock sustainability challenges, track streaks, and unlock XP bonuses.",
};

export default function Page() {
  return <ChallengesPage />;
}
