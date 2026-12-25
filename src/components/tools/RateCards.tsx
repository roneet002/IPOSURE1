import { RichText } from "@/components/Markdown";
import type { MarketRate } from "@/lib/types";
import { formatDate, type SiteContent } from "@/lib/api";

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const inr2 = new Intl.NumberFormat("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function price(value: number | null, decimals = 0): string {
  if (value == null || !Number.isFinite(value)) return "—";
  return `₹${decimals > 0 ? inr2.format(value) : inr.format(Math.round(value))}`;
}

/**
 * Server-rendered rate cards. The numbers come from our own `marketrates` collection
 * (Admin → Market rates), so no third-party API is called from the browser or the server.
 * Every label on a card is a `rates.card.*` row on Admin → Site content.
 */
export default function RateCards({
  rates,
  note,
  source,
  content,
}: {
  rates: MarketRate[];
  note?: string | null;
  source?: string | null;
  content: SiteContent;
}) {
  const t = (key: string, fallback: string) => content[`rates.card.${key}`]?.trim() || fallback;

  if (rates.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-gray-200 bg-white p-6 text-sm text-gray-500">
        {t("empty", "No rates published yet. Add city rows from Admin → Market rates.")}
      </p>
    );
  }

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {rates.map((rate) => (
          <article
            key={rate.id || rate.city}
            className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-orange-200"
          >
            <header className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-semibold text-gray-900">{rate.city}</h3>
                {rate.state ? <p className="text-xs text-gray-500">{rate.state}</p> : null}
              </div>
              <span className="rounded-full bg-orange-50 px-2 py-1 text-[11px] font-medium text-orange-800">
                {formatDate(rate.rateDate)}
              </span>
            </header>

            <dl className="mt-4 space-y-2 text-sm">
              {rate.gold24k != null ? (
                <RateRow label={t("gold24", "Gold 24K")} unit={t("unitGram", "/ 10 g")} value={price(rate.gold24k)} strong />
              ) : null}
              {rate.gold22k != null ? (
                <RateRow label={t("gold22", "Gold 22K")} unit={t("unitGram", "/ 10 g")} value={price(rate.gold22k)} />
              ) : null}
              {rate.silver != null ? (
                <RateRow label={t("silver", "Silver")} unit={t("unitKg", "/ 1 kg")} value={price(rate.silver)} />
              ) : null}
              {rate.petrol != null ? (
                <RateRow label={t("petrol", "Petrol")} unit={t("unitLitre", "/ litre")} value={price(rate.petrol, 2)} />
              ) : null}
              {rate.diesel != null ? (
                <RateRow label={t("diesel", "Diesel")} unit={t("unitLitre", "/ litre")} value={price(rate.diesel, 2)} />
              ) : null}
            </dl>

            {rate.note ? (
              <RichText as="div" inline={false} className="mt-3 text-[11px] leading-relaxed text-gray-500" text={rate.note} />
            ) : null}
          </article>
        ))}
      </div>

      {note ? (
        <RichText as="div" inline={false} className="mt-5 text-xs leading-relaxed text-gray-500" text={note} />
      ) : null}
      {source ? (
        <RichText as="div" inline={false} className="mt-1 text-xs text-gray-400" text={source} />
      ) : null}
    </div>
  );
}

function RateRow({
  label,
  unit,
  value,
  strong,
}: {
  label: string;
  unit: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-2 border-b border-gray-100 pb-2">
      <dt className="text-gray-600">
        {label} <span className="text-[11px] text-gray-400">{unit}</span>
      </dt>
      <dd className={`tabular-nums ${strong ? "font-semibold text-gray-900" : "text-gray-700"}`}>{value}</dd>
    </div>
  );
}
