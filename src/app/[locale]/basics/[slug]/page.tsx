import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { jsonLdLanguage } from "@/lib/locales";
import { getLearnBySlug } from "@/lib/queries";
import { safe } from "@/lib/safe";
import PageHero from "@/components/PageHero";
import LearnArticleView from "@/components/LearnArticleView";
import JsonLd from "@/components/JsonLd";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const articleR = await safe(() => getLearnBySlug(slug), null);
  const article = articleR.data;
  return buildMetadata(
    locale,
    article?.title ?? "IPO Basics",
    "IPO basics — step by step guides for first-time investors.",
    `/basics/${slug}`,
    article ? { openGraph: { type: "article" } } : undefined
  );
}

export default async function BasicsArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const articleR = await safe(() => getLearnBySlug(slug), null);
  const article = articleR.data;
  if (!article || article.type !== "basics") notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    inLanguage: jsonLdLanguage(locale),
    publisher: { "@type": "Organization", name: "MoneyNaama" },
  };

  return (
    <main>
      <PageHero eyebrow="LEARN • BASICS" title={article.title} subtitle={t("pages.basics.subtitle")} parent={{ href: "/basics", label: "IPO Basics" }} />
      <LearnArticleView article={article} backHref="/basics" backLabel={t("pages.basics.title")} />
      <JsonLd data={articleJsonLd} />
    </main>
  );
}
