import type { Metadata } from "next";
import MarketingSite from "@/components/marketing-site";

export const metadata: Metadata = {
  title: "About | Hexary Capital Markets",
  description: "Learn about the Hexary Capital Markets digital asset discovery workspace and account tools.",
};

export default function AboutPage() {
  return <MarketingSite page="about"/>;
}
