import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { getSettings, pickLocale } from "@/lib/queries";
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
  return buildMetadata(locale, t("pages.terms.title"), t("pages.terms.subtitle"), "/terms");
}

/** Terms page — body blocks Admin → Settings → "Terms page" se; khaali = built-in text. */
export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const settingsR = await safe(getSettings, {} as Record<string, string>);
  const blocks = pickLocale(settingsR.data, "sec.page.terms.blocks", locale);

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
        <div className="container-site space-y-6 text-[15px] leading-relaxed text-ink/90">
          <PolicyBlocks
            raw={blocks}
            fallback={[
              {
                heading: "Information only — not advice",
                body: "Everything on MoneyNaama — price bands, subscription numbers, calendar dates and listing performance — is provided for information only. It is not an offer, recommendation or investment advice. Please read the company's offer document before applying to any IPO.",
              },
              {
                heading: "Accuracy",
                body: "We work hard to keep data accurate, but markets and numbers change fast. MoneyNaama does not guarantee that every figure is correct or current. Always verify with the exchange, registrar or broker before acting.",
              },
              {
                heading: "Acceptable use",
                body: "You may browse, share links and refer to our data with credit. You may not scrape, republish or resell our content at scale without written permission.",
              },
              {
                heading: "Liability",
                body: "To the maximum extent permitted by law, MoneyNaama is not liable for any loss arising from use of this website or reliance on its content. Investment decisions are yours.",
              },
            ]}
          />
        </div>
      </section>
    </main>
  );
}
