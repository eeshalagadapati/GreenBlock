import type { Metadata } from "next";
import { CleanupEventsPage } from "@/components/cleanup-events/CleanupEventsPage";

export const metadata: Metadata = {
  title: "Cleanup Events | EcoEra",
  description:
    "Discover, RSVP, and host verified EcoEra neighbourhood cleanup events.",
};

export default function Page() {
  return <CleanupEventsPage />;
}
