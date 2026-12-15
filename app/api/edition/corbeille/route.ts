import { avecEcriture, secrets } from "@/lib/edit/http";
import { COOKIE_CORBEILLE, DUREE_CORBEILLE, ticketCorbeille } from "@/lib/corbeille";

export const dynamic = "force-dynamic";

/**
 * Ouvre la corbeille (l'ancien UI) : la session d'édition et son jeton sont exigés (le jeton vient de la page de
 * connexion administrateur, juste avant). Pose le ticket signé de 20 minutes (lib/corbeille.ts).
 */
export async function POST(req: Request) {
  const res = await avecEcriture(req, () => ({ body: { ok: true } }));
  if (res.status !== 200) return res;
  const fin = Date.now() + DUREE_CORBEILLE;
  const secure = new URL(req.url).protocol === "https:" ? "; Secure" : "";
  const valeur = await ticketCorbeille(fin, secrets().session);
  res.headers.append("set-cookie", `${COOKIE_CORBEILLE}=${valeur}; Path=/; Expires=${new Date(fin).toUTCString()}; HttpOnly; SameSite=Strict${secure}`);
  return res;
}
