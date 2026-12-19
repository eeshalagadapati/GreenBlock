import type { Metadata } from "next";
import { NgoPage } from "@/components/ngo/NgoPage";

export const metadata: Metadata = {
  title: "NGO Partners | EcoEra",
  description:
    "Connect with verified EcoEra environmental NGO partners, follow drives, and volunteer.",
};

export default function Page() {
  return <NgoPage />;
}
