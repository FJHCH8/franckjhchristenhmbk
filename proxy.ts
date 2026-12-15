import { NextResponse, type NextRequest } from "next/server";
import { enMaintenance } from "@/lib/maintenance";
import { COOKIE_BAN, COOKIE_CAUSE, COOKIE_GRACIE, FORMAT_NUMERO, estCause, estLeve, lireDossier, nouveauNumero } from "@/lib/bannis";
import { COOKIE_LEVE, DUREE_LEVEE, jetonLevee } from "@/lib/levee";
import { COOKIE_PASSE, lirePasse } from "@/lib/secours";
import { pageAutorisee } from "@/lib/pagesSecours";
import { COOKIE_ACCORD, accordValide } from "@/lib/accord";
import { COOKIE_CORBEILLE, UI_ANCIEN, ticketValide } from "@/lib/corbeille";
import { moteurVerifie } from "@/lib/moteurs";
import { estAndroid } from "@/lib/android";
import { COOKIE_TACTILE, estOrdinateur } from "@/lib/ordinateur";
import { FICHIERS, porteFichier } from "@/lib/fichiers";
import { COOKIE_SCEAU, PIEGE, SCANNER, connexionDe, effacer, estRobot, marquerBan, marquerOmbre, sceau, statut } from "@/lib/sanctions";

/** Les pages fermées pendant la maintenance (elles renvoient vers l'accueil, où est Teodor). */
const FERMEES = ["/projets", "/qui-suis-je", "/etoiles", "/bienvenue", "/edition", "/outils", "/pulpys"];

/**
 * Les adresses d'administration que seul un pirate essaie (le site n'en a aucune : le mode édition est dans les
 * paramètres, derrière Google Authenticator). Les sonder est une tentative de piratage : ban.
 */
const SONDE = /^\/(?:admin|administrateur|administrator|administration|login|signin|connexion|backend|backoffice|dashboard|cpanel|panel|console|manager|user\/login|api\/admin|graphql|\.well-known\/(?:admin|login))(?:\/|$)/i;

/** Les adresses IP bannies : variable d'environnement BAN_IPS sur Vercel, séparées par des virgules. */
function ipBannie(ip: string) {
  const liste = (process.env.BAN_IPS ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  return !!ip && liste.includes(ip);
}

/** l'écran d'entrée ne doit jamais rester en cache à la place d'une page */
const sansCache = (res: NextResponse) => {
  res.headers.set("cache-control", "private, no-store");
  return res;
};

/** La page qui remplace une page interdite pour un compte temporaire (code de secours). */
const LIMITE = "/acces-limite";

const introuvable = () => new NextResponse("Not Found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" } });

/** Le site ouvert (pas de ban) : l'écran d'entrée tant que l'accord manque, la maintenance, sinon la page. */
async function pageOuverte(request: NextRequest, chemin: string, c: ReturnType<typeof connexionDe>) {
  if (chemin === "/banni" || chemin.startsWith("/banni/") || chemin === LIMITE) return NextResponse.redirect(new URL("/", request.url), 307);
  // l'entrée : pas d'accord, pas de site
  const accord = accordValide(request.cookies.get(COOKIE_ACCORD)?.value);
  if (chemin === "/entree" || chemin.startsWith("/entree/")) return accord ? NextResponse.redirect(new URL("/", request.url), 307) : sansCache(NextResponse.next());
  if (!accord && !(await moteurVerifie(c.ip, c.ua))) return sansCache(NextResponse.rewrite(new URL("/entree", request.url)));
  if (enMaintenance() && FERMEES.some((f) => chemin === f || chemin.startsWith(`${f}/`))) return NextResponse.redirect(new URL("/", request.url), 307);
  // la corbeille du mode édition (l'ancien UI) : seulement avec le ticket posé après la connexion administrateur
  const ancien = request.nextUrl.searchParams.get("ui") === UI_ANCIEN;
  if (chemin === "/corbeille" || chemin.startsWith("/corbeille/") || ancien) {
    const ok = await ticketValide(request.cookies.get(COOKIE_CORBEILLE)?.value, process.env.EDIT_SESSION_SECRET?.trim());
    if (!ok) {
      const sans = new URL(chemin.startsWith("/corbeille") ? "/" : request.url, request.url);
      sans.searchParams.delete("ui");
      return NextResponse.redirect(sans, 307);
    }
    return sansCache(NextResponse.next());
  }
  return NextResponse.next();
}

/**
 * 1. Les scanners de failles (/.env, /wp-login.php…) et les robots qui suivent le lien piège passent dans l'ombre
 *    (lib/sanctions.ts) et reçoivent une page introuvable. Les aspirateurs et navigateurs pilotés aussi, mais ils
 *    voient le site normalement : seul ce qu'ils envoient est ignoré.
 * 2. Un banni le reste. Il est reconnu par, au choix : son cookie de dossier, le sceau signé (cookie que la page ne
 *    peut ni lire ni effacer), ou la marque de son appareil dans le registre (s'il a tout effacé). Les cookies sont
 *    alors reposés pour 400 jours. Android et les adresses de BAN_IPS sont bannis d'office ; les ordinateurs sont
 *    fermés d'office (Spirit Security : la page de ban devient la page Spirit Security, lib/ordinateur.ts).
 *    Un ban se lève par la pharmacie de la page de ban (code Google Authenticator de Franck), en mode édition
 *    (page « Bans »), ou quand sa durée est passée : le dossier (lib/bannis.ts) est alors marqué levé. Un visiteur
 *    levé dont le navigateur remet un vieux cookie de ban n'est pas rebanni : ses cookies sont effacés, et le
 *    cookie fjhc-gracie (n° du dossier levé) dit au garde du navigateur d'effacer sa copie. Si Franck rebannit
 *    ce dossier, fjhc-gracie le ramène sur la page de ban.
 * 3. L'entrée : tant que le visiteur n'a pas accepté les lois et les cookies (cookie signé, lib/accord.ts), toute
 *    page est remplacée par l'écran d'entrée (/entree) — l'adresse ne change pas, la page demandée s'ouvre une fois
 *    l'accord donné. Seuls les moteurs de recherche vérifiés (lib/moteurs.ts) passent sans accord.
 * 4. Pendant la maintenance, les pages du site renvoient vers l'accueil (Teodor).
 * 5. Les fichiers de public/ (images, sons, vidéos) ne passent que pour une page du site, sans ordinateur fermé, sans
 *    ban, et avec l'accord (lib/fichiers.ts).
 */
export async function proxy(request: NextRequest) {
  const chemin = request.nextUrl.pathname;
  const c = connexionDe(request.headers);
  const s = await statut(c, (n) => request.cookies.get(n)?.value);

  if (!s.leve) {
    if (SCANNER.test(chemin)) {
      await marquerOmbre(c, "scanner");
      return introuvable();
    }
    if (chemin === PIEGE) {
      await marquerOmbre(c, "piege");
      return introuvable();
    }
    if (!s.ombre && estRobot(c.ua)) await marquerOmbre(c, "robot");
  } else if (SCANNER.test(chemin) || chemin === PIEGE) return introuvable();

  // les fichiers du site (images, sons, vidéos…) : la porte de lib/fichiers.ts
  if (FICHIERS.test(chemin)) return porteFichier(request, c, s, ipBannie(c.ip));

  const lu = request.cookies.get(COOKIE_BAN)?.value ?? "";
  const causeLue = request.cookies.get(COOKIE_CAUSE)?.value?.split(".")[0];
  const gracie = request.cookies.get(COOKIE_GRACIE)?.value ?? "";
  const secure = request.nextUrl.protocol === "https:";
  // le dossier : d'abord celui du sceau (signé), puis le cookie, puis la marque du registre.
  // Après une levée, seul un nouveau sceau compte : un vieux cookie remis par le navigateur ne rebannit pas.
  let dossier = s.ban?.n ?? (!s.leve && FORMAT_NUMERO.test(lu) ? lu : "");
  // Spirit Security : un ordinateur reste dehors ; un appareil fermé comme « ordinateur » qui n'en est pas un (un iPad
  // reconnu à son écran tactile) est libéré : ses cookies de ban s'effacent
  const ordinateur = estOrdinateur(request.headers, request.cookies.get(COOKIE_TACTILE)?.value === "1");
  const libere = !ordinateur && dossier !== "" && (s.ban?.c ?? causeLue) === "ordinateur";
  if (libere) dossier = "";
  let fiche = dossier ? await lireDossier(dossier, true).catch(() => null) : null;
  // levé par Franck (pharmacie, édition) ou arrivé au bout de sa durée : le ban ne tient plus
  let gracier = s.leve && FORMAT_NUMERO.test(lu) && lu !== s.ban?.n ? lu : "";
  let leveIci = false;
  if (dossier && estLeve(fiche)) {
    gracier = dossier;
    leveIci = true;
    dossier = "";
    fiche = null;
  }
  // Franck a rebanni un dossier levé : le visiteur porte encore son n° (fjhc-gracie)
  let rebanni = false;
  if (!dossier && FORMAT_NUMERO.test(gracie) && gracie !== gracier) {
    const g = await lireDossier(gracie).catch(() => null);
    if (g?.rebanni && !estLeve(g)) {
      dossier = gracie;
      fiche = g;
      rebanni = true;
    }
  }
  // les causes qui durent tant qu'elles sont là : l'adresse IP, l'Android, l'ordinateur (sauf si Franck a levé le ban) ;
  // et la sonde d'une adresse d'administration, qui condamne même un visiteur levé
  const sonde = SONDE.test(chemin);
  const imposee = sonde ? "piratage" : s.leve || leveIci ? null : ipBannie(c.ip) ? "ip" : estAndroid(request.headers) ? "android" : ordinateur ? "ordinateur" : null;
  if (!imposee && !dossier) {
    const res = await pageOuverte(request, chemin, c);
    if (libere) for (const nom of [COOKIE_BAN, COOKIE_CAUSE, COOKIE_SCEAU]) res.cookies.set(nom, "", { path: "/", maxAge: 0, sameSite: "lax", secure });
    if (!gracier) return res;
    // la levée se termine ici : plus de cookies de ban, la marque de l'appareil s'efface, et le n° levé est gardé
    const options = { path: "/", sameSite: "lax" as const, secure };
    for (const nom of [COOKIE_BAN, COOKIE_CAUSE, COOKIE_SCEAU]) res.cookies.set(nom, "", { ...options, maxAge: 0 });
    res.cookies.set(COOKIE_GRACIE, gracier, { ...options, maxAge: 400 * 24 * 3600 });
    const secret = process.env.EDIT_SESSION_SECRET?.trim();
    if (leveIci && !s.leve && secret) {
      const fin = Date.now() + DUREE_LEVEE;
      res.cookies.set(COOKIE_LEVE, await jetonLevee(fin, secret), { ...options, expires: new Date(fin), httpOnly: true });
    }
    if (leveIci) await effacer(c);
    return res;
  }

  // un Android sans dossier (nouveau) n'est pas banni d'office : il voit d'abord l'écran d'entrée et ses lois,
  // dont « Pas d'Android » ; quel que soit son choix, il est banni ensuite (components/teodor/Entree.tsx)
  if (imposee === "android" && !dossier && chemin !== "/banni" && !chemin.startsWith("/banni/")) {
    if (chemin === "/entree" || chemin.startsWith("/entree/")) return sansCache(NextResponse.next());
    return sansCache(NextResponse.rewrite(new URL("/entree", request.url)));
  }

  const numero = dossier || nouveauNumero();
  // la cause : celle qu'a choisie Franck (mode édition), sinon celle du ban
  const cause = sonde ? "piratage" : fiche?.motif ?? imposee ?? (s.ban?.c && estCause(s.ban.c) ? s.ban.c : estCause(causeLue) ? causeLue : "suspect");
  // un code de secours (pharmacie) ouvre au banni les pages que Franck a permises, le temps d'une session. Une autre
  // page est bloquée : « Accès limité » s'ouvre à sa place (averti la première fois ; la suivante, la session est
  // fermée et bannie). L'accueil interdit mène à la page de ban, qui propose les pages permises.
  const passe = !sonde && dossier ? await lirePasse(request.cookies.get(COOKIE_PASSE)?.value, numero).catch(() => null) : null;
  const permise = !!passe && chemin !== "/banni" && chemin !== LIMITE && pageAutorisee(passe.code.pages, chemin);
  const hors = !!passe && !permise && chemin !== "/banni" && chemin !== "/";
  // la page de ban sait tout de suite sa cause (ses cookies n'arrivent qu'à la visite suivante) : un ordinateur y voit
  // la page Spirit Security
  const entetes = new Headers(request.headers);
  entetes.set("x-fjhc-cause", cause);
  const res =
    chemin === "/banni"
      ? NextResponse.next({ request: { headers: entetes } })
      : permise
        ? NextResponse.next()
        : hors
          ? sansCache(chemin === LIMITE ? NextResponse.next() : NextResponse.rewrite(new URL(LIMITE, request.url)))
          : NextResponse.rewrite(new URL("/banni", request.url), { request: { headers: entetes } });
  if (sonde) for (const nom of [COOKIE_LEVE, COOKIE_GRACIE]) res.cookies.set(nom, "", { path: "/", maxAge: 0 });
  // tous les bans sont définitifs : les cookies sont reposés à chaque visite, pour 400 jours (le plus long permis).
  // Le n° et la cause sont lus par la page de ban (pas httpOnly) ; le sceau, lui, est hors de portée de la page.
  const options = { path: "/", maxAge: 400 * 24 * 3600, sameSite: "lax" as const, secure: request.nextUrl.protocol === "https:" };
  res.cookies.set(COOKIE_BAN, numero, options);
  res.cookies.set(COOKIE_CAUSE, cause, options);
  res.cookies.set(COOKIE_SCEAU, sceau(numero, cause), { ...options, httpOnly: true });
  // rebanni par Franck : la levée d'avant ne vaut plus
  if (rebanni) for (const nom of [COOKIE_LEVE, COOKIE_GRACIE]) res.cookies.set(nom, "", { path: "/", maxAge: 0 });
  // un ban de comportement s'attache aussi à l'appareil (Android et IP se repèrent seuls à chaque visite)
  if ((!imposee || sonde) && (!s.ban || rebanni || sonde) && (!s.leve || rebanni || sonde)) await marquerBan(c, numero, cause);
  return res;
}

export const config = {
  // toutes les pages, sauf les fichiers du site (scripts, images, polices…) et l'API ; plus les adresses des scanners
  matcher: [
    "/((?!_next/|api/|.*\\..*).*)",
    // les dossiers de fichiers de public/ (lib/fichiers.ts)
    "/(media|audio|radio|explorer|ecritures|connexion|fond|marks|spirit)/:path*",
    "/((?:\\.env|\\.git|\\.aws|\\.ssh|\\.htaccess|wp-|xmlrpc|phpmyadmin|cgi-bin|vendor/phpunit|server-status|owa/|autodiscover|.*\\.(?:php\\d?|asp|aspx|jsp|cgi|sql|bak|env)$).*)",
  ],
};
