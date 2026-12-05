import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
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
    article?.title ?? "GMP Guide",
    "GMP guide — grey market premium explained in simple words.",
    `/gmp-guide/${slug}`,
    article ? { openGraph: { type: "article" } } : undefined
  );
}

export default async function GmpGuideArticlePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const articleR = await safe(() => getLearnBySlug(slug), null);
  const article = articleR.data;
  if (!article || article.type !== "gmp-guide") notFound();

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    inLanguage: locale === "hi" ? "hi" : "en-IN",
    publisher: { "@type": "Organization", name: "IPO SURE" },
  };

  return (
    <main>
      <PageHero eyebrow="LEARN • GMP" title={article.title} subtitle={t("pages.gmpGuide.subtitle")} />
      <LearnArticleView article={article} backHref="/gmp-guide" backLabel={t("pages.gmpGuide.title")} />
      <JsonLd data={articleJsonLd} />
    </main>
  );
}
