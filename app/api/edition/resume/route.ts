import { readCookie, readSessionToken } from "@/lib/edit/securite";
import { reponse, secrets } from "@/lib/edit/http";
import { readEtat } from "@/lib/etoiles/etat";
import { estLeve, tousLesDossiers } from "@/lib/bannis";

export const dynamic = "force-dynamic";

/** Le tableau du mode édition : ce qui attend Franck (commandes, avis, bans), et quand la session se ferme. */
export async function GET(req: Request) {
  const { session } = secrets();
  const payload = session ? readSessionToken(readCookie(req.headers.get("cookie")), session) : null;
  if (!payload) return reponse({ ok: false });
  const etat = await readEtat();
  const row = etat.sessions[payload.sid];
  if (!row || row.exp <= Date.now()) return reponse({ ok: false });
  const dossiers = await tousLesDossiers().catch(() => []);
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
    etoiles: { citations: etat.etoiles.filter((e) => e.genre !== "projet").length, projets: etat.etoiles.filter((e) => e.genre === "projet").length },
  });
}
