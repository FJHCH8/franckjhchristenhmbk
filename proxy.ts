import { NextResponse, type NextRequest } from "next/server";
import { enMaintenance } from "@/lib/maintenance";
import { COOKIE_BAN, FORMAT_NUMERO, nouveauNumero } from "@/lib/bannis";

/** Les pages fermées pendant la maintenance (elles renvoient vers l'accueil, où est Teodor). */
const FERMEES = ["/projets", "/qui-suis-je", "/etoiles", "/bienvenue", "/edition", "/outils"];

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
/**
 * Essai (décembre 2026) : pour que Franck voie la page de ban sur son iPhone, chaque iPhone est banni pendant
 * 3 minutes à sa première visite, puis le site s'ouvre normalement. Un cookie note la fin de l'essai : l'iPhone
 * n'est banni qu'une fois. L'essai s'arrête de lui-même à FIN_ESSAI.
 */
const FIN_ESSAI = Date.parse("2026-12-08T15:00:00Z");
const DUREE_ESSAI = 3 * 60 * 1000;
const COOKIE_ESSAI = "fjhc-ban-essai";

export function proxy(request: NextRequest) {
  const chemin = request.nextUrl.pathname;
  // un banni le reste : même s'il revient déguisé (mode ordinateur, autre navigateur), son numéro de dossier le suit
  const dossier = request.cookies.get(COOKIE_BAN)?.value ?? "";
  const deja = FORMAT_NUMERO.test(dossier);
  const maintenant = Date.now();
  const iphone = maintenant < FIN_ESSAI && /iPhone/.test(request.headers.get("user-agent") ?? "") && !android(request);
  if (iphone) {
    const fin = Number(request.cookies.get(COOKIE_ESSAI)?.value);
    if (!fin || maintenant < fin) {
      const res = chemin === "/banni" ? NextResponse.next() : NextResponse.rewrite(new URL("/banni", request.url));
      const secure = request.nextUrl.protocol === "https:";
      const finEssai = fin || maintenant + DUREE_ESSAI;
      // le n° de dossier de l'essai disparaît avec l'essai ; la fin de l'essai, elle, est gardée (un seul essai par iPhone)
      res.cookies.set(COOKIE_BAN, deja ? dossier : nouveauNumero(), { path: "/", expires: new Date(finEssai), sameSite: "lax", secure });
      if (!fin) res.cookies.set(COOKIE_ESSAI, String(finEssai), { path: "/", maxAge: 400 * 24 * 3600, sameSite: "lax", secure });
      return res;
    }
  }
  if (android(request) || (deja && !iphone)) {
    const res = chemin === "/banni" ? NextResponse.next() : NextResponse.rewrite(new URL("/banni", request.url));
    // le cookie est lu par la page (numéro affiché sur la fiche), il n'est donc pas httpOnly ; 400 jours (le plus long permis)
    res.cookies.set(COOKIE_BAN, deja ? dossier : nouveauNumero(), { path: "/", maxAge: 400 * 24 * 3600, sameSite: "lax", secure: request.nextUrl.protocol === "https:" });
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
