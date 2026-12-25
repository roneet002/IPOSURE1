import { istYear, type SiteContent } from "@/lib/api";
import type { Locale } from "@/lib/i18n/config";
import { translateText } from "@/lib/i18n/dictionaries";
import { RichText } from "@/components/Markdown";

export default function FooterDisclaimer({ content, siteName, locale }: { content: SiteContent; siteName: string; locale: Locale }) {
  return (
    <div className="border-t border-slate-800 bg-gradient-to-r from-[#102b46] to-[#1a3f5c]  py-8 text-xs leading-relaxed text-slate-400 mt-8">
      <div className="mx-auto max-w-7xl px-4 space-y-4">
        
        <div>
          <span className="font-semibold text-slate-200"><RichText text={translateText(locale, content["legal.disclaimerTitle"])} /> </span>
          <RichText text={translateText(locale, content["legal.disclaimer"])} />
        </div>

        <div>
          <span className="font-semibold text-slate-200"><RichText text={translateText(locale, content["legal.sourcesTitle"])} /> </span>
          <RichText text={translateText(locale, content["legal.sources"])} />
        </div>

        <div>
          <span className="font-semibold text-slate-200"><RichText text={translateText(locale, content["legal.riskTitle"])} /> </span>
          <RichText text={translateText(locale, content["legal.risk"])} />
        </div>

        <p className="pt-2 text-[11px] text-slate-400">
          © {istYear()} {siteName}. {translateText(locale, content["legal.copyright"])}
        </p>
      </div>
    </div>
  );
}
