"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import SectionHeading from "./SectionHeading";
import { useSettings } from "./SettingsContext";

type CalcKey = "lot" | "gain" | "be" | "chance";

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

/** Sample input figures — Admin → Settings → "calculator sample figures" (`calc.sample.*`). */
const SAMPLE: [key: string, fallback: string][] = [
  ["price", "163"],
  ["lotSize", "90"],
  ["lots", "1"],
  ["issue", "163"],
  ["listing", "248"],
  ["charges", "0.5"],
  ["sub", "3.6"],
];

/**
 * Home "IPO Calculators" compact widget + daily-summary newsletter card.
 * Left: 4 calculator chips, do-teen inputs, turant yellow answer box. Right:
 * dark subscribe card (email → POST /api/public/subscribe). Podcast upar
 * already implemented hai, isliye yahan daily-summary signup dikhaya gaya hai.
 * Formulas simple education-grade hain; GMP-free brand rule follow kiya gaya he.
 */
export default function CalcNewsletter() {
  const t = useTranslations("one");
  const settings = useSettings();
  const [calc, setCalc] = useState<CalcKey>("lot");
  const [v, setV] = useState<Record<string, string>>(() => {
    const out: Record<string, string> = {};
    for (const [key, fallback] of SAMPLE) {
      const admin = String(settings[`calc.sample.${key}`] ?? "").trim();
      out[key] = admin || fallback;
    }
    return out;
  });
  const num = (k: string) => {
    const n = parseFloat(v[k] ?? "");
    return Number.isFinite(n) ? n : null;
  };
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setV((prev) => ({ ...prev, [k]: e.target.value }));

  let ansLabel = t("calcAnsLot");
  let ansMain = "—";
  let ansSub: string | null = null;

  if (calc === "lot") {
    const price = num("price");
    const lotSize = num("lotSize");
    const lots = num("lots");
    if (price !== null && lotSize !== null && lots !== null) {
      ansMain = `₹${inr.format(price * lotSize * lots)}`;
    }
  } else if (calc === "gain") {
    const issue = num("issue");
    const listing = num("listing");
    const lotSize = num("lotSize");
    if (issue !== null && listing !== null && issue > 0) {
      const pctv = ((listing - issue) / issue) * 100;
      ansMain = `${pctv >= 0 ? "+" : ""}${pctv.toFixed(1)}%`;
      if (lotSize !== null) ansSub = t("calcPerLot", { amt: `₹${inr.format((listing - issue) * lotSize)}` });
    }
  } else if (calc === "be") {
    const issue = num("issue");
    const charges = num("charges");
    if (issue !== null && charges !== null) {
      ansMain = `₹${inr.format(issue * (1 + charges / 100))}`;
      ansSub = t("calcBeNote");
    }
  } else {
    const sub = num("sub");
    if (sub !== null && sub > 0) {
      ansMain = `${Math.min(100, 100 / sub).toFixed(0)}%`;
      ansSub = t("calcChanceNote");
    }
  }
  if (calc === "gain") ansLabel = t("calcAnsGain");
  if (calc === "be") ansLabel = t("calcAnsBe");
  if (calc === "chance") ansLabel = t("calcAnsChance");

  const chips: [CalcKey, string][] = [
    ["lot", t("calcLot")],
    ["gain", t("calcGain")],
    ["be", t("calcBe")],
    ["chance", t("calcChance")],
  ];

  const fields: Record<CalcKey, [string, string][]> = {
    lot: [
      ["price", t("calcInPrice")],
      ["lotSize", t("calcInLotSize")],
      ["lots", t("calcInLots")],
    ],
    gain: [
      ["issue", t("calcInIssue")],
      ["listing", t("calcInListing")],
      ["lotSize", t("calcInLotSize")],
    ],
    be: [
      ["issue", t("calcInIssue")],
      ["charges", t("calcInCharges")],
    ],
    chance: [["sub", t("calcInSub")]],
  };

  // ---- newsletter state ----
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!value) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/public/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: value }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data && data.subscribed) {
        setStatus("done");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <section>
      <SectionHeading secKey="sec.home.calc" newBadge title={t("calcTitle")} subtitle={t("calcSub")} />
      <div className="mt-4 grid gap-5 lg:grid-cols-[1.15fr_1fr]">
        {/* ---- compact calculator ---- */}
        <div className="card-y p-5">
          <div className="flex flex-wrap gap-2">
            {chips.map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCalc(key)}
                className={
                  calc === key
                    ? "inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-brand px-4 py-2 text-[12px] font-extrabold text-white transition"
                    : "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2 text-[12px] font-extrabold text-ink transition hover:border-brand"
                }
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <rect x="5" y="3" width="14" height="18" rx="2" />
                  <path d="M9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01" strokeLinecap="round" />
                </svg>
                {label}
              </button>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {fields[calc].map(([key, label]) => (
              <label key={key} className="block min-w-0">
                <span className="text-[11px] font-bold text-ink">{label}</span>
                <input
                  type="number"
                  inputMode="decimal"
                  value={v[key] ?? ""}
                  onChange={set(key)}
                  className="mt-1 w-full rounded-md border border-line bg-white px-3 py-2 text-[13px] font-semibold text-ink outline-none focus:border-cta"
                />
              </label>
            ))}
          </div>

          <div className="mt-4 rounded-[10px] bg-[#fbe7a1] p-4">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#854d0e]">{ansLabel}</p>
            <p className="mt-1 text-[22px] font-extrabold leading-tight text-brand break-words">{ansMain}</p>
            {ansSub && <p className="mt-0.5 text-[11px] font-semibold text-[#854d0e] break-words">{ansSub}</p>}
          </div>
        </div>

        {/* ---- daily summary subscribe (dark card) ---- */}
        <div className="flex flex-col rounded-2xl bg-[#241a12] p-6">
          <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-cta">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="m3 7 9 6 9-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {t("nlEyebrow")}
          </p>
          <h3 className="mt-3 text-[21px] font-bold leading-snug text-white break-words">{t("nlTitle")}</h3>
          <p className="mt-2 text-[12.5px] leading-relaxed text-neutral-300 break-words">{t("nlDesc")}</p>

          <form onSubmit={subscribe} className="mt-5">
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === "error") setStatus("idle");
                }}
                placeholder={t("nlPlaceholder")}
                aria-label={t("nlPlaceholder")}
                className="min-w-0 flex-1 rounded-full border border-white/15 bg-white/10 px-4 py-2.5 text-[13px] font-semibold text-white placeholder:text-neutral-400 outline-none focus:border-cta"
              />
              <button
                type="submit"
                disabled={status === "loading" || status === "done"}
                className="shrink-0 cursor-pointer rounded-full bg-cta px-5 py-2.5 text-[12px] font-extrabold text-ink transition hover:brightness-105 disabled:cursor-default disabled:opacity-60"
              >
                {status === "loading" ? "…" : status === "done" ? "✓" : t("nlBtn")}
              </button>
            </div>
            {status === "done" && (
              <p className="mt-2 text-[12px] font-semibold text-[#86efac] break-words">{t("nlDone")}</p>
            )}
            {status === "error" && (
              <p className="mt-2 text-[12px] font-semibold text-[#fca5a5] break-words">{t("nlErr")}</p>
            )}
          </form>

          <div className="mt-auto pt-5">
            <p className="text-[11px] leading-relaxed text-neutral-400 break-words">{t("nlNote")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
