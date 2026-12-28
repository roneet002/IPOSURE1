import "../globals.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { poppins } from "@/lib/fonts";
import { isDbUp } from "@/lib/safe";
import { getSettings, pickLocale } from "@/lib/queries";
import { fmtDateShort } from "@/lib/format";
import { sanitizeRichText } from "@/lib/rich-text";
import Header from "@/components/Header";
import TopBar from "@/components/TopBar";
import ScrollTopButton from "@/components/ScrollTopButton";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { SettingsProvider } from "@/components/SettingsContext";
import I18nProvider from "@/components/I18nProvider";
import PageFade from "@/components/PageFade";
import { normalizeLocale } from "@/lib/i18n/config";
import { APP_LOCALES, ogLocale, jsonLdLanguage, htmlLang } from "@/lib/locales";

// Production hosting par pages build-time par freeze na hon — har request par
// server render hota hai (in-process TTL cache DB load sambhal leta hai).
export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  let settings: Record<string, string> = {};
  try {
    settings = await getSettings();
  } catch {
    /* DB down — use defaults */
  }
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";
  const title = pickLocale(settings, "seo_title", locale) || "MoneyNaama — Mainboard IPO List, Subscription, Allotment & Listing Performance";
  const description =
    pickLocale(settings, "seo_description", locale) ||
    "MoneyNaama brings every Mainboard IPO on one clean page — open issues, upcoming IPOs, subscription status, allotment, calendar and listing performance.";
  const languages: Record<string, string> = {};
  for (const l of APP_LOCALES) languages[l] = `/${l}`;
  return {
    title: { default: title, template: `%s | MoneyNaama` },
    description,
    metadataBase: new URL(base),
    icons: {
      icon: [{ url: "/logo.webp", type: "image/webp", sizes: "any" }],
    },
    alternates: {
      canonical: `/${locale}`,
      languages,
    },
    openGraph: {
      type: "website",
      siteName: "MoneyNaama",
      title,
      description,
      url: `/${locale}`,
      locale: ogLocale(locale),
    },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  let dbUp = true;
  let settings: Record<string, string> = {};
  try {
    dbUp = await isDbUp();
    settings = await getSettings();
  } catch {
    dbUp = false;
  }

  const siteName = pickLocale(settings, "site_name", locale) || "MoneyNaama";
  // "Aaj ki date" server par IST me — live par visitor ka timezone kuch bhi ho, date sahi rahegi.
  const today = fmtDateShort(new Date().toISOString(), locale);
  // Page-top banner: har page par header ke turant baad. Admin → Settings se localized rich text.
  const bannerRaw = pickLocale(settings, "announcement_bar", locale).trim();
  const bannerHtml = bannerRaw ? sanitizeRichText(bannerRaw) : "";
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001",
    inLanguage: jsonLdLanguage(locale),
  };

  return (
    <html lang={htmlLang(locale)} className={poppins.variable}>
      <body>
        <NextIntlClientProvider>
          <I18nProvider locale={normalizeLocale(locale) ?? "en"}>
            <SettingsProvider value={settings}>
              {!dbUp && (
                <div className="bg-navy text-white text-center text-xs font-bold py-2 px-4">
                  Database connect nahi hua — pehle MariaDB start karke{" "}
                  <code className="bg-white/15 rounded px-1.5 py-0.5">node scripts/setup.mjs</code> chalayein.
                </div>
              )}
              <TopBar today={today} />
              <Header />
              {bannerHtml && (
                <div className="bg-brand text-white">
                  <div
                    className="container-site prose prose-invert max-w-none py-2 text-center text-[13px] font-semibold [&_a]:text-white [&_a]:underline"
                    dangerouslySetInnerHTML={{ __html: bannerHtml }}
                  />
                </div>
              )}
              <PageFade>{children}</PageFade>
              <Footer settings={settings} locale={locale} />
              <ScrollTopButton />
            </SettingsProvider>
          </I18nProvider>
        </NextIntlClientProvider>
        <JsonLd data={orgJsonLd} />
      </body>
    </html>
  );
}
