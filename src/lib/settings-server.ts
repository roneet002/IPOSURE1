import { cache } from "react";
import { getSettings } from "@/lib/queries";

/**
 * Request-level cached settings map — server components (PageHero etc.)
 * ke liye, taaki har page par alag se DB query na lage.
 */
export const getCachedSettings = cache(async (): Promise<Record<string, string>> => {
  try {
    return await getSettings();
  } catch {
    return {};
  }
});
