import { withApi } from "@/lib/api-helpers";
import { ok } from "@/lib/api-helpers";
import { getFaqs } from "@/lib/queries";

export const dynamic = "force-dynamic";

async function GET_handler() {
  return ok(await getFaqs());
}
export const GET = () => withApi(undefined, "GET", GET_handler);
