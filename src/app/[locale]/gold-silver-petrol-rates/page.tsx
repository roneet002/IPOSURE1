import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { getCalcSettings, getMarketRates, getRateBenchmarks, getSiteContent } from "@/lib/api";
import { buildMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import Breadcrumbs from "@/components/Breadcrumbs";
import { RichText } from "@/components/Markdown";
import RateBenchmarks from "@/components/tools/RateBenchmarks";
import RateCards from "@/components/tools/RateCards";

export const revalidate = 300;

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const siteContent = await getSiteContent();
  return buildMetadata(locale, `${siteContent["rates.page.title"]} — India & global`, siteContent["rates.page.description"], "/gold-silver-petrol-rates", {
    keywords: [
      "gold rate today",
      "silver rate today",
      "gold price per ounce",
      "silver price per ounce",
      "brent crude price",
      "usd to inr today",
    ],
  });
}

export default async function RatesPage({ params }: Props) {
  const { locale: raw } = await params;
  setRequestLocale(raw);
  const [rates, benchmarks, settings, siteContent] = await Promise.all([
    getMarketRates(),
    getRateBenchmarks(),
    getCalcSettings(),
    getSiteContent(),
  ]);

  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";
  const note = settings.rateNote || null;
  const source = settings.rateSource || null;
  const cityHasMetals = rates.some(
    (rate) => rate.gold24k != null || rate.gold22k != null || rate.silver != null
  );

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${base}/${raw}` },
            { "@type": "ListItem", position: 2, name: "Gold, Silver & Petrol Rates", item: `${base}/${raw}/gold-silver-petrol-rates` },
          ],
        }}
      />

      <Breadcrumbs items={[{ name: "Gold, Silver & Petrol Rates" }]} />

      <header className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          <RichText text={siteContent["rates.page.heading"]} />
        </h1>
        <RichText
          as="div"
          inline={false}
          className="text-gray-600 mt-2 max-w-2xl leading-relaxed"
          text={rates.length > 0 ? siteContent["rates.page.introWithCities"] : siteContent["rates.page.intro"]}
        />
      </header>

      <RateBenchmarks rows={benchmarks} note={note} source={source} content={siteContent} />

      {rates.length > 0 ? (
        <section className="mt-10">
          <div className="mb-3">
            <h2 className="text-lg font-semibold text-gray-900">
              <RichText
                text={
                  cityHasMetals
                    ? siteContent["rates.cities.heading"]
                    : siteContent["rates.cities.petrolHeading"]
                }
              />
            </h2>
            <RichText
              as="div"
              inline={false}
              className="text-xs leading-relaxed text-gray-500 max-w-2xl"
              text={cityHasMetals ? siteContent["rates.cities.note"] : siteContent["rates.cities.petrolNote"]}
            />
          </div>
          <RateCards rates={rates} content={siteContent} />
        </section>
      ) : null}

      {benchmarks.length === 0 && rates.length === 0 ? (
        <RichText
          as="div"
          inline={false}
          className="rounded-xl border border-dashed border-gray-200 bg-white p-6 text-sm text-gray-500"
          text={siteContent["rates.empty"]}
        />
      ) : null}
    </div>
  );
}
