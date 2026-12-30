"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { CalendarEvent, IpoStatus } from "@/lib/types";
import type { SurfaceGroup } from "@/lib/surfaces";
import { monthName, fmtDateShort, fmtPrice, localeTag } from "@/lib/format";
import SectionHeading from "./SectionHeading";
import { useSectionText } from "./SettingsContext";

type Days = Record<string, CalendarEvent[]>;

const EVENT_COLORS: Record<CalendarEvent["event_type"], string> = {
  open: "bg-[#fb923c]",
  close: "bg-[#e11d48]",
  allotment: "bg-[#3b82f6]",
  listing: "bg-[#34d399]",
};

const STATUS_PILL: Record<IpoStatus, string> = {
  open: "pill-open",
  upcoming: "pill-upcoming",
  listed: "pill-listed",
  closed: "inline-flex items-center rounded-full bg-[#efe7d2] px-2.5 py-0.5 text-[9px] font-extrabold tracking-wide text-[#6b5b33]",
};

/**
 * Section 7 — IPO Calendar: cream event-cells wala month grid + legend + note line.
 * Month switch /api/public/calendar se fetch hota he.
 * Kisi bhi date par click karne se neeche us din ke IPOs ki full detail panel khulti he.
 *
 * `surface` = calendar kahan baithe he (home section ya /calendar page) — month fetch me bhi
 * wahi "Kahan dikhega" filter lage, isliye surface param API tak jata he.
 */
export default function IpoCalendar({
  initialYear,
  initialMonth,
  initialDays,
  surface = "home",
}: {
  initialYear: number;
  initialMonth: number;
  initialDays: Days;
  surface?: SurfaceGroup;
}) {
  const t = useTranslations();
  const to = useTranslations("one");
  const s6t = useSectionText("sec.home.s6.title", to("s6t"));
  const s6s = useSectionText("sec.home.s6.sub", to("s6s"));
  const locale = useLocale();
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [days, setDays] = useState<Days>(initialDays);
  const [picked, setPicked] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (year === initialYear && month === initialMonth) {
      setDays(initialDays);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/public/calendar?year=${year}&month=${month}&surface=${surface}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setDays(data.days ?? {});
          setPicked(null);
        }
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [year, month, initialYear, initialMonth, initialDays, surface]);

  const firstDay = new Date(year, month - 1, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(year, month, 0).getDate();
  const monthLabel = monthName(year, month, locale);
  const monthShort = new Date(year, month - 1, 1).toLocaleDateString(localeTag(locale), {
    month: "short",
  });

  const isoFor = (day: number) => `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  const legend: Array<[CalendarEvent["event_type"], string]> = [
    ["open", t("calendar.open")],
    ["close", t("calendar.close")],
    ["allotment", t("calendar.allotment")],
    ["listing", t("calendar.listing")],
  ];

  const noteItems = Object.keys(days)
    .sort()
    .slice(0, 5)
    .map((iso) => {
      const evs = days[iso];
      const day = Number(iso.slice(8, 10));
      return { day, rest: evs.map((e) => `${t(`calendar.${e.event_type}`)} — ${e.ipo_name}`).join(", ") };
    });

  /* ---- clicked day → us din ke IPOs ki full detail ---- */
  const selEvents = picked !== null ? days[isoFor(picked)] ?? [] : [];
  const byIpo: Array<{ ipo: CalendarEvent; events: CalendarEvent[] }> = [];
  for (const ev of selEvents) {
    const g = byIpo.find((x) => x.ipo.ipo_id === ev.ipo_id);
    if (g) g.events.push(ev);
    else byIpo.push({ ipo: ev, events: [ev] });
  }
  const selectedLabel =
    picked !== null
      ? new Date(year, month - 1, picked).toLocaleDateString(localeTag(locale), {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "";

  return (
    <section>
      <SectionHeading
        title={`${s6t} — ${monthLabel}`}
        subtitle={s6s}
        right={
          <Link href="/calendar" className="text-[12px] font-extrabold text-brand hover:underline">
            {to("fullCal")} →
          </Link>
        }
      />

      <div className="mt-4 card-y p-4">
        <div className="flex flex-wrap gap-5 text-[12px] font-bold text-[#111]">
          {legend.map(([type, label]) => (
            <span key={type} className="flex items-center gap-1.5">
              <span className={`h-2.5 w-2.5 rounded-full ${EVENT_COLORS[type]}`} aria-hidden />
              {label}
            </span>
          ))}
        </div>

        <div className={`mt-4 grid grid-cols-7 gap-1.5 sm:gap-2.5 ${loading ? "opacity-50 pointer-events-none" : ""}`}>
          {Array.from({ length: startOffset }).map((_, i) => (
            <span key={`e${i}`} />
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const evs = days[isoFor(day)] ?? [];
            const isSel = picked === day;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setPicked(day)}
                aria-pressed={isSel}
                aria-label={
                  `${day} ${monthLabel}` +
                  (evs.length ? ` — ${evs.map((e) => `${t(`calendar.${e.event_type}`)} ${e.ipo_name}`).join(", ")}` : "")
                }
                className={`min-h-[56px] overflow-hidden rounded-lg border p-1.5 text-left transition cursor-pointer sm:min-h-[92px] sm:p-2.5 ${
                  evs.length ? "border-cta bg-[#fef9c3]" : "border-[#fde68a] bg-[#fafaf9] hover:bg-[#fefce8]"
                } ${isSel ? "ring-2 ring-brand" : ""}`}
              >
                <span className="block text-[12px] font-extrabold text-ink break-words sm:text-[13px]">
                  {day}
                  <span className="hidden sm:inline"> {monthShort}</span>
                </span>
                {/*
                  Round 11 (mobile): 7-column grid ka cell ~44px hota he — usme
                  "Open: FreshKart" likhne se text ek-akshar-per-line tootata tha, isliye
                  phone par sirf colour-dot (legend neeche hi he) aur poora label `sm` se
                  upar. Din par click karne wala selected-day card poora naam deta he.
                */}
                <div className="mt-1.5 flex flex-wrap items-center gap-1 sm:block">
                  {evs.slice(0, 2).map((ev, i2) => (
                    <span key={i2} className="flex items-start gap-1 sm:mt-1.5 sm:gap-1.5">
                      <span className={`mt-[3px] h-2 w-2 shrink-0 rounded-full sm:h-2.5 sm:w-2.5 ${EVENT_COLORS[ev.event_type]}`} aria-hidden />
                      <span className="hidden min-w-0 break-words text-[11px] font-semibold leading-tight text-[#444] sm:inline">
                        {t(`calendar.${ev.event_type}`)}: {ev.ipo_name.split(" ")[0]}
                      </span>
                    </span>
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* clicked date → us din ke IPOs ki full detail */}
        {picked !== null && (
          <div className="mt-4 rounded-[10px] border border-cline bg-[#fefce8] p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-[10px] font-extrabold uppercase tracking-wide text-goldink">{t("calendar.selectedDay")}</p>
            <p className="text-[13px] font-extrabold text-ink">{selectedLabel}</p>
          </div>
          <p className="mt-0.5 text-[10px] font-semibold text-muted">{t("calendar.dayDetail")}</p>
          {byIpo.length === 0 ? (
            <p className="mt-3 text-[11px] font-semibold text-muted">{t("calendar.noEvents")}</p>
          ) : (
            <div className="mt-3 grid gap-3 lg:grid-cols-2">
              {byIpo.map(({ ipo, events }) => (
                <article key={ipo.ipo_id} className="min-w-0 rounded-md border border-cline bg-white p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold text-ink">{ipo.ipo_name}</p>
                      <p className="mt-0.5 truncate text-[10px] font-semibold text-muted">
                        {ipo.industry ?? "—"} • {ipo.category === "sme" ? t("calendar.sme") : t("calendar.mainboard")} • BSE/NSE
                      </p>
                    </div>
                    <span className={STATUS_PILL[ipo.status ?? "upcoming"]}>{(ipo.status ?? "upcoming").toUpperCase()}</span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {events.map((ev) => (
                      <span key={ev.id} className="chip-yellow">
                        <span className={`h-1.5 w-1.5 rounded-full ${EVENT_COLORS[ev.event_type]}`} aria-hidden />
                        {t(`calendar.${ev.event_type}`)}
                      </span>
                    ))}
                  </div>
                  <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10px]">
                    <div className="min-w-0">
                      <dt className="font-extrabold uppercase tracking-wide text-goldink">{t("calendar.openClose")}</dt>
                      <dd className="font-bold text-ink">
                        {fmtDateShort(ipo.open_date, locale)} – {fmtDateShort(ipo.close_date, locale)}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="font-extrabold uppercase tracking-wide text-goldink">{t("calendar.priceBand")}</dt>
                      <dd className="font-bold text-ink">
                        {ipo.price_min != null && ipo.price_max != null
                          ? `${fmtPrice(ipo.price_min)} – ${fmtPrice(ipo.price_max)}`
                          : "—"}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="font-extrabold uppercase tracking-wide text-goldink">{t("calendar.lotSize")}</dt>
                      <dd className="font-bold text-ink">
                        {ipo.lot_size != null ? (
                          <>
                            {ipo.lot_size}
                            {ipo.price_max != null && (
                              <span className="ml-1 font-semibold text-muted">
                                ₹{(ipo.lot_size * ipo.price_max).toLocaleString("en-IN")}
                              </span>
                            )}
                          </>
                        ) : (
                          "—"
                        )}
                      </dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="font-extrabold uppercase tracking-wide text-goldink">{t("calendar.issueSize")}</dt>
                      <dd className="font-bold text-ink">{ipo.issue_size_cr != null ? `₹${ipo.issue_size_cr} Cr` : "—"}</dd>
                    </div>
                  </dl>
                  <Link href={`/ipo/${ipo.ipo_slug}`} className="btn-red mt-2.5 !px-3.5 !py-1.5 !text-[10px]">
                    {t("calendar.details")} →
                  </Link>
                </article>
              ))}
            </div>
          )}
          </div>
        )}

        {noteItems.length > 0 && (
          <p className="mt-4 text-[11px] leading-relaxed text-[#525252]">
            {noteItems.map((n, i) => (
              <span key={n.day}>
                {i > 0 && " | "}
                <span className="font-extrabold text-[#111]">
                  {n.day} {monthShort}:
                </span>{" "}
                {n.rest}
              </span>
            ))}
          </p>
        )}
      </div>
    </section>
  );
}
