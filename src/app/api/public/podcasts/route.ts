import { ok } from "@/lib/api-helpers";
import { getPodcasts } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  return ok(await getPodcasts());
}
