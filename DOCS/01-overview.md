# 01 — Overview (project IPOSURE1)

## Kya hai yeh project

MoneyNaama ek full-stack Indian IPO information platform hai: Mainboard IPO list, open IPOs,
upcoming IPOs, subscription status, allotment checker, IPO calendar, listed IPO performance,
news, podcast (YouTube + Instagram embeds) aur IPO basics/FAQ — sab ek jagah, EN + HI
dono languages me, aur page-wise admin panel ke saath.

Brand rule: jahan bhi brand likha hai wahan **MoneyNaama** hi likha jata hai.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack dev) |
| UI | React 19 + TypeScript + Tailwind CSS v4 (`@theme` tokens in `src/app/globals.css`) |
| i18n | next-intl v4 (locales: `en`, `hi`) |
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

1. Home page par numbered sections (IPOSURE1 me 1–10, IPOSURE me design ke hisaab se blocks)
2. IPO search (home hero) jo open/upcoming/mainboard list filter karti hai
3. Open IPO / Upcoming IPO / Recently Listed pages + har IPO ka detail page (`/ipo/[slug]`)
4. Subscription status (QIB/NII/RII bars)
5. Allotment checker — PAN/Application No se timeline check (`/allotment`, POST `/api/public/allotment`)
6. IPO calendar month view (`/calendar`, GET `/api/public/calendar?year&month`)
7. Listed IPO performance table (`/performance`)
8. News listing + detail (`/news`, `/news/[slug]`)
9. Podcast section + page (`/podcast`) — YouTube videos aur Instagram reels embedded tabs me
10. IPO Basics + FAQ + Glossary (`/basics`, `/faq`, `/glossary`)
11. About / Contact / Privacy / Terms pages, newsletter subscribe (`/api/public/subscribe`)
12. Fixed bottom-right **scroll-to-top button** — scroll karne par dikhta hai, click par page top
13. EN/HI language switcher (har page)

## Features (admin panel — `/admin`)

- Login + role-based access (superadmin / admin / editor)
- Dashboard stats
- Page-wise CRUD: IPOs, Subscriptions, Performance, News, Podcasts, FAQs, Glossary,
  Learn (basics), Timeline, Settings, Subscribers, Users (sirf superadmin)

## Folder structure (important hisse)

```
db/schema.sql            — full schema (CREATE DATABASE iposure1 + tables + USE)
scripts/setup.mjs        — schema apply + default admin users
scripts/seed.mjs         — demo data (ipos, news, podcasts, settings, ...)
src/app/[locale]/        — public pages (EN/HI)
src/app/admin/           — admin panel pages (locale ke bahar)
src/app/api/             — REST APIs (public + admin + auth)
src/components/          — UI components (Header, Footer, tables, sections, ScrollTopButton)
src/lib/                 — db.ts, queries.ts, auth.ts, safe.ts, types.ts, fonts.ts
src/messages/            — en.json, hi.json (next-intl copies)
src/app/globals.css      — Tailwind v4 theme tokens + utility classes
DOCS/                    — yeh documentation
```
