import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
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
  return buildMetadata(locale, t("pages.contact.title"), t("pages.contact.subtitle"), "/contact");
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const settingsR = await safe(getSettings, {} as Record<string, string>);
  const settings = settingsR.data;
  const email = settings["contact_email"] || "hello@moneynaama.com";
  let socials: Record<string, string> = {};
  try {
    socials = JSON.parse(settings["socials"] ?? "{}");
  } catch {
    socials = {};
  }

  return (
    <main>
      <PageHero
        eyebrow="CONTACT"
        title={t("pages.contact.title")}
        subtitle={t("pages.contact.subtitle")}
        secKey="sec.page.contact"
        locale={locale}
      />
      <section className="bg-soft py-10 sm:py-14 border-b border-line">
        <div className="container-site max-w-3xl">
          <div className="card p-6">
            <p className="font-black text-lg text-ink">Email us</p>
            <p className="text-sm text-muted mt-1">
              Sawaal, feedback ya correction — seedha email karein. Hum usually reply karte hain.
            </p>
            <a
              href={`mailto:${email}`}
              className="inline-block btn-brand mt-4"
            >
              {email}
            </a>
          </div>
          <div className="card p-6 mt-4">
            <p className="font-black text-lg text-ink">Follow us</p>
            <div className="flex flex-wrap gap-3 mt-3">
              {Object.entries(socials).map(([name, url]) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost !text-xs capitalize"
                >
                  {name}
                </a>
              ))}
              {Object.keys(socials).length === 0 && (
                <p className="text-sm text-muted">{t("common.noData")}</p>
              )}
            </div>
          </div>
          <div className="mt-8">
            <Link href="/faq" className="btn-ghost">FAQ dekhein →</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
