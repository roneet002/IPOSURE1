/**
 * Page-wise / section-wise configurable content ka manifest.
 * Admin → Settings me isi manifest se fields render hoti hain, aur public pages
 * `sec.*` / content settings keys ko override ki tarah padhte hain
 * (fallback = messages JSON ya code ka default text).
 */
export interface SectionField {
  key: string;
  label: string;
  /** true = sirf ek input (locale pair nahi), jaise CTA link URL ya show flag */
  single?: boolean;
  /** true = multiline textarea (jaise "Heading | Body" block lists) */
  multiline?: boolean;
  /** admin UI me chhota help text */
  hint?: string;
}

export interface SectionGroup {
  page: string;
  section: string;
  fields: SectionField[];
}

/** Section on/off ka bare key — khaali/1 = dikhega, 0|false|no|hide = chhup jayega. */
const show = (base: string): SectionField => ({
  key: `${base}.show`,
  label: "Hide this section? (blank = visible, 0 = hidden)",
  single: true,
  hint: "0 / false / no / hide likhne par ye section public page par nahi dikhega.",
});

const home = (n: number, name: string): SectionGroup => ({
  page: "Home",
  section: name,
  fields: [
    { key: `sec.home.s${n}.title`, label: "Title" },
    { key: `sec.home.s${n}.sub`, label: "Subtitle" },
    { key: `sec.home.s${n}.content`, label: "Extra content line" },
    { key: `sec.home.s${n}.cta_label`, label: "CTA button label" },
    { key: `sec.home.s${n}.cta_href`, label: "CTA link (URL)", single: true },
    show(`sec.home.s${n}`),
  ],
});

/** Home ke newer sections (Deep-Dive / Calculators / Guides / FAQ) — title + sub + hide. */
const homeSec = (id: string, name: string): SectionGroup => ({
  page: "Home",
  section: name,
  fields: [
    { key: `sec.home.${id}.title`, label: "Title" },
    { key: `sec.home.${id}.sub`, label: "Subtitle" },
    { key: `sec.home.${id}.content`, label: "Extra content line" },
    show(`sec.home.${id}`),
  ],
});

/** Sirf show/hide control (jis section ka heading sec keys se nahi, content/messages se chalta he). */
const toggleOnly = (id: string, name: string): SectionGroup => ({
  page: "Home",
  section: name,
  fields: [show(`sec.home.${id}`)],
});

const page = (id: string, name: string, extra: SectionField[] = []): SectionGroup => ({
  page: name,
  section: "Page hero",
  fields: [
    { key: `sec.page.${id}.eyebrow`, label: "Eyebrow" },
    { key: `sec.page.${id}.title`, label: "Title" },
    { key: `sec.page.${id}.sub`, label: "Subtitle" },
    { key: `sec.page.${id}.content`, label: "Extra content line" },
    { key: `sec.page.${id}.cta_label`, label: "CTA button label" },
    { key: `sec.page.${id}.cta_href`, label: "CTA link (URL)", single: true },
    ...extra,
  ],
});

/** Body blocks field: har line "Heading | Body text" (khaali = code ka default text). */
const blocks = (id: string, label?: string): SectionField => ({
  key: `sec.page.${id}.blocks`,
  label: label ?? "Body blocks (har line: Heading | Body text)",
  multiline: true,
  hint: "Ek line = ek heading + paragraph. Jitni lines chahen utni bana sakte ho.",
});

export const CONTENT_MANIFEST: SectionGroup[] = [
  home(1, "Mainboard IPO List"),
  home(2, "Open IPO"),
  home(3, "Upcoming IPO"),
  home(4, "IPO Subscription Status"),
  home(5, "IPO Allotment Status"),
  home(6, "IPO Calendar"),
  home(7, "Listed IPO Performance"),
  home(8, "IPO News & Updates"),
  home(9, "IPO Podcast"),
  home(10, "IPO Basics + FAQ"),
  homeSec("dd", "IPO Deep-Dive"),
  homeSec("calc", "IPO Calculators + newsletter"),
  homeSec("guides", "IPO Guides Hub"),
  homeSec("faq", "Home FAQ accordion"),
  toggleOnly("tools", "Free tools strip"),
  toggleOnly("glossary", "Glossary A–Z + broker 4 steps"),
  page("openIpos", "Open IPOs page"),
  page("upcomingIpos", "Upcoming IPOs page"),
  page("allotment", "Allotment page"),
  page("calendar", "Calendar page"),
  page("performance", "Performance page"),
  page("recentlyListed", "Recently Listed page"),
  page("news", "News page"),
  page("podcast", "Podcast page"),
  page("basics", "Basics page"),
  page("faq", "FAQ page"),
  page("glossary", "Glossary page"),
  page("directory", "IPO Directory page"),
  page("applyGuide", "Apply Guide page"),
  page("about", "About page", [blocks("about")]),
  page("contact", "Contact page", [blocks("contact", "Contact page notes (har line: Heading | Body text)")]),
  page("privacy", "Privacy page", [blocks("privacy")]),
  page("terms", "Terms page", [blocks("terms")]),
];

/** API allowlist ke liye: valid `sec.*` override key pattern. */
export const SECTION_KEY_RE =
  /^sec\.(home\.s\d+|home\.(dd|calc|guides|faq|tools|glossary)|page\.[a-zA-Z]+)\.((title|sub|eyebrow|content|cta_label|blocks)\.(en|hi|gu|hinglish)|cta_href|show)$/;

/* ------------------------------------------------------------------ site copy */

/**
 * Content namespaces jo DB se override ho sakte hain (`getSiteContent()` — src/lib/api.ts).
 * Settings key = `<namespace>.<name>` (bare = har bhasha me same) ya
 * `<namespace>.<name>.<locale>` (per-language). Locale suffix na mile to `.en` value chalti he.
 */
export const CONTENT_KEY_RE =
  /^(footer|legal|tools|faq|nav|news|calc|glossary|category|badge|misc|msg)\.[a-zA-Z0-9_.]{1,64}$/;

export interface CopyField {
  key: string;
  label: string;
  multiline?: boolean;
  hint?: string;
}

export interface CopyGroup {
  title: string;
  fields: CopyField[];
}

/** Admin → Settings ka "Site copy" section — `getSiteContent()` ke defaults yahan badalte hain. */
export const SITE_COPY_GROUPS: CopyGroup[] = [
  {
    title: "Header (menu + logo tagline)",
    fields: [
      {
        key: "nav.tagline",
        label: "Logo ke niche ki tagline",
        hint: "Khaali = default “MAINBOARD IPO • INDIA • NEWS • ALLOTMENT”.",
      },
      {
        key: "nav.links",
        label: "Menu links (har line: Label | /path)",
        multiline: true,
        hint: "Khaali = built-in menu (translated labels). Bharnge to yahi menu dikhega, label verbatim.",
      },
      { key: "nav.cta", label: "Header red button label", hint: "Khaali = default “Live IPO”." },
    ],
  },
  {
    title: "Footer — column headings",
    fields: [
      { key: "footer.marketHeading", label: "Data column heading" },
      { key: "footer.brokerHeading", label: "Tools column heading" },
      { key: "footer.companyHeading", label: "Company column heading" },
      { key: "footer.guidesHeading", label: "Guides column heading" },
      { key: "footer.yearHeading", label: "IPO by Year heading" },
      { key: "footer.sectorHeading", label: "IPO by Sector heading" },
      { key: "footer.toolsHeading", label: "Free Tools strip heading" },
      { key: "footer.directoryAll", label: "“All IPOs” link label" },
      { key: "footer.toolsAllLabel", label: "All-calculators link label" },
      { key: "footer.toolsAllHref", label: "All-calculators link (URL)", hint: "Khaali = /tools." },
    ],
  },
  {
    title: "Footer — column links (har line: Label | /path)",
    fields: [
      { key: "footer.marketLinks", label: "Data column links", multiline: true },
      { key: "footer.brokerLinks", label: "Tools column links", multiline: true },
      {
        key: "footer.companyLinks",
        label: "Company column links",
        multiline: true,
        hint: "Khaali = default (About Us, Contact Us).",
      },
      {
        key: "footer.guidesLinks",
        label: "Guides & Policies links",
        multiline: true,
        hint: "Khaali = default (IPO Basics, Glossary, FAQ, Privacy, Terms).",
      },
    ],
  },
  {
    title: "Footer — join-channels card",
    fields: [
      { key: "footer.communityHeading", label: "Card heading" },
      { key: "footer.communityNote", label: "Card note (rich text)", multiline: true },
      { key: "footer.channelTelegram", label: "Telegram tile label" },
      { key: "footer.channelWhatsapp", label: "WhatsApp tile label" },
    ],
  },
  {
    title: "Legal / disclaimer block",
    fields: [
      { key: "legal.disclaimerTitle", label: "Disclaimer title" },
      { key: "legal.disclaimer", label: "Disclaimer body", multiline: true },
      { key: "legal.sourcesTitle", label: "Sources title" },
      { key: "legal.sources", label: "Sources body", multiline: true },
      { key: "legal.riskTitle", label: "Risk title" },
      { key: "legal.risk", label: "Risk body", multiline: true },
      { key: "legal.copyright", label: "Copyright line" },
    ],
  },
  {
    title: "Tools / calculators (home strip + /tools pages)",
    fields: [
      { key: "tools.section.heading", label: "Home strip heading" },
      { key: "tools.section.note", label: "Home strip note" },
      { key: "tools.section.cta", label: "Home strip button label" },
      { key: "tools.section.ctaHref", label: "Home strip button link" },
      { key: "tools.page.title", label: "/tools SEO title" },
      { key: "tools.page.description", label: "/tools SEO description", multiline: true },
      { key: "tools.page.heading", label: "/tools page heading" },
      { key: "tools.page.intro", label: "/tools page intro", multiline: true },
      { key: "tools.page.sourcesHeading", label: "/tools “sources” heading" },
      { key: "tools.page.sourcesBody", label: "/tools “sources” body", multiline: true },
      { key: "tools.detail.howHeading", label: "Calculator “how to use” heading" },
      {
        key: "tools.page.keywords",
        label: "/tools SEO keywords (comma separated)",
        multiline: true,
        hint: "Khaali = built-in keyword list.",
      },
    ],
  },
  {
    title: "Calculator categories + FAQ heading",
    fields: [
      { key: "category.loans", label: "Category label — loans" },
      { key: "category.investments", label: "Category label — investments" },
      { key: "category.savings", label: "Category label — savings" },
      { key: "category.tax", label: "Category label — tax" },
      { key: "category.government-schemes", label: "Category label — govt schemes" },
      { key: "faq.defaultHeading", label: "FAQ section heading (default)" },
    ],
  },
  {
    title: "News category labels",
    fields: [
      { key: "news.cat.ipo", label: "IPO news pill label" },
      { key: "news.cat.finance", label: "Finance news pill label" },
      { key: "news.cat.market", label: "Market news pill label" },
      { key: "news.short.ipo", label: "IPO pill (short)" },
      { key: "news.short.finance", label: "Finance pill (short)" },
      { key: "news.short.market", label: "Market pill (short)" },
    ],
  },
  {
    title: "UI labels — status pills + header menu (messages override)",
    fields: [
      { key: "msg.badges.open", label: "Status pill — Open" },
      { key: "msg.badges.upcoming", label: "Status pill — Upcoming" },
      { key: "msg.badges.closed", label: "Status pill — Closed" },
      { key: "msg.badges.listed", label: "Status pill — Listed" },
      { key: "msg.nav.home", label: "Menu — Home" },
      { key: "msg.nav.ipoList", label: "Menu — IPO list" },
      { key: "msg.nav.upcomingIpo", label: "Menu — Upcoming" },
      { key: "msg.nav.performance", label: "Menu — Performance" },
      { key: "msg.nav.allotment", label: "Menu — Allotment" },
      { key: "msg.nav.calendar", label: "Menu — Calendar" },
      { key: "msg.nav.tools", label: "Menu — Tools" },
      { key: "msg.nav.news", label: "Menu — News" },
      { key: "msg.nav.liveIpo", label: "Header red button" },
      {
        key: "msg.badges.mainboard",
        label: "Mainboard badge",
        hint: "Aise hi kisi bhi UI label ko badalne ka key: msg.<group>.<key> (settings table me) — site ke har t() label ke liye.",
      },
    ],
  },
  {
    title: "Financials chart — legend + hover tooltip labels (IPO detail page)",
    fields: [
      { key: "msg.ipoDetail.finTitle", label: "Chart heading ({name} = company name)" },
      { key: "msg.ipoDetail.finUnit", label: "Unit line (e.g. In Crs.)" },
      { key: "msg.ipoDetail.finSeriesAssets", label: "Series — Total Assets" },
      { key: "msg.ipoDetail.finSeriesRevenue", label: "Series — Total Revenue" },
      { key: "msg.ipoDetail.finSeriesPat", label: "Series — Profit After Tax" },
      { key: "msg.ipoDetail.finSeriesNetWorth", label: "Series — Net Worth" },
      { key: "msg.ipoDetail.finSeriesReserves", label: "Series — Reserves And Surplus" },
      {
        key: "msg.ipoDetail.finSeriesBorrowing",
        label: "Series — Total Borrowing",
        hint: "Ye 6 labels legend aur bar-tooltip dono me lagte hain (IPO detail page ka Financials chart).",
      },
    ],
  },
  {
    title: "Objective of the IPO — home Deep-Dive first tab + detail page block",
    fields: [
      {
        key: "msg.one.ddTabObjective",
        label: "Home Deep-Dive — first tab label",
        hint: "Home page ke IPO Deep-Dive section ka pehla (default) tab.",
      },
      { key: "msg.one.ddObjHead", label: "Home tab — right column heading (use of proceeds)" },
      { key: "msg.ipoDetail.tabObjective", label: "Detail page — section pill label" },
      { key: "msg.ipoDetail.objectiveTitle", label: "Heading / block title" },
      {
        key: "msg.ipoDetail.objectiveNote",
        label: "Explainer line (ek line)",
        hint: "Bullets `ipos.detail_json.objectives` se aate hain (Admin → IPOs → Edit → 8 · Issue objectives); ye line sirf heading ke niche ka explainer he.",
      },
    ],
  },
  {
    title: "Home Glossary chips + calculator sample figures",
    fields: [
      {
        key: "glossary.curated",
        label: "Glossary chip order (comma separated slugs)",
        multiline: true,
        hint: "Khaali = built-in 13 slugs. Jo slug DB glossary me nahi milega wo chip banega nahi.",
      },
      { key: "calc.sample.price", label: "Sample — issue price (₹)" },
      { key: "calc.sample.lotSize", label: "Sample — lot size (shares)" },
      { key: "calc.sample.lots", label: "Sample — lots applied" },
      { key: "calc.sample.issue", label: "Sample — allotment card issue price (₹)" },
      { key: "calc.sample.listing", label: "Sample — expected listing price (₹)" },
      { key: "calc.sample.charges", label: "Sample — brokerage / charges (₹)" },
      { key: "calc.sample.sub", label: "Sample — subscription (× times)" },
    ],
  },
  {
    title: "Misc UI strings",
    fields: [
      { key: "misc.notFound", label: "404 page heading" },
      { key: "misc.notFoundSub", label: "404 page body line" },
      { key: "misc.allotmentEmpty", label: "Allotment checker — empty timeline line" },
      { key: "misc.pageHeroHome", label: "Breadcrumb first crumb (khaali = site name)" },
    ],
  },
  {
    title: "Calculator rate card — government rates & limits (plain numbers, no ₹ or %)",
    fields: [
      { key: "calc.epfRate", label: "EPF interest rate (%)" },
      { key: "calc.epsWageCeiling", label: "EPF wage ceiling (₹/month)" },
      { key: "calc.epfAdminChargePct", label: "EPF admin charge (%)" },
      { key: "calc.ppfRate", label: "PPF interest rate (%)" },
      { key: "calc.ppfMinYearly", label: "PPF minimum deposit (₹/year)" },
      { key: "calc.ppfMaxYearly", label: "PPF maximum deposit (₹/year)" },
      { key: "calc.ssyRate", label: "Sukanya Samriddhi rate (%)" },
      { key: "calc.ssyMinYearly", label: "SSY minimum deposit (₹/year)" },
      { key: "calc.ssyMaxYearly", label: "SSY maximum deposit (₹/year)" },
      { key: "calc.ssyDepositYears", label: "SSY deposit years" },
      { key: "calc.ssyMaturityYears", label: "SSY maturity years" },
      { key: "calc.taxFyLabel", label: "Income-tax FY label", hint: "Jaise “FY 2026-27 (AY 2027-28)”." },
      { key: "calc.cessPct", label: "Health & education cess (%)" },
      { key: "calc.newStdDeduction", label: "New regime standard deduction (₹)" },
      { key: "calc.oldStdDeduction", label: "Old regime standard deduction (₹)" },
      { key: "calc.newRebateIncomeLimit", label: "New regime rebate income limit (₹)" },
      { key: "calc.newRebateMax", label: "New regime max rebate (₹)" },
      { key: "calc.oldRebateIncomeLimit", label: "Old regime rebate income limit (₹)" },
      { key: "calc.oldRebateMax", label: "Old regime max rebate (₹)" },
      { key: "calc.newSurchargeCapPct", label: "New regime surcharge cap (%)" },
      { key: "calc.deduction80C", label: "80C limit (₹)" },
      { key: "calc.deduction80CCD1B", label: "80CCD(1B) limit (₹)" },
      { key: "calc.deduction80D", label: "80D limit (₹)" },
      { key: "calc.rateSource", label: "Rate source line (calculator pages par dikhta he)" },
      { key: "calc.rateNote", label: "Rate note line" },
      { key: "calc.taxNote", label: "Tax note line" },
      { key: "calc.updatedAt", label: "Rates last updated (text)", hint: "Jaise “1 April 2026”." },
    ],
  },
  {
    title: "Calculator tax slabs (har line: upper limit | rate %) — 0 = no limit",
    fields: [
      {
        key: "calc.slabs.new",
        label: "New regime slabs",
        multiline: true,
        hint: "Example: 400000 | 0  /  800000 | 5  /  0 | 30. Khaali = built-in slabs.",
      },
      { key: "calc.slabs.old", label: "Old regime slabs", multiline: true },
      { key: "calc.surcharge.new", label: "New regime surcharge slabs", multiline: true },
      { key: "calc.surcharge.old", label: "Old regime surcharge slabs", multiline: true },
    ],
  },
];
