# 06 — i18n & SEO (project IPOSURE1)

## i18n (next-intl v4)

- Locales: `en`, `hi`, `gu`, `hinglish` — config `src/i18n/routing.ts` (prefix `always`,
  default `en`), middleware `src/i18n/request.ts`, link/router helpers `src/i18n/navigation.ts`.
  Central metadata `src/lib/locales.ts` (`APP_LOCALES`, `LOCALE_LABELS`, `ogLocale`,
  `jsonLdLanguage`, `htmlLang`).
- Copies: **4 json files** `src/messages/{en,hi,gu,hinglish}.json` (namespaces: `nav`, `home`,
  `one`, `badges`, `footer`, section keys...) — `request.ts` `import(`../messages/${locale}.json`)`
  se per-locale load karta hai. Charo me 9 section eyebrows translated + number-free.
- Har public URL locale-prefixed: `/en/...`, `/hi/...`, `/gu/...`, `/hinglish/...`; root `/`
  default locale (`en`) par redirect
- Language switcher: maroon TopBar me 4 buttons `English | हिंदी | ગુજરાતી | Hinglish`
  (`router.replace(pathname, { locale })`)
- DB-driven copy (hero title/subtitle, disclaimer, SEO title, footer, banner...) `settings`
  table me `.en` / `.hi` / `.gu` / `.hinglish` suffix keys se aati hai — `pickLocale(settings,
  key, locale)` resolve karta hai (`.gu`/`.hinglish` key na bhari ho to `.en` par graceful fallback)
- Messages me naya key add karo to **charo** json files me add karna zaroori hai

## Tools section ka i18n layer (AajKaMarket se ported)

- Tools/calculators apna khud ka dictionary system use karte hain: `src/lib/i18n/config.ts`
  (locales `en` / `hinglish` / `hi`, `Locale` type, `normalizeLocale`) +
  `src/lib/i18n/dictionaries.ts` (`createTranslator`, `translateText`, `translateToolName`,
  `translateCategory`, `translateNavLabel`, `translateSiteLabel`)
- IPOSURE1 ke route param `en`/`hi`/`gu`/`hinglish` ko `normalizeLocale(rawLocaleParam) ?? "en"`
  se tools ke `Locale` type me bridge kiya jata hai — `gu` normalize par `null` deta hai isliye
  tools English par fall back (site copy gu me, tools labels en me)
- Client components (calculators, `Breadcrumbs`, `calcUi`) ko `{locale, t}` context chahiye —
  isliye `I18nProvider` `[locale]/layout.tsx` me `NextIntlClientProvider` ke andar mount hai
- Static tool copy (headings, legal text, rate labels) `src/lib/api.ts` ke `CONTENT` snapshot
  se aati hai aur dictionary se translate hoti hai — admin-editable nahi

## SEO

- `src/app/[locale]/layout.tsx` → `generateMetadata`: title template `%s | MoneyNaama`,
  description, `metadataBase`, canonical `/{locale}`, `alternates.languages`, OpenGraph,
  Twitter card, robots index/follow
- Page-level metadata har page par (IPO detail pages par DB ke `seo_title`/`seo_description`)
- `src/app/sitemap.ts` → sab public URLs (charo locales — `APP_LOCALES` se `alternates.languages`)
  dynamic sitemap; tools routes (`/tools`, har `/tools/[slug]`, `/gold-silver-petrol-rates`)
  `TOOLS` registry + `toolHref()` se generate hote hain
- `src/app/robots.ts` → robots.txt (sitemap URL samet)
- `src/components/JsonLd.tsx` → WebSite/Organization JSON-LD; IPO detail pages par
  FinancialProduct-style JSON-LD
- Tools pages par inline JSON-LD: `BreadcrumbList` + `FAQPage` (tool.faqs se) +
  `SoftwareApplication` (@graph) — har calculator page par
- Images: `next/image` jahan possible; logo/icon `src/app/favicon.ico`

## Checklist naya page banate waqt

1. `src/app/[locale]/<page>/page.tsx` me `setRequestLocale(locale)` + `generateMetadata`
2. Copies **charo** json me (`en`/`hi`/`gu`/`hinglish`.json) — naya key sab 4 me add karo
3. DB copy chahiye to settings key `.en`/`.hi` (+ optional `.gu`/`.hinglish`) — `pickLocale`
   na milne par `.en` use karta hai
4. sitemap.ts me route add karo (static list me ho to) — `alternates.languages` `APP_LOCALES`
   se charo locales auto-generate hote hain
