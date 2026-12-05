import { ok } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function POST() {
  const res = ok({ loggedOut: true });
  res.cookies.set("iposure_token", "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
