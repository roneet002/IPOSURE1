"use client";

import { useSectionText } from "./SettingsContext";

interface Props {
  num?: string;
  /** settings override key base, e.g. "sec.home.s4" — title/sub DB se configurable */
  secKey?: string;
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
}

/**
 * IPOSURE1 numbered heading: red left bar + "N. Title" + chhota subtitle,
 * right side me section link. `secKey` diya ho to title/subtitle DB settings
 * (settings table, `sec.*` keys) se override ho sakte hain — admin → Settings.
 */
export default function SectionHeading({ num, secKey, title, subtitle, right }: Props) {
  const finalTitle = useSectionText(secKey ? `${secKey}.title` : "\u0000none", title);
  const finalSub = useSectionText(secKey ? `${secKey}.sub` : "\u0000none", subtitle ?? "");
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0 border-l-[3px] border-brand pl-3">
        <h2 className="text-[17px] font-extrabold tracking-tight text-ink break-words">
          {num ? `${num}. ${finalTitle}` : finalTitle}
        </h2>
        {finalSub && <p className="mt-0.5 text-[10px] text-muted break-words">{finalSub}</p>}
      </div>
      {right}
    </div>
  );
}
