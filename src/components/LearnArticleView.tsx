import { Link } from "@/i18n/navigation";
import type { LearnArticle } from "@/lib/types";

export default function LearnArticleView({
  article,
  backHref,
  backLabel,
}: {
  article: LearnArticle;
  backHref: string;
  backLabel: string;
}) {
  const paragraphs = (article.content ?? "")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="bg-white py-10 sm:py-14 border-b border-line">
      <div className="container-site max-w-3xl">
        <div className="space-y-4">
          {paragraphs.map((p, i) => (
            <p key={i} className="text-[15px] leading-relaxed text-ink/90">
              {p}
            </p>
          ))}
        </div>
        <div className="mt-8">
          <Link href={backHref} className="btn-ghost">← {backLabel}</Link>
        </div>
      </div>
    </article>
  );
}
