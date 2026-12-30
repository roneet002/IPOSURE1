import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/seo";
import { getUpcomingIpos } from "@/lib/queries";
import { safe } from "@/lib/safe";
import { visibleOn } from "@/lib/surfaces";
import PageHero from "@/components/PageHero";
import UpcomingCards from "@/components/UpcomingCards";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.upcoming.title"), t("pages.upcoming.subtitle"), "/upcoming-ipos");
}

export default async function UpcomingIposPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const iposR = await safe(getUpcomingIpos, []);
  // Admin → IPOs → Edit block 0: /upcoming-ipos se chhupe gaye IPO cards me nahi aate.
  const ipos = visibleOn(iposR.data, "table", "upcomingIpos");

  return (
    <main>
      <PageHero
        eyebrow={t("sections.upcoming.eyebrow")}
        title={t("pages.upcoming.title")}
        subtitle={t("pages.upcoming.subtitle")}
        secKey="sec.page.upcomingIpos"
        locale={locale}
      />
      <section className="bg-white py-10 sm:py-14 border-b border-line">
        <div className="container-site">
          <UpcomingCards ipos={ipos} />
          <div className="mt-8 text-center">
            <Link href="/calendar" className="btn-brand">{t("common.fullCalendar")} →</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
