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
export function proxy(request: NextRequest) {
  const chemin = request.nextUrl.pathname;
  // un banni le reste : même s'il revient déguisé (mode ordinateur, autre navigateur), son numéro de dossier le suit
  const dossier = request.cookies.get(COOKIE_BAN)?.value ?? "";
  const deja = FORMAT_NUMERO.test(dossier);
  if (android(request) || deja) {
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
