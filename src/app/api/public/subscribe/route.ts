import { withApi } from "@/lib/api-helpers";
import { fail, ok } from "@/lib/api-helpers";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

// POST /api/public/subscribe { email } — daily summary newsletter
async function POST_handler(req: Request) {
  let body: { email?: string };
  try {
    body = await req.json();
  } catch {
    return fail("Invalid JSON body");
  }
  const email = (body.email ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Enter a valid email address", 400);
  try {
    await query(
      `INSERT INTO subscribers (email) VALUES (:email) ON DUPLICATE KEY UPDATE status=1`,
      { email }
    );
  } catch {
    return fail("Could not save subscription", 500);
  }
  return ok({ subscribed: true });
}
export const POST = (...args: Parameters<typeof POST_handler>) => withApi(args[0], "POST", () => POST_handler(...args));
