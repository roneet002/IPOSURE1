import { Link } from "@/i18n/navigation";
import { contentHref, getSiteContent, getTools } from "@/lib/api";
import { toolHref, toolsByCategory } from "@/lib/tools";
import type { Locale } from "@/lib/i18n/config";
import { translateCategory, translateSiteLabel, translateToolName } from "@/lib/i18n/dictionaries";
import { RichText } from "@/components/Markdown";

/** The "all tools" grid — shown on the MoneyNaama home page (ported from AajKaMarket). */
export default async function ToolsSection({
  locale,
  heading,
  note,
}: {
  locale: Locale;
  heading?: string;
  note?: string;
}) {
  const [content, tools] = await Promise.all([getSiteContent(), getTools()]);
  const title = heading ?? content["tools.section.heading"];
  const subtitle = note ?? content["tools.section.note"];

  return (
    <section>
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <h2 className="min-w-0 text-2xl font-bold text-gray-900">
          <RichText text={title} />
          <span className="text-gray-500 text-xs mt-0.5 block font-normal"><RichText text={subtitle} /></span>
        </h2>
        <Link
          href={contentHref(content["tools.section.ctaHref"], "/tools")}
          className="shrink-0 whitespace-nowrap text-orange-600 hover:underline text-sm font-medium flex items-center gap-1"
        >
          {translateSiteLabel(locale, "tools.section.cta", content["tools.section.cta"])} <span aria-hidden="true">→</span>
        </Link>
      </div>

      {toolsByCategory(tools).map((group) => (
        <div key={group.category} className="mb-6 last:mb-0">
          <h3 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">{translateCategory(locale, group.category)}</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {group.tools.map((tool) => (
              <Link
                key={tool.slug}
                href={toolHref(tool)}
                className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md hover:border-orange-200 transition"
              >
                <span className="text-2xl" aria-hidden="true">
                  {tool.icon}
                </span>
                <h4 className="font-semibold mt-2 text-gray-900">{translateToolName(locale, tool.slug, tool.name)}</h4>
                <p className="text-sm text-gray-500 mt-1">{tool.short}</p>
              </Link>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
