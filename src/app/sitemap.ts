import type { MetadataRoute } from "next";
import { getAllIpos, getNews, getLearnArticles } from "@/lib/queries";
import { TOOLS, toolHref } from "@/lib/tools";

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
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/tools",
  // 14 calculator pages + /gold-silver-petrol-rates, straight from the tools registry
  ...TOOLS.map((tool) => toolHref(tool)),
];

const LOCALES = ["en", "hi"];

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
          languages: { en: `${base}/en${path}`, hi: `${base}/hi${path}` },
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
          languages: {
            en: `${base}/en/ipo/${ipo.slug}`,
            hi: `${base}/hi/ipo/${ipo.slug}`,
          },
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
