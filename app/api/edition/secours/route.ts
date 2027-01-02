import { avecEcriture, etatDeSession, refusForge, reponse, sessionDe, siPause, uneFois } from "@/lib/edit/http";
import { plainText } from "@/lib/edit/securite";
import { DUREES_SECOURS } from "@/lib/pagesSecours";
import {
  changerCode,
  creerCode,
  identifiantAuHasard,
  listeCodes,
  motDePasseAuHasard,
  motDePasseValide,
  normaliserIdentifiant,
  photoValide,
  supprimerCode,
} from "@/lib/secours";

export const dynamic = "force-dynamic";

const DUREES = Object.fromEntries(DUREES_SECOURS.map(([k, , ms]) => [k, ms])) as Record<string, number>;
const refus = (erreur = "Requête refusée.") => reponse({ erreur }, 400);

/** Mode édition : les codes de secours (jamais les mots de passe, qui ne sont pas gardés). Session de Franck seulement. */
export async function GET(req: Request) {
  const { payload, forge } = sessionDe(req);
  if (forge) return refusForge(req);
  if (!payload) return reponse({ ok: false }, 401);
  return etatDeSession(payload.sid)
    .then(async (s) => (s ? reponse({ ok: true, codes: await listeCodes(), suggestion: { identifiant: identifiantAuHasard(), motdepasse: motDePasseAuHasard() } }) : reponse({ ok: false }, 401)))
    .catch(siPause("Le stockage du site est en pause : la liste reviendra à son retour."));
}

/**
 * Mode édition : créer un code (identifiant et mot de passe choisis ou tirés au hasard, nom, durée, pages),
 * le changer (pages, durée, activé, nom, nouveau mot de passe) ou le supprimer. Le mot de passe en clair n'est
 * rendu qu'une fois, à la création ou au changement : il n'est gardé nulle part.
 */
export async function POST(req: Request) {
  let b: Record<string, unknown>;
  try {
    b = (await req.json()) as Record<string, unknown>;
  } catch {
    return refus();
  }
  const action = b.action;
  if (action !== "creer" && action !== "changer" && action !== "supprimer") return refus();
  const duree = b.duree === undefined ? undefined : typeof b.duree === "string" && b.duree in DUREES ? DUREES[b.duree] : null;
  if (duree === null) return refus();
  const nom = b.nom === undefined ? undefined : plainText(b.nom, 40);

  if (action === "creer") {
    const identifiant = b.identifiant === "" || b.identifiant === undefined ? identifiantAuHasard() : normaliserIdentifiant(b.identifiant);
    if (!identifiant) return refus("Identifiant : 3 à 32 lettres, chiffres, point ou tiret.");
    const motdepasse = b.motdepasse === "" || b.motdepasse === undefined ? motDePasseAuHasard() : b.motdepasse;
    if (!motDePasseValide(motdepasse)) return refus("Mot de passe : 8 signes au moins.");
    const creer = uneFois(async () => {
      const r = await creerCode({ identifiant, motdepasse, nom: nom ?? "", pages: b.pages, duree: duree ?? 24 * 3600_000 });
      return "erreur" in r ? { body: { erreur: r.erreur }, status: 400 } : { body: { ok: true, code: r.code, motdepasse: r.motdepasse } };
    });
    return avecEcriture(req, creer, true);
  }

  const id = typeof b.id === "string" && /^[A-Za-z0-9_-]{8,20}$/.test(b.id) ? b.id : "";
  if (!id) return refus();
  if (action === "supprimer") return avecEcriture(req, uneFois(async () => ((await supprimerCode(id)) ? { body: { ok: true } } : { body: { erreur: "Introuvable." }, status: 404 })), true);

  // un nouveau mot de passe : choisi (8 signes au moins) ou tiré au hasard (« hasard »)
  let motdepasse: string | undefined;
  if (b.motdepasse === "hasard") motdepasse = motDePasseAuHasard();
  else if (b.motdepasse !== undefined) {
    if (!motDePasseValide(b.motdepasse)) return refus("Mot de passe : 8 signes au moins.");
    motdepasse = b.motdepasse;
  }
  const actif = typeof b.actif === "boolean" ? b.actif : undefined;
  // la photo de profil : une petite image encodée, ou « » pour revenir à la silhouette
  if (b.photo !== undefined && b.photo !== "" && !photoValide(b.photo)) return refus("Photo trop lourde ou illisible.");
  const photo = b.photo === undefined ? undefined : (b.photo as string);
  const pardonner = b.pardonner === true;
  const fermer = b.fermer === true;
  const changer = uneFois(async () => {
    const r = await changerCode(id, { pages: b.pages, duree, actif, nom, motdepasse, photo, pardonner, fermer });
    if (!r) return { body: { erreur: "Introuvable." }, status: 404 };
    if ("erreur" in r) return { body: { erreur: r.erreur }, status: 400 };
    return { body: { ok: true, code: r, ...(motdepasse ? { motdepasse } : {}) } };
  });
  return avecEcriture(req, changer, true);
}
