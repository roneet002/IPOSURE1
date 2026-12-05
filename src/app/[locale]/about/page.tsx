import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/seo";
import { getSettings, pickLocale } from "@/lib/queries";
import { safe } from "@/lib/safe";
import PageHero from "@/components/PageHero";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.about.title"), t("pages.about.subtitle"), "/about");
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const settingsR = await safe(getSettings, {} as Record<string, string>);
  const siteName = pickLocale(settingsR.data, "site_name", locale) || "IPO SURE";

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
        <div className="container-site max-w-3xl space-y-5 text-[15px] leading-relaxed text-ink/90">
          <p>
            {siteName} is a free IPO information platform. Our job is simple — put every mainboard IPO on one
            clean page: open issues, upcoming IPOs, grey market premium (GMP), subscription numbers,
            allotment dates and listing performance.
          </p>
          <p>
            We started because IPO data is scattered across exchanges, registrars and broker apps. On{" "}
            {siteName} you can check what is open today, what is coming next week, and how recently listed
            IPOs actually performed after listing.
          </p>
          <p>
            GMP is indicative only and changes through the day. Nothing on {siteName} is investment advice —
            always read the offer document before investing.
          </p>
          <div className="pt-4">
            <Link href="/basics" className="btn-brand">IPO Basics →</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
