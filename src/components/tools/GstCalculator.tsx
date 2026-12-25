"use client";

import { useMemo, useState } from "react";
import { compact, gst, money } from "@/lib/calc";
import { useI18n } from "@/components/I18nProvider";
import { translateText } from "@/lib/i18n/dictionaries";
import { DONUT_COLORS, Donut, InlineNote, NumberField, Panel, Row, Segmented, SelectField } from "./calcUi";

type RateKey = "0" | "0.25" | "3" | "5" | "18" | "40" | "custom";
type Basis = "exclusive" | "inclusive";
type Supply = "intra" | "inter";

/** The 12% and 28% slabs were withdrawn on 22 September 2025; most of their goods moved to 18%. */
const RATE_OPTIONS: { value: RateKey; label: string }[] = [
  { value: "0", label: "0% — exempt" },
  { value: "0.25", label: "0.25% — rough/precious stones" },
  { value: "3", label: "3% — gold, silver" },
  { value: "5", label: "5% — essentials, apparel up to ₹1,000" },
  { value: "18", label: "18% — services, most goods, durables" },
  { value: "40", label: "40% — aerated drinks, tobacco, luxury cars" },
  { value: "custom", label: "Custom rate" },
];

export default function GstCalculator() {
  const { locale } = useI18n();
  const [amount, setAmount] = useState(10000);
  const [rateKey, setRateKey] = useState<RateKey>("18");
  const [customRate, setCustomRate] = useState(18);
  const [basis, setBasis] = useState<Basis>("exclusive");
  const [supply, setSupply] = useState<Supply>("intra");

  const rate = rateKey === "custom" ? customRate : Number(rateKey);
  const result = useMemo(() => gst(amount, rate, basis === "inclusive", supply === "inter"), [amount, rate, basis, supply]);

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <NumberField
            label={basis === "inclusive" ? "Amount including GST (₹)" : "Amount before GST (₹)"}
            value={amount}
            onChange={setAmount}
            min={0}
            step={100}
          />
          <SelectField label="GST rate" value={rateKey} onChange={setRateKey} options={RATE_OPTIONS} />
          {rateKey === "custom" ? (
            <NumberField label="Custom rate (%)" value={customRate} onChange={setCustomRate} min={0} max={100} step={0.25} />
          ) : null}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-gray-700">{translateText(locale, "Amount entered is")}</span>
              <div className="mt-1">
                <Segmented<Basis>
                  ariaLabel="GST basis"
                  value={basis}
                  onChange={setBasis}
                  options={[
                    { value: "exclusive", label: "Excluding GST" },
                    { value: "inclusive", label: "Including GST" },
                  ]}
                />
              </div>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-700">{translateText(locale, "Supply type")}</span>
              <div className="mt-1">
                <Segmented<Supply>
                  ariaLabel="Supply type"
                  value={supply}
                  onChange={setSupply}
                  options={[
                    { value: "intra", label: "Within state" },
                    { value: "inter", label: "Inter-state" },
                  ]}
                />
              </div>
            </label>
          </div>
        </div>

        <div>
          <Panel
            label="Invoice total"
            value={money(result.total, 2)}
            sub={translateText(locale, "taxable value {amount} at {rate}%", {
              amount: money(result.taxableValue, 2),
              rate,
            })}
          >
            <Row label="Taxable value" value={money(result.taxableValue, 2)} />
            <Row label="Total GST" value={money(result.tax, 2)} accent />
            {supply === "intra" ? (
              <>
                <Row label="CGST (half)" value={money(result.cgst, 2)} />
                <Row label="SGST / UTGST (half)" value={money(result.sgst, 2)} />
              </>
            ) : (
              <Row label="IGST" value={money(result.igst, 2)} />
            )}
            <Row label="Invoice value" value={money(result.total, 2)} />
          </Panel>
          <Donut
            parts={[
              { label: "Taxable value", value: result.taxableValue, color: DONUT_COLORS.base },
              { label: "GST", value: result.tax, color: DONUT_COLORS.accent },
            ]}
            centerValue={compact(result.total)}
            centerLabel="invoice"
          />
          <InlineNote>
            {translateText(
              locale,
              "Within a state GST splits equally into CGST and SGST; between states it is charged as a single IGST. Input tax credit of this GST is available to a registered business, so the real cost depends on whether the buyer is registered."
            )}
          </InlineNote>
        </div>
      </div>
    </div>
  );
}
