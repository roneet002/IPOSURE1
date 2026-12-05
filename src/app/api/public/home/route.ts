import { ok } from "@/lib/api-helpers";
import {
  getHomeStats, getTopGmp, getOpenIpos, getUpcomingIpos, getRecentlyClosed,
  getRecentlyListed, getPerformances, getPerformanceHighlights, getGmpTable,
  getNews, getPodcasts, getFaqs, getSettings, pickLocale,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

// Aggregated payload for the home page (also usable by the future mobile app).
export async function GET(req: Request) {
  const locale = new URL(req.url).searchParams.get("locale") || "en";
  const settings = await getSettings();
  const [
    stats, topGmp, openIpos, upcoming, recentlyClosed, recentlyListed,
    performances, highlights, gmpTable, news, podcasts, faqs,
  ] = await Promise.all([
    getHomeStats(), getTopGmp(), getOpenIpos(), getUpcomingIpos(), getRecentlyClosed(3),
    getRecentlyListed(5), getPerformances(), getPerformanceHighlights(), getGmpTable(),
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
      gmp_updated_label: pickLocale(settings, "gmp_updated_label", locale),
      disclaimer: pickLocale(settings, "disclaimer", locale),
      contact_email: settings["contact_email"] ?? "",
      socials: JSON.parse(settings["socials"] ?? "{}"),
    },
    stats,
    topGmp,
    openIpos,
    upcoming,
    recentlyClosed,
    recentlyListed,
    performances,
    highlights,
    gmpTable,
    news,
    podcasts,
    faqs,
  });
}
