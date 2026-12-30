"use client";

import { createContext, useContext } from "react";
import { useLocale } from "next-intl";
import { isOff } from "@/lib/switches";

/**
 * Settings (DB `settings` table) client components tak pahunchane ke liye context.
 * Layout server-side se settings map pass karta he.
 */
const SettingsCtx = createContext<Record<string, string>>({});

export function SettingsProvider({
  value,
  children,
}: {
  value: Record<string, string>;
  children: React.ReactNode;
}) {
  return <SettingsCtx.Provider value={value}>{children}</SettingsCtx.Provider>;
}

export function useSettings(): Record<string, string> {
  return useContext(SettingsCtx);
}

/**
 * Section-wise configurable text: DB override (`sec.*` key, locale-suffixed)
 * milne par wahi, warna messages JSON ka fallback.
 */
export function useSectionText(keyBase: string, fallback: string): string {
  const s = useContext(SettingsCtx);
  const locale = useLocale();
  const v = s[`${keyBase}.${locale}`] ?? s[keyBase];
  return v && v.trim() ? v : fallback;
}

/**
 * Site copy key (`footer.*`, `nav.*`, `news.*`, `calc.*` …) — DB override, phir
 * `.en`, phir caller ka code default. Server side ka same rule `getSiteContent(locale)` deta he.
 */
export function useSiteText(key: string, fallback: string): string {
  const s = useContext(SettingsCtx);
  const locale = useLocale();
  const v = s[`${key}.${locale}`] ?? s[`${key}.en`] ?? s[key];
  return v && v.trim() ? v.trim() : fallback;
}

/** `sec.*.show` / `calc.*` flag — 0/false/no/hide likhne par section chhup jata he. */
export function useSectionHidden(keyBase: string): boolean {
  return isOff(useSectionText(`${keyBase}.show`, ""));
}
