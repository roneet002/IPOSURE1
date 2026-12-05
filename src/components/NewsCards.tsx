import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { NewsItem } from "@/lib/types";
import { fmtDateShort } from "@/lib/format";
import SectionHeading from "./SectionHeading";

const CAT: Record<NewsItem["category"], { label: string; cls: string }> = {
  ipo: { label: "IPO NEWS", cls: "border-brand text-brand" },
  finance: { label: "FINANCE NEWS", cls: "border-cta-dark text-goldink" },
  market: { label: "MARKET NEWS", cls: "border-brand text-brand" },
};

/**
 * Section 9 — IPO News & Updates: outlined category pills wale cards.
 */
export default function NewsCards({ items, limit = 3 }: { items: NewsItem[]; limit?: number }) {
  const t = useTranslations("one");
  const locale = useLocale();
  return (
    <section className="card-y p-5">
      <SectionHeading
        num="9"
        secKey="sec.home.s9"
        title={t("s9t")}
        subtitle={t("s9s")}
        right={
          <Link href="/news" className="text-[11px] font-extrabold text-brand hover:underline">
            {t("allNews")} →
          </Link>
        }
      />
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {items.slice(0, limit).map((n) => {
          const mins = Math.max(2, Math.round((n.excerpt?.length ?? 0) / 80));
          return (
            <article key={n.id} className="card-y p-4">
              <span className={`inline-block rounded-full border bg-white px-2.5 py-0.5 text-[9px] font-extrabold tracking-wide ${CAT[n.category].cls}`}>
                {CAT[n.category].label}
              </span>
              <h3 className="mt-2 text-[13px] font-extrabold leading-snug text-ink break-words">
                <Link href={`/news/${n.slug}`} className="hover:text-brand">
                  {n.title}
                </Link>
              </h3>
              {n.excerpt && <p className="mt-1 text-[10px] leading-relaxed text-muted line-clamp-3">{n.excerpt}</p>}
              <p className="mt-2 text-[10px] font-semibold text-muted">
                {fmtDateShort(n.published_at, locale)} • {t("readMin", { n: mins })}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
