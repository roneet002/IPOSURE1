import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/seo";
import { getNewsBySlug, getNews } from "@/lib/queries";
import { safe } from "@/lib/safe";
import { fmtDate } from "@/lib/format";
import PageHero from "@/components/PageHero";
import NewsCards from "@/components/NewsCards";
import JsonLd from "@/components/JsonLd";

const CATEGORY_LABELS: Record<string, string> = {
  ipo: "IPO NEWS",
  finance: "FINANCE NEWS",
  market: "MARKET NEWS",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const item = await safe(() => getNewsBySlug(slug), null);
  const news = item.data;
  return buildMetadata(
    locale,
    news?.title ?? "IPO News",
    news?.excerpt ?? "Latest IPO market news and updates.",
    `/news/${slug}`,
    news?.published_at
      ? { openGraph: { type: "article", publishedTime: news.published_at } }
      : undefined
  );
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const [newsR, othersR] = await Promise.all([
    safe(() => getNewsBySlug(slug), null),
    safe(() => getNews(4), []),
  ]);

  const news = newsR.data;
  if (!news) notFound();

  const paragraphs = (news.content ?? "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const others = othersR.data.filter((n) => n.slug !== slug).slice(0, 3);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: news.title,
    description: news.excerpt ?? "",
    datePublished: news.published_at,
    inLanguage: locale === "hi" ? "hi" : "en-IN",
    publisher: { "@type": "Organization", name: "IPO SURE" },
  };

  return (
    <main>
      <PageHero
        eyebrow={CATEGORY_LABELS[news.category] ?? "NEWS"}
        title={news.title}
        subtitle={news.excerpt ?? undefined}
      />
      <article className="bg-white py-10 sm:py-14 border-b border-line">
        <div className="container-site max-w-3xl">
          <p className="text-[11px] font-bold text-muted mb-6">
            {t("news.publishedOn")} {fmtDate(news.published_at, locale)} • IPO SURE
          </p>
          <div className="space-y-4">
            {paragraphs.map((p, i) => (
              <p key={i} className="text-[15px] leading-relaxed text-ink/90">
                {p}
              </p>
            ))}
          </div>
          <div className="mt-8">
            <Link href="/news" className="btn-ghost">← {t("news.backToNews")}</Link>
          </div>
        </div>
      </article>
      {others.length > 0 && (
        <section className="bg-soft py-10 sm:py-14 border-b border-line">
          <div className="container-site">
            <p className="font-black text-lg text-ink mb-4">{t("news.allStories")}</p>
            <NewsCards items={others} />
          </div>
        </section>
      )}
      <JsonLd data={articleJsonLd} />
    </main>
  );
}
