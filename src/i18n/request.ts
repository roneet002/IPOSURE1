import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";
import { getSettings } from "@/lib/queries";

/**
 * messages JSON + Admin → Settings ke `msg.*` overrides.
 *
 * Settings key = `msg.` + next-intl key path, optional locale suffix:
 *   `msg.badges.open`          -> har bhasha me ye value
 *   `msg.badges.open.hi`       -> sirf Hindi me
 *   `msg.pages.about.title`    -> nested group bhi (t("pages.about.title"))
 * Isse site ka har `t(...)` label bina deploy ke Admin → Settings se badal sakta he.
 */
const LOCALES = new Set(["en", "hi", "gu", "hinglish"]);
/** Deep merge se bahut gehri key path allow nahi karte (typo guard). */
const MAX_DEPTH = 4;

type Messages = Record<string, unknown>;

/** Immutable deep set: sirf raaste ke nodes clone hote hain. */
function setPath(target: Messages, path: string[], value: string): void {
  let node = target;
  for (let i = 0; i < path.length - 1; i += 1) {
    const seg = path[i];
    const child = node[seg];
    node[seg] =
      child && typeof child === "object" && !Array.isArray(child) ? { ...(child as Messages) } : {};
    node = node[seg] as Messages;
  }
  node[path[path.length - 1]] = value;
}

function withDbOverrides(base: Messages, settings: Record<string, string>, locale: string): Messages {
  const out: Messages = { ...base };
  for (const [key, raw] of Object.entries(settings)) {
    if (!key.startsWith("msg.")) continue;
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) continue;
    const segs = key.slice("msg.".length).split(".").filter(Boolean);
    if (LOCALES.has(segs[segs.length - 1] ?? "")) {
      const lang = segs.pop() as string;
      if (lang !== locale) continue;
    }
    if (segs.length < 2 || segs.length > MAX_DEPTH) continue;
    setPath(out, segs, value);
  }
  return out;
}

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;
  const base = (await import(`../messages/${locale}.json`)).default as Messages;
  let settings: Record<string, string> = {};
  try {
    // DB na mile to sirf messages JSON chalta rahega (build + outage dono me safe).
    settings = await getSettings();
  } catch {
    settings = {};
  }
  return { locale, messages: withDbOverrides(base, settings, locale) };
});
