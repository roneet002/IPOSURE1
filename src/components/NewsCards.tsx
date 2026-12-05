import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { NewsItem } from "@/lib/types";
import { fmtDateShort } from "@/lib/format";
import SectionHeading from "./SectionHeading";

const CAT: Record<NewsItem["category"], { label: string; cls: string }> = {
  ipo: { label: "IPO NEWS", cls: "bg-[#fee2e2] text-[#991b1b]" },
  finance: { label: "FINANCE NEWS", cls: "bg-[#fef3c7] text-[#854d0e]" },
  market: { label: "MARKET NEWS", cls: "bg-[#fee2e2] text-[#991b1b]" },
};

/**
 * Section 9 — IPO News & Updates: filled category pills wale cards.
 */
export default function NewsCards({ items, limit = 3 }: { items: NewsItem[]; limit?: number }) {
  const t = useTranslations("one");
  const locale = useLocale();
  return (
    <section>
      <SectionHeading
        num="9"
        secKey="sec.home.s9"
        title={t("s9t")}
        subtitle={t("s9s")}
        right={
          <Link href="/news" className="text-[12px] font-extrabold text-brand hover:underline">
            {t("allNews")} →
          </Link>
        }
      />
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {items.slice(0, limit).map((n) => {
          const mins = Math.max(2, Math.round((n.excerpt?.length ?? 0) / 80));
          return (
            <article key={n.id} className="card-y p-5">
              <span className={`inline-block rounded-full px-3 py-1 text-[10px] font-extrabold tracking-wide ${CAT[n.category].cls}`}>
                {CAT[n.category].label}
              </span>
              <h3 className="mt-3 text-[17px] font-extrabold leading-snug text-ink break-words">
                <Link href={`/news/${n.slug}`} className="hover:text-brand">
                  {n.title}
                </Link>
              </h3>
              {n.excerpt && <p className="mt-2 text-[12px] leading-relaxed text-[#525252] line-clamp-3">{n.excerpt}</p>}
              <p className="mt-3 text-[12px] font-semibold text-[#333]">
                {fmtDateShort(n.published_at, locale)} • {t("readMin", { n: mins })}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
