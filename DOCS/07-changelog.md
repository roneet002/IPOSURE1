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

## Known deviations / notes

- Dev me dono projects ka `JWT_SECRET` same hai → localhost cookie shared; production me alag karein
- Allotment check deterministic demo hash hai (real registrar integration nahi)
- Instagram reel embeds tab-click par client-side render hote hain (SSR HTML me sirf YouTube tab)
- MongoDB service aur port 3306 MariaDB service ko kabhi touch nahi kiya
