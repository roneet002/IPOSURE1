import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { getNews } from "@/lib/queries";
import { getSiteContent } from "@/lib/api";
import { newsCats } from "@/lib/news";
import { safe } from "@/lib/safe";
import PageHero from "@/components/PageHero";
import NewsListing from "@/components/NewsListing";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.news.title"), t("pages.news.subtitle"), "/news");
}

export default async function NewsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const [newsR, content] = await Promise.all([safe(() => getNews(100), []), getSiteContent(locale)]);
  const news = newsR.data;

  return (
    <main>
      <PageHero
        eyebrow={t("sections.news.eyebrow")}
        title={t("pages.news.title")}
        subtitle={t("pages.news.subtitle")}
        secKey="sec.page.news"
        locale={locale}
      />
      <section className="bg-soft py-10 sm:py-14 border-b border-line">
        <div className="container-site">
          {news.length === 0 ? (
            <p className="text-muted font-semibold text-sm">{t("common.noData")}</p>
          ) : (
            <NewsListing items={news} cats={newsCats(content)} />
          )}
        </div>
      </section>
    </main>
  );
}
