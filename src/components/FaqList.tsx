"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { Faq } from "@/lib/types";
import RichContent from "@/components/RichContent";

export default function FaqList({ faqs }: { faqs: Faq[] }) {
  const t = useTranslations();
  const [open, setOpen] = useState<number | null>(null);

  if (faqs.length === 0) {
    return <p className="text-sm font-semibold text-muted">{t("faq.noFaqs")}</p>;
  }

  return (
    <div className="space-y-3">
      {faqs.map((f) => {
        const isOpen = open === f.id;
        return (
          <div key={f.id} className="bg-white rounded-xl border border-line overflow-hidden">
            <button
              onClick={() => setOpen(isOpen ? null : f.id)}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
              aria-expanded={isOpen}
            >
              <span className="font-extrabold text-[14px] text-[#111]">{f.question}</span>
              <span
                className={`shrink-0 w-8 h-8 rounded-full bg-[#fff6dd] flex items-center justify-center text-goldink transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
                aria-hidden
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </span>
            </button>
            {isOpen && (
              <div className="px-5 pb-4 -mt-1">
                <RichContent html={f.answer} className="text-[13px] text-muted leading-relaxed" fallback={null} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
