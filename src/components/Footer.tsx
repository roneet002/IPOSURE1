import type { CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import { contentHref, contentLinks, getSiteContent, getTools, type SiteContent } from "@/lib/api";
import { toolHref } from "@/lib/tools";
import { pickLocale } from "@/lib/queries";
import { normalizeLocale, type Locale } from "@/lib/i18n/config";
import { createTranslator, translateNavLabel, translateSiteLabel, translateText, translateToolName } from "@/lib/i18n/dictionaries";
import { safeHref } from "@/lib/safe-url";
import FooterDisclaimer from "./FooterDisclaimer";
import { RichText } from "./Markdown";

/**
 * MoneyNaama footer — charcoal-black columned layout with a yellow brand
 * accent and light-gray links (per user's footer reference): brand column
 * with the join-channels card, four link columns, the Free Tools strip and
 * the legal disclaimer block.
 */
export default async function Footer({ settings, locale }: { settings: Record<string, string>; locale: string }) {
  const loc: Locale = normalizeLocale(locale) ?? "en";
  const [content, tools] = await Promise.all([getSiteContent(), getTools()]);
  const siteName = pickLocale(settings, "site_name", locale) || "MoneyNaama";
  const description =
    pickLocale(settings, "seo_description", locale) ||
    "Every Mainboard IPO on one clean page — open issues, subscription status, allotment, calendar and listing performance.";
  const contactEmail = settings["contact_email"] || undefined;
  let socials: Record<string, string> = {};
  try {
    socials = JSON.parse(settings["socials"] ?? "{}");
  } catch {
    socials = {};
  }

  // Admin → Settings se localized override (rich text allowed); khaali ho to static CONTENT/dictionary default.
  const ov = (key: string) => pickLocale(settings, key, locale);
  const about = ov("footer_about") || translateText(loc, description);

  const toolLinks = tools.map((tool) => ({
    href: toolHref(tool),
    label: translateToolName(loc, tool.slug, tool.name),
  }));

  const companyPages = [
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact Us" },
  ];

  const guidePages = [
    { href: "/basics", label: "IPO Basics" },
    { href: "/glossary", label: "Glossary" },
    { href: "/faq", label: "FAQ" },
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Use" },
  ];

  return (
    <footer className="bg-[#1a1a1a] text-neutral-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-8">
          <div className="col-span-2">
            <h3 className="text-cta font-bold text-lg mb-3">{siteName}</h3>
            <RichText as="div" inline={false} className="text-sm leading-relaxed" text={about} />
            {contactEmail && (
              <p className="text-sm mt-3">
                <a
                  href={`mailto:${contactEmail}`}
                  className="hover:text-cta underline underline-offset-2"
                >
                  {contactEmail}
                </a>
              </p>
            )}
            <JoinChannels social={socials} content={content} locale={loc} headingOverride={ov("footer.communityHeading")} noteOverride={ov("footer.communityNote")} />
          </div>

          <FooterColumn heading={ov("footer.marketHeading") || translateSiteLabel(loc, "footer.marketHeading", content["footer.marketHeading"])} links={contentLinks(ov("footer.marketLinks") || content["footer.marketLinks"])} locale={loc} />
          <FooterColumn heading={ov("footer.brokerHeading") || translateSiteLabel(loc, "footer.brokerHeading", content["footer.brokerHeading"])} links={contentLinks(ov("footer.brokerLinks") || content["footer.brokerLinks"])} locale={loc} />
          <FooterColumn heading={ov("footer.companyHeading") || translateSiteLabel(loc, "footer.companyHeading", content["footer.companyHeading"])} links={companyPages} locale={loc} />
          <FooterColumn heading={ov("footer.guidesHeading") || translateSiteLabel(loc, "footer.guidesHeading", content["footer.guidesHeading"])} links={guidePages} locale={loc} />
        </div>

        <div className="border-t border-neutral-800 mt-8 pt-6">
          <h4 className="text-white font-semibold mb-3"><RichText text={ov("footer.toolsHeading") || translateSiteLabel(loc, "footer.toolsHeading", content["footer.toolsHeading"])} /></h4>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            {[...toolLinks, { href: contentHref(content["footer.toolsAllHref"], "/tools"), label: translateSiteLabel(loc, "footer.toolsAllLabel", content["footer.toolsAllLabel"]) }].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-cta">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <FooterDisclaimer content={content} siteName={siteName} locale={loc} settings={settings} routeLocale={locale} />
      </div>
    </footer>
  );
}

function FooterColumn({
  heading,
  links,
  locale,
}: {
  heading: string;
  links: { href: string; label: string }[];
  locale: Locale;
}) {
  return (
    <div>
      <h4 className="text-white font-semibold mb-3"><RichText text={heading} /></h4>
      <ul className="space-y-2 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="hover:text-cta">
              {translateNavLabel(locale, link.href, link.label)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * The two channels the site publishes to. Their URLs live in the `socials` settings JSON, so a
 * renamed handle needs no code change; everything else still renders as a plain text link.
 */
const CHANNELS = {
  telegram: {
    name: "Telegram",
    labelKey: "footer.channelTelegram",
    color: "#2AABEE",
    path: "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z",
  },
  whatsapp: {
    name: "WhatsApp",
    labelKey: "footer.channelWhatsapp",
    color: "#25D366",
    path: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z",
  },
} as const;

type ChannelKey = keyof typeof CHANNELS;

function JoinChannels({ social, content, locale, headingOverride, noteOverride }: { social: Record<string, string>; content: SiteContent; locale: Locale; headingOverride?: string; noteOverride?: string }) {
  const t = createTranslator(locale);
  const entries = Object.entries(social).flatMap(([platform, value]) => {
    const url = safeHref(value);
    return url ? [{ platform, url }] : [];
  });
  const channels = entries.filter((entry): entry is { platform: ChannelKey; url: string } =>
    entry.platform in CHANNELS
  );
  const others = entries.filter((entry) => !(entry.platform in CHANNELS));
  if (entries.length === 0) return null;

  return (
    <div className="mt-4 rounded-lg border border-neutral-700/60 bg-[#242424] p-3 lg:border-neutral-600/70">
      <div className="lg:flex lg:items-center lg:gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cta">
            <RichText text={headingOverride || translateSiteLabel(locale, "footer.communityHeading", content["footer.communityHeading"])} />
          </p>
          <RichText
            as="div"
            inline={false}
            className="mt-1 text-[11px] leading-snug text-neutral-400 lg:text-[10px] lg:leading-relaxed"
            text={noteOverride || translateText(locale, content["footer.communityNote"])}
          />
        </div>
        {channels.length > 0 && (
          // Small screens keep the wide single-line buttons; desktop uses icon-over-label tiles
          // beside the copy so the card stays short without truncating either channel name.
          <div className="mt-2.5 grid grid-cols-2 gap-2 lg:mt-0 lg:flex lg:shrink-0 lg:gap-2">
            {channels.map(({ platform, url }) => {
              const channel = CHANNELS[platform];
              return (
                <a
                  key={platform}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  style={{ "--brand": channel.color } as CSSProperties}
                  className="group flex items-center justify-center gap-2 rounded-md border border-white/10 bg-white/5 px-2 py-2 transition hover:-translate-y-0.5 hover:bg-white/10 hover:[border-color:var(--brand)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cta lg:w-14 lg:flex-col lg:gap-0.5 lg:bg-white/10 lg:px-0.5 lg:py-1.5 lg:hover:bg-white/15"
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-[18px] w-[18px] shrink-0 lg:h-[26px] lg:w-[26px]"
                    style={{ color: channel.color }}
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path d={channel.path} />
                  </svg>
                  <span className="truncate text-xs font-semibold text-white lg:text-[10px]">
                    {translateSiteLabel(locale, channel.labelKey, content[channel.labelKey] || channel.name)}
                  </span>
                  <span className="sr-only"> {platform === "telegram" ? t("footer.joinTelegram") : t("footer.followWhatsapp")} ({t("common.opensNewTab")})</span>
                </a>
              );
            })}
          </div>
        )}
      </div>
      {others.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {others.map(({ platform, url }) => (
            <a
              key={platform}
              href={url}
              target="_blank"
              rel="noopener noreferrer nofollow"
              className="capitalize text-neutral-400 underline-offset-2 hover:text-cta hover:underline"
            >
              {platform}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
