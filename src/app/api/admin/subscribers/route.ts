import { withApi, idempotent } from "@/lib/api-helpers";
import { fail, ok } from "@/lib/api-helpers";
import { requireAuth } from "@/lib/api-helpers";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

// admin+ — newsletter subscribers list
async function GET_handler() {
  const auth = await requireAuth({ minRole: "admin" });
  if (auth.error) return fail(auth.error, auth.status);
  const rows = await query(
    `SELECT id, email, status, created_at FROM subscribers ORDER BY created_at DESC LIMIT 500`
  );
  return ok(rows);
}
export const GET = () => withApi(undefined, "GET", GET_handler);
