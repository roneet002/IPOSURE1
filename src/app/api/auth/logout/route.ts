import { ok } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function POST() {
  const res = ok({ loggedOut: true });
  res.cookies.set("moneynaama_token", "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
