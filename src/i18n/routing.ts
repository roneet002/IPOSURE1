import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "hi", "gu", "hinglish"],
  defaultLocale: "en",
  localePrefix: "always",
});

export type AppLocale = "en" | "hi" | "gu" | "hinglish";
