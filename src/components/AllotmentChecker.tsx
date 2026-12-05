"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import type { Ipo, TimelineStep } from "@/lib/types";
import { fmtDateShort } from "@/lib/format";
import { Link } from "@/i18n/navigation";
import SectionHeading from "./SectionHeading";

interface Result {
  demo: boolean;
  message: string;
  ipo: { id: number; name: string; slug: string };
  status: "allotted" | "not_allotted";
  shares: number;
  timeline: TimelineStep[];
}

/**
 * Section 6 — IPO Allotment Status: select + PAN + check button,
 * timeline chips (done green / pending yellow) aur recently-closed line.
 */
export default function AllotmentChecker({ ipos, initialSlug }: { ipos: Ipo[]; initialSlug?: string }) {
  const t = useTranslations("one");
  const ta = useTranslations("allotment");
  const locale = useLocale();
  const [ipoSlug, setIpoSlug] = useState(
    initialSlug && ipos.some((i) => i.slug === initialSlug) ? initialSlug : (ipos[0]?.slug ?? "")
  );
  const [pan, setPan] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [journey, setJourney] = useState<TimelineStep[] | null>(null);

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

  const steps = result?.timeline?.length ? result.timeline : journey;

  async function check(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    setLoading(true);
    try {
      const res = await fetch("/api/public/allotment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ipoSlug, pan }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error || "Something went wrong");
      else setResult(data as Result);
    } catch {
      setError("Network error — try again");
    } finally {
      setLoading(false);
    }
  }

  const d = (iso: string | null) => fmtDateShort(iso, locale);

  return (
    <section>
      <SectionHeading
        num="6"
        secKey="sec.home.s6"
        title={t("s6t")}
        subtitle={t("s6s")}
        right={
          <Link href="/allotment" className="text-[12px] font-extrabold text-brand hover:underline">
            {t("allAllotment")} →
          </Link>
        }
      />
      <div className="mt-4 rounded-[10px] border border-cline bg-[#fafafa] p-4">
        <form onSubmit={check} className="flex flex-wrap items-center gap-3">
          <select
            aria-label={ta("selectIpo")}
            className="min-w-[220px] flex-1 cursor-pointer rounded-md border border-[#e4e4e7] bg-white px-3 py-2.5 text-[13px] font-semibold text-ink outline-none focus:border-cta"
            value={ipoSlug}
            onChange={(e) => {
              setIpoSlug(e.target.value);
              setResult(null);
            }}
          >
            {ipos.map((i) => (
              <option key={i.id} value={i.slug}>
                {i.name} — {t("selectIpo")}
              </option>
            ))}
          </select>
          <input
            aria-label={ta("pan")}
            className="min-w-[180px] flex-1 rounded-md border border-[#e4e4e7] bg-white px-3 py-2.5 text-[13px] font-semibold uppercase text-ink outline-none placeholder:normal-case placeholder:text-[#9a9a9a] focus:border-cta"
            placeholder={t("panPh")}
            value={pan}
            onChange={(e) => setPan(e.target.value)}
            required
          />
          <button type="submit" disabled={loading} className="btn-red cursor-pointer">
            {loading ? "…" : `${t("checkBtn")} →`}
          </button>
        </form>

        {error && <p className="mt-2 text-[11px] font-bold text-loss">{error}</p>}
        {result && (
          <p className={`mt-2 text-[11px] font-extrabold ${result.status === "allotted" ? "text-gain" : "text-loss"}`}>
            {result.status === "allotted" ? ta("resultAllotted", { shares: result.shares }) : ta("resultNotAllotted")}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {steps && steps.length > 0 ? (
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
            <span className="text-[10px] text-muted">{ta("privacyNote")}</span>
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
