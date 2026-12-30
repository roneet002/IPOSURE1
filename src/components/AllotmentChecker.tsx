"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import type { Ipo, TimelineStep } from "@/lib/types";
import { fmtDateShort } from "@/lib/format";
import { Link } from "@/i18n/navigation";
import SectionHeading from "./SectionHeading";
import { SkeletonCard } from "./Skeleton";
import { useSiteText } from "./SettingsContext";

/**
 * Section 6 — IPO Allotment Status (spec 6):
 * - PAN / Application No / ID field NAHI he (user ka PAN server par save nahi hota).
 * - Select IPO → "Check on Registrar" button user ko registrar ki official site par bhejta he
 *   (per-IPO registrar link admin me save hota he: ipos.registrar_url).
 * - Niche allotment journey (timeline) chips + recently-closed line.
 */
export default function AllotmentChecker({ ipos, initialSlug }: { ipos: Ipo[]; initialSlug?: string }) {
  const t = useTranslations("one");
  const ta = useTranslations("allotment");
  const locale = useLocale();
  const [ipoSlug, setIpoSlug] = useState(
    initialSlug && ipos.some((i) => i.slug === initialSlug) ? initialSlug : (ipos[0]?.slug ?? "")
  );
  const [journey, setJourney] = useState<TimelineStep[] | null>(null);
  // Khaali timeline ka line — Admin → Settings → "Misc UI strings" (`misc.allotmentEmpty`).
  const emptyLine = useSiteText(
    "misc.allotmentEmpty",
    "No timeline steps recorded for this IPO yet — check back after the allotment date."
  );

  const selected = ipos.find((i) => i.slug === ipoSlug) ?? ipos[0] ?? null;

  useEffect(() => {
    if (!ipoSlug) return;
    let alive = true;
    setJourney(null);
    fetch(`/api/public/timeline?slug=${encodeURIComponent(ipoSlug)}`)
      .then((r) => (r.ok ? r.json() : { timeline: [] }))
      .then((d: { timeline?: TimelineStep[] }) => {
        if (alive) setJourney(d.timeline ?? []);
      })
      .catch(() => {
        if (alive) setJourney([]);
      });
    return () => {
      alive = false;
    };
  }, [ipoSlug]);

  const steps = journey;

  const d = (iso: string | null) => fmtDateShort(iso, locale);

  return (
    <section>
      <SectionHeading
        secKey="sec.home.s5"
        title={t("s5t")}
        subtitle={t("s5s")}
        right={
          <Link href="/allotment" className="text-[12px] font-extrabold text-brand hover:underline">
            {t("allAllotment")} →
          </Link>
        }
      />
      <div className="mt-4 rounded-[10px] border border-cline bg-[#fafafa] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            aria-label={ta("selectIpo")}
            className="min-w-[220px] flex-1 cursor-pointer rounded-md border border-[#e4e4e7] bg-white px-3 py-2.5 text-[13px] font-semibold text-ink outline-none focus:border-cta"
            value={ipoSlug}
            onChange={(e) => setIpoSlug(e.target.value)}
          >
            {ipos.map((i) => (
              <option key={i.id} value={i.slug}>
                {i.name} — {t("selectIpo")}
              </option>
            ))}
          </select>
          {selected?.registrar_url ? (
            <a
              href={selected.registrar_url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="btn-red cursor-pointer whitespace-nowrap"
            >
              {t("checkRegistrar")} ↗
            </a>
          ) : (
            <span className="btn-red pointer-events-none opacity-50">{t("checkRegistrar")}</span>
          )}
        </div>

        <p className="mt-2 text-[10px] text-muted">{ta("privacyNote")}</p>

        <div className="mt-3 flex flex-wrap gap-2">
          {steps === null ? (
            <SkeletonCard lines={2} />
          ) : steps.length > 0 ? (
            steps.map((s) =>
              s.step_status === "done" ? (
                <span key={s.id} className="chip-green">
                  ✓ {s.step_name} {s.done_date ? d(s.done_date) : ""}
                </span>
              ) : (
                <span key={s.id} className="chip-yellow">
                  ◔ {s.step_name} {s.done_date ? d(s.done_date) : ""}
                </span>
              )
            )
          ) : (
            <span className="rounded-md border border-dashed border-[#d4d4d8] bg-white px-3 py-2 text-[11px] font-semibold text-muted">
              {emptyLine}
            </span>
          )}
        </div>

        <p className="mt-3 text-[11px] font-semibold text-[#525252]">
          {t("recentlyClosed")}:{" "}
          {ipos
            .slice(0, 3)
            .map((i) => `${i.name} — ${t("allotWord")} ${d(i.allotment_date)}`)
            .join(" | ")}
        </p>
      </div>
    </section>
  );
}
