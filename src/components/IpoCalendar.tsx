"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { CalendarEvent, IpoStatus } from "@/lib/types";
import { monthName, fmtDateShort, fmtPrice } from "@/lib/format";
import SectionHeading from "./SectionHeading";
import { useSectionText } from "./SettingsContext";

type Days = Record<string, CalendarEvent[]>;

const EVENT_COLORS: Record<CalendarEvent["event_type"], string> = {
  open: "bg-[#e02424]",
  close: "bg-[#7a1010]",
  allotment: "bg-[#2f6fed]",
  listing: "bg-[#1e8e3e]",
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
 */
export default function IpoCalendar({
  initialYear,
  initialMonth,
  initialDays,
}: {
  initialYear: number;
  initialMonth: number;
  initialDays: Days;
}) {
  const t = useTranslations();
  const to = useTranslations("one");
  const s7t = useSectionText("sec.home.s7.title", to("s7t"));
  const s7s = useSectionText("sec.home.s7.sub", to("s7s"));
  const locale = useLocale();
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [days, setDays] = useState<Days>(initialDays);
  const [selected, setSelected] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const today = new Date();
    if (today.getFullYear() === initialYear && today.getMonth() + 1 === initialMonth) {
      const iso = `${initialYear}-${String(initialMonth).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
      if (initialDays[iso]?.length) {
        setSelected(today.getDate());
        return;
      }
    }
    const firstWithEvents = Object.keys(initialDays).sort()[0];
    if (firstWithEvents) setSelected(Number(firstWithEvents.slice(8, 10)));
  }, [initialDays, initialYear, initialMonth]);

  useEffect(() => {
    if (year === initialYear && month === initialMonth) {
      setDays(initialDays);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetch(`/api/public/calendar?year=${year}&month=${month}`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) {
          setDays(data.days ?? {});
          const firstDay = Object.keys(data.days ?? {}).sort()[0];
          setSelected(firstDay ? Number(firstDay.slice(8, 10)) : null);
        }
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [year, month, initialYear, initialMonth, initialDays]);

  const firstDay = new Date(year, month - 1, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday-first
  const daysInMonth = new Date(year, month, 0).getDate();
  const monthLabel = monthName(year, month, locale);
  const monthShort = new Date(year, month - 1, 1).toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN", {
    month: "short",
  });

  const isoFor = (day: number) => `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

  function navMonth(delta: number) {
    const d = new Date(year, month - 1 + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth() + 1);
  }

  const legend: Array<[CalendarEvent["event_type"], string]> = [
    ["open", t("calendar.open")],
    ["close", t("calendar.close")],
    ["allotment", t("calendar.allotment")],
    ["listing", t("calendar.listing")],
  ];

  const noteDays = Object.keys(days)
    .sort()
    .slice(0, 5)
    .map((iso) => {
      const evs = days[iso];
      const day = Number(iso.slice(8, 10));
      return `${day} ${monthShort}: ${evs.map((e) => `${t(`calendar.${e.event_type}`)} — ${e.ipo_name}`).join(", ")}`;
    })
    .join(" | ");

  /* ---- selected day detail ---- */
  const selEvents = selected !== null ? days[isoFor(selected)] ?? [] : [];
  const byIpo: Array<{ ipo: CalendarEvent; events: CalendarEvent[] }> = [];
  for (const ev of selEvents) {
    const g = byIpo.find((x) => x.ipo.ipo_id === ev.ipo_id);
    if (g) g.events.push(ev);
    else byIpo.push({ ipo: ev, events: [ev] });
  }
  const selectedLabel =
    selected !== null
      ? new Date(year, month - 1, selected).toLocaleDateString(locale === "hi" ? "hi-IN" : "en-IN", {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "";

  return (
    <section className="card-y p-5">
      <SectionHeading
        num="7"
        title={`${s7t} — ${monthLabel}`}
        subtitle={s7s}
        right={
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => navMonth(-1)} aria-label={t("calendar.prevMonth")} className="btn-white !px-2.5 !py-1 !text-[12px] cursor-pointer">
              ‹
            </button>
            <button type="button" onClick={() => navMonth(1)} aria-label={t("calendar.nextMonth")} className="btn-white !px-2.5 !py-1 !text-[12px] cursor-pointer">
              ›
            </button>
            <Link href="/calendar" className="ml-1 text-[11px] font-extrabold text-brand hover:underline">
              {to("fullCal")} →
            </Link>
          </div>
        }
      />

      <div className="mt-3 flex flex-wrap gap-4 text-[10px] font-bold text-[#555]">
        {legend.map(([type, label]) => (
          <span key={type} className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${EVENT_COLORS[type]}`} aria-hidden />
            {label}
          </span>
        ))}
      </div>

      <div className={`mt-3 grid grid-cols-7 gap-2 ${loading ? "opacity-50 pointer-events-none" : ""}`}>
        {Array.from({ length: startOffset }).map((_, i) => (
          <span key={`e${i}`} />
        ))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const evs = days[isoFor(day)] ?? [];
          const isSel = selected === day;
          return (
            <button
              key={day}
              type="button"
              onClick={() => setSelected(day)}
              aria-pressed={isSel}
              aria-label={`${day} ${monthLabel}`}
              className={`min-h-[62px] rounded-md border p-2 text-left transition cursor-pointer ${
                evs.length ? "border-cline bg-[#fdf3d0]" : "border-cline bg-white hover:bg-cream"
              } ${isSel ? "ring-2 ring-brand" : ""}`}
            >
              <span className="text-[11px] font-extrabold text-ink">
                {day} {monthShort}
              </span>
              {evs.slice(0, 2).map((ev, i2) => (
                <span key={i2} className="mt-1 flex items-start gap-1">
                  <span className={`mt-[3px] h-1.5 w-1.5 shrink-0 rounded-full ${EVENT_COLORS[ev.event_type]}`} aria-hidden />
                  <span className="text-[9px] font-semibold leading-tight text-[#444]">
                    {t(`calendar.${ev.event_type}`)}: {ev.ipo_name.split(" ")[0]}
                  </span>
                </span>
              ))}
            </button>
          );
        })}
      </div>

      {/* selected date → us din ke IPOs ki full detail */}
      {selected !== null && (
        <div className="mt-4 rounded-md border border-cline bg-cream p-4">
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
                      <p className="truncate text-[13px] font-extrabold text-ink">{ipo.ipo_name}</p>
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
                    {ipo.gmp != null && (
                      <div className="min-w-0">
                        <dt className="font-extrabold uppercase tracking-wide text-goldink">{t("calendar.gmp")}</dt>
                        <dd className="font-bold text-ink">{fmtPrice(ipo.gmp)}</dd>
                      </div>
                    )}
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

      {noteDays && <p className="mt-3 text-[10px] font-semibold text-muted">{noteDays}</p>}
    </section>
  );
}
