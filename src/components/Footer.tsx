import type { CSSProperties } from "react";
import { Link } from "@/i18n/navigation";
import { contentHref, contentLinks, getSiteContent, getTools, type SiteContent } from "@/lib/api";
import { toolHref } from "@/lib/tools";
import { getAllIpos, ipoFacets, pickLocale } from "@/lib/queries";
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
  const [content, tools] = await Promise.all([getSiteContent(loc), getTools()]);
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

  // Footer ke column links bhi admin se: Settings → Site copy → "Company column links" /
  // "Guides & Policies links" (har line `Label | /path`). Khaali = neeche ke defaults.
  const adminCompanyLinks = contentLinks(content["footer.companyLinks"]);
  const adminGuideLinks = contentLinks(content["footer.guidesLinks"]);
  const companyPages = adminCompanyLinks.length
    ? adminCompanyLinks
    : [
        { href: "/about", label: "About Us" },
        { href: "/contact", label: "Contact Us" },
      ];
  const guidePages = adminGuideLinks.length
    ? adminGuideLinks
    : [
        { href: "/basics", label: "IPO Basics" },
        { href: "/glossary", label: "Glossary" },
        { href: "/faq", label: "FAQ" },
        { href: "/privacy", label: "Privacy Policy" },
        { href: "/terms", label: "Terms of Use" },
      ];

  // Category-wise directory links (user brief: "ipo by year, ipo by sector" footer me).
  // Facets DB se aate hain, isliye har link hamesha ek real filter hai — dead links nahi bante.
  const facets = await getDirectoryFacets();
  const yearLinks = facets.years.slice(0, 6).map((year) => ({
    href: `/ipo-directory?year=${year}`,
    label: String(year),
  }));
  const sectorLinks = facets.sectors.slice(0, 6).map((sector) => ({
    href: `/ipo-directory?sector=${sector.slug}`,
    label: sector.label,
  }));
  const allIposLink = { href: "/ipo-directory", label: translateSiteLabel(loc, "footer.directoryAll", content["footer.directoryAll"]) };

  return (
    <footer className="bg-[#1a1a1a] text-neutral-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-8 gap-8">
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
            <SocialRow social={socials} locale={loc} />
            <JoinChannels social={socials} content={content} locale={loc} headingOverride={ov("footer.communityHeading")} noteOverride={ov("footer.communityNote")} />
          </div>

          <FooterColumn heading={ov("footer.marketHeading") || translateSiteLabel(loc, "footer.marketHeading", content["footer.marketHeading"])} links={contentLinks(ov("footer.marketLinks") || content["footer.marketLinks"])} locale={loc} />
          <FooterColumn heading={ov("footer.brokerHeading") || translateSiteLabel(loc, "footer.brokerHeading", content["footer.brokerHeading"])} links={contentLinks(ov("footer.brokerLinks") || content["footer.brokerLinks"])} locale={loc} />
          <FooterColumn heading={ov("footer.yearHeading") || translateSiteLabel(loc, "footer.yearHeading", content["footer.yearHeading"])} links={[...yearLinks, allIposLink]} locale={loc} />
          <FooterColumn heading={ov("footer.sectorHeading") || translateSiteLabel(loc, "footer.sectorHeading", content["footer.sectorHeading"])} links={[...sectorLinks, allIposLink]} locale={loc} />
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
 * Directory facets (years + sectors) for the footer's category columns. DB fail ho to
 * columns simply khaali reh jaate hain — footer kabhi crash nahi karta.
 */
async function getDirectoryFacets() {
  try {
    return ipoFacets(await getAllIpos());
  } catch {
    return { years: [] as number[], sectors: [] as { label: string; slug: string }[] };
  }
}

/**
 * Social icon row (user brief: "social media ke icon footer me"). URLs `socials` settings
 * JSON se aate hain, isliye handle badalne par code change nahi chahiye. Telegram/WhatsApp
 * yahan nahi hain — unke tiles JoinChannels card me already prominent hain.
 */
const SOCIAL_ICONS: Record<string, { name: string; labelKey: string; color: string; path: string }> = {
  x: {
    name: "X",
    labelKey: "footer.socialX",
    color: "#ffffff",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
  twitter: {
    name: "Twitter",
    labelKey: "footer.socialTwitter",
    color: "#1DA1F2",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
  youtube: {
    name: "YouTube",
    labelKey: "footer.socialYoutube",
    color: "#FF0000",
    path: "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12z",
  },
  instagram: {
    name: "Instagram",
    labelKey: "footer.socialInstagram",
    color: "#E4405F",
    path: "M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.56.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06zm0 3.678a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405a1.441 1.441 0 0 1-2.88 0 1.44 1.44 0 0 1 2.88 0z",
  },
  facebook: {
    name: "Facebook",
    labelKey: "footer.socialFacebook",
    color: "#1877F2",
    path: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
  },
  linkedin: {
    name: "LinkedIn",
    labelKey: "footer.socialLinkedin",
    color: "#0A66C2",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
};

function SocialRow({ social, locale }: { social: Record<string, string>; locale: Locale }) {
  const items = Object.entries(social).flatMap(([platform, value]) => {
    const icon = SOCIAL_ICONS[platform];
    const url = safeHref(value);
    return icon && url ? [{ platform, url, icon }] : [];
  });
  if (items.length === 0) return null;
  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {items.map(({ platform, url, icon }) => (
        <a
          key={platform}
          href={url}
          target="_blank"
          rel="noopener noreferrer nofollow"
          aria-label={icon.name}
          className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/5 transition hover:-translate-y-0.5 hover:bg-white/10"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" style={{ color: icon.color }} fill="currentColor" aria-hidden="true">
            <path d={icon.path} />
          </svg>
          <span className="sr-only">{translateSiteLabel(locale, icon.labelKey, icon.name)}</span>
        </a>
      ))}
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
  const others = entries.filter((entry) => !(entry.platform in CHANNELS) && !(entry.platform in SOCIAL_ICONS));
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
