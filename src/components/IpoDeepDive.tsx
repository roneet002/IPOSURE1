"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Ipo, IpoDetail } from "@/lib/types";
import { fmtDateShort, fmtPrice } from "@/lib/format";
import SectionHeading from "./SectionHeading";
import RichContent from "./RichContent";
import { Pie } from "./IpoDetailBlocks";
import TableSwipeHint from "./TableSwipeHint";

/**
 * Home "IPO Deep-Dive" section (reference screenshot 2): open IPO selector pills
 * (AAJ BAND badge jab close date today ho), meta row (industry · dates, price band,
 * subscription, star rating), aur andar 9 tabs — Objective of the IPO / About /
 * Subscription / Financials / Strengths vs Risks / Valuation / Reservation / Peers /
 * Promoters.
 *
 * Pehle 4 tabs `ipos` ke deep-dive columns se bharte hain; naye tabs
 * `ipos.detail_json` (Admin → IPOs → Edit → "IPO Detail Page") se aate hain, wahi
 * data jo IPO detail page par full width me dikhta he. Rule same:
 *   - slot DB-driven, value missing ho to dash (slot kabhi hide nahi karte);
 *   - GMP-free brand rule — koi GMP/gray-market figure nahi;
 *   - Round 10: home section teaser he, isliye har tab me data 4-5 line tak capped
 *     he aur niche "View Details" button jo detail page ke USI block anchor par
 *     le jata he (`DD_ANCHOR`).
 * Round 14: "Objective of the IPO" pehla (default) tab — `detail.objectives` +
 * issue-size split; purana "Objectives" tab ab "Promoters" (promoter detail),
 * isliye do tabs me ek hi data dobara nahi dikhta.
 */
type Tab = "objective" | "about" | "sub" | "fin" | "sr" | "val" | "res" | "peers" | "obj";

/**
 * Har tab ka "View Details" button IPO detail page ke USI block par landing karta he
 * (anchor ids `src/components/IpoDetailBlocks.tsx` + detail page se neeche).
 */
const DD_ANCHOR: Record<Tab, string> = {
  objective: "objective",
  about: "about",
  sub: "subscription",
  fin: "financials",
  sr: "strengths-risks",
  val: "valuations",
  res: "reservation",
  peers: "peers",
  obj: "promoters",
};

/** Home section compact rakhne ka cap — poora data detail page par he. */
const LINE_CAP = 3;

export default function IpoDeepDive({ ipos, today }: { ipos: Ipo[]; today: string }) {
  const t = useTranslations("one");
  const tt = useTranslations();
  const locale = useLocale();
  const [sel, setSel] = useState(0);
  const [tab, setTab] = useState<Tab>("objective");
  const d = (iso: string | null) => fmtDateShort(iso, locale);
  /** Detail-blocks (Pie/tables) ke liye ipoDetail.* translator. */
  const td = (key: string, values?: Record<string, string | number>) => tt(`ipoDetail.${key}`, values);

  const ipo = ipos[Math.min(sel, ipos.length - 1)] ?? null;
  const detail: IpoDetail | null = ipo?.detail ?? null;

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
                  setTab("objective");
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
                  ["objective", t("ddTabObjective")],
                  ["about", t("ddTabAbout")],
                  ["sub", t("ddTabSub")],
                  ["fin", t("ddTabFin")],
                  ["sr", t("ddTabSr")],
                  ["val", t("ddTabVal")],
                  ["res", t("ddTabRes")],
                  ["peers", t("ddTabPeers")],
                  ["obj", t("ddPromoters")],
                ] as [Tab, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  aria-pressed={tab === key}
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
              {tab === "objective" && (
                <>
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink">{td("objectiveTitle")}</p>
                    <ul className="mt-2 space-y-2">
                      {(detail?.objectives ?? []).length === 0 ? (
                        <li className="text-[12.5px] text-muted">—</li>
                      ) : (
                        (detail?.objectives ?? []).slice(0, LINE_CAP).map((o, i) => (
                          <li key={i} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-[#525252]">
                            <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand" />
                            <span className="min-w-0 break-words">{o}</span>
                          </li>
                        ))
                      )}
                    </ul>
                    <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-muted break-words">
                      {td("objectiveNote")}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink">{t("ddObjHead")}</p>
                    <div className="mt-1">
                      <Kv label={t("ddIssueSize")} value={cr(ipo.issue_size_cr)} />
                      <Kv label={t("ddFresh")} value={cr(ipo.fresh_issue_cr)} />
                      <Kv label={t("ddOfs")} value={cr(ipo.ofs_cr)} />
                    </div>
                  </div>
                </>
              )}

              {tab === "about" && (
                <>
                  <div className="min-w-0 text-[13px] leading-relaxed text-[#525252]">
                    {/* 4-5 line cap — poori company detail `/ipo/<slug>#about` par he */}
                    <div className="line-clamp-5">
                      <RichContent html={ipo.about} />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <Kv label={t("ddPromoterPre")} value={pct(ipo.promoter_pre)} />
                    <Kv label={t("ddPromoterPost")} value={pct(ipo.promoter_post)} />
                    <Kv label={t("ddFresh")} value={cr(ipo.fresh_issue_cr)} />
                    <Kv label={t("ddOfs")} value={cr(ipo.ofs_cr)} />
                    <Kv label={t("ddRegistrar")} value={ipo.registrar ?? "—"} />
                  </div>
                </>
              )}

              {tab === "sub" && (
                <>
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink">{t("ddSubHead")}</p>
                    <SubBars rows={(detail?.subscription ?? []).slice(0, 4)} />
                    {detail?.subscriptionNote ? (
                      <p className="mt-3 line-clamp-3 text-[11.5px] leading-relaxed text-muted break-words">
                        {detail.subscriptionNote}
                      </p>
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink">{t("ddStatusHead")}</p>
                    <div className="mt-1">
                      <Kv label={t("subHead")} value={x(ipo.sub_total)} />
                      <Kv label="QIB" value={x(ipo.sub_qib)} />
                      <Kv label="NII" value={x(ipo.sub_nii)} />
                      <Kv label="RII" value={x(ipo.sub_rii)} />
                    </div>
                    {detail?.statusNote ? (
                      <p className="mt-2 line-clamp-3 text-[11.5px] leading-relaxed text-muted break-words">{detail.statusNote}</p>
                    ) : null}
                  </div>
                </>
              )}

              {tab === "fin" && (
                <>
                  <div className="min-w-0">
                    <p className="text-[13px] leading-relaxed text-[#525252]">
                      {t("ddFinNote", {
                        revenue: crNum(ipo.revenue_cr),
                        profit: crNum(ipo.profit_cr),
                        margin: pctOf(ipo.revenue_cr, ipo.profit_cr),
                      })}
                    </p>
                    <FinTable rows={(detail?.financials ?? []).slice(-3)} td={td} />
                  </div>
                  <div className="min-w-0">
                    <Kv label={t("ddRevenue")} value={cr(ipo.revenue_cr)} />
                    <Kv label={t("ddProfit")} value={cr(ipo.profit_cr)} />
                    <Kv label={t("ddMargin")} value={pctOf(ipo.revenue_cr, ipo.profit_cr)} />
                    <Kv label={t("ddIssueSize")} value={cr(ipo.issue_size_cr)} />
                  </div>
                </>
              )}

              {tab === "sr" && (
                <>
                  <ListBlock title={t("ddStrengths")} text={ipo.strengths} tone="good" limit={LINE_CAP} />
                  <ListBlock title={t("ddRisks")} text={ipo.risks} tone="bad" limit={LINE_CAP} />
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
                    <Kv label={t("ddLot")} value={ipo.lot_size !== null ? String(ipo.lot_size) : "—"} />
                    <ValGroups detail={detail} />
                  </div>
                </>
              )}

              {tab === "res" && (
                <>
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink">{t("ddResHead")}</p>
                    {detail?.reservationIntro ? (
                      <p className="mt-1.5 line-clamp-3 text-[12.5px] leading-relaxed text-muted break-words">
                        {detail.reservationIntro}
                      </p>
                    ) : null}
                    <div className="mt-1">
                      <Kv label={t("ddMinInv")} value={minInvestment(ipo)} />
                      <Kv label={t("ddFaceValue")} value={kvValue(detail, "Face value") ?? "—"} />
                      <Kv label={t("ddRetailPortion")} value={kvValue(detail, "Retail portion") ?? "—"} />
                    </div>
                    {/* Lot ladder yahan se hataya (round 10) — detail page ka #reservation/#lots poora table he. */}
                  </div>
                  <div className="min-w-0">
                    {detail?.reservation?.length ? (
                      <Pie
                        td={td}
                        slices={detail.reservation
                          .filter((r) => !r.indent && (r.percent ?? 0) > 0)
                          .map((r) => ({ label: r.category, percent: r.percent ?? 0 }))}
                      />
                    ) : (
                      <p className="text-[12.5px] text-muted">—</p>
                    )}
                  </div>
                </>
              )}

              {tab === "peers" && (
                <>
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink">{t("ddPeersHead")}</p>
                    <PeersTable rows={(detail?.peers ?? []).slice(0, 3)} td={td} />
                  </div>
                  <div className="min-w-0">
                    <Kv label={t("ddRegistrar")} value={ipo.registrar ?? "—"} />
                    <Kv label={t("ddIndustry")} value={ipo.industry ?? "—"} />
                    <Kv label={t("ddListing")} value={ipo.listing_date ? d(ipo.listing_date) : "—"} />
                    <Kv label={t("ddRating")} value={ipo.rating !== null ? `${parseFloat(ipo.rating.toFixed(1))}/5` : "—"} />
                    <p className="mt-2 text-[11.5px] leading-relaxed text-muted break-words">{td("peersNote")}</p>
                  </div>
                </>
              )}

              {tab === "obj" && (
                <>
                  {/* Round 14: objectives ab naye "Objective of the IPO" tab me — yahan sirf promoters. */}
                  <div className="min-w-0">
                    <p className="text-[11px] font-extrabold uppercase tracking-wide text-ink">{t("ddPromoters")}</p>
                    <p className="mt-2 line-clamp-5 text-[12.5px] leading-relaxed text-[#525252] break-words">
                      {detail?.promotersText ?? "—"}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <div className="mt-1">
                      <Kv label={t("ddPromoterPre")} value={detail?.promoterPre ?? pct(ipo.promoter_pre)} />
                      <Kv label={t("ddPromoterPost")} value={detail?.promoterPost ?? pct(ipo.promoter_post)} />
                      <Kv label={t("ddRegistrar")} value={ipo.registrar ?? "—"} />
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-4">
              {/* Round 10: data 4-5 line cap — poora block detail page ke usi section me. */}
              <Link href={`/ipo/${ipo.slug}#${DD_ANCHOR[tab]}`} className="btn-red !px-5 !py-2 !text-[12px]">
                {t("viewDetails")} →
              </Link>
              <Link href={`/ipo/${ipo.slug}`} className="text-[12.5px] font-bold text-brand hover:underline">
                {t("ddFullDetails")} →
              </Link>
            </div>
          </div>
        </>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ tiny bits */

function pct(v: number | null): string {
  return v !== null ? `${parseFloat(v.toFixed(1))}%` : "—";
}
function cr(v: number | null): string {
  return v !== null ? `₹${parseFloat(v.toFixed(1))} Cr` : "—";
}
/** Sirf number ("310.2") — ddFinNote ke chaaron locales me ₹ + Cr message me pehle se he. */
function crNum(v: number | null): string {
  return v !== null ? String(parseFloat(v.toFixed(1))) : "—";
}
/** Subscription multiple, trailing zeros cut (2.00 -> 2). */
function x(v: number | null): string {
  return v !== null ? `${parseFloat(v.toFixed(2))}×` : "—";
}
function pctOf(rev: number | null, prof: number | null): string {
  return rev !== null && prof !== null && rev > 0 ? `${((prof / rev) * 100).toFixed(1)}%` : "—";
}
function minInvestment(ipo: Ipo): string {
  const v = ipo.lot_size && ipo.price_max ? Math.round(ipo.lot_size * ipo.price_max) : null;
  return v !== null ? `${fmtPrice(v)} (${ipo.lot_size} ${ipo.lot_size === 1 ? "share" : "shares"})` : "—";
}
/** "IPO Details" KV list se value uthata he (face value / retail portion). */
function kvValue(detail: IpoDetail | null, label: string): string | undefined {
  return detail?.keyValues?.find((r) => r.label.toLowerCase() === label.toLowerCase())?.value;
}

function Kv({ label, value }: { label: string; value: string }) {
  return (
    <div className="kv-row">
      <span className="kv-k text-[12px] font-semibold text-muted">{label}</span>
      <span className="kv-v text-[13px] font-extrabold text-ink">{value}</span>
    </div>
  );
}

/** Category-wise subscription multiples — compact bars (max value = full width). */
function SubBars({ rows }: { rows: { category: string; times: string }[] }) {
  if (!rows.length) return <p className="mt-2 text-[12.5px] text-muted">—</p>;
  const max = rows.reduce((m, r) => Math.max(m, parseFloat(r.times) || 0), 0) || 1;
  return (
    <ul className="mt-2 space-y-2">
      {rows.map((r) => {
        const v = parseFloat(r.times) || 0;
        const isTotal = r.category === "Total";
        return (
          <li key={r.category} className="min-w-0">
            <div className="flex items-baseline justify-between gap-3 text-[12px]">
              <span className={`min-w-0 flex-1 break-words ${isTotal ? "font-extrabold text-ink" : "font-semibold text-muted"}`}>
                {r.category}
              </span>
              <span className={`shrink-0 max-w-[40%] break-words font-extrabold ${isTotal ? "text-brand" : "text-ink"}`}>{r.times}</span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-soft">
              <div
                className={`h-full rounded-full ${isTotal ? "bg-brand" : "bg-cta"}`}
                style={{ width: `${Math.max(2, (v / max) * 100)}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Financials (In Crs.) — compact period table (grouped bar chart detail page par). */
function FinTable({
  rows,
  td,
}: {
  rows: NonNullable<IpoDetail["financials"]>;
  td: (key: string, values?: Record<string, string | number>) => string;
}) {
  if (!rows.length) return null;
  const cols: [keyof NonNullable<IpoDetail["financials"]>[number], string][] = [
    ["totalAssets", "Total Assets"],
    ["totalRevenue", "Revenue"],
    ["pat", "PAT"],
    ["netWorth", "Net Worth"],
    ["reserves", "Reserves"],
    ["borrowing", "Borrowing"],
  ];
  return (
    <div className="mt-4 overflow-x-auto">
      <table className="tbl-y text-[11.5px]">
        <caption className="mt-1 text-left text-[11px] font-semibold text-muted">{td("finUnit")}</caption>
        <thead>
          <tr className="bg-soft">
            <th className="px-2 py-1.5 text-left font-bold uppercase tracking-wide text-goldink whitespace-nowrap">
              {td("colAsOn")}
            </th>
            {cols.map(([, h]) => (
              <th key={h} className="px-2 py-1.5 text-right font-bold uppercase tracking-wide text-goldink whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.period} className="border-t border-line">
              <td className="px-2 py-1.5 font-bold text-ink whitespace-nowrap">{r.period}</td>
              {cols.map(([k]) => (
                <td key={String(k)} className="px-2 py-1.5 text-right text-[#525252] whitespace-nowrap">
                  {Number(r[k]).toLocaleString("en-IN", { maximumFractionDigits: 1 })}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <TableSwipeHint label={td("swipeHint")} />
    </div>
  );
}

/** Valuations ke groups (Earnings / Returns / Fundamentals) — compact Kv rows. */
function ValGroups({ detail }: { detail: IpoDetail | null }) {
  const groups = detail?.valuations;
  if (!groups) return null;
  const all = [...groups.earnings, ...groups.returns, ...groups.fundamentals].slice(0, 3);
  if (!all.length) return null;
  return (
    <div className="mt-1">
      {all.map((r) => (
        <Kv key={r.label} label={r.label} value={r.value} />
      ))}
    </div>
  );
}

/** Peers comparison — compact table (full table + self row detail page par). */
function PeersTable({
  rows,
  td,
}: {
  rows: NonNullable<IpoDetail["peers"]>;
  td: (key: string, values?: Record<string, string | number>) => string;
}) {
  if (!rows.length) return <p className="mt-2 text-[12.5px] text-muted">—</p>;
  const heads = [td("colPb"), td("colPe"), td("colRonw"), td("colRevenue")];
  return (
    <div className="mt-2 overflow-x-auto">
      <table className="tbl-y text-[11.5px]">
        <thead>
          <tr className="bg-soft">
            <th className="px-2 py-1.5 text-left font-bold uppercase tracking-wide text-goldink">—</th>
            {heads.map((h) => (
              <th key={h} className="px-2 py-1.5 text-right font-bold uppercase tracking-wide text-goldink whitespace-nowrap">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-t border-line">
              <td className="px-2 py-1.5 font-bold text-ink break-words">{r.name}</td>
              {[r.pb, r.pe, r.ronw, r.revenue].map((v, i) => (
                <td key={i} className="px-2 py-1.5 text-right text-[#525252] whitespace-nowrap">
                  {v || "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <TableSwipeHint label={td("swipeHint")} />
    </div>
  );
}

/** Strengths / Risks bullet block — `limit` se home section 4-5 line me rehta he. */
function ListBlock({
  title,
  text,
  tone,
  limit = 5,
}: {
  title: string;
  text: string | null;
  tone: "good" | "bad";
  limit?: number;
}) {
  const lines = (text ?? "").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, limit);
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
