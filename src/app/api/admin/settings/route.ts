import { NextRequest } from "next/server";
import { fail, ok, readBody, requireAuth } from "@/lib/api-helpers";
import { query } from "@/lib/db";
import { SECTION_KEY_RE } from "@/lib/content-manifest";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await requireAuth({ minRole: "admin" });
  if (auth.error) return fail(auth.error, auth.status);
  const rows = await query(`SELECT skey, sval FROM settings`);
  const map: Record<string, string> = {};
  for (const r of rows) map[String(r.skey)] = String(r.sval ?? "");
  return ok(map);
}

export async function PUT(req: NextRequest) {
  const auth = await requireAuth({ minRole: "admin" });
  if (auth.error) return fail(auth.error, auth.status);
  let body: Record<string, unknown>;
  try {
    body = await readBody(req);
  } catch {
    return fail("Invalid JSON body");
  }
  const allowed = [
    "site_name", "tagline",
    "hero_eyebrow.en", "hero_eyebrow.hi", "hero_title.en", "hero_title.hi",
    "hero_subtitle.en", "hero_subtitle.hi",
    "hero_cta_primary.en", "hero_cta_primary.hi",
    "hero_cta_secondary.en", "hero_cta_secondary.hi",
    "announcement_bar", "footer_about.en", "footer_about.hi",
    "newsletter_title.en", "newsletter_title.hi",
    "newsletter_subtitle.en", "newsletter_subtitle.hi",
    "gmp_updated_label.en", "gmp_updated_label.hi",
    "disclaimer.en", "disclaimer.hi",
    "contact_email", "contact_phone", "contact_address", "socials",
    "seo_title.en", "seo_title.hi", "seo_description.en", "seo_description.hi",
  ];
  for (const key of Object.keys(body)) {
    const allowedKey = allowed.includes(key) || SECTION_KEY_RE.test(key);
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
