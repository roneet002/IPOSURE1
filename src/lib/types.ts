// Shared domain types (map 1:1 to MariaDB rows)

export type IpoStatus = "upcoming" | "open" | "closed" | "listed";
export type IpoCategory = "mainboard" | "sme";

/* ------------------------------------------------------------------ IPO detail page
 * `ipos.detail_json` ka parsed shape. Har block optional hai — admin ne abhi fill nahi
 * kiya to public page us section ko skip karta hai (khaali table kabhi nahi dikhate).
 */
export interface LabelValue {
  label: string;
  value: string;
}

export interface IpoDetail {
  /** "Subscription Details" card — category-wise final multiples (bars). */
  subscription?: { category: string; times: string }[];
  subscriptionNote?: string;
  /** "IPO Details" card ka KV list (face value, fresh issue, registrar, lead manager...). */
  keyValues?: LabelValue[];
  /** "Market Lot Size" card. */
  lotIntro?: string;
  lots?: { application: string; lots: string; shares: string; amount: string }[];
  /** "IPO Documents" card (DRHP / RHP / ...) — url khaali ho to label hi dikhega. */
  documents?: { label: string; url: string }[];
  /** "IPO Reservation" card: intro line + category-wise shares offered + total. */
  reservationIntro?: string;
  reservation?: {
    category: string;
    sharesOffered: string;
    maxAllottees?: string;
    /** Pie chart ka share (0-100). Indent = sub-category (bHNI/sHNI). */
    percent?: number;
    indent?: boolean;
  }[];
  reservationTotal?: string;
  /** "Subscription Status" day-wise table (QIB / NII split bHNI+sHNI / Retail / Total). */
  statusIntro?: string;
  statusDays?: {
    day: string;
    asOn: string;
    qib: string;
    nii: string;
    bhni: string;
    shni: string;
    retail: string;
    total: string;
  }[];
  /** "Anticipated Subscription on the basis of Applications" box. */
  applications?: { total: string; bhni: string; shni: string; retail: string };
  statusNote?: string;
  /** "Valuations" card — 3 groups (Earnings / Returns / Fundamentals). */
  valuations?: { earnings: LabelValue[]; returns: LabelValue[]; fundamentals: LabelValue[] };
  valuationsNote?: string;
  /** "Financials (In Crs.)" grouped bar chart. */
  financials?: {
    period: string;
    totalAssets: number;
    totalRevenue: number;
    pat: number;
    netWorth: number;
    reserves: number;
    borrowing: number;
  }[];
  financialsNote?: string;
  /** "Promoter(s)" + "Issue Objectives" cards. */
  promotersText?: string;
  promoterPre?: string;
  promoterPost?: string;
  objectives?: string[];
  /** "Peers Comparison" table. */
  peers?: { name: string; pb: string; pe: string; ronw: string; revenue: string }[];
  /** Contact Details + Registrar Contact Details cards. */
  companyContact?: { name: string; phone: string; email: string; website: string; address: string };
  registrarContact?: { name: string; phone: string; email: string; website: string; address: string };
  /** Per-IPO FAQ accordion. */
  faqs?: { q: string; a: string }[];
  /**
   * Detail page ka hero copy (admin block 10). Na bhara ho to default:
   * industry / "<name> IPO" / about ka plain text.
   */
  hero?: { eyebrow?: string; title?: string; sub?: string };
  /**
   * Detail page ke fixed labels ke per-IPO overrides (admin block 10) — bhara hua value
   * message JSON ke default ko beat karta he.
   */
  labels?: {
    related?: string;
    performance?: string;
    issuePrice?: string;
    listingPrice?: string;
    listingGain?: string;
    currentPrice?: string;
    exchange?: string;
  };
  /** Related IPOs strip me kitne cards dikhenge (default 3, 1-6). */
  relatedCount?: number;
  /**
   * "Kahan dikhega" (admin block 0) — sirf chhupe hue surface ids yahan likhte he,
   * group-wise. Ids ka registry + labels `src/lib/surfaces.ts` me he.
   * Undefined / khaali = IPO har surface par dikhta he (purani rows ka behavior).
   */
  hide?: { home?: string[]; detail?: string[]; table?: string[] };
}

export interface Ipo {
  id: number;
  name: string;
  slug: string;
  logo_url: string | null;
  category: IpoCategory;
  industry: string | null;
  about: string | null;
  website: string | null;
  registrar: string | null;
  registrar_url: string | null;
  tag: string | null;
  price_min: number | null;
  price_max: number | null;
  lot_size: number | null;
  issue_size_cr: number | null;
  /** Deep-dive: promoter holding IPO se pehle/baad (%). */
  promoter_pre: number | null;
  promoter_post: number | null;
  /** Deep-dive: fresh issue / OFS split (₹ Cr). */
  fresh_issue_cr: number | null;
  ofs_cr: number | null;
  /** Deep-dive: latest FY revenue / net profit (₹ Cr). */
  revenue_cr: number | null;
  profit_cr: number | null;
  /** Deep-dive: P/E at upper band + MoneyNaama score (0-5). */
  pe_ratio: number | null;
  rating: number | null;
  /** Deep-dive: newline-separated lists. */
  strengths: string | null;
  risks: string | null;
  /** Detail-page blocks (subscription/reservation/valuations/financials/peers/contacts/faqs). */
  detail: IpoDetail | null;
  /** Row ka last-edit timestamp (detail page ke "Updated … IST" pill ke liye). */
  updated_at: string | null;
  open_date: string | null;
  close_date: string | null;
  allotment_date: string | null;
  listing_date: string | null;
  status: IpoStatus;
  drhp_filed: number;
  watchlist: number;
  sub_total: number | null;
  sub_qib: number | null;
  sub_nii: number | null;
  sub_rii: number | null;
  perf_issue_price: number | null;
  perf_listing_price: number | null;
  perf_listing_gain_pct: number | null;
  perf_current_price: number | null;
  perf_gain_from_issue_pct: number | null;
}

export interface NewsItem {
  id: number;
  category: "ipo" | "finance" | "market";
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  image_url: string | null;
  published_at: string;
  status: number;
}

export interface Podcast {
  id: number;
  episode_no: number;
  title: string;
  description: string | null;
  duration_min: number;
  published_on: string;
  category: string | null;
  host: string | null;
  audio_url: string | null;
  instagram_url: string | null;
  youtube_url: string | null;
  featured: number;
  status: number;
}

export interface Faq {
  id: number;
  question: string;
  answer: string;
  sort_order: number;
  status: number;
}

export interface GlossaryTerm {
  id: number;
  term: string;
  slug: string;
  definition: string;
  /** Thematic group ("IPO Basics", "Allotment, Payment & Refunds"…) — NULL = "More Terms". */
  grp: string | null;
  sort_order: number;
  status: number;
}

export interface LearnArticle {
  id: number;
  type: "basics";
  title: string;
  slug: string;
  content: string | null;
  sort_order: number;
  status: number;
}

export interface CalendarEvent {
  id: number;
  ipo_id: number;
  ipo_name: string;
  ipo_slug: string;
  event_date: string;
  event_type: "open" | "close" | "allotment" | "listing";
  /* extra ipo details — calendar day-detail panel ke liye */
  status?: IpoStatus;
  industry?: string | null;
  category?: IpoCategory;
  price_min?: number | null;
  price_max?: number | null;
  lot_size?: number | null;
  issue_size_cr?: number | null;
  open_date?: string | null;
  close_date?: string | null;
  allotment_date?: string | null;
  listing_date?: string | null;
  /** Event ke IPO ka detail_json — "Kahan dikhega" (calendar) visibility filter ke liye. */
  detail?: IpoDetail | null;
}

export interface TimelineStep {
  id: number;
  ipo_id: number;
  step_no: number;
  step_name: string;
  step_desc: string | null;
  step_status: "done" | "pending";
  done_date: string | null;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: "superadmin" | "admin" | "editor";
  status: number;
  created_at: string;
}

// ------------------------------------------------------------- Tools (ported suite)

/** One FAQ row attached to a calculator in the tools registry. */
export interface ToolFaq {
  question: string;
  answer: string;
}

/** A tax or surcharge bracket. `upto: 0` means "no upper limit" (the top bracket). */
export interface TaxSlab {
  upto: number;
  rate: number;
}

/** Every government-scheme rate and tax parameter the calculators use, in one document. */
export interface CalcSettings {
  id: string;
  key: string;
  epfRate: number;
  epsWageCeiling: number;
  epfAdminChargePct: number;
  ppfRate: number;
  ppfMinYearly: number;
  ppfMaxYearly: number;
  ssyRate: number;
  ssyMinYearly: number;
  ssyMaxYearly: number;
  ssyDepositYears: number;
  ssyMaturityYears: number;
  taxFyLabel: string;
  newSlabs: TaxSlab[];
  oldSlabs: TaxSlab[];
  newSurcharge: TaxSlab[];
  oldSurcharge: TaxSlab[];
  newSurchargeCapPct: number;
  newStdDeduction: number;
  oldStdDeduction: number;
  newRebateIncomeLimit: number;
  newRebateMax: number;
  oldRebateIncomeLimit: number;
  oldRebateMax: number;
  cessPct: number;
  deduction80C: number;
  deduction80CCD1B: number;
  deduction80D: number;
  taxNote: string;
  rateNote: string;
  rateSource: string;
  updatedAt: string | null;
}
