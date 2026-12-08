import { avecEcriture, reponse } from "@/lib/edit/http";

export const dynamic = "force-dynamic";

/** Mode édition : publier un avis, le supprimer, ou le sanctionner (son auteur est banni 7 jours). */
export async function POST(req: Request) {
  let body: { id?: unknown; action?: unknown };
  try {
    body = (await req.json()) as { id?: unknown; action?: unknown };
  } catch {
    return reponse({ erreur: "Requête refusée." }, 400);
  }
  const id = typeof body.id === "string" ? body.id : "";
  const action = body.action;
  if (!/^[A-Za-z0-9_-]{8,40}$/.test(id) || (action !== "publier" && action !== "supprimer" && action !== "sanctionner")) return reponse({ erreur: "Requête refusée." }, 400);
  return avecEcriture(req, (etat) => {
    const a = etat.avis.find((x) => x.id === id);
    if (!a) return { body: { erreur: "Introuvable." }, status: 404 };
    if (action === "publier") a.etat = "publie";
    else if (action === "sanctionner") {
      a.etat = "sanctionne";
      a.texte = "";
    } else etat.avis.splice(etat.avis.indexOf(a), 1);
    return { body: { ok: true } };
  });
}
