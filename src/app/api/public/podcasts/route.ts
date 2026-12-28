import { withApi } from "@/lib/api-helpers";
import { ok } from "@/lib/api-helpers";
import { getPodcasts } from "@/lib/queries";

export const dynamic = "force-dynamic";

async function GET_handler() {
  return ok(await getPodcasts());
}
export const GET = () => withApi(undefined, "GET", GET_handler);
