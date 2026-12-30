"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Ipo } from "@/lib/types";
import { fmtDateShort, fmtPrice } from "@/lib/format";
import TableSwipeHint from "./TableSwipeHint";

export function StatusPill({ status }: { status: Ipo["status"] }) {
  const t = useTranslations("badges");
  if (status === "open") return <span className="pill-open">{t("open")}</span>;
  if (status === "upcoming") return <span className="pill-upcoming">{t("upcoming")}</span>;
  if (status === "listed") return <span className="pill-listed">{t("listed")}</span>;
  return <span className="pill-upcoming">{t("closed")}</span>;
}

export function NotifyButton({ slug }: { slug: string }) {
  const t = useTranslations("one");
  const [on, setOn] = useState(false);
  useEffect(() => {
    try {
      setOn(localStorage.getItem(`remind:${slug}`) === "1");
    } catch {
      /* storage unavailable */
    }
  }, [slug]);
  const toggle = () => {
    const next = !on;
    setOn(next);
    try {
      localStorage.setItem(`remind:${slug}`, next ? "1" : "0");
    } catch {
      /* storage unavailable */
    }
  };
  return (
    <button type="button" onClick={toggle} className={on ? "chip-green !py-2 !px-4 cursor-pointer" : "btn-yellow cursor-pointer"}>
      {on ? t("notified") : t("notify")}
    </button>
  );
}

/**
 * Red-yellow-white IPO table (design sections 1/2/3 ke jaisa).
 * Open/closed rows par "Details", upcoming rows par "Notify Me".
 */
export default function IpoTable({ rows }: { rows: Ipo[] }) {
  const t = useTranslations("one");
  const locale = useLocale();
  const d = (iso: string | null) => fmtDateShort(iso, locale);

  return (
    <>
      <div className="card-y overflow-x-auto">
        <table className="tbl-y">
        <thead>
          <tr>
            <th>{t("colName")}</th>
            <th>{t("colOpenClose")}</th>
            <th>{t("colPrice")}</th>
            <th>{t("colLot")}</th>
            <th>{t("colIssue")}</th>
            <th>{t("colSub")}</th>
            <th>{t("colStatus")}</th>
            <th aria-label="action" />
          </tr>
        </thead>
        <tbody>
          {rows.map((ipo) => (
            <tr key={ipo.id} className="bg-white hover:bg-cream/60">
              <td>
                <Link href={`/ipo/${ipo.slug}`} className="text-[13px] font-extrabold text-ink hover:text-brand break-words">
                  {ipo.name}
                </Link>
                <p className="text-[10px] text-muted">
                  {ipo.industry ?? "—"} • {ipo.category === "sme" ? "SME" : "Mainboard"} • BSE/NSE
                </p>
              </td>
              <td className="text-[12px] font-semibold text-[#333]">
                {ipo.open_date ? `${d(ipo.open_date)} – ${d(ipo.close_date)}` : t("tba")}
              </td>
              <td className="text-[12px] font-extrabold text-ink">
                {ipo.price_min !== null ? `${fmtPrice(ipo.price_min)} – ${fmtPrice(ipo.price_max)}` : t("tbaFull")}
              </td>
              <td className="text-[12px] font-semibold text-[#333]">
                {ipo.lot_size ?? "—"}
                {ipo.lot_size !== null && ipo.price_max !== null && (
                  <span className="block text-[10px] font-normal text-muted">₹{(ipo.lot_size * ipo.price_max).toLocaleString("en-IN")}</span>
                )}
              </td>
              <td className="text-[12px] font-semibold text-[#333]">{ipo.issue_size_cr !== null ? `₹${ipo.issue_size_cr} Cr` : "—"}</td>
              <td>
                {ipo.sub_total !== null ? (
                  <>
                    <span className="text-[12px] font-extrabold text-ink">{ipo.sub_total.toFixed(2)}x</span>
                    <span className="block text-[11px] font-bold text-gain">
                      QIB {ipo.sub_qib?.toFixed(1) ?? "—"}x • RII {ipo.sub_rii?.toFixed(1) ?? "—"}x
                    </span>
                  </>
                ) : (
                  <span className="text-[12px] text-muted">—</span>
                )}
              </td>
              <td>
                <StatusPill status={ipo.status} />
              </td>
              <td className="text-right">
                {ipo.status === "upcoming" ? (
                  <NotifyButton slug={ipo.slug} />
                ) : (
                  <Link href={`/ipo/${ipo.slug}`} className="btn-red !px-5 !py-2 !text-[12px]">
                    {t("details")} →
                  </Link>
                )}
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={8} className="!py-6 text-center text-[11px] text-muted">
                {t("noRows")}
              </td>
            </tr>
          )}
        </tbody>
      </table>
      </div>
      {/* Round 11 (mobile): 8 columns phone me fit nahi hote — scroll hint sirf tab
          dikhta he jab table sach me side me khinchta he. */}
      <TableSwipeHint label={t("swipeHint")} />
    </>
  );
}
