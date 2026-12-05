"use client";

import { useMemo, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Ipo } from "@/lib/types";
import { fmtDateShort } from "@/lib/format";
import SectionHeading from "./SectionHeading";
import IpoTable from "./IpoTable";

interface Props {
  heroTitle: string;
  heroSubtitle: string;
  stats: { open: number; upcoming: number; listed: number; issueCr: number };
  mainboard: Ipo[];
  open: Ipo[];
  upcoming: Ipo[];
  trending: Ipo[];
  highlight: Ipo | null;
}

/**
 * Hero (cream band + search card) + numbered sections 1-3.
 * Search state yahan rehta he taaki teeno tables filter ho sakein.
 */
export default function HomeClient({ heroTitle, heroSubtitle, stats, mainboard, open, upcoming, trending, highlight }: Props) {
  const t = useTranslations("one");
  const locale = useLocale();
  const [q, setQ] = useState("");

  const filt = (rows: Ipo[]) => (q.trim() ? rows.filter((r) => r.name.toLowerCase().includes(q.trim().toLowerCase())) : rows);
  const m = useMemo(() => filt(mainboard), [q, mainboard]); // eslint-disable-line react-hooks/exhaustive-deps
  const o = useMemo(() => filt(open), [q, open]); // eslint-disable-line react-hooks/exhaustive-deps
  const u = useMemo(() => filt(upcoming), [q, upcoming]); // eslint-disable-line react-hooks/exhaustive-deps
  const d = (iso: string | null) => fmtDateShort(iso, locale);

  const cards = [
    { n: String(stats.open), label: t("statOpen"), sub: t("statOpenSub") },
    { n: String(stats.upcoming), label: t("statUpcoming"), sub: t("statUpSub") },
    { n: String(stats.listed), label: t("statListed"), sub: t("statListedSub") },
    { n: `₹${stats.issueCr.toLocaleString("en-IN")} Cr`, label: t("statCr"), sub: t("statCrSub") },
  ];

  return (
    <>
      {/* ============ HERO ============ */}
      <section className="border-b border-cline bg-cream">
        <div className="container-site grid items-start gap-8 py-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3 py-1 text-[10px] font-extrabold tracking-wide text-white">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-cta" aria-hidden />
              {t("badge")}
            </span>
            <h1 className="mt-4 text-[clamp(1.9rem,3.4vw,2.9rem)] font-extrabold leading-[1.15] tracking-tight text-ink break-words">
              {heroTitle}
              <br />
              {t("h1l2")} <span className="text-brand">{t("h1l2b")}</span>
              <br />
              <span className="text-brand">{t("h1l3")}</span>
            </h1>
            <p className="mt-4 max-w-xl text-[12px] leading-relaxed text-muted">{heroSubtitle}</p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {cards.map((c) => (
                <div key={c.label} className="card-y p-3">
                  <p className="text-[19px] font-extrabold text-ink">{c.n}</p>
                  <p className="text-[11px] font-extrabold text-[#333]">{c.label}</p>
                  <p className="mt-0.5 text-[9px] text-muted">{c.sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* search card */}
          <div className="card-y !border-2 !border-cta p-4">
            <p className="flex items-center gap-1.5 text-[13px] font-extrabold text-ink">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2f6fed" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              {t("searchTitle")}
            </p>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("searchPh")}
              className="mt-3 w-full rounded-md border border-cline bg-white px-3 py-2 text-[12px] font-semibold text-ink outline-none placeholder:text-[#9a9a9a] focus:border-cta"
            />
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => document.getElementById("sec-1")?.scrollIntoView({ behavior: "smooth" })} className="btn-red flex-1 cursor-pointer">
                {t("searchBtn")}
              </button>
              <Link href="/gmp" className="btn-yellow">
                {t("gmpToday")}
              </Link>
            </div>
            <p className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-muted">
              {t("trending")}
              {trending.map((ip) => (
                <button key={ip.id} type="button" onClick={() => setQ(ip.name)} className="chip-yellow cursor-pointer hover:bg-[#ffe9a8]">
                  {ip.name}
                </button>
              ))}
            </p>
            {highlight && (
              <div className="mt-3 rounded-md border border-cline bg-cream p-3">
                <p className="flex items-center gap-1 text-[11px] font-extrabold text-brand">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M12 3 2 20h20L12 3z" />
                    <path d="M12 10v4" />
                    <path d="M12 17.5v.5" />
                  </svg>
                  {t("highlight")}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[#333]">
                  {highlight.name} GMP: ₹{highlight.gmp} | +{highlight.est_listing_gain_pct?.toFixed(1)}% | {t("allotWord")} {d(highlight.allotment_date)} • {t("listWord")} {d(highlight.listing_date)}
                </p>
                <Link href={`/ipo/${highlight.slug}`} className="mt-1.5 inline-block text-[11px] font-extrabold text-brand hover:underline">
                  {t("viewFull")} →
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ============ SECTIONS 1-3 ============ */}
      <div className="container-site space-y-6 py-8">
        <section id="sec-1" className="card-y p-5">
          <SectionHeading
            num="1"
            secKey="sec.home.s1"
            title={t("s1t")}
            subtitle={t("s1s")}
            right={
              <Link href="/open-ipos" className="text-[11px] font-extrabold text-brand hover:underline">
                {t("viewAll")} →
              </Link>
            }
          />
          <div className="mt-4">
            <IpoTable rows={m} />
          </div>
        </section>

        <section className="card-y p-5">
          <SectionHeading
            num="2"
            secKey="sec.home.s2"
            title={t("s2t")}
            subtitle={t("s2s")}
            right={
              <Link href="/open-ipos" className="text-[11px] font-extrabold text-brand hover:underline">
                {t("allOpen")} →
              </Link>
            }
          />
          <div className="mt-4">
            <IpoTable rows={o} />
          </div>
        </section>

        <section className="card-y p-5">
          <SectionHeading
            num="3"
            secKey="sec.home.s3"
            title={t("s3t")}
            subtitle={t("s3s")}
            right={
              <Link href="/upcoming-ipos" className="text-[11px] font-extrabold text-brand hover:underline">
                {t("allUpcoming")} →
              </Link>
            }
          />
          <div className="mt-4">
            <IpoTable rows={u} />
          </div>
        </section>
      </div>
    </>
  );
}
