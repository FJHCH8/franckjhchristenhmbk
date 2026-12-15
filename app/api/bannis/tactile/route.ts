import { NextResponse } from "next/server";
import { origineOk } from "@/lib/edit/http";
import { COOKIE_TACTILE, estMac } from "@/lib/ordinateur";

export const dynamic = "force-dynamic";

/**
 * Un iPad se présente comme un Mac : fermé par Spirit Security comme un ordinateur, sa page le reconnaît à son écran
 * tactile et demande ce témoin. Le site le laisse ensuite passer (proxy.ts efface alors ses cookies de ban).
 */
export async function POST(req: Request) {
  if (!origineOk(req) || !estMac(req.headers.get("user-agent") ?? "")) return NextResponse.json({ erreur: "Requête refusée." }, { status: 400 });
  const res = NextResponse.json({ ok: true });
  const secure = new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  res.cookies.set(COOKIE_TACTILE, "1", { path: "/", maxAge: 400 * 24 * 3600, sameSite: "lax", secure });
  res.headers.set("cache-control", "no-store");
  return res;
}
