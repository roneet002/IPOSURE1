import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { getGmpTable, getSettings, pickLocale } from "@/lib/queries";
import { safe } from "@/lib/safe";
import PageHero from "@/components/PageHero";
import GmpTable from "@/components/GmpTable";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.gmp.title"), t("pages.gmp.subtitle"), "/gmp");
}

export default async function GmpPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const [iposR, settingsR] = await Promise.all([
    safe(getGmpTable, []),
    safe(getSettings, {} as Record<string, string>),
  ]);

  const ipos = iposR.data;
  const updatedLabel = pickLocale(settingsR.data, "gmp_updated_label", locale) || undefined;

  return (
    <main>
      <PageHero
        eyebrow={t("sections.gmp.eyebrow")}
        title={t("pages.gmp.title")}
        subtitle={t("pages.gmp.subtitle")}
        secKey="sec.page.gmp"
        locale={locale}
      />
      <section className="bg-soft py-10 sm:py-14 border-b border-line">
        <div className="container-site">
          <GmpTable ipos={ipos} updatedLabel={updatedLabel} />
        </div>
      </section>
    </main>
  );
}
