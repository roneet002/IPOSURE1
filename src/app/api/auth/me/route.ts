import { withApi } from "@/lib/api-helpers";
import { ok, fail } from "@/lib/api-helpers";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function GET_handler() {
  const user = await getSession();
  if (!user) return fail("Not authenticated", 401);
  return ok({ user });
}
export const GET = () => withApi(undefined, "GET", GET_handler);
