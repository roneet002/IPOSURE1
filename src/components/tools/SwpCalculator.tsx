"use client";

import { useMemo, useState } from "react";
import { compact, money, pct, swp } from "@/lib/calc";
import { useI18n } from "@/components/I18nProvider";
import { translateText } from "@/lib/i18n/dictionaries";
import { DONUT_COLORS, Donut, InlineNote, Panel, Row, ScheduleTable, SliderField } from "./calcUi";

export default function SwpCalculator() {
  const { locale } = useI18n();
  const [corpus, setCorpus] = useState(1000000);
  const [withdrawal, setWithdrawal] = useState(10000);
  const [rate, setRate] = useState(8);
  const [years, setYears] = useState(10);

  const months = Math.round(Math.max(0.5, years) * 12);
  const result = useMemo(
    () => swp({ corpus, monthlyWithdrawal: withdrawal, annualRatePct: rate, months }),
    [corpus, withdrawal, rate, months]
  );

  const sustainable = corpus * (rate / 1200);
  const rows = result.rows.map((row) => [
    translateText(locale, "Month {month}", { month: row.month }),
    compact(row.opening),
    compact(row.withdrawn),
    compact(row.closing),
  ]);

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4">
          <SliderField
            label="Current corpus (₹)"
            value={corpus}
            onChange={setCorpus}
            min={10000}
            max={100000000}
            step={10000}
          />
          <SliderField
            label="Monthly withdrawal (₹)"
            value={withdrawal}
            onChange={setWithdrawal}
            min={500}
            max={1000000}
            step={500}
          />
          <SliderField
            label="Expected annual return (%)"
            value={rate}
            onChange={setRate}
            min={0}
            max={20}
            step={0.1}
            hint="Debt and hybrid funds used for SWP usually assume 6%–9%."
          />
          <SliderField label="SWP duration (years)" value={years} onChange={setYears} min={1} max={40} step={1} />
        </div>

        <div>
          <Panel
            label={result.depletedInMonth === null ? "Balance after SWP" : "Corpus runs out"}
            value={
              result.depletedInMonth === null
                ? money(result.closingBalance)
                : translateText(locale, "In month {month}", { month: result.depletedInMonth })
            }
            sub={translateText(locale, "{months} monthly withdrawals of {amount}", {
              months,
              amount: money(withdrawal),
            })}
          >
            <Row label="Total withdrawn" value={money(result.totalWithdrawn)} accent />
            <Row label="Starting corpus" value={money(corpus)} />
            <Row
              label={result.interestEarned >= 0 ? "Growth earned" : "Capital eroded"}
              value={money(Math.abs(result.interestEarned))}
            />
            <Row
              label="Withdrawal rate"
              value={pct(corpus > 0 ? ((withdrawal * 12) / corpus) * 100 : 0)}
            />
            <Row label="Sustainable monthly draw" value={money(sustainable)} />
          </Panel>
          <Donut
            parts={[
              { label: "Still invested", value: result.closingBalance, color: DONUT_COLORS.base },
              { label: "Withdrawn", value: result.totalWithdrawn, color: DONUT_COLORS.accent },
            ]}
            centerValue={compact(result.closingBalance + result.totalWithdrawn)}
            centerLabel="corpus"
          />
          {withdrawal > sustainable ? (
            <InlineNote>
              {translateText(
                locale,
                "You are withdrawing more than the corpus earns at {rate} a year, so the balance will fall. A draw of {amount} a month would keep the corpus roughly intact.",
                { rate: pct(rate), amount: money(sustainable) }
              )}
            </InlineNote>
          ) : (
            <InlineNote>
              {translateText(
                locale,
                "Your withdrawal is within what the corpus earns at {rate}, so the balance grows even while you draw an income. Returns are market-linked — real fund growth will vary month to month.",
                { rate: pct(rate) }
              )}
            </InlineNote>
          )}
        </div>
      </div>

      <ScheduleTable
        title="Year-wise SWP schedule"
        columns={["Period", "Opening balance", "Withdrawn", "Closing balance"]}
        rows={rows}
      />
    </div>
  );
}
