import type { MetadataRoute } from "next";
import { getAllIpos, getNews, getLearnArticles } from "@/lib/queries";
import { TOOLS, toolHref } from "@/lib/tools";
import { APP_LOCALES } from "@/lib/locales";

const STATIC_PATHS = [
  "",
  "/open-ipos",
  "/upcoming-ipos",
  "/recently-listed",
  "/allotment",
  "/calendar",
  "/performance",
  "/news",
  "/podcast",
  "/faq",
  "/glossary",
  "/basics",
  "/apply-guide",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/tools",
  // 12 calculator pages, straight from the tools registry
  ...TOOLS.map((tool) => toolHref(tool)),
];

const LOCALES = APP_LOCALES;

// Regenerate hourly so new IPOs/news appear without a redeploy.
export const revalidate = 3600;

/** Alternate hreflang links for one path (all route locales). */
const langsFor = (base: string, path: string): Record<string, string> => {
  const out: Record<string, string> = {};
  for (const l of APP_LOCALES) out[l] = `${base}/${l}${path}`;
  return out;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";

  // dynamic routes — DB down par bhi sitemap nahi tootni chahiye
  let ipos: { slug: string }[] = [];
  let news: { slug: string }[] = [];
  let articles: { slug: string; type: string }[] = [];
  try {
    [ipos, news, articles] = await Promise.all([
      getAllIpos(),
      getNews(1000),
      getLearnArticles(),
    ]);
  } catch {
    /* DB down — static pages only */
  }

  const entries: MetadataRoute.Sitemap = [];
  for (const locale of LOCALES) {
    for (const path of STATIC_PATHS) {
      entries.push({
        url: `${base}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: path === "" || path === "/open-ipos" ? "daily" : "weekly",
        priority: path === "" ? 1 : 0.8,
        alternates: {
          languages: langsFor(base, path),
        },
      });
    }
    for (const ipo of ipos) {
      entries.push({
        url: `${base}/${locale}/ipo/${ipo.slug}`,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 0.7,
        alternates: {
          languages: langsFor(base, `/ipo/${ipo.slug}`),
        },
      });
    }
    for (const n of news) {
      entries.push({
        url: `${base}/${locale}/news/${n.slug}`,
        lastModified: new Date(),
        changeFrequency: "weekly",
        priority: 0.6,
      });
    }
    for (const a of articles) {
      entries.push({
        url: `${base}/${locale}/basics/${a.slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  }

  return entries;
}
