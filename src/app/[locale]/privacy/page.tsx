import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/queries";
import { safe } from "@/lib/safe";
import PageHero from "@/components/PageHero";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.privacy.title"), t("pages.privacy.subtitle"), "/privacy");
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const settingsR = await safe(getSettings, {} as Record<string, string>);
  const email = settingsR.data["contact_email"] || "hello@moneynaama.com";

  return (
    <main>
      <PageHero
        eyebrow="LEGAL"
        title={t("pages.privacy.title")}
        subtitle={t("pages.privacy.subtitle")}
        secKey="sec.page.privacy"
        locale={locale}
      />
      <section className="bg-white py-10 sm:py-14 border-b border-line">
        <div className="container-site max-w-3xl space-y-6 text-[15px] leading-relaxed text-ink/90">
          <div>
            <p className="font-black text-ink mb-1">What we collect</p>
            <p>
              MoneyNaama is a read-first website. We do not ask you to create an account to browse IPO data.
              The only personal data we collect is what you choose to give us — for example your email
              address when you subscribe to our newsletter, or the PAN you type in the allotment checker
              (which is used only to show a demo result and is never stored).
            </p>
          </div>
          <div>
            <p className="font-black text-ink mb-1">How we use it</p>
            <p>
              We use your email only to send the newsletter you asked for. We never sell or rent your data
              to anyone. Aggregate, non-personal usage stats may be used to improve the website.
            </p>
          </div>
          <div>
            <p className="font-black text-ink mb-1">Cookies and storage</p>
            <p>
              We use minimal cookies needed for the site to work — for example language preference and
              admin login sessions. We do not run advertising trackers on this website.
            </p>
          </div>
          <div>
            <p className="font-black text-ink mb-1">Your rights</p>
            <p>
              You can unsubscribe from the newsletter at any time using the link in every email, and you can
              request deletion of your data by writing to {email}. We respond to such requests within [7]
              working days.
            </p>
          </div>
          <div>
            <p className="font-black text-ink mb-1">Changes</p>
            <p>
              If this policy changes, we will update this page and mention the change date. Last updated:
              [December 2026].
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
