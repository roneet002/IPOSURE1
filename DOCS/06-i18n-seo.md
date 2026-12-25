# 06 — i18n & SEO (project IPOSURE1)

## i18n (next-intl v4)

- Locales: `en`, `hi` — config `src/i18n/routing.ts`, middleware `src/i18n/request.ts`,
  link/router helpers `src/i18n/navigation.ts`
- Copies: `src/messages/en.json`, `src/messages/hi.json` (namespaces: `nav`, `home`, `one`,
  `badges`, `footer`, section keys...)
- Har public URL locale-prefixed: `/en/...`, `/hi/...`; root `/` default locale par redirect
- Language switcher: IPOSURE me header ke right pills; IPOSURE1 me maroon TopBar me
  `English | हिंदी` buttons (`router.replace(pathname, { locale })`)
- DB-driven copy (hero title/subtitle, disclaimer, SEO title...) `settings` table me
  `.en` / `.hi` suffix keys se aati hai — `pickLocale(settings, key, locale)` resolve karta hai
- Messages me naya key add karo to **dono** json files me add karna zaroori hai

## SEO

- `src/app/[locale]/layout.tsx` → `generateMetadata`: title template `%s | MoneyNaama`,
  description, `metadataBase`, canonical `/{locale}`, `alternates.languages`, OpenGraph,
  Twitter card, robots index/follow
- Page-level metadata har page par (IPO detail pages par DB ke `seo_title`/`seo_description`)
- `src/app/sitemap.ts` → sab public URLs (dono locales) dynamic sitemap
- `src/app/robots.ts` → robots.txt (sitemap URL samet)
- `src/components/JsonLd.tsx` → WebSite/Organization JSON-LD; IPO detail pages par
  FinancialProduct-style JSON-LD
- Images: `next/image` jahan possible; logo/icon `src/app/favicon.ico`

## Checklist naya page banate waqt

1. `src/app/[locale]/<page>/page.tsx` me `setRequestLocale(locale)` + `generateMetadata`
2. Copies `en.json` + `hi.json` dono me
3. DB copy chahiye to settings key `.en`/`.hi` dono
4. sitemap.ts me route add karo (static list me ho to)
