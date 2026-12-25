import { useTranslations } from "next-intl";
import type { Faq, LearnArticle } from "@/lib/types";
import RichContent from "@/components/RichContent";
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
    <section>
      <SectionHeading num="10" secKey="sec.home.s10" title={t("s10t")} subtitle={t("s10s")} />
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="card-y p-6">
          <h3 className="text-[18px] font-extrabold text-ink">{t("basicsH")}</h3>
          <div className="mt-4 space-y-4">
            {basics.slice(0, 3).map((b) => (
              <div key={b.id}>
                <p className="text-[14px] font-extrabold text-ink break-words">{b.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-[#525252]">
                  {excerpt(b.content)}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="card-y p-6">
          <h3 className="text-[18px] font-extrabold text-ink">{t("faqH")}</h3>
          <div className="mt-4 space-y-4">
            {faqs.slice(0, 3).map((f) => (
              <div key={f.id}>
                <p className="text-[14px] font-extrabold text-ink break-words">{f.question}</p>
                <div className="mt-1"><RichContent html={f.answer} className="text-[13px] leading-relaxed text-[#525252]" fallback={null} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
