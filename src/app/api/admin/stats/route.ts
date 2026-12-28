import { withApi } from "@/lib/api-helpers";
import { fail, ok } from "@/lib/api-helpers";
import { requireAuth } from "@/lib/api-helpers";
import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

async function GET_handler() {
  const auth = await requireAuth({});
  if (auth.error) return fail(auth.error, auth.status);

  const [open, upcoming, listed, news, subscribers] = await Promise.all([
    query(`SELECT COUNT(*) AS c FROM ipos WHERE status='open'`),
    query(`SELECT COUNT(*) AS c FROM ipos WHERE status='upcoming'`),
    query(`SELECT COUNT(*) AS c FROM ipos WHERE status='listed'`),
    query(`SELECT COUNT(*) AS c FROM news WHERE status=1`),
    query(`SELECT COUNT(*) AS c FROM subscribers WHERE status=1`),
  ]);
  return ok({
    openIpos: Number((open[0] as { c: number }).c),
    upcomingIpos: Number((upcoming[0] as { c: number }).c),
    listedIpos: Number((listed[0] as { c: number }).c),
    news: Number((news[0] as { c: number }).c),
    subscribers: Number((subscribers[0] as { c: number }).c),
  });
}
export const GET = () => withApi(undefined, "GET", GET_handler);
