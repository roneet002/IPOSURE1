"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { CalcSettings } from "@/lib/types";
import { computeRegime, money, pct, type RegimeResult, type TaxInput } from "@/lib/calc";
import { useI18n } from "@/components/I18nProvider";
import type { Locale } from "@/lib/i18n/config";
import { translateText } from "@/lib/i18n/dictionaries";
import { InlineNote, PlainRow, ScheduleTable, Segmented, SliderField } from "./calcUi";

type IncomeType = "salaried" | "business";

function translateSlabLabel(locale: Locale, label: string): string {
  const above = /^Above (₹[\d,]+) @ ([\d.]+)%$/.exec(label);
  if (above) {
    return translateText(locale, "Above {from} @ {rate}%", { from: above[1], rate: above[2] });
  }
  const range = /^(₹[\d,]+) – (₹[\d,]+) @ ([\d.]+)%$/.exec(label);
  if (range) {
    return translateText(locale, "{from} – {to} @ {rate}%", {
      from: range[1],
      to: range[2],
      rate: range[3],
    });
  }
  return translateText(locale, label);
}

export default function IncomeTaxCalculator({
  settings,
  note,
}: {
  settings: CalcSettings;
  note?: ReactNode;
}) {
  const { locale } = useI18n();
  const [incomeType, setIncomeType] = useState<IncomeType>("salaried");
  const [salary, setSalary] = useState(1200000);
  const [business, setBusiness] = useState(0);
  const [other, setOther] = useState(0);
  const [houseProperty, setHouseProperty] = useState(0);
  const [deduction80C, setDeduction80C] = useState(settings.deduction80C);
  const [deduction80CCD1B, setDeduction80CCD1B] = useState(settings.deduction80CCD1B);
  const [deduction80D, setDeduction80D] = useState(settings.deduction80D);
  const [hraExempt, setHraExempt] = useState(0);
  const [homeLoanInterest, setHomeLoanInterest] = useState(0);
  const [otherDeductions, setOtherDeductions] = useState(0);
  const [detail, setDetail] = useState<"new" | "old">("new");

  const { newRegime, oldRegime, better, saving } = useMemo(() => {
    const input: TaxInput = {
      salary,
      businessIncome: incomeType === "business" ? business : 0,
      otherIncome: other,
      housePropertyIncome: houseProperty,
      isSalaried: incomeType === "salaried",
      deduction80C,
      deduction80CCD1B,
      deduction80D,
      hraExempt,
      homeLoanInterest,
      otherDeductions,
    };
    const computedNew = computeRegime(input, settings, "new");
    const computedOld = computeRegime(input, settings, "old");
    const winner: RegimeResult = computedNew.totalTax <= computedOld.totalTax ? computedNew : computedOld;
    const loser = winner === computedNew ? computedOld : computedNew;
    return {
      newRegime: computedNew,
      oldRegime: computedOld,
      better: winner.name === "New regime" ? ("new" as const) : ("old" as const),
      saving: Math.max(0, loser.totalTax - winner.totalTax),
    };
  }, [
    salary,
    business,
    other,
    houseProperty,
    incomeType,
    deduction80C,
    deduction80CCD1B,
    deduction80D,
    hraExempt,
    homeLoanInterest,
    otherDeductions,
    settings,
  ]);

  const shown = detail === "new" ? newRegime : oldRegime;
  const shownName = translateText(locale, shown.name);
  const breakdownRows: (string | number)[][] = [
    [translateText(locale, "Gross total income"), money(shown.grossTotal)],
    ...shown.deductions.map((row) => [`− ${translateText(locale, row.label)}`, money(row.amount)]),
    [translateText(locale, "Taxable income"), money(shown.taxableIncome)],
    ...shown.slabRows.map((row) => [
      translateText(locale, "Slab · {label}", { label: translateSlabLabel(locale, row.label) }),
      money(row.amount),
    ]),
    [translateText(locale, "Tax before surcharge"), money(shown.slabTax)],
    [translateText(locale, "Surcharge"), money(shown.surcharge)],
    [translateText(locale, "Rebate under section 87A"), shown.rebate > 0 ? `- ${money(shown.rebate)}` : translateText(locale, "Nil")],
    [translateText(locale, "Health & education cess @ {rate}", { rate: pct(settings.cessPct, 0) }), money(shown.cess)],
    [translateText(locale, "Total tax payable"), money(shown.totalTax)],
    [translateText(locale, "Effective tax rate"), pct(shown.effectiveRate)],
    [translateText(locale, "Take-home income"), money(shown.takeHome)],
  ];

  return (
    <div>
      <div className="space-y-4">
        <Segmented<IncomeType>
          ariaLabel="Income type"
          value={incomeType}
          onChange={setIncomeType}
          options={[
            { value: "salaried", label: "Salaried" },
            { value: "business", label: "Business / professional" },
          ]}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <SliderField
            label="Annual salary income (₹)"
            value={salary}
            onChange={setSalary}
            min={0}
            max={50000000}
            step={10000}
            hint="Gross salary including basic, allowances and bonus."
          />
          {incomeType === "business" ? (
            <SliderField
              label="Business / professional profit (₹)"
              value={business}
              onChange={setBusiness}
              min={0}
              max={100000000}
              step={10000}
              hint="Profit after expenses, as per your books."
            />
          ) : null}
          <SliderField
            label="Income from other sources (₹)"
            value={other}
            onChange={setOther}
            min={0}
            max={50000000}
            step={5000}
            hint="FD interest, dividend, gifts, family pension."
          />
          <SliderField
            label="Net house property income (₹)"
            value={houseProperty}
            onChange={setHouseProperty}
            min={0}
            max={50000000}
            step={5000}
            hint="Rent received after municipal taxes and the 30% standard deduction."
          />
        </div>

        <details className="group rounded-xl border border-gray-200 bg-gray-50/60 p-4" open>
          <summary className="cursor-pointer list-none text-sm font-semibold text-gray-900 flex items-center justify-between gap-3">
            {translateText(locale, "Deductions — these only reduce tax in the old regime")}
            <span className="font-normal text-gray-400 group-open:rotate-45 transition-transform">+</span>
          </summary>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <SliderField
              label="Section 80C (₹)"
              value={deduction80C}
              onChange={setDeduction80C}
              min={0}
              max={settings.deduction80C}
              step={5000}
              hint={translateText(locale, "PPF, EPF, ELSS, LIC, tuition fees — capped at {amount}.", {
                amount: money(settings.deduction80C),
              })}
            />
            <SliderField
              label="Section 80CCD(1B) — NPS (₹)"
              value={deduction80CCD1B}
              onChange={setDeduction80CCD1B}
              min={0}
              max={settings.deduction80CCD1B}
              step={1000}
            />
            <SliderField
              label="Section 80D — health insurance (₹)"
              value={deduction80D}
              onChange={setDeduction80D}
              min={0}
              max={settings.deduction80D}
              step={1000}
            />
            <SliderField
              label="HRA exemption (₹)"
              value={hraExempt}
              onChange={setHraExempt}
              min={0}
              max={1000000}
              step={5000}
              hint="The exempt part of your house rent allowance."
            />
            <SliderField
              label="Home loan interest — 24(b) (₹)"
              value={homeLoanInterest}
              onChange={setHomeLoanInterest}
              min={0}
              max={200000}
              step={5000}
              hint="Capped at ₹2,00,000 for a self-occupied home."
            />
            <SliderField
              label="Other deductions (₹)"
              value={otherDeductions}
              onChange={setOtherDeductions}
              min={0}
              max={500000}
              step={5000}
              hint="80E education loan interest, 80G donations, 80TTA/TTB savings interest."
            />
          </div>
        </details>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <RegimeCard result={newRegime} isBetter={better === "new"} onSelect={() => setDetail("new")} />
        <RegimeCard result={oldRegime} isBetter={better === "old"} onSelect={() => setDetail("old")} />
      </div>

      <p className="mt-4 text-sm text-gray-600">
        {translateText(locale, "The")}{" "}
        <strong>{translateText(locale, better === "new" ? "new regime" : "old regime")}</strong>{" "}
        {translateText(locale, "works out cheaper for you — a saving of")} <strong>{money(saving)}</strong>.{" "}
        {translateText(locale, "Slabs in use:")} {settings.taxFyLabel}.
      </p>

      <div className="mt-4">
        <Segmented<"new" | "old">
          ariaLabel="Show breakdown for"
          value={detail}
          onChange={setDetail}
          options={[
            { value: "new", label: "New regime breakdown" },
            { value: "old", label: "Old regime breakdown" },
          ]}
        />
      </div>

      <ScheduleTable
        title={`${shownName}${translateText(locale, " — full computation")}`}
        columns={["Step", "Amount"]}
        rows={breakdownRows}
      />

      <InlineNote>
        {note ||
          (settings.taxNote ||
            translateText(
              locale,
              "This is an estimate for the financial year shown above. It ignores marginal relief, TDS already deducted and advance-tax interest — confirm the final figure from your Form 16 or with a tax adviser."
            ))}
      </InlineNote>
    </div>
  );
}

function RegimeCard({
  result,
  isBetter,
  onSelect,
}: {
  result: RegimeResult;
  isBetter: boolean;
  onSelect: () => void;
}) {
  const { locale } = useI18n();
  return (
    <div
      className={`rounded-xl border p-5 ${
        isBetter ? "border-emerald-300 bg-emerald-50/60" : "border-gray-200 bg-white"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-gray-900">{translateText(locale, result.name)}</p>
        <button
          type="button"
          onClick={onSelect}
          className="rounded-md border border-gray-200 bg-white px-2 py-1 text-xs font-medium text-gray-600 hover:border-orange-300 hover:text-gray-900"
        >
          {translateText(locale, "View breakdown")}
        </button>
      </div>
      <p className="mt-2 text-3xl font-bold tabular-nums text-gray-900">{money(result.totalTax)}</p>
      <p className="mt-1 text-xs text-gray-500">
        {translateText(locale, "total tax on {income} taxable income · effective {rate}", {
          income: money(result.taxableIncome),
          rate: pct(result.effectiveRate),
        })}
      </p>
      {isBetter ? (
        <p className="mt-3 inline-block rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">
          {translateText(locale, "Cheaper for you")}
        </p>
      ) : null}
      <dl className="mt-4 space-y-2 text-sm">
        <PlainRow label="Deductions allowed" value={money(result.totalDeductions)} />
        <PlainRow label="Slab tax" value={money(result.slabTax)} />
        <PlainRow label="Surcharge + cess" value={money(result.surcharge + result.cess)} />
        <PlainRow label="Rebate 87A" value={result.rebate > 0 ? money(result.rebate) : translateText(locale, "Nil")} />
        <PlainRow label="Take-home" value={money(result.takeHome)} accent />
      </dl>
    </div>
  );
}
