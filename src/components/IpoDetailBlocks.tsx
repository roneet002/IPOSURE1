import type { Ipo, IpoDetail } from "@/lib/types";
import { hiddenIds } from "@/lib/surfaces";
import { fmtDate, fmtPrice } from "@/lib/format";
import FaqList from "./FaqList";
import IpoLogo from "./IpoLogo";
import { CategoryBadge, StatusBadge, TagBadge, UpcomingBadge } from "./Badges";
import RichContent from "./RichContent";
import TableSwipeHint from "./TableSwipeHint";

/**
 * IPO detail page ke reference-screenshot blocks (MoneyNaama theme me adapt kiye hue).
 *
 * Saara data `ipos.detail_json` (parsed -> ipo.detail) se aata hai aur Admin → IPOs → Edit
 * ke "IPO Detail Page" fieldset se bharta hai. Rule:
 *   - block ka data hi na ho to section render nahi hota (khaali table kabhi nahi dikhate);
 *   - value missing ho to "—" (slot hide nahi karte);
 *   - GMP/gray-market ka koi figure nahi (brand rule).
 * Colors sirf theme tokens: brand/cta/deep/goldink/gain/mint + line/soft/thead.
 */

/** Page se aane wala translator — next-intl ki `t()` isi signature par fit hoti he. */
type TFn = (key: string, values?: Record<string, string | number>) => string;

/* ---------------------------------------------------------------- tiny icons */

const ICONS: Record<string, string> = {
  bolt: "M13 2 4 14h6l-1 8 9-12h-6l1-8z",
  info: "M12 16v-5m0-4h.01M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20z",
  table: "M3 5h18v14H3zM3 10h18M9 5v14",
  lot: "M4 6h16M4 12h16M4 18h10",
  doc: "M14 3v5h5M6 3h8l5 5v13H6z",
  pie: "M12 3a9 9 0 1 0 9 9h-9z",
  tag: "M20.6 13.4 12 22l-9-9V3h10l7.6 7.6zM7.5 7.5h.01",
  chart: "M4 20V10m5 10V4m5 16v-7m5 7V8",
  bars: "M4 20h16M7 20V9m5 11V4m5 16v-8",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm13 10v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8",
  target: "M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20zm0-6a4 4 0 1 1 0-8 4 4 0 0 1 0 8z",
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z",
  mail: "M4 4h16v16H4zM4 6l8 7 8-7",
  globe: "M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20zM2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z",
  pin: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0zm-8 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  download: "M12 3v12m0 0 4-4m-4 4-4-4M4 21h16",
  calendar: "M7 3v4M17 3v4M3 9h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z",
  rupee: "M6 4h12M6 9h12c3 0 5-2 5-5M6 14l8 8",
  building: "M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6",
};

function Ico({ name, className = "h-4 w-4" }: { name: keyof typeof ICONS | string; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${className} shrink-0`}
      aria-hidden
    >
      <path d={ICONS[name] ?? ICONS.info} />
    </svg>
  );
}

/* ---------------------------------------------------------------- primitives */

/** Card with an icon + bold title header row (reference screenshot pattern). */
function Block({
  id,
  icon,
  title,
  sub,
  right,
  children,
  className = "",
}: {
  id?: string;
  icon: string;
  title: string;
  sub?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`card-y scroll-mt-24 p-5 sm:p-6 ${className}`}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-3">
        <div className="min-w-0">
          <h2 className="flex items-start gap-2 text-[15px] font-bold leading-snug text-ink">
            <span className="mt-0.5 text-brand">
              <Ico name={icon} />
            </span>
            <span className="min-w-0 break-words">{title}</span>
          </h2>
          {sub ? <p className="mt-1 text-[12px] leading-relaxed text-muted break-words">{sub}</p> : null}
        </div>
        {right}
      </div>
      <div className="pt-4">{children}</div>
    </section>
  );
}

function Dash({ v }: { v: string | null | undefined }) {
  return <>{v && String(v).trim() ? v : "—"}</>;
}

/* ------------------------------------------------------------- issue header */

/**
 * Reference card: logo + company name + badges + minimum investment, 6-meta row aur
 * 4-node horizontal timeline (Open / Close / Allotment / Listing) with COMPLETED-UPCOMING.
 */
export function IssueCard({ ipo, locale, td, today }: { ipo: Ipo; locale: string; td: TFn; today: string }) {
  const minInv = ipo.lot_size && ipo.price_max ? ipo.lot_size * ipo.price_max : null;
  const meta: [string, string, string][] = [
    ["calendar", td("metaDates"), ipo.open_date ? `${fmtDate(ipo.open_date, locale)} – ${fmtDate(ipo.close_date, locale)}` : "—"],
    ["rupee", td("metaBand"), ipo.price_min ? `${fmtPrice(ipo.price_min)}–${fmtPrice(ipo.price_max)} ${td("perShare")}` : "—"],
    ["chart", td("metaIssue"), ipo.issue_size_cr ? `₹${ipo.issue_size_cr} Cr` : "—"],
    ["lot", td("metaLot"), ipo.lot_size ? String(ipo.lot_size) : "—"],
    ["calendar", td("metaListing"), ipo.listing_date ? fmtDate(ipo.listing_date, locale) : "—"],
    ["building", td("metaListAt"), ipo.category === "sme" ? "NSE Emerging" : "BSE, NSE"],
  ];
  const nodes: [string, string | null][] = [
    [td("openDate"), ipo.open_date],
    [td("closeDate"), ipo.close_date],
    [td("allotmentDate"), ipo.allotment_date],
    [td("listingDate"), ipo.listing_date],
  ];

  return (
    <section className="card-y p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <IpoLogo ipo={ipo} size={44} />
          <div className="min-w-0">
            <h2 className="text-[19px] font-bold leading-snug text-ink break-words">{ipo.name}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <CategoryBadge ipo={ipo} />
              <StatusBadge status={ipo.status} />
              <TagBadge tag={ipo.tag} />
              {(ipo.status === "upcoming" || ipo.status === "closed") && <UpcomingBadge ipo={ipo} />}
            </div>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[20px] font-bold text-gain">
            {minInv ? fmtPrice(minInv) : "—"}{" "}
            <span className="text-[12px] font-semibold text-muted">
              {ipo.lot_size ? `(${ipo.lot_size} ${td("shares")})` : ""}
            </span>
          </p>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">{td("minInvestment")}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 border-y border-line py-4 sm:grid-cols-3 lg:grid-cols-6">
        {meta.map(([icon, label, value], i) => (
          <div key={`${label}-${i}`} className="min-w-0">
            <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-brand">
              <Ico name={icon} className="h-3.5 w-3.5" />
              {label}
            </p>
            <p className="mt-1 text-[12.5px] font-bold leading-snug text-ink break-words">{value}</p>
          </div>
        ))}
      </div>

      {/*
        horizontal lifecycle stepper.
        Round 11 (mobile): phone par 2×2 grid + connector line bandh — 1 column me
        line container ke right edge tak khinch kar "toota hua" lagti thi.
      */}
      <ol className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
        {nodes.map(([label, date], i) => {
          const done = date ? String(date).slice(0, 10) <= today : false;
          return (
            <li key={label} className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-white ${
                    done ? "bg-brand" : "border border-line bg-white text-muted"
                  }`}
                >
                  <Ico name={i === 0 ? "calendar" : i === 3 ? "pin" : "users"} className="h-3.5 w-3.5" />
                </span>
                {i < nodes.length - 1 && (
                  <span
                    aria-hidden
                    className={`hidden h-0.5 flex-1 rounded sm:block ${done ? "bg-brand/60" : "bg-line"}`}
                  />
                )}
              </div>
              <p className="mt-2 text-[12.5px] font-bold text-ink">{date ? fmtDate(date, locale) : "—"}</p>
              <p className="text-[11px] font-semibold text-muted">{label}</p>
              <p className={`text-[10px] font-extrabold uppercase tracking-wide ${done ? "text-gain" : "text-goldink"}`}>
                {done ? td("stDone") : td("stUpcoming")}
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** Anchor pills (reference ke tab row jaise) — sirf un sections ke liye jo data hain. */
export function DetailTabs({ td, available }: { td: TFn; available: string[] }) {
  const all: [string, string][] = [
    ["subscription", td("tabSubscription")],
    ["details", td("tabDetails")],
    ["lots", td("tabLots")],
    ["reservation", td("tabReservation")],
    ["status", td("tabStatus")],
    ["valuations", td("tabValuations")],
    ["financials", td("tabFinancials")],
    ["peers", td("tabPeers")],
    ["contacts", td("tabContacts")],
    ["faqs", td("tabFaqs")],
  ];
  const items = all.filter(([id]) => available.includes(id));
  if (items.length < 2) return null;
  return (
    <nav className="flex flex-wrap gap-2" aria-label="IPO page sections">
      {items.map(([id, label]) => (
        <a
          key={id}
          href={`#${id}`}
          className="rounded-full border border-line bg-white px-4 py-2 text-[12px] font-bold text-ink transition hover:border-brand hover:text-brand"
        >
          {label}
        </a>
      ))}
    </nav>
  );
}

/* ------------------------------------------------------------- subscription */

/** Category-wise final subscription bars (QIB / NII / RII / sHNI / bHNI / Employee / Total). */
export function SubscriptionDetails({
  detail,
  name,
  td,
}: {
  detail: IpoDetail;
  name: string;
  td: TFn;
}) {
  const rows = detail.subscription ?? [];
  if (!rows.length) return null;
  const max = rows.reduce((m, r) => Math.max(m, parseFloat(r.times) || 0), 0) || 1;
  return (
    <Block id="subscription" icon="bolt" title={td("subTitle", { name })}>
      <div className="grid gap-x-8 gap-y-4 md:grid-cols-2">
        {rows.map((r) => {
          const v = parseFloat(r.times) || 0;
          const isTotal = r.category === "Total";
          return (
            <div key={r.category} className="min-w-0">
              <div className="flex items-baseline justify-between gap-3">
                <p className={`min-w-0 flex-1 text-[12.5px] leading-snug break-words ${isTotal ? "font-bold text-ink" : "font-semibold text-[#525252]"}`}>
                  {r.category}
                </p>
                <p className={`shrink-0 max-w-[40%] text-[13px] font-bold break-words ${isTotal ? "text-brand" : "text-ink"}`}>{r.times}</p>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-cline/60">
                <div
                  className={`h-full rounded-full ${isTotal ? "bg-brand" : "bg-gradient-to-r from-brand to-cta"}`}
                  style={{ width: `${Math.max(Math.min((v / max) * 100, 100), 3)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      {detail.subscriptionNote ? (
        <p className="mt-4 text-[11.5px] leading-relaxed text-muted break-words">{detail.subscriptionNote}</p>
      ) : null}
    </Block>
  );
}

/* --------------------------------------------------------------- key values */

/** "IPO Details" card: prose + label/value rows. */
export function IpoKeyValues({ detail, name, td }: { detail: IpoDetail; name: string; td: TFn }) {
  const rows = detail.keyValues ?? [];
  if (!rows.length) return null;
  return (
    <Block id="details" icon="info" title={td("detailsTitle", { name })}>
      <p className="text-[12.5px] leading-relaxed text-[#525252] break-words">
        {td("detailsIntro", {
          name,
          band: rows.find((r) => r.label === "Price band")?.value ?? "—",
          size: rows.find((r) => r.label === "Issue size")?.value ?? "—",
          lot: rows.find((r) => r.label === "Lot size")?.value ?? "—",
        })}
      </p>
      <dl className="mt-4">
        {rows.map((r) => (
          <div key={r.label} className="kv-row">
            <dt className="kv-k text-[12px] font-semibold text-muted">{r.label}</dt>
            <dd className="kv-v text-[12.5px] font-bold text-ink">{r.value}</dd>
          </div>
        ))}
      </dl>
    </Block>
  );
}

/** "Market Lot Size" card: Application / Lots / Shares / Amount table. */
export function LotSizeCard({ detail, td }: { detail: IpoDetail; td: TFn }) {
  const rows = detail.lots ?? [];
  if (!rows.length) return null;
  return (
    <Block id="lots" icon="lot" title={td("lotTitle")}>
      {detail.lotIntro ? (
        <p className="text-[12.5px] leading-relaxed text-[#525252] break-words">{detail.lotIntro}</p>
      ) : null}
      <div className="mt-4 overflow-x-auto">
        <table className="tbl-y">
          <thead>
            <tr>
              {[td("colApplication"), td("colLots"), td("colShares"), td("colAmount")].map((h) => (
                <th key={h} className="text-left text-[11px] font-bold uppercase tracking-wide text-goldink">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.application} className="border-t border-line">
                <td className="py-2.5 pr-3 text-[12.5px] font-semibold text-ink whitespace-nowrap">{r.application}</td>
                <td className="py-2.5 pr-3 text-[12.5px] text-[#525252]">{r.lots}</td>
                <td className="py-2.5 pr-3 text-[12.5px] text-[#525252]">{r.shares}</td>
                <td className="py-2.5 text-[12.5px] font-bold text-ink whitespace-nowrap">{r.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Block>
  );
}

/** "IPO Documents" card — url ho to download link, warna label chip. */
export function DocumentsCard({ detail, name, td }: { detail: IpoDetail; name: string; td: TFn }) {
  const rows = detail.documents ?? [];
  if (!rows.length) return null;
  return (
    <Block id="documents" icon="doc" title={td("docTitle", { name })}>
      <ul className="flex flex-wrap gap-3">
        {rows.map((r) => (
          <li
            key={r.label}
            className="flex items-center gap-3 rounded-xl border border-line bg-soft px-4 py-3 min-w-0"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-brand border border-line">
              <Ico name="doc" />
            </span>
            <span className="text-[12.5px] font-bold text-ink break-words">{r.label}</span>
            {r.url ? (
              <a
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand hover:text-deep"
                aria-label={`${td("docDownload")} — ${r.label}`}
              >
                <Ico name="download" />
              </a>
            ) : (
              <span className="text-muted/60" aria-hidden>
                <Ico name="download" />
              </span>
            )}
          </li>
        ))}
      </ul>
    </Block>
  );
}

/* -------------------------------------------------------------- reservation */

const PIE_COLORS = ["#dc2626", "#facc15", "#7f1d1d", "#15803d", "#8a6d3b"];

/** Pie ke arcs (radians) — cumulative sweep ek pure function me calculate hota he,
 *  taaki render ke dauraan koi variable reassign na ho. */
function pieArcs(slices: { percent: number }[]): { pct: number; a0: number; a1: number }[] {
  const total = slices.reduce((a, s) => a + (s.percent || 0), 0) || 1;
  let acc = 0;
  return slices.map((s) => {
    const a0 = (acc / total) * Math.PI * 2;
    acc += s.percent || 0;
    return { pct: (s.percent || 0) / total, a0, a1: (acc / total) * Math.PI * 2 };
  });
}

/** SVG pie — percent values se arcs; 100% wale slice ko circle se draw karte hain.
 *  Home ke IPO Deep-Dive (IpoDeepDive) me bhi reuse hota he, isliye exported. */
export function Pie({ slices, td }: { slices: { label: string; percent: number }[]; td: TFn }) {
  const arcs = pieArcs(slices);
  const r = 54;
  const c = 60;
  return (
    <div className="flex flex-wrap items-center justify-center gap-6">
      <svg viewBox="0 0 120 120" className="h-40 w-40" role="img" aria-label={td("pieAria")}>
        {slices.map((s, i) => {
          const color = PIE_COLORS[i % PIE_COLORS.length];
          const { pct, a0, a1 } = arcs[i];
          if (pct >= 0.999) return <circle key={s.label} cx={c} cy={c} r={r} fill={color} />;
          const x0 = c + r * Math.sin(a0);
          const y0 = c - r * Math.cos(a0);
          const x1 = c + r * Math.sin(a1);
          const y1 = c - r * Math.cos(a1);
          const large = a1 - a0 > Math.PI ? 1 : 0;
          return (
            <path
              key={s.label}
              d={`M ${c} ${c} L ${x0.toFixed(2)} ${y0.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} Z`}
              fill={color}
              stroke="#fffdf7"
              strokeWidth="1.5"
            />
          );
        })}
      </svg>
      <ul className="space-y-1.5">
        {slices.map((s, i) => (
          <li key={s.label} className="flex items-center gap-2 text-[12px] font-semibold text-[#525252]">
            <span
              aria-hidden
              className="h-2.5 w-2.5 rounded-sm"
              style={{ background: PIE_COLORS[i % PIE_COLORS.length] }}
            />
            {s.label.replace(" Shares Offered", "")} — {parseFloat((s.percent || 0).toFixed(2))}%
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Reservation table + pie (category-wise shares offered). */
export function ReservationCard({ detail, name, td }: { detail: IpoDetail; name: string; td: TFn }) {
  const rows = detail.reservation ?? [];
  if (!rows.length) return null;
  // Pie sirf top-level rows se banta hai (bHNI/sHNI sub-rows skip).
  const slices = rows
    .filter((r) => !r.indent && (r.percent ?? 0) > 0)
    .map((r) => ({ label: r.category, percent: r.percent ?? 0 }));
  return (
    <Block id="reservation" icon="tag" title={td("resTitle", { name })} sub={detail.reservationIntro}>
      <div className="overflow-x-auto">
        <table className="tbl-y">
          <thead>
            <tr>
              {[td("colCategory"), td("colSharesOffered"), td("colMaxAllottees")].map((h) => (
                <th key={h} className="text-left text-[11px] font-bold uppercase tracking-wide text-goldink">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.category} className="border-t border-line">
                <td className={`py-2.5 pr-3 text-[12.5px] ${r.indent ? "pl-6 font-semibold text-muted" : "font-bold text-ink"}`}>
                  {r.category}
                </td>
                <td className="py-2.5 pr-3 text-[12.5px] text-[#525252] whitespace-nowrap">{r.sharesOffered}</td>
                <td className="py-2.5 text-[12.5px] text-[#525252]">{r.maxAllottees || "—"}</td>
              </tr>
            ))}
            {detail.reservationTotal ? (
              <tr className="border-t-2 border-brand/30 bg-soft">
                <td className="py-2.5 pr-3 text-[12.5px] font-bold text-ink">{td("colTotal")}</td>
                <td className="py-2.5 pr-3 text-[12.5px] font-bold text-ink" colSpan={2}>
                  {detail.reservationTotal} (100%)
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
      {slices.length ? (
        <div className="mt-6 border-t border-line pt-5">
          <Pie slices={slices} td={td} />
        </div>
      ) : null}
    </Block>
  );
}

/* -------------------------------------------------------- subscription status */

/** Day-wise subscription table (QIB / NII split bHNI+sHNI / Retail / Total) + applications box. */
export function SubscriptionStatusCard({ detail, name, td }: { detail: IpoDetail; name: string; td: TFn }) {
  const days = detail.statusDays ?? [];
  if (!days.length) return null;
  const apps = detail.applications;
  type Day = (typeof days)[number];
  /**
   * Ek hi column-list se desktop table aur mobile card dono bante hain, taaki
   * headers kabhi do jagah alag na ho.
   */
  const cols: { h: string; get: (r: Day) => string; tone: "muted" | "ink" | "brand" }[] = [
    { h: "QIB", get: (r) => r.qib, tone: "muted" },
    { h: "NII", get: (r) => r.nii, tone: "ink" },
    { h: "bHNI", get: (r) => r.bhni, tone: "muted" },
    { h: "sHNI", get: (r) => r.shni, tone: "muted" },
    { h: td("colRetail"), get: (r) => r.retail, tone: "muted" },
    { h: td("colTotal"), get: (r) => r.total, tone: "brand" },
  ];
  const toneCls = { muted: "text-[#525252]", ink: "text-ink", brand: "text-brand" } as const;
  return (
    <Block
      id="status"
      icon="bars"
      title={td("statusTitle", { name })}
      sub={detail.statusIntro ?? td("statusSub", { name })}
    >
      {/*
        Round 11 (mobile): 7-column table 370px me fit nahi hota tha (values beech me
        kat rahe the) — phone par din-prati card, `sm` se upar wahi table.
      */}
      <div className="space-y-3 sm:hidden">
        {days.map((r) => (
          <div key={r.day} className="rounded-xl border border-line bg-soft p-3">
            <div className="flex flex-wrap items-center gap-2 border-b border-line pb-2">
              <span className="rounded-full border border-line bg-white px-2 py-0.5 text-[10px] font-extrabold uppercase text-brand">
                {r.day}
              </span>
              <span className="min-w-0 break-words text-[12px] font-semibold text-ink">{r.asOn}</span>
            </div>
            <dl className="mt-2.5 grid grid-cols-3 gap-x-3 gap-y-2.5">
              {cols.map((c) => (
                <div key={c.h} className="min-w-0">
                  <dt className="text-[9.5px] font-extrabold uppercase tracking-wide text-goldink">{c.h}</dt>
                  <dd className={`mt-0.5 break-words text-[12.5px] font-bold ${toneCls[c.tone]}`}>{c.get(r)}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>

      <div className="hidden overflow-x-auto sm:block">
        <table className="tbl-y">
          <thead>
            <tr>
              <th className="text-left text-[11px] font-bold uppercase tracking-wide text-goldink">{td("colAsOn")}</th>
              {cols.map((c) => (
                <th
                  key={c.h}
                  className={`text-[11px] font-bold uppercase tracking-wide text-goldink ${c.tone === "brand" ? "text-right" : "text-center"}`}
                >
                  {c.h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map((r) => (
              <tr key={r.day} className="border-t border-line">
                <td className="py-2.5 pr-3">
                  <span className="mr-2 rounded-full bg-soft px-2 py-0.5 text-[10px] font-extrabold uppercase text-brand">
                    {r.day}
                  </span>
                  <span className="text-[12px] font-semibold text-ink whitespace-nowrap">{r.asOn}</span>
                </td>
                {cols.map((c) => (
                  <td
                    key={c.h}
                    className={`py-2.5 text-[12.5px] ${c.tone === "brand" ? "text-right font-bold" : "text-center"} ${toneCls[c.tone]}`}
                  >
                    {c.get(r)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {apps ? (
        <div className="mt-5 rounded-xl border border-line bg-soft p-4">
          <p className="text-[11px] font-extrabold uppercase tracking-wide text-goldink">{td("appsTitle")}</p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              [td("appsTotal"), apps.total],
              ["bHNI", apps.bhni],
              ["sHNI", apps.shni],
              [td("colRetail"), apps.retail],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0 rounded-lg border border-line bg-white px-3 py-2.5">
                <p className="text-[10.5px] font-extrabold uppercase tracking-wide text-muted">{label}</p>
                <p className="mt-0.5 text-[13px] font-bold text-ink break-words">{value || "—"}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}
      {detail.statusNote ? (
        <p className="mt-4 text-[11.5px] leading-relaxed text-muted break-words">{detail.statusNote}</p>
      ) : null}
    </Block>
  );
}

/* ---------------------------------------------------------------- valuations */

/** 3-group valuation card (Earnings / Returns / Fundamentals). */
export function ValuationsCard({ detail, name, td }: { detail: IpoDetail; name: string; td: TFn }) {
  const v = detail.valuations;
  if (!v) return null;
  const groups: [string, string, { label: string; value: string }[]][] = [
    ["rupee", td("vgEarnings"), v.earnings ?? []],
    ["pie", td("vgReturns"), v.returns ?? []],
    ["building", td("vgFundamentals"), v.fundamentals ?? []],
  ];
  if (!groups.some(([, , rows]) => rows.length)) return null;
  return (
    <Block id="valuations" icon="chart" title={td("valTitle", { name })}>
      <div className="grid gap-6 md:grid-cols-3">
        {groups.map(([icon, title, rows]) => (
          <div key={title} className="min-w-0">
            <p className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] text-brand">
              <Ico name={icon} className="h-3.5 w-3.5" />
              {title}
            </p>
            <div className="mt-2">
              {rows.length === 0 ? (
                <p className="text-[12.5px] text-muted">—</p>
              ) : (
                rows.map((r) => (
                  <div key={r.label} className="kv-row">
                    <span className="kv-k text-[12px] font-semibold text-muted">{r.label}</span>
                    <span className="kv-v text-[12.5px] font-bold text-ink">{r.value}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
      {detail.valuationsNote ? (
        <p className="mt-4 border-t border-line pt-3 text-center text-[11px] text-muted break-words">
          {detail.valuationsNote}
        </p>
      ) : null}
    </Block>
  );
}

/* ---------------------------------------------------------------- financials */

const SERIES: { key: keyof NonNullable<IpoDetail["financials"]>[number]; label: string; color: string }[] = [
  { key: "totalAssets", label: "Total Assets", color: "#fca5a5" },
  { key: "totalRevenue", label: "Total Revenue", color: "#dc2626" },
  { key: "pat", label: "Profit After Tax", color: "#facc15" },
  { key: "netWorth", label: "Net Worth", color: "#8a6d3b" },
  { key: "reserves", label: "Reserves And Surplus", color: "#15803d" },
  { key: "borrowing", label: "Total Borrowing", color: "#7f1d1d" },
];

/** Grouped SVG bar chart (4 periods × 6 series) — no chart library, no client JS. */
function GroupedBars({ rows }: { rows: NonNullable<IpoDetail["financials"]> }) {
  const W = 760;
  const H = 300;
  const padL = 46;
  const padR = 10;
  const padT = 12;
  const padB = 34;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxVal = Math.max(1, ...rows.flatMap((r) => SERIES.map((s) => Number(r[s.key]) || 0)));
  const step = Math.pow(10, Math.floor(Math.log10(maxVal)));
  const top = Math.ceil(maxVal / step) * step;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(top * f));
  const groupW = plotW / Math.max(rows.length, 1);
  const barW = (groupW * 0.74) / SERIES.length;

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full min-w-[560px]" role="img" aria-label="Financials bar chart">
        {ticks.map((tv) => {
          const y = padT + plotH - (tv / top) * plotH;
          return (
            <g key={tv}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#f3e2b8" strokeWidth="1" />
              <text x={padL - 6} y={y + 3.5} textAnchor="end" fontSize="10" fill="#8a6d3b">
                {tv.toLocaleString("en-IN")}
              </text>
            </g>
          );
        })}
        {rows.map((r, gi) => (
          <g key={r.period}>
            {SERIES.map((s, si) => {
              const v = Number(r[s.key]) || 0;
              const h = Math.max((v / top) * plotH, 0.6);
              const x = padL + gi * groupW + groupW * 0.13 + si * barW;
              const y = padT + plotH - h;
              return <rect key={String(s.key)} x={x} y={y} width={barW * 0.86} height={h} rx="2" fill={s.color} />;
            })}
            <text
              x={padL + gi * groupW + groupW / 2}
              y={H - 12}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="600"
              fill="#555555"
            >
              {r.period}
            </text>
          </g>
        ))}
        <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#e6d4ae" strokeWidth="1.4" />
      </svg>
    </div>
  );
}

/** Financials (In Crs.) card — legend + grouped bars + caption. */
export function FinancialsCard({ detail, name, td }: { detail: IpoDetail; name: string; td: TFn }) {
  const rows = detail.financials ?? [];
  if (!rows.length) return null;
  return (
    <Block id="financials" icon="bars" title={td("finTitle", { name })} sub={td("finUnit")}>
      <ul className="mb-4 flex flex-wrap gap-x-4 gap-y-2">
        {SERIES.map((s) => (
          <li key={String(s.key)} className="flex items-center gap-1.5 text-[11px] font-semibold text-[#525252]">
            <span aria-hidden className="h-2.5 w-3.5 rounded-sm" style={{ background: s.color }} />
            {s.label}
          </li>
        ))}
      </ul>
      <GroupedBars rows={rows} />
      <TableSwipeHint label={td("swipeHint")} />
      {detail.financialsNote ? (
        <p className="mt-4 border-t border-line pt-3 text-[11.5px] leading-relaxed text-muted break-words">
          {detail.financialsNote}
        </p>
      ) : null}
    </Block>
  );
}

/* ------------------------------------------------------- promoters + objectives */

export function PromoterObjectivesCard({ detail, name, td }: { detail: IpoDetail; name: string; td: TFn }) {
  const objs = detail.objectives ?? [];
  if (!detail.promotersText && !objs.length) return null;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Block id="promoters" icon="users" title={td("promTitle", { name })}>
        <p className="text-[12.5px] leading-relaxed text-[#525252] break-words">{detail.promotersText ?? "—"}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {(
            [
              ["users", td("promPre"), detail.promoterPre],
              ["pie", td("promPost"), detail.promoterPost],
            ] as [string, string, string | undefined][]
          ).map(([icon, label, value]) => (
            <div key={label} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-xl border border-line bg-soft px-4 py-3">
              <span className="flex min-w-0 flex-1 items-center gap-2 text-[11.5px] font-semibold text-muted">
                <span className="text-brand">
                  <Ico name={icon} className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 break-words">{label}</span>
              </span>
              <span className="shrink-0 text-[14px] font-bold text-ink">
                <Dash v={value} />
              </span>
            </div>
          ))}
        </div>
      </Block>
      <Block id="objectives" icon="target" title={td("objTitle", { name })}>
        <ul className="space-y-2.5">
          {objs.length === 0 ? (
            <li className="text-[12.5px] text-muted">—</li>
          ) : (
            objs.map((o, i) => (
              <li key={i} className="flex items-start gap-2 text-[12.5px] leading-relaxed text-[#525252]">
                <span aria-hidden className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                <span className="min-w-0 break-words">{o}</span>
              </li>
            ))
          )}
        </ul>
      </Block>
    </div>
  );
}

/* ---------------------------------------------------------------------- peers */

export function PeersCard({ detail, name, td }: { detail: IpoDetail; name: string; td: TFn }) {
  const rows = detail.peers ?? [];
  if (!rows.length) return null;
  // Subject company ki apni row valuations block se uthate hain (missing ho to N/A).
  const find = (group: "earnings" | "returns" | "fundamentals", label: string) =>
    detail.valuations?.[group]?.find((r) => r.label === label)?.value ?? "N/A";
  const self = [find("fundamentals", "Price / Book"), find("earnings", "P/E Post IPO"), find("returns", "RoNW")];
  return (
    <Block id="peers" icon="users" title={td("peersTitle", { name })}>
      <div className="overflow-x-auto">
        <table className="tbl-y">
          <thead>
            <tr>
              {["", td("colPb"), td("colPe"), td("colRonw"), td("colRevenue")].map((h, i) => (
                <th
                  key={i}
                  className={`text-[11px] font-bold uppercase tracking-wide text-goldink ${i === 0 ? "text-left" : "text-right"}`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-line bg-soft">
              <td className="min-w-[96px] py-2.5 pr-3 text-[12.5px] font-bold text-ink break-words">{name}</td>
              {[...self, find("fundamentals", "Market Cap")].map((v, i) => (
                <td key={i} className="py-2.5 text-right text-[12.5px] font-bold text-ink">
                  {v}
                </td>
              ))}
            </tr>
            {rows.map((r) => (
              <tr key={r.name} className="border-t border-line">
                <td className="py-2.5 pr-3 text-[12.5px] font-semibold text-ink break-words">{r.name}</td>
                <td className="py-2.5 text-right text-[12.5px] text-[#525252]">{r.pb || "N/A"}</td>
                <td className="py-2.5 text-right text-[12.5px] text-[#525252]">{r.pe || "N/A"}</td>
                <td className="py-2.5 text-right text-[12.5px] text-[#525252]">{r.ronw || "N/A"}</td>
                <td className="py-2.5 text-right text-[12.5px] text-[#525252]">{r.revenue || "N/A"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TableSwipeHint label={td("swipeHint")} />
      <p className="mt-3 text-[11px] leading-relaxed text-muted break-words">{td("peersNote")}</p>
    </Block>
  );
}

/* -------------------------------------------------------------------- contacts */

function ContactCard({
  id,
  icon,
  title,
  block,
  td,
}: {
  id: string;
  icon: string;
  title: string;
  block?: IpoDetail["companyContact"];
  td: TFn;
}) {
  if (!block || (!block.phone && !block.email && !block.website && !block.address)) return null;
  const rows: [string, string, string][] = [
    ["phone", td("cPhone"), block.phone],
    ["mail", td("cEmail"), block.email],
    ["globe", td("cWebsite"), block.website],
    ["pin", td("cAddress"), block.address],
  ];
  return (
    <Block id={id} icon={icon} title={title}>
      <p className="text-[13px] font-bold text-ink break-words">{block.name || "—"}</p>
      <ul className="mt-3 space-y-2.5">
        {rows
          .filter(([, , v]) => v && v.trim())
          .map(([icon2, label, value]) => (
            <li key={label} className="flex items-start gap-2.5 text-[12.5px] text-[#525252]">
              <span className="mt-0.5 text-brand" aria-hidden>
                <Ico name={icon2} className="h-3.5 w-3.5" />
              </span>
              {icon2 === "globe" ? (
                <a href={value} target="_blank" rel="noopener noreferrer" className="min-w-0 break-all text-brand hover:underline">
                  {value}
                </a>
              ) : (
                <span className="min-w-0 break-words">{value}</span>
              )}
            </li>
          ))}
      </ul>
    </Block>
  );
}

export function ContactCards({ detail, td }: { detail: IpoDetail; td: TFn }) {
  if (!detail.companyContact && !detail.registrarContact) return null;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ContactCard id="contacts" icon="building" title={td("contactTitle")} block={detail.companyContact} td={td} />
      <ContactCard
        id="registrar-contact"
        icon="users"
        title={td("regContactTitle")}
        block={detail.registrarContact}
        td={td}
      />
    </div>
  );
}

/* ------------------------------------------------------------------------ faqs */

export function IpoFaqsCard({ detail, name, td }: { detail: IpoDetail; name: string; td: TFn }) {
  const faqs = detail.faqs ?? [];
  if (!faqs.length) return null;
  return (
    <Block id="faqs" icon="info" title={td("faqTitle", { name })} sub={td("faqSub")}>
      <FaqList
        faqs={faqs.map((f, i) => ({ id: i + 1, question: f.q, answer: f.a, sort_order: i, status: 1 }))}
      />
    </Block>
  );
}

/* ----------------------------------------------------- availability + about */

/** Un section ids jo actually render hone wale hain (tab row ke liye). */
export function availableSections(detail: IpoDetail | null): string[] {
  if (!detail) return [];
  const out: string[] = [];
  if (detail.subscription?.length) out.push("subscription");
  if (detail.keyValues?.length) out.push("details");
  if (detail.lots?.length) out.push("lots");
  if (detail.documents?.length) out.push("documents");
  if (detail.reservation?.length) out.push("reservation");
  if (detail.statusDays?.length) out.push("status");
  if (detail.valuations) out.push("valuations");
  if (detail.financials?.length) out.push("financials");
  if (detail.promotersText || detail.objectives?.length) out.push("promoters");
  if (detail.peers?.length) out.push("peers");
  if (detail.companyContact || detail.registrarContact) out.push("contacts");
  if (detail.faqs?.length) out.push("faqs");
  // Admin block 0 ("Kahan dikhega") ne jo detail-page block off kiya, uska tab bhi nahi chahiye.
  const hidden = hiddenIds(detail, "detail");
  return out.filter((id) => !hidden.includes(id));
}
