import "../globals.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { poppins } from "@/lib/fonts";
import { isDbUp } from "@/lib/safe";
import { getSettings, pickLocale } from "@/lib/queries";
import Header from "@/components/Header";
import TopBar from "@/components/TopBar";
import ScrollTopButton from "@/components/ScrollTopButton";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import { SettingsProvider } from "@/components/SettingsContext";
import I18nProvider from "@/components/I18nProvider";
import { normalizeLocale } from "@/lib/i18n/config";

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
  return {
    title: { default: title, template: `%s | MoneyNaama` },
    description,
    metadataBase: new URL(base),
    alternates: {
      canonical: `/${locale}`,
      languages: { en: "/en", hi: "/hi" },
    },
    openGraph: {
      type: "website",
      siteName: "MoneyNaama",
      title,
      description,
      url: `/${locale}`,
      locale: locale === "hi" ? "hi_IN" : "en_IN",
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
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001",
    inLanguage: locale === "hi" ? "hi" : "en-IN",
  };

  return (
    <html lang={locale} className={poppins.variable}>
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
              <TopBar />
              <Header announcement={settings["announcement_bar"] || undefined} />
              {children}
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
