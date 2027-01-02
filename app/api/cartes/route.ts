import { accordDans } from "@/lib/accord";
import { carteDe, ligneCarte } from "@/lib/cartes";
import { saisieCarte } from "@/lib/commandes";
import { clientIp, origineOk, reponse, siPause, uneFois } from "@/lib/edit/http";
import { blocked, freshBucket, noteFail } from "@/lib/edit/securite";
import { blocageConnu, updateEtat } from "@/lib/etoiles/etat";
import { connexionDe, marquerOmbre, statutRequete } from "@/lib/sanctions";

export const dynamic = "force-dynamic";

/**
 * Une carte cadeau : POST { code } dit ce qu'il reste dessus. Rien n'est débité ici (c'est la commande qui débite,
 * app/api/commandes). Le code voyage dans le corps de la requête, jamais dans l'adresse, et n'est écrit nulle part.
 * Un code faux, une carte bloquée et une connexion dans l'ombre reçoivent la même réponse.
 */
export async function POST(req: Request) {
  if (!origineOk(req)) return reponse({ erreur: "Requête refusée." }, 403);
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return reponse({ erreur: "Requête refusée." }, 400);
  }
  const s = await statutRequete(req);
  if (s.ban || !accordDans(req)) return reponse({ erreur: "Requête refusée." }, 403);
  const code = typeof body.code === "string" ? saisieCarte(body.code.slice(0, 40)) : "";
  const cle = `carte:${clientIp(req)}`;
  const trop = () => reponse({ erreur: "Trop d’essais. Réessayez dans un quart d’heure." }, 429);
  if (blocageConnu(cle)) return trop();
  const chercher = uneFois(() => carteDe(code));
  let force = false;
  return updateEtat(async (etat) => {
    const now = Date.now();
    force = false;
    if (blocked(etat.ip[cle] ?? freshBucket(), now)) return trop();
    const carte = await chercher();
    const ligne = carte ? ligneCarte(etat, carte.id) : null;
    if (!carte || !ligne || ligne.bloquee || s.ombre) {
      // au plus 6 codes faux par quart d'heure depuis une même adresse ; au troisième blocage, l'ombre
      const bucket = (etat.ip[cle] ??= freshBucket());
      noteFail(bucket, now, 6);
      force = bucket.level >= 3;
      return reponse({ erreur: "Ce code de carte n’est pas bon." }, 404);
    }
    if (ligne.reste <= 0) return reponse({ erreur: "Cette carte est déjà utilisée." }, 409);
    return reponse({ ok: true, reste: ligne.reste });
  })
    .then((res) => {
      if (force && !s.ombre) void marquerOmbre(connexionDe(req.headers), "force-brute");
      return res;
    })
    .catch(siPause("Le stockage du site est en pause : la carte ne peut pas être vérifiée pour l’instant."));
}
