# MoneyNaama (IPOSURE1) — Production-Ready Guide & Complete Webapp Document

Single reference document for the whole application: what it is, how it is built,
how it runs in production, and the status of every production-hardening item
(perf / UX / security / scale / reliability). Free-tier only: **no paid service
is required by anything in this document.**

- App: MoneyNaama — Mainboard IPO tracker (list, subscription, allotment, calendar, listing performance, news, podcasts, tools, glossary, FAQ).
- Repo: `github.com/roneet002/IPOSURE1` · Dev port `3001` · DB `iposure1` (portable MariaDB 11.4.7 on port `3307`).
- Companion docs: `01-overview.md … 08-ui-design.md` (this file is the production + full-app master doc).

---

## 1. Architecture at a glance

```
Browser
  │  (gzip from `next start`, Brotli from free CDN in front)
  ▼
Next.js 16.5 (App Router, Turbopack dev)  — single Node process
  ├─ src/proxy.ts            edge proxy: locale routing, admin page guard,
  │                          API rate limiting, X-Request-Id propagation
  ├─ src/app/[locale]/…      SSR/SSG pages (EN / HI / GU / Hinglish)
  ├─ src/app/admin/…         admin panel (role-gated pages)
  ├─ src/app/api/…           REST API (public + admin), all wrapped in withApi()
  └─ src/lib/…               db, queries, cache, auth, password, logger,
                             metrics, rate-limit, idempotency, tools, i18n
  ▼
MariaDB 11.4.7 (mysql2 pool, named placeholders, circuit breaker, timeouts)
```

### Tech stack (verified from `package.json`)

| Layer | Choice |
|---|---|
| Framework | Next.js 16.5.0 (App Router, `proxy.ts`, dev = Turbopack) |
| UI | React 19.3.1, TypeScript 5, Tailwind CSS 4.3.3, Poppins (`next/font`) |
| i18n | next-intl 4.16.3 — `en`, `hi`, `gu`, `hing` |
| DB | MariaDB (portable 11.4.7, port 3307) via `mysql2` pool — raw SQL, no ORM |
| Auth | JWT (`jose`, HS256, httpOnly cookie) + **Argon2id** passwords (`hash-wasm`, WASM) with bcrypt upgrade-on-login |
| Admin editor | Tiptap 3.35 (rich text + tables + images) |
| Excel | `read-excel-file` / `write-excel-file` (bulk import/export) |
| Sanitizing | `sanitize-html` on all stored rich text |
| Tests | `node:test` + `tsx` (unit), `scripts/smoke.mjs` (integration) |

### Pages (public)

`/` home (hero + search + sections 1–10), `/open-ipos` (paginated), `/upcoming-ipos`,
`/recently-listed`, `/performance`, `/allotment`, `/calendar`, `/news` (+`/[slug]`),
`/podcast`, `/tools` (+ 11 calculators), `/basics`, `/glossary`, `/faq`,
`/ipo/[slug]` detail, `/about`, `/contact`, `/privacy`, `/terms`.
Admin: `/admin` dashboard + per-section CRUD + users + settings + Excel import.

### Database (schema in `scripts/setup.mjs`)

Tables: `ipos`, `subscriptions`, `performances`, `timeline_steps`, `news`,
`podcasts`, `faqs`, `glossary`, `learn_articles`, `settings`, `users`,
`subscribers`. All writes go through `execute()` which bumps the cache
content-version (instant invalidation of every cached read).

### API surface

- Public: `/api/public/{ipos,ipos/[slug],home,calendar,news,news/[slug],performance,podcasts,faqs,glossary,learn,learn/[slug],settings,subscribe,timeline}`
- Admin (RBAC-guarded): `/api/admin/{ipos,news,podcasts,faqs,glossary,learn,settings,users,subscribers,subscriptions,performance,timeline,sheet,stats,metrics}`
- Auth: `/api/auth/{login,logout,me}` · Upload: `/api/upload`
- Pagination: `GET /api/public/ipos?page=2&pageSize=20` → `{items,page,pageSize,total,pages}`; without `page` the old plain-array shape is returned (back-compat).

---

## 2. Production hardening — the 32-item checklist

Legend: ✅ done · 🔁 done with a free equivalent (reason + swap path noted) · ⛔ skipped (needs paid/infra, reason + what to do later)

### ⚡ FAST

| # | Item | Status | Implementation |
|---|---|---|---|
| 1 | Redis caching | 🔁 | `src/lib/cache.ts` — in-process TTL cache with content-version invalidation, used by `getSettings/getOpenIpos/getUpcomingIpos/getPerformances`. Redis needs a separate server process (not available on free tiers); the module is the single swap point (replace the Map with ioredis, keep exports). |
| 2 | Debounce search | ✅ | `src/hooks/useDebouncedValue.ts` (200 ms) applied to the home search that filters three tables (`HomeClient.tsx`). |
| 3 | Lazy-load images | ✅ | `loading="lazy" decoding="async"` on IPO logos (`IpoLogo.tsx`) and podcast thumbnails (`PodcastSection.tsx`); header logo stays eager with `fetchPriority="high"`. |
| 4 | Photos → WebP | ✅ | Already true: the only raster asset is `public/logo.webp` (q92, ~5× smaller than PNG). YouTube thumbs are remote; OG/Twitter cards stay PNG (crawler compatibility). |
| 5 | Paginate API results | ✅ | `/api/public/ipos?page&pageSize` envelope + server-rendered pager on `/open-ipos` (`Pager.tsx`, 10/page, crawlable `?page=` links). |
| 6 | Fix N+1 queries | ✅ | Audited `src/lib/queries.ts`: every section is a single JOINed query (`IPO_SELECT` LEFT JOINs subscriptions+performances); no per-row queries exist. |
| 7 | Brotli compression | 🔁 | `compress: true` in `next.config.ts` (gzip for self-hosted `next start`). Brotli itself is applied automatically by free CDNs (Vercel/Cloudflare) in front of the app — running a brotli module inside Node would cost CPU for no gain. |

### ✨ LOOKS GOOD

| # | Item | Status | Implementation |
|---|---|---|---|
| 8 | Skeleton loaders | ✅ | `Skeleton.tsx` (shimmer CSS in `globals.css`): table + card placeholders; used by AllotmentChecker while the timeline fetch is in flight; IPO calendar keeps its dimmed-grid loading state. |
| 9 | Optimistic UI | ⛔ | The public site is read-only and admin forms are full POSTs with loading/error states. Optimistic writes on a financial-information site risk showing false data if the write fails; not worth the correctness risk. |
| 10 | Prevent layout shifts | ✅ | Explicit `width/height` on logo (731×648) and IPO logos; podcast thumbs inside fixed `aspect-video` boxes; page-transition animation touches only opacity/transform; fonts via `next/font` (no FOUT shift). |
| 11 | Responsive layouts | ✅ | Tailwind breakpoints throughout; verified at 1280 px and 500 px (header, tables wrap, hero grid stacks). |
| 12 | Empty states | ✅ | IPO tables (`IpoTable.tsx`), allotment timeline ("No timeline steps recorded…"), calendar day view, search-filtered tables all render explicit empty copy instead of blank space. |
| 13 | Smooth page transitions | ✅ | `PageFade.tsx` re-keys content per route with a 0.28 s fade+rise (`prefers-reduced-motion` respected). |

### 🔒 SECURE

| # | Item | Status | Implementation |
|---|---|---|---|
| 14 | Argon2id passwords | ✅ | `src/lib/password.ts` via `hash-wasm` (pure WASM, OWASP params 19 MiB/2 iter). Legacy bcrypt hashes verify and are **upgraded transparently at next login**; new/changed passwords (`/api/admin/users*`) hash with Argon2id. |
| 15 | API keys on server | ✅ | All secrets in `.env` (gitignored); only `NEXT_PUBLIC_SITE_URL` is public; no secret is read in client components (audited). |
| 16 | RBAC | ✅ | Roles editor < admin < superadmin enforced by `requireAuth({minRole})` on **every** `/api/admin/*` route; editors cannot DELETE; `/admin/*` pages redirect to login without a session cookie (`proxy.ts`). |
| 17 | SQL injection | ✅ | 100 % named placeholders via mysql2 (`namedPlaceholders: true`); audit found no string-interpolated values (only whitelisted column/limit constants). |
| 18 | Rate limiting | ✅ | Token bucket in `proxy.ts`: login 8/min/IP, subscribe 5/min/IP, all API 240/min/IP, with `Retry-After` + 429. Verified by smoke test. Per-process (fine single-node; see §3 scaling). |
| 19 | Secure cookies | ✅ | Session cookie: `httpOnly`, `sameSite=lax`, `secure` in production, `path=/`, 7-day max-age (`authCookieOptions()`). |

### 📈 SCALABLE

| # | Item | Status | Implementation |
|---|---|---|---|
| 20 | Horizontal scaling | ⛔ | Infra decision, not code: deploy N stateless nodes behind a CDN/LB when traffic demands. Code is ready (see §3); in-memory cache/rate-limit are per-node by design with documented swap points. |
| 21 | Job queue | ⛔ | No background work exists: Excel parsing is client-side, uploads are small synchronous writes, emails are not sent. A queue would add a paid/managed dependency for zero current workload. |
| 22 | Stateless servers | ✅ | Sessions are signed JWTs in cookies (no server session store); no writes to local disk at request time (uploads go to `public/uploads` — move to object storage when scaling, one helper). |
| 23 | Load balancing | ⛔ | Same as #20 — provided by the host/CDN (Vercel/Cloudflare free tiers balance automatically). |
| 24 | Circuit breakers | ✅ | `src/lib/db.ts`: 5 consecutive DB failures open the breaker for 10 s (fail-fast `CircuitOpenError` instead of connection pile-up); state exposed at `/api/admin/metrics`. |
| 25 | Idempotency keys | ✅ | `idempotent()` in `api-helpers.ts` applied to admin create routes (ipos, news, podcasts, faqs, glossary, learn, users): a retried `Idempotency-Key` header replays the stored first response (`Idempotency-Replayed: 1`). |

### 🛟 RELIABLE

| # | Item | Status | Implementation |
|---|---|---|---|
| 26 | Automated backups | ✅ | `npm run backup` → `scripts/backup.mjs` (mysqldump `--single-transaction`, keeps last 7 in `backups/`, gitignored). Schedule daily via Windows Task Scheduler — steps in §4. |
| 27 | Structured logging | ✅ | `src/lib/logger.ts`: one JSON object per line (`ts, level, msg, fields`), `LOG_LEVEL` filter, secret-key redaction helper; DB errors, rate-limit hits, login failures, idempotency replays all logged. |
| 28 | OpenTelemetry tracing | 🔁 | Free equivalent: `X-Request-Id` generated in `proxy.ts`, propagated into handlers, echoed on responses and into error logs. A full OTel SDK needs a collector/backend to export to; swap path documented in §4. |
| 29 | API timeouts | ✅ | DB pool `connectTimeout: 5 s`, `queueLimit: 50`; admin client fetches abort after 20 s (`AbortSignal.timeout`); circuit breaker bounds worst-case latency. |
| 30 | Integration tests | ✅ | `npm test` — 6 unit tests (cache TTL+invalidation, rate limit, argon2id+bcrypt upgrade, idempotency, p95 math). `npm run smoke` — 15 integration checks against a running app (pages 200, pagination envelope, 401 on admin metrics, request-id header, 404, login 429). |
| 31 | Automated rollbacks | ⛔ | Needs CI/CD (paid or self-hosted runner). Runbook for manual instant rollback in §4 (git-based, < 2 min). |
| 32 | Monitor p95 latency | ✅ | `/api/admin/metrics` (admin-only): request + DB p50/p95/p99 from a 1 000-sample ring buffer, per-route top-10, error rates, breaker/cache/rate-limit counters, process health. Free, in-process, no APM. |

**Score: 27 ✅/🔁 implemented, 5 ⛔ skipped (items 9, 20, 21, 23, 31) — every skip is either an infra/paid decision or a deliberate correctness choice, each with a documented path.**

---

## 3. Scaling path (when traffic grows)

1. Put the app behind Vercel/Cloudflare free tier → Brotli, CDN, LB (#7, #23) for free.
2. Replace `lib/cache.ts` Map with Redis (Upstash free tier) — exports stay identical (#1).
3. Replace `lib/rate-limit.ts` bucket with the same Redis (INCR+EXPIRE) so limits are global (#18).
4. Move `public/uploads` to object storage; keep `withApi`/metrics as-is (#22).
5. Add a CI job: `npm test && npm run smoke && npm run build`, deploy tag = rollback point (#31).

## 4. Operations runbook

**Daily backup (Windows Task Scheduler):**
`Action → Start a program` → program `C:\Program Files\nodejs\node.exe`, arguments
`D:\WORK\IPOSURE1\scripts\backup.mjs`, working dir `D:\WORK\IPOSURE1`, trigger daily.
(Or run `npm run backup` manually; dumps land in `backups/`, last 7 kept.)

**Restore:** `mysql --host=127.0.0.1 --port=3307 -u root -p < backups\<file>.sql`

**Health/metrics:** log in as admin → `GET /api/admin/metrics` (p95, breaker, cache hit-rate).

**Rollback runbook:** `git log --oneline` → `git revert <bad-sha>` (or `git checkout <good-sha> -- .` for a fast pin) → `npm run build` → restart `npm start`. Deploys are git-tagged, so rollback = checkout + rebuild.

**OTel swap-in:** install `@opentelemetry/sdk-node` + `@vercel/otel`, export `registerOTel()` from `instrumentation.ts`; request ids already correlate logs so traces slot in without touching handlers.

**Env vars (`.env`, never committed):** `DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET, NEXT_PUBLIC_SITE_URL, LOG_LEVEL`. Change all placeholder values on any real server.

## 5. Verification performed (this round)

- `npx tsc --noEmit` — clean.
- `npm run lint` — only the 3 pre-existing `react-hooks/set-state-in-effect` errors in `IpoCalendar.tsx` / `IpoTable.tsx` (intentionally untouched).
- `npm run build` — production build SUCCESS (all routes + proxy compiled).
- `npm test` — 6/6 pass. `npm run smoke` — 15/15 pass (incl. 429 rate-limit and pagination envelope).
- `npm run backup` — real 42 KB dump written and pruned correctly.
- Screenshots at 1280 px: home + `/open-ipos` render intact (pager auto-hides while ≤ 1 page).

## 6. Known limitations (honest list)

- In-memory cache/rate-limit/idempotency are per-process: exact on one node, per-node on many (swap points above).
- `backups/` lives on the same disk as the app — copy dumps off-machine (Drive/USB) for true disaster recovery.
- Lint's 3 pre-existing errors remain by decision (working state-setter pattern in two client components); they do not affect the build.
- Optimistic UI, job queue, OTel exporter, CI rollbacks and multi-node scaling are deliberately deferred (see matrix reasons).
