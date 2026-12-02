"use client";

import { useEffect } from "react";

type Dictionary = Record<string, string>;
type Props = { language: string; ready: boolean; dictionary: Dictionary; overrides: Dictionary };
type TextEntry = { original: string; translated: string };
type AttributeEntry = { original: string; translated: string };

const CACHE_PREFIX = "nexa_dom_i18n_";
const ATTRIBUTES = ["aria-label", "title", "placeholder"] as const;

function shouldTranslate(value: string) {
  const clean = value.replace(/\s+/g, " ").trim();
  if (clean.length > 300 || /@|https?:\/\//i.test(clean) || /\b0x[a-f0-9]{12,}\b/i.test(clean)) return false;
  if (/^[\d\s.,:$%()+/-]+$/.test(clean) || /^[A-F0-9_-]{20,}$/i.test(clean)) return false;
  return clean.length > 1 && /\p{L}{2}/u.test(clean);
}

function skipElement(element: Element | null) {
  if (!element) return true;
  if (element.closest("script,style,noscript,svg,math,select,option,code,pre,td,[contenteditable='true'],[data-translate='off'],[data-private],.coin-cell,.asset-overview-coin,.ticker-coin,.teaser-coin,.notification-item,.admin-whoami,.admin-account-item,.admin-user-item,.user-name,.user-email,.profile-readonly-row span:last-child")) return true;
  return false;
}

function skipTextElement(element: Element | null) {
  return skipElement(element) || Boolean(element?.closest("input,textarea"));
}

export default function DomTranslator({ language, ready, dictionary, overrides }: Props) {
  useEffect(() => {
    if (language === "en" || !ready || typeof document === "undefined") return;

    const textEntries = new Map<Text, TextEntry>();
    const attributeEntries = new Map<Element, Map<string, AttributeEntry>>();
    const reverseDictionary = new Set([...Object.values(dictionary), ...Object.values(overrides)]);
    const requested = new Set<string>();
    let cancelled = false;
    let cache: Dictionary = {};
    try { cache = JSON.parse(window.localStorage.getItem(`${CACHE_PREFIX}${language}`) || "{}"); } catch { /* ignore invalid cached translations */ }

    const applyText = (node: Text, source: string, translated: string) => {
      const current = node.data;
      if (!node.isConnected || current.trim() !== source.trim() || !translated || translated === source) return;
      const translatedText = current.replace(source.trim(), translated);
      const entry = textEntries.get(node) ?? { original: current, translated: "" };
      entry.original = current;
      entry.translated = translatedText;
      textEntries.set(node, entry);
      node.data = translatedText;
    };

    const applyAttribute = (element: Element, name: string, original: string, translated: string) => {
      if (!element.isConnected || element.getAttribute(name) !== original || !translated || translated === original) return;
      const entries = attributeEntries.get(element) ?? new Map<string, AttributeEntry>();
      entries.set(name, { original, translated });
      attributeEntries.set(element, entries);
      element.setAttribute(name, translated);
    };

    const scan = async () => {
      if (cancelled || !document.body) return;
      const pendingText = new Map<string, Text[]>();
      const pendingAttributes = new Map<string, Array<{ element: Element; name: string; original: string }>>();
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let current = walker.nextNode();
      while (current) {
        const node = current as Text;
        const value = node.data.trim();
        const parent = node.parentElement;
        const old = textEntries.get(node);
        if (old && node.data.trim() === old.translated.trim()) { current = walker.nextNode(); continue; }
        if (parent && !skipTextElement(parent) && shouldTranslate(value) && !reverseDictionary.has(value)) {
          if (cache[value]) applyText(node, value, cache[value]);
          else if (!requested.has(value)) {
            const group = pendingText.get(value) ?? [];
            group.push(node);
            pendingText.set(value, group);
          }
        }
        current = walker.nextNode();
      }

      for (const element of Array.from(document.body.querySelectorAll("*"))) {
        if (skipElement(element)) continue;
        for (const name of ATTRIBUTES) {
          const value = element.getAttribute(name)?.trim();
          const old = attributeEntries.get(element)?.get(name);
          if (!value || (old && value === old.translated) || !shouldTranslate(value) || reverseDictionary.has(value)) continue;
          if (cache[value]) applyAttribute(element, name, value, cache[value]);
          else if (!requested.has(value)) {
            const group = pendingAttributes.get(value) ?? [];
            group.push({ element, name, original: value });
            pendingAttributes.set(value, group);
          }
        }
      }

      const uniqueTexts = [...pendingText.keys(), ...pendingAttributes.keys()];
      for (let index = 0; index < uniqueTexts.length; index += 100) {
        if (cancelled) return;
        const chunk = uniqueTexts.slice(index, index + 100);
        chunk.forEach(value => requested.add(value));
        try {
          const response = await fetch("/api/translate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ language, texts: chunk }),
          });
          const result = await response.json();
          if (cancelled || !Array.isArray(result.translations)) continue;
          chunk.forEach((original, itemIndex) => {
            const translated = String(result.translations[itemIndex] ?? original);
            cache[original] = translated;
            pendingText.get(original)?.forEach(node => applyText(node, original, translated));
            pendingAttributes.get(original)?.forEach(({ element, name }) => applyAttribute(element, name, original, translated));
          });
          try { window.localStorage.setItem(`${CACHE_PREFIX}${language}`, JSON.stringify(cache)); } catch { /* ignore quota errors */ }
        } catch { /* keep the source text if translation is unavailable */ }
      }
    };

    let timer: ReturnType<typeof setTimeout> | undefined;
    const observer = new MutationObserver(() => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => { void scan(); }, 140);
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: [...ATTRIBUTES] });
    void scan();

    return () => {
      cancelled = true;
      observer.disconnect();
      if (timer) clearTimeout(timer);
      textEntries.forEach((entry, node) => { if (node.isConnected && node.data.trim() === entry.translated.trim()) node.data = entry.original; });
      attributeEntries.forEach((entries, element) => entries.forEach((entry, name) => { if (element.isConnected && element.getAttribute(name) === entry.translated) element.setAttribute(name, entry.original); }));
    };
  }, [dictionary, language, overrides, ready]);

  return null;
}
