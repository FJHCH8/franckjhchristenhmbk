import { NextResponse, type NextRequest } from "next/server";
import { enMaintenance } from "@/lib/maintenance";
import { COOKIE_BAN, COOKIE_CAUSE, FORMAT_NUMERO, nouveauNumero } from "@/lib/bannis";
import { COOKIE_LEVE, leveeValide } from "@/lib/levee";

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

/**
 * 1. Les visiteurs sur Android sont bannis : quelle que soit l'adresse, ils voient la page de ban. Ils reçoivent un
 *    numéro de dossier (cookie) qui les garde bannis même s'ils reviennent déguisés (voir lib/bannis.ts).
 * 2. Pendant la maintenance, les pages du site renvoient vers l'accueil (Teodor).
 * Les adresses qui n'existent pas gardent leur page d'erreur.
 */
/** L'adresse IP du visiteur (Vercel la donne en premier dans x-forwarded-for). */
function adresse(request: NextRequest) {
  return (request.headers.get("x-forwarded-for") ?? "").split(",")[0]!.trim() || request.headers.get("x-real-ip") || "";
}

/** Les adresses IP bannies : variable d'environnement BAN_IPS sur Vercel, séparées par des virgules. */
function ipBannie(request: NextRequest) {
  const liste = (process.env.BAN_IPS ?? "").split(",").map((x) => x.trim()).filter(Boolean);
  const ip = adresse(request);
  return !!ip && liste.includes(ip);
}

export async function proxy(request: NextRequest) {
  const chemin = request.nextUrl.pathname;
  // un banni le reste : même s'il revient déguisé (mode ordinateur, autre navigateur), son numéro de dossier le suit
  const dossier = request.cookies.get(COOKIE_BAN)?.value ?? "";
  const deja = FORMAT_NUMERO.test(dossier);
  // ban levé par Franck (bouton pharmacie, code Google Authenticator) : plus de ban Android ni IP
  const leve = await leveeValide(request.cookies.get(COOKIE_LEVE)?.value, process.env.EDIT_SESSION_SECRET?.trim());
  // les causes qui durent tant qu'elles sont là : l'adresse IP, l'Android (le cookie est rafraîchi à chaque visite)
  const cause = leve ? null : ipBannie(request) ? "ip" : android(request) ? "android" : null;
  if (cause || deja) {
    const res = chemin === "/banni" ? NextResponse.next() : NextResponse.rewrite(new URL("/banni", request.url));
    if (cause) {
      // les cookies sont lus par la page (numéro et cause sur la fiche), ils ne sont donc pas httpOnly ; 400 jours (le plus long permis)
      const options = { path: "/", maxAge: 400 * 24 * 3600, sameSite: "lax" as const, secure: request.nextUrl.protocol === "https:" };
      res.cookies.set(COOKIE_BAN, deja ? dossier : nouveauNumero(), options);
      res.cookies.set(COOKIE_CAUSE, cause, options);
    }
    // tous les bans sont définitifs : les cookies d'un dossier sont rafraîchis à chaque visite (400 jours de plus)
    else {
      const options = { path: "/", maxAge: 400 * 24 * 3600, sameSite: "lax" as const, secure: request.nextUrl.protocol === "https:" };
      res.cookies.set(COOKIE_BAN, dossier, options);
      const avant = request.cookies.get(COOKIE_CAUSE)?.value;
      if (avant) res.cookies.set(COOKIE_CAUSE, avant.split(".")[0]!, options);
    }
    return res;
  }
  if (chemin === "/banni" || chemin.startsWith("/banni/")) return NextResponse.redirect(new URL("/", request.url), 307);
  if (enMaintenance() && FERMEES.some((f) => chemin === f || chemin.startsWith(`${f}/`))) return NextResponse.redirect(new URL("/", request.url), 307);
  return NextResponse.next();
}

export const config = {
  // toutes les pages, sauf les fichiers du site (scripts, images, polices…) et l'API
  matcher: ["/((?!_next/|api/|.*\\..*).*)"],
};
