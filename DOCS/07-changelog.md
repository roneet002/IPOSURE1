# 07 — Changelog (project IPOSURE1)

Dates IST (Asia/Kolkata) me. "Verified" = khud check kiya (browser/screenshot/curl/build),
"Untested" = code likha hai par abhi run nahi kiya.

Note: yeh changelog IPOSURE + IPOSURE1 dono ka shared record hai (IPOSURE1, IPOSURE se clone
kiya gaya tha isliye purani entries dono par apply hoti hain).

## 2026-12-04 — Initial full-stack build

- Next.js 16 + React 19 + TS + Tailwind v4 scaffold; MariaDB portable (3307) schema + seed
- Auth (superadmin/admin/editor), page-wise admin panel, REST JSON APIs (public + admin)
- Public pages: home, open/upcoming/recently-listed, ipo detail, gmp, gmp-guide, allotment,
  calendar, performance, news(+detail), podcast, basics(+detail), faq, glossary, about,
  contact, privacy, terms
- i18n EN/HI; SEO metadata + sitemap + robots + JSON-LD
- Build + smoke tests pass (Verified)

## 2026-12-04 — Home UI reference-design parity (IPOSURE)

- Hero trailing-dot strip, `max-w-[480px]` title wrap fix, footer parity
- `npm run build` clean; routes `/en`, `/hi`, `/admin/login`, APIs smoke OK (Verified)

## 2026-12-04/05 — IPOSURE1 clone + red-yellow-white UI

- Poora project `D:\WORK\IPOSURE1` par clone (alag port 3001, alag DB `iposure1`, alag `.env`)
- `db/schema.sql` me `USE iposure1` fix (seed pehle fail ho raha tha) (Verified)
- Naya design system: maroon TopBar, white header, cream hero + search card, numbered
  sections 1–11, black centered footer — details [08-ui-design.md](./08-ui-design.md)
- `src/messages/{en,hi}.json` me `one` namespace (94 keys) add
- UI parity screenshot bands se verify ki: topbar/header/hero/sections/footer (Verified)

## 2026-12-05 — IPOSURE1 polish fixes

- `globals.css`: `.bar-track`/`.bar-fill` me `block` add (progress bars blob ban rahe the) (Verified)
- `IpoCalendar`: month label `toLocaleDateString(..., {month:"short"})` → cells "1 Dec";
  heading se duplicate year hataya (Verified)
- `PodcastSection`: title se "IPO SURE" prefix + double "Ep N" hataya → "Ep 12 — Is Hafte Ke IPO Samjho" (Verified)
- `Footer`: pehla link literal "About" (Verified)
- `page.tsx`: home sections me sirf `category='mainboard'` rows (mock: "No SME") (Verified)
- `queries.ts`: `getLearnArticles` me `content` column select (basics excerpt missing tha) (Verified)
- `BasicsFaq`: markdown-safe `excerpt()` helper (Verified)
- DB `settings`: `hero_title.*` = "Har Mainboard IPO." / "हर Mainboard IPO," (hi me line-2
  duplication fix), `hero_subtitle.*` = mock positioning line, `hero_eyebrow.*` updated (Verified on page)

## 2026-12-05 — Scroll-to-top button (dono projects)

- `src/components/ScrollTopButton.tsx` (client): scrollY > 400 par dikhta hai, click par
  `window.scrollTo({top:0, behavior:"smooth"})`, top par pahunch ke hide
- Render: `[locale]/layout.tsx` me Footer ke baad — IPOSURE **aur** IPOSURE1 dono me
- Browser se verify: scroll par opacity 1, click par scrollY 0, phir opacity 0 (Verified dono ports)

## 2026-12-05 — Mock copy alignment (round 2)

User ne dobara mock bheja; desktop 1920px render ko mock se line-by-line match kiya:
- `HomeClient`: "Trending::" double colon fix; stat sub-labels mock jaise ("Is mahine closing",
  "Performance dekhein", "Is mahine ka total issue size")
- `IpoTable`: row sub-line "Mainboard"/"SME" capitalize; header "OPEN – CLOSE" (naya key
  `colOpenClose`) taaki GMP table ka "DATE" header alag rahe
- `GmpTable`: subtitle mock line ("IPOWatch style GMP table — ..."), updated-label ab table ke
  neeche chhoti line me; header "DATE"
- `SubscriptionSection`: "Abhi Khula Nahi" card me real open date ("Subscription 9 Dec se shuru hoga")
- Messages (en+hi): `s3s`, `s4s`, `colDates`, `colOpenClose`, `statUpSub`, `statListedSub`,
  `statCrSub`, `subStartsPre/Post`
- DB `disclaimer.en/hi` = mock footer line
- Functionality browser se verify: search filter (6→1 row), Notify Me → "Notified ✓" +
  localStorage, allotment POST → timeline chips, calendar month nav (Dec→Jan), language
  switch /en→/hi (Verified)

## 2026-12-05 — Documentation

- `DOCS/` folder dono projects me (yehi files)

## 2026-12-05 — Calendar day-detail + inner-page theme + section-wise admin + SEO (IPOSURE1)

- Calendar (section 7): kisi bhi date par click karne par SELECTED DAY panel me us din ke
  IPO ki full detail (status pill, industry/board/exchange, event chips, price band / lot
  size / issue size / GMP, Details link); month nav par pehla event-wala din auto-select
  (screenshot se Verified)
- getCalendarMonth ab gmp table LEFT JOIN karta hai; CalendarEvent type + fmtPrice/fmtPct
  string-DECIMAL coerce
- Inner pages theme home se match: @theme token retune (soft/line/panel/canvas) +
  .card/.table-shell/.table-head/.btn-ghost/.btn-brand/.search-pill overrides; Badges warm
  pills; FaqList toggle colors (open-ipos + ipo detail screenshot se Verified)
- Configurability: SettingsContext (useSectionText), settings-server.getCachedSettings,
  content-manifest.ts (home s1-s11 + 17 pages), admin Settings me "Page Sections" editor,
  API allowlist SECTION_KEY_RE; home components + PageHero (async) par secKey/locale
- Overflow robustness: tables overflow-x-auto, hero/heading/card titles break-words,
  news excerpt line-clamp-3
- SEO: fallback base URL 3001; static OG + twitter image (1200x630 brand) file-convention se;
  og:image / twitter:image meta + PNG 200 verified

## 2026-12-05 — Home UI pixel-perfect round vs naya reference screenshot

- Tokens retune: brand #dc2626, cta #facc15, deep #7f1d1d, hero #fef5f5, canvas #fffef8,
  thead #fffbeb, cline #fde68a, gain #15803d; body bg #fffef8
- Header par 2px red bottom border; wordmark 24px; nav 13px; TopBar 11px
- Hero: h1 ~34px, "Ek Jagah." red + "Live GMP," gold (#ca8a04), line 3 black; ★ badge;
  stats cards inline value+label + yellow border; trending chips bordered #fef9c3 wrap
  ("Trending:" first chip ke andar); highlight box ⚡ gold + black title + gray body +
  white pill "View Full Details →"; search card column narrow (1.8fr/1fr)
- Sections 1–11 se outer white card wrapper hataya — headings page bg par, sirf inner
  tables/cards bordered (reference jaisa); section gap 40px; heading title 20px / sub 11px
- Tables: subscription total black + green QIB/RII sub-line; cell fonts +1px; pills
  OPEN #fee2e2/#991b1b, UPCOMING #fef3c7/#854d0e, LISTED #dcfce7/#166534
- GMP cards: pink tags, red progress bars, white explainer card + yellow button
- Calendar: legend dots orange/rose/blue/emerald 10px, event cells #fef9c3 + #facc15
  border, empty cells #fafaf9, note line bold dates; SELECTED DAY panel ab default
  hidden — sirf date click par khulta he; home se month-nav buttons hate (/calendar par he)
- Podcast: single outer card (featured row + episode cards), 56px play circle, ▶ Play icon
- Footer #1a1a1a, yellow wordmark 20px, links/disclaimer #a3a3a3
- Headless Chrome screenshot bands vs reference compare — sab sections match (Verified)

## 2026-12-25/26 — Poppins font + MoneyNaama rebrand + GMP removal + podcast tabs (IPOSURE1)

- Poppins: next/font/google `poppins.variable` chaaron `<html>` roots par; body CSS reference
  ke mutabiq (#222, 16px/22px, font-optical-sizing auto, box-sizing border-box,
  html+body scroll-behavior smooth) — globals.css me apply.
- Rebrand: "IPO SURE" → "MoneyNaama" — Header/Footer wordmark, en.json/hi.json (brand,
  footer, copyright, page titles), layout/SEO fallbacks, admin panel text, seed settings,
  admin emails @iposure.com → @moneynaama.com, cookie `iposure_token` → `moneynaama_token`
  (re-login zaroori). Lowercase `iposure1` (DB name / folder / repo) jaan-boojh kar unchanged.
- GMP removal: `gmp` DB table DROP + schema.sql se block hataya; IPO_SELECT/mapIpo se gmp
  fields + TrendChip; `/api/public/gmp` + `/api/admin/gmp` + `/en/gmp` + `/en/gmp-guide`
  pages; GmpTable component + hero GMP keys; stat "Highest GMP" → "Largest Issue" (sabse
  bada active issue); home sections 1–11 → 1–10 renumber (Subscription=4 ... BasicsFaq=10);
  learn.type ENUM('basics','gmp-guide') → ENUM('basics'); TopBar/Header/Footer GMP links →
  Performance; messages (en+hi) se saare gmp keys; DOCS updated.
- Podcast tabs: `podcasts.spotify_url` → `instagram_url` (DB rename + schema + admin form +
  APIs); PodcastSection rewrite — YouTube tab (7 user-provided videos `youtube.com/embed/...`
  iframes) + Instagram tab (3 reels `instagram.com/reel/.../embed/captioned/`); getPodcasts
  rows ko youtube[]/instagram[] me split karta hai; featured-player UI hata diya.
- Fresh dummy data: seed.mjs MoneyNaama brand + fictional 16 IPOs/run-day-relative dates
  (`dstr(off)`), 4 GMP-free news, 7 YouTube + 3 Instagram podcast rows, faqs/glossary/learn.
- Verified: en/hi 332 keys identical; `tsc --noEmit` clean; lint ke 3 errors pre-existing
  (set-state-in-effect, localStorage pattern); migration+seed iposure1@3307 OK; routes 200
  (/en, /hi, /en/podcast, /en/open-ipos, /en/performance, /admin/login etc.), /en/gmp +
  /en/gmp-guide 404; rendered HTML me 0 GMP/"IPO SURE", MoneyNaama present, 7 YouTube embeds
  SSR + 3 Instagram reels tab-click par (browser snapshot); admin login
  superadmin@moneynaama.com → set-cookie `moneynaama_token` 200.

## 2026-12-26 — Tools section + footer ported from the reference project (IPOSURE1)

User brief: reference project ka poora Tools section as-is replicate + same footer (guidelines/
legal sab kuch). Reference project user ka apna local project hai, isliye scraping nahi —
local source se verbatim port kiya. (Brand name is doc se round 8 me hataaya gaya.)

- **Tools lib layer** (reference project se `cp` verbatim): `src/lib/calc.ts` (602-line pure math),
  `safe-url.ts`, `rich-text.ts`, `dates.ts`, `use-url-param.ts`, `tools.ts` (registry — 15
  entries: 14 calculators + gold-silver-petrol-rates own-href; `ToolFaq` type use kiya),
  `src/lib/i18n/config.ts` + `dictionaries.ts` (1257 lines)
- **NEW `src/lib/api.ts`** — static data shim: reference project ke admin-backed functions ke same
  signatures (`getSiteContent`, `getTools`, `getToolBySlug`, `getCalcSettings`, `getMarketRates`,
  `getRateBenchmarks`, `getCurrencyRates`, `contentLinks/contentHref/contentLines`,
  `BROKER_TARIFFS`, `formatDate/istYear` re-export) taaki 16 copied components bina edit ke
  chalein. Data dated snapshots se (har card apna `asOf` print karta hai) — admin-editable nahi.
- **NEW `src/lib/utils.ts`** — `renderMarkdown` + `inline()` (reference project utils se verbatim)
- **Components verbatim copied**: `I18nProvider.tsx`, `Markdown.tsx`, `FooterDisclaimer.tsx`,
  `components/tools/*.tsx` (16: calcUi + Sip/Swp/Xirr/Loan/Emi/Fd/Rd/Ppf/Ssy/Epf/IncomeTax/
  Gst/Brokerage/CurrencyConverter/RateBenchmarks/RateCards)
- **NEW pages**: `[locale]/tools/page.tsx` (index — category chips + cards + sources),
  `[locale]/tools/[slug]/page.tsx` (generateStaticParams = 14 slugs × 2 locales; notFound +
  gold-href redirect; switch-based calculator body; 3 JSON-LD; how-to + FAQ + related nav),
  `[locale]/gold-silver-petrol-rates/page.tsx` (RateBenchmarks + city RateCards)
- **Footer rewrite**: purana black centered footer → reference-style dark-blue (`#1a3a5c`)
  columned server component (brand + JoinChannels card, 4 FooterColumns, Free Tools strip,
  unconditional `FooterDisclaimer`). Legal text MoneyNaama branding ke saath ported; sources
  paragraph IPO data provenance (NSE/BSE, SEBI, registrar) par adapt kiya.
- **Edits**: `types.ts` (ToolFaq/MarketRate/RateBenchmark/CurrencyRate/TaxSlab/CalcSettings
  append), `ToolsSection.tsx` (getLocale → `locale: Locale` prop + `@/i18n/navigation` Link),
  `Breadcrumbs.tsx` (next/link → `@/i18n/navigation`), `FaqSection.tsx` (sync ToolFaq version),
  `[locale]/layout.tsx` (I18nProvider mount + `<Footer settings locale />`), `Header.tsx`
  (nav me Tools add), `[locale]/page.tsx` (home par ToolsSection), `sitemap.ts` (TOOLS routes),
  `globals.css` (`.prose-market` block), `messages/{en,hi}.json` (`nav.tools`),
  `package.json` (sanitize-html + @types)
- **Verified**: `npm run build` clean — /en|hi/tools, 28 tool-slug paths (SSG), /en|hi/
  gold-silver-petrol-rates prerender; dev 3001 par sab routes 200; `/en/tools/gold-silver-
  petrol-rates` → 307 `/en/gold-silver-petrol-rates`; sitemap.xml me 32 naye paths; home par
  ToolsSection + footer (brand/4 columns/tools strip/3 legal blocks/copyright) render; brokerage
  page 6 brokers, currency converter USD/AED/GBP/EUR, gold page Gold/Silver/Brent/Deli/Mumbai;
  hi locale (FY 2026-27, कैलकुलेटर); `tsc --noEmit` clean; browser-use evaluate se SIP
  calculator interactive confirm (₹5000/mo→₹11,61,695; input 25000 karne par live
  recalc → ₹58,08,477, totalsChanged true).
- **Known deviations (is port me)**:
  - Tool data (rates, currencies, broker tariffs, calc settings, content strings) static
    snapshots hain `api.ts` me — reference project jaisa admin-editable nahi (IPOSURE1 me tools ka
    koi admin backend nahi banaya).
  - `toolContents` admin layer skip — how-to/FAQ text registry (`tools.ts`) se aata hai.
  - Footer JoinChannels card (Telegram/WhatsApp) sirf tab dikhta hai jab Admin→Settings→socials
    me URLs hon; abhi khaali hai isliye hidden. Reference project ke channel URLs doosre
    brand ke the — jaan-boojh kar MoneyNaama me link nahi kiye.
  - Legal "sources" paragraph IPO data provenance par adapt kiya (reference project AMFI NAV wala tha).
  - Gold page par reference project jaise FAQ/about sections nahi (wo admin content rows se aate the).

## 2026-12-26 — Phase 3: 4 locales + admin content/Excel + UI cleanups (IPOSURE1)

User brief: admin me har section ka content edit/delete, reference project wala rich-text editor,
Excel bulk import, 4 languages (English/Hindi/Gujarati/Hinglish), Tools menu + Basics/FAQ ke
upar, section heading numbers hatao, podcast home 3 + View All + page par modal, "All Episodes"
button + "9" hatao, red-strip date live sahi (IST), har page ka subcontent + footer + page-top
banner admin-editable, sab pages par breadcrumbs.

- **Section numbers hataye (#43)**: `content-manifest.ts` home() generator `section: "${n}. ${name}"`
  → `name`; `messages/{en,hi}.json` ke sabhi 9 `sections.*.eyebrow` se "NN — " prefix strip
  (e.g. "01 — OPEN NOW" → "OPEN NOW"). (Verified: /en home par numbered eyebrows 0; h2 headings
  clean — "Mainboard IPO List", "Open IPO"…)
- **Tools section upar (#44)**: home par ToolsSection ab Podcast ke baad aur "IPO Basics + FAQ"
  se pehle render hota hai. (Verified: h2 order — Podcast @53745 → "Free calculators…15 tools"
  @55963 → "IPO Basics + FAQ" @62983)
- **IST date (#45)**: TopBar red-strip date `Asia/Kolkata` se compute — dev + live dono par sahi.
  (Verified: browser snapshot me "26 Dec"; calendar heading "December 2026")
- **Podcast (#46)**: home par 3 videos + centered "View All" → `/[locale]/podcast`; podcast page
  par sab episodes aur click → modal popup (YouTube iframe). Page heading ke right ka "All
  Episodes" button + "9" number hataya. `podcast/page.tsx` `<PodcastSection … modal />`.
  (Verified live: video click → modal + iframe "IPO Basics — pehla episode" + "Close player";
  close par iframe 0. Note: `allEps` i18n key dictionary me bacha hai par render nahi hota.)
- **Breadcrumbs (#47)**: sab public pages par `navigation "Breadcrumb"` (MoneyNaama / page).
  (Verified: /en/podcast + /en/faq snapshot/HTML me breadcrumb trail)
- **Rich-text editor (#48)**: reference project wala Tiptap v3 toolbar ported (`RichTextEditor.tsx` +
  `richtext.css`) + `/api/upload` image upload. Admin textareas ki jagah editor.
- **4 locales (#49)**: `routing.ts` locales `["en","hi","gu","hinglish"]` (prefix always, default
  en). Naya `src/lib/locales.ts` (APP_LOCALES, LOCALE_LABELS, ogLocale, jsonLdLanguage, htmlLang)
  + naye `src/messages/gu.json` + `src/messages/hinglish.json` (full translated copies —
  `request.ts` per-locale `import` karta hai). TopBar par 4 language buttons; `seo.ts` + `sitemap.ts` + `[locale]/layout.tsx` generateMetadata
  me 4-locale `alternates.languages`; `<html lang>` per locale (en/hi/gu/hi-Latn). Basics/news
  detail JSON-LD `inLanguage` locale-driven. `format.ts` `localeTag` export; `IpoCalendar` ternary
  → `localeTag(locale)`. gu/hinglish dictionary na hone par tools layer `normalizeLocale(locale)
  ?? "en"` se English par gracefully fall back. (Verified: 40 route combos (4 locales × 10 paths)
  sab 200; /gu eyebrows ગુજરાતી, /hinglish romanized)
- **Admin content everywhere (#50)**:
  - `api/admin/settings/route.ts` — hardcoded allowlist → generated: `LOCALIZED_BASES × APP_LOCALES`
    + `BARE_KEYS` + `SECTION_KEY_RE`. Naye localized bases: `announcement_bar`, `footer_about`,
    `newsletter_*`, `legal.*`, `footer.*Heading/Links`, etc.
  - `admin/(panel)/settings/page.tsx` rewrite — 4 language tabs (en/hi/gu/hinglish), har tab par
    Site+Contact, **Page-top banner** (rich `announcement_bar`), Hero, SEO, Footer brand+newsletter
    (rich `footer_about`), Footer column headings/links, Join channels (rich `communityNote`),
    Legal block (rich bodies), Short disclaimer, Page Sections (CONTENT_MANIFEST).
  - `[locale]/layout.tsx` — `announcement_bar` ko `sanitizeRichText` karke Header ke neeche brand-red
    strip me render (page-top global banner).
  - `Footer.tsx` + `FooterDisclaimer.tsx` — `pickLocale(settings,…)` overrides (`ov()`/`txt()`),
    rich-text brand about + legal bodies + copyright.
  - `api/admin/subscribers/[id]/route.ts` (NEW, DELETE, `requireAuth({delete:true})`) +
    subscribers page par role-gated delete button.
  - (Verified prior: banner/legal/footer overrides render; test values restore/clear kiye)
- **Excel bulk import (#51)**: reference project jaisa download → preview → import, IPOSURE1 ke
  mysql2/REST architecture par native.
  - `src/lib/admin/sheet-types.ts` (NEW) — shared interfaces (client-safe, no Node imports).
  - `src/lib/admin/sheet.ts` (NEW) — fixed `SHEET_RESOURCES` (ipos/news/podcasts/faqs/glossary/learn),
    har ek ka table/identity/titleField/fields. `buildSheetFile` (live rows → .xlsx via
    write-excel-file), `runSheetImport` (read-excel-file → parse → preview/apply), cell coercion
    (date ISO+dmy, datetime, boolean yes/no→1/0, select, number ₹/comma strip), identity match
    (slug/episode_no/question, fallback title), diff → created/updated/unchanged/failed, required
    validation, IPO side-effects (`syncIpoEvents` + `ensureTimeline`). Empty cell = column skip
    (purani value barqarar). Column/table names fixed schema se → backtick-safe, values parameterized.
  - `api/admin/sheet/route.ts` (NEW) — GET (download, `requireAuth({})`) + POST (multipart
    resource/mode/file).
  - `components/admin/SheetImport.tsx` (NEW) — raw `fetch` (FormData, `credentials:"include"`),
    Download link, Preview/Import buttons, per-row report table. 6 admin pages par mount.
  - **Fix**: UPDATE me `:__id` named-placeholder MariaDB par syntax error de raha tha (leading
    underscore) → `:rowid` kiya.
  - (Verified end-to-end API: faqs template download 5 rows + IST filename; preview created=1/
    failed=1 required-msg, DB untouched; apply create id=11; re-preview unchanged; update answer/
    sort/status applied; ipos create — dmy dates 04/11→2026-11-04 & 07/11→2026-11-07, numbers,
    drhp yes→1, 3 events + 4 timeline steps cascade; test rows delete + cascade cleanup confirmed,
    0 orphans; 6 admin pages par SheetImport SSR render; `tsc --noEmit` clean)
- **Build/verify (#52)**: `npm run build` exit 0 (`/api/admin/sheet` registered, sab routes compile);
  dev 3001 restart, 40 route combos 200; browser-use se podcast modal live confirm.

**Known deviations (Phase 3):**
- Gujarati route par tools/calculators ke internal labels English me (tools dictionary sirf
  en/hinglish/hi ship karta hai); site copy gu me hai.
- Tools pages ka apna cookie-based language switcher (en/hinglish/hi) route-locale se independent.
- tools/rates hero + detail-page (ipo/news/basics slug) content section-manifest me nahi — tools
  ported CONTENT store use karte hain, detail pages apne CRUD admin me edit hote hain; page-top
  global banner sab pages par content injection cover karta hai.
- `footer.communityNote` override sirf tab dikhta hai jab `socials` non-empty ho (JoinChannels card
  socials par gated — pre-existing).
- Excel sheet `.xlsx` hi chalta hai (Google Sheets → "Microsoft Excel (.xlsx)" chuno); 4 MB / 2000
  rows cap; images sheet me supported nahi.

## 2026-12-26 — Trading & markets tools removed + content alignment (IPOSURE1)

- **3 tools puri site se hataye (#53)**: "Trading & markets" category + Brokerage & charges
  calculator, Currency converter (INR), Gold silver & rates. Registry-driven hone se /tools grid,
  category chips, home ToolsSection, footer Free Tools strip aur sitemap URLs se auto-remove.
  - `src/lib/tools.ts`: `TOOL_CATEGORIES` se "Trading & markets" hataya; `TOOLS` se teeno entries
    delete (ab 12 calculators).
  - DELETE: `src/app/[locale]/gold-silver-petrol-rates/` (page) + `src/components/tools/`
    {BrokerageCalculator, CurrencyConverter, RateCards, RateBenchmarks}.tsx.
  - `src/lib/api.ts`: MARKET_RATES/getMarketRates, RATE_BENCHMARKS/getRateBenchmarks,
    CURRENCY_RATES/getCurrencyRates, BROKER_TARIFFS + `rates.*` CONTENT block hataya;
    footer.brokerLinks / legal.sources / tools.* copy se broker-gold-currency mentions nikale.
  - `src/lib/calc.ts`: `convertCurrency` hataya. `src/lib/types.ts`: MarketRate / RateBenchmark /
    CurrencyRate interfaces delete. `src/app/[locale]/tools/[slug]/page.tsx`: brokerage + currency
    branches/imports hataye. `src/lib/i18n/dictionaries.ts`: teeno locales se nav/link/category/
    tools.name keys + Brokerage/Currency field-label blocks + 2 dead marketing strings remove.
  - `src/app/sitemap.ts`: comment 14→12 calculators (URLs registry se derive, already correct).
- **Footer color (#54)**: dark-blue `#1a3a5c` combination pehle se tha (user ke screenshot se match)
  — koi change nahi, as-is rakha.
- **Tools pages UI (#55)**: `/tools` + `/tools/[slug]` heading site-display style
  (`font-black clamp(1.8rem,4vw,2.8rem)`), heading ke niche ka content full-width (max-w-2xl hataya),
  cards/sections `card-y` (white bg + yellow border).
- **Content alignment (#56)**: 8 public pages se `container-site max-w-3xl` → `container-site`
  (glossary, faq, about, terms, privacy, contact, news/[slug], LearnArticleView) — main content/data
  ab MoneyNaama logo ke left edge se align (pehle 768px centered column logo ke andar indent tha).
- **Verified (#57)**: `npm run build` exit 0; `tsc` clean (stale `.next/types` validator regenerate
  hua); lint = 3 pre-existing `react-hooks/set-state-in-effect` errors (IpoCalendar/IpoTable) +
  warnings, koi naya error nahi; route sweep — removed slugs (/tools/brokerage-calculator,
  /tools/currency-converter, /gold-silver-petrol-rates) 404, kept tools + prose pages + home 200
  (en/hi/gu/hinglish); rendered HTML me "Trading & markets"/Brokerage/Currency/Gold-silver = 0, 12
  tools present, prose pages max-w-3xl=0. Dev 3001 restart (PID alive).

## 2026-12-29/30 — Tools PageHero unify + Open IPO cards + News/Glossary reference parity (IPOSURE1)

- **Tools pages UI unify (#63, commit 370a795)**: `/tools` + `/tools/[slug]` purane Breadcrumbs bar
  se site-standard `PageHero` pattern par (cream band + breadcrumb + eyebrow + H1 + subtitle);
  `src/components/Breadcrumbs.tsx` delete (zero imports). Calendar month label ka duplicate year
  fix (`monthName()` me year pehle se tha).
- **Home Open IPO card section (#64, commit b4cdc5c)**: `src/components/OpenIpoCards.tsx` (naya) —
  open + allotment-out mainboard IPOs reference-style cards me (logo, dates, category+status pills,
  4-stat grid, View/Apply buttons); home par Mainboard IPO List se upar. `one.card*` i18n keys 4 locales.
- **News thumbnails + listing + detail + glossary 100+ (is round, details upar wali entry me)**:
  NewsThumb/NewsListing/ShareRow components, news detail reference layout, glossary `grp` column +
  120 terms migration, 4 locales keys, admin glossary Group field.
- **Verified**: tsc clean, `npm test` 6/6, `next build --webpack` exit 0, lint sirf 3 pre-existing
  errors, headless Chrome screenshots (/en, /en/news, /en/news/<slug>, /en/glossary) + curl route sweep.

## 2026-12-30 — Home reference sections (deep-dive, guides, glossary/steps, calc/podcast) + footer categories (IPOSURE1)

User brief: 4 reference screenshots home par + subscription block open-IPO cards me + footer me
social icons + "IPO by Year / IPO by Sector" columns.

- **DB (#70)**: `ipos` me 10 deep-dive columns — `promoter_pre`, `promoter_post`,
  `fresh_issue_cr`, `ofs_cr`, `revenue_cr`, `profit_cr`, `pe_ratio`, `rating`, `strengths`,
  `risks` (sab nullable). Single source `scripts/deepdive-data.mjs` (16 slugs, English copy) →
  `scripts/gen-deepdive-sql.mjs` se idempotent `scripts/ipo-deepdive-migration.sql`
  (`ADD COLUMN IF NOT EXISTS` + slug-keyed UPDATE; local iposure1 par applied, 16 rows verified).
  `db/schema.sql` + `scripts/seed.mjs` updated. Admin: `/api/admin/ipos` POST/PUT +
  `/admin/ipos/[id]` form me "Deep-Dive (home section)" fieldset.
- **Open IPO cards me subscription bars (#71)**: `OpenIpoCards.tsx` — headline + QIB/NII/RII
  bars (max ke against scale), NULL-safe "—". GMP-free brand rule follow.
- **IPO Deep-Dive (#72)**: `IpoDeepDive.tsx` (client) — pills + CLOSING TODAY badge
  (today IST key server se `todayISTKey()` prop ke roop me, render me Date.now() nahi),
  meta row + stars, 4 inner tabs, KV rows. Home par Open cards ke turant baad; list = open +
  allotment-out (`oc`) taaki pills me multiple IPO dikhein.
- **Guides Hub (#73)**: `GuidesHub.tsx` — 6 numbered cards, excerpt se markdown artifacts
  (`**`, `[link](url)`, backticks) strip hote hain.
- **Glossary + Broker steps (#74)**: `GlossarySteps.tsx` — curated 13 chips (DB glossary slugs
  se match: `book-building-process`, `registrar-to-an-issue`, `red-herring-prospectus`), click
  par definition box; right 4 numbered step cards.
- **Calculators + podcast promo (#75)**: `CalcPodcast.tsx` — 4 mini-calcs (lot amount, listing
  gain + per-lot, break-even, allotment chance) + dark podcast card latest episode ke saath.
- **Footer (#76)**: `Footer.tsx` — brand column me circular **social icon row** (x/twitter,
  youtube, instagram, facebook, linkedin; `socials` JSON se, `safeHref` filtered); 2 naye columns
  **IPO by Year** + **IPO by Sector** (`ipoFacets(getAllIpos())` se, DB-driven isliye koi dead
  link nahi; DB fail → columns khaali, footer crash nahi); grid `xl:grid-cols-8`.
  Naya route **`/[locale]/ipo-directory`** (`?year=` / `?sector=` filters + facet chips +
  IpoTable + empty state + ICU plural counts). `lib/queries.ts`: `sectorSlug`, `ipoYear`,
  `ipoFacets`. Admin→Settings socials label me supported keys documented; `seed.mjs` + local DB
  me placeholder brand URLs (real handles Admin→Settings→socials me daalne hain).
- **i18n (#77)**: 4 locales × (69 `one.*` keys + `pages.directory.*` 11 keys) + dictionaries me
  `site.footer.yearHeading/sectorHeading/directoryAll`; `lib/api.ts` CONTENT me 3 naye footer keys.
- **Verified**: `tsc --noEmit` clean; `npm test` 6/6; `next build --webpack` exit 0 (route list me
  `/[locale]/ipo-directory`); lint = sirf 3 pre-existing errors; curl sweep 14 routes 200
  (4 locales home + directory variants + admin login); headless Chrome 1400px screenshots —
  cards/bars, deep-dive (2 pills + CLOSING TODAY), guides, glossary/steps, calc/podcast, footer
  (5 icons + 2 naye columns), directory filtered view; hi locale HTML me Hindi strings present.
- **Untested**: Hostinger prod par migration import + redeploy (neeche steps), real social handles.

## 2026-12-30 — Round 8: home restructure (newsletter card, FAQ accordion, apply-guide page), theme/bold sweeps, full-width tables, detail-page deep-dive sections, MoneyNaama sweep (IPOSURE1)

User brief: 9 numbered items (home podcast card hatao, broker-steps "Full details" + naya page,
home se IPO Basics hatao + FAQ accordion Guides Hub ke niche, calculator card borders, card
headings bold-only, Guides Hub heading color/size + tools-link color, /en/tools orange text +
full-width content + 2-line heading line-height + detail-page blue/orange cards, open-ipos table
full width + detail-page missing sections from reference screenshots, puri site par sirf
MoneyNaama).

- **Home right-card = newsletter (#79)**: `CalcPodcast.tsx` delete → `src/components/CalcNewsletter.tsx`.
  Left 4-chip calculator same; right dark card ab **email subscribe** karta hai
  (`POST /api/public/subscribe`, `{subscribed:true}` par green success). Podcast section upar
  already hai isliye duplicate nahi. Keys `one.nl*` 4 locales.
- **Broker apply-guide page (#80)**: naya route `/[locale]/apply-guide`
  (`src/app/[locale]/apply-guide/page.tsx`) — intro, 5-point "before you apply" checklist,
  4 step cards (detail + Tip box), dark note card. Home ke `GlossarySteps.tsx` me
  **"Read full details →"** link (`one.stepsFull`). Namespace `applyGuide.*` +
  `pages.applyGuide.*` 4 locales; `sitemap.ts` STATIC_PATHS me add.
- **Home FAQ (#81)**: `BasicsFaq.tsx` delete (IPO Basics Guides Hub me already hai);
  naya `src/components/FaqHome.tsx` — Guides Hub ke turant niche, accordion
  (`FaqList`) me **sirf 5** questions + centered **"View all FAQs →"** `/faq`.
  `/faq` ab 10 dikhata hai: `scripts/seed.mjs` me 5 naye GMP-free FAQs (demat zaroori?,
  cut-off price?, ek application me kitna zyada?, allotment basis?, listing day bech sakte hain?),
  local `iposure1` DB me inserted, aur Hostinger ke liye idempotent
  `scripts/faq-migration.sql` (question-match par skip).
- **Border + bold symmetry (#82, #83)**: calculator cards ka border `border-line`
  (baaki `.card-y` jaisa); jitni bhi card headings thi `font-extrabold` → `font-bold`
  (home sections, guides, glossary/steps, deep-dive, tables ke card titles) — sirf headings,
  eyebrows/buttons untouched.
- **Guides Hub + tools link (#84)**: guide card headings red → `text-[#111]` aur size baaki
  cards jaisi (`text-[15px]`); "Saare tools dekhein →" link ka off-theme color → `text-brand`
  hover underline.
- **Tools/theme sweep (#85)**: `/en/tools` ka orange text theme tokens par (brand/goldink);
  heading ke niche ka content `.container-site` full width me (aadhi width wala wrapper hataya);
  2-line headings ki `leading-tight` → `leading-snug/relaxed` taaki lines chipkein nahi —
  same pattern tools detail/listing/news/basics/glossary pages par; tools detail page ke
  blue/orange cards, circles aur progress strips ab red-yellow-white theme (`bg-brand`,
  `bg-cta`, `bg-cline`, `text-goldink`).
- **Full-width tables (#86)**: `src/components/OpenIposTable.tsx` ka nested `container-site`
  hataya (page already wrap karta hai → double padding ki wajah se table chhoti dikhti thi).
  IpoTable ab poori content-width; ipo-directory/open-ipos dono par same.
- **IPO detail page sections (#86)**: reference screenshots me se sirf woh sections add kiye
  jinke liye DB me data hai (khaali screenshot sections skip): `ipo/[slug]/page.tsx` me
  `bg-soft` section — **Valuation & Key Metrics** (8 Facts: P/E, promoter pre/post, rating,
  fresh issue, OFS, issue size, price band), **Financials** (revenue, profit, margin,
  issue size), **Strengths vs Risks** (2 ListBlock, green/red bullets, empty → dash).
  Server-side helpers `pct()/cr()/margin()/ListBlock()`; keys `ipoDetail.valuationTitle`,
  `financialsTitle`, `strengthsRisksTitle`, `ratingLabel` + `one.ddValNote/ddFinNote`.
  Screenshot ke reservation-quota / peer-comparison / quarterly-P&L / shareholding / documents
  sections **add nahi kiye** (DB me backing data nahi).
- **MoneyNaama sweep (#87)**: visitor-facing reference-brand strings hataaye —
  `lib/i18n/dictionaries.ts` (en/hi/hinglish `site.footer.communityHeading`, `nav./alerts`,
  aur disclaimer KEY jo api.ts source string se match nahi karti thi → isliye hi/hinglish
  translations dead thi, ab activate), `messages/en.json` (`highlight`, `s1s`),
  `lib/use-url-param.ts` (event name `moneynaama:url-changed`). DB content tables scan → clean.
  Round 8 me sweep ko **repo-wide literal** banaya gaya: developer code comments
  (`lib/sheet.ts`, `RichTextEditor.tsx`, `globals.css`, `lib/api.ts` ×2, `FaqSection.tsx`,
  `lib/types.ts`, `ToolsSection.tsx`) aur DOCS (`01-overview.md`, `06-i18n-seo.md`,
  `08-ui-design.md`, `README.md`, is changelog ki historical entries) — sab neutral
  "reference project" wording par. Repo me ab brand ka **zero** occurrence hai
  (audit grep: `aaj ?ka ?market|aajkamarket|chittorgarh`, node_modules/.next/tmp-ui excluded).
  Gujarati "આજ/આજે" (= "today") legitimate language hai, brand nahi.
- **Verified**: `tsc --noEmit` clean; `npm test` 6/6; `next build --webpack` exit 0;
  lint = sirf 3 pre-existing errors; curl 200 `/en`, `/en/apply-guide`, `/en/faq`,
  `/en/open-ipos`; detail-page HTML me 4 naye headings; `/en/faq` = 10 `aria-expanded`,
  home = 5; headless Chrome screenshots — apply-guide page, detail-page sections,
  home FAQ + newsletter row, footer "JOIN MONEYNAAMA".
- **Untested**: Hostinger prod par `scripts/faq-migration.sql` import + redeploy (neeche steps).

### Hostinger deploy steps (user ke liye)

1. phpMyAdmin → DB `u638110600_moneynaama` → Import: `scripts/faq-migration.sql`
   (5 naye FAQs; idempotent hai). Agar pichhle rounds ke
   `scripts/ipo-deepdive-migration.sql` / `scripts/glossary-migration.sql` abhi import nahi hue
   to woh bhi.
2. Hostinger panel → Redeploy (build `next build --webpack` hi use hota hai).
3. Admin → Settings → socials me placeholder URLs ki jagah apne real handles daalein.

## 2026-12-30 — Round 9: IPO detail page full sections (screenshot parity) + admin detail_json + home deep-dive tabs (IPOSURE1)

User brief: attached Screener-style IPO detail screenshot — "ipo ke detail page par ye sab chize
bhi banao jo abhi missing he or admin me bhi un sab chizo ka daalne ka provision hona chahiye
ache se banao" + "home page par jo ipo deep dive ka continue karo".

- **Data model (#89)**: `ipos.detail_json` LONGTEXT (idempotent `ALTER TABLE ... ADD COLUMN IF NOT
  EXISTS`) → ek typed `IpoDetail` object (`src/lib/types.ts`) with 20 optional blocks:
  `issuePills`, `minInvestment`, `metaRows`, `stepper`, `subscription`, `subscriptionNote`,
  `keyValues`, `lots`, `documents`, `reservation`, `reservationIntro`, `statusDays`,
  `anticipated`, `statusNote`, `valuations`, `valuationsNote`, `financials`, `financialsNote`,
  `promotersText`, `promoterPre/Post`, `objectives`, `peers`, `companyContact`,
  `registrarContact`, `faqs`. `mapIpo()` me `parseDetail()` — corrupt/missing JSON → `null`,
  page kabhi crash nahi karta.
- **Public page (#90)**: `src/components/IpoDetailBlocks.tsx` (naya) — breadcrumb+H1+intro+
  "Updated … IST" pill, issue card (logo, Mainboard/●Closed pills, ₹ min-investment), 6-meta row,
  4-node stepper, 6 tab pills, subscription bars, "IPO Details" KV card, Market Lot Size table,
  IPO Documents, Reservation table+pie+legend, day-wise subscription status + "Anticipated
  Subscription" box, Valuations (EARNINGS/RETURNS/FUNDAMENTALS), Financials grouped SVG bar
  chart (6 series × 4 periods), About, Promoters + Pre/Post chips + Issue Objectives, Peers
  Comparison, Strengths & Risks, Contact + Registrar contact, FAQ accordion, Related IPOs.
  Sab pure SVG/CSS — koi chart library ya client JS nahi. Round-8 ke Valuation/Financials Fact
  grids aur about+timeline cards **fallback** ke tarah bache hue hain (detail_json khaali ho to
  wahi dikhta hai); 8-Fact grid IssueCard me consolidate hua (superset, koi field nahi giri).
- **Seed generator (#93)**: `scripts/ipo-detail-data.mjs` — har block IPO ke apne columns se
  derive + slug-hash jitter (deterministic, sab fictional), `scripts/gen-ipo-detail-sql.mjs` →
  `scripts/ipo-detail-migration.sql` (16 slugs, per-row guard
  `detail_json IS NULL OR detail_json = ''` → admin edits kabhi overwrite nahi hote).
  Round-9 fixes: mysql2 `dateStrings: true` (varna DATE columns JS Date ban kar "31-Mar-N" /
  "02-01-01 05:00 PM" de rahe the), `d()`/`fd()` date helpers, financial periods listing ke
  completed FY tak (`fyEnd(y0)` + `30-Sep-y0` interim) taaki future period na dikhe, aur
  `selectPeers()` — peers ab same sector → adjacent sector order me (pehle exact industry match
  tha, 14 alag industries me solar ke saath spices peer aa rahe the).
- **Admin provision (#92)**: `src/app/admin/(panel)/ipos/[id]/page.tsx` me "IPO Detail Page"
  card, 9 groups (subscription / IPO details / market lot / documents / reservation / day-wise
  status / valuations / financials / peers + contacts + FAQs) — repeatable row editors
  (`src/components/admin/RowsEditor.tsx`: `RowsEditor`, `DetailRow`, `RowColumn`,
  `compactDetail()`), nested paths (`valuations.earnings`) aur flat object blocks
  (`applications`, `companyContact`, `registrarContact`) dono support.
  Persistence safe in teeno directions (`mergeDetailJson` in `src/lib/admin.ts`, POST + PUT
  dono): key body me na ho → purana content bahal; khaali → `null`; invalid/oversized JSON →
  400, DB row ko chhu bhi nahi jaata. Unit test #7 (`tests/unit.test.ts`).
- **Home deep-dive (#91)**: `src/components/IpoDeepDive.tsx` ke 4 purane tabs (About /
  Subscription / Financials / Strengths vs Risks) + 4 naye (Valuation / Reservation / Peers /
  Objectives) — naye tabs bilkul wahi `detail_json` data use karte hain jo detail page par full
  width me dikhta he (compact SubBars, FinTable, Pie, LotRows, PeersTable, ValGroups).
  Fix: `ddFinNote` me ₹ + "Cr" message me already the, component `cr()` bhi jod raha tha →
  "₹₹310.2 Cr Cr". Chaaron locales ke liye `crNum()` (sirf number) — detail page ke fallback
  path me bhi same fix.
- **i18n (#94)**: `ipoDetail.*` + `one.dd*` keys ×4 locales (`en/hi/gu/hinglish`).
  EN dictionary me 3 values Hinglish/Devanagari thi → English: `dummyNote`, `noData`, `language`.
- **Exclusions (jo screenshot me he par banaye nahi)**: right-rail ke third-party ad cards
  (Millions / Angel One / IQ Test) — external ad slots, brand rule ke against; GMP tab —
  screenshot me bhi nahi he aur GMP-free brand rule; aur `src/messages/en.json` ki 24 pre-existing
  Hinglish values (`allotment.*`, `calendar.*`, `podcast.*`, `faq.*`, `footer.*`, `one.*`) chhodi
  hain — woh brand voice he, is round ki bug nahi.

- **Verified**: `tsc --noEmit` exit 0; `npm test` 7/7; `npm run lint` = sirf 3 pre-existing
  errors (17 warnings, baseline); `next build --webpack` exit 0; scripts `node --check` clean;
  admin save end-to-end over HTTP (PUT → DB → public page, POST-created test row + uske
  events/timelines cleanup); local DB 16 rows regenerated (~8.0–8.4 KB each, periods
  31-Mar-24/25/26 + 30-Sep-26, asOn "02-01-27 05:00 PM"); curl + headless screenshots of
  `/en/ipo/orbit-precision-parts` (sab sections) aur home deep-dive ke 8 tabs (DOM me content,
  tables/bars/pie count); GroupedBars geometry — 24 rects, minY 18.9 ≥ padT 12, maxBottom 266 =
  plot baseline (koi overflow nahi).
- **Untested**: Hostinger par migration import + redeploy (neeche); admin UI ka browser me
  manual row-add click (render + API path verified, drag-order nahi he).

### Hostinger deploy steps (round 9)

1. phpMyAdmin → DB `u638110600_moneynaama` → Import: `scripts/ipo-detail-migration.sql`
   (ALTER + 16 guarded UPDATE; dobara import karne par bhi admin edits safe).
2. Hostinger panel → Redeploy (build `next build --webpack` hi use hota hai).
3. Admin → IPOs → Edit → "IPO Detail Page" me real figures daalein; blank block save karne par
   public page par woh section hide ho jaata hai (dash sirf missing value par).

## 2026-12-30 — Round 10: Open IPO cards ka single CTA + home deep-dive teaser (#96, #97) (IPOSURE1)

User brief: "open ipo se check allotment and apply ke button hata do sirf view ka button rahega
and view ki jagah view details kar dena"; "IPO Deep-Dive wale section me company ke data ke sabhi
tabs … ke niche bhi view details ka option rahega jispar click karke user us ipo ki usi detail par
chala jayega"; "home page wale section me jyada data nahi dikhana he 4-5 line ka data dikhana he
and then view details ka button"; "and then push kar do sab kuch".

- **Open IPO cards (#96)** — `src/components/OpenIpoCards.tsx`: Apply aur Check Allotment
  buttons hataye; ek hi action bacha — **View Details** (`btn-red`, `/ipo/<slug>`). Pehle wala
  `btn-white` "View" lone CTA ke liye white card par low-contrast tha isliye red primary liya.
  `/allotment` page zinda he (Header + TopBar links se aata he) — sirf card ka button gaya.
  `IpoTable` (open-ipos/upcoming tables) pehle se single "Details →" button deta tha, untouched.
  Dead keys 4 locales se remove: `one.cardView`, `one.cardApply`, `one.checkBtn`,
  `one.ddApps`; naya `one.viewDetails` ("View Details" / "View Details" / "विवरण देखें" /
  "વિગતો જુઓ") — 4 files me `one` key count barabar (199).
- **Home deep-dive teaser (#97)** — `src/components/IpoDeepDive.tsx`:
  - Har tab ke niche **View Details** button jo us IPO ki detail page ke **usi block** par
    jaata he: `DD_ANCHOR` map — about→`#about`, sub→`#subscription`, fin→`#financials`,
    sr→`#strengths-risks`, val→`#valuations`, res→`#reservation`, peers→`#peers`,
    obj→`#objectives`. Purana "See full IPO details →" link bhi barabar he (usne delete nahi bola).
  - Data 4-5 line cap: about prose `line-clamp-5`, notes `line-clamp-3`, promoters text
    `line-clamp-4`; subscription bars 6→4, status Kv 5→4 (`ddApps` row hatai), financials
    table 4→3 periods (latest), valuations right column 8→5 rows (price band/issue size
    meta row se duplicate the), reservation ka lot-ladder table pura hataya (detail page ke
    `#reservation`/`#lots` par poora he) aur uske liye `LotRows` helper bhi delete,
    strengths/risks 5→3 bullets (`ListBlock` me naya `limit` prop), ValGroups 6→3,
    peers 4→3 rows, objectives 4→3.
- **Detail page anchors**: `src/app/[locale]/ipo/[slug]/page.tsx` me About band ko
  `id="about"` aur Strengths-vs-Risks band ko `id="strengths-risks"` diya (dono `scroll-mt-24`
  with, taaki sticky header block ko chhupaye nahi). Unused `AboutCard` export
  `IpoDetailBlocks.tsx` se delete (page ka apna About section hi source of truth he) aur uska
  dead key `ipoDetail.aboutTitle` 4 locales se remove (`ipoDetail` key count 93 sab me).

- **Verified**: `tsc --noEmit` exit 0; `npm test` 7/7; lint = 3 pre-existing errors / 17 warnings
  (baseline); browser DOM check — open-IPO card me sirf 1 button "View Details"; 8 deep-dive tabs
  ke anchors sahi slug+id bana rahe hein; `id="about"` + `id="strengths-risks"` SSR HTML me
  present; anchor navigation live proof — `/en/ipo/shine-solar-fab#strengths-risks` par
  scrollY 9973, block top = 91px (header ke niche nahi dafan).
- **Untested**: `next build --webpack` is round ke baad (round 9 ka exit 0 he; is round me sirf
  components/messages change hue); mobile viewport par line-clamp rendering; Hostinger deploy.

## 2026-12-30 — Round 11: mobile fixes + "kuch bhi hardcode nahi" + single-page IPO admin (#98, #99, #100) (IPOSURE1)

User brief: "mobile view me bahut jagah par UI break ho rakha he … reference screenshot attached";
"push karne ke baad make sure karke batana ki jitni bhi chiz UI par dikh rahi he sabka admin me
provision he naa, kuch bhi hardcode toh nahi he … admin me provision banao";
"ipo ka admin page aisa hona chahiye ki sare fields 1 hi page par … wahi se main sabhi section me
ipo ko dikha saku ki woh upcoming he ya list ho chuka he … aur wahi se sabhi section me — home page,
detail page, koi other page ki table — jaha jaha woh section he waha waha dikh jaaye".

### #98 — mobile (370px) breakage

- `globals.css`: `<640px` par `.tbl-y` cells compact (th 9.5px/6px pad, td 11.5px/7px pad) —
  unlayered rules, isliye component ke `px-3` / `text-[12.5px]` utilities ko bhi override karte
  hain. Desktop par zero change.
- `.kv-row / .kv-k / .kv-v` classes: value span ki **52% cap** + label `min-w-0 flex-1`.
  Root cause tha `shrink-0` value + no min-width label → 370px par label column min-content (3px)
  tak sikud kar "T o t a l   i s s u e" ban raha tha. IPO Details, Valuations, Deep-Dive tabs isi
  par aate hain.
- Naya `TableSwipeHint.tsx` + `.scroll-hint`: "swipe →" hint sirf tab dikhta he jab
  `.overflow-x-auto` wrapper sach me scrollable he, aur scroll end par khud hide ho jata he
  (`sticky left-0`, isliye wrapper ke andar bhi chipka rehta he).
- Long-string guards (`break-words` / `break-all` / `min-w-0`) + grid→stack breakpoints
  header, topbar, hero, calendar, performance, detail blocks aur tables me.

### #99 — nothing hardcoded (admin override chain)

Ek hi `settings` table, 4 override layers — sab Admin → Settings se:

1. `sec.page.<id>.*` / `sec.home.<id>.*` — page hero (title/sub/eyebrow), section body, CTA,
   aur `…​.show = 0` se pura section hide.
2. `msg.<group>.<key>[.<locale>]` — ab **arbitrary depth (≤4) + per-locale suffix**, `i18n/request.ts`
   me next-intl messages me merge hota he. Yani site ka **koi bhi `t()` label** — nested
   `pages.contact.emailTitle` jaisa bhi — admin se badalta he.
3. `getSiteContent()` CONTENT map — footer, tools, news category pills, misc UI strings.
4. `calc.*` — rate card, tax slabs, calculator sample figures.

Is round me jo naya/juka:

- `msg.*` deep-merge (`setPath`, immutable, ≤4 segments, locale-suffix aware) — `i18n/request.ts`.
- News category pills: `news.cat.*` / `news.short.*` ab **home cards + /news listing + detail page**
  teeno par lagte hain (pehle sirf detail page); `NewsCard`/`NewsListing` ko `cats` prop mila
  (async + `useTranslations` se `react-hooks/rules-of-hooks` aata, isliye prop pattern).
- About / Privacy / Terms bodies → naya `PolicyBlocks.tsx` (`sec.page.<id>.blocks`,
  "Heading | Body" per line) + built-in copy `fallback` array bankar code me hi rahegi.
- Contact page labels → messages (`pages.contact.emailTitle/emailNote/followTitle/faqLink`,
  4 locales) + `sec.page.contact.blocks` notes + `…​.cta_href`.
- `PageHero` ka breadcrumb home-label → `misc.pageHeroHome` (fallback `site_name`).
- 404 page → `misc.notFound` + `misc.notFoundSub` + `Go to <site_name> →`.
- Allotment checker empty state → `misc.allotmentEmpty`; Home glossary chips ka order →
  `glossary.curated` (comma slugs); calculator calculator-card sample figures → `calc.sample.*`.
- `/tools` + `/tools/[slug]`: JSON-LD crumbs + parent label `nav.*` se, meta keywords →
  `tools.page.keywords`, FAQ heading → `faq.defaultHeading`.
- Sab keys `src/lib/content-manifest.ts` (12 groups) me registered — admin form isi se banta he.

### #100 — IPO admin: ek page, 11 block, "Kahan dikhega"

`src/app/admin/(panel)/ipos/[id]/page.tsx` ab **ek hi page** par 0–10 block deta he:
0 Kahan dikhega · 1 Subscription (category bars) · 2 IPO details (KV card) · 3 Lot size + documents ·
4 Reservation (table + pie) · 5 Subscription status (day-wise) · 6 Valuations ·
7 Financials (grouped bar chart) · 8 Promoters / objectives / peers · 9 Contacts + FAQs ·
10 Detail page copy (labels + hero). Status (upcoming/open/closed/listed) dates se derive hota he
(`src/lib/ipo-status.ts`, server + admin dono isi pure module ko padhte hain).

- `src/lib/surfaces.ts` = **single registry** har us jagah ka jahan ek IPO dikhta he, 3 groups me:
  `home` (hero, open cards, upcoming, trending, highlight, subscription, allotment, calendar,
  performance, deep-dive …), `detail` (about / subscription / financials / strengths-risks /
  valuations / reservation / peers / objectives / contacts …), `table` (open-ipos, upcoming,
  recently-listed, directory, calendar, performance).
- Store: `ipos.detail_json.hide = { home:[…], detail:[…], table:[…] }` — **sirf chhupaye hue id
  list hote hain**, isliye 16 existing rows bina migration ke "har jagah visible" rehti hain.
  Public side `visibleOn(list, group, surface)` (client-safe `src/lib/surfaces.ts` helper) se
  filter karta he; admin checkboxes isi registry se render hote hain — id ek jagah, label ek jagah.

- **Verified**: `tsc --noEmit` exit 0; `npm test` 7/7; lint = 3 pre-existing
  `react-hooks/set-state-in-effect` errors (baseline); dev server par live DB probe (test rows
  `settings` me likh kar + 68s TTL): `nav.tagline`/`nav.cta`, `calc.sample.price` (SSR value 111),
  `glossary.curated` chip order, `news.cat.ipo` home **aur** /news dono, `sec.page.about|privacy|terms.blocks`
  heading+body, `misc.pageHeroHome` ("MN HOME" crumb), nested `msg.pages.contact.emailTitle`,
  `faq.defaultHeading`, `tools.page.keywords`, `sec.home.s7.show=0` (s7 heading gayab, s6 intact) —
  14/14 rows ne UI badla, phir sab rows delete kar ke defaults wapas verify kiye.
  370px capture par detail page ke KV rows + tables overflow-free.
- **Exclusion (hardcoded hi bacha he, jaan bujh kar)**: 14 ported calculators ke **andaruni** English
  literals (`src/components/tools/*.tsx` — e.g. `label="Compounding frequency"`) abhi code-level
  string hain, `t()`/settings lookup nahi. Ye ~400+ fields hain; inhe `msg.*` par laana alag round
  hai. Bahar ka sab (calculator naam/description/heading/FAQ/rate card/tax slabs/sample figures)
  admin-driven he.
- **Verified (build)**: `npx next build --webpack` exit 0 (round 11 ke baad, dev server band karke)
  — saare public + admin routes compile hue.
- **Untested**: Hostinger deploy, aur admin browser me checkbox click-through (render + API +
  public filter verified).

## 2026-12-30 — Round 12: Financials chart hover tooltip + lifecycle icons + console sweep (IPOSURE1)

User brief: "candle ke upar mouse le jaane par uska value dikhta he (reference: 31-Mar-25 /
Total Revenue: 1,370.71) — ye same chiz hamare IPO detail page ke digital financials wale section
me bhi hona chahiye"; "top section me open/close/allotment/listing date me allotment aur listing
date ka icon hat gaya he woh sahi karo"; "console me error aati ho toh resolve karo";
"moneynaama remote ko moneynaamaipo account se push kar do taaki uat par latest changes dikhein".

- **Financials chart tooltip** — naya `src/components/FinancialsChart.tsx` (client) +
  `src/lib/fin-series.ts` (pure lib). Bar/column par hover (touch par tap) se dark tooltip:
  pehli line = period (`31-Mar-25`), doosri line = series colour box + `Total Revenue: 348.00`
  (₹ Cr, Indian grouping, 2 decimals). Har series ka full-height transparent hit rect he, isliye
  chhoti candle exactly target karna nahi padta; hovered bar outline + baaki bars 55% opacity;
  tooltip left/right edge par clamp (`translate(-10% / -50% / -90%)`) aur unchi candle par andar
  flip ho jata he.
  - Series labels ab code me hardcoded nahi: `FIN_SERIES` ke `labelKey` → `messages.ipoDetail.finSeries*`
    (6 keys × 4 locales) → Admin → Settings → **"Financials chart — legend + hover tooltip labels"**
    group (`msg.ipoDetail.finSeries*`, `msg.ipoDetail.finTitle`, `msg.ipoDetail.finUnit`).
  - Pehla attempt fail hua tha: `finSeries()` ko `"use client"` file se export karne par server se
    call nahi ho sakta tha, aur `td` function client prop ban kar nahi ja sakta tha — isliye
    definitions `src/lib/fin-series.ts` me move huin aur page resolved `series` array pass karta he.
- **Lifecycle stepper icons (detail page top)** — root cause: node circle par `text-white`
  hamesha lagta tha; "Upcoming" state me `text-muted` CSS order se haar jata tha → **white icon
  white circle par gayab** (isliye sirf allotment + listing nodes ke icons "hat gaye" lag rahe the,
  open/close done hone par dikh rahe the). Ab text color branch ke saath (`bg-brand text-white` /
  `border border-line bg-white text-brand/70`), aur har node ka apna icon:
  Open `calendar` · Close `clock` · Allotment `check` · Listing `trend` (3 naye ICONS entries).
  Poore src me `text-white`+`bg-white` wala aur koi jagah nahi bacha (grep se verify).
- **Console** — YouTube iframe `allow` me se `web-share` hataya (2 jagah, `PodcastSection.tsx`):
  Chrome "Unrecognized feature: 'web-share'" warn karta tha. Home/podcast/tools/detail pages par
  ab koi error nahi; bache hue do entries dev-only framework output hain (React DevTools info,
  `[HMR] connected`) aur ek CSS-preload warn jo Next.js dev server khud emit karta he
  (hamare code me koi manual `<link rel=preload>` nahi — grep verified).

- **Verified**: `tsc --noEmit` exit 0; `npm test` 7/7; lint = 3 pre-existing errors (baseline,
  tmp-ui delete karne ke baad); browser DOM probe — 24 hit rects, hover → `31-Mar-25 | Total
  Revenue: 348.00`, right-edge bar par `translate(-90%, …)` clamp, pointerout par tooltip clear;
  4 stepper nodes ke computed colors ab bg se alag (upcoming nodes par bhi icon visible);
  `msg.ipoDetail.finSeriesRevenue = "ADMIN TEST Revenue"` likhne par legend + tooltip dono me wahi
  aaya, row delete karne par "Total Revenue" wapas.
- **Untested**: Hostinger redeploy (uske baad hi uat par dikhega), aur real mouse se hover
  (in-app browser me synthetic pointer events se verify kiya he).

## 2027-01-01 — Round 13: local environment start + `DOCS/10-local-run.md` (IPOSURE1)

User brief: "local chalao or local me jo jo bhi chalana padta he woh sab command docs wale
folder me document me daalo".

- **Local environment start (no code change)** — portable MariaDB 3307
  (`mysqld.exe --defaults-file=C:/mariadb/data/my.ini --port=3307 --datadir=C:/mariadb/data
  --log-error=C:/mariadb/mysqld-3307.log`), IPOSURE1 dev on 3001, aur reference IPOSURE dev on
  3000. Port 3306 (unknown-password service) aur MongoDB ko phir se touch nahi kiya.
- **Naya doc `DOCS/10-local-run.md`** — roz ka 3-step start order, ek-baar-wale setup commands
  (`npm install` → `.env` key names → `node scripts/setup.mjs` → `node scripts/seed.mjs`),
  port↔DB map, verify curls, quality gates (`npx tsc --noEmit`, `npm run lint|test|smoke|backup`),
  prod build (`next build --webpack` + `next start` + dev-band-karne ka rule), stop/kill-by-port
  commands, `scripts/` inventory, push/redeploy flow (`gh auth switch` pattern) aur
  troubleshooting table (404/empty = 3307 band, RRC client/server function rules, cache TTL, etc.).
- `DOCS/README.md` index me 09 + 10 rows aur "Roz ka start (2 command)" block add kiya
  (pehle index 08 par ruk raha tha).

- **Verified (abhi isi session me, 3001 par chalte hue)**: `npm run smoke` → 15/15 PASS;
  `npm test` → 7/7; `npx tsc --noEmit` → exit 0; `npm run lint` → 3 errors + 17 warnings
  (baseline); route probe → `/en`, open/upcoming/recently-listed, performance, allotment,
  calendar, tools, podcast, glossary, news, faq, about, ipo-directory,
  `/en/ipo/cloudnest-digital`, `sitemap.xml`, `robots.txt` sab **200**, `/admin/login` 200,
  `/api/public/settings` 200. (`/en/ipo` bina slug ke 404 hi hai — route `/en/ipo/[slug]` he.)
- **Untested**: `npm run build` + `npm run start` is round me dobara nahi chalaye (Round 12 me
  prod `next start -p 3005` par 200 + zero console messages verified he); isliye doc ke
  section 5 ke commands likhe hue hain par aaj run nahi hue.

## 2027-01-01 — Round 14: "Objective of the IPO" — Deep-Dive ka first tab + detail page block (IPOSURE1)

User brief: "ipo deep dive section me 1 tab or add karo jo first tab hogi uska naam hoga
objective of the IPO and same detail ipo ke detail page par bhi hogi — phir moneynaama account
se uat par push kar do".

- **Home → IPO Deep-Dive**: 8 tabs → **9 tabs**. Naya **pehla tab "Objective of the IPO"**
  (default selected; IPO pill badalne par bhi yahi tab select hota he):
  left = `detail.objectives` bullets (home teaser cap 3 line) + ek explainer line,
  right = "Use of proceeds" (Total Issue Size / Fresh Issue / Offer For Sale).
  Tab ka "View Details" → `/ipo/<slug>#objective`.
- **Duplicate content nahi dobara**: purana aakhri tab (jisme objectives + promoters the) ab
  **"Promoters"** hai — sirf promoter text + pre/post holding + registrar, anchor `#promoters`.
- **IPO detail page**: naya dedicated `ObjectiveCard` block (`id="objective"`, icon target,
  title "Objective of the IPO" + explainer sub) — issue card ke turant baad **doosra band**,
  bullets full (4) + 3 fact boxes (issue size / fresh / OFS). `PromoterObjectivesCard` →
  `PromoterCard` (objectives usme se hataye, warna ek hi page par same bullets do jagah).
  `DetailTabs` pill row me "Objective" pehla pill; `availableSections` ab `objective` id deta he.
- **Admin**: block 0 "Kahan dikhega" me naya toggle **Objective of the IPO**
  (`src/lib/surfaces.ts`; purana "Promoter(s) + Issue Objectives" label ab sirf "Promoter(s)"),
  section 8 ka heading "8 · Objective, promoters & peers" + "Issue objectives" rows editor me
  hint (wahi bullets tab + block dono ko feed karte he). Data model me kuch naya nahi —
  `ipos.detail_json.objectives` (16/16 IPOs me 4-4 bullets) hi source, isliye koi migration nahi.
- **i18n (charo locale)**: naye keys `one.ddTabObjective`, `ipoDetail.tabObjective`,
  `ipoDetail.objectiveTitle`, `ipoDetail.objectiveNote`; do dead keys hataye —
  `ipoDetail.objTitle` aur `one.ddTabObj` (code me koi reference nahi bacha, grep se verify).
  Naya content-manifest group: **"Objective of the IPO — home Deep-Dive first tab + detail page
  block"** (5 fields, English tab me render hue — Admin → Settings me label editable).
- **Band tones**: detail page white/soft alternation banaye rakhne ke liye naye band ke baad
  ke saare 9 bands flip kiye (grep se sequence verify: white → soft(objective) → white → …).

- **Verified**: browser DOM — home me 9 tab pills, pehla `Objective of the IPO` pressed=true,
  bullets + `Use of proceeds | Total Issue Size ₹1450 Cr | Fresh Issue ₹1100 Cr | Offer For Sale
  ₹350 Cr`, View Details → `#objective`; "Promoters" tab click karne par sirf promoter text +
  98.17% / 81.14% / registrar, anchor `#promoters`. Detail page (`/en/ipo/brightpay-fintech`):
  `#objective` block = title + explainer + 4 bullets + 3 facts, `#objectives` anchor gaya,
  `#promoters` card me "Objective" ka koi text nahi, section pills me "Objective" pehla.
  Charo locale SSR me label check (hi/gu/hinglish). Admin (superadmin login, browser): IPO edit
  page me "Objective of the IPO" toggle + "Issue objectives" editor + hint; Settings me naya
  group 5 fields ke saath. `tsc --noEmit` exit 0, lint = 3 errors + 17 warnings (baseline),
  `npm test` 7/7, `npm run smoke` pass, detail page console me sirf 3 dev-only framework entries.
- **Untested**: Hostinger/UAT redeploy (push ke baad aapka Redeploy), mobile screenshot
  (in-app browser ka surface available nahi tha — DOM se verify kiya), aur Settings me naye
  label override karke site par test (override chain Round 11/12 me already proven).

## 2027-01-01 — Round 15: UAT par data nahi aa raha tha — DB sync ka fix + `npm run uat:sql` (IPOSURE1)

**Verdict**: code 100% sahi deploy hua tha (UAT home par "Objective of the IPO" tab render
hota raha he), problem sirf **DB** ki thi — Hostinger ki `u638110600_moneynaama` 28-Dec ke
purane dump (`backups/hostinger-import.sql`, 43 KB) par ruki hui he. Round 9–14 ka koi bhi
DB change wahan kabi chala hi nahi tha, isliye pages 200 de rahe the par khali.

- **Root cause (table-level diff, Dec-28 dump vs aaj ka local `iposure1`)**:
  `ipos` 29 → 40 columns (`detail_json`, `promoter_pre`, `promoter_post`, `fresh_issue_cr`,
  `ofs_cr`, `revenue_cr`, `profit_cr`, `pe_ratio`, `rating`, `strengths`, `risks` missing),
  `glossary` me `grp` missing → `getGlossary()` = **HTTP 500**, `faqs` 5 rows (local 10),
  `settings` purani copy. Baaki 6 tables same schema + same data.
  200-kyun-milta: `IPO_SELECT` = `SELECT i.*` → missing column `undefined` → JSON `null`,
  aur zyadatar routes `safe()` use karte hain → error nigal ke khali render.
- **UAT se direct evidence (curl)**: `/api/public/ipos?status=open` me `detail` **0/16**,
  deep-dive cols 0/16; `/api/public/glossary` = `{"error":"Internal server error"}`;
  `/api/public/faqs` 5 rows; `home`/`news`/`podcasts`/`performance` local jaise (identical
  byte size) → sirf Round-9+ ka content missing. Routes local vs UAT same (200/404 match),
  `detail_json` wali detail page 200.
- **Fix (naya)**: `scripts/uat-export.mjs` + npm script **`npm run uat:sql`** →
  `backups/uat-import-latest.sql` (fixed name, 217 KB). Full local dump
  (`--single-transaction --quick --no-tablespaces --add-drop-table --skip-dump-date
  --default-character-set=utf8mb4`), `CREATE DATABASE`/`USE` nahi (phpMyAdmin me selected
  DB me chala jata he), aur script khud guard karta he: wo 3 statements/content tables
  (ipos/glossary/faqs/settings/performances) file me hein — aur `users` + `subscribers` +
  `subscriptions` **jaan-boojh ke `--ignore-table`** (UAT ka admin password aur real
  signup/submission rows safe rahen; teeno ka schema UAT par already same he). Script
  `.env` khud parse karta he (plain terminal se chalega, dotenv dependency nahi),
  password `MYSQL_PWD` se jata he.
- **Naya doc** `DOCS/11-uat-data-sync.md`: 30-second diagnosis curl, root-cause table,
  phpMyAdmin ka numbered click path ("left panel me DB pehle CLICK karo" wala step +
  Import → Choose File → Format SQL → Import), import ke baad 30–60 s cache TTL + Ctrl+F5,
  **Redeploy ki zaroorat nahi** wali baat, kya overwrite hota he / kya safe he (settings
  override caveat + `skip` array me `"settings"` add karne ka option), aur section 5 ka
  "aage se rule: code push ≠ data push".
  `DOCS/README.md` index me row 11, `DOCS/10-local-run.md` me section **8b** + scripts list
  + troubleshooting ki 2 nayi rows (UAT khali / glossary 500).
- **Verified (local simulation, Hostinger DB chhue bina)**: 3307 par akeli scratch DB
  bana ke bilkul wahi sequence chalaya jo UAT par chalega, aur app ka apna query layer
  (`src/lib/queries.ts`, `node --import tsx`) uspar chalaya —
  pehle `backups/hostinger-import.sql` (28-Dec = aaj ki UAT) → `ipos` OK 16 par `detail`
  **0/16**, `glossary` = **ERROR Unknown column 'grp' in 'SELECT'**, `faqs` 5
  (UAT ke symptoms exactly reproduce hue); phir usi DB par `backups/uat-import-latest.sql`
  → `detail` **16/16** (25 detail blocks, `objectives`=4), `glossary` **OK 120**
  (120/120 `grp`, 12 groups), `faqs` 10, `performances` 7. Dump ka schema bhi check:
  brightpay `detail_json` me objectives 4 / peers 4 / financials 4 / documents 4 /
  keyValues 16 / faqs 8. Scratch DB `DROP DATABASE` se hata di; local `iposure1`/`iposure`
  ko chua nahi, port 3306 service aur MongoDB ko bhi nahi.
  Gates: `npx tsc --noEmit` exit 0, `npm run lint` = 3 errors + 17 warnings (baseline),
  `npm test` 7/7, `npm run smoke` 15/15, `npm run uat:sql` self-check pass.
- **Untested**: actual Hostinger phpMyAdmin import (aapke panel se hoga — uske baad hi UAT
  par data dikhega) aur import ke baad UAT browser render. phpMyAdmin ke button labels
  panel version ke hisaab se "Import"/"Go" ho sakte hain (doc me dono likhe hain).

## Known deviations / notes

- Dev me dono projects ka `JWT_SECRET` same hai → localhost cookie shared; production me alag karein
- Allotment check deterministic demo hash hai (real registrar integration nahi)
- Instagram reel embeds tab-click par client-side render hote hain (SSR HTML me sirf YouTube tab)
- MongoDB service aur port 3306 MariaDB service ko kabhi touch nahi kiya
