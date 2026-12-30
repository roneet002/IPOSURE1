/**
 * Data layer for the ported tools section and footer.
 *
 * Site copy (`getSiteContent`) and the calculator rate card / tax slabs
 * (`getCalcSettings`) start from the snapshots below and then get overridden by
 * Admin → Settings rows — see src/lib/content-manifest.ts (SITE_COPY_GROUPS) for the
 * keys the admin UI exposes. Nothing here needs a deploy to change wording or a rate.
 * The exported function names match the ones the copied components import, so the
 * calculator components work unchanged.
 */

import type { CalcSettings, TaxSlab } from "@/lib/types";
import { TOOLS, type ToolDefinition } from "@/lib/tools";
import { safeHref } from "@/lib/safe-url";
import { getSettings } from "@/lib/queries";
import { CONTENT_KEY_RE } from "@/lib/content-manifest";
import { APP_LOCALES } from "@/lib/locales";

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
    "Check Allotment | /allotment\nIPO Podcast | /podcast\nMoney & Finance News | /news",
  "footer.companyHeading": "Company",
  "footer.companyLinks": "About Us | /about\nContact Us | /contact",
  "footer.guidesHeading": "Guides & Policies",
  "footer.guidesLinks":
    "IPO Basics | /basics\nGlossary | /glossary\nFAQ | /faq\nPrivacy Policy | /privacy\nTerms of Use | /terms",
  "footer.yearHeading": "IPO by Year",
  "footer.sectorHeading": "IPO by Sector",
  "footer.directoryAll": "All IPOs",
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
    "IPO data, subscription figures and listing statistics are compiled from publicly accessible exchange records (NSE/BSE), statutory filings (SEBI) and registrar publications. All data is provided on an \"as is\" basis without warranty of any kind.",
  "legal.riskTitle": "Market Risk & Affiliate Disclosure:",
  "legal.risk":
    "Securities and mutual fund investments are subject to market risks; read all offer-related documents carefully. Account opening links to stock brokers on this website may carry affiliate tracking through which we may earn a referral commission at zero extra cost to you. Editorial reviews and calculated figures remain strictly independent.",
  "legal.copyright": "All rights reserved. For informational and educational purposes only.",

  // ---------------------------------------------------------------- Tools copy
  "tools.section.heading": "Free calculators",
  "tools.section.note": "12 tools — loans, deposits, mutual funds, schemes, tax and GST",
  "tools.section.cta": "All tools",
  "tools.section.ctaHref": "/tools",
  "tools.page.title": "Free Indian finance calculators — SIP to GST",
  "tools.page.description":
    "Free calculators for Indian investors and taxpayers: SIP, SWP, XIRR, loan EMI, FD, RD, PPF, Sukanya Samriddhi, EPF, income tax and GST.",
  "tools.page.heading": "Free calculators",
  "tools.page.intro":
    "12 tools for loans, deposits, mutual funds, government schemes, tax and GST. Everything runs in your browser or reads our own database — no sign-up, no API keys, no third-party tracker.",
  "tools.page.sourcesHeading": "Where the numbers come from",
  "tools.page.sourcesBody":
    "Interest rates and tax slabs are maintained by our team, and every calculator runs entirely in your browser. A rate change never needs a code deploy, and an upstream site blocking bots can never break the calculators.",
  "tools.detail.howHeading": "How to use this calculator",
  /** Khaali = /tools page ka built-in keyword list. */
  "tools.page.keywords": "",

  // --------------------------------------------------------------------- Other
  "faq.defaultHeading": "Frequently asked questions",

  // ------------------------------------------------------- Header nav + tagline
  "nav.tagline": "MAINBOARD IPO • INDIA • NEWS • ALLOTMENT",
  /** Khaali = built-in 8-item menu (translated labels). Bhara ho to yahi menu use hota he. */
  "nav.links": "",
  /** Khaali = messages JSON ka `nav.liveIpo`. */
  "nav.cta": "",

  // ------------------------------------------------------------ News + badges
  "news.cat.ipo": "IPO NEWS",
  "news.cat.finance": "FINANCE NEWS",
  "news.cat.market": "MARKET NEWS",
  "news.short.ipo": "IPO",
  "news.short.finance": "Finance",
  "news.short.market": "Market",

  // ----------------------------------------- Home glossary chips + calc samples
  "glossary.curated":
    "allotment,anchor-investor,asba,book-building-process,cut-off-price,drhp,lot-size,qib,nii,rii,registrar-to-an-issue,red-herring-prospectus,subscription",
  "calc.sample.price": "163",
  "calc.sample.lotSize": "90",
  "calc.sample.lots": "1",
  "calc.sample.issue": "163",
  "calc.sample.listing": "248",
  "calc.sample.charges": "0.5",
  "calc.sample.sub": "3.6",

  // ---------------------------------------------------------------- Misc strings
  "misc.notFound": "",
  "misc.notFoundSub": "",
  "misc.allotmentEmpty": "",
  /** Breadcrumb ka pehla crumb — khaali ho to settings ka site_name. */
  "misc.pageHeroHome": "",
};

/**
 * `settings` rows ko code defaults ke upar chadha deta he.
 * Key shapes: `footer.yearHeading` (har bhasha same) ya `footer.yearHeading.hi` (per locale).
 * Sirf CONTENT_KEY_RE namespaces hi allow hote hain — baaki settings keys copy nahi bante.
 */
function mergeSettings(out: SiteContent, settings: Record<string, string>, locale?: string): void {
  const wanted = locale && (APP_LOCALES as readonly string[]).includes(locale) ? locale : "en";
  const byBase = new Map<string, Record<string, string>>();
  for (const [key, raw] of Object.entries(settings)) {
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) continue;
    const m = key.match(/^(.+)\.(en|hi|gu|hinglish)$/);
    const base = m ? m[1] : key;
    if (!CONTENT_KEY_RE.test(base)) continue;
    const bag = byBase.get(base) ?? {};
    bag[m ? m[2] : ""] = value;
    byBase.set(base, bag);
  }
  for (const [base, bag] of byBase) {
    const value = bag[wanted] ?? bag.en ?? bag[""];
    if (value) out[base] = value;
  }
}

/**
 * Site copy: `CONTENT` defaults + admin → Settings overrides (`getSiteContent(locale)`
 * mangne par us bhasha ka override bhi milta he). DB fail ho to code defaults chalte hain.
 */
export async function getSiteContent(locale?: string): Promise<SiteContent> {
  const out: SiteContent = { ...CONTENT };
  try {
    mergeSettings(out, await getSettings(), locale);
  } catch {
    // DB unavailable — static snapshot is the fallback by design.
  }
  return out;
}

/** Non-awaiting helper for already-loaded settings maps (Footer etc.). */
export function siteContentFrom(settings: Record<string, string>, locale?: string): SiteContent {
  const out: SiteContent = { ...CONTENT };
  mergeSettings(out, settings, locale);
  return out;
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

export interface ContentBlock {
  heading: string;
  body: string;
}

/**
 * "Heading | Body text" paragraph list (About / Privacy / Terms / Contact page bodies).
 * Ek line = ek block; `|` ke bagal ka hissa body. Sirf heading bhi chalega.
 */
export function contentBlocks(value: string | null | undefined): ContentBlock[] {
  return contentLines(value)
    .map((line) => {
      const [heading, ...rest] = line.split("|");
      const h = (heading ?? "").trim();
      const b = rest.join("|").trim();
      return h || b ? { heading: h, body: b } : null;
    })
    .filter((x): x is ContentBlock => x !== null && (x.heading !== "" || x.body !== ""));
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
 * Rate card for the government-scheme and tax calculators. Snapshot of the published
 * government rates (MoneyNaama has no Admin → Calculator settings screen for these).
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

/**
 * Calculator rate card + tax slabs.
 * Admin → Settings → "Calculator rate card" (`calc.*` keys) se override hota he:
 * scalar fields plain values (`calc.ppfRate` = 8.2), slabs newline lines me
 * (`calc.slabs.new` = "1000000 | 30" — pehla number upper limit, doosra rate %).
 * Kuch na bhara ho to code ka DEFAULT_CALC/SEED_CALC snapshot chalta he.
 */
export async function getCalcSettings(): Promise<CalcSettings> {
  const row = { ...DEFAULT_CALC, ...SEED_CALC } as Record<string, unknown>;
  let settings: Record<string, string> = {};
  try {
    settings = await getSettings();
  } catch {
    settings = {};
  }
  const SLAB_KEYS: Record<string, string> = {
    "slabs.new": "newSlabs",
    "slabs.old": "oldSlabs",
    "surcharge.new": "newSurcharge",
    "surcharge.old": "oldSurcharge",
  };
  for (const [key, raw] of Object.entries(settings)) {
    if (!key.startsWith("calc.")) continue;
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value) continue;
    const field = key.slice("calc.".length).replace(/\.(en|hi|gu|hinglish)$/, "");
    const slabField = SLAB_KEYS[field];
    if (slabField) row[slabField] = value.split(/\r?\n/);
    else if (/^[a-zA-Z0-9_.-]{1,40}$/.test(field)) row[field] = value;
  }
  const text = (key: string, fallback: string): string =>
    typeof row[key] === "string" && String(row[key]).trim() ? String(row[key]).trim() : fallback;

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
    taxNote: text("taxNote", ""),
    rateNote: text("rateNote", ""),
    rateSource: text("rateSource", ""),
    updatedAt: typeof row.updatedAt === "string" && row.updatedAt.trim() ? row.updatedAt.trim() : null,
  };
}

