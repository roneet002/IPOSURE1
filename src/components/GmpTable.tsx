"use client";

import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Ipo } from "@/lib/types";
import { fmtDateShort, fmtPct, fmtPrice } from "@/lib/format";
import SectionHeading from "./SectionHeading";
import { StatusPill } from "./IpoTable";

function Trend({ trend }: { trend: Ipo["trend"] }) {
  const t = useTranslations("one");
  if (trend === "up") return <span className="text-[11px] font-extrabold text-gain">▲ {t("up")}</span>;
  if (trend === "down") return <span className="text-[11px] font-extrabold text-loss">▼ {t("fall")}</span>;
  return <span className="text-[11px] font-bold text-muted">— {t("stable")}</span>;
}

/**
 * Section 4 — IPO GMP Today: table + top-2 GMP cards + "GMP kya hota hai" box.
 */
export default function GmpTable({ ipos, updatedLabel }: { ipos: Ipo[]; updatedLabel?: string }) {
  const t = useTranslations("one");
  const locale = useLocale();
  const d = (iso: string | null) => fmtDateShort(iso, locale);
  const top = [...ipos].filter((i) => i.gmp !== null).sort((a, b) => (b.gmp ?? 0) - (a.gmp ?? 0)).slice(0, 2);

  return (
    <section className="card-y p-5">
      <SectionHeading
        num="4"
        secKey="sec.home.s4"
        title={t("s4t")}
        subtitle={t("s4s")}
        right={
          <Link href="/gmp" className="text-[11px] font-extrabold text-brand hover:underline">
            {t("allGmp")} →
          </Link>
        }
      />
      <div className="mt-4 card-y overflow-x-auto">
        <table className="tbl-y">
          <thead>
            <tr>
              <th>{t("colName")}</th>
              <th>GMP</th>
              <th>{t("colTrend")}</th>
              <th>{t("colPrice")}</th>
              <th>{t("colEst")}</th>
              <th>{t("colDates")}</th>
              <th>{t("colStatus")}</th>
            </tr>
          </thead>
          <tbody>
            {ipos.map((ipo) => (
              <tr key={ipo.id} className="bg-white hover:bg-cream/60">
                <td>
                  <Link href={`/ipo/${ipo.slug}`} className="text-[12px] font-extrabold text-ink hover:text-brand break-words">
                    {ipo.name}
                  </Link>
                </td>
                <td className="text-[12px] font-extrabold text-ink">₹{ipo.gmp ?? "—"}</td>
                <td>
                  <Trend trend={ipo.trend} />
                </td>
                <td className="text-[11px] font-semibold text-[#333]">
                  {ipo.price_min !== null ? `${fmtPrice(ipo.price_min)} – ${fmtPrice(ipo.price_max)}` : "TBA"}
                </td>
                <td className={`text-[11px] font-extrabold ${(ipo.est_listing_gain_pct ?? 0) >= 0 ? "text-gain" : "text-loss"}`}>
                  {ipo.est_listing_gain_pct !== null ? fmtPct(ipo.est_listing_gain_pct) : "—"}
                </td>
                <td className="text-[11px] font-semibold text-[#333]">{ipo.open_date ? `${d(ipo.open_date)} – ${d(ipo.close_date)}` : "—"}</td>
                <td>
                  <StatusPill status={ipo.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {updatedLabel && <p className="mt-2 text-[9px] font-semibold text-muted">{updatedLabel}</p>}

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {top.map((ipo, i) => (
          <div key={ipo.id} className="card-y p-4">
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-[9px] font-extrabold tracking-wide ${
                i === 0 ? "bg-brand text-white" : "bg-cta text-[#3d2f00]"
              }`}
            >
              {i === 0 ? t("topGmp") : "GMP"}
            </span>
            <p className="mt-2 text-[13px] font-extrabold text-ink">
              {ipo.name} — ₹{ipo.gmp}
            </p>
            <p className="mt-0.5 text-[12px] font-extrabold text-gain">{fmtPct(ipo.est_listing_gain_pct)} {t("expected")}</p>
            <span className="bar-track mt-2">
              <span
                className={`bar-fill ${i === 0 ? "bg-brand" : "bg-gain"}`}
                style={{ width: `${Math.min((ipo.est_listing_gain_pct ?? 0) / 30, 1) * 100}%` }}
              />
            </span>
          </div>
        ))}
        <div className="rounded-md border border-cline bg-cream p-3">
          <p className="text-[10px] leading-relaxed text-[#6b5b2a]">{t("gmpWhat")}</p>
          <Link href="/gmp-guide" className="btn-yellow mt-2 !px-3 !py-1.5 !text-[10px]">
            {t("gmpSamjho")} →
          </Link>
        </div>
      </div>
    </section>
  );
}
