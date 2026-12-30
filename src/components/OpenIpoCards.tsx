"use client";

import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Ipo } from "@/lib/types";
import { fmtDateShort, fmtPrice } from "@/lib/format";
import IpoLogo from "./IpoLogo";
import { CategoryBadge } from "./Badges";

/**
 * Home "Open IPO" section: reference-screenshot jaisa card grid — logo + name +
 * open/close dates, category + status pill (Live / Allotment Out), char stats
 * (Offer Price, Lot Size, Subscription, Issue Size), divider aur right-aligned
 * action buttons (View + Apply, ya allotment nikal chuka ho to Check Allotment).
 * Red-yellow-white theme me; data server se aata he (open + allotment-out mainboard IPOs).
 */
export default function OpenIpoCards({ ipos }: { ipos: Ipo[] }) {
  const t = useTranslations("one");
  const locale = useLocale();
  const d = (iso: string | null) => fmtDateShort(iso, locale);

  if (ipos.length === 0) {
    return <div className="card-y p-6 text-center text-[11px] text-muted">{t("noRows")}</div>;
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {ipos.map((ipo) => {
        const live = ipo.status === "open";
        const stats = [
          {
            label: t("cardPrice"),
            value: ipo.price_min !== null ? `${fmtPrice(ipo.price_min)}–${fmtPrice(ipo.price_max)}` : t("tba"),
          },
          { label: t("colLot"), value: ipo.lot_size !== null ? String(ipo.lot_size) : "—" },
          {
            label: t("colSub"),
            value: ipo.sub_total !== null ? `${parseFloat(ipo.sub_total.toFixed(2))}x` : "—",
          },
          {
            label: t("colIssue"),
            value: ipo.issue_size_cr !== null ? `₹${ipo.issue_size_cr} Cr` : "—",
          },
        ];
        return (
          <article key={ipo.id} className="card-y flex flex-col gap-4 p-5">
            <div className="flex flex-wrap items-start gap-3">
              <IpoLogo ipo={ipo} size={44} />
              <div className="min-w-[11rem] flex-1">
                <Link
                  href={`/ipo/${ipo.slug}`}
                  className="text-[15px] font-extrabold leading-snug text-ink break-words hover:text-brand"
                >
                  {ipo.name}
                </Link>
                <p className="mt-0.5 text-[11px] font-semibold text-muted">
                  {ipo.open_date ? `${d(ipo.open_date)} – ${d(ipo.close_date)}` : t("tba")}
                </p>
              </div>
              <div className="flex flex-wrap justify-end gap-1.5 max-sm:w-full max-sm:justify-start">
                <CategoryBadge ipo={ipo} />
                {live ? (
                  <span className="pill-open">
                    <span className="mr-1 inline-block size-1.5 rounded-full bg-current" aria-hidden />
                    {t("cardLive")}
                  </span>
                ) : (
                  <span className="pill-listed">
                    <span className="mr-1 inline-block size-1.5 rounded-full bg-current" aria-hidden />
                    {t("cardAllotOut")}
                  </span>
                )}
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="min-w-0">
                  <dt className="text-[10px] font-bold uppercase tracking-wide text-muted">{s.label}</dt>
                  <dd className="mt-0.5 text-[13px] font-extrabold text-ink break-words">{s.value}</dd>
                </div>
              ))}
            </dl>

            {/* Reference subscription block: headline + QIB/NII/RII bars.
                GMP-free brand rule — right-side meta sirf category note he.
                Bars ka slot unconditional: value null ho to dash + khaali track. */}
            {(() => {
              const cats = [
                { label: t("subQib"), v: ipo.sub_qib },
                { label: t("subNii"), v: ipo.sub_nii },
                { label: t("subRii"), v: ipo.sub_rii },
              ];
              const max = Math.max(1, ...cats.map((c) => c.v ?? 0));
              return (
                <div className="rounded-[10px] border border-line bg-soft px-4 py-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <p className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-[11px] font-extrabold uppercase tracking-wide text-ink">{t("subHead")}</span>
                      <span className="text-[20px] font-extrabold leading-none text-brand">
                        {ipo.sub_total !== null ? `${parseFloat(ipo.sub_total.toFixed(2))}x` : "—"}
                      </span>
                    </p>
                    <p className="text-[10px] font-semibold text-muted">{t("subNote")}</p>
                  </div>
                  <div className="mt-2.5 space-y-1.5">
                    {cats.map((c) => (
                      <div key={c.label} className="flex items-center gap-3">
                        <span className="w-[74px] shrink-0 text-[11px] font-bold text-muted">{c.label}</span>
                        <span className="h-[7px] min-w-0 flex-1 overflow-hidden rounded-full bg-[#f3e3e3]" aria-hidden>
                          <span
                            className="block h-full rounded-full bg-brand"
                            style={{ width: `${c.v === null ? 0 : Math.min(100, (c.v / max) * 100)}%` }}
                          />
                        </span>
                        <span className="w-12 shrink-0 text-right text-[11px] font-extrabold text-ink">
                          {c.v !== null ? `${parseFloat(c.v.toFixed(1))}x` : "—"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div className="mt-auto flex flex-wrap justify-end gap-2 border-t border-line pt-4">
              <Link href={`/ipo/${ipo.slug}`} className="btn-white !px-5 !py-2 !text-[12px]">
                {t("cardView")}
              </Link>
              {live ? (
                <Link href={`/ipo/${ipo.slug}`} className="btn-red !px-5 !py-2 !text-[12px]">
                  {t("cardApply")}
                </Link>
              ) : (
                <Link href="/allotment" className="btn-red !px-5 !py-2 !text-[12px]">
                  {t("checkBtn")}
                </Link>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
