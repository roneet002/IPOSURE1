import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getSiteContent, getTools } from "@/lib/api";
import { toolHref, toolsByCategory } from "@/lib/tools";
import { buildMetadata } from "@/lib/seo";
import JsonLd from "@/components/JsonLd";
import PageHero from "@/components/PageHero";
import { RichText } from "@/components/Markdown";
import { richTextToText } from "@/lib/rich-text";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";
import { translateCategory, translateText, translateToolName } from "@/lib/i18n/dictionaries";

// Layout-level force-dynamic applies here too; ISR override removed so the
// tools page always reflects current admin settings.

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const content = await getSiteContent(locale);
  // Keywords Admin → Settings → "tools.page.keywords" se (comma separated); khaali = built-in list.
  const keywords = (content["tools.page.keywords"] || "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
  return buildMetadata(locale, content["tools.page.title"], content["tools.page.description"], "/tools", {
    keywords: keywords.length
      ? keywords
      : [
          "sip calculator",
          "emi calculator",
          "fd calculator",
          "rd calculator",
          "income tax calculator",
          "gst calculator",
          "ppf calculator",
          "epf calculator",
          "sukanya samriddhi calculator",
          "swp calculator",
          "xirr calculator",
        ],
  });
}

export default async function ToolsPage({ params }: Props) {
  const { locale: raw } = await params;
  setRequestLocale(raw);
  const locale: Locale = normalizeLocale(raw) ?? "en";
  const t = await getTranslations();
  const [content, tools] = await Promise.all([getSiteContent(raw), getTools()]);
  const groups = toolsByCategory(tools);
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";

  return (
    <main>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": tools.map((tool) => ({
            "@type": "SoftwareApplication",
            name: translateToolName(locale, tool.slug, tool.name),
            applicationCategory: "FinanceApplication",
            operatingSystem: "Web",
            offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
            description: richTextToText(tool.description),
            url: `${base}/${raw}${toolHref(tool)}`,
          })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: t("nav.home"), item: `${base}/${raw}` },
            { "@type": "ListItem", position: 2, name: t("nav.tools"), item: `${base}/${raw}/tools` },
          ],
        }}
      />
      {/* Baaki sab inner pages jaisa standard hero band — breadcrumb + eyebrow + title. */}
      <PageHero
        eyebrow={t("sections.tools.eyebrow")}
        title={richTextToText(content["tools.page.heading"]) || content["tools.page.title"]}
        subtitle={richTextToText(content["tools.page.intro"])}
        locale={raw}
      />
      <section className="bg-soft py-10 sm:py-14 border-b border-line">
        <div className="container-site">
          <nav className="mb-8 flex flex-wrap gap-2" aria-label={translateText(locale, "Calculator categories")}>
            {groups.map((group) => (
              <a
                key={group.category}
                href={`#${group.category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-medium text-gray-600 hover:border-brand hover:text-gray-900"
              >
                {translateCategory(locale, group.category)}
              </a>
            ))}
          </nav>

          {groups.map((group) => (
            <section
              key={group.category}
              id={group.category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
              className="mb-8 scroll-mt-20"
            >
              <h2 className="mb-3 text-lg font-semibold text-gray-900">{translateCategory(locale, group.category)}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {group.tools.map((tool) => (
                  <Link
                    key={tool.slug}
                    href={toolHref(tool)}
                    className="card-y p-5 transition hover:border-line-dark hover:shadow-md"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl" aria-hidden>
                        {tool.icon}
                      </span>
                      <div>
                        <h3 className="font-semibold text-lg text-gray-900">{translateToolName(locale, tool.slug, tool.name)}</h3>
                        <p className="text-sm text-brand font-medium mt-0.5">{tool.short}</p>
                        <p className="text-sm text-gray-500 mt-2 leading-relaxed">
                          <RichText text={tool.description} allowLinks={false} />
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}

          <section className="mt-8 card-y p-6">
            <h2 className="font-semibold text-gray-900 mb-2">
              <RichText text={content["tools.page.sourcesHeading"]} />
            </h2>
            <RichText
              as="div"
              inline={false}
              className="text-sm text-gray-600 leading-relaxed"
              text={content["tools.page.sourcesBody"]}
            />
          </section>
        </div>
      </section>
    </main>
  );
}
