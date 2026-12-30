"use client";

import { useState } from "react";
import { fmtCr, type FinRow, type FinSeriesResolved } from "@/lib/fin-series";

/**
 * IPO detail page ka "Financials (In Crs.)" grouped bar chart.
 *
 * Round 12: bar par hover/tap karne par tooltip — us period ka label + us series ka
 * value (reference site jaisa: "31-Mar-25 / Total Revenue: 1,370.71"). Pehle chart
 * pure-SVG (no client JS) tha, isliye value sirf axis se andaaze se padhi ja sakti thi.
 *
 * Hover ke liye har series ka ek full-height transparent hit rect bhi hota he —
 * chhoti candle ko exactly target karna zaroori nahi, column ke kisi bhi point par
 * tooltip aa jata he. Touch par tap se tooltip khulta/band hota he.
 *
 * Series ke labels code me hardcoded nahi: `FIN_SERIES` + translated labels
 * `src/lib/fin-series.ts` se aate hain (Admin → Settings → msg.ipoDetail.finSeries*).
 */

const W = 760;
const H = 300;
const PAD_L = 46;
const PAD_R = 10;
const PAD_T = 12;
const PAD_B = 34;

export default function FinancialsChart({
  rows,
  series,
}: {
  rows: FinRow[];
  /** Server se aane wali translated series list (`finSeries(td)` ka result). */
  series: FinSeriesResolved[];
}) {
  const [hover, setHover] = useState<{ gi: number; si: number } | null>(null);

  const plotW = W - PAD_L - PAD_R;
  const plotH = H - PAD_T - PAD_B;
  const maxVal = Math.max(1, ...rows.flatMap((r) => series.map((s) => Number(r[s.key]) || 0)));
  const step = Math.pow(10, Math.floor(Math.log10(maxVal)));
  const top = Math.ceil(maxVal / step) * step;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(top * f));
  const groupW = plotW / Math.max(rows.length, 1);
  const barW = (groupW * 0.74) / series.length;

  let active: { row: FinRow; s: { key: keyof FinRow; label: string; color: string }; v: number; cx: number; barY: number } | null = null;
  if (hover && rows[hover.gi] && series[hover.si]) {
    const row = rows[hover.gi];
    const s = series[hover.si];
    const v = Number(row[s.key]) || 0;
    const h = Math.max((v / top) * plotH, 0.6);
    active = {
      row,
      s,
      v,
      cx: PAD_L + hover.gi * groupW + groupW * 0.13 + hover.si * barW + barW / 2,
      barY: PAD_T + plotH - h,
    };
  }

  // tooltip ko chart ke left/right edge se bahar na bhejein
  const pctX = active ? active.cx / W : 0;
  const shiftX = pctX < 0.2 ? "-10%" : pctX > 0.8 ? "-90%" : "-50%";
  // bohot unchi candle ho to tooltip uske upar ke bajaye andar (neeche) chipkega
  const flipDown = active ? active.barY < PAD_T + plotH * 0.22 : false;

  return (
    <div className="overflow-x-auto">
      <div className="relative min-w-[560px]">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full"
          role="img"
          aria-label="Financials bar chart — hover a bar to see its value"
        >
          {ticks.map((tv) => {
            const y = PAD_T + plotH - (tv / top) * plotH;
            return (
              <g key={tv}>
                <line x1={PAD_L} y1={y} x2={W - PAD_R} y2={y} stroke="#f3e2b8" strokeWidth="1" />
                <text x={PAD_L - 6} y={y + 3.5} textAnchor="end" fontSize="10" fill="#8a6d3b">
                  {tv.toLocaleString("en-IN")}
                </text>
              </g>
            );
          })}
          {rows.map((r, gi) => (
            <g key={r.period}>
              {series.map((s, si) => {
                const v = Number(r[s.key]) || 0;
                const h = Math.max((v / top) * plotH, 0.6);
                const x = PAD_L + gi * groupW + groupW * 0.13 + si * barW;
                const y = PAD_T + plotH - h;
                const on = hover?.gi === gi && hover?.si === si;
                return (
                  <g key={String(s.key)}>
                    <rect
                      x={x}
                      y={y}
                      width={barW * 0.86}
                      height={h}
                      rx="2"
                      fill={s.color}
                      opacity={hover && !on ? 0.55 : 1}
                      stroke={on ? "#0f1b2d" : "none"}
                      strokeWidth={on ? 1.2 : 0}
                    />
                    {/* full-height hit area: column ke kisi bhi height par hover kaam kare */}
                    <rect
                      x={x - barW * 0.07}
                      y={PAD_T}
                      width={barW}
                      height={plotH}
                      fill="transparent"
                      role="img"
                      aria-label={`${r.period} ${s.label} ${fmtCr(v)} Cr`}
                      onPointerEnter={() => setHover({ gi, si })}
                      onPointerLeave={() => setHover(null)}
                      onClick={() => setHover(on ? null : { gi, si })}
                    />
                  </g>
                );
              })}
              <text
                x={PAD_L + gi * groupW + groupW / 2}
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
          <line x1={PAD_L} y1={PAD_T + plotH} x2={W - PAD_R} y2={PAD_T + plotH} stroke="#e6d4ae" strokeWidth="1.4" />
        </svg>

        {active ? (
          <div
            role="status"
            className="pointer-events-none absolute z-20 rounded-lg bg-navy px-3 py-2 shadow-lg ring-1 ring-black/15"
            style={{
              left: `${(active.cx / W) * 100}%`,
              top: `${(active.barY / H) * 100}%`,
              transform: `translate(${shiftX}, ${flipDown ? "14px" : "calc(-100% - 8px)"})`,
            }}
          >
            <p className="text-[11px] font-extrabold leading-none text-white whitespace-nowrap">{active.row.period}</p>
            <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold leading-none text-white/95 whitespace-nowrap">
              <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: active.s.color }} />
              {active.s.label}: {fmtCr(active.v)}
            </p>
          </div>
        ) : null}
      </div>
    </div>
  );
}
