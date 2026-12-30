import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { getPerformances, getPerformanceHighlights } from "@/lib/queries";
import { safe } from "@/lib/safe";
import { isHidden, visibleOn } from "@/lib/surfaces";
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

  // Admin → IPOs → Edit block 0: /performance se chhupa IPO table aur best/weakest/stable cards, dono se nikal jata he.
  const perfIpos = visibleOn(performancesR.data, "table", "performance");
  const keepHl = (x: (typeof highlightsR.data)["best"]) =>
    x && !isHidden(x.detail, "table", "performance") ? x : null;
  const hlData = highlightsR.data;
  const highlights = { best: keepHl(hlData.best), weakest: keepHl(hlData.weakest), mostStable: keepHl(hlData.mostStable) };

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
          <PerformanceSection ipos={perfIpos} highlights={highlights} />
        </div>
      </section>
    </main>
  );
}
