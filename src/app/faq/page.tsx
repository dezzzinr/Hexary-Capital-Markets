import type { Metadata } from "next";
import MarketingSite from "@/components/marketing-site";

export const metadata: Metadata = {
  title: "FAQs | Hexary Capital Markets",
  description: "Answers about Hexary markets, demo access, account activity, and supported assets.",
};

export default function FAQPage() {
  return <MarketingSite page="faq"/>;
}
