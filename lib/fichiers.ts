/**
 * La porte des fichiers du site (public/ : images, sons, vidéos, polices d'écritures…).
 *
 * Avant, proxy.ts laissait passer toute adresse qui contient un point : n'importe quel ordinateur, ou n'importe qui
 * sans accord, pouvait demander /media/franck.jpg ou /audio/nostalgia.mp3 en direct. Maintenant les dossiers de
 * FICHIERS passent par le proxy, qui applique les lois (« Pas d'ordinateur », « Pas de copie », ban, accord) :
 *  1. un moteur de recherche vérifié (DNS inverse : lib/moteurs.ts) passe ; un robot d'IA, un aspirateur ou un navigateur
 *     piloté (estRobot : lib/sanctions.ts) n'a aucun fichier ;
 *  2. sinon la demande doit venir d'une page du site : Sec-Fetch-Site « same-origin » et une destination d'élément
 *     (image, son, vidéo, police, style, requête de la page). Une adresse tapée, un lien venu d'ailleurs, un
 *     « ouvrir dans un onglet » (destination « document ») : introuvable. Un navigateur trop ancien pour envoyer
 *     Sec-Fetch-* doit au moins envoyer un Referer du même site ;
 *  3. les fichiers LIBRES (ce que les écrans d'entrée, de ban et Spirit Security affichent avant l'accord) passent ;
 *  4. tous les autres : ni ordinateur fermé, ni banni, et l'accord des lois donné (cookie signé : lib/accord.ts).
 * Un laissez-passer de secours (pharmacie) ou un ban levé par Franck ouvre comme à la page.
 * Une page demande des dizaines de fichiers : tout ce qui se décide avec les en-têtes et les cookies passe d'abord, et
 * le registre des sanctions (l'appareil marqué qui a tout effacé) se lit en dernier, dans la copie en mémoire.
 * Réponse refusée : 404 « Not Found » (le fichier a l'air de ne pas exister), noindex.
 * Limite : un en-tête Sec-Fetch-* se falsifie depuis un programme ; et un fichier lu par un navigateur autorisé
 * ne peut pas être rendu impossible à enregistrer (capture, enregistrement d'écran).
 */
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_ACCORD, accordValide } from "@/lib/accord";
import { FORMAT_NUMERO, COOKIE_BAN } from "@/lib/bannis";
import { estAndroid } from "@/lib/android";
import { moteurVerifie } from "@/lib/moteurs";
import { COOKIE_TACTILE, estOrdinateur } from "@/lib/ordinateur";
import { COOKIE_PASSE, lirePasse } from "@/lib/secours";
import { AGE_FICHIER, COOKIE_SCEAU, estRobot, leveSignee, lireSceau, statut, type Connexion } from "@/lib/sanctions";

/** Les dossiers de public/ qui passent par la porte (voir aussi config.matcher de proxy.ts). */
export const FICHIERS = /^\/(?:media|audio|radio|explorer|ecritures|connexion|fond|marks|spirit)\//;

/** Ce que l'écran d'entrée, la page de ban et Spirit Security affichent avant tout accord : le reste exige l'accord. */
const LIBRES = [/^\/(?:connexion|marks|ecritures|spirit)\//, /^\/audio\/(?:helsalanis\.mp3|alerte-404\.wav)$/];

/** Les destinations d'un fichier demandé par une page (jamais « document », « iframe », « embed », « object »). */
const DESTINATIONS = new Set(["image", "audio", "video", "font", "style", "empty", "track"]);

export const CACHE_FICHIER = "private, max-age=3600";

const introuvable = () =>
  new NextResponse("Not Found", {
    status: 404,
    headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex, noimageindex, noai, noimageai", "cache-control": "private, no-store" },
  });

/** La demande vient-elle d'une page du site (et non d'une adresse tapée, d'un autre site ou d'un lien direct) ? */
export function demandeDeLaPage(h: Headers, hote: string) {
  const site = h.get("sec-fetch-site");
  if (site !== null) return site === "same-origin" && DESTINATIONS.has((h.get("sec-fetch-dest") ?? "").toLowerCase());
  const origine = h.get("referer") ?? h.get("origin") ?? "";
  try {
    return new URL(origine).host === hote;
  } catch {
    return false;
  }
}

/** Un ban levé par Franck, ou un laissez-passer de secours valide : l'ordinateur et le ban ne comptent plus. */
export async function ouvertParFranck(c: Connexion, cookie: (nom: string) => string | undefined) {
  if (await leveSignee(cookie)) return true;
  const passe = cookie(COOKIE_PASSE);
  if (!passe) return false;
  const numero = (await statut(c, cookie, AGE_FICHIER, true)).ban?.n ?? cookie(COOKIE_BAN) ?? "";
  return FORMAT_NUMERO.test(numero) && !!(await lirePasse(passe, numero).catch(() => null));
}

/** Les en-têtes d'un fichier rendu : pas de copie partagée, pas d'intégration ailleurs, pas d'indexation. */
function marquer(res: NextResponse) {
  res.headers.set("cache-control", CACHE_FICHIER);
  res.headers.set("cross-origin-resource-policy", "same-origin");
  res.headers.set("x-robots-tag", "noindex, noimageindex, noai, noimageai");
  return res;
}

export async function porteFichier(request: NextRequest, c: Connexion, ipBannie: boolean) {
  const chemin = request.nextUrl.pathname;
  const cookie = (nom: string) => request.cookies.get(nom)?.value;
  if (await moteurVerifie(c.ip, c.ua)) return marquer(NextResponse.next());
  // les robots d'IA, les aspirateurs et les navigateurs pilotés (lib/sanctions.ts) n'ont aucun fichier
  if (estRobot(c.ua)) return introuvable();
  if (!demandeDeLaPage(request.headers, request.nextUrl.host)) return introuvable();
  if (LIBRES.some((r) => r.test(chemin))) return marquer(NextResponse.next());
  if (await ouvertParFranck(c, cookie)) return marquer(NextResponse.next());
  if (estOrdinateur(request.headers, cookie(COOKIE_TACTILE) === "1")) return introuvable();
  if (lireSceau(cookie(COOKIE_SCEAU)) || FORMAT_NUMERO.test(cookie(COOKIE_BAN) ?? "") || ipBannie || estAndroid(request.headers)) return introuvable();
  if (!accordValide(cookie(COOKIE_ACCORD))) return introuvable();
  if ((await statut(c, cookie, AGE_FICHIER, true)).ban) return introuvable();
  return marquer(NextResponse.next());
}
