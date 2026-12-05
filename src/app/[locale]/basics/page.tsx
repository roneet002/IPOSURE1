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
  return buildMetadata(locale, t("pages.basics.title"), t("pages.basics.subtitle"), "/basics");
}

export default async function BasicsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const articlesR = await safe(() => getLearnArticles("basics"), []);
  const articles = articlesR.data;

  return (
    <main>
      <PageHero
        eyebrow="LEARN • BASICS"
        title={t("pages.basics.title")}
        subtitle={t("pages.basics.subtitle")}
        secKey="sec.page.basics"
        locale={locale}
      />
      <section className="bg-soft py-10 sm:py-14 border-b border-line">
        <div className="container-site">
          {articles.length === 0 ? (
            <p className="text-muted font-semibold text-sm">{t("common.noData")}</p>
          ) : (
            <LearnList articles={articles} basePath="/basics" readLabel={t("pages.basics.readArticle")} />
          )}
        </div>
      </section>
    </main>
  );
}
