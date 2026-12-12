import { NextResponse } from "next/server";
import { origineOk } from "@/lib/edit/http";
import { COOKIE_ACCORD, DUREE_ACCORD, jetonAccord } from "@/lib/accord";
import { estAndroid } from "@/lib/android";

export const dynamic = "force-dynamic";

/**
 * L'accord d'entrée (components/teodor/Entree.tsx) : « accepte » pose le cookie signé (6 mois) ; « retire » l'efface
 * (la tête de mort du site permet de retirer son accord aussi simplement qu'on l'a donné : l'écran d'entrée revient).
 * Le refus, lui, passe par /api/bannis/signaler (cause « regles »).
 */
export async function POST(req: Request) {
  if (!origineOk(req)) return NextResponse.json({ erreur: "Requête refusée." }, { status: 403 });
  let choix: unknown;
  try {
    choix = ((await req.json()) as { choix?: unknown }).choix;
  } catch {
    return NextResponse.json({ erreur: "Requête refusée." }, { status: 400 });
  }
  if (choix !== "accepte" && choix !== "retire") return NextResponse.json({ erreur: "Requête refusée." }, { status: 400 });
  // le site est fermé aux Android : leur accord ne leur ouvre rien
  if (choix === "accepte" && estAndroid(req.headers)) return NextResponse.json({ erreur: "Requête refusée." }, { status: 403 });
  const res = NextResponse.json({ ok: true });
  res.headers.set("cache-control", "no-store");
  const secure = new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  if (choix === "accepte") res.cookies.set(COOKIE_ACCORD, jetonAccord(), { path: "/", maxAge: Math.floor(DUREE_ACCORD / 1000), httpOnly: true, sameSite: "lax", secure });
  else res.cookies.set(COOKIE_ACCORD, "", { path: "/", maxAge: 0, httpOnly: true, sameSite: "lax", secure });
  return res;
}
