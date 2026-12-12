import { Link } from "@/i18n/navigation";
import type { LearnArticle } from "@/lib/types";
import RichContent from "@/components/RichContent";

export default function LearnArticleView({
  article,
  backHref,
  backLabel,
}: {
  article: LearnArticle;
  backHref: string;
  backLabel: string;
}) {
  return (
    <article className="bg-white py-10 sm:py-14 border-b border-line">
      <div className="container-site max-w-3xl">
        <RichContent html={article.content} className="text-[15px] leading-relaxed text-ink/90" fallback={null} />
        <div className="mt-8">
          <Link href={backHref} className="btn-ghost">← {backLabel}</Link>
        </div>
      </div>
    </article>
  );
}
