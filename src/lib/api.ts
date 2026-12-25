/**
 * Static data layer for the ported AajKaMarket tools section and footer.
 *
 * MoneyNaama has no admin CRUD for calculators or content blocks, so everything the
 * components and pages read lives here as a snapshot: site content strings, government
 * rate card, city metal rates, market benchmarks, currency rates and broker tariffs.
 * The exported function names match the ones the copied components import, so the
 * calculator components work unchanged.
 */

import type { CalcSettings, CurrencyRate, MarketRate, RateBenchmark, TaxSlab } from "@/lib/types";
import { TOOLS, type ToolDefinition } from "@/lib/tools";
import { safeHref } from "@/lib/safe-url";

export { formatDate, istYear } from "@/lib/dates";

/** Editable copy keyed by string, same shape the ported components expect. */
export type SiteContent = Record<string, string>;

// ---------------------------------------------------------------- Site content

const CONTENT: SiteContent = {
  // ------------------------------------------------------------- Footer columns
  "footer.marketHeading": "IPO Data",
  "footer.marketLinks":
    "Open IPOs | /open-ipos\nUpcoming IPOs | /upcoming-ipos\nRecently Listed | /recently-listed\nListing Performance | /performance\nIPO Calendar | /calendar",
  "footer.brokerHeading": "Investor Tools",
  "footer.brokerLinks":
    "Check Allotment | /allotment\nIPO Podcast | /podcast\nMoney & Finance News | /news\nGold, Silver & Petrol Rates | /gold-silver-petrol-rates",
  "footer.companyHeading": "Company",
  "footer.guidesHeading": "Guides & Policies",
  "footer.toolsHeading": "Free Tools",
  "footer.toolsAllLabel": "All calculators",
  "footer.toolsAllHref": "/tools",
  "footer.communityHeading": "Join MoneyNaama",
  "footer.communityNote":
    "Short daily updates on both channels: IPO opening and listing dates, subscription status and new calculators. Information only — no buy or sell calls.",
  "footer.channelTelegram": "Telegram",
  "footer.channelWhatsapp": "WhatsApp",

  // ---------------------------------------------------------------- Legal block
  "legal.disclaimerTitle": "Statutory Disclaimer & Non-Advisory Notice:",
  "legal.disclaimer":
    "MoneyNaama is an independent educational and informational portal. We are not registered with SEBI as an Investment Adviser (IA) or Research Analyst (RA). Nothing on this platform constitutes financial advice, investment recommendation, or a solicitation to buy, sell, or subscribe to any securities, IPOs, or mutual funds.",
  "legal.sourcesTitle": "Data Sources & Reliability:",
  "legal.sources":
    "IPO data, subscription figures and listing statistics are compiled from publicly accessible exchange records (NSE/BSE), statutory filings (SEBI) and registrar publications. Broker charges and market data come from broker publications and public sources. All data is provided on an \"as is\" basis without warranty of any kind.",
  "legal.riskTitle": "Market Risk & Affiliate Disclosure:",
  "legal.risk":
    "Securities and mutual fund investments are subject to market risks; read all offer-related documents carefully. Account opening links to stock brokers on this website may carry affiliate tracking through which we may earn a referral commission at zero extra cost to you. Editorial reviews and calculated figures remain strictly independent.",
  "legal.copyright": "All rights reserved. For informational and educational purposes only.",

  // ---------------------------------------------------------------- Tools copy
  "tools.section.heading": "Free calculators & today's rates",
  "tools.section.note": "15 tools — loans, deposits, mutual funds, schemes, tax, GST and city rates",
  "tools.section.cta": "All tools",
  "tools.section.ctaHref": "/tools",
  "tools.page.title": "Free Indian finance calculators — SIP to GST",
  "tools.page.description":
    "Free calculators for Indian investors and taxpayers: SIP, SWP, XIRR, loan EMI, FD, RD, PPF, Sukanya Samriddhi, EPF, income tax, GST and currency conversion.",
  "tools.page.heading": "Free calculators & today's rates",
  "tools.page.intro":
    "15 tools for loans, deposits, mutual funds, government schemes, tax and GST. Everything runs in your browser or reads our own database — no sign-up, no API keys, no third-party tracker.",
  "tools.page.sourcesHeading": "Where the numbers come from",
  "tools.page.sourcesBody":
    "Interest rates, tax slabs and city-wise gold, silver and fuel rates are maintained by our team, and every calculator runs entirely in your browser. A rate change never needs a code deploy, and an upstream site blocking bots can never break the calculators.",
  "tools.detail.howHeading": "How to use this calculator",

  // --------------------------------------------------------------- Rates page
  "rates.page.title": "Today's gold & silver rates",
  "rates.page.description":
    "24K and 22K gold spot and counter rates, silver per kg, Brent crude and the dollar-rupee rate — each shown with the date the figure applies to.",
  "rates.page.heading": "Gold, silver and Brent crude rates — India and international",
  "rates.page.intro":
    "Spot gold and silver in dollars and rupees, Brent crude and the dollar-rupee rate, refreshed daily.",
  "rates.page.introWithCities":
    "Spot gold and silver in dollars and rupees, Brent crude and the dollar-rupee rate — plus gold and silver counter rates for Indian cities.",
  "rates.benchmarks.intlTitle": "International benchmarks",
  "rates.benchmarks.intlNote": "Spot gold, silver and Brent crude, plus the dollar-rupee rate, in US dollars.",
  "rates.benchmarks.indiaTitle": "India — spot value in rupees",
  "rates.benchmarks.indiaNote":
    "The same metal at today's USD/INR rate. A jeweller adds import duty, GST and making charges on top, so the counter rate is higher than this.",
  "rates.benchmarks.footnote":
    "Gold and silver are live spot values. Brent crude and the dollar-rupee rate are the latest published observation, dated on each card. None of these is an Indian retail price.",
  "rates.benchmarks.sources":
    "Sources: gold-api.com (spot metals) · U.S. Federal Reserve FRED (Brent crude) · ECB reference rate (USD/INR).",
  "rates.benchmarks.asOf": "as of {date}",
  "rates.benchmarks.changeTitle": "Change against the previous published observation",
  "rates.cities.heading": "Gold and silver rates by city",
  "rates.cities.petrolHeading": "Petrol and diesel prices by city",
  "rates.cities.note":
    "Counter rates per city, derived from today's spot value plus import duty and GST. State levies and transport cause small differences; making charges are extra.",
  "rates.cities.petrolNote":
    "Pump prices per litre at company-owned outlets. State levies differ, so the same fuel costs more in some cities than others.",
  "rates.empty": "Today's rates are being refreshed — check back in a few minutes.",
  "rates.aboutHeading": "About these rates",
  "rates.card.empty": "No rates published yet.",
  "rates.card.gold24": "Gold 24K",
  "rates.card.gold22": "Gold 22K",
  "rates.card.silver": "Silver",
  "rates.card.petrol": "Petrol",
  "rates.card.diesel": "Diesel",
  "rates.card.unitGram": "/ 10 g",
  "rates.card.unitKg": "/ 1 kg",
  "rates.card.unitLitre": "/ litre",

  // --------------------------------------------------------------------- Other
  "faq.defaultHeading": "Frequently asked questions",
};

export async function getSiteContent(): Promise<SiteContent> {
  return CONTENT;
}

export interface ContentLink {
  label: string;
  href: string;
}

/** Parse a `Label | /path` content block into links. A value that is not a usable href drops the row. */
export function contentLinks(value: string | null | undefined): ContentLink[] {
  return contentLines(value)
    .map((line) => {
      const [label, ...rest] = line.split("|");
      const href = safeHref(rest.join("|").trim());
      const text = (label ?? "").trim();
      return text && href ? { label: text, href } : null;
    })
    .filter((link): link is ContentLink => link !== null);
}

/** A link stored in a free-text content block; unusable values fall back to the built-in route. */
export function contentHref(value: string | null | undefined, fallback: string): string {
  return safeHref(value) ?? fallback;
}

export function contentLines(value: string | null | undefined): string[] {
  return (value ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

// ----------------------------------------------------------------------- Tools

export async function getTools(): Promise<ToolDefinition[]> {
  return TOOLS;
}

export async function getToolBySlug(slug: string): Promise<ToolDefinition | null> {
  return TOOLS.find((tool) => tool.slug === slug) ?? null;
}

// ------------------------------------------------- Calculators & market rates

/**
 * Rate card for the government-scheme and tax calculators. Snapshot of the values
 * maintained in AajKaMarket's Admin → Calculator settings.
 */
const DEFAULT_CALC = {
  epfRate: 8.25,
  epsWageCeiling: 15000,
  epfAdminChargePct: 0.5,
  ppfRate: 7.1,
  ppfMinYearly: 500,
  ppfMaxYearly: 150000,
  ssyRate: 8.2,
  ssyMinYearly: 250,
  ssyMaxYearly: 150000,
  ssyDepositYears: 15,
  ssyMaturityYears: 21,
  taxFyLabel: "FY 2025-26 (AY 2026-27)",
  newSlabs: ["400000 | 0", "800000 | 5", "1200000 | 10", "1600000 | 15", "2000000 | 20", "2400000 | 25", "0 | 30"],
  oldSlabs: ["250000 | 0", "500000 | 5", "1000000 | 20", "0 | 30"],
  newSurcharge: ["5000000 | 10", "10000000 | 15", "20000000 | 25", "0 | 37"],
  oldSurcharge: ["5000000 | 10", "10000000 | 15", "20000000 | 25", "50000000 | 37", "0 | 37"],
  newSurchargeCapPct: 25,
  newStdDeduction: 75000,
  oldStdDeduction: 50000,
  newRebateIncomeLimit: 1200000,
  newRebateMax: 60000,
  oldRebateIncomeLimit: 500000,
  oldRebateMax: 12500,
  cessPct: 4,
  deduction80C: 150000,
  deduction80CCD1B: 50000,
  deduction80D: 25000,
};

/** The latest maintained overrides (fresh tax year label); everything else stays default. */
const SEED_CALC = {
  epfRate: 8.25,
  taxFyLabel: "FY 2026-27 (AY 2027-28)",
  cessPct: 4,
};

function num(value: unknown, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

/**
 * "upper limit | rate %" lines -> sorted slabs. An upper limit of 0 means "no limit", and
 * stays 0 rather than Infinity so the whole settings object survives being passed from a
 * server component into a client calculator as a prop.
 */
function parseSlabs(lines: unknown, fallback: string[]): TaxSlab[] {
  const source = Array.isArray(lines) && lines.length > 0 ? lines : fallback;
  const parsed: TaxSlab[] = [];
  for (const line of source) {
    const [left, right] = String(line ?? "").split("|");
    const upto = Number(String(left ?? "").replace(/[^0-9.]/g, ""));
    const rate = Number(String(right ?? "").replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(upto) || !Number.isFinite(rate)) continue;
    parsed.push({ upto: upto > 0 ? upto : 0, rate });
  }
  parsed.sort((a, b) => (a.upto === 0 ? Number.MAX_SAFE_INTEGER : a.upto) - (b.upto === 0 ? Number.MAX_SAFE_INTEGER : b.upto));
  return parsed;
}

export async function getCalcSettings(): Promise<CalcSettings> {
  const row = { ...DEFAULT_CALC, ...SEED_CALC } as Record<string, unknown>;
  const text = (key: string, fallback: string): string =>
    typeof row[key] === "string" && String(row[key]).trim() ? String(row[key]) : fallback;

  return {
    id: "calc",
    key: "calc",
    epfRate: num(row.epfRate, DEFAULT_CALC.epfRate),
    epsWageCeiling: num(row.epsWageCeiling, DEFAULT_CALC.epsWageCeiling),
    epfAdminChargePct: num(row.epfAdminChargePct, DEFAULT_CALC.epfAdminChargePct),
    ppfRate: num(row.ppfRate, DEFAULT_CALC.ppfRate),
    ppfMinYearly: num(row.ppfMinYearly, DEFAULT_CALC.ppfMinYearly),
    ppfMaxYearly: num(row.ppfMaxYearly, DEFAULT_CALC.ppfMaxYearly),
    ssyRate: num(row.ssyRate, DEFAULT_CALC.ssyRate),
    ssyMinYearly: num(row.ssyMinYearly, DEFAULT_CALC.ssyMinYearly),
    ssyMaxYearly: num(row.ssyMaxYearly, DEFAULT_CALC.ssyMaxYearly),
    ssyDepositYears: num(row.ssyDepositYears, DEFAULT_CALC.ssyDepositYears),
    ssyMaturityYears: num(row.ssyMaturityYears, DEFAULT_CALC.ssyMaturityYears),
    taxFyLabel: text("taxFyLabel", DEFAULT_CALC.taxFyLabel),
    newSlabs: parseSlabs(row.newSlabs, DEFAULT_CALC.newSlabs),
    oldSlabs: parseSlabs(row.oldSlabs, DEFAULT_CALC.oldSlabs),
    newSurcharge: parseSlabs(row.newSurcharge, DEFAULT_CALC.newSurcharge),
    oldSurcharge: parseSlabs(row.oldSurcharge, DEFAULT_CALC.oldSurcharge),
    newSurchargeCapPct: num(row.newSurchargeCapPct, DEFAULT_CALC.newSurchargeCapPct),
    newStdDeduction: num(row.newStdDeduction, DEFAULT_CALC.newStdDeduction),
    oldStdDeduction: num(row.oldStdDeduction, DEFAULT_CALC.oldStdDeduction),
    newRebateIncomeLimit: num(row.newRebateIncomeLimit, DEFAULT_CALC.newRebateIncomeLimit),
    newRebateMax: num(row.newRebateMax, DEFAULT_CALC.newRebateMax),
    oldRebateIncomeLimit: num(row.oldRebateIncomeLimit, DEFAULT_CALC.oldRebateIncomeLimit),
    oldRebateMax: num(row.oldRebateMax, DEFAULT_CALC.oldRebateMax),
    cessPct: num(row.cessPct, DEFAULT_CALC.cessPct),
    deduction80C: num(row.deduction80C, DEFAULT_CALC.deduction80C),
    deduction80CCD1B: num(row.deduction80CCD1B, DEFAULT_CALC.deduction80CCD1B),
    deduction80D: num(row.deduction80D, DEFAULT_CALC.deduction80D),
    taxNote: "",
    rateNote: "",
    rateSource: "",
    updatedAt: null,
  };
}

const CITY_NOTE =
  "Counter rate = spot + 6% import duty + 3% GST. State levies and transport cause small city differences; making charges extra.";
const RATE_DATE = "2026-10-24T00:00:00.000Z";

/** City metal counter rates — snapshot of 24 Oct 2026, shown with their date on every card. */
const MARKET_RATES: MarketRate[] = [
  { id: "mr-delhi", city: "Delhi", state: "Delhi", gold24k: 133190, gold22k: 122090, silver: 180100, petrol: null, diesel: null, note: CITY_NOTE, rateDate: RATE_DATE, order: 1, published: true, updatedAt: null },
  { id: "mr-mumbai", city: "Mumbai", state: "Maharashtra", gold24k: 133240, gold22k: 122140, silver: 180160, petrol: null, diesel: null, note: CITY_NOTE, rateDate: RATE_DATE, order: 2, published: true, updatedAt: null },
  { id: "mr-lucknow", city: "Lucknow", state: "Uttar Pradesh", gold24k: 133300, gold22k: 122190, silver: 180220, petrol: null, diesel: null, note: CITY_NOTE, rateDate: RATE_DATE, order: 3, published: true, updatedAt: null },
  { id: "mr-patna", city: "Patna", state: "Bihar", gold24k: 133450, gold22k: 122330, silver: 180370, petrol: null, diesel: null, note: CITY_NOTE, rateDate: RATE_DATE, order: 4, published: true, updatedAt: null },
  { id: "mr-jaipur", city: "Jaipur", state: "Rajasthan", gold24k: 133360, gold22k: 122250, silver: 180290, petrol: null, diesel: null, note: CITY_NOTE, rateDate: RATE_DATE, order: 5, published: true, updatedAt: null },
];

export async function getMarketRates(): Promise<MarketRate[]> {
  return MARKET_RATES;
}

/** Snapshot of the rates job run at 24 Oct 2026, 9:35 pm IST; each card prints its own `asOf`. */
const RATE_BENCHMARKS: RateBenchmark[] = [
  { id: "rb-gold-usd", key: "gold-usd", label: "Gold — international spot", group: "gold", region: "intl", unit: "$ per troy ounce", value: 3996.9, currency: "USD", decimals: 2, changePct: null, asOf: "2026-10-24T16:05:24.000Z", source: "gold-api.com spot", order: 10, published: true },
  { id: "rb-gold-inr-10g", key: "gold-inr-10g", label: "Gold 24K — spot value", group: "gold", region: "india", unit: "₹ per 10 g, before duty & GST", value: 122001, currency: "INR", decimals: 0, changePct: null, asOf: "2026-10-24T16:05:24.000Z", source: "gold-api.com spot × ECB via frankfurter.app", order: 20, published: true },
  { id: "rb-gold22-inr-10g", key: "gold22-inr-10g", label: "Gold 22K — spot value", group: "gold", region: "india", unit: "₹ per 10 g, before duty & GST", value: 111834, currency: "INR", decimals: 0, changePct: null, asOf: "2026-10-24T16:05:24.000Z", source: "24K spot × 22/24", order: 30, published: true },
  { id: "rb-silver-usd", key: "silver-usd", label: "Silver — international spot", group: "silver", region: "intl", unit: "$ per troy ounce", value: 54.05, currency: "USD", decimals: 2, changePct: null, asOf: "2026-10-24T16:05:23.000Z", source: "gold-api.com spot", order: 40, published: true },
  { id: "rb-silver-inr-kg", key: "silver-inr-kg", label: "Silver — spot value", group: "silver", region: "india", unit: "₹ per kg, before duty & GST", value: 164970, currency: "INR", decimals: 0, changePct: null, asOf: "2026-10-24T16:05:23.000Z", source: "gold-api.com spot × ECB via frankfurter.app", order: 50, published: true },
  { id: "rb-brent", key: "brent", label: "Brent crude", group: "fuel", region: "intl", unit: "$ / barrel", value: 115.22, currency: "USD", decimals: 2, changePct: -3.03, asOf: "2026-10-20T00:00:00.000Z", source: "fred.stlouisfed.org", order: 60, published: true },
  { id: "rb-wti", key: "wti", label: "WTI crude", group: "fuel", region: "intl", unit: "$ / barrel", value: 107.89, currency: "USD", decimals: 2, changePct: -1.93, asOf: "2026-10-20T00:00:00.000Z", source: "fred.stlouisfed.org", order: 70, published: true },
  { id: "rb-us-gasoline", key: "us-gasoline", label: "US petrol — retail average", group: "fuel", region: "intl", unit: "$ / US gallon", value: 4.284, currency: "USD", decimals: 3, changePct: -1.09, asOf: "2026-10-19T00:00:00.000Z", source: "fred.stlouisfed.org", order: 80, published: true },
  { id: "rb-us-diesel", key: "us-diesel", label: "US diesel — retail average", group: "fuel", region: "intl", unit: "$ / US gallon", value: 6.276, currency: "USD", decimals: 3, changePct: 1.57, asOf: "2026-10-19T00:00:00.000Z", source: "fred.stlouisfed.org", order: 90, published: true },
  { id: "rb-usd-inr", key: "usd-inr", label: "US dollar → rupee", group: "currency", region: "intl", unit: "₹ per 1 US dollar", value: 94.94, currency: "INR", decimals: 2, changePct: null, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 100, published: true },
];

export async function getRateBenchmarks(): Promise<RateBenchmark[]> {
  return RATE_BENCHMARKS;
}

/** INR value of one unit of each currency — snapshot of 24 Oct 2026, 10:08 pm IST. */
const CURRENCY_RATES: CurrencyRate[] = [
  { id: "cr-INR", code: "INR", name: "Indian rupee", inrPerUnit: 1, asOf: "2026-10-24T00:02:31.000Z", source: "base currency", order: 0, published: true },
  { id: "cr-USD", code: "USD", name: "US dollar", inrPerUnit: 94.9668, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 10, published: true },
  { id: "cr-AED", code: "AED", name: "UAE dirham", inrPerUnit: 25.8779, asOf: "2026-10-24T00:02:31.000Z", source: "open.er-api.com", order: 20, published: true },
  { id: "cr-GBP", code: "GBP", name: "British pound", inrPerUnit: 126.9036, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 30, published: true },
  { id: "cr-EUR", code: "EUR", name: "Euro", inrPerUnit: 106.2699, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 40, published: true },
  { id: "cr-SAR", code: "SAR", name: "Saudi riyal", inrPerUnit: 25.3428, asOf: "2026-10-24T00:02:31.000Z", source: "open.er-api.com", order: 50, published: true },
  { id: "cr-CAD", code: "CAD", name: "Canadian dollar", inrPerUnit: 67.8426, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 60, published: true },
  { id: "cr-AUD", code: "AUD", name: "Australian dollar", inrPerUnit: 66.6667, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 70, published: true },
  { id: "cr-SGD", code: "SGD", name: "Singapore dollar", inrPerUnit: 74.239, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 80, published: true },
  { id: "cr-QAR", code: "QAR", name: "Qatari riyal", inrPerUnit: 26.109, asOf: "2026-10-24T00:02:31.000Z", source: "open.er-api.com", order: 90, published: true },
  { id: "cr-KWD", code: "KWD", name: "Kuwaiti dinar", inrPerUnit: 306.2787, asOf: "2026-10-24T00:02:31.000Z", source: "open.er-api.com", order: 100, published: true },
  { id: "cr-OMR", code: "OMR", name: "Omani rial", inrPerUnit: 247.1577, asOf: "2026-10-24T00:02:31.000Z", source: "open.er-api.com", order: 110, published: true },
  { id: "cr-BHD", code: "BHD", name: "Bahraini dinar", inrPerUnit: 252.7806, asOf: "2026-10-24T00:02:31.000Z", source: "open.er-api.com", order: 120, published: true },
  { id: "cr-MYR", code: "MYR", name: "Malaysian ringgit", inrPerUnit: 23.2396, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 130, published: true },
  { id: "cr-JPY", code: "JPY", name: "Japanese yen", inrPerUnit: 0.60551, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 140, published: true },
  { id: "cr-CNY", code: "CNY", name: "Chinese yuan", inrPerUnit: 14.2328, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 150, published: true },
  { id: "cr-CHF", code: "CHF", name: "Swiss franc", inrPerUnit: 115.2074, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 160, published: true },
  { id: "cr-HKD", code: "HKD", name: "Hong Kong dollar", inrPerUnit: 12.1051, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 170, published: true },
  { id: "cr-THB", code: "THB", name: "Thai baht", inrPerUnit: 2.8136, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 180, published: true },
  { id: "cr-NZD", code: "NZD", name: "New Zealand dollar", inrPerUnit: 53.9957, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 190, published: true },
  { id: "cr-PKR", code: "PKR", name: "Pakistani rupee", inrPerUnit: 0.342679, asOf: "2026-10-24T00:02:31.000Z", source: "open.er-api.com", order: 200, published: true },
  { id: "cr-BDT", code: "BDT", name: "Bangladeshi taka", inrPerUnit: 0.766627, asOf: "2026-10-24T00:02:31.000Z", source: "open.er-api.com", order: 210, published: true },
  { id: "cr-LKR", code: "LKR", name: "Sri Lankan rupee", inrPerUnit: 0.285457, asOf: "2026-10-24T00:02:31.000Z", source: "open.er-api.com", order: 220, published: true },
  { id: "cr-NPR", code: "NPR", name: "Nepalese rupee", inrPerUnit: 0.625, asOf: "2026-10-24T00:02:31.000Z", source: "open.er-api.com", order: 230, published: true },
  { id: "cr-BGN", code: "BGN", name: "Bulgarian lev", inrPerUnit: 54.3331, asOf: "2026-10-24T00:02:31.000Z", source: "open.er-api.com", order: 500, published: true },
  { id: "cr-BRL", code: "BRL", name: "Brazilian real", inrPerUnit: 18.8147, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 501, published: true },
  { id: "cr-CZK", code: "CZK", name: "Czech koruna", inrPerUnit: 4.3683, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 502, published: true },
  { id: "cr-DKK", code: "DKK", name: "Danish krone", inrPerUnit: 14.2167, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 503, published: true },
  { id: "cr-EGP", code: "EGP", name: "Egyptian pound", inrPerUnit: 1.7162, asOf: "2026-10-24T00:02:31.000Z", source: "open.er-api.com", order: 504, published: true },
  { id: "cr-HUF", code: "HUF", name: "Hungarian forint", inrPerUnit: 0.289779, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 505, published: true },
  { id: "cr-IDR", code: "IDR", name: "Indonesian rupiah", inrPerUnit: 0.005243, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 506, published: true },
  { id: "cr-ILS", code: "ILS", name: "Israeli shekel", inrPerUnit: 30.4136, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 507, published: true },
  { id: "cr-ISK", code: "ISK", name: "Icelandic krona", inrPerUnit: 0.780275, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 508, published: true },
  { id: "cr-KES", code: "KES", name: "Kenyan shilling", inrPerUnit: 0.731176, asOf: "2026-10-24T00:02:31.000Z", source: "open.er-api.com", order: 509, published: true },
  { id: "cr-KRW", code: "KRW", name: "South Korean won", inrPerUnit: 0.071685, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 510, published: true },
  { id: "cr-MXN", code: "MXN", name: "Mexican peso", inrPerUnit: 5.0548, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 511, published: true },
  { id: "cr-NGN", code: "NGN", name: "Nigerian naira", inrPerUnit: 0.07031, asOf: "2026-10-24T00:02:31.000Z", source: "open.er-api.com", order: 512, published: true },
  { id: "cr-NOK", code: "NOK", name: "Norwegian krone", inrPerUnit: 10.1533, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 513, published: true },
  { id: "cr-PHP", code: "PHP", name: "Philippine peso", inrPerUnit: 1.4918, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 514, published: true },
  { id: "cr-PLN", code: "PLN", name: "Polish zloty", inrPerUnit: 24.1838, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 515, published: true },
  { id: "cr-RON", code: "RON", name: "Romanian leu", inrPerUnit: 19.8649, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 516, published: true },
  { id: "cr-RUB", code: "RUB", name: "Russian rouble", inrPerUnit: 1.1649, asOf: "2026-10-24T00:02:31.000Z", source: "open.er-api.com", order: 517, published: true },
  { id: "cr-SEK", code: "SEK", name: "Swedish krona", inrPerUnit: 9.5475, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 518, published: true },
  { id: "cr-TRY", code: "TRY", name: "Turkish lira", inrPerUnit: 1.9089, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 519, published: true },
  { id: "cr-ZAR", code: "ZAR", name: "South African rand", inrPerUnit: 5.7202, asOf: "2026-10-23T00:00:00.000Z", source: "ECB via frankfurter.app", order: 520, published: true },
];

export async function getCurrencyRates(): Promise<CurrencyRate[]> {
  return CURRENCY_RATES;
}

/**
 * Broker tariff snapshot for the brokerage calculator — the same published tariffs
 * AajKaMarket lists (delivery/intraday per order and DP charges per ISIN).
 */
export const BROKER_TARIFFS = [
  { slug: "zerodha", name: "Zerodha", delivery: "₹0", intraday: "₹20 per order", dp: "₹13.5 + 18% GST = ₹15.93 per ISIN" },
  { slug: "angel-one", name: "Angel One", delivery: "₹0", intraday: "₹20 per order", dp: "₹20 per scrip" },
  { slug: "upstox", name: "Upstox", delivery: "₹0", intraday: "₹20 per order", dp: "₹18.5 per scrip" },
  { slug: "kotak-neo", name: "Kotak Neo", delivery: "₹0 (promotional)", intraday: "₹20 per order", dp: "₹20 + GST" },
  { slug: "5paisa", name: "5Paisa", delivery: "0.03% or ₹20", intraday: "0.03% or ₹20", dp: "₹12.5 per scrip" },
  { slug: "icici-direct", name: "ICICI Direct", delivery: "0.55%", intraday: "0.055%", dp: "₹25 + GST" },
];
