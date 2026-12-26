import { istYear, type SiteContent } from "@/lib/api";
import type { Locale } from "@/lib/i18n/config";
import { translateText } from "@/lib/i18n/dictionaries";
import { RichText } from "@/components/Markdown";
import { pickLocale } from "@/lib/queries";

export default function FooterDisclaimer({
  content,
  siteName,
  locale,
  settings,
  routeLocale,
}: {
  content: SiteContent;
  siteName: string;
  locale: Locale;
  settings: Record<string, string>;
  routeLocale: string;
}) {
  // Admin → Settings override (localized) pehle, warna static CONTENT dictionary default.
  const txt = (key: string) => pickLocale(settings, key, routeLocale) || translateText(locale, content[key]);
  return (
    <div className="border-t border-slate-800 bg-gradient-to-r from-[#102b46] to-[#1a3f5c]  py-8 text-xs leading-relaxed text-slate-400 mt-8">
      <div className="mx-auto max-w-7xl px-4 space-y-4">

        <div>
          <span className="font-semibold text-slate-200"><RichText text={txt("legal.disclaimerTitle")} /> </span>
          <RichText text={txt("legal.disclaimer")} />
        </div>

        <div>
          <span className="font-semibold text-slate-200"><RichText text={txt("legal.sourcesTitle")} /> </span>
          <RichText text={txt("legal.sources")} />
        </div>

        <div>
          <span className="font-semibold text-slate-200"><RichText text={txt("legal.riskTitle")} /> </span>
          <RichText text={txt("legal.risk")} />
        </div>

        <p className="pt-2 text-[11px] text-slate-400">
          © {istYear()} {siteName}. <RichText text={txt("legal.copyright")} />
        </p>
      </div>
    </div>
  );
}
