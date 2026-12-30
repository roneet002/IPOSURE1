import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/seo";
import { getRecentlyListed } from "@/lib/queries";
import { safe } from "@/lib/safe";
import { visibleOn } from "@/lib/surfaces";
import PageHero from "@/components/PageHero";
import RecentlyListedTable from "@/components/RecentlyListedTable";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.recentlyListed.title"), t("pages.recentlyListed.subtitle"), "/recently-listed");
}

export default async function RecentlyListedPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const iposR = await safe(() => getRecentlyListed(50), []);
  // Admin → IPOs → Edit block 0: /recently-listed se chhupe gaye IPO is table me nahi aate.
  const ipos = visibleOn(iposR.data, "table", "recentlyListed");

  return (
    <main>
      <PageHero
        eyebrow={t("sections.recentlyListed.eyebrow")}
        title={t("pages.recentlyListed.title")}
        subtitle={t("pages.recentlyListed.subtitle")}
        secKey="sec.page.recentlyListed"
        locale={locale}
      />
      <section className="bg-soft py-10 sm:py-14 border-b border-line">
        <div className="container-site">
          <RecentlyListedTable ipos={ipos} />
          <div className="mt-8 text-center">
            <Link href="/performance" className="btn-ghost">{t("sections.performance.title")} →</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
