# 10 — Local chalane ki poori command list (project IPOSURE1)

Yeh doc "local chalao" ka single source of truth hai: machine restart ke baad kya chalana
hai, kaunsi command kis order me, kaunsa port/DB kis cheez ke liye hai, aur verify kaise
karna hai. (Setup ka *why* `02-setup.md` me hai; yahan sirf *commands*.)

Saari commands Git Bash me `D:/WORK/IPOSURE1` se chalani hain. Har command se pehle:

```bash
cd /d/WORK/IPOSURE1
```

---

## 0. Map (yaad rakhne wali cheezein)

| Cheez | Value | Note |
| --- | --- | --- |
| FINAL project | `D:\WORK\IPOSURE1` | brand **MoneyNaama** |
| App port (final) | `3001` | `npm run dev` |
| Reference project | `D:\WORK\IPOSURE` port `3000` | sirf dekhne ke liye, kabhi mat kill karo jab user use dekh raha ho |
| Database | `iposure1` | portable MariaDB 11.4.7, port **3307** |
| Reference DB | `iposure` | project IPOSURE (3000) ka apna |
| MariaDB binaries | `C:\mariadb\mariadb-11.4.7-winx64\bin` | `mysqld.exe`, `mysql.exe`, `mysqldump.exe` |
| MariaDB data dir | `C:\mariadb\data` | config `C:\mariadb\data\my.ini` |
| Admin panel | `http://localhost:3001/admin` | demo logins `05-admin-roles.md` |
| Env file | `D:\WORK\IPOSURE1\.env` | **values kabhi print/copy mat karo** |

**Do sakht warnings:**
1. Port **3306** wali MariaDB Windows service ko start/stop/kill **mat** karo — uska password
   pata nahi aur yeh project us par depend nahi karta.
2. **MongoDB** Windows service ko kuch mat karo — is project se uska koi lena-dena nahi.

---

## 1. Ek baar chalne wale commands (sirf naya clone / naya machine)

```bash
cd /d/WORK/IPOSURE1
npm install

# .env nahi hai to isi project ke purane .env se copy karo (ya .env.example se banao).
# Keys (sirf naam): DB_HOST DB_PORT DB_USER DB_PASSWORD DB_NAME JWT_SECRET NEXT_PUBLIC_SITE_URL
# IPOSURE1 ke liye: DB_PORT=3307, DB_NAME=iposure1, NEXT_PUBLIC_SITE_URL=http://localhost:3001

# DB banao + schema apply + default users
node scripts/setup.mjs

# demo content (ipos, deep-dive + detail_json, news, podcasts, faqs, learn, events,
# glossary, timelines, settings)
node scripts/seed.mjs
```

`node scripts/setup.mjs` `db/schema.sql` chalata hai (`CREATE DATABASE IF NOT EXISTS iposure1`
+ `USE iposure1` + saari tables). Seed me "Table 'iposure1'.xxx doesn't exist" aaye to
schema apply nahi hua — pehle `setup.mjs`.

---

## 2. Roz ka start order (3 step — yahi "local chalao" hai)

### Step 1 — portable MariaDB (port 3307)

```bash
"C:/mariadb/mariadb-11.4.7-winx64/bin/mysqld.exe" \
  --defaults-file=C:/mariadb/data/my.ini \
  --port=3307 \
  --datadir=C:/mariadb/data \
  --log-error=C:/mariadb/mysqld-3307.log
```

Yeh command us terminal me atak kar chalta rehta hai (foreground) — isliye **alag terminal
me** chalao, ya background me:

```bash
"C:/mariadb/mariadb-11.4.7-winx64/bin/mysqld.exe" --defaults-file=C:/mariadb/data/my.ini \
  --port=3307 --datadir=C:/mariadb/data --log-error=C:/mariadb/mysqld-3307.log &
```

Verify (3307 LISTENING aana chahiye):

```bash
netstat -ano | grep ":3307" | grep LISTENING
tail -5 C:/mariadb/mysqld-3307.log     # "ready for connections" + "port: 3307"
```

> `.bat` file nahi bani hai — yehi exact command hai. DB band karna ho to Step 5 dekho.

### Step 2 — app (IPOSURE1, port 3001)

```bash
cd /d/WORK/IPOSURE1 && npm run dev
```

Pehli baar compile slow hota hai; warm-up + health check:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3001/en
```

`200` = site DB se jud gayi. `500`/empty page ya detail page `404` = 99% **DB (3307) band hai**.

### Step 3 — (optional) reference project IPOSURE, port 3000

Sirf tab jab purana design se tulna karna ho:

```bash
cd /d/WORK/IPOSURE && npm run dev      # http://localhost:3000 (DB: iposure)
```

---

## 3. Chalane ke baad turant verify (daily 5 second)

```bash
cd /d/WORK/IPOSURE1

# 1) kaun-kaun se port sun rahe hain
netstat -ano | grep -E ":(3000|3001|3306|3307)" | grep LISTENING

# 2) main pages 200 return kar rahe hain? (ye poora list abhi verified 200 hai)
for p in /en /en/open-ipos /en/upcoming-ipos /en/recently-listed /en/performance /en/allotment \
         /en/calendar /en/tools /en/podcast /en/glossary /en/news /en/faq /en/about \
         /en/ipo-directory /en/ipo/cloudnest-digital /sitemap.xml /robots.txt; do
  printf "%-22s %s\n" "$p" "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3001$p)"
done

# 3) API + admin
curl -s http://localhost:3001/api/public/settings | head -c 200; echo
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3001/admin/login

# 4) poori integration smoke test (app chalni chahiye) — "SMOKE: all checks passed"
npm run smoke
```

`/en/ipo` bina slug ke jaan-boojh kar 404 hai (detail route `/en/ipo/<slug>` hai).

`npm run smoke` ka full run abhi verified: **15/15 PASS** (pages, API envelope, 401 guard,
X-Request-Id, 404 handling, login rate-limit 429).

---

## 4. Quality gate commands (commit/push se pehle — yahi order)

```bash
cd /d/WORK/IPOSURE1

npx tsc --noEmit      # types — koi output = clean
npm run lint          # baseline: 3 errors + 17 warnings (3 errors purane hain, neye nahi)
npm run test          # unit tests — 7/7 pass
npm run smoke         # app chal rahi ho tabhi (localhost:3001)
```

- `npm run lint` chalao, **`next lint` nahi** (Next 16 me woh command nahi hai).
- Lint ke 3 errors baseline `react-hooks/set-state-in-effect` ke hain; error count 3 se zyada
  ho jaye to naya error aaya hai.
- `tmp-ui/` (scratch scripts/screenshots) commit se pehle hatao — warna lint me
  `no-require-imports` ke extra errors aa jaate hain.

---

## 5. Production build + local prod server (Hostinger se pehle)

```bash
cd /d/WORK/IPOSURE1

# SABSE PEHLE dev server band karo — dev aur build .next share karte hain,
# sath me chalane se dev 500 dene lagta hai.

npm run build         # = next build --webpack  (Turbopack build Hostinger ke old glibc par fail hota hai)
npm run start         # prod server 3001 par
# ya dusre port par, dev ke sath:
PORT=3005 npm run start
```

Build ke baad prod server ka console dekhna ho to: `npm run smoke` (BASE badalne ke liye
`SMOKE_BASE=http://localhost:3005 npm run smoke`).

Hostinger par redeploy bhi isi `npm run build --webpack` command se hota hai —
`uat.moneynaama.com` ke liye details `09-production-ready.md`.

---

## 6. Band karne ke commands

Dev/prod app: us terminal me `Ctrl+C`. Agar terminal band ho gaya ho to port se PID dhoondo:

```bash
netstat -ano | grep ":3001" | grep LISTENING        # aakhri column = PID
taskkill //PID <pid> //F
```

MariaDB 3307 (3306 wali service se galati mat karna — PID hamesha `netstat` se 3307 ki line
wala lo):

```bash
netstat -ano | grep ":3307" | grep LISTENING
taskkill //PID <pid> //F
```

Sab ek saath (savdhaan: pehle PID confirm karo):

```bash
for p in 3001 3000 3307; do
  pid=$(netstat -ano | grep ":$p " | grep LISTENING | head -1 | awk '{print $NF}')
  [ -n "$pid" ] && echo "port $p -> pid $pid"
done
```

---

## 7. Backup / DB utilities

```bash
cd /d/WORK/IPOSURE1

npm run backup        # backups/iposure1-<timestamp>.sql (mysqldump --single-transaction, last 7 rakhe jaate hain)
BACKUP_KEEP=15 npm run backup

# SQL prompt (password prompt se maango, chat/terminal history me mat likho)
"C:/mariadb/mariadb-11.4.7-winx64/bin/mysql.exe" -h 127.0.0.1 -P 3307 -u root -p iposure1 \
  -e "select count(*) from ipos;"

# koi migration SQL file apply karni ho
"C:/mariadb/mariadb-11.4.7-winx64/bin/mysql.exe" -h 127.0.0.1 -P 3307 -u root -p iposure1 \
  < scripts/ipo-detail-migration.sql
```

`scripts/` me jo helpers hain: `setup.mjs` (DB+schema+users), `seed.mjs` (demo content),
`ipo-detail-data.mjs` / `deepdive-data.mjs` / `glossary-terms.mjs` (content data),
`gen-*-sql.mjs` (migration .sql banane ke liye), `smoke.mjs`, `backup.mjs`,
`uat-export.mjs` (`npm run uat:sql` — Hostinger/UAT import file).
`backups/` gitignored hai.

---

## 8. Push / redeploy (finish pattern)

```bash
cd /d/WORK/IPOSURE1
git status --short && git log --oneline -3

git add -A && git commit -m "…"
git push origin master                                   # roneet002/IPOSURE1

# brand remote (moneynaamaipo account) — credential helper sirf active account deta hai
gh auth switch --user moneynaamaipo
git push moneynaama master
gh auth switch --user roneet002                          # wapas normal account par
```

`gh auth login` sirf **device flow** se (`gh auth login` → browser code). Push ke baad
Hostinger par **Redeploy** usi ke console se hota hai — uska build bhi webpack wala hi hai.

### 8b. Data bhi sync karo (push se sirf code jata hai, data nahi)

```bash
npm run uat:sql     # backups/uat-import-latest.sql (local iposure1 ka pura content + structure)
```

Phir woh file Hostinger ke phpMyAdmin me import karo — poora click path + verify steps
[11-uat-data-sync.md](./11-uat-data-sync.md) me hain. Sirf UI/code round ho to Redeploy
kaafi hai; naya column ya naya content (FAQ/glossary/IPO detail) juda ho to yeh import bhi
zaroori hai, warna UAT par section khali dikhega.

---

## 9. Troubleshooting (jahan sabse zyada atakta hai)

| Symptom | Root cause | Fix |
| --- | --- | --- |
| Home fallback values dikhati hai, detail page `404` | MariaDB 3307 band (errors `safe()` me chhu jaate hain) | Step 1 ka mysqld command chalao, phir page refresh |
| `ECONNREFUSED 127.0.0.1:3307` | DB nahi chal rahi | Step 1 |
| Detail page par HTTP 500 + "Attempted to call X from the server but X is on the client" | function `use client` file se export hui | us function ko `src/lib/*.ts` (pure module) me shift karo |
| "Functions cannot be passed directly to Client Components" | `t()` ko prop ki tarah client component ko bheja | server side se resolved data (array/string) bhejo, function nahi |
| Dev server 500 dene lage bina code change ke | `npm run dev` chalte hue `npm run build` chal gaya | dev band karo → build → dev |
| Prod build fail: glibc / Turbopack error | `next build` default Turbopack | `npm run build` = `next build --webpack`, yahi chalana hai |
| `npm run lint` "Unknown flag --lint" jaisa error | `next lint` use kiya | `npm run lint` |
| Lint me achanak 8 errors | `tmp-ui/` me scratch `.cjs` reh gaye | scratch file hatao (baseline = 3) |
| Settings copy 1 min tak site par nahi badli | in-process TTL cache (settings 60 s, lists 30 s) | 60 s ruko ya dev recompile; admin API se likhne par instant |
| Hindi/Gujarati page 404 | locale prefix nahi | `/en`, `/hi`, `/gu`, `/hinglish` prefix zaroori |
| Date galti se galat lag rahi | IST = Windows clock | `TZ='Asia/Kolkata' date` dhokha de sakta hai; local clock hi asli IST hai |
| Push par `/dev/tty` password maang raha | galat gh account active | `gh auth switch --user moneynaamaipo` |
| UAT site khulti hai, sab 200, par detail page/Deep-Dive/glossary khali | UAT DB purani (28-Dec dump) — naye columns/content wahan kabi chale hi nahi | `npm run uat:sql` + phpMyAdmin import → [11-uat-data-sync.md](./11-uat-data-sync.md) |
| `/api/public/glossary` par `{"error":"Internal server error"}` | DB me `glossary.grp` column nahi (schema purani) | upar wala hi import |

---

## 10. Quick copy-paste (poora dynamic ek block me)

```bash
# terminal A — DB
"C:/mariadb/mariadb-11.4.7-winx64/bin/mysqld.exe" --defaults-file=C:/mariadb/data/my.ini --port=3307 --datadir=C:/mariadb/data --log-error=C:/mariadb/mysqld-3307.log

# terminal B — app
cd /d/WORK/IPOSURE1 && npm run dev

# terminal C — check
cd /d/WORK/IPOSURE1 && curl -s -o /dev/null -w "home %{http_code}\n" http://localhost:3001/en && npm run smoke
```
