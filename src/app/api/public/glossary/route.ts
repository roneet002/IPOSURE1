import { withApi } from "@/lib/api-helpers";
import { ok } from "@/lib/api-helpers";
import { getGlossary } from "@/lib/queries";

export const dynamic = "force-dynamic";

async function GET_handler(req: Request) {
  const q = new URL(req.url).searchParams.get("q") || undefined;
  return ok(await getGlossary(q));
}
export const GET = (...args: Parameters<typeof GET_handler>) => withApi(args[0], "GET", () => GET_handler(...args));
