# 01 — Overview (project IPOSURE1)

## Kya hai yeh project

MoneyNaama ek full-stack Indian IPO information platform hai: Mainboard IPO list, open IPOs,
upcoming IPOs, subscription status, allotment checker, IPO calendar, listed IPO performance,
news, podcast (YouTube + Instagram embeds), IPO basics/FAQ, aur ek full **free-tools section**
(14 calculators + gold/silver/petrol rates) — sab ek jagah, **4 languages (English / Hindi /
Gujarati / Hinglish)** me, aur page-wise admin panel (rich-text editor + Excel bulk import) ke saath.

Brand rule: jahan bhi brand likha hai wahan **MoneyNaama** hi likha jata hai.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack dev) |
| UI | React 19 + TypeScript + Tailwind CSS v4 (`@theme` tokens in `src/app/globals.css`) |
| i18n | next-intl v4 (locales: `en`, `hi`, `gu`, `hinglish` — charo ke apne `messages/*.json`) |
| Database | MariaDB (portable instance, port 3307) via `mysql2` |
| Auth | `bcryptjs` password hash + `jose` JWT (httpOnly cookie) |
| APIs | Next.js route handlers — sab JSON (`{ ok, data | error }`) |

## Ports aur databases

| Project | Dev port | Database | Site URL |
| --- | --- | --- | --- |
| IPOSURE | 3000 | `iposure` | `http://localhost:3000` |
| IPOSURE1 | 3001 | `iposure1` | `http://localhost:3001` |

Yeh file project **IPOSURE1** ki hai → dev port **3001**, DB **`iposure1`**, URL **http://localhost:3001**.

## Features (public site)

1. Home page par sections (number-free headings — pehle 1–10 numbers the, ab hata diye)
2. IPO search (home hero) jo open/upcoming/mainboard list filter karti hai
3. Open IPO / Upcoming IPO / Recently Listed pages + har IPO ka detail page (`/ipo/[slug]`)
4. Subscription status (QIB/NII/RII bars)
5. Allotment checker — PAN/Application No se timeline check (`/allotment`, POST `/api/public/allotment`)
6. IPO calendar month view (`/calendar`, GET `/api/public/calendar?year&month`)
7. Listed IPO performance table (`/performance`)
8. News listing + detail (`/news`, `/news/[slug]`)
9. Podcast section + page (`/podcast`) — YouTube videos aur Instagram reels embedded tabs me.
    Home par 3 videos + centered "View All"; page par sab episodes aur click → **modal popup**
    (YouTube iframe player)
10. IPO Basics + FAQ + Glossary (`/basics`, `/faq`, `/glossary`)
11. About / Contact / Privacy / Terms pages, newsletter subscribe (`/api/public/subscribe`)
12. **Free Tools section** (`/tools`) — 14 interactive calculators (SIP, SWP, XIRR, Loan, EMI,
    FD, RD, PPF, Sukanya Samriddhi, EPF, Income Tax, GST, Brokerage, Currency converter) +
    `/gold-silver-petrol-rates` page. Har tool ka own page (`/tools/[slug]`) with how-to, FAQ
    aur related tools. Home page par bhi tools grid (`ToolsSection`). Data static snapshots
    se (`src/lib/api.ts`) — admin-editable nahi.
13. Fixed bottom-right **scroll-to-top button** — scroll karne par dikhta hai, click par page top
14. 4-language switcher (har page — TopBar me `English | हिंदી | ગુજરાતી | Hinglish`)
15. **Breadcrumbs** — sab public pages par (`MoneyNaama / <page>`)
16. **Footer** — dark-blue columned layout (brand + join-channels card, 4 link columns,
    Free Tools strip, statutory disclaimer / data-sources / market-risk legal blocks, copyright)

## Features (admin panel — `/admin`)

- Login + role-based access (superadmin / admin / editor)
- Dashboard stats
- Page-wise CRUD: IPOs, Subscriptions, Performance, News, Podcasts, FAQs, Glossary,
  Learn (basics), Timeline, Settings, Subscribers, Users (sirf superadmin)
- **Rich-text editor** (Tiptap v3, AajKaMarket-style toolbar + image upload `/api/upload`)
  har text/content field par
- **Excel bulk import** (6 sections: IPOs, News, Podcasts, FAQs, Glossary, Learn) —
  Download .xlsx → Preview (kuch save nahi) → Import; empty cell = column skip. `SheetImport.tsx`
- **Settings** me 4 language tabs (en/hi/gu/hinglish) + page-top announcement banner, footer
  content (brand/columns/legal), hero, SEO, newsletter, aur har home section ka content editable
- Subscribers delete (admin+ only)

## Folder structure (important hisse)

```
db/schema.sql            — full schema (CREATE DATABASE iposure1 + tables + USE)
scripts/setup.mjs        — schema apply + default admin users
scripts/seed.mjs         — demo data (ipos, news, podcasts, settings, ...)
src/app/[locale]/        — public pages (en/hi/gu/hinglish), incl. /tools, /tools/[slug], /gold-silver-petrol-rates
src/app/admin/           — admin panel pages (locale ke bahar)
src/app/api/             — REST APIs (public + admin + auth + /api/admin/sheet + /api/upload)
src/components/          — UI components (Header, Footer, tables, sections, ScrollTopButton, Breadcrumbs)
src/components/admin/     — RichTextEditor (Tiptap) + SheetImport (Excel) admin components
src/components/tools/    — 14 calculator components + calcUi (AajKaMarket se ported)
src/lib/                 — db.ts, queries.ts, auth.ts, safe.ts, types.ts, fonts.ts, locales.ts,
                           tools.ts (registry), calc.ts (math), api.ts (static tool data shim),
                           admin.ts, admin-client.ts, admin/sheet.ts + admin/sheet-types.ts (Excel),
                           i18n/config.ts + i18n/dictionaries.ts, utils.ts, dates.ts, rich-text.ts
src/messages/            — en.json, hi.json, gu.json, hinglish.json (next-intl copies)
src/app/globals.css      — Tailwind v4 theme tokens + utility classes
DOCS/                    — yeh documentation
```
