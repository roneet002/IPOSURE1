import { useTranslations } from "next-intl";
import type { Faq, LearnArticle } from "@/lib/types";
import SectionHeading from "./SectionHeading";

/**
 * Section 11 — IPO Basics + FAQ: do white cards, static Q/A list.
 */
/** Short preview of a learn article: markdown/HTML markers hata ke ~110 chars. */
function excerpt(raw: string | null | undefined): string {
  const flat = (raw ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/[*_#>`]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!flat) return "";
  const cut = flat.slice(0, 110);
  return cut.length < flat.length ? `${cut.replace(/[,;.\s]+$/, "")}…` : cut;
}

export default function BasicsFaq({ basics, faqs }: { basics: LearnArticle[]; faqs: Faq[] }) {
  const t = useTranslations("one");
  return (
    <section className="card-y p-5">
      <SectionHeading num="11" secKey="sec.home.s11" title={t("s11t")} subtitle={t("s11s")} />
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="card-y p-4">
          <h3 className="text-[13px] font-extrabold text-ink">{t("basicsH")}</h3>
          <div className="mt-3 space-y-3">
            {basics.slice(0, 3).map((b) => (
              <div key={b.id}>
                <p className="text-[11px] font-extrabold text-ink">{b.title}</p>
                <p className="mt-0.5 text-[10px] leading-relaxed text-muted">
                  {excerpt(b.content)}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="card-y p-4">
          <h3 className="text-[13px] font-extrabold text-ink">{t("faqH")}</h3>
          <div className="mt-3 space-y-3">
            {faqs.slice(0, 3).map((f) => (
              <div key={f.id}>
                <p className="text-[11px] font-extrabold text-ink">{f.question}</p>
                <p className="mt-0.5 text-[10px] leading-relaxed text-muted">{f.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
