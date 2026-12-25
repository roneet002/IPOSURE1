import type { Metadata } from "next";

export function buildMetadata(
  locale: string,
  title: string,
  description: string,
  path: string,
  extra?: Partial<Metadata>
): Metadata {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";
  return {
    title,
    description,
    metadataBase: new URL(base),
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { en: `/en${path}`, hi: `/hi${path}` },
    },
    openGraph: {
      type: "website",
      siteName: "MoneyNaama",
      title,
      description,
      url: `/${locale}${path}`,
      locale: locale === "hi" ? "hi_IN" : "en_IN",
    },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: true, follow: true },
    ...extra,
  };
}
