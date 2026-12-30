import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/seo";
import { getAllIpos, ipoFacets, ipoYear, sectorSlug } from "@/lib/queries";
import { safe } from "@/lib/safe";
import { visibleOn } from "@/lib/surfaces";
import PageHero from "@/components/PageHero";
import IpoTable from "@/components/IpoTable";

/**
 * IPO Directory — footer ke "IPO by Year" / "IPO by Sector" columns ka landing page.
 * `?year=2026` ya `?sector=<slug>` se filter hota hai; facets DB se derive hote hain
 * isliye footer ke saare links hamesha valid rehte hain.
 */
export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ year?: string; sector?: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const sp = await searchParams;
  const t = await getTranslations({ locale });
  const suffix = sp.year ? ` ${sp.year}` : sp.sector ? ` ${sp.sector}` : "";
  return buildMetadata(
    locale,
    `${t("pages.directory.title")}${suffix}`,
    t("pages.directory.subtitle"),
    "/ipo-directory",
  );
}

export default async function IpoDirectoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ year?: string; sector?: string }>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations();

  const yearParam = Number(sp.year ?? "") || null;
  const sectorParam = (sp.sector ?? "").trim().toLowerCase() || null;

  const iposR = await safe(getAllIpos, []);
  // Admin → IPOs → Edit block 0: directory ki table + year/sector chips dono visible IPO se bante he.
  const all = visibleOn(iposR.data, "table", "directory");
  const facets = ipoFacets(all);

  const rows = all.filter((ipo) => {
    if (yearParam !== null && ipoYear(ipo) !== yearParam) return false;
    if (sectorParam !== null && (!ipo.industry || sectorSlug(ipo.industry) !== sectorParam)) return false;
    return true;
  });

  const activeLabel =
    yearParam !== null
      ? String(yearParam)
      : sectorParam !== null
        ? (facets.sectors.find((s) => s.slug === sectorParam)?.label ?? sectorParam)
        : null;

  return (
    <main>
      <PageHero
        eyebrow={t("pages.directory.eyebrow")}
        title={t("pages.directory.title")}
        subtitle={t("pages.directory.subtitle")}
        secKey="sec.page.directory"
        locale={locale}
      />
      <section className="bg-soft py-10 sm:py-14 border-b border-line">
        <div className="container-site">
          <div className="space-y-4">
            <FilterRow
              label={t("pages.directory.byYear")}
              items={facets.years.slice(0, 8).map((year) => ({ href: `/ipo-directory?year=${year}`, label: String(year) }))}
              activeHref={yearParam !== null ? `/ipo-directory?year=${yearParam}` : null}
              allHref="/ipo-directory"
              allLabel={t("pages.directory.all")}
            />
            <FilterRow
              label={t("pages.directory.bySector")}
              items={facets.sectors.slice(0, 12).map((sector) => ({
                href: `/ipo-directory?sector=${sector.slug}`,
                label: sector.label,
              }))}
              activeHref={sectorParam !== null ? `/ipo-directory?sector=${sectorParam}` : null}
              allHref="/ipo-directory"
              allLabel={t("pages.directory.all")}
            />
          </div>

          <p className="mt-6 text-xs font-bold text-muted">
            {activeLabel ? t("pages.directory.countFiltered", { label: activeLabel, count: rows.length }) : t("pages.directory.count", { count: rows.length })}
          </p>

          {rows.length > 0 ? (
            <div className="mt-3">
              <IpoTable rows={rows} />
            </div>
          ) : (
            <div className="card-y mt-3 p-6 text-sm text-muted">{t("pages.directory.empty")}</div>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-3 text-center">
            <Link href="/open-ipos" className="btn-ghost">{t("pages.directory.openCta")} →</Link>
            <Link href="/upcoming-ipos" className="btn-ghost">{t("pages.directory.upcomingCta")} →</Link>
          </div>
        </div>
      </section>
    </main>
  );
}

/** Facet chip row: label + "All" + year/sector chips; active chip red filled. */
function FilterRow({
  label,
  items,
  activeHref,
  allHref,
  allLabel,
}: {
  label: string;
  items: { href: string; label: string }[];
  activeHref: string | null;
  allHref: string;
  allLabel: string;
}) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-wrap items-start gap-x-3 gap-y-2">
      <span className="pt-1.5 text-[11px] font-extrabold uppercase tracking-wide text-muted">{label}</span>
      <div className="flex flex-wrap gap-2">
        <Link
          href={allHref}
          className={activeHref === null ? chipActive : chipIdle}
        >
          {allLabel}
        </Link>
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={activeHref === item.href ? chipActive : chipIdle}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </div>
  );
}

const chipIdle =
  "rounded-full border border-line bg-white px-3 py-1 text-xs font-bold text-ink transition hover:border-brand hover:text-brand";
const chipActive =
  "rounded-full border border-brand bg-brand px-3 py-1 text-xs font-bold text-white";
