import type { Metadata } from "next";
import { CleanupEventsPage } from "@frontend/components/cleanup-events/CleanupEventsPage";

export const metadata: Metadata = {
  title: "Cleanup Events | GreenBlock",
  description:
    "Discover, RSVP, and host verified GreenBlock neighbourhood cleanup events.",
};

export default function Page() {
  return <CleanupEventsPage />;
}
