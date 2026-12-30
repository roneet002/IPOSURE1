import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/seo";
import { getRecentlyClosed } from "@/lib/queries";
import { safe } from "@/lib/safe";
import { visibleOn } from "@/lib/surfaces";
import PageHero from "@/components/PageHero";
import AllotmentChecker from "@/components/AllotmentChecker";
import IpoLogo from "@/components/IpoLogo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.allotment.title"), t("pages.allotment.subtitle"), "/allotment");
}

export default async function AllotmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ ipo?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const { ipo: initialIpoSlug } = await searchParams;

  const recentlyClosedR = await safe(getRecentlyClosed, []);
  // Admin → IPOs → Edit block 0: /allotment checker + recently-closed cards dono se filter.
  const recentlyClosed = visibleOn(recentlyClosedR.data, "table", "allotment");

  return (
    <main>
      <PageHero
        eyebrow={t("sections.allotment.eyebrow")}
        title={t("pages.allotment.title")}
        subtitle={t("pages.allotment.subtitle")}
        secKey="sec.page.allotment"
        locale={locale}
      />
      <section className="bg-soft py-10 sm:py-14 border-b border-line">
        <div className="container-site">
          <AllotmentChecker ipos={recentlyClosed} initialSlug={initialIpoSlug} />
          {recentlyClosed.length > 0 && (
            <div className="mt-10">
              <p className="font-bold text-sm text-ink mb-3">{t("allotment.recentlyClosed")}</p>
              <div className="grid sm:grid-cols-3 gap-3">
                {recentlyClosed.map((ipo) => (
                  <div key={ipo.id} className="card p-4">
                    <div className="flex items-center gap-2.5">
                      <IpoLogo ipo={ipo} size={32} />
                      <p className="font-bold text-sm text-ink">{ipo.name}</p>
                    </div>
                    <p className="text-[11px] text-muted font-semibold mt-2">
                      {t("allotment.allotmentLabel")} {ipo.allotment_date ?? "—"}
                      {" • "}
                      {t("allotment.listingLabel")} {ipo.listing_date ?? "—"}
                    </p>
                    {ipo.registrar_url ? (
                      <a
                        href={ipo.registrar_url}
                        target="_blank"
                        rel="noopener noreferrer nofollow"
                        className="btn-cta !text-xs !px-3.5 !py-1.5 mt-3 inline-block"
                      >
                        {t("allotment.checkRegistrar")} ↗
                      </a>
                    ) : (
                      <Link href={`/allotment?ipo=${ipo.slug}`} className="btn-cta !text-xs !px-3.5 !py-1.5 mt-3">
                        {t("allotment.checkStatus")}
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
