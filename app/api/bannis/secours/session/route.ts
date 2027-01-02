import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_BAN, FORMAT_NUMERO, noterEvenement } from "@/lib/bannis";
import { origineOk } from "@/lib/edit/http";
import { COOKIE_SCEAU, lireSceau } from "@/lib/sanctions";
import { pageAutorisee } from "@/lib/pagesSecours";
import { COOKIE_PASSE, COOKIE_SESSION, fermerSession, lirePasse, pageInterdite } from "@/lib/secours";

export const dynamic = "force-dynamic";

function json(body: unknown, status = 200) {
  const res = NextResponse.json(body, { status });
  res.headers.set("cache-control", "no-store");
  res.headers.set("x-robots-tag", "noindex, nofollow");
  return res;
}
const PAUSE = "Le stockage du site est en pause : réessayez plus tard.";
/** La session est finie : le laissez-passer et le témoin s'effacent. */
function sansSession(res: NextResponse) {
  for (const nom of [COOKIE_PASSE, COOKIE_SESSION]) res.cookies.set(nom, "", { path: "/", maxAge: 0 });
  return res;
}

/**
 * La session d'un compte temporaire (code de secours), vue par le visiteur :
 *  — « lire » : nom, identifiant, photo, pages permises, fin (badge du site, page « Accès limité ») ;
 *  — « sortie » : se déconnecter (la session se ferme sur le serveur) ;
 *  — « hors » : la page « Accès limité » s'est ouverte à la place d'une page interdite. Première fois : averti.
 *    Deuxième fois : la session est fermée et bannie (lib/secours.ts, pageInterdite), le dossier le note.
 * La page interdite est bloquée par proxy.ts dans tous les cas : ce compte ne fait que tirer la conséquence.
 * Stockage en panne : la session n'est pas finie pour autant, ses cookies restent.
 */
export async function POST(req: Request) {
  if (!origineOk(req)) return json({ erreur: "Requête refusée." }, 403);
  let b: { action?: unknown; chemin?: unknown };
  try {
    b = (await req.json()) as typeof b;
  } catch {
    return json({ erreur: "Requête refusée." }, 400);
  }
  const jar = await cookies();
  const lu = lireSceau(jar.get(COOKIE_SCEAU)?.value)?.n ?? jar.get(COOKIE_BAN)?.value ?? "";
  const passe = FORMAT_NUMERO.test(lu) ? await lirePasse(jar.get(COOKIE_PASSE)?.value, lu).catch(() => "panne" as const) : null;
  if (passe === "panne") return b.action === "sortie" ? sansSession(json({ ok: true, ferme: true })) : json({ ok: false, erreur: PAUSE }, 503);
  if (!passe) return jar.get(COOKIE_SESSION) || jar.get(COOKIE_PASSE) ? sansSession(json({ ok: false })) : json({ ok: false });
  const { code, sid, session } = passe;
  const info = { nom: code.nom, identifiant: code.identifiant, photo: code.photo ?? "", pages: code.pages, fin: code.expire, debut: session.debut };

  if (b.action === "lire") return json({ ok: true, ...info, avert: session.avert });

  if (b.action === "sortie") {
    // (en panne, la session reste ouverte au registre, mais ce navigateur n'a plus son laissez-passer)
    await fermerSession(code.id, sid).catch(() => null);
    return sansSession(json({ ok: true, ferme: true }));
  }

  if (b.action === "hors") {
    const chemin = typeof b.chemin === "string" ? b.chemin.slice(0, 200) : "";
    // seule une vraie page interdite compte (pas l'accueil, la page de ban, ni une page permise)
    const compte = /^\/[a-z0-9/_-]+$/i.test(chemin) && !["/banni", "/acces-limite", "/entree"].includes(chemin) && !pageAutorisee(code.pages, chemin);
    if (!compte) return json({ ok: true, etat: "info", ...info, avert: session.avert });
    const verdict = await pageInterdite(code.id, sid).catch(() => "averti" as const);
    // fermée entre-temps (ailleurs, ou par Franck)
    if (!verdict) return sansSession(json({ ok: false }));
    if (verdict === "bannie") {
      await noterEvenement(lu, "intrusion").catch(() => null);
      return sansSession(json({ ok: true, etat: "bannie" }));
    }
    return json({ ok: true, etat: "averti", ...info, avert: 1 });
  }
  return json({ erreur: "Requête refusée." }, 400);
}
