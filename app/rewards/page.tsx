import type { Metadata } from "next";
import { RewardsPage } from "@/components/rewards/RewardsPage";

export const metadata: Metadata = {
  title: "Rewards | EcoEra",
  description:
    "Redeem EcoEra reward points for green transit credits, zero-waste refills, and saplings.",
};

export default function Page() {
  return <RewardsPage />;
}
