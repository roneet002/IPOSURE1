"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Podcast } from "@/lib/types";
import SectionHeading from "./SectionHeading";

/** YouTube watch / youtu.be URL se video ID nikalo. */
function ytId(url: string): string | null {
  const m = url.match(/[?&]v=([\w-]{6,})/) ?? url.match(/youtu\.be\/([\w-]{6,})/);
  return m ? m[1] : null;
}

/** Instagram reel URL se shortcode nikalo. */
function igCode(url: string): string | null {
  const m = url.match(/instagram\.com\/[^/]+\/reel\/([\w-]+)/);
  return m ? m[1] : null;
}

/**
 * Section 9 — IPO Podcast: YouTube videos + Instagram reels, tabbed embeds.
 */
export default function PodcastSection({ youtube, instagram }: { youtube: Podcast[]; instagram: Podcast[] }) {
  const t = useTranslations("one");
  const [tab, setTab] = useState<"youtube" | "instagram">("youtube");

  return (
    <section>
      <SectionHeading
        num="9"
        secKey="sec.home.s9"
        title={t("s9t")}
        subtitle={t("s9s")}
        right={
          <Link href="/podcast" className="text-[12px] font-extrabold text-brand hover:underline">
            {t("allEps")} →
          </Link>
        }
      />
      <div className="mt-4 card-y p-4">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={t("s9t")}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "youtube"}
            onClick={() => setTab("youtube")}
            className={`${tab === "youtube" ? "btn-red" : "btn-white"} cursor-pointer`}
          >
            YouTube
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "instagram"}
            onClick={() => setTab("instagram")}
            className={`${tab === "instagram" ? "btn-red" : "btn-white"} cursor-pointer`}
          >
            Instagram
          </button>
        </div>

        {tab === "youtube" && (
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {youtube.map((e) => {
              const id = e.youtube_url ? ytId(e.youtube_url) : null;
              return (
                <div key={e.id} className="card-y overflow-hidden p-3">
                  {id ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${id}`}
                      title={e.title}
                      className="aspect-video w-full rounded-md border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex aspect-video w-full items-center justify-center rounded-md bg-[#f4f4f5] text-[12px] font-bold text-muted">
                      —
                    </div>
                  )}
                  <p className="mt-2 text-[13px] font-extrabold text-ink break-words">{e.title}</p>
                </div>
              );
            })}
            {youtube.length === 0 && <p className="text-[12px] text-muted">{t("noEps")}</p>}
          </div>
        )}

        {tab === "instagram" && (
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {instagram.map((e) => {
              const code = e.instagram_url ? igCode(e.instagram_url) : null;
              return (
                <div key={e.id} className="card-y overflow-hidden p-3">
                  {code ? (
                    <iframe
                      src={`https://www.instagram.com/reel/${code}/embed/captioned/`}
                      title={e.title}
                      className="h-[560px] w-full rounded-md border-0"
                      allow="encrypted-media; clipboard-write"
                      loading="lazy"
                      scrolling="no"
                    />
                  ) : (
                    <div className="flex h-[560px] w-full items-center justify-center rounded-md bg-[#f4f4f5] text-[12px] font-bold text-muted">
                      —
                    </div>
                  )}
                  <p className="mt-2 text-[13px] font-extrabold text-ink break-words">{e.title}</p>
                </div>
              );
            })}
            {instagram.length === 0 && <p className="text-[12px] text-muted">{t("noEps")}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
