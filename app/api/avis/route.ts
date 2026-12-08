import { blocked, deviceHash, freshBucket, noteFail, plainText, randomId } from "@/lib/edit/securite";
import { clientIp, origineOk, reponse, sessionValide } from "@/lib/edit/http";
import { readEtat, updateEtat, type Avis } from "@/lib/etoiles/etat";

export const dynamic = "force-dynamic";

const APPAREIL = /^[A-Za-z0-9_-]{16,80}$/;
const publicDe = (a: Avis) => ({ id: a.id, nom: a.nom, note: a.note, texte: a.texte, date: a.date });

/**
 * Les avis de Pulpys Shop. Tout le monde voit les avis publiés ; l'appareil qui demande apprend s'il a un avis
 * en attente ou s'il a été sanctionné (il est alors banni, voir components/c34/Avis.tsx). En mode édition,
 * Franck reçoit aussi les avis en attente, pour les publier, les supprimer ou sanctionner leur auteur.
 */
export async function GET(req: Request) {
  const etat = await readEtat();
  const appareil = new URL(req.url).searchParams.get("appareil") ?? "";
  const moi = APPAREIL.test(appareil) ? deviceHash(appareil, "avis") : "";
  const publies = etat.avis.filter((a) => a.etat === "publie").sort((a, b) => b.t - a.t);
  const edition = await sessionValide(req.headers.get("cookie"));
  return reponse({
    avis: publies.map(publicDe),
    enAttente: !!moi && etat.avis.some((a) => a.auteur === moi && a.etat === "attente"),
    sanction: !!moi && etat.avis.some((a) => a.auteur === moi && a.etat === "sanctionne"),
    ...(edition ? { edition: true, attente: etat.avis.filter((a) => a.etat === "attente").map(publicDe) } : {}),
  });
}

export async function POST(req: Request) {
  if (!origineOk(req)) return reponse({ erreur: "Requête refusée." }, 403);
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return reponse({ erreur: "Requête refusée." }, 400);
  }
  const appareil = typeof body.appareil === "string" ? body.appareil : "";
  const nom = plainText(body.nom, 40);
  const texte = plainText(body.texte, 500);
  const note = Math.round(Number(body.note));
  if (!APPAREIL.test(appareil) || !nom || texte.length < 4 || !(note >= 1 && note <= 5)) return reponse({ erreur: "Avis incomplet." }, 400);
  const ip = clientIp(req);
  const moi = deviceHash(appareil, "avis");
  return updateEtat((etat) => {
    const now = Date.now();
    etat.ip[`avis:${ip}`] ??= freshBucket();
    const bucket = etat.ip[`avis:${ip}`]!;
    if (blocked(bucket, now)) return reponse({ erreur: "Trop d’avis. Réessayez plus tard." }, 429);
    const miens = etat.avis.filter((a) => a.auteur === moi);
    if (miens.some((a) => a.etat === "sanctionne")) return reponse({ erreur: "Requête refusée." }, 403);
    if (miens.some((a) => a.etat === "attente")) return reponse({ erreur: "Votre avis attend déjà sa validation." }, 409);
    if (miens.some((a) => now - a.t < 7 * 24 * 3600 * 1000)) return reponse({ erreur: "Un avis par semaine." }, 429);
    if (etat.avis.filter((a) => a.etat === "attente").length >= 200) return reponse({ erreur: "Trop d’avis en attente. Réessayez plus tard." }, 429);
    noteFail(bucket, now, 5);
    etat.avis.push({ id: randomId(9), nom, note, texte, date: new Date(now).toISOString().slice(0, 10), etat: "attente", auteur: moi, t: now });
    // on garde au plus 600 avis (les plus anciens publiés partent les premiers)
    if (etat.avis.length > 600) etat.avis.splice(etat.avis.findIndex((a) => a.etat === "publie"), 1);
    return reponse({ ok: true });
  });
}
