import { NextResponse, type NextRequest } from "next/server";
import { enMaintenance } from "@/lib/maintenance";
import { COOKIE_BAN, COOKIE_CAUSE, FORMAT_NUMERO, estCause, nouveauNumero } from "@/lib/bannis";
import { COOKIE_ACCORD, accordValide } from "@/lib/accord";
import { moteurVerifie } from "@/lib/moteurs";
import { COOKIE_SCEAU, PIEGE, SCANNER, connexionDe, estRobot, marquerBan, marquerOmbre, sceau, statut } from "@/lib/sanctions";

/** Les pages fermées pendant la maintenance (elles renvoient vers l'accueil, où est Teodor). */
const FERMEES = ["/projets", "/qui-suis-je", "/etoiles", "/bienvenue", "/edition", "/outils", "/pulpys"];

/** Un téléphone ou une tablette Android ? (le navigateur le dit dans son « user-agent » et ses indices) */
function android(request: NextRequest) {
  const ua = request.headers.get("user-agent") ?? "";
  const plateforme = request.headers.get("sec-ch-ua-platform") ?? "";
  // les robots des moteurs de recherche se font passer pour un Android : on les laisse passer,
  // sinon Google indexerait la page « Dommage. » à la place du site
  if (/bot|crawler|spider|google|bing|yandex|duckduck|facebookexternalhit|embedly|preview/i.test(ua)) return false;
  return /android/i.test(ua) || /android/i.test(plateforme);
}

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

const introuvable = () => new NextResponse("Not Found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex" } });

/**
 * 1. Les scanners de failles (/.env, /wp-login.php…) et les robots qui suivent le lien piège passent dans l'ombre
 *    (lib/sanctions.ts) et reçoivent une page introuvable. Les aspirateurs et navigateurs pilotés aussi, mais ils
 *    voient le site normalement : seul ce qu'ils envoient est ignoré.
 * 2. Un banni le reste. Il est reconnu par, au choix : son cookie de dossier, le sceau signé (cookie que la page ne
 *    peut ni lire ni effacer), ou la marque de son appareil dans le registre (s'il a tout effacé). Les cookies sont
 *    alors reposés pour 400 jours. Android et les adresses de BAN_IPS sont bannis d'office.
 *    Seule la pharmacie de la page de ban (code Google Authenticator de Franck) lève un ban.
 * 3. L'entrée : tant que le visiteur n'a pas accepté les lois et les cookies (cookie signé, lib/accord.ts), toute
 *    page est remplacée par l'écran d'entrée (/entree) — l'adresse ne change pas, la page demandée s'ouvre une fois
 *    l'accord donné. Seuls les moteurs de recherche vérifiés (lib/moteurs.ts) passent sans accord.
 * 4. Pendant la maintenance, les pages du site renvoient vers l'accueil (Teodor).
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

  const lu = request.cookies.get(COOKIE_BAN)?.value ?? "";
  const causeLue = request.cookies.get(COOKIE_CAUSE)?.value?.split(".")[0];
  // les causes qui durent tant qu'elles sont là : l'adresse IP, l'Android
  const imposee = s.leve ? null : ipBannie(c.ip) ? "ip" : android(request) ? "android" : null;
  // le dossier : d'abord celui du sceau (signé), puis le cookie, puis la marque du registre
  const dossier = s.ban?.n ?? (FORMAT_NUMERO.test(lu) ? lu : "");
  if (!imposee && !dossier) {
    if (chemin === "/banni" || chemin.startsWith("/banni/")) return NextResponse.redirect(new URL("/", request.url), 307);
    // l'entrée : pas d'accord, pas de site
    const accord = accordValide(request.cookies.get(COOKIE_ACCORD)?.value);
    if (chemin === "/entree" || chemin.startsWith("/entree/")) return accord ? NextResponse.redirect(new URL("/", request.url), 307) : sansCache(NextResponse.next());
    if (!accord && !(await moteurVerifie(c.ip, c.ua))) return sansCache(NextResponse.rewrite(new URL("/entree", request.url)));
    if (enMaintenance() && FERMEES.some((f) => chemin === f || chemin.startsWith(`${f}/`))) return NextResponse.redirect(new URL("/", request.url), 307);
    return NextResponse.next();
  }

  const numero = dossier || nouveauNumero();
  const cause = imposee ?? (s.ban?.c && estCause(s.ban.c) ? s.ban.c : estCause(causeLue) ? causeLue : "suspect");
  const res = chemin === "/banni" ? NextResponse.next() : NextResponse.rewrite(new URL("/banni", request.url));
  // tous les bans sont définitifs : les cookies sont reposés à chaque visite, pour 400 jours (le plus long permis).
  // Le n° et la cause sont lus par la page de ban (pas httpOnly) ; le sceau, lui, est hors de portée de la page.
  const options = { path: "/", maxAge: 400 * 24 * 3600, sameSite: "lax" as const, secure: request.nextUrl.protocol === "https:" };
  res.cookies.set(COOKIE_BAN, numero, options);
  res.cookies.set(COOKIE_CAUSE, cause, options);
  res.cookies.set(COOKIE_SCEAU, sceau(numero, cause), { ...options, httpOnly: true });
  // un ban de comportement s'attache aussi à l'appareil (Android et IP se repèrent seuls à chaque visite)
  if (!imposee && !s.ban && !s.leve) await marquerBan(c, numero, cause);
  return res;
}

export const config = {
  // toutes les pages, sauf les fichiers du site (scripts, images, polices…) et l'API ; plus les adresses des scanners
  matcher: [
    "/((?!_next/|api/|.*\\..*).*)",
    "/((?:\\.env|\\.git|\\.aws|\\.ssh|\\.htaccess|wp-|xmlrpc|phpmyadmin|cgi-bin|vendor/phpunit|server-status|owa/|autodiscover|.*\\.(?:php\\d?|asp|aspx|jsp|cgi|sql|bak|env)$).*)",
  ],
};
