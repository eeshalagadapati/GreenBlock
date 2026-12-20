import type { Metadata } from "next";
import { NgoPage } from "@frontend/components/ngo/NgoPage";

export const metadata: Metadata = {
  title: "NGO Partners | GreenBlock",
  description:
    "Connect with verified GreenBlock environmental NGO partners, follow drives, and volunteer.",
};

export default function Page() {
  return <NgoPage />;
}
