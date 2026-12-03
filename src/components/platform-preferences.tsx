"use client";

import { Globe2, Moon, Sun } from "lucide-react";
import { LANGUAGES } from "@/lib/i18n";
import { useLanguage } from "@/components/i18n-provider";
import { useTheme } from "@/components/theme-provider";

export default function PlatformPreferences({ className = "", showLanguage = true }: { className?: string; showLanguage?: boolean }) {
  const { language, setLanguage, translating, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();
  return <div className={`platform-preferences ${className}`}>
    <button className="preference-theme-button" type="button" onClick={toggleTheme} aria-label={t(theme === "dark" ? "Switch to light mode" : "Switch to dark mode")} title={t(theme === "dark" ? "Switch to light mode" : "Switch to dark mode")}>{theme === "dark" ? <Sun size={17}/> : <Moon size={17}/>}</button>
    {showLanguage && <label className="preference-language" title={t("Language")}><Globe2 size={16}/><span className="sr-only">{t("Language")}</span><select value={language} onChange={event => setLanguage(event.target.value as typeof language)} aria-label={t("Language")}>{LANGUAGES.map(item => <option key={item.code} value={item.code}>{item.nativeLabel}</option>)}</select>{translating && <i aria-label={t("Translating")}/>}</label>}
  </div>;
}
