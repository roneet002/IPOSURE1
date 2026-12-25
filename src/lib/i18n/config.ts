export const locales = ["en", "hinglish", "hi"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";
export const fallbackLng: Locale = "en";
export const localeCookie = "aajka_locale";

export const localeTags: Record<Locale, string> = {
  en: "en-IN",
  hinglish: "hi-Latn",
  hi: "hi",
};

export const localeLabels: Record<Locale, string> = {
  en: "English",
  hinglish: "Hinglish",
  hi: "हिन्दी",
};

export function isLocale(value: string | null | undefined): value is Locale {
  return value != null && locales.includes(value as Locale);
}

export function normalizeLocale(value: string | null | undefined): Locale | null {
  if (!value) return null;
  const normalized = value.toLowerCase();
  if (normalized === "hi-in" || normalized === "hi_latn" || normalized === "hi-latn") return "hinglish";
  return isLocale(normalized) ? normalized : null;
}
