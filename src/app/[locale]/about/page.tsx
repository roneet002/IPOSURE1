import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/seo";
import { getSettings, pickLocale } from "@/lib/queries";
import { contentHref } from "@/lib/api";
import { safe } from "@/lib/safe";
import PageHero from "@/components/PageHero";
import PolicyBlocks from "@/components/PolicyBlocks";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.about.title"), t("pages.about.subtitle"), "/about");
}

/**
 * About page — heading/eyebrow/sub + body blocks + CTA sab Admin → Settings
 * ("About page" group) se. Body khaali ho to neeche ka built-in text chalta he.
 */
export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const settingsR = await safe(getSettings, {} as Record<string, string>);
  const settings = settingsR.data;
  const siteName = pickLocale(settings, "site_name", locale) || "MoneyNaama";
  const blocks = pickLocale(settings, "sec.page.about.blocks", locale);
  const ctaLabel = pickLocale(settings, "sec.page.about.cta_label", locale) || "IPO Basics →";
  const ctaHref = contentHref(pickLocale(settings, "sec.page.about.cta_href", locale), "/basics");

  return (
    <main>
      <PageHero
        eyebrow="ABOUT US"
        title={t("pages.about.title")}
        subtitle={t("pages.about.subtitle")}
        secKey="sec.page.about"
        locale={locale}
      />
      <section className="bg-white py-10 sm:py-14 border-b border-line">
        <div className="container-site space-y-5 text-[15px] leading-relaxed text-ink/90">
          <PolicyBlocks
            raw={blocks}
            fallback={[
              {
                heading: "",
                body: `${siteName} is a free IPO information platform. Our job is simple — put every mainboard IPO on one clean page: open issues, upcoming IPOs, subscription numbers, allotment dates and listing performance.`,
              },
              {
                heading: "",
                body: `We started because IPO data is scattered across exchanges, registrars and broker apps. On ${siteName} you can check what is open today, what is coming next week, and how recently listed IPOs actually performed after listing.`,
              },
              {
                heading: "",
                body: `All data shown here is indicative and may change. Nothing on ${siteName} is investment advice — always read the offer document before investing.`,
              },
            ]}
          />
          <div className="pt-4">
            <Link href={ctaHref} className="btn-brand">{ctaLabel}</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
