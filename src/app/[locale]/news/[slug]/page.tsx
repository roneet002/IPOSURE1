import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/seo";
import { jsonLdLanguage } from "@/lib/locales";
import { getNewsBySlug, getNews } from "@/lib/queries";
import { safe } from "@/lib/safe";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { newsCats, readMinutes, extractTopics } from "@/lib/news";
import { getSiteContent } from "@/lib/api";
import NewsThumb from "@/components/NewsThumb";
import ShareRow from "@/components/ShareRow";
import { NewsCardCompact } from "@/components/NewsCards";
import RichContent from "@/components/RichContent";
import JsonLd from "@/components/JsonLd";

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

/**
 * News detail — reference layout: breadcrumb + category/featured tags + H1 +
 * meta (date • team • read-time) + share row, phir hero image, highlight
 * summary box, rich content, published stamp + topics line, aur same-category
 * "More in …" related cards.
 */
export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const [newsR, allR] = await Promise.all([
    safe(() => getNewsBySlug(slug), null),
    safe(() => getNews(100), []),
  ]);

  const news = newsR.data;
  if (!news) notFound();

  // Category pill label — Admin → Settings ("News labels") se override hota he.
  const cat = newsCats(await getSiteContent(locale))[news.category];
  const others = allR.data.filter((n) => n.slug !== slug);
  const related = [
    ...others.filter((n) => n.category === news.category),
    ...others.filter((n) => n.category !== news.category),
  ].slice(0, 4);
  const topics = extractTopics(news.content, 6);
  const mins = readMinutes(news.content, news.excerpt);

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: news.title,
    description: news.excerpt ?? "",
    datePublished: news.published_at,
    inLanguage: jsonLdLanguage(locale),
    author: { "@type": "Organization", name: "MoneyNaama" },
    publisher: { "@type": "Organization", name: "MoneyNaama" },
    ...(news.image_url ? { image: [news.image_url] } : {}),
  };

  const shareProps = {
    title: news.title,
    label: t("news.share"),
    copyLabel: t("news.copyLink"),
    copiedLabel: t("news.copied"),
  };

  return (
    <main>
      <section className="bg-cream border-b border-cline">
        <div className="container-site py-8 sm:py-10">
          <nav className="text-[11px] font-bold text-goldink mb-4" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand">MoneyNaama</Link>
            <span className="mx-1.5">/</span>
            <Link href="/news" className="hover:text-brand">News</Link>
            <span className="mx-1.5">/</span>
            <span className="text-ink">{news.title}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-[10px] font-extrabold tracking-wide ${cat.cls}`}>
              {cat.label}
            </span>
            <span className="rounded-full bg-cta px-3 py-1 text-[10px] font-extrabold tracking-wide text-[#3d2f00]">
              {t("news.featured")}
            </span>
          </div>
          <h1 className="mt-3 font-black tracking-tight text-[clamp(1.6rem,3.6vw,2.6rem)] leading-[1.18] text-[#111] break-words">
            {news.title}
          </h1>
          <p className="mt-3 text-[12px] font-semibold text-muted break-words">
            {fmtDate(news.published_at, locale)} • {t("news.team")} • {t("one.readMin", { n: mins })}
          </p>
          <div className="mt-4">
            <ShareRow {...shareProps} />
          </div>
        </div>
      </section>

      <article className="bg-white py-10 sm:py-14 border-b border-line">
        <div className="container-site">
          <NewsThumb item={news} className="aspect-[21/9] w-full rounded-xl border border-line" />
          {news.excerpt && (
            <div className="mt-6 rounded-r-lg border-l-4 border-brand bg-cream px-5 py-4 text-[14px] leading-relaxed text-ink/85 break-words">
              {news.excerpt}
            </div>
          )}
          <RichContent html={news.content} className="mt-8 text-[15px] leading-relaxed text-ink/90" fallback={null} />

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
            <p className="text-[11px] font-bold text-muted break-words">
              {t("news.publishedAt")} {fmtDateTime(news.published_at, locale)} IST
            </p>
            <ShareRow {...shareProps} />
          </div>
          <p className="mt-3 text-[11px] font-semibold text-muted break-words">
            {t("news.topics")} {topics.length > 0 ? topics.join(", ") : "—"}
          </p>
          <div className="mt-6">
            <Link href="/news" className="btn-ghost">← {t("news.backToNews")}</Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-soft py-10 sm:py-14 border-b border-line">
          <div className="container-site">
            <h2 className="mb-4 font-bold text-lg text-ink break-words">
              {t("news.moreIn", { cat: cat.short })}
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {related.map((n) => (
                <NewsCardCompact key={n.id} n={n} />
              ))}
            </div>
          </div>
        </section>
      )}
      <JsonLd data={articleJsonLd} />
    </main>
  );
}
