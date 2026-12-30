"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Ipo } from "@/lib/types";
import { fmtPct, fmtPrice } from "@/lib/format";
import SectionHeading from "./SectionHeading";
import { StatusPill } from "./IpoTable";
import TableSwipeHint from "./TableSwipeHint";

const Gain = ({ v }: { v: number | null }) => (
  <span className={`text-[12px] font-extrabold ${(v ?? 0) >= 0 ? "text-gain" : "text-loss"}`}>{fmtPct(v)}</span>
);

/**
 * Section 8 — Listed IPO Performance: issue vs listing vs current price table.
 */
export default function PerformanceSection({
  ipos,
}: {
  ipos: Ipo[];
  highlights?: { best: Ipo | null; weakest: Ipo | null; mostStable: Ipo | null };
}) {
  const t = useTranslations("one");
  return (
    <section>
      <SectionHeading
        secKey="sec.home.s7"
        title={t("s7t")}
        subtitle={t("s7s")}
        right={
          <Link href="/recently-listed" className="text-[12px] font-extrabold text-brand hover:underline">
            {t("allListed")} →
          </Link>
        }
      />
      <div className="mt-4 card-y overflow-x-auto">
        <table className="tbl-y">
          <thead>
            <tr>
              <th>{t("colName")}</th>
              <th>{t("colIssuePrice")}</th>
              <th>{t("colListingPrice")}</th>
              <th>{t("colListingGain")}</th>
              <th>{t("colCurrent")}</th>
              <th>{t("colGainIssue")}</th>
              <th>{t("colStatus")}</th>
            </tr>
          </thead>
          <tbody>
            {ipos.map((ipo) => (
              <tr key={ipo.id} className="bg-white hover:bg-cream/60">
                <td>
                  <Link href={`/ipo/${ipo.slug}`} className="text-[13px] font-extrabold text-ink hover:text-brand break-words">
                    {ipo.name}
                  </Link>
                </td>
                <td className="text-[12px] font-semibold text-[#333]">{fmtPrice(ipo.perf_issue_price)}</td>
                <td className="text-[12px] font-semibold text-[#333]">{fmtPrice(ipo.perf_listing_price)}</td>
                <td>
                  <Gain v={ipo.perf_listing_gain_pct} />
                </td>
                <td className="text-[12px] font-semibold text-[#333]">{fmtPrice(ipo.perf_current_price)}</td>
                <td>
                  <Gain v={ipo.perf_gain_from_issue_pct} />
                </td>
                <td>
                  <StatusPill status="listed" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Round 11 (mobile): 7-column performance table side me scroll karta he. */}
      <TableSwipeHint label={t("swipeHint")} />
    </section>
  );
}
