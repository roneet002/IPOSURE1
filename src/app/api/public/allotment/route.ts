import { fail, ok } from "@/lib/api-helpers";
import { getIpoBySlug, getTimeline } from "@/lib/queries";
import { createHash } from "node:crypto";

export const dynamic = "force-dynamic";

/**
 * POST /api/public/allotment  { ipoSlug, pan }
 * Demo allotment checker — deterministic mock result based on a hash.
 * No real registrar data is connected. Clearly marked as demo to users.
 */
export async function POST(req: Request) {
  let body: { ipoSlug?: string; pan?: string };
  try {
    body = await req.json();
  } catch {
    return fail("Invalid JSON body");
  }
  const slug = (body.ipoSlug ?? "").trim();
  const pan = (body.pan ?? "").trim().toUpperCase();
  if (!slug) return fail("Select an IPO first", 400);
  if (!/^[A-Z0-9]{5,12}$/.test(pan)) return fail("Enter a valid PAN or application number", 400);

  const ipo = await getIpoBySlug(slug);
  if (!ipo) return fail("IPO not found", 404);
  if (!["closed", "listed"].includes(ipo.status)) {
    return fail("Allotment for this IPO is not finalised yet", 400);
  }

  const timeline = await getTimeline(ipo.id);
  const hash = createHash("sha256").update(`${slug}:${pan}`).digest();
  const allotted = hash[0] % 3 !== 0; // ~2 in 3 mock results allotted
  const shares = allotted ? ((hash[1] % 5) + 1) * (ipo.lot_size ?? 1) : 0;

  return ok({
    demo: true,
    message: "Demo result — no real registrar data is connected.",
    ipo: { id: ipo.id, name: ipo.name, slug: ipo.slug },
    status: allotted ? "allotted" : "not_allotted",
    shares,
    timeline,
  });
}
