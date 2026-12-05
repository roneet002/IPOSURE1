import { ok, fail } from "@/lib/api-helpers";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSession();
  if (!user) return fail("Not authenticated", 401);
  return ok({ user });
}
