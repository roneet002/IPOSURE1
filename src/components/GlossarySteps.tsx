"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { GlossaryTerm } from "@/lib/types";
import { parseSlugList } from "@/lib/switches";
import { NewChip } from "./SectionHeading";
import { useSettings } from "./SettingsContext";

/** Reference jaisa curated chip order (GMP-free brand rule — koi GMP chip nahi). */
const CURATED = [
  "allotment",
  "anchor-investor",
  "asba",
  "book-building-process",
  "cut-off-price",
  "drhp",
  "lot-size",
  "qib",
  "nii",
  "rii",
  "registrar-to-an-issue",
  "red-herring-prospectus",
  "subscription",
];

/**
 * Home 2-column row (reference screenshot 4 top): left "IPO Glossary — A se Z"
 * term chips + click par definition box (+ poora glossary link); right "Broker se
 * Apply — 4 Steps" numbered cards. Chips DB glossary se match hote hain; match na
 * hone par pehle 12 terms fallback (slot kabhi khaali nahi chhodte).
 */
export default function GlossarySteps({ terms }: { terms: GlossaryTerm[] }) {
  const t = useTranslations("one");
  const settings = useSettings();
  // Chip order Admin → Settings → "Home Glossary chips" (`glossary.curated`); khaali = CURATED.
  const adminOrder = parseSlugList(settings["glossary.curated"]);
  const picked = (adminOrder.length ? adminOrder : CURATED).map((slug) =>
    terms.find((x) => x.slug === slug)
  ).filter((x): x is GlossaryTerm => Boolean(x));
  const chips = picked.length >= 6 ? picked : terms.slice(0, 12);
  const [sel, setSel] = useState(0);
  const active = chips[Math.min(sel, chips.length - 1)] ?? null;

  const steps = [
    [t("step1t"), t("step1s")],
    [t("step2t"), t("step2s")],
    [t("step3t"), t("step3s")],
    [t("step4t"), t("step4s")],
  ] as const;

  return (
    <section className="grid gap-10 lg:grid-cols-2">
      {/* ---- Glossary A–Z ---- */}
      <div>
        <ColHead title={t("glossTitle")} sub={t("glossSub")} />
        <div className="card-y mt-4 p-4">
          <div className="flex flex-wrap gap-2">
            {chips.length === 0 ? (
              <span className="text-[12px] text-muted">—</span>
            ) : (
              chips.map((c, i) => (
                <button
                  key={c.slug}
                  type="button"
                  onClick={() => setSel(i)}
                  className={
                    i === sel
                      ? "cursor-pointer rounded-full bg-cta px-3.5 py-1.5 text-[11.5px] font-extrabold text-ink transition"
                      : "cursor-pointer rounded-full border border-line bg-white px-3.5 py-1.5 text-[11.5px] font-bold text-ink transition hover:border-brand"
                  }
                >
                  {c.term}
                </button>
              ))
            )}
          </div>
          <div className="mt-4 min-h-[76px] rounded-[10px] border border-line bg-soft p-4">
            {active ? (
              <p className="text-[12.5px] leading-relaxed text-[#525252] break-words">
                <b className="text-brand">{active.term}:</b> {active.definition}
              </p>
            ) : (
              <p className="text-[12.5px] text-muted">—</p>
            )}
          </div>
          <Link href="/glossary" className="mt-3 inline-block text-[12px] font-extrabold text-brand hover:underline">
            {t("glossFull")} →
          </Link>
        </div>
      </div>

      {/* ---- Broker se Apply: 4 steps ---- */}
      <div>
        <ColHead title={t("stepsTitle")} sub={t("stepsSub")} />
        <div className="mt-4 space-y-3">
          {steps.map(([title, desc], i) => (
            <div key={title} className="card-y flex items-start gap-3.5 p-4">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand font-serif text-[15px] font-bold text-cta">
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-bold text-ink break-words">{title}</p>
                <p className="mt-0.5 text-[12px] leading-relaxed text-muted break-words">{desc}</p>
              </div>
            </div>
          ))}
        </div>
        <Link
          href="/apply-guide"
          className="mt-4 inline-flex items-center gap-2 text-[12px] font-extrabold text-brand hover:underline"
        >
          {t("stepsFull")}
          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Link>
      </div>
    </section>
  );
}

function ColHead({ title, sub }: { title: string; sub: string }) {
  return (
    <div>
      <h2 className="flex flex-wrap items-center gap-2 text-[20px] font-extrabold tracking-tight text-ink break-words">
        {title} <NewChip />
      </h2>
      <p className="mt-1 text-[11px] text-muted break-words">{sub}</p>
    </div>
  );
}
