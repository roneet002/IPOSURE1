import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { NewsItem } from "@/lib/types";
import { fmtDateShort } from "@/lib/format";
import { NEWS_CAT, readMinutes, type NewsCats } from "@/lib/news";
import NewsThumb from "./NewsThumb";
import { NewsCard } from "./NewsCards";

/**
 * /news listing — reference layout: sabse nayi story featured bade card me
 * (left, 2/3 width), uske right 2-card rail, phir baaki sab 3-col grid me.
 * Har card me thumbnail + category pill + title + excerpt + date • read-time.
 */
export default function NewsListing({ items, cats = NEWS_CAT }: { items: NewsItem[]; cats?: NewsCats }) {
  const t = useTranslations("news");
  const tOne = useTranslations("one");
  const locale = useLocale();
  if (items.length === 0) return null;

  const [featured, ...rest] = items;
  const rail = rest.slice(0, 2);
  const grid = rest.slice(2);
  const fCat = cats[featured.category];

  return (
    <div>
      <div className="grid gap-5 lg:grid-cols-3">
        <article className="card-y flex flex-col overflow-hidden lg:col-span-2">
          <Link href={`/news/${featured.slug}`} tabIndex={-1} aria-hidden>
            <NewsThumb item={featured} className="aspect-[16/9] w-full" />
          </Link>
          <div className="flex flex-1 flex-col p-6">
            <span className={`self-start rounded-full px-3 py-1 text-[10px] font-extrabold tracking-wide ${fCat.cls}`}>
              {fCat.label}
            </span>
            <h2 className="mt-3 text-[20px] font-bold leading-snug tracking-tight text-ink break-words sm:text-[24px]">
              <Link href={`/news/${featured.slug}`} className="hover:text-brand">
                {featured.title}
              </Link>
            </h2>
            {featured.excerpt && (
              <p className="mt-2 text-[13px] leading-relaxed text-[#525252] line-clamp-3 break-words">
                {featured.excerpt}
              </p>
            )}
            <p className="mt-auto pt-4 text-[11px] font-semibold text-muted">
              {fmtDateShort(featured.published_at, locale)} • {t("team")} •{" "}
              {tOne("readMin", { n: readMinutes(featured.content, featured.excerpt) })}
            </p>
          </div>
        </article>

        {rail.length > 0 && (
          <div className="flex flex-col gap-5">
            {rail.map((n) => {
              const cat = cats[n.category];
              return (
                <article key={n.id} className="card-y flex flex-1 flex-col overflow-hidden">
                  <Link href={`/news/${n.slug}`} tabIndex={-1} aria-hidden>
                    <NewsThumb item={n} className="aspect-[16/9] w-full" />
                  </Link>
                  <div className="flex flex-1 flex-col p-4">
                    <span className={`self-start rounded-full px-2.5 py-0.5 text-[9px] font-extrabold tracking-wide ${cat.cls}`}>
                      {cat.label}
                    </span>
                    <h3 className="mt-2 text-[13px] font-bold leading-snug text-ink break-words line-clamp-3">
                      <Link href={`/news/${n.slug}`} className="hover:text-brand">
                        {n.title}
                      </Link>
                    </h3>
                    <p className="mt-auto pt-2 text-[10px] font-semibold text-muted">
                      {fmtDateShort(n.published_at, locale)}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {grid.length > 0 && (
        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {grid.map((n) => (
            <NewsCard key={n.id} n={n} cats={cats} />
          ))}
        </div>
      )}
    </div>
  );
}
