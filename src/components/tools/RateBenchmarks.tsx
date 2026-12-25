import { RichText } from "@/components/Markdown";
import type { RateBenchmark } from "@/lib/types";
import type { SiteContent } from "@/lib/api";
import { formatDate } from "@/lib/api";

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

function formatValue(row: RateBenchmark): string {
  if (row.value == null || !Number.isFinite(row.value)) return "—";
  const digits = Number.isFinite(row.decimals) ? row.decimals : 2;
  if (digits === 0) return `₹${inr.format(Math.round(row.value))}`;
  const text = row.value.toLocaleString("en-IN", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `${row.currency === "INR" ? "₹" : "$"}${text}`;
}

/**
 * Spot and reference benchmarks written by the `rates` sync job. Nothing here is an Indian
 * retail price — the rupee cards convert the international spot value at today's dollar rate.
 */
export default function RateBenchmarks({
  rows,
  note,
  source,
  content,
}: {
  rows: RateBenchmark[];
  note?: string | null;
  source?: string | null;
  content: SiteContent;
}) {
  // Only Brent is shown from the fuel group; WTI and the US pump averages stay in the database
  // but are no longer published on the page.
  const visible = rows.filter((row) => row.group !== "fuel" || row.key === "brent");
  if (visible.length === 0) return null;

  const intl = visible.filter((row) => row.region !== "india");
  const india = visible.filter((row) => row.region === "india");

  return (
    <div className="space-y-8">
      {intl.length > 0 ? (
        <BenchmarkGroup
          title={content["rates.benchmarks.intlTitle"]}
          subtitle={content["rates.benchmarks.intlNote"]}
          rows={intl}
          asOf={content["rates.benchmarks.asOf"]}
          changeTitle={content["rates.benchmarks.changeTitle"]}
        />
      ) : null}

      {india.length > 0 ? (
        <BenchmarkGroup
          title={content["rates.benchmarks.indiaTitle"]}
          subtitle={content["rates.benchmarks.indiaNote"]}
          rows={india}
          asOf={content["rates.benchmarks.asOf"]}
          changeTitle={content["rates.benchmarks.changeTitle"]}
        />
      ) : null}

      <div className="space-y-1">
        <RichText
          as="div"
          inline={false}
          className="text-xs leading-relaxed text-gray-500"
          text={content["rates.benchmarks.footnote"]}
        />
        <RichText
          as="div"
          inline={false}
          className="text-[11px] text-gray-400"
          text={content["rates.benchmarks.sources"]}
        />
        {note ? (
          <RichText as="div" inline={false} className="text-xs leading-relaxed text-gray-500" text={note} />
        ) : null}
        {source ? (
          <RichText as="div" inline={false} className="text-xs text-gray-400" text={source} />
        ) : null}
      </div>
    </div>
  );
}

function BenchmarkGroup({
  title,
  subtitle,
  rows,
  asOf,
  changeTitle,
}: {
  title: string;
  subtitle: string;
  rows: RateBenchmark[];
  /** `rates.benchmarks.asOf` — `{date}` becomes the observation date. */
  asOf: string;
  changeTitle: string;
}) {
  return (
    <section>
      <div className="mb-3">
        <h2 className="text-lg font-semibold text-gray-900"><RichText text={title} /></h2>
        <RichText
          as="div"
          inline={false}
          className="text-xs leading-relaxed text-gray-500 max-w-2xl"
          text={subtitle}
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((row) => (
          <article
            key={row.key || row.id}
            className="rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition hover:border-orange-200"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs font-medium text-gray-500">{row.label}</p>
              <ChangeBadge value={row.changePct} title={changeTitle} />
            </div>
            <p className="mt-2 text-xl font-bold tracking-tight tabular-nums text-gray-900">
              {formatValue(row)}
            </p>
            <p className="mt-0.5 text-[11px] text-gray-400">{row.unit}</p>
            {row.asOf ? (
              <p className="mt-1 text-[10px] text-gray-400">
                {(asOf.trim() || "as of {date}").split("{date}").join(formatDate(row.asOf))}
              </p>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}

function ChangeBadge({ value, title }: { value: number | null; title: string }) {
  if (value == null || !Number.isFinite(value)) return null;
  const up = value >= 0;
  return (
    <span
      title={title}
      className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
        up
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-red-200 bg-red-50 text-red-700"
      }`}
    >
      {up ? "▲" : "▼"} {Math.abs(value).toFixed(2)}%
    </span>
  );
}
