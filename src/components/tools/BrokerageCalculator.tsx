"use client";

import { useMemo, useState } from "react";
import { useI18n } from "@/components/I18nProvider";
import { translateText } from "@/lib/i18n/dictionaries";
import { InlineNote } from "./calcUi";

type Segment = "DELIVERY" | "INTRADAY" | "FUTURES" | "OPTIONS" | "MUTUAL_FUND";
type Exchange = "NSE" | "BSE";

export interface BrokerTariff {
  slug: string;
  name: string;
  delivery: string | null;
  intraday: string | null;
  dp: string | null;
}

const num = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });
const round2 = (value: number) => Math.round(value * 100) / 100;

interface Parsed {
  flat: number | null;
  pct: number | null;
  higher: boolean;
}

/**
 * Broker tariffs are stored as the words the broker publishes ("₹20 per order", "0.55%",
 * "0.05% or ₹20, whichever is lower"), so the calculator reads the same field the review
 * pages show instead of keeping a second, hardcoded copy of every tariff.
 */
function parseTariff(text: string | null | undefined): Parsed {
  if (!text) return { flat: null, pct: null, higher: false };
  const flat = [...text.matchAll(/₹\s*([\d,]+(?:\.\d+)?)/g)].map((match) => Number(match[1].replace(/,/g, "")));
  const pct = [...text.matchAll(/([\d.]+)\s*%/g)].map((match) => Number(match[1]) / 100);
  return {
    flat: flat.length ? flat[0] : null,
    pct: pct.length ? pct[0] : null,
    higher: /whichever is higher|or higher/i.test(text),
  };
}

/**
 * DP charges are published as "₹13.5 + 18% GST = ₹15.93 per ISIN" or plain "₹20 per scrip".
 * The first rupee figure is always the depository fee itself; the GST line below adds 18% on
 * it, so reading the trailing GST-inclusive number would have charged that GST twice.
 */
function parseRupees(text: string | null | undefined): number | null {
  if (!text) return null;
  const amounts = [...text.matchAll(/₹\s*([\d,]+(?:\.\d+)?)/g)].map((match) => Number(match[1].replace(/,/g, "")));
  return amounts.length ? amounts[0] : null;
}

/** Statutory rates per segment, as published by NSE/BSE/SEBI. Exchange txn is charged each side. */
const STATUTORY: Record<
  Segment,
  { sttBuy: number; sttSell: number; stamp: number; exchange: Record<Exchange, number>; dp: boolean }
> = {
  DELIVERY: { sttBuy: 0.001, sttSell: 0.001, stamp: 0.00015, exchange: { NSE: 0.0000297, BSE: 0.0000375 }, dp: true },
  INTRADAY: { sttBuy: 0, sttSell: 0.00025, stamp: 0.00003, exchange: { NSE: 0.0000297, BSE: 0.0000375 }, dp: false },
  FUTURES: { sttBuy: 0.0002, sttSell: 0.0002, stamp: 0.00002, exchange: { NSE: 0.0000173, BSE: 0.0000173 }, dp: false },
  OPTIONS: { sttBuy: 0, sttSell: 0.00125, stamp: 0.00003, exchange: { NSE: 0.00035, BSE: 0.00035 }, dp: false },
  MUTUAL_FUND: { sttBuy: 0, sttSell: 0, stamp: 0, exchange: { NSE: 0, BSE: 0 }, dp: false },
};

const SEBI_TURNOVER_FEE = 0.000001; // ₹10 per crore
const GST = 0.18;

function brokerageFor(value: number, parsed: Parsed): number {
  if (parsed.flat === 0 && parsed.pct == null) return 0;
  const candidates: number[] = [];
  if (parsed.flat != null) candidates.push(parsed.flat);
  if (parsed.pct != null) candidates.push(parsed.pct * value);
  if (!candidates.length) return 0;
  return candidates.length === 1
    ? candidates[0]
    : parsed.higher
      ? Math.max(...candidates)
      : Math.min(...candidates);
}

export default function BrokerageCalculator({ brokers = [] }: { brokers?: BrokerTariff[] }) {
  const { locale } = useI18n();
  const [segment, setSegment] = useState<Segment>("DELIVERY");
  const [exchange, setExchange] = useState<Exchange>("NSE");
  const [slug, setSlug] = useState(brokers[0]?.slug ?? "custom");
  const [buy, setBuy] = useState(100);
  const [sell, setSell] = useState(110);
  const [qty, setQty] = useState(100);
  const [customFlat, setCustomFlat] = useState(20);

  const selected = brokers.find((broker) => broker.slug === slug);
  const isCustom = slug === "custom" || (!selected && brokers.length > 0);

  const calc = useMemo(() => {
    const buyValue = Math.max(0, buy) * Math.max(0, qty);
    const sellValue = Math.max(0, sell) * Math.max(0, qty);
    const turnover = buyValue + sellValue;
    const rates = STATUTORY[segment];

    const custom: Parsed = { flat: customFlat, pct: null, higher: false };
    const deliveryRule = isCustom ? { flat: 0, pct: null, higher: false } : parseTariff(selected?.delivery);
    const intradayRule = isCustom ? custom : parseTariff(selected?.intraday);

    // Delivery is free at most discount brokers; the stored value decides, never an assumption.
    const rule = segment === "DELIVERY" ? deliveryRule : segment === "MUTUAL_FUND" ? { flat: 0, pct: null, higher: false } : intradayRule;
    const brokerage = segment === "MUTUAL_FUND" ? 0 : brokerageFor(buyValue, rule) + brokerageFor(sellValue, rule);

    const stt = buyValue * rates.sttBuy + sellValue * rates.sttSell;
    const exchangeRate = rates.exchange[exchange];
    const exchangeFee = turnover * exchangeRate;
    const sebi = segment === "MUTUAL_FUND" ? 0 : turnover * SEBI_TURNOVER_FEE;
    const stamp = buyValue * rates.stamp;
    const dp = rates.dp ? parseRupees(selected?.dp) ?? 0 : 0;
    const gst = (brokerage + exchangeFee + sebi + dp) * GST;

    const total = round2(brokerage + stt + exchangeFee + sebi + stamp + dp + gst);
    const gross = sellValue - buyValue;

    return {
      buyValue,
      sellValue,
      brokerage: round2(brokerage),
      stt: round2(stt),
      exchange: round2(exchangeFee),
      sebi: round2(sebi),
      stamp: round2(stamp),
      dp: round2(dp),
      gst: round2(gst),
      total,
      gross,
      net: round2(gross - total),
      costPct: turnover > 0 ? (total / turnover) * 100 : 0,
      breakEven: qty > 0 ? total / qty : 0,
    };
  }, [segment, exchange, selected, isCustom, customFlat, buy, sell, qty]);

  const field =
    "w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 focus:border-orange-400 focus:outline-none";

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="space-y-4">
        <label className="block">
          <span className="text-sm font-medium text-gray-700">{translateText(locale, "Segment")}</span>
          <select className={field} value={segment} onChange={(event) => setSegment(event.target.value as Segment)}>
            <option value="DELIVERY">{translateText(locale, "Equity delivery")}</option>
            <option value="INTRADAY">{translateText(locale, "Equity intraday / MIS")}</option>
            <option value="FUTURES">{translateText(locale, "Futures")}</option>
            <option value="OPTIONS">{translateText(locale, "Options (premium)")}</option>
            <option value="MUTUAL_FUND">{translateText(locale, "Mutual fund (no brokerage)")}</option>
          </select>
        </label>

        <div className="grid sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="text-sm font-medium text-gray-700">{translateText(locale, "Broker")}</span>
            <select className={field} value={slug} onChange={(event) => setSlug(event.target.value)}>
              {brokers.map((broker) => (
                <option key={broker.slug} value={broker.slug}>
                  {broker.name}
                </option>
              ))}
              <option value="custom">{translateText(locale, "Custom (₹ per order)")}</option>
            </select>
          </label>

          {segment !== "MUTUAL_FUND" && (
            <label className="block">
              <span className="text-sm font-medium text-gray-700">{translateText(locale, "Exchange")}</span>
              <select className={field} value={exchange} onChange={(event) => setExchange(event.target.value as Exchange)}>
                <option value="NSE">{translateText(locale, "NSE")}</option>
                <option value="BSE">{translateText(locale, "BSE")}</option>
              </select>
            </label>
          )}
        </div>

        {isCustom && (
          <label className="block">
            <span className="text-sm font-medium text-gray-700">
              {translateText(locale, "Brokerage per executed order (₹)")}
            </span>
            <input className={field} type="number" min={0} value={customFlat} onChange={(event) => setCustomFlat(Number(event.target.value))} />
          </label>
        )}

        <div className="grid grid-cols-3 gap-3">
          <label className="block">
            <span className="text-sm font-medium text-gray-700">
              {translateText(locale, segment === "OPTIONS" ? "Buy premium" : "Buy price")}
            </span>
            <input className={field} type="number" min={0} step={0.05} value={buy} onChange={(event) => setBuy(Number(event.target.value))} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-gray-700">
              {translateText(locale, segment === "OPTIONS" ? "Sell premium" : "Sell price")}
            </span>
            <input className={field} type="number" min={0} step={0.05} value={sell} onChange={(event) => setSell(Number(event.target.value))} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-gray-700">{translateText(locale, "Quantity")}</span>
            <input className={field} type="number" min={1} value={qty} onChange={(event) => setQty(Number(event.target.value))} />
          </label>
        </div>

        {selected && (
          <p className="text-xs text-gray-500 leading-relaxed">
            {translateText(
              locale,
              "Tariff read from our {broker} review: delivery {delivery}, intraday/F&O {intraday}, DP {dp}.",
              {
                broker: selected.name,
                delivery: selected.delivery || translateText(locale, "not recorded"),
                intraday: selected.intraday || translateText(locale, "not recorded"),
                dp: selected.dp || translateText(locale, "not recorded"),
              }
            )}
          </p>
        )}
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-5 h-fit">
        <p className="text-xs uppercase tracking-wide text-gray-400">{translateText(locale, "Total charges")}</p>
        <p className="text-3xl font-bold text-gray-900 tabular-nums">₹{num.format(calc.total)}</p>
        <p className="text-sm text-gray-500 mt-1">
          {translateText(locale, "{cost}% of turnover · breakeven ₹{amount}/{unit}", {
            cost: num.format(calc.costPct),
            amount: num.format(calc.breakEven),
            unit: translateText(locale, segment === "OPTIONS" ? "lot unit" : "share"),
          })}
        </p>

        <table className="w-full text-sm mt-4">
          <tbody className="divide-y divide-gray-100">
            <Line label={translateText(locale, "Brokerage")} value={calc.brokerage} />
            <Line label={translateText(locale, "STT / PIT")} value={calc.stt} />
            <Line
              label={translateText(locale, "Exchange transaction ({exchange})", { exchange })}
              value={calc.exchange}
            />
            <Line label={translateText(locale, "SEBI turnover fee")} value={calc.sebi} />
            <Line label={translateText(locale, "Stamp duty")} value={calc.stamp} />
            <Line label={translateText(locale, "DP charges")} value={calc.dp} />
            <Line label={translateText(locale, "GST (18%)")} value={calc.gst} />
          </tbody>
        </table>

        <div className="mt-4 rounded-lg bg-gray-50 p-4 space-y-1 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">{translateText(locale, "Gross profit")}</span>
            <span className="tabular-nums font-medium">₹{num.format(calc.gross)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">{translateText(locale, "Charges")}</span>
            <span className="tabular-nums text-red-600">−₹{num.format(calc.total)}</span>
          </div>
          <div className="flex justify-between font-semibold text-gray-900 border-t border-gray-200 pt-2">
            <span>{translateText(locale, "Net P&L")}</span>
            <span className={`tabular-nums ${calc.net >= 0 ? "text-green-700" : "text-red-600"}`}>
              ₹{num.format(calc.net)}
            </span>
          </div>
        </div>
      </div>

      <div className="lg:col-span-2">
        <InlineNote>
          {translateText(
            locale,
            "Rates used are as per NSE, BSE, SEBI as on Oct 2026. DP charges vary by broker and depository (CDSL/NSDL). Final charges as per broker's contract note may vary slightly. For exact charges, refer to your broker's tariff sheet."
          )}
        </InlineNote>
      </div>
    </div>
  );
}

function Line({ label, value }: { label: string; value: number }) {
  return (
    <tr>
      <td className="py-2 text-gray-600">{label}</td>
      <td className="py-2 text-right tabular-nums text-gray-900">₹{num.format(value)}</td>
    </tr>
  );
}
