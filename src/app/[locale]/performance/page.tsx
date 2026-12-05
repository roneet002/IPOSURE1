import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { getPerformances, getPerformanceHighlights } from "@/lib/queries";
import { safe } from "@/lib/safe";
import PageHero from "@/components/PageHero";
import PerformanceSection from "@/components/PerformanceSection";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.performance.title"), t("pages.performance.subtitle"), "/performance");
}

export default async function PerformancePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const [performancesR, highlightsR] = await Promise.all([
    safe(getPerformances, []),
    safe(getPerformanceHighlights, { best: null, weakest: null, mostStable: null }),
  ]);

  return (
    <main>
      <PageHero
        eyebrow={t("sections.performance.eyebrow")}
        title={t("pages.performance.title")}
        subtitle={t("pages.performance.subtitle")}
        secKey="sec.page.performance"
        locale={locale}
      />
      <section className="bg-white py-10 sm:py-14 border-b border-line">
        <div className="container-site">
          <PerformanceSection ipos={performancesR.data} highlights={highlightsR.data} />
        </div>
      </section>
    </main>
  );
}
