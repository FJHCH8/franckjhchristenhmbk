import { etatDeSession, refusForge, reponse, sessionDe, siPause } from "@/lib/edit/http";
import { estLeve, tousLesDossiers } from "@/lib/bannis";
import { codeValide, listeCodes } from "@/lib/secours";

export const dynamic = "force-dynamic";

/** Le tableau du mode édition : ce qui attend Franck (commandes, avis, bans, codes de secours), et quand la session se ferme. */
export async function GET(req: Request) {
  const { payload, forge } = sessionDe(req);
  if (forge) return refusForge(req);
  if (!payload) return reponse({ ok: false });
  const lu = await etatDeSession(payload.sid)
    // (des bans ou des codes illisibles ne se montrent jamais comme « zéro »)
    .then(async (s) => {
      if (!s) return null;
      const [dossiers, codes] = await Promise.all([tousLesDossiers(), listeCodes()]);
      return { ...s, dossiers, codes };
    })
    .catch(siPause("Le stockage du site est en pause : l’édition rouvrira à son retour."));
  if (lu instanceof Response) return lu;
  if (!lu) return reponse({ ok: false });
  const { etat, row, dossiers, codes } = lu;
  const now = Date.now();
  const leves = dossiers.filter((d) => estLeve(d, now)).length;
  const actives = etat.commandes.filter((c) => !c.annulee && c.etape < 5);
  return reponse({
    ok: true,
    jeton: row.jeton,
    expire: row.exp,
    commandes: { attente: actives.filter((c) => c.etape === 0).length, actives: actives.length, total: etat.commandes.length },
    avis: { attente: etat.avis.filter((a) => a.etat === "attente").length, publies: etat.avis.filter((a) => a.etat === "publie").length },
    bans: { actifs: dossiers.length - leves, leves },
    secours: { actifs: codes.filter((c) => codeValide({ ...c, hash: "", sel: "" }, now)).length, total: codes.length },
    etoiles: { citations: etat.etoiles.filter((e) => e.genre !== "projet").length, projets: etat.etoiles.filter((e) => e.genre === "projet").length },
  });
}
