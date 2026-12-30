import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/seo";
import { getOpenIpos, getHomeStats } from "@/lib/queries";
import { safe } from "@/lib/safe";
import { visibleOn } from "@/lib/surfaces";
import PageHero from "@/components/PageHero";
import OpenIposTable from "@/components/OpenIposTable";
import Pager from "@/components/Pager";

const PAGE_SIZE = 10;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.openIpos.title"), t("pages.openIpos.subtitle"), "/open-ipos");
}

export default async function OpenIposPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1) || 1);
  setRequestLocale(locale);
  const t = await getTranslations();

  const [iposR, statsR] = await Promise.all([
    safe(getOpenIpos, []),
    safe(getHomeStats, { openCount: 0, topSubscription: { value: null, ipo: null }, bestListingGain: { value: null, ipo: null }, largestIssue: { value: null, ipo: null } }),
  ]);

  // Admin → IPOs → Edit block 0: /open-ipos se chhupe gaye IPO is table me nahi aate.
  const ipos = visibleOn(iposR.data, "table", "openIpos");
  const stats = statsR.data;

  return (
    <main>
      <PageHero
        eyebrow={t("sections.openIpos.eyebrow")}
        title={t("pages.openIpos.title")}
        subtitle={t("pages.openIpos.subtitle")}
        secKey="sec.page.openIpos"
        locale={locale}
      />
      <section className="bg-soft py-10 sm:py-14 border-b border-line">
        <div className="container-site">
          <div className="grid grid-cols-3 gap-3 max-w-md mb-6">
            <div>
              <p className="font-black text-2xl text-ink">{stats.openCount}</p>
              <p className="text-[11px] font-bold text-muted uppercase tracking-wide">{t("hero.activeIpos")}</p>
            </div>
            <div>
              <p className="font-black text-2xl text-ink">
                {stats.topSubscription.value !== null ? `${stats.topSubscription.value.toFixed(2)}×` : "—"}
              </p>
              <p className="text-[11px] font-bold text-muted uppercase tracking-wide">{t("hero.topSubscription")}</p>
            </div>
            <div>
              <p className="font-black text-2xl text-ink">
                {stats.largestIssue.value !== null ? `₹${Math.round(stats.largestIssue.value)} Cr` : "—"}
              </p>
              <p className="text-[11px] font-bold text-muted uppercase tracking-wide">{t("hero.largestIssue")}</p>
            </div>
          </div>
          <OpenIposTable ipos={ipos.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)} />
          <Pager
            page={page}
            pages={Math.max(1, Math.ceil(ipos.length / PAGE_SIZE))}
            basePath={`/${locale}/open-ipos`}
          />
          <div className="mt-6 text-center">
            <Link href="/upcoming-ipos" className="btn-ghost">{t("common.viewUpcoming")} →</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
