"use client";

import { useMemo, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Ipo } from "@/lib/types";
import { isHidden, visibleOn } from "@/lib/surfaces";
import { fmtDateShort } from "@/lib/format";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { useSectionHidden } from "./SettingsContext";
import SectionHeading from "./SectionHeading";
import IpoTable from "./IpoTable";
import OpenIpoCards from "./OpenIpoCards";
import IpoDeepDive from "./IpoDeepDive";

interface Props {
  heroTitle: string;
  heroSubtitle: string;
  stats: {
    openNow: number;
    topSub: { value: number | null; ipo: string | null };
    bestListing: { value: number | null; ipo: string | null };
    largestIssue: { value: number | null; ipo: string | null };
  };
  mainboard: Ipo[];
  open: Ipo[];
  upcoming: Ipo[];
  trending: Ipo[];
  highlight: Ipo | null;
  /** Close ho chuke par allotment out — open cards grid me Live cards ke saath. */
  allotted: Ipo[];
  /** Today (IST key) — deep-dive ke "AAJ BAND" badge ke liye server se. */
  today: string;
}

/**
 * Hero (cream band + search card) + numbered sections 1-3.
 * Search state yahan rehta he taaki teeno tables filter ho sakein.
 */
export default function HomeClient({ heroTitle, heroSubtitle, stats, mainboard, open, upcoming, trending, highlight, allotted, today }: Props) {
  const t = useTranslations("one");
  const locale = useLocale();
  const [q, setQ] = useState("");
  // Debounce: teeno tables har keystroke par re-filter na hon
  const dq = useDebouncedValue(q, 200);

  const filt = (rows: Ipo[]) => (dq.trim() ? rows.filter((r) => r.name.toLowerCase().includes(dq.trim().toLowerCase())) : rows);
  const m = useMemo(() => filt(visibleOn(mainboard, "home", "mainboard")), [dq, mainboard]); // eslint-disable-line react-hooks/exhaustive-deps
  const u = useMemo(() => filt(visibleOn(upcoming, "home", "upcoming")), [dq, upcoming]); // eslint-disable-line react-hooks/exhaustive-deps
  const d = (iso: string | null) => fmtDateShort(iso, locale);

  // Admin → Settings → Page Sections: `sec.home.<id>.show` = 0 likhne par wo section home par nahi dikhega.
  const hideOpen = useSectionHidden("sec.home.s2");
  const hideDeepDive = useSectionHidden("sec.home.dd");
  const hideMainboard = useSectionHidden("sec.home.s1");
  const hideUpcoming = useSectionHidden("sec.home.s3");

  /**
   * "Kahan dikhega" (admin → IPOs → Edit block 0) — home ke har section me se us section ke
   * liye chhupe hue IPO filter ho jaate he. `detail` IPO row ke sath aata he, isliye client
   * side par bhi filter ho jata he.
   */
  const pool = useMemo(() => [...open, ...allotted].sort((a, b) => (a.open_date ?? "").localeCompare(b.open_date ?? "")), [open, allotted]);
  const openCards = visibleOn(pool, "home", "open");
  const deepDive = visibleOn(pool, "home", "deepdive");
  const heroTrending = visibleOn(trending, "home", "hero");
  const heroHighlight = highlight && !isHidden(highlight.detail, "home", "hero") ? highlight : null;

  const s = stats;
  const cards = [
    { n: String(s.openNow), label: t("statOpenNow"), sub: t("statOpenNowSub") },
    {
      n: s.topSub.value !== null ? `${s.topSub.value.toFixed(2)}×` : "—",
      label: t("statTopSub"),
      sub: s.topSub.ipo ?? t("statTopSubSub"),
    },
    {
      n: s.bestListing.value !== null ? `${s.bestListing.value >= 0 ? "+" : ""}${s.bestListing.value.toFixed(2)}%` : "—",
      label: t("statBestListing"),
      sub: s.bestListing.ipo ?? t("statBestListingSub"),
    },
    {
      n: s.largestIssue.value !== null ? `₹${Math.round(s.largestIssue.value)} Cr` : "—",
      label: t("statLargestIssue"),
      sub: s.largestIssue.ipo ?? t("statLargestIssueSub"),
    },
  ];

  return (
    <>
      {/* ============ HERO ============ */}
      <section className="border-b border-cline bg-cream">
        <div className="container-site grid items-start gap-8 py-10 lg:grid-cols-[1.8fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-[11px] font-extrabold tracking-wide text-white">
              <span aria-hidden>★</span>
              {t("badge")}
            </span>
            <h1 className="mt-4 text-[clamp(1.7rem,2.7vw,2.15rem)] font-extrabold leading-[1.15] tracking-tight text-ink break-words">
              {heroTitle}
              <br />
              <span className="text-brand">{t("h1l2")}</span> <span className="text-[#ca8a04]">{t("h1l2b")}</span>
              <br />
              {t("h1l3")}
            </h1>
            <p className="mt-4 max-w-xl text-[13px] leading-relaxed text-[#525252]">{heroSubtitle}</p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {cards.map((c) => (
                <div key={c.label} className="rounded-[10px] border border-cta bg-white p-3.5">
                  <p className="flex flex-wrap items-baseline gap-x-1.5">
                    <span className="text-[19px] font-extrabold text-ink">{c.n}</span>
                    <span className="text-[15px] font-extrabold text-ink">{c.label}</span>
                  </p>
                  <p className="mt-1 text-[11px] text-muted">{c.sub}</p>
                </div>
              ))}
            </div>
          </div>

          {/* search card */}
          <div className="card-y !border-2 !border-cta p-4">
            <p className="flex items-center gap-1.5 text-[14px] font-bold text-ink">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#2f6fed" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              {t("searchTitle")}
            </p>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("searchPh")}
              className="mt-3 w-full rounded-md border border-[#e4e4e7] bg-white px-3 py-2 text-[12px] font-semibold text-ink outline-none placeholder:text-[#9a9a9a] focus:border-cta"
            />
            <div className="mt-3 flex gap-2">
              <button type="button" onClick={() => document.getElementById("sec-1")?.scrollIntoView({ behavior: "smooth" })} className="btn-red flex-1 cursor-pointer">
                {t("searchBtn")}
              </button>
              <Link href="/performance" className="btn-yellow">
                {t("listingPerf")}
              </Link>
            </div>
            <p className="mt-3 flex flex-wrap items-center gap-2">
              {heroTrending.map((ip, i) => (
                <button key={ip.id} type="button" onClick={() => setQ(ip.name)} className="chip-trend cursor-pointer hover:bg-[#fdf3c0]">
                  {i === 0 && <span className="font-extrabold text-[#111]">{t("trending")}</span>}
                  {ip.name}
                </button>
              ))}
            </p>
            {heroHighlight && (
              <div className="mt-3 rounded-[10px] border border-cline bg-[#fefce8] p-3.5">
                <p className="flex items-center gap-1.5 text-[13px] font-bold text-ink">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#ca8a04" aria-hidden>
                    <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" />
                  </svg>
                  {t("highlight")}
                </p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-[#525252]">
                  {heroHighlight.name}{heroHighlight.issue_size_cr !== null ? ` • Issue ₹${Math.round(heroHighlight.issue_size_cr)} Cr` : ""} • {t("allotWord")} {d(heroHighlight.allotment_date)} • {t("listWord")} {d(heroHighlight.listing_date)}
                </p>
                <Link href={`/ipo/${heroHighlight.slug}`} className="btn-white mt-2.5 !px-4 !py-2 !text-[12px]">
                  {t("viewFull")} →
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ============ SECTIONS 1-3 ============ */}
      <div className="container-site space-y-10 py-10">
        {/* Open IPO section sabse pehle — reference jaisa card grid (Live + Allotment Out). */}
        {!hideOpen && (
          <section id="sec-1">
            <SectionHeading
              secKey="sec.home.s2"
              title={t("s2t")}
              subtitle={t("s2s")}
              right={
                <Link href="/open-ipos" className="text-[12px] font-extrabold text-brand hover:underline">
                  {t("allOpen")} →
                </Link>
              }
            />
            <div className="mt-4">
              <OpenIpoCards ipos={filt(openCards)} />
            </div>
          </section>
        )}

        {/* Deep-Dive: open + allotment-out IPOs ka snapshot — reference section 2. */}
        {!hideDeepDive && <IpoDeepDive ipos={filt(deepDive)} today={today} />}

        {!hideMainboard && (
          <section>
            <SectionHeading
              secKey="sec.home.s1"
              title={t("s1t")}
              subtitle={t("s1s")}
              right={
                <Link href="/open-ipos" className="text-[12px] font-extrabold text-brand hover:underline">
                  {t("viewAll")} →
                </Link>
              }
            />
            <div className="mt-4">
              <IpoTable rows={m} />
            </div>
          </section>
        )}

        {!hideUpcoming && (
          <section>
            <SectionHeading
              secKey="sec.home.s3"
              title={t("s3t")}
              subtitle={t("s3s")}
              right={
                <Link href="/upcoming-ipos" className="text-[12px] font-extrabold text-brand hover:underline">
                  {t("allUpcoming")} →
                </Link>
              }
            />
            <div className="mt-4">
              <IpoTable rows={u} />
            </div>
          </section>
        )}
      </div>
    </>
  );
}
