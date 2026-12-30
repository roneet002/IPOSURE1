"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import type { Ipo } from "@/lib/types";
import { fmtDateShort, fmtPrice } from "@/lib/format";
import SectionHeading from "./SectionHeading";
import RichContent from "./RichContent";

/**
 * Home "IPO Deep-Dive" section (reference screenshot 2): open IPO selector pills
 * (AAJ BAND badge jab close date today ho), meta row (industry · dates, price band,
 * subscription, star rating), aur andar 4 tabs — About / Financials / Strengths vs
 * Risks / Valuation. Har slot DB-driven; value missing ho to dash (slot kabhi hide nahi).
 * GMP-free brand rule: meta row me koi GMP/gray-market figure nahi.
 */
export default function IpoDeepDive({ ipos, today }: { ipos: Ipo[]; today: string }) {
  const t = useTranslations("one");
  const locale = useLocale();
  const [sel, setSel] = useState(0);
  const [tab, setTab] = useState<"about" | "fin" | "sr" | "val">("about");
  const d = (iso: string | null) => fmtDateShort(iso, locale);

  const ipo = ipos[Math.min(sel, ipos.length - 1)] ?? null;

  return (
    <section>
      <SectionHeading secKey="sec.home.dd" newBadge title={t("ddTitle")} subtitle={t("ddSub")} />

      {ipo === null ? (
        <div className="card-y mt-4 p-6 text-center text-[11px] text-muted">{t("noRows")}</div>
      ) : (
        <>
          {/* IPO selector pills */}
          <div className="mt-4 flex flex-wrap gap-2">
            {ipos.map((ip, i) => (
              <button
                key={ip.id}
                type="button"
                onClick={() => {
                  setSel(i);
                  setTab("about");
                }}
                className={
                  i === sel
                    ? "inline-flex cursor-pointer flex-wrap items-center gap-2 rounded-full bg-brand px-4 py-2.5 text-[12px] font-extrabold text-white transition"
                    : "inline-flex cursor-pointer flex-wrap items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-[12px] font-extrabold text-brand transition hover:border-brand"
                }
              >
                {ip.name}
                {ip.close_date === today && (
                  <span className="rounded-full bg-cta px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-ink">
                    {t("ddAajBand")}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="card-y mt-4 p-5 md:p-6">
            {/* meta row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] font-semibold text-muted">
              <span className="break-words">
                {ipo.industry ?? "—"} · {ipo.open_date ? `${d(ipo.open_date)} – ${d(ipo.close_date)}` : "—"}
              </span>
              <span>
                {t("cardPrice")}{" "}
                <b className="text-ink">
                  {ipo.price_min !== null ? `${fmtPrice(ipo.price_min)}–${fmtPrice(ipo.price_max)}` : "—"}
                </b>
              </span>
              <span>
                {t("subHead")}{" "}
                <b className="text-brand">{ipo.sub_total !== null ? `${parseFloat(ipo.sub_total.toFixed(2))}x` : "—"}</b>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Stars value={ipo.rating} />
                <b className="text-ink">{ipo.rating !== null ? `${parseFloat(ipo.rating.toFixed(1))}/5` : "—"}</b>
              </span>
            </div>

            {/* inner tabs */}
            <div className="mt-4 flex flex-wrap gap-2">
              {(
                [
                  ["about", t("ddTabAbout")],
                  ["fin", t("ddTabFin")],
                  ["sr", t("ddTabSr")],
                  ["val", t("ddTabVal")],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={
                    tab === key
                      ? "cursor-pointer rounded-full bg-brand px-4 py-2 text-[12px] font-extrabold text-white transition"
                      : "cursor-pointer rounded-full border border-line bg-white px-4 py-2 text-[12px] font-extrabold text-ink transition hover:border-brand"
                  }
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-5 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
              {tab === "about" && (
                <>
                  <div className="min-w-0 text-[13px] leading-relaxed text-[#525252]">
                    <RichContent html={ipo.about} />
                  </div>
                  <div>
                    <Kv label={t("ddPromoterPre")} value={pct(ipo.promoter_pre)} />
                    <Kv label={t("ddPromoterPost")} value={pct(ipo.promoter_post)} />
                    <Kv label={t("ddFresh")} value={cr(ipo.fresh_issue_cr)} />
                    <Kv label={t("ddOfs")} value={cr(ipo.ofs_cr)} />
                    <Kv label={t("ddRegistrar")} value={ipo.registrar ?? "—"} />
                  </div>
                </>
              )}

              {tab === "fin" && (
                <>
                  <p className="min-w-0 text-[13px] leading-relaxed text-[#525252]">
                    {t("ddFinNote", {
                      revenue: cr(ipo.revenue_cr),
                      profit: cr(ipo.profit_cr),
                      margin:
                        ipo.revenue_cr !== null && ipo.profit_cr !== null && ipo.revenue_cr > 0
                          ? `${((ipo.profit_cr / ipo.revenue_cr) * 100).toFixed(1)}%`
                          : "—",
                    })}
                  </p>
                  <div>
                    <Kv label={t("ddRevenue")} value={cr(ipo.revenue_cr)} />
                    <Kv label={t("ddProfit")} value={cr(ipo.profit_cr)} />
                    <Kv
                      label={t("ddMargin")}
                      value={
                        ipo.revenue_cr !== null && ipo.profit_cr !== null && ipo.revenue_cr > 0
                          ? `${((ipo.profit_cr / ipo.revenue_cr) * 100).toFixed(1)}%`
                          : "—"
                      }
                    />
                    <Kv label={t("ddIssueSize")} value={cr(ipo.issue_size_cr)} />
                  </div>
                </>
              )}

              {tab === "sr" && (
                <>
                  <ListBlock title={t("ddStrengths")} text={ipo.strengths} tone="good" />
                  <ListBlock title={t("ddRisks")} text={ipo.risks} tone="bad" />
                </>
              )}

              {tab === "val" && (
                <>
                  <p className="min-w-0 text-[13px] leading-relaxed text-[#525252]">
                    {t("ddValNote", {
                      pe: ipo.pe_ratio !== null ? `${parseFloat(ipo.pe_ratio.toFixed(1))}x` : "—",
                      band:
                        ipo.price_min !== null ? `${fmtPrice(ipo.price_min)}–${fmtPrice(ipo.price_max)}` : "—",
                    })}
                  </p>
                  <div>
                    <Kv
                      label={t("ddPe")}
                      value={ipo.pe_ratio !== null ? `${parseFloat(ipo.pe_ratio.toFixed(1))}x` : "—"}
                    />
                    <Kv
                      label={t("ddPriceBand")}
                      value={ipo.price_min !== null ? `${fmtPrice(ipo.price_min)}–${fmtPrice(ipo.price_max)}` : "—"}
                    />
                    <Kv label={t("ddLot")} value={ipo.lot_size !== null ? String(ipo.lot_size) : "—"} />
                    <Kv label={t("ddIssueSize")} value={cr(ipo.issue_size_cr)} />
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}

function pct(v: number | null): string {
  return v !== null ? `${parseFloat(v.toFixed(1))}%` : "—";
}
function cr(v: number | null): string {
  return v !== null ? `₹${parseFloat(v.toFixed(1))} Cr` : "—";
}

function Kv({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-line py-2.5 last:border-0">
      <span className="min-w-0 text-[12px] font-semibold text-muted break-words">{label}</span>
      <span className="shrink-0 text-right text-[13px] font-extrabold text-ink break-words">{value}</span>
    </div>
  );
}

function ListBlock({ title, text, tone }: { title: string; text: string | null; tone: "good" | "bad" }) {
  const lines = (text ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink">{title}</p>
      <ul className="mt-2 space-y-2">
        {lines.length === 0 ? (
          <li className="text-[12.5px] text-muted">—</li>
        ) : (
          lines.map((line, i) => (
            <li key={i} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-[#525252]">
              <span
                aria-hidden
                className={`mt-1.5 size-1.5 shrink-0 rounded-full ${tone === "good" ? "bg-[#16a34a]" : "bg-brand"}`}
              />
              <span className="min-w-0 break-words">{line}</span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

/** 5-star rating: full/half/empty fill clip ke saath (value 0-5, null par sab grey). */
function Stars({ value }: { value: number | null }) {
  const v = value ?? 0;
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`${v} / 5`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, v - i));
        return (
          <span key={i} className="relative inline-block h-3.5 w-3.5">
            <StarSvg className="absolute inset-0 text-[#e2d6c2]" />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <StarSvg className="text-cta" />
            </span>
          </span>
        );
      })}
    </span>
  );
}

function StarSvg({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={`h-3.5 w-3.5 ${className ?? ""}`} aria-hidden>
      <path d="M12 2l2.9 6.6 7.1.7-5.4 4.8 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.3l7.1-.7z" />
    </svg>
  );
}
