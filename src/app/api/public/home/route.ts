import { withApi } from "@/lib/api-helpers";
import { ok } from "@/lib/api-helpers";
import {
  getHomeStats, getOpenIpos, getUpcomingIpos, getRecentlyClosed,
  getRecentlyListed, getPerformances, getPerformanceHighlights,
  getNews, getPodcasts, getFaqs, getSettings, pickLocale,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

// Aggregated payload for the home page (also usable by the future mobile app).
async function GET_handler(req: Request) {
  const locale = new URL(req.url).searchParams.get("locale") || "en";
  const settings = await getSettings();
  const [
    stats, openIpos, upcoming, recentlyClosed, recentlyListed,
    performances, highlights, news, podcasts, faqs,
  ] = await Promise.all([
    getHomeStats(), getOpenIpos(), getUpcomingIpos(), getRecentlyClosed(3),
    getRecentlyListed(5), getPerformances(), getPerformanceHighlights(),
    getNews(6), getPodcasts(), getFaqs(),
  ]);

  return ok({
    settings: {
      site_name: pickLocale(settings, "site_name", locale),
      tagline: pickLocale(settings, "tagline", locale),
      hero_eyebrow: pickLocale(settings, "hero_eyebrow", locale),
      hero_title: pickLocale(settings, "hero_title", locale),
      hero_subtitle: pickLocale(settings, "hero_subtitle", locale),
      hero_cta_primary: pickLocale(settings, "hero_cta_primary", locale),
      hero_cta_secondary: pickLocale(settings, "hero_cta_secondary", locale),
      disclaimer: pickLocale(settings, "disclaimer", locale),
      contact_email: settings["contact_email"] ?? "",
      socials: JSON.parse(settings["socials"] ?? "{}"),
    },
    stats,
    openIpos,
    upcoming,
    recentlyClosed,
    recentlyListed,
    performances,
    highlights,
    news,
    podcasts,
    faqs,
  });
}
export const GET = (...args: Parameters<typeof GET_handler>) => withApi(args[0], "GET", () => GET_handler(...args));
