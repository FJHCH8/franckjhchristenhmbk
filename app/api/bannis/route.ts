import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_BAN, COOKIE_CAUSE, FORMAT_NUMERO, estCause, noterVisite } from "@/lib/bannis";
import { origineOk } from "@/lib/edit/http";

export const dynamic = "force-dynamic";

/** La page de ban note la visite dans le registre et récupère le dossier (première visite, tentatives). */
export async function POST(req: Request) {
  if (!origineOk(req)) return NextResponse.json({ erreur: "Requête refusée." }, { status: 403 });
  const jar = await cookies();
  const numero = jar.get(COOKIE_BAN)?.value ?? "";
  const lue = jar.get(COOKIE_CAUSE)?.value?.split(".")[0];
  const cause = estCause(lue) ? lue : "android";
  if (!FORMAT_NUMERO.test(numero)) return NextResponse.json({ erreur: "Requête refusée." }, { status: 400 });
  const ua = req.headers.get("user-agent") ?? "";
  // « déguisé » n'a de sens que pour un ban Android : revenir sans être un Android
  const deguise = cause === "android" && !/android/i.test(ua) && !/android/i.test(req.headers.get("sec-ch-ua-platform") ?? "");
  const d = await noterVisite(numero, deguise, cause).catch(() => null);
  const res = NextResponse.json(d ? { numero, premier: d.premier, tentatives: d.tentatives, deguise: d.deguise } : { numero });
  res.headers.set("cache-control", "no-store");
  res.headers.set("x-robots-tag", "noindex, nofollow");
  return res;
}
