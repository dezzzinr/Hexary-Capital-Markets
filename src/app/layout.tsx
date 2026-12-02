import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./market.css";
import "./marketing.css";
import "./preferences.css";
import SmartsuppWidget from "@/components/smartsupp-widget";
import AppProviders from "@/components/app-providers";

export const metadata: Metadata = {
  title: "Hexary Capital Markets — Crypto Trading",
  description: "Explore digital asset markets and platform features. Create an account to trade or manage funds.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  // Browser extensions (for example Grammarly) add attributes to <body>
  // before React hydrates. Ignore those extension-only attribute differences.
  return <html lang="en"><body suppressHydrationWarning><AppProviders>{children}</AppProviders><SmartsuppWidget/></body></html>;
}
