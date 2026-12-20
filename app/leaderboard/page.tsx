import type { Metadata } from "next";
import { LeaderboardPage } from "@frontend/components/leaderboard/LeaderboardPage";

export const metadata: Metadata = {
  title: "Leaderboard | GreenBlock – The Eco Arena",
  description:
    "The Eco Arena – Compete for a greener planet across local neighbourhood, city, and friends sustainability leaderboards.",
};

export default function Page() {
  return <LeaderboardPage />;
}
