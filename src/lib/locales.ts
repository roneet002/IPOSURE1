import { routing } from "@/i18n/routing";

/** Puri site ke route locales — order = TopBar buttons + alternates.languages. */
export const APP_LOCALES = routing.locales;

export type AppLocale = (typeof APP_LOCALES)[number];

export const LOCALE_LABELS: Record<AppLocale, string> = {
  en: "English",
  hi: "हिंदी",
  gu: "ગુજરાતી",
  hinglish: "Hinglish",
};

/** Open Graph `locale` tag (underscore form). */
export function ogLocale(locale: string): string {
  switch (locale) {
    case "hi":
      return "hi_IN";
    case "gu":
      return "gu_IN";
    default:
      return "en_IN";
  }
}

/** JSON-LD `inLanguage` (BCP-47). Hinglish = romanized Hindi (hi-Latn). */
export function jsonLdLanguage(locale: string): string {
  switch (locale) {
    case "hi":
      return "hi-IN";
    case "gu":
      return "gu-IN";
    case "hinglish":
      return "hi-Latn";
    default:
      return "en-IN";
  }
}

/** HTML `<html lang>` tag for a route locale. */
export function htmlLang(locale: string): string {
  switch (locale) {
    case "hi":
      return "hi";
    case "gu":
      return "gu";
    case "hinglish":
      return "hi-Latn";
    default:
      return "en";
  }
}
