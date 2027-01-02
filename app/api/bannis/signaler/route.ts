import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { CAUSES_SIGNALEES, COOKIE_BAN, COOKIE_CAUSE, FORMAT_NUMERO, estCause, estLeve, lireDossier, nouveauNumero, noterVisite, tropDeDossiers } from "@/lib/bannis";
import { origineOk } from "@/lib/edit/http";
import { COOKIE_SCEAU, connexionDe, empreintes, lireSceau, marquerBan, marquerOmbre, sceau, statutRequete } from "@/lib/sanctions";

export const dynamic = "force-dynamic";

const refus = () => NextResponse.json({ erreur: "Requête refusée." }, { status: 400, headers: { "cache-control": "no-store" } });

/**
 * Le navigateur signale un comportement à bannir (components/Bannissement.tsx, Page404, écran d’entrée, avis sanctionné).
 * Le site donne alors un n° de dossier (ou garde le sien), pose le ban (cookies + sceau signé), le note dans le
 * registre et marque l'appareil (lib/sanctions.ts). Les signalements venus d'un autre site sont refusés : personne
 * ne peut faire bannir un visiteur à sa place.
 * Un appareil déjà marqué garde son dossier, même sans ses cookies, et un même réseau n'écrit que douze fois en dix
 * minutes : un script qui frappe ici n'use pas le stockage (son ban tient par ses cookies et son sceau).
 * Cause spéciale « ombre » : le navigateur est piloté par un programme (navigator.webdriver) : rien ne change pour
 * lui, mais ce qu'il envoie sera ignoré.
 */
export async function POST(req: Request) {
  if (!origineOk(req)) return NextResponse.json({ erreur: "Requête refusée." }, { status: 403 });
  let cause: unknown;
  try {
    cause = ((await req.json()) as { cause?: unknown }).cause;
  } catch {
    return refus();
  }
  if (cause === "ombre") {
    await marquerOmbre(connexionDe(req.headers), "robot");
    return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
  }
  if (!estCause(cause) || !CAUSES_SIGNALEES.includes(cause)) return refus();
  const jar = await cookies();
  // le dossier existant : d'abord celui du sceau (signé), puis le cookie
  const scelle = lireSceau(jar.get(COOKIE_SCEAU)?.value);
  const c = connexionDe(req.headers);
  const marque = scelle || jar.get(COOKIE_BAN) ? null : (await statutRequete(req).catch(() => null))?.ban;
  const lu = scelle?.n ?? jar.get(COOKIE_BAN)?.value ?? marque?.n ?? "";
  const trop = tropDeDossiers(empreintes(c).reseau);
  // un dossier levé reste fermé : un nouveau ban ouvre un nouveau dossier
  const ancien = FORMAT_NUMERO.test(lu) && !estLeve(await lireDossier(lu, !trop).catch(() => null)) ? lu : "";
  const avant = scelle?.c ?? jar.get(COOKIE_CAUSE)?.value?.split(".")[0] ?? marque?.c;
  // déjà banni pour une autre cause : on garde la première
  const garde = FORMAT_NUMERO.test(ancien) && estCause(avant) ? avant : cause;
  const numero = FORMAT_NUMERO.test(ancien) ? ancien : nouveauNumero();
  await Promise.all([trop ? null : noterVisite(numero, false, garde, false).catch(() => null), marquerBan(c, numero, garde, trop)]);
  const res = NextResponse.json({ numero, cause: garde, fin: 0 });
  const options = { path: "/", maxAge: 400 * 24 * 3600, sameSite: "lax" as const, secure: new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https" };
  res.cookies.set(COOKIE_BAN, numero, options);
  res.cookies.set(COOKIE_CAUSE, garde, options);
  res.cookies.set(COOKIE_SCEAU, sceau(numero, garde), { ...options, httpOnly: true });
  res.headers.set("cache-control", "no-store");
  return res;
}
