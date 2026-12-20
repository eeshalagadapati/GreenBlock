import type { Metadata } from "next";
import { RecognitionPage } from "@/components/recognition/RecognitionPage";

export const metadata: Metadata = {
  title: "Recognition | GreenBlock",
  description:
    "Explore GreenBlock sustainability badges, achievements, and community peer shoutouts.",
};

export default function Page() {
  return <RecognitionPage />;
}
