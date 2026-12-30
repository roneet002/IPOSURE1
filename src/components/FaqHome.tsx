"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Faq } from "@/lib/types";
import FaqList from "./FaqList";
import SectionHeading from "./SectionHeading";

/**
 * Home FAQ section — Guides Hub ke niche. Accordion format (FaqList), minimum 5
 * questions home par; "View all FAQs" link se /faq page par jaate hain.
 * IPO Basics yahan nahi (woh Guides Hub me already hai).
 */
export default function FaqHome({ faqs }: { faqs: Faq[] }) {
  const t = useTranslations("one");
  return (
    <section>
      <SectionHeading secKey="sec.home.faq" title={t("faqHomeTitle")} subtitle={t("faqHomeSub")} />
      <div className="mt-4">
        <FaqList faqs={faqs.slice(0, 5)} />
      </div>
      <div className="mt-4 flex justify-center">
        <Link
          href="/faq"
          className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-2.5 text-[12px] font-extrabold text-brand transition hover:border-brand"
        >
          {t("faqHomeAll")}
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>
    </section>
  );
}
