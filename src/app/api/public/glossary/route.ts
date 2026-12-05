import { ok } from "@/lib/api-helpers";
import { getGlossary } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") || undefined;
  return ok(await getGlossary(q));
}
