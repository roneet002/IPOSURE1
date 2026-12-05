"use client";

import { useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Podcast } from "@/lib/types";
import { fmtDateShort } from "@/lib/format";
import SectionHeading from "./SectionHeading";

/**
 * Section 10 — IPO Podcast: featured row (play/spotify/youtube) + episode cards.
 * Audio nahi he — play button visual state only.
 */
export default function PodcastSection({ featured, episodes }: { featured: Podcast | null; episodes: Podcast[] }) {
  const t = useTranslations("one");
  const locale = useLocale();
  const [playing, setPlaying] = useState(false);
  const d = (iso: string | null) => fmtDateShort(iso, locale);
  // DB titles me kabhi-kabhi "IPO SURE Ep 12 - ..." pahle se hota he — brand prefix + double "Ep" rokne ke lie.
  const lbl = (title: string, no: number) => {
    const s = title.replace(/^\s*IPO\s*SURE\s*/i, "").trim();
    const m = s.match(/^ep\.?\s*(\d+)\s*[-–—:]\s*(.*)$/i);
    if (m) return `Ep ${m[1]} — ${m[2]}`;
    if (/^ep\.?\s*\d+/i.test(s)) return s;
    return `Ep ${no} — ${s}`;
  };

  return (
    <section className="card-y p-5">
      <SectionHeading
        num="10"
        secKey="sec.home.s10"
        title={t("s10t")}
        subtitle={t("s10s")}
        right={
          <Link href="/podcast" className="text-[11px] font-extrabold text-brand hover:underline">
            {t("allEps")} →
          </Link>
        }
      />
      {featured && (
        <div className="mt-4 card-y flex flex-wrap items-center gap-3 p-4">
          <button
            type="button"
            aria-label={playing ? t("pause") : t("play")}
            onClick={() => setPlaying(!playing)}
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-brand text-white hover:bg-brand-dark"
          >
            {playing ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-extrabold text-ink break-words">{lbl(featured.title, featured.episode_no)}</p>
            <p className="mt-0.5 truncate text-[10px] text-muted">
              Host: {featured.host ?? "IPO SURE Team"} • {featured.duration_min} min • {d(featured.published_on)}
              {featured.description ? ` • ${featured.description}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setPlaying(!playing)} className="btn-red !px-3.5 !py-1.5 !text-[11px] cursor-pointer">
              {playing ? t("pause") : t("play")}
            </button>
            {featured.spotify_url ? (
              <a href={featured.spotify_url} target="_blank" rel="noreferrer" className="btn-yellow !px-3.5 !py-1.5 !text-[11px]">
                Spotify
              </a>
            ) : (
              <span className="btn-yellow !px-3.5 !py-1.5 !text-[11px]">Spotify</span>
            )}
            {featured.youtube_url ? (
              <a href={featured.youtube_url} target="_blank" rel="noreferrer" className="btn-white !px-3.5 !py-1.5 !text-[11px]">
                YouTube
              </a>
            ) : (
              <span className="btn-white !px-3.5 !py-1.5 !text-[11px]">YouTube</span>
            )}
          </div>
        </div>
      )}
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {episodes
          .filter((e) => !featured || e.id !== featured.id)
          .slice(0, 3)
          .map((e) => (
            <div key={e.id} className="card-y p-3">
              <p className="text-[11px] font-extrabold text-ink break-words">{lbl(e.title, e.episode_no)}</p>
              <p className="mt-1 text-[10px] text-muted">
                {e.duration_min} min • {d(e.published_on)}
              </p>
            </div>
          ))}
      </div>
    </section>
  );
}
