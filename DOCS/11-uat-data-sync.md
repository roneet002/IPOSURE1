# 11 — UAT / Hostinger par data sync (phpMyAdmin import)

Yeh doc tab kaam aata he jab **uat.moneynaama.com khul to raha he par data khali** he
(IPO detail page ke blocks, home ka IPO Deep-Dive, glossary, FAQ). Code push hone se
**code** jata he, **data nahi jata** — data hamesha DB me hota he, usliye DB bhi sync
karni padti he.

## 0. Pehle 30 second me confirm karein ki problem data ki he (code ki nahi)

```bash
# sab 200 aayenge — isliye HTTP status se pata nahi chalta
curl -s -o /dev/null -w "%{http_code}\n" https://uat.moneynaama.com/en
# detail = null + deep-dive fields null  =>  UAT DB me data nahi he
curl -s "https://uat.moneynaama.com/api/public/ipos?status=open" | head -c 400; echo
# {"error":"Internal server error"}        =>  UAT DB me column hi nahi he (schema purani)
curl -s https://uat.moneynaama.com/api/public/glossary | head -c 120; echo
```

Local se comparison (same command `http://localhost:3001` par chalayein) — farq dikhega:
local `detail` 16/16 bhara hua, glossary 120 rows; UAT `detail` 0/16, glossary 500.

## 1. Root cause (Round 15 me prove kiya gaya)

UAT par code bilkul latest he (home page par "Objective of the IPO" tab render hota he),
par Hostinger ki DB `u638110600_moneynaama` **28-Dec ke purane dump**
(`backups/hostinger-import.sql`, 43 KB) se import hui thi. Uske baad ke rounds me DB me
jo juda wo wahan kabi chala hi nahi:

| Table | UAT (28-Dec dump) | Aaj ka local `iposure1` | Result UAT par |
| --- | --- | --- | --- |
| `ipos` | 29 columns | 40 columns | 11 columns missing: `detail_json`, `promoter_pre`, `promoter_post`, `fresh_issue_cr`, `ofs_cr`, `revenue_cr`, `profit_cr`, `pe_ratio`, `rating`, `strengths`, `risks` → detail page + Deep-Dive khali |
| `glossary` | 7 columns | 8 columns | `grp` missing → `getGlossary()` SQL error → `/api/public/glossary` **500**, glossary page khali |
| `faqs` | 5 rows | 10 rows | 5 naye FAQ nahi |
| `settings` | purani copy | 32 keys | naye label/override defaults nahi |
| baaki (`events`, `timelines`, `news`, `learn`, `podcasts`, `performances`) | same schema + same data | — | theek |

Do wajah se ye "error" ki tarah nahi dikha:

1. `IPO_SELECT` me `SELECT i.*` he → column na hone par field `undefined` → JSON me `null`,
   rows phir bhi 16 aati hain.
2. Zyadatar routes/pages `safe()` wrapper use karte hain → DB error nigal jata he,
   page 200 par khali render hota he.

## 2. Fix — 1 command + 1 import (ye 2 hi kaam hain)

```bash
cd /d/WORK/IPOSURE1 && npm run uat:sql
# [uat:sql] OK  backups/uat-import-latest.sql  (217 KB)
```

`npm run uat:sql` local `iposure1` DB ka pura content + structure nikaal ke
`backups/uat-import-latest.sql` bana deta he (fixed file name, hamesh overwrite).
Is file me **`CREATE DATABASE`/`USE` nahi** hota, isliye phpMyAdmin me jis DB ko select
karoge usi me import hoga.

### phpMyAdmin click path (Hostinger hPanel)

1. hPanel login → **Databases** (kuch panels me **Websites → Manage → Databases**;
   VPS me **VPS → Manage → Databases / phpMyAdmin**). Naam panel ke version ke hisaab se
   thoda alag he, icon phpMyAdmin wala hi dhundho.
2. MySQL DB list me `u638110600_moneynaama` wali row par **phpMyAdmin / Admin tool** click.
3. phpMyAdmin ke **left panel me `u638110600_moneynaama` par ek baar CLICK karo**
   (ye sabse zyada chhoot-jane wala step he — DB select na ho to "No database selected" error).
4. Upar tab bar → **Import**.
5. "File to import:" → **Choose File** → `D:\WORK\IPOSURE1\backups\uat-import-latest.sql` select karo.
6. "Format" = **SQL** (default), "Character set" = **utf-8 / utf8mb4** (default) — kuch mat badlo.
7. Neeche **Import** (kuch versions me **Go**) button dabao.
8. Green message: "Query has been executed / XX queries were executed" = ho gaya.
   (Lal error aaye to sabse pehle step 3 check karo — DB selected he ya nahi.)
9. Browser me `https://uat.moneynaama.com/en` par **Ctrl+F5** (hard refresh).
   App ka in-process cache 30–60 second ka he (`src/lib/cache.ts` TTL) — ek minute baad
   apne aap fresh data dikhega.
10. **Redeploy karne ki zaroorat nahi** — code same he, sirf data badla he.
    (Redeploy se kuch nahi hoga, aur 5 min waste hoga.)

### Import me kya re-create hota he, kya chhu-ta bhi nahi

File me `DROP TABLE IF EXISTS` + `CREATE TABLE` + saari INSERTs hain in 10 tables ki:
`events, faqs, glossary, ipos, learn, news, performances, podcasts, settings, timelines`.

Ye 3 tables file me **jaan-boojh ke daale hi nahi** gaye (scripts/uat-export.mjs me
`--ignore-table`), taaki UAT ka user data safe rahe:

- `users` → UAT ka admin login/password jaisa he waisa rahega (import se reset nahi hoga)
- `subscribers` → UAT par jo real newsletter emails aaye hain wo nahi mitenge
- `subscriptions` → UAT ke real submission rows nahi mitenge

**Ek dhyan dene wali baat:** `settings` bhi local se overwrite hota he. Matlab agar aapne
UAT ke admin → Settings me koi label khud badla tha, to wo local ke value se replace ho
jayega (local hi source of truth he). UAT-only overrides bachane ke liye
`scripts/uat-export.mjs` ki `skip` array me `"settings"` add karke `npm run uat:sql` dobara chalayein.

## 3. Import ke baad verify (aap khud, 2 minute)

```bash
curl -s https://uat.moneynaama.com/api/public/glossary | head -c 120; echo   # ab 200 + JSON array
curl -s "https://uat.moneynaama.com/api/public/ipos?status=open" | head -c 400; echo  # "detail":{...}
```

Browser me:

1. Home → **IPO Deep-Dive** → 9 tabs; pehla tab **Objective of the IPO** me bullets +
   Issue size / Fresh / OFS numbers aa rahe hein.
2. `https://uat.moneynaama.com/en/ipo/brightpay-fintech` → top me "Objective of the IPO"
   block (4 bullets + 3 facts), phir About/Subscription/Financials chart/Peers/Promoters.
3. `https://uat.moneynaama.com/en/glossary` → 120 terms, 12 group headings.
4. Home FAQ accordion me 10 FAQ.
5. Admin me login pehle jaisa password se chalega (users table import nahi hui).

## 4. Kaise verify kiya gaya tha (local simulation, Round 15)

Hostinger DB ko chhue bina, local 3307 par ek akeli scratch DB (`mn_uatfix2`) bana ke
bilkul wahi sequence chalaya jo UAT par chalega, aur app ka **apna query layer**
(`src/lib/queries.ts`, tsx se) uspar chalaya:

| Step | `ipos` | `glossary` | `faqs` |
| --- | --- | --- | --- |
| scratch me `backups/hostinger-import.sql` (28-Dec = aaj ki UAT) | OK 16, `detail` **0/16**, deep-dive cols 0 | **ERROR Unknown column 'grp' in 'SELECT'** | 5 |
| uske upar `backups/uat-import-latest.sql` (fix) | OK 16, `detail` **16/16**, 25 detail blocks, `objectives`=4 | OK **120** rows, 120/120 `grp`, 12 groups | 10 |

Matlab: aapki current UAT ki exactly wahi state reproduce hui, aur ek import se theek hui.
Scratch DB import ke baad `DROP DATABASE` se hata di gayi — local `iposure1` aur `iposure`
DB ko chua hi nahi, aur port 3306/3307 ki service/MongoDB ko bhi nahi.

## 5. Aage se rule (har content round ke baad)

Code push ≠ data push. Jab bhi koi round schema (naya column) ya content (naya FAQ/glossary/
IPO detail) badle:

1. Local me migration/seed chalayein (already chal chuki hain: `scripts/ipo-deepdive-migration.sql`,
   `scripts/ipo-detail-migration.sql`, `scripts/glossary-migration.sql`, `scripts/faq-migration.sql`
   — ye sab `npm run uat:sql` ke full dump me already covered hain, alag se chalane ki zaroorat nahi).
2. `npm run uat:sql` → file regenerate.
3. phpMyAdmin me import (section 2 ka click path).
4. Section 3 ki curl + browser check.

### Optional: phpMyAdmin ke bagair (terminal se)

Sirf tab jab Hostinger panel me **remote access** on ho (apna IP allowlist ho):

```bash
cd /d/WORK/IPOSURE1 && set -a && . ./.env && set +a
"C:/mariadb/mariadb-11.4.7-winx64/bin/mysql.exe" -h <HOSTINGER_MYSQL_HOST> -P 3306 \
  -u <HOSTINGER_DB_USER> -p <HOSTINGER_DB_NAME> < backups/uat-import-latest.sql
```

Host/user aap Hostinger panel se lenge — password kabhi chat me mat bhejein, `-p` khali chhodein
(prompt maangega). Local `DB_PASSWORD` Hostinger ka kaam nahi aayega (dono alag DB hain).
