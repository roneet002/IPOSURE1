import { Link } from "@/i18n/navigation";
import { pickLocale } from "@/lib/queries";
import { getCachedSettings } from "@/lib/settings-server";

/**
 * Inner-page hero: cream band + breadcrumb + eyebrow/title/subtitle.
 * `secKey` + `locale` diya ho to title/subtitle/eyebrow DB settings
 * (`sec.page.*` keys) se override hote hain — admin → Settings → Page Sections.
 */
export default async function PageHero({
  eyebrow,
  title,
  subtitle,
  secKey,
  locale,
  parent,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  secKey?: string;
  locale?: string;
  /** Optional middle crumb so detail pages show Home / Section / Title. */
  parent?: { href: string; label: string };
}) {
  let finalEyebrow = eyebrow;
  let finalTitle = title;
  let finalSubtitle = subtitle;
  // Breadcrumb ka pehla crumb: misc.pageHeroHome → settings ka site_name → "MoneyNaama".
  let homeCrumb = "MoneyNaama";
  const s = await getCachedSettings();
  if (secKey && locale) {
    finalEyebrow = pickLocale(s, `${secKey}.eyebrow`, locale) || eyebrow;
    finalTitle = pickLocale(s, `${secKey}.title`, locale) || title;
    finalSubtitle = pickLocale(s, `${secKey}.sub`, locale) || subtitle;
  }
  homeCrumb = pickLocale(s, "misc.pageHeroHome", locale ?? "") || pickLocale(s, "site_name", locale ?? "") || homeCrumb;
  return (
    <section className="bg-cream border-b border-cline">
      <div className="container-site py-8 sm:py-10">
        <nav className="text-[11px] font-bold text-goldink mb-3" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-brand">{homeCrumb}</Link>
          {parent && (
            <>
              <span className="mx-1.5">/</span>
              <Link href={parent.href} className="hover:text-brand">{parent.label}</Link>
            </>
          )}
          <span className="mx-1.5">/</span>
          <span className="text-ink">{finalTitle}</span>
        </nav>
        {finalEyebrow && <p className="eyebrow text-brand">{finalEyebrow}</p>}
        <h1 className="font-black tracking-tight text-[clamp(1.8rem,4vw,2.8rem)] leading-[1.18] text-[#111] mt-1 break-words">
          {finalTitle}
        </h1>
        {finalSubtitle && <p className="text-sm sm:text-base text-muted mt-2.5 leading-relaxed break-words">{finalSubtitle}</p>}
      </div>
    </section>
  );
}
