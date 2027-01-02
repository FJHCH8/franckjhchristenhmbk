import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_BAN, COOKIE_CAUSE, FORMAT_NUMERO, estCause, lireDossier, noterVisite, tropDeDossiers } from "@/lib/bannis";
import { origineOk } from "@/lib/edit/http";
import { COOKIE_SCEAU, connexionDe, empreintes, estRobot, lireSceau } from "@/lib/sanctions";
import { COOKIE_PASSE, lirePasse } from "@/lib/secours";

export const dynamic = "force-dynamic";

/**
 * La page de ban note la visite dans le registre et récupère le dossier (première visite, tentatives, motif, durée,
 * message). Seul un n° scellé par le site (proxy.ts pose toujours le sceau avec la page de ban) est noté : un n° inventé
 * n'ouvre pas de dossier, un robot déclaré non plus (il change de n° à chaque passage). Stockage en panne : le dossier
 * tel qu'on le connaît, sinon le n° seul.
 */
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
  const scelle = lireSceau(jar.get(COOKIE_SCEAU)?.value)?.n === numero;
  const connu = await lireDossier(numero).catch(() => null);
  const aNoter = scelle && (!!connu || (!estRobot(ua) && !tropDeDossiers(empreintes(connexionDe(req.headers)).reseau)));
  const d = aNoter ? await noterVisite(numero, deguise, cause).catch(() => connu) : connu;
  // le motif, la durée et le message choisis par Franck (mode édition) s'affichent sur la page de ban
  // un code de secours en cours : les pages qu'il ouvre (la page de ban les propose)
  const passe = await lirePasse(jar.get(COOKIE_PASSE)?.value, numero).catch(() => null);
  const acces = passe ? { nom: passe.code.nom, pages: passe.code.pages, fin: passe.code.expire } : null;
  const res = NextResponse.json(
    d ? { numero, premier: d.premier, tentatives: d.tentatives, deguise: d.deguise, motif: d.motif ?? d.cause, fin: d.fin ?? 0, message: d.message ?? "", acces } : { numero, acces },
  );
  res.headers.set("cache-control", "no-store");
  res.headers.set("x-robots-tag", "noindex, nofollow");
  return res;
}
