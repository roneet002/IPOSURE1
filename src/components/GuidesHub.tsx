import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { LearnArticle } from "@/lib/types";
import { stripHtml, readMinutes } from "@/lib/news";
import SectionHeading from "./SectionHeading";

/**
 * Home "IPO Guides Hub" (reference screenshot 3): 6 numbered evergreen guide cards
 * (learn/basics articles se): yellow serif number, maroon title, 2-line excerpt,
 * "X min read" + "Padhein ↗" link → /basics/[slug]. Articles na hon to empty-state card.
 */
export default function GuidesHub({ articles }: { articles: LearnArticle[] }) {
  const t = useTranslations("one");
  const items = articles.slice(0, 6);

  return (
    <section>
      <SectionHeading
        secKey="sec.home.guides"
        newBadge
        title={t("guidesTitle")}
        subtitle={t("guidesSub")}
        right={
          <Link href="/basics" className="text-[12px] font-extrabold text-brand hover:underline">
            {t("guidesAll")} →
          </Link>
        }
      />
      {items.length === 0 ? (
        <div className="card-y mt-4 p-6 text-center text-[11px] text-muted">{t("noRows")}</div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((a, i) => {
            // Markdown artifacts (**bold**, [links](url), `code`) excerpt me nahi dikhne chahiye.
            const excerpt = stripHtml(a.content)
              .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
              .replace(/[*`~#>_]/g, "")
              .replace(/\s+/g, " ")
              .trim();
            return (
              <article key={a.id} className="card-y flex flex-col gap-2.5 p-5">
                <span className="font-serif text-[26px] font-bold leading-none text-[#eab308]" aria-hidden>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-[16px] font-extrabold leading-snug text-brand break-words">{a.title}</h3>
                <p className="line-clamp-2 text-[12px] leading-relaxed text-muted break-words">
                  {excerpt ? `${excerpt.slice(0, 150)}${excerpt.length > 150 ? "…" : ""}` : "—"}
                </p>
                <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                  <span className="text-[11px] font-bold text-muted">
                    {t("readMin", { n: readMinutes(a.content) })}
                  </span>
                  <Link
                    href={`/basics/${a.slug}`}
                    className="inline-flex items-center gap-1 text-[12px] font-extrabold text-brand hover:underline"
                  >
                    {t("guideCta")}
                    <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M7 17 17 7M9 7h8v8" />
                    </svg>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
