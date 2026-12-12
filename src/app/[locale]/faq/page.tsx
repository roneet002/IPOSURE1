import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { buildMetadata } from "@/lib/seo";
import { getFaqs } from "@/lib/queries";
import { safe } from "@/lib/safe";
import { stripHtml } from "@/lib/richtext";
import PageHero from "@/components/PageHero";
import FaqList from "@/components/FaqList";
import JsonLd from "@/components/JsonLd";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale });
  return buildMetadata(locale, t("pages.faq.title"), t("pages.faq.subtitle"), "/faq");
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const faqsR = await safe(getFaqs, []);
  const faqs = faqsR.data;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: stripHtml(f.answer) },
    })),
  };

  return (
    <main>
      <PageHero
        eyebrow={t("sections.faq.eyebrow")}
        title={t("pages.faq.title")}
        subtitle={t("pages.faq.subtitle")}
        secKey="sec.page.faq"
        locale={locale}
      />
      <section className="bg-soft py-10 sm:py-14 border-b border-line">
        <div className="container-site max-w-3xl">
          <FaqList faqs={faqs} />
        </div>
      </section>
      <JsonLd data={faqJsonLd} />
    </main>
  );
}
