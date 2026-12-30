import type { IpoDetail } from "./types";

/**
 * IPO detail page ke Financials chart ki series definitions — ek hi jagah,
 * server (legend) aur client (chart + tooltip) dono isi ko padhte hain.
 *
 * (Functions ko "use client" file se export karne par wo client reference ban
 * jate hain aur server se call nahi ho sakte — isliye ye pure lib module he.)
 *
 * Labels `messages.ipoDetail.*` keys se aate hain, isliye Admin → Settings →
 * `msg.ipoDetail.finSeries*` se har label 4 locales me override ho jata he.
 */

export type FinRow = NonNullable<IpoDetail["financials"]>[number];

export interface FinSeriesDef {
  key: keyof FinRow;
  /** messages.ipoDetail.* ka key — page ise translate karke label bana deta he. */
  labelKey: string;
  color: string;
}

/** Series order + colors (legend aur chart dono isi se bante hain). */
export const FIN_SERIES: FinSeriesDef[] = [
  { key: "totalAssets", labelKey: "finSeriesAssets", color: "#fca5a5" },
  { key: "totalRevenue", labelKey: "finSeriesRevenue", color: "#dc2626" },
  { key: "pat", labelKey: "finSeriesPat", color: "#facc15" },
  { key: "netWorth", labelKey: "finSeriesNetWorth", color: "#8a6d3b" },
  { key: "reserves", labelKey: "finSeriesReserves", color: "#15803d" },
  { key: "borrowing", labelKey: "finSeriesBorrowing", color: "#7f1d1d" },
];

export interface FinSeriesResolved {
  key: keyof FinRow;
  label: string;
  color: string;
}

/** Series + translated labels (legend aur chart same list use karte hain). */
export function finSeries(td: (key: string) => string): FinSeriesResolved[] {
  return FIN_SERIES.map((s) => ({ key: s.key, label: td(s.labelKey), color: s.color }));
}

/** ₹ Cr value — Indian grouping, 2 decimals (reference: 1,370.71). */
export function fmtCr(v: number): string {
  return v.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
