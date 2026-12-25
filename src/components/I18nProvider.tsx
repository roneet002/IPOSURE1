"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n/config";
import { createTranslator, type Translator } from "@/lib/i18n/dictionaries";

type I18nContextValue = {
  locale: Locale;
  t: Translator;
};

const I18nContext = createContext<I18nContextValue | null>(null);

export default function I18nProvider({
  locale,
  overrides,
  children,
}: {
  locale: Locale;
  /** `site-content` rows: an admin-edited block beats the dictionary inside client components too. */
  overrides?: Record<string, string>;
  children: ReactNode;
}) {
  const value = useMemo(() => ({ locale, t: createTranslator(locale, overrides ?? {}) }), [locale, overrides]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error("useI18n must be used inside I18nProvider");
  return value;
}
