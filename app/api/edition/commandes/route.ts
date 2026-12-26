import { avecEcriture, reponse } from "@/lib/edit/http";
import { auCentime, CARTES, ligneCarte } from "@/lib/cartes";
import { DERNIERE, FORMAT_CODE } from "@/lib/commandes";

export const dynamic = "force-dynamic";

const ACTIONS = new Set(["avancer", "reculer", "annuler", "retablir", "supprimer"]);

/**
 * Mode édition : faire avancer (ou reculer) une commande d'une étape, l'annuler, la rétablir, la supprimer.
 * Une commande annulée rend à la carte cadeau ce qu'elle avait payé (et le reprend si on la rétablit).
 * { action: "bloquer-carte" | "debloquer-carte", code: "01" } : une carte dont le code a fuité ne sert plus à rien.
 */
export async function POST(req: Request) {
  let body: { code?: unknown; action?: unknown };
  try {
    body = (await req.json()) as { code?: unknown; action?: unknown };
  } catch {
    return reponse({ erreur: "Requête refusée." }, 400);
  }
  const code = typeof body.code === "string" ? body.code.toUpperCase() : "";
  const action = typeof body.action === "string" ? body.action : "";
  if (action === "bloquer-carte" || action === "debloquer-carte") {
    if (!CARTES.some((c) => c.id === code)) return reponse({ erreur: "Introuvable." }, 404);
    return avecEcriture(req, (etat) => {
      ligneCarte(etat, code).bloquee = action === "bloquer-carte";
      return { body: { ok: true } };
    });
  }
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
    } else if (action === "annuler") {
      if (c.carte && !c.annulee) {
        const ligne = ligneCarte(etat, c.carte.id);
        ligne.reste = auCentime(ligne.reste + c.carte.montant);
        ligne.usages.push({ t: now, montant: -c.carte.montant, numero: c.numero });
      }
      c.annulee = true;
    } else if (action === "retablir") {
      if (c.carte && c.annulee) {
        const ligne = ligneCarte(etat, c.carte.id);
        if (ligne.reste < c.carte.montant) return { body: { erreur: "Il ne reste plus assez sur la carte cadeau." }, status: 409 };
        ligne.reste = auCentime(ligne.reste - c.carte.montant);
        ligne.usages.push({ t: now, montant: c.carte.montant, numero: c.numero });
      }
      c.annulee = false;
    }
    else if (action === "supprimer") etat.commandes.splice(etat.commandes.indexOf(c), 1);
    return { body: { ok: true } };
  });
}
