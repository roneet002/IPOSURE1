"use client";

import { useEffect, useState } from "react";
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

type Video = { key: string; type: "youtube" | "instagram"; id: string | null; title: string };

function toVideos(list: Podcast[], type: "youtube" | "instagram"): Video[] {
  return list.map((e) => ({
    key: `${type}-${e.id}`,
    type,
    id: type === "youtube" ? (e.youtube_url ? ytId(e.youtube_url) : null) : e.instagram_url ? igCode(e.instagram_url) : null,
    title: e.title,
  }));
}

/**
 * IPO Podcast — YouTube videos + Instagram reels, tabbed.
 *  - Home (`limit=3`): har tab ki pehli 3 videos inline embed + neeche centered "View All" button.
 *  - Page (`modal`): saari videos clickable thumbnail cards — click par video modal popup me chalti hai.
 */
export default function PodcastSection({
  youtube,
  instagram,
  limit,
  modal = false,
}: {
  youtube: Podcast[];
  instagram: Podcast[];
  limit?: number;
  modal?: boolean;
}) {
  const t = useTranslations("one");
  const [tab, setTab] = useState<"youtube" | "instagram">("youtube");
  const [active, setActive] = useState<Video | null>(null);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [active]);

  const ytAll = toVideos(youtube, "youtube");
  const igAll = toVideos(instagram, "instagram");
  const all = tab === "youtube" ? ytAll : igAll;
  const shown = limit ? all.slice(0, limit) : all;
  const hasMore = limit ? ytAll.length > limit || igAll.length > limit : false;

  return (
    <section>
      <SectionHeading secKey="sec.home.s9" title={t("s9t")} subtitle={t("s9s")} />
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

        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((v) =>
            modal ? (
              <button
                key={v.key}
                type="button"
                onClick={() => v.id && setActive(v)}
                className="card-y group cursor-pointer overflow-hidden p-3 text-left"
              >
                <span className="relative block aspect-video w-full overflow-hidden rounded-md bg-[#f4f4f5]">
                  {v.type === "youtube" && v.id ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={`https://img.youtube.com/vi/${v.id}/hqdefault.jpg`}
                      alt={v.title}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="block h-full w-full bg-gradient-to-br from-[#f9d976] via-[#e6683c] to-[#c13584]" />
                  )}
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand/90 text-xl text-white shadow-lg transition group-hover:scale-110">
                      ▶
                    </span>
                  </span>
                </span>
                <span className="mt-2 block text-[13px] font-extrabold text-ink break-words">{v.title}</span>
              </button>
            ) : (
              <div key={v.key} className="card-y overflow-hidden p-3">
                {v.id ? (
                  v.type === "youtube" ? (
                    <iframe
                      src={`https://www.youtube.com/embed/${v.id}`}
                      title={v.title}
                      className="aspect-video w-full rounded-md border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      loading="lazy"
                    />
                  ) : (
                    <iframe
                      src={`https://www.instagram.com/reel/${v.id}/embed/captioned/`}
                      title={v.title}
                      className="h-[560px] w-full rounded-md border-0"
                      allow="encrypted-media; clipboard-write"
                      loading="lazy"
                      scrolling="no"
                    />
                  )
                ) : (
                  <div className="flex aspect-video w-full items-center justify-center rounded-md bg-[#f4f4f5] text-[12px] font-bold text-muted">
                    —
                  </div>
                )}
                <p className="mt-2 text-[13px] font-extrabold text-ink break-words">{v.title}</p>
              </div>
            )
          )}
          {all.length === 0 && <p className="text-[12px] text-muted">{t("noEps")}</p>}
        </div>

        {hasMore && (
          <div className="mt-5 flex justify-center">
            <Link href="/podcast" className="btn-red inline-flex cursor-pointer items-center gap-1">
              {t("viewAllEps")} <span aria-hidden>→</span>
            </Link>
          </div>
        )}
      </div>

      {active && active.id && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={() => setActive(null)}
        >
          <div className="relative w-full max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setActive(null)}
              className="absolute -top-9 right-0 cursor-pointer text-sm font-bold text-white hover:text-cta"
              aria-label={t("closePlayer")}
            >
              ✕ {t("closePlayer")}
            </button>
            <div className="overflow-hidden rounded-lg bg-black">
              {active.type === "youtube" ? (
                <iframe
                  src={`https://www.youtube.com/embed/${active.id}?autoplay=1`}
                  title={active.title}
                  className="aspect-video w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <iframe
                  src={`https://www.instagram.com/reel/${active.id}/embed/captioned/`}
                  title={active.title}
                  className="h-[80vh] max-h-[760px] w-full border-0"
                  allow="encrypted-media; clipboard-write"
                  scrolling="no"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
