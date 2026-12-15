import { accordDans } from "@/lib/accord";
import { blocked, deviceHash, freshBucket, noteFail, plainText, randomId } from "@/lib/edit/securite";
import { clientIp, origineOk, reponse, sessionValide } from "@/lib/edit/http";
import { readEtat, updateEtat, type Avis } from "@/lib/etoiles/etat";
import { verrouLecture } from "@/lib/lecture";
import { connexionDe, marquerOmbre, statutRequete } from "@/lib/sanctions";

export const dynamic = "force-dynamic";

const APPAREIL = /^[A-Za-z0-9_-]{16,80}$/;
const publicDe = (a: Avis) => ({ id: a.id, nom: a.nom, note: a.note, texte: a.texte, date: a.date });

/**
 * Les avis de Pulpys Shop. Tout le monde voit les avis publiés ; l'appareil qui demande apprend s'il a un avis
 * en attente ou s'il a été sanctionné (il est alors banni, voir components/c34/Avis.tsx). En mode édition,
 * Franck reçoit aussi les avis en attente, pour les publier, les supprimer ou sanctionner leur auteur.
 */
export async function GET(req: Request) {
  const refus = await verrouLecture(req);
  if (refus) return refus;
  const etat = await readEtat();
  const appareil = new URL(req.url).searchParams.get("appareil") ?? "";
  const moi = APPAREIL.test(appareil) ? deviceHash(appareil, "avis") : "";
  const publies = etat.avis.filter((a) => a.etat === "publie").sort((a, b) => b.t - a.t);
  const edition = await sessionValide(req.headers.get("cookie"), req.headers.get("user-agent") ?? "");
  return reponse({
    avis: publies.map(publicDe),
    // un avis dans l'ombre reste « en attente » aux yeux de son auteur, pour toujours
    enAttente: !!moi && etat.avis.some((a) => a.auteur === moi && (a.etat === "attente" || a.etat === "ombre")),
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
  const s = await statutRequete(req);
  if (s.ban) return reponse({ erreur: "Requête refusée." }, 403);
  // sans l'accord d'entrée (lois et cookies), rien ne s'envoie : on ne passe pas par-dessus l'écran d'entrée
  if (!accordDans(req)) return reponse({ erreur: "Requête refusée." }, 403);
  // pot de miel : un champ invisible qu'aucun humain ne remplit ; et un avis écrit en moins de 2,5 s n'est pas humain
  const duree = Number(body.duree);
  const robot = (typeof body.site === "string" && body.site.trim() !== "") || !(duree >= 2500);
  if (robot) await marquerOmbre(connexionDe(req.headers), body.site ? "pot-de-miel" : "trop-vite");
  const ombre = robot || !!s.ombre;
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
    if (!ombre && etat.avis.filter((a) => a.etat === "attente").length >= 200) return reponse({ erreur: "Trop d’avis en attente. Réessayez plus tard." }, 429);
    noteFail(bucket, now, 5);
    etat.avis.push({ id: randomId(9), nom, note, texte, date: new Date(now).toISOString().slice(0, 10), etat: ombre ? "ombre" : "attente", auteur: moi, t: now });
    // on garde au plus 600 avis (les plus anciens publiés partent les premiers)
    // (les avis dans l'ombre partent avant tout le reste)
    while (etat.avis.length > 600) {
      const k = etat.avis.findIndex((a) => a.etat === "ombre");
      etat.avis.splice(k >= 0 ? k : etat.avis.findIndex((a) => a.etat === "publie"), 1);
    }
    return reponse({ ok: true });
  });
}
