import type { Metadata } from "next";
import MarketingSite from "@/components/marketing-site";

export const metadata: Metadata = {
  title: "Hexary Capital Markets | Explore Digital Asset Markets",
  description: "Explore digital asset markets and platform features. Create an account to trade or manage funds with Hexary Capital Markets.",
};

export default function HomePage() {
  return <MarketingSite/>;
}
