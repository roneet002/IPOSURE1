"use client";

import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { CalendarEvent } from "@/lib/types";
import { monthName } from "@/lib/format";
import SectionHeading from "./SectionHeading";

type Days = Record<string, CalendarEvent[]>;

const EVENT_COLORS: Record<CalendarEvent["event_type"], string> = {
  open: "bg-[#e02424]",
  close: "bg-[#7a1010]",
  allotment: "bg-[#2f6fed]",
  listing: "bg-[#1e8e3e]",
};

/**
 * Section 7 — IPO Calendar: cream event-cells wala month grid + legend + note line.
 * Month switch /api/public/calendar se fetch hota he.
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
          setSelected(null);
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

  return (
    <section className="card-y p-5">
      <SectionHeading
        num="7"
        title={`${to("s7t")} — ${monthLabel}`}
        subtitle={to("s7s")}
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

      {noteDays && <p className="mt-3 text-[10px] font-semibold text-muted">{noteDays}</p>}
    </section>
  );
}
