import type { Metadata } from "next";
import { RewardsPage } from "@frontend/components/rewards/RewardsPage";

export const metadata: Metadata = {
  title: "Rewards | GreenBlock",
  description:
    "Redeem GreenBlock reward points for green transit credits, zero-waste refills, and saplings.",
};

export default function Page() {
  return <RewardsPage />;
}
