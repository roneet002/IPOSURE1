import { useTranslations } from "next-intl";
import type { Ipo } from "@/lib/types";

const TAG_STYLES: Record<string, string> = {
  hot: "bg-[#FFEBEE] text-[#D32F2F]",
  new: "bg-[#E8F5E9] text-[#1B5E20]",
  trending: "bg-[#FFF3E0] text-[#E65100]",
  value: "bg-[#E3F2FD] text-[#0D47A1]",
  tech: "bg-[#F3E5F5] text-[#6A1B9A]",
};

export function CategoryBadge({ ipo }: { ipo: Ipo }) {
  const t = useTranslations("badges");
  const isMainboard = ipo.category === "mainboard";
  return (
    <span
      className={`tag-badge ${
        isMainboard ? "bg-[#7a1010] text-white" : "bg-[#fff3cd] text-[#8a6d3b]"
      }`}
    >
      {t(isMainboard ? "mainboard" : "sme")}
    </span>
  );
}

export function TagBadge({ tag }: { tag: string | null }) {
  const t = useTranslations("badges");
  if (!tag) return null;
  return (
    <span className={`tag-badge ${TAG_STYLES[tag] ?? "bg-[#fff3cd] text-[#8a6d3b]"}`}>
      {t(tag)}
    </span>
  );
}

export function UpcomingBadge({ ipo }: { ipo: Ipo }) {
  const t = useTranslations("badges");
  if (ipo.drhp_filed) {
    return <span className="tag-badge bg-[#FFF3E0] text-[#E65100]">{t("drhpFiled")}</span>;
  }
  if (ipo.watchlist) {
    return <span className="tag-badge bg-[#E3F2FD] text-[#0D47A1]">{t("watchlist")}</span>;
  }
  return <span className="tag-badge bg-[#E8F5E9] text-[#1B5E20]">{t("comingSoon")}</span>;
}

/** Status pill — label messages JSON (`badges.*`) se, admin `msg.badges.<status>` se badal sakta he. */
export function StatusBadge({ status }: { status: Ipo["status"] }) {
  const t = useTranslations("badges");
  const cls: Record<Ipo["status"], string> = {
    open: "bg-[#fde3e3] text-[#d32f2f]",
    upcoming: "bg-[#fff3cd] text-[#8a6d3b]",
    closed: "bg-[#efe7d2] text-[#6b5b33]",
    listed: "bg-[#ddefdd] text-[#1f7a3d]",
  };
  return <span className={`tag-badge ${cls[status]}`}>{t(status)}</span>;
}
