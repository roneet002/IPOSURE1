import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { Ipo } from "@/lib/types";
import { fmtDateShort } from "@/lib/format";
import SectionHeading from "./SectionHeading";

/**
 * Section 5 — IPO Subscription Status: QIB/NII/RII cards with progress bars.
 */
export default function SubscriptionSection({ ipos }: { ipos: Ipo[] }) {
  const t = useTranslations("one");
  const locale = useLocale();
  const d = (iso: string | null) => fmtDateShort(iso, locale);
  const withSub = ipos.filter((i) => i.sub_total !== null).slice(0, 2);
  const notOpen = ipos.find((i) => i.status === "upcoming" && i.sub_total === null);

  return (
    <section className="card-y p-5">
      <SectionHeading
        num="5"
        secKey="sec.home.s5"
        title={t("s5t")}
        subtitle={t("s5s")}
        right={
          <Link href="/open-ipos" className="text-[11px] font-extrabold text-brand hover:underline">
            {t("liveSub")} →
          </Link>
        }
      />
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {withSub.map((ipo) => (
          <div key={ipo.id} className="card-y p-4">
            <p className="text-[12px] font-extrabold text-ink break-words">
              {ipo.name} — {t("total")} {ipo.sub_total?.toFixed(2)}x
            </p>
            <p className="mt-1 text-[10px] font-semibold text-muted">
              QIB {ipo.sub_qib?.toFixed(2) ?? "—"}x • NII {ipo.sub_nii?.toFixed(2) ?? "—"}x • RII {ipo.sub_rii?.toFixed(2) ?? "—"}x
            </p>
            <span className="bar-track mt-3">
              <span className="bar-fill bg-brand" style={{ width: `${Math.min((ipo.sub_total ?? 0) / 5, 1) * 100}%` }} />
            </span>
          </div>
        ))}
        {notOpen && (
          <div key={notOpen.id} className="card-y p-4">
            <p className="text-[12px] font-extrabold text-ink break-words">
              {notOpen.name} — {t("notOpen")}
            </p>
            <p className="mt-1 text-[10px] font-semibold text-muted">
              {t("subStartsPre")} {d(notOpen.open_date)} {t("subStartsPost")}
            </p>
            <span className="bar-track mt-3">
              <span className="bar-fill bg-brand" style={{ width: "4%" }} />
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
