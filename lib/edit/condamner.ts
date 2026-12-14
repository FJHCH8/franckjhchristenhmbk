/**
 * La condamnation d'une tentative de piratage. Le visiteur est banni (cause « piratage ») :
 *  — un dossier est ouvert (ou le sien gardé), les cookies du ban et le sceau signé sont posés sur la réponse,
 *    une éventuelle levée d'avant est retirée ;
 *  — son appareil est marqué (il retombe sur la page de ban même s'il efface tout) ;
 *  — sa connexion passe dans l'ombre : rien de ce qu'il envoie ne compte plus.
 * Appelée par le mode édition (codes faux en série, cookie de session fabriqué) ; proxy.ts condamne lui-même les
 * adresses d'administration sondées.
 */
import type { NextResponse } from "next/server";
import { COOKIE_BAN, COOKIE_CAUSE, COOKIE_GRACIE, FORMAT_NUMERO, estLeve, lireDossier, nouveauNumero, noterVisite } from "@/lib/bannis";
import { COOKIE_LEVE } from "@/lib/levee";
import { COOKIE_SCEAU, connexionDe, lireSceau, marquerBan, marquerOmbre, sceau } from "@/lib/sanctions";

function cookiesDe(req: Request) {
  const jar = new Map<string, string>();
  for (const part of (req.headers.get("cookie") ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) jar.set(part.slice(0, i).trim(), decodeURIComponent(part.slice(i + 1).trim()));
  }
  return jar;
}

export async function condamner(req: Request, res: NextResponse) {
  const jar = cookiesDe(req);
  const lu = lireSceau(jar.get(COOKIE_SCEAU))?.n ?? jar.get(COOKIE_BAN) ?? "";
  const garde = FORMAT_NUMERO.test(lu) && !estLeve(await lireDossier(lu, true).catch(() => null));
  const numero = garde ? lu : nouveauNumero();
  const c = connexionDe(req.headers);
  await Promise.all([
    noterVisite(numero, false, "piratage", false).catch(() => null),
    marquerBan(c, numero, "piratage"),
    marquerOmbre(c, "force-brute"),
  ]);
  const secure = new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  const options = { path: "/", maxAge: 400 * 24 * 3600, sameSite: "lax" as const, secure };
  res.cookies.set(COOKIE_BAN, numero, options);
  res.cookies.set(COOKIE_CAUSE, "piratage", options);
  res.cookies.set(COOKIE_SCEAU, sceau(numero, "piratage"), { ...options, httpOnly: true });
  for (const nom of [COOKIE_LEVE, COOKIE_GRACIE]) res.cookies.set(nom, "", { path: "/", maxAge: 0 });
  return res;
}
