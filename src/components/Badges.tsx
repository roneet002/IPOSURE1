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

export function StatusBadge({ status }: { status: Ipo["status"] }) {
  const map: Record<Ipo["status"], [string, string]> = {
    open: ["OPEN", "bg-[#fde3e3] text-[#d32f2f]"],
    upcoming: ["UPCOMING", "bg-[#fff3cd] text-[#8a6d3b]"],
    closed: ["CLOSED", "bg-[#efe7d2] text-[#6b5b33]"],
    listed: ["LISTED", "bg-[#ddefdd] text-[#1f7a3d]"],
  };
  const [label, cls] = map[status];
  return <span className={`tag-badge ${cls}`}>{label}</span>;
}
