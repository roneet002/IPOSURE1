# 08 — UI Design System (project IPOSURE1 — Red-Yellow-White)

Yeh project IPOSURE ka functional clone hai (saari functionality same), sirf UI alag hai:
attached mock ke mutabiq **maroon topbar + white header + cream hero + sections (number-free
headings) + tools grid**, aur neeche **dark columned footer** (brand +
join-channels card, 4 link columns, Free Tools strip, legal disclaimer blocks, copyright).

## Design tokens (`src/app/globals.css` `@theme`)

| Token | Value | Use |
| --- | --- | --- |
| `deep` | #7a1010 | maroon TopBar background |
| `cream` | #fff9e8 | hero band + table head + calendar cells |
| `cline` | #f3e2b8 | yellow borders (cards, table lines) |
| `thead` | #fff6dd | table header row |
| `goldink` | #8a6d3b | muted gold text (table heads, sub-lines) |
| `brand` / `brand-dark` | #d32f2f / #b71c1c | red headings, buttons, scroll-top button |
| `cta` | #ffc107 | yellow buttons (Notify Me, Listing Performance) |

## Utilities (`globals.css`)

- `.btn-red`, `.btn-yellow`, `.btn-white` — rounded-full pill buttons
- `.card-y` — white card + yellow border (har section isi me hota hai)
- `.pill-open` / `.pill-upcoming` / `.pill-listed` — status pills
- `.chip-yellow` / `.chip-green` — allotment timeline chips
- `.tbl-y` — yellow table: thead th cream/10px uppercase, tbody td border-top cline
- `.bar-track` / `.bar-fill` — progress bars (**`block` zaroori** — inline span se blob banta hai)

## Page structure (home, `/[locale]/page.tsx`)

1. `TopBar` (maroon): LIVE line + IST date + updated • right: 4 language buttons
   (English/हिंदી/ગુજરાતી/Hinglish) + Allotment•Performance•Calendar
2. `Header` (white sticky): "MoneyNaama." wordmark + tagline, 8 nav items (incl. **Tools**), red "Live IPO →"
3. `HomeClient` (client): cream hero — red badge, 3-line H1 (red spans), subtitle, 4 stat
   cards; right search card (yellow border) jo sections 1–3 filter karta hai; trending chips;
   highlight box; phir sections **1, 2, 3** (Mainboard list / Open / Upcoming tables)
4. Section **4** `SubscriptionSection` — QIB/NII/RII bars + "Abhi Khula Nahi" card
5. Section **5** `AllotmentChecker` — select + PAN + timeline chips
6. Section **6** `IpoCalendar` — legend dots + month grid + note line
7. Section **7** `PerformanceSection` — listed performance table
8. Section **8** `NewsCards` — category chips + 3 cards
9. `PodcastSection` — YouTube / Instagram tabs. Home par **3 videos + centered "View All"**
   (`/[locale]/podcast` par le jata hai); podcast page par sab episodes + click → **modal popup**
10. `ToolsSection` — free-tools grid: category-wise headings + rounded-2xl tool cards
    (icon + name + short + description), "All calculators →" CTA. **Ab Basics+FAQ ke UPAR**
    (brief ke mutabiq). `/tools` page isi ka full version hai.
11. ~~`BasicsFaq`~~ — **round 8 me hataya** (IPO Basics Guides Hub me already tha); iski jagah
    `FaqHome` ab Guides Hub ke niche aata hai (neeche dekhein)

### Home ke naye reference sections (2026-12-30 round)

- `OpenIpoCards` me **subscription bars block**: headline "Subscription 8.42x" + right note
  "Category-wise (QIB / NII / RII)", 3 red bars (QIB/NII/RII) max-value ke against scale hote
  hain; NULL value → 0-width bar + "—".
- `IpoDeepDive` — IPO selector pills (close_date == today IST → yellow "CLOSING TODAY" badge),
  meta row (industry · dates | offer price | subscription | star rating), inner tabs
  About / Financials / Strengths vs Risks / Valuation; left prose, right KV rows. Data `ipos`
  ke deep-dive columns se; khaali field → "—".
- `GuidesHub` — 6 numbered guide cards (`learn` basics articles): yellow serif number, maroon
  title, markdown-clean 2-line excerpt, "X min read" + "Read ↗" → `/basics/[slug]`.
- `GlossarySteps` — 2-column row: left "IPO Glossary — A to Z" term chips + click par
  definition box + "Full glossary →"; right "Apply Through Your Broker — 4 Steps" numbered cards.
- `CalcNewsletter` (round 8 tak `CalcPodcast`) — 2-column row: left compact IPO calculator
  (Lot Amount / Listing Gain / Break-even / Allotment Chance chips + inputs + yellow answer box,
  card border `border-line` = baaki cards jaisa); right **dark newsletter card**
  (eyebrow, title, description, email input + yellow submit → `POST /api/public/subscribe`,
  success/error inline). Podcast card isliye hataya kyunki podcast section upar already hai.
- Har naye section heading par yellow **NEW** chip (`SectionHeading newBadge` / `NewChip`).

### Round 8 (2026-12-30) — home restructure + symmetry sweep

- `FaqHome` — Guides Hub ke turant niche, `FaqList` accordion me **sirf 5** FAQs + centered
  **"View all FAQs →"** `/faq` (jahan 10 hain). IPO Basics home se gaya.
- `GlossarySteps` ke steps ke niche **"Read full details →"** → naya page `/apply-guide`
  (intro + 5-point checklist + 4 detail step cards with Tip boxes + dark note card).
- Card headings `font-extrabold` → `font-bold` (sirf headings; eyebrows/buttons untouched).
- `GuidesHub` card headings red → `text-[#111]` + size baaki cards jaisi; "Saare tools dekhein →"
  link `text-brand`.
- Tables full content-width: `OpenIposTable` ka nested `.container-site` hataya (page already
  wrap karta hai) → double padding khatam.
- Tools pages: orange text theme tokens par, content `.container-site` full width, 2-line
  headings `leading-snug/relaxed` (chipakna band), detail page ke blue/orange cards + circles +
  progress strips red-yellow-white theme par.
- IPO detail page: `bg-soft` section — Valuation & Key Metrics (8 facts) / Financials (4 facts) /
  Strengths vs Risks (2 bullet blocks); sirf woh sections jinke liye DB me data hai.

12. `Footer` (charcoal `#1a1a1a`): brand column + **social icon row**
    (X/YouTube/Instagram/Facebook/LinkedIn — `socials` JSON ke keys se, circular chips) +
    join-channels card (Telegram/WhatsApp — sirf tab dikhta hai jab Admin→Settings→socials me
    URLs hon), 6 link columns (Market Data / Brokers & Accounts / **IPO by Year** /
    **IPO by Sector** / Company / Guides & Policies — year+sector columns `ipos` table ke
    facets se bante hain aur `/ipo-directory?year=…|?sector=…` par le jaate hain), Free Tools
    strip, `FooterDisclaimer` (statutory disclaimer + data sources + market risk), copyright line
13. `ScrollTopButton` — fixed bottom-right red circle (scroll > 400 → show, click → top)

### Round 9 (2026-12-30) — IPO detail page + admin detail_json

**Detail page (`/[locale]/ipo/[slug]`)** — `src/components/IpoDetailBlocks.tsx`, sab blocks
`ipos.detail_json` se, koi chart library / client JS nahi:

- Header: breadcrumb + H1 + intro line + "Updated … IST" pill; right rail me issue card
  (logo, Mainboard/●Closed pills, `₹14,820 (260 Shares)` MINIMUM INVESTMENT) + 6-meta row
  (IPO DATES / PRICE BAND / ISSUE SIZE / LOT SIZE / LISTING / LISTING AT) + 4-node stepper.
- Anchor tab pills: Subscription | IPO Details | Lot Size | Reservation | Financials | Valuations
  (GMP tab nahi — GMP-free brand rule). Har block `scroll-mt-24` taaki sticky header na chhupaye.
- Charts pure SVG: `Pie` (`pieArcs()` se cumulative sweep) aur `GroupedBars`
  (760×300 viewBox, padL 46 / padR 10 / padT 12 / padB 34, `top = ceil(max/step)*step`,
  ticks 0/.25/.5/.75/1, 6 series × 4 periods) — bars plot area ke andar (verified: minY 18.9,
  baseline 266).
- Neeche: About, Promoters + Pre/Post chips + Issue Objectives, Peers Comparison, Strengths &
  Risks, Contact + Registrar contact, FAQ accordion, Related IPOs.
- **Rule**: block DB me na ho → section hide; block he par value missing → `—` (slot kabhi
  hide nahi karte). Round-8 ke Fact grids fallback bane hue hein (detail_json khaali ho to).

**Home `IpoDeepDive`** — 8 tabs (About / Subscription / Financials / Strengths vs Risks /
Valuation / Reservation / Peers / Objectives); naye 4 tabs wahi `detail_json` data compact form
me use karte hain. Tab pills `aria-pressed`, selector pills me "AAJ BAND" badge.

**Admin → IPOs → Edit → "IPO Detail Page"** — 9 groups ke repeatable row editors
(`src/components/admin/RowsEditor.tsx`): nested paths (`valuations.earnings`) + flat object
blocks (`applications`, `companyContact`, `registrarContact`); save par `compactDetail()` blank
rows drop karta hai. `mergeDetailJson()` (POST + PUT) teen case ensure karta hai: key absent →
purana content bahal, blank → `null`, invalid/oversized → 400 (DB row untouched).

### Round 10 (2026-12-30) — single card CTA + deep-dive teaser

- **Open IPO card**: ek hi action button — `btn-red` **View Details** → `/ipo/<slug>`.
  Apply / Check Allotment buttons nahi (allotment checker Header/TopBar link se aata he).
- **Home IPO Deep-Dive = teaser, report nahi**: har tab me 4-5 data lines se zyada nahi
  (`line-clamp-3/4/5`, bars 4, table rows 3, bullets 3), aur niche
  **View Details** button → us IPO ki detail page ka *usi* section anchor
  (`#about`, `#subscription`, `#financials`, `#strengths-risks`, `#valuations`,
  `#reservation`, `#peers`, `#objectives`). Detail page ke About / Strengths-vs-Risks bands
  par ab `id` + `scroll-mt-24` he, isliye jump sticky header ke neeche dabta nahi.
- Naya label key `one.viewDetails`; dead keys (`cardView`, `cardApply`, `checkBtn`, `ddApps`,
  `ipoDetail.aboutTitle`) chaaron locales se remove.

### Round 11 (2026-12-30) — mobile rules + "har label admin se" + ek-page IPO admin

- **Mobile (`<640px`)**: `.tbl-y` cells compact (th 9.5px / td 11.5px, pad 5-7px) — unlayered,
  isliye component utilities ko bhi dabate hain; desktop untouched.
- **KV rows**: `.kv-row/.kv-k/.kv-v` — value ki `max-w-[52%]` + label `min-w-0 flex-1`.
  (Pehle `shrink-0` value ki wajah se label column 3px tak sikud kar letters me toot ta.)
- **`.scroll-hint` + `TableSwipeHint`**: swipe instruction sirf scrollable wrapper par, end par
  auto-hide, `sticky left-0` se wrapper ke andar bhi chipka rehta he.
- **Copy override chain** (sab Admin → Settings → `settings` table): `sec.*` hero/section/show,
  `msg.<group>.<key>[.<locale>]` → next-intl (depth ≤4, koi bhi `t()` label),
  `getSiteContent()` CONTENT (footer / tools / news pills / misc), `calc.*` (rate card, slabs,
  sample figures). `content-manifest.ts` (12 groups) hi admin form ka source he.
- **Admin → IPOs → Edit** = ek page, 0–11 blocks; block 0 **"Kahan dikhega"** 3 groups ke
  checkboxes (`src/lib/surfaces.ts` registry: home / detail / table).
  `detail_json.hide.{home,detail,table}` me sirf *chhupaye* id jaate hain → purani rows
  bina migration ke sab jagah dikhti hain; public side `visibleOn(list, group, surface)` filter karta he.
- Status (upcoming/open/closed/listed) dates se derive — `src/lib/ipo-status.ts` (pure, server
  + admin dono wahi padhte hain).

### Round 12 (2026-12-30) — financials tooltip + lifecycle icons

- **Financials chart = interactive**: bar hover/tap par tooltip (period + series colour box +
  value `1,370.71` format). Client component `FinancialsChart.tsx`; series + labels
  `src/lib/fin-series.ts` se (server legend aur client chart ek hi source). Rule yaad rakhein:
  `"use client"` file se function export karke server se call nahi karte, aur `t()` jaisa
  function client prop me pass nahi hota — resolved data bhejte hain.
- **Lifecycle stepper (detail page top)**: 4 alag icons — Open `calendar`, Close `clock`,
  Allotment `check`, Listing `trend`. Done = `bg-brand text-white`, Upcoming =
  `bg-white text-brand/70` (color hamesha branch ke saath, warna white-on-white icon gayab).
- YouTube iframe `allow` me `web-share` nahi (Chrome usese recognize nahi karta).

### Round 14 (2027-01-01) — "Objective of the IPO" (home first tab + detail block)

- **Home IPO Deep-Dive ab 9 tabs**: `Objective of the IPO` (pehla + default) · About ·
  Subscription · Financials · Strengths vs Risks · Valuation · Reservation · Peers ·
  Promoters. Naya tab 2-column: left bullets (`detail.objectives`, home par 3 line cap) +
  explainer line, right "Use of proceeds" KV rows (issue size / fresh / OFS).
- **Ek data, ek jagah**: purana aakhri tab (objectives + promoters) ab sirf **Promoters** —
  same bullets do tabs me dobara nahi dikhte. Har tab ka View Details usi detail-page block par
  land karta he (`DD_ANCHOR`: objective → `#objective`, obj → `#promoters`).
- **Detail page**: `ObjectiveCard` (`#objective`, target icon, title + explainer sub) issue card
  ke turant baad doosre band me; `PromoterCard` alag. Band white/soft alternation matter karta
  he — beech me naya band daalo to baaki saare flip karne padte hain.
- Naye label keys (charo locale): `one.ddTabObjective`, `ipoDetail.tabObjective`,
  `ipoDetail.objectiveTitle`, `ipoDetail.objectiveNote` — sab Admin → Settings ke
  "Objective of the IPO" group se editable. Dead keys `ipoDetail.objTitle` + `one.ddTabObj` hataye.

## Section heading pattern

`SectionHeading { title, subtitle, right }` — red 3px left bar + Title (17px extrabold) +
gray subtitle; right side red link ("View All IPO →" etc.). **Heading numbers hata diye gaye**
(pehle "N. Title" tha — ab sirf "Title"); `content-manifest.ts` + `messages/*.json` eyebrows
dono se numbers strip.

## Data rules jo mock se aayi hain

- Home sections me **sirf Mainboard IPO** (`category='mainboard'` filter) — "No SME"
- Hero copy DB `settings` se: `hero_title.*` = "Har Mainboard IPO.", subtitle = positioning line
- Podcast rows DB me `youtube_url` / `instagram_url` rakhti hain — section inhe embed tabs me dikhata hai
- Basics excerpts `learn.content` se (markdown markers hata ke ~110 chars)

## IPOSURE se farak (sirf UI)

| Cheez | IPOSURE | IPOSURE1 |
| --- | --- | --- |
| Canvas | gray + white cards | cream/yellow cards |
| Top bar | nahi | maroon TopBar |
| Sections | blocks bina number | number-free headings + tools grid (Tools, Basics+FAQ ke upar) |
| Language switch | header pills | TopBar 4 buttons (en/hi/gu/hinglish) |
| Footer | dark columns | charcoal dark columns + legal blocks |

Functionality (APIs, admin, i18n, SEO, DB schema) bilkul same — sirf DB name/port alag.
