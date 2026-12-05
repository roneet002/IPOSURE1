import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { getLearnArticles } from "@/lib/queries";
import { safe } from "@/lib/safe";
import PageHero from "@/components/PageHero";
import LearnList from "@/components/LearnList";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.gmpGuide.title"), t("pages.gmpGuide.subtitle"), "/gmp-guide");
}

export default async function GmpGuidePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const articlesR = await safe(() => getLearnArticles("gmp-guide"), []);
  const articles = articlesR.data;

  return (
    <main>
      <PageHero
        eyebrow="LEARN • GMP"
        title={t("pages.gmpGuide.title")}
        subtitle={t("pages.gmpGuide.subtitle")}
        secKey="sec.page.gmpGuide"
        locale={locale}
      />
      <section className="bg-soft py-10 sm:py-14 border-b border-line">
        <div className="container-site">
          {articles.length === 0 ? (
            <p className="text-muted font-semibold text-sm">{t("common.noData")}</p>
          ) : (
            <LearnList articles={articles} basePath="/gmp-guide" readLabel={t("pages.basics.readArticle")} />
          )}
        </div>
      </section>
    </main>
  );
}
