import { withApi } from "@/lib/api-helpers";
import { ok } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

async function POST_handler() {
  const res = ok({ loggedOut: true });
  res.cookies.set("moneynaama_token", "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
export const POST = () => withApi(undefined, "POST", POST_handler);
