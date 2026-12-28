import { withApi } from "@/lib/api-helpers";
import { ok } from "@/lib/api-helpers";
import { getSettings, pickLocale } from "@/lib/queries";

export const dynamic = "force-dynamic";

async function GET_handler(req: Request) {
  const locale = new URL(req.url).searchParams.get("locale") || "en";
  const s = await getSettings();
  return ok({
    site_name: pickLocale(s, "site_name", locale),
    tagline: pickLocale(s, "tagline", locale),
    hero_eyebrow: pickLocale(s, "hero_eyebrow", locale),
    hero_title: pickLocale(s, "hero_title", locale),
    hero_subtitle: pickLocale(s, "hero_subtitle", locale),
    hero_cta_primary: pickLocale(s, "hero_cta_primary", locale),
    hero_cta_secondary: pickLocale(s, "hero_cta_secondary", locale),
    footer_about: pickLocale(s, "footer_about", locale),
    newsletter_title: pickLocale(s, "newsletter_title", locale),
    newsletter_subtitle: pickLocale(s, "newsletter_subtitle", locale),
    disclaimer: pickLocale(s, "disclaimer", locale),
    contact_email: s["contact_email"] ?? "",
    contact_phone: s["contact_phone"] ?? "",
    contact_address: s["contact_address"] ?? "",
    announcement_bar: s["announcement_bar"] ?? "",
    socials: JSON.parse(s["socials"] ?? "{}"),
  });
}
export const GET = (...args: Parameters<typeof GET_handler>) => withApi(args[0], "GET", () => GET_handler(...args));
