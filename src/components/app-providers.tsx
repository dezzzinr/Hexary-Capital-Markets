"use client";

import type { ReactNode } from "react";
import { LanguageProvider } from "@/components/i18n-provider";
import { ThemeProvider } from "@/components/theme-provider";

export default function AppProviders({ children }: { children: ReactNode }) {
  return <ThemeProvider><LanguageProvider>{children}</LanguageProvider></ThemeProvider>;
}
