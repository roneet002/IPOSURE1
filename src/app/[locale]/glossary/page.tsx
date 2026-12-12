import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { getGlossary } from "@/lib/queries";
import { safe } from "@/lib/safe";
import PageHero from "@/components/PageHero";
import RichContent from "@/components/RichContent";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.glossary.title"), t("pages.glossary.subtitle"), "/glossary");
}

export default async function GlossaryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ q?: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const { q } = await searchParams;
  const queryStr = q?.trim() ?? "";

  const termsR = await safe(() => getGlossary(queryStr || undefined), []);
  const terms = termsR.data;

  return (
    <main>
      <PageHero
        eyebrow="IPO • TERMS"
        title={t("pages.glossary.title")}
        subtitle={t("pages.glossary.subtitle")}
        secKey="sec.page.glossary"
        locale={locale}
      />
      <section className="bg-soft py-10 sm:py-14 border-b border-line">
        <div className="container-site max-w-3xl">
          <form method="GET" action={`/${locale}/glossary`} className="mb-6">
            <div className="flex gap-2">
              <input
                type="search"
                name="q"
                defaultValue={queryStr}
                placeholder={t("pages.glossary.searchPlaceholder")}
                className="admin-input"
                aria-label={t("pages.glossary.searchPlaceholder")}
              />
              <button type="submit" className="btn-brand shrink-0">Search</button>
            </div>
          </form>
          {terms.length === 0 ? (
            <p className="text-muted font-semibold text-sm">{t("common.noData")}</p>
          ) : (
            <dl className="divide-y divide-line bg-white rounded-xl border border-line px-5 sm:px-6">
              {terms.map((term) => (
                <div key={term.id} className="py-4">
                  <dt className="font-black text-sm text-brand">{term.term}</dt>
                  <dd className="mt-1"><RichContent html={term.definition} className="text-sm text-ink/85 leading-relaxed" fallback={null} /></dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>
    </main>
  );
}
