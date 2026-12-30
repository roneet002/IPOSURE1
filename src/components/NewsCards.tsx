import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { NewsItem } from "@/lib/types";
import { fmtDateShort } from "@/lib/format";
import { NEWS_CAT, readMinutes, type NewsCats } from "@/lib/news";
import SectionHeading from "./SectionHeading";
import NewsThumb from "./NewsThumb";

/**
 * Standard news card (home s8 grid + /news listing grid): thumbnail on top,
 * category pill, title, excerpt, date • read-time. Thumbnail slot hamesha
 * rehta hai — image_url na ho to NewsThumb category art dikhata hai.
 * `cats` page se aata he (newsCats(getSiteContent(locale))) — pill label
 * Admin → Settings → "News category labels" se override hota he.
 */
export function NewsCard({ n, cats = NEWS_CAT }: { n: NewsItem; cats?: NewsCats }) {
  const t = useTranslations("one");
  const locale = useLocale();
  const cat = cats[n.category];
  return (
    <article className="card-y flex flex-col overflow-hidden">
      <Link href={`/news/${n.slug}`} tabIndex={-1} aria-hidden>
        <NewsThumb item={n} className="aspect-[16/9] w-full" />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <span className={`self-start rounded-full px-3 py-1 text-[10px] font-extrabold tracking-wide ${cat.cls}`}>
          {cat.label}
        </span>
        <h3 className="mt-3 text-[15px] font-bold leading-snug text-ink break-words">
          <Link href={`/news/${n.slug}`} className="hover:text-brand">
            {n.title}
          </Link>
        </h3>
        {n.excerpt && (
          <p className="mt-2 text-[12px] leading-relaxed text-[#525252] line-clamp-3 break-words">{n.excerpt}</p>
        )}
        <p className="mt-auto pt-3 text-[11px] font-semibold text-muted">
          {fmtDateShort(n.published_at, locale)} • {t("readMin", { n: readMinutes(n.content, n.excerpt) })}
        </p>
      </div>
    </article>
  );
}

/** Compact horizontal card — news detail ke "More in …" related grid ke liye. */
export function NewsCardCompact({ n }: { n: NewsItem }) {
  const locale = useLocale();
  return (
    <article className="card-y flex gap-4 overflow-hidden p-3">
      <Link href={`/news/${n.slug}`} tabIndex={-1} aria-hidden className="shrink-0">
        <NewsThumb item={n} className="aspect-[16/9] w-32 rounded-md sm:w-44" />
      </Link>
      <div className="min-w-0 py-1">
        <h3 className="text-[13px] font-bold leading-snug text-ink break-words line-clamp-3">
          <Link href={`/news/${n.slug}`} className="hover:text-brand">
            {n.title}
          </Link>
        </h3>
        <p className="mt-2 text-[11px] font-semibold text-muted">{fmtDateShort(n.published_at, locale)}</p>
      </div>
    </article>
  );
}

/** Section 8 — IPO News & Updates (home): 3-card grid with thumbnails. */
export default function NewsCards({
  items,
  limit = 3,
  cats = NEWS_CAT,
}: {
  items: NewsItem[];
  limit?: number;
  cats?: NewsCats;
}) {
  const t = useTranslations("one");
  return (
    <section>
      <SectionHeading
        secKey="sec.home.s8"
        title={t("s8t")}
        subtitle={t("s8s")}
        right={
          <Link href="/news" className="text-[12px] font-extrabold text-brand hover:underline">
            {t("allNews")} →
          </Link>
        }
      />
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {items.slice(0, limit).map((n) => (
          <NewsCard key={n.id} n={n} cats={cats} />
        ))}
      </div>
    </section>
  );
}
