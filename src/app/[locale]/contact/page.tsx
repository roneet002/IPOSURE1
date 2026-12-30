import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildMetadata } from "@/lib/seo";
import { getSettings, pickLocale } from "@/lib/queries";
import { contentBlocks, contentHref } from "@/lib/api";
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

/**
 * Contact page. Email + socials Admin → Settings (`contact_email`, `socials`),
 * card labels messages JSON se (Admin → Settings → `msg.pages.contact.*` se override),
 * extra notes `sec.page.contact.blocks` se (ek line = "Heading | Body").
 */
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
  const notes = contentBlocks(pickLocale(settings, "sec.page.contact.blocks", locale));
  const faqHref = contentHref(pickLocale(settings, "sec.page.contact.cta_href", locale), "/faq");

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
        <div className="container-site">
          <div className="card p-6">
            <p className="font-bold text-lg text-ink break-words">{t("pages.contact.emailTitle")}</p>
            <p className="text-sm text-muted mt-1 break-words">{t("pages.contact.emailNote")}</p>
            <a
              href={`mailto:${email}`}
              className="inline-block btn-brand mt-4 break-all"
            >
              {email}
            </a>
          </div>
          <div className="card p-6 mt-4">
            <p className="font-bold text-lg text-ink break-words">{t("pages.contact.followTitle")}</p>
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
          {notes.length > 0 && (
            <div className="card p-6 mt-4 space-y-4">
              {notes.map((b, i) => (
                <div key={`${b.heading}-${i}`}>
                  {b.heading && <p className="font-bold text-ink mb-1 break-words">{b.heading}</p>}
                  {b.body && <p className="text-sm text-muted break-words">{b.body}</p>}
                </div>
              ))}
            </div>
          )}
          <div className="mt-8">
            <Link href={faqHref} className="btn-ghost">{t("pages.contact.faqLink")}</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
