import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { TOOLS, toolHref } from "@/lib/tools";
import { safeInternalPath } from "@/lib/safe-url";
import { buildMetadata } from "@/lib/seo";
import { BROKER_TARIFFS, getCalcSettings, getCurrencyRates, getSiteContent, getToolBySlug, getTools } from "@/lib/api";
import JsonLd from "@/components/JsonLd";
import Breadcrumbs from "@/components/Breadcrumbs";
import FaqSection from "@/components/FaqSection";
import Markdown, { RichText } from "@/components/Markdown";
import { richTextToText } from "@/lib/rich-text";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";
import { translateToolName } from "@/lib/i18n/dictionaries";
import SipCalculator from "@/components/tools/SipCalculator";
import BrokerageCalculator from "@/components/tools/BrokerageCalculator";
import LoanCalculator from "@/components/tools/LoanCalculator";
import EmiCalculator from "@/components/tools/EmiCalculator";
import FdCalculator from "@/components/tools/FdCalculator";
import RdCalculator from "@/components/tools/RdCalculator";
import SwpCalculator from "@/components/tools/SwpCalculator";
import IncomeTaxCalculator from "@/components/tools/IncomeTaxCalculator";
import SsyCalculator from "@/components/tools/SsyCalculator";
import PpfCalculator from "@/components/tools/PpfCalculator";
import EpfCalculator from "@/components/tools/EpfCalculator";
import GstCalculator from "@/components/tools/GstCalculator";
import XirrCalculator from "@/components/tools/XirrCalculator";
import CurrencyConverter from "@/components/tools/CurrencyConverter";

/** Calculators that read government rates and tax slabs from the calc settings snapshot. */
const NEEDS_SETTINGS = new Set([
  "income-tax-calculator",
  "sukanya-samriddhi-calculator",
  "ppf-calculator",
  "epf-calculator",
]);

/** Tools with their own route are not generated here — /tools/<slug> forwards to them. */
export const generateStaticParams = () =>
  TOOLS.filter((tool) => !tool.href).map((tool) => ({ slug: tool.slug }));

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const tool = await getToolBySlug(slug);
  if (!tool) return {};
  const loc: Locale = normalizeLocale(locale) ?? "en";
  return buildMetadata(locale, translateToolName(loc, slug, tool.name), richTextToText(tool.description), `/tools/${slug}`, {
    keywords: [tool.name.toLowerCase(), ...tool.faqs.map((faq) => faq.question.toLowerCase())],
  });
}

export default async function ToolPage({ params }: Props) {
  // Reading searchParams here would make all tool pages render per request instead of from
  // the CDN cache, so keep the query out of the server.
  const { locale: raw, slug } = await params;
  setRequestLocale(raw);
  const locale: Locale = normalizeLocale(raw) ?? "en";
  const tool = await getToolBySlug(slug);
  if (!tool) notFound();
  const ownRoute = safeInternalPath(tool.href);
  if (ownRoute) redirect(`/${raw}${ownRoute}`);

  const [settings, currencyRates, siteContent, tools] = await Promise.all([
    NEEDS_SETTINGS.has(slug) ? getCalcSettings() : null,
    slug === "currency-converter" ? getCurrencyRates() : null,
    getSiteContent(),
    getTools(),
  ]);

  let body: React.ReactNode;
  if (tool.slug === "sip-calculator") body = <SipCalculator />;
  else if (tool.slug === "brokerage-calculator") body = <BrokerageCalculator brokers={BROKER_TARIFFS} />;
  else if (tool.slug === "loan-calculator") body = <LoanCalculator />;
  else if (tool.slug === "emi-calculator") body = <EmiCalculator />;
  else if (tool.slug === "fd-calculator") body = <FdCalculator />;
  else if (tool.slug === "rd-calculator") body = <RdCalculator />;
  else if (tool.slug === "swp-calculator") body = <SwpCalculator />;
  else if (tool.slug === "gst-calculator") body = <GstCalculator />;
  else if (tool.slug === "xirr-calculator") body = <XirrCalculator />;
  else if (tool.slug === "currency-converter") body = <CurrencyConverter rates={currencyRates ?? []} />;
  else if (tool.slug === "income-tax-calculator")
    body = settings ? (
      <IncomeTaxCalculator
        settings={settings}
        note={settings.taxNote ? <RichText text={settings.taxNote} /> : undefined}
      />
    ) : null;
  else if (tool.slug === "sukanya-samriddhi-calculator") body = settings ? <SsyCalculator settings={settings} /> : null;
  else if (tool.slug === "ppf-calculator") body = settings ? <PpfCalculator settings={settings} /> : null;
  else if (tool.slug === "epf-calculator") body = settings ? <EpfCalculator settings={settings} /> : null;
  else body = null;

  if (!body) notFound();

  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";
  const faqs = tool.faqs;
  const heading = translateToolName(locale, tool.slug, tool.name);
  const markdown = `${tool.intro}\n\n${tool.description}`;

  // Related tools: the same category first, then the rest, capped so the footer stays short.
  const related = [
    ...tools.filter((other) => other.slug !== tool.slug && other.category === tool.category),
    ...tools.filter((other) => other.slug !== tool.slug && other.category !== tool.category),
  ].slice(0, 6);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${base}/${raw}` },
            { "@type": "ListItem", position: 2, name: "Tools", item: `${base}/${raw}/tools` },
            { "@type": "ListItem", position: 3, name: heading, item: `${base}/${raw}/tools/${tool.slug}` },
          ],
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((faq) => ({
            "@type": "Question",
            name: faq.question,
            acceptedAnswer: { "@type": "Answer", text: faq.answer },
          })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: heading,
          applicationCategory: "FinanceApplication",
          operatingSystem: "Web",
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
          description: richTextToText(tool.description),
        }}
      />

      <Breadcrumbs items={[{ name: "Tools", href: "/tools" }, { name: heading }]} />

      <header className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900"><RichText text={heading} /></h1>
        <RichText
          as="div"
          inline={false}
          className="text-gray-600 mt-2 max-w-2xl leading-relaxed"
          text={tool.description}
        />
      </header>

      <section className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 sm:p-6">{body}</section>

      <section className="mt-6 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="font-semibold text-gray-900 mb-2">
          <RichText text={siteContent["tools.detail.howHeading"]} />
        </h2>
        <Markdown text={markdown} />
      </section>

      <div className="mt-6">
        <FaqSection faqs={faqs} />
      </div>

      <nav className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((other) => (
          <Link
            key={other.slug}
            href={toolHref(other)}
            className="rounded-xl border border-gray-100 bg-white p-4 text-sm hover:border-orange-200"
          >
            <span className="text-gray-400">{other.icon}</span>
            <p className="font-medium text-gray-900 mt-1">{translateToolName(locale, other.slug, other.name)}</p>
            <p className="text-gray-500 mt-0.5">{other.short}</p>
          </Link>
        ))}
      </nav>
    </div>
  );
}
