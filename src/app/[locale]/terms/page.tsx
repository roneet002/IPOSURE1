import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import PageHero from "@/components/PageHero";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.terms.title"), t("pages.terms.subtitle"), "/terms");
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <main>
      <PageHero
        eyebrow="LEGAL"
        title={t("pages.terms.title")}
        subtitle={t("pages.terms.subtitle")}
        secKey="sec.page.terms"
        locale={locale}
      />
      <section className="bg-white py-10 sm:py-14 border-b border-line">
        <div className="container-site max-w-3xl space-y-6 text-[15px] leading-relaxed text-ink/90">
          <div>
            <p className="font-black text-ink mb-1">Information only — not advice</p>
            <p>
              Everything on IPO SURE — price bands, GMP, subscription numbers, calendar dates and listing
              performance — is provided for information only. It is not an offer, recommendation or
              investment advice. Please read the company&apos;s offer document before applying to any IPO.
            </p>
          </div>
          <div>
            <p className="font-black text-ink mb-1">Accuracy</p>
            <p>
              We work hard to keep data accurate, but markets and numbers change fast. IPO SURE does not
              guarantee that every figure is correct or current. Always verify with the exchange, registrar
              or broker before acting.
            </p>
          </div>
          <div>
            <p className="font-black text-ink mb-1">GMP disclaimer</p>
            <p>
              Grey market premium is indicative, unofficial and changes through the day. GMP shown here
              should never be the only reason to invest.
            </p>
          </div>
          <div>
            <p className="font-black text-ink mb-1">Acceptable use</p>
            <p>
              You may browse, share links and refer to our data with credit. You may not scrape, republish
              or resell our content at scale without written permission.
            </p>
          </div>
          <div>
            <p className="font-black text-ink mb-1">Liability</p>
            <p>
              To the maximum extent permitted by law, IPO SURE is not liable for any loss arising from use
              of this website or reliance on its content. Investment decisions are yours.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
