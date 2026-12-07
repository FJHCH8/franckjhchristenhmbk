import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_BAN, FORMAT_NUMERO, noterVisite } from "@/lib/bannis";

export const dynamic = "force-dynamic";

/** La page de ban note la visite dans le registre et récupère le dossier (première visite, tentatives). */
export async function POST(req: Request) {
  const numero = (await cookies()).get(COOKIE_BAN)?.value ?? "";
  if (!FORMAT_NUMERO.test(numero)) return NextResponse.json({ erreur: "Requête refusée." }, { status: 400 });
  const ua = req.headers.get("user-agent") ?? "";
  const deguise = !/android/i.test(ua) && !/android/i.test(req.headers.get("sec-ch-ua-platform") ?? "");
  const d = await noterVisite(numero, deguise).catch(() => null);
  const res = NextResponse.json(d ? { numero, premier: d.premier, tentatives: d.tentatives, deguise: d.deguise } : { numero });
  res.headers.set("cache-control", "no-store");
  res.headers.set("x-robots-tag", "noindex, nofollow");
  return res;
}
