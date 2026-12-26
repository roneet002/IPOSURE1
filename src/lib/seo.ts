import type { Metadata } from "next";
import { APP_LOCALES, ogLocale } from "@/lib/locales";

export function buildMetadata(
  locale: string,
  title: string,
  description: string,
  path: string,
  extra?: Partial<Metadata>
): Metadata {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";
  const languages: Record<string, string> = {};
  for (const l of APP_LOCALES) languages[l] = `/${l}${path}`;
  return {
    title,
    description,
    metadataBase: new URL(base),
    alternates: {
      canonical: `/${locale}${path}`,
      languages,
    },
    openGraph: {
      type: "website",
      siteName: "MoneyNaama",
      title,
      description,
      url: `/${locale}${path}`,
      locale: ogLocale(locale),
    },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: true, follow: true },
    ...extra,
  };
}
