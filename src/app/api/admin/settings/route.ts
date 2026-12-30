import { withApi } from "@/lib/api-helpers";
import { NextRequest } from "next/server";
import { fail, ok, readBody, requireAuth } from "@/lib/api-helpers";
import { query } from "@/lib/db";
import { SECTION_KEY_RE, CONTENT_KEY_RE } from "@/lib/content-manifest";
import { APP_LOCALES } from "@/lib/locales";

export const dynamic = "force-dynamic";

/** Localized settings bases — each is stored as `<base>.<locale>` for all 4 route locales. */
const LOCALIZED_BASES = [
  "hero_eyebrow", "hero_title", "hero_subtitle", "hero_cta_primary", "hero_cta_secondary",
  "announcement_bar", "footer_about", "newsletter_title", "newsletter_subtitle", "disclaimer",
  "seo_title", "seo_description",
  // Footer column headings + link blocks + join-channels card
  "footer.marketHeading", "footer.brokerHeading", "footer.companyHeading", "footer.guidesHeading",
  "footer.toolsHeading", "footer.marketLinks", "footer.brokerLinks",
  "footer.communityHeading", "footer.communityNote",
  // Legal / disclaimer block
  "legal.disclaimerTitle", "legal.disclaimer", "legal.sourcesTitle", "legal.sources",
  "legal.riskTitle", "legal.risk", "legal.copyright",
];

/** Non-localized (single value) settings. `announcement_bar` bare kept for backward compat. */
const BARE_KEYS = [
  "site_name", "tagline", "contact_email", "contact_phone", "contact_address", "socials",
  "announcement_bar",
];

const ALLOWED: Set<string> = new Set(BARE_KEYS);
for (const base of LOCALIZED_BASES) for (const l of APP_LOCALES) ALLOWED.add(`${base}.${l}`);

async function GET_handler() {
  const auth = await requireAuth({ minRole: "admin" });
  if (auth.error) return fail(auth.error, auth.status);
  const rows = await query(`SELECT skey, sval FROM settings`);
  const map: Record<string, string> = {};
  for (const r of rows) map[String(r.skey)] = String(r.sval ?? "");
  return ok(map);
}

async function PUT_handler(req: NextRequest) {
  const auth = await requireAuth({ minRole: "admin" });
  if (auth.error) return fail(auth.error, auth.status);
  let body: Record<string, unknown>;
  try {
    body = await readBody(req);
  } catch {
    return fail("Invalid JSON body");
  }
  for (const key of Object.keys(body)) {
    const allowedKey = ALLOWED.has(key) || SECTION_KEY_RE.test(key) || CONTENT_KEY_RE.test(key);
    if (allowedKey && body[key] !== undefined) {
      await query(
        `INSERT INTO settings (skey, sval) VALUES (:k,:v)
         ON DUPLICATE KEY UPDATE sval=:v`,
        { k: key, v: String(body[key]) }
      );
    }
  }
  return ok({ saved: true });
}
export const GET = () => withApi(undefined, "GET", GET_handler);
export const PUT = (...args: Parameters<typeof PUT_handler>) => withApi(args[0], "PUT", () => PUT_handler(...args));
