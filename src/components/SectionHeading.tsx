"use client";

import { useTranslations } from "next-intl";
import { useSectionText, useSettings } from "./SettingsContext";

interface Props {
  /** settings override key base, e.g. "sec.home.s4" — title/sub/content/CTA DB se configurable */
  secKey?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  /** Reference-screenshot jaisa yellow "NEW" chip title ke saath. */
  newBadge?: boolean;
}

/** Yellow "NEW" pill — reference screenshots ke section headings ke saath. */
export function NewChip() {
  const t = useTranslations("one");
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-cta px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.08em] text-ink align-middle">
      <svg viewBox="0 0 24 24" className="h-2.5 w-2.5" fill="currentColor" aria-hidden>
        <path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z" />
      </svg>
      {t("newTag")}
    </span>
  );
}

/**
 * IPOSURE1 section heading: red left bar + title + chhota subtitle, right side me section
 * link. `secKey` diya ho to title/subtitle DB settings (settings table, `sec.*` keys) se
 * override ho sakte hain — admin → Settings. Extra content line + CTA button sirf tab dikhte
 * hain jab admin ne set kiye ho.
 */
export default function SectionHeading({ secKey, title, subtitle, right, newBadge }: Props) {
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
        <h2 className="text-[20px] font-extrabold leading-snug tracking-tight text-ink break-words">
          {finalTitle}
          {newBadge && (
            <>
              {" "}
              <NewChip />
            </>
          )}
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
