import { avecEcriture, reponse } from "@/lib/edit/http";
import { DERNIERE, FORMAT_CODE } from "@/lib/commandes";

export const dynamic = "force-dynamic";

const ACTIONS = new Set(["avancer", "reculer", "annuler", "retablir", "supprimer"]);

/** Mode édition : faire avancer (ou reculer) une commande d'une étape, l'annuler, la rétablir, la supprimer. */
export async function POST(req: Request) {
  let body: { code?: unknown; action?: unknown };
  try {
    body = (await req.json()) as { code?: unknown; action?: unknown };
  } catch {
    return reponse({ erreur: "Requête refusée." }, 400);
  }
  const code = typeof body.code === "string" ? body.code.toUpperCase() : "";
  const action = typeof body.action === "string" ? body.action : "";
  if (!FORMAT_CODE.test(code) || !ACTIONS.has(action)) return reponse({ erreur: "Requête refusée." }, 400);
  return avecEcriture(req, (etat) => {
    const c = etat.commandes.find((x) => x.code === code);
    if (!c) return { body: { erreur: "Introuvable." }, status: 404 };
    const now = Date.now();
    if (action === "avancer" && c.etape < DERNIERE) {
      c.etape += 1;
      c.journal = [...c.journal.slice(0, c.etape), now];
    } else if (action === "reculer" && c.etape > 0) {
      c.etape -= 1;
      c.journal = c.journal.slice(0, c.etape + 1);
    } else if (action === "annuler") c.annulee = true;
    else if (action === "retablir") c.annulee = false;
    else if (action === "supprimer") etat.commandes.splice(etat.commandes.indexOf(c), 1);
    return { body: { ok: true } };
  });
}
