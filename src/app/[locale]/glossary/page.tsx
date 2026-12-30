import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { getGlossary } from "@/lib/queries";
import { safe } from "@/lib/safe";
import type { GlossaryTerm } from "@/lib/types";
import PageHero from "@/components/PageHero";
import RichContent from "@/components/RichContent";

const anchor = (s: string) => `g-${s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.glossary.title"), t("pages.glossary.subtitle"), "/glossary");
}

/**
 * IPO Glossary — reference-style long grouped page: numbered group headers
 * (IPO Basics, Allotment…, Listing…) + 2-col term cards, upar jump-link chips
 * aur search. Groups DB ke `grp` column se aate hain; bina group wale terms
 * "More Terms" bucket me.
 */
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

  const groups: { name: string; items: GlossaryTerm[] }[] = [];
  for (const term of terms) {
    const name = term.grp?.trim() || t("pages.glossary.ungrouped");
    let g = groups.find((x) => x.name === name);
    if (!g) {
      g = { name, items: [] };
      groups.push(g);
    }
    g.items.push(term);
  }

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
        <div className="container-site">
          <form method="GET" action={`/${locale}/glossary`} className="mb-4">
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
          <p className="text-[12px] font-bold text-muted break-words">
            {queryStr
              ? t("pages.glossary.searchResults", { n: terms.length, q: queryStr })
              : t("pages.glossary.count", { n: terms.length, g: groups.length })}
          </p>

          {groups.length > 1 && (
            <nav className="mt-4 flex flex-wrap gap-2" aria-label={t("pages.glossary.toc")}>
              {groups.map((g, i) => (
                <a
                  key={g.name}
                  href={`#${anchor(g.name)}`}
                  className="rounded-full border border-cline bg-white px-3 py-1.5 text-[11px] font-extrabold text-[#3d2f00] transition hover:bg-cream"
                >
                  {i + 1}. {g.name}
                </a>
              ))}
            </nav>
          )}

          {terms.length === 0 ? (
            <p className="mt-8 text-muted font-semibold text-sm">{t("common.noData")}</p>
          ) : (
            groups.map((g, gi) => (
              <section key={g.name} id={anchor(g.name)} className="mt-10 first-of-type:mt-8 scroll-mt-24">
                <div className="flex items-center gap-3 rounded-lg border border-line bg-white px-4 py-3">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-brand text-[12px] font-black text-white">
                    {gi + 1}
                  </span>
                  <h2 className="min-w-0 text-[16px] font-extrabold tracking-tight text-ink break-words">{g.name}</h2>
                  <span className="ml-auto shrink-0 text-[11px] font-bold text-muted">
                    {g.items.length} {t("pages.glossary.terms")}
                  </span>
                </div>
                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  {g.items.map((term) => (
                    <div key={term.id} className="card-y p-4">
                      <h3 className="text-[13px] font-extrabold text-brand break-words">{term.term}</h3>
                      <div className="mt-1.5">
                        <RichContent
                          html={term.definition}
                          className="text-[12.5px] leading-relaxed text-ink/85"
                          fallback={null}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </section>
    </main>
  );
}
