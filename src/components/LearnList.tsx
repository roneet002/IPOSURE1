import { Link } from "@/i18n/navigation";
import type { LearnArticle } from "@/lib/types";

export default function LearnList({
  articles,
  basePath,
  readLabel,
}: {
  articles: LearnArticle[];
  basePath: string;
  readLabel: string;
}) {
  if (articles.length === 0) return null;
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {articles.map((a) => (
        <Link key={a.id} href={`${basePath}/${a.slug}`} className="card p-5 hover:border-brand/40 transition-colors group">
          <p className="text-[11px] font-extrabold tracking-widest text-brand">
            {String(a.sort_order).padStart(2, "0")}
          </p>
          <p className="font-black text-[15px] text-ink mt-2 leading-snug group-hover:text-brand transition-colors">
            {a.title}
          </p>
          <p className="text-xs font-bold text-muted mt-3 group-hover:text-brand transition-colors">
            {readLabel} →
          </p>
        </Link>
      ))}
    </div>
  );
}
