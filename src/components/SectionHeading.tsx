"use client";

import { useSectionText, useSettings } from "./SettingsContext";

interface Props {
  num?: string;
  /** settings override key base, e.g. "sec.home.s4" — title/sub/content/CTA DB se configurable */
  secKey?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}

/**
 * IPOSURE1 numbered heading: red left bar + "N. Title" + chhota subtitle,
 * right side me section link. `secKey` diya ho to title/subtitle DB settings
 * (settings table, `sec.*` keys) se override ho sakte hain — admin → Settings.
 * Extra content line + CTA button sirf tab dikhte hain jab admin ne set kiye ho.
 */
export default function SectionHeading({ num, secKey, title, subtitle, right }: Props) {
  const s = useSettings();
  const finalTitle = useSectionText(secKey ? `${secKey}.title` : "\u0000none", title);
  const finalSub = useSectionText(secKey ? `${secKey}.sub` : "\u0000none", subtitle ?? "");
  const finalContent = useSectionText(secKey ? `${secKey}.content` : "\u0000none", "");
  const ctaLabel = useSectionText(secKey ? `${secKey}.cta_label` : "\u0000none", "");
  const rawHref = secKey ? (s[`${secKey}.cta_href`] ?? "").trim() : "";
  const ctaHref = /^https?:\/\//i.test(rawHref) || rawHref.startsWith("/") ? rawHref : "";
  const showCta = Boolean(ctaLabel && ctaHref);
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0 border-l-4 border-brand pl-3.5">
        <h2 className="text-[20px] font-extrabold tracking-tight text-ink break-words">
          {num ? `${num}. ${finalTitle}` : finalTitle}
        </h2>
        {finalSub && <p className="mt-1 text-[11px] text-muted break-words">{finalSub}</p>}
        {finalContent && <p className="mt-1 text-xs text-ink/80 break-words">{finalContent}</p>}
      </div>
      {showCta ? (
        <div className="flex flex-wrap items-center gap-3">
          {right}
          <a
            href={ctaHref}
            className="rounded-md bg-brand px-3 py-1.5 text-[11px] font-extrabold text-white transition hover:opacity-90"
          >
            {ctaLabel}
          </a>
        </div>
      ) : (
        right
      )}
    </div>
  );
}
