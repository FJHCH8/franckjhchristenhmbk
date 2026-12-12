"use client";

/**
 * Le langage des génériques des années 80, le même que l'ouverture du site (useIdent) :
 * — ce qui arrive est d'abord chauffé à blanc, puis refroidit (blanc → jaune → orange → sa couleur) ;
 * — un bloc entre en tranches horizontales, une sur deux par la gauche, les autres par la droite,
 *   puis les tranches se rejoignent ;
 * — rien ne rebondit, rien ne grossit : des glissements nets.
 * Tout se joue avec l'API Web Animations : sequence.ts mesure ces animations comme les autres.
 */

const reduit = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const eo = (x: number) => 1 - Math.pow(1 - x, 3);
const borne = (x: number) => Math.max(0, Math.min(1, x));

/**
 * La découpe d'un bloc en n tranches : la tranche i est découverte sur la fraction p[i] de sa largeur,
 * depuis la gauche (i pair) ou depuis la droite (i impair). Un seul polygone, toujours du même nombre
 * de sommets : le navigateur sait l'interpoler d'une image à l'autre.
 */
function decoupe(p: number[]) {
  const n = p.length;
  const droite: string[] = [];
  const gauche: string[] = [];
  for (let i = 0; i < n; i++) {
    const y0 = ((i / n) * 100).toFixed(2), y1 = (((i + 1) / n) * 100).toFixed(2);
    const a = i % 2 ? (1 - p[i]!) * 100 : 0;
    const b = i % 2 ? 100 : p[i]! * 100;
    droite.push(`${b.toFixed(2)}% ${y0}%`, `${b.toFixed(2)}% ${y1}%`);
    gauche.unshift(`${a.toFixed(2)}% ${y0}%`, `${a.toFixed(2)}% ${y1}%`);
  }
  // la gauche est parcourue de bas en haut : ses deux points par tranche s'inversent
  for (let i = 0; i < gauche.length; i += 2) [gauche[i], gauche[i + 1]] = [gauche[i + 1]!, gauche[i]!];
  return `polygon(${[...droite, ...gauche].join(", ")})`;
}

/** Le refroidissement : blanc incandescent, jaune, orange, puis la couleur d'origine (filtre CSS). */
const CHAUD: Keyframe[] = [
  { filter: "brightness(2.4) saturate(0)", offset: 0 },
  { filter: "sepia(1) saturate(3.2) hue-rotate(-8deg) brightness(1.5)", offset: 0.2 },
  { filter: "sepia(1) saturate(4.5) hue-rotate(-28deg) brightness(1.1)", offset: 0.42 },
  { filter: "sepia(0) saturate(1) hue-rotate(0deg) brightness(1)", offset: 1 },
];

type Options = { n?: number; duree?: number; delai?: number; chaud?: boolean; decalage?: number };

/** Un bloc entre en tranches alternées, chauffé à blanc, puis refroidit. Renvoie la durée totale (ms). */
export function tranches(el: HTMLElement | null | undefined, { n, duree = 620, delai = 0, chaud = true, decalage = 0.45 }: Options = {}) {
  if (!el || reduit() || !el.animate) return 0;
  const h = el.getBoundingClientRect().height || 200;
  const nb = n ?? Math.max(5, Math.min(14, Math.round(h / 34)));
  const K = 12;
  const images: Keyframe[] = [];
  for (let k = 0; k <= K; k++) {
    const u = k / K;
    const p = Array.from({ length: nb }, (_, i) => eo(borne((u * (1 + decalage) - (decalage * i) / Math.max(1, nb - 1)))));
    images.push({ clipPath: decoupe(p), offset: u });
  }
  // une fois posé, le bloc n'est plus découpé du tout (rien ne doit rester rogné : ombres, débords)
  const a = el.animate(images, { duration: duree, delay: delai, easing: "linear", fill: "backwards" });
  a.addEventListener("finish", () => a.cancel());
  if (chaud) {
    const c = el.animate(CHAUD, { duration: duree + 380, delay: delai, easing: "ease-out", fill: "backwards" });
    c.addEventListener("finish", () => c.cancel());
  }
  return delai + duree + (chaud ? 380 : 0);
}

/** Les blocs qui entrent en tranches quand leur pas arrive (sequence.ts) ou quand on les fait défiler jusqu'à eux. */
export const EN_TRANCHES = [
  ".x-hero-fond",
  ".c-tile",
  ".c-ciel-carte",
  ".c-partie",
  ".x-section",
  ".c-pts",
  ".c-proj-ecran",
  ".c-pt-face",
].join(", ");

/** Joue l'entrée 80's d'un élément s'il en a une. */
export function entree80(el: Element) {
  if (!(el instanceof HTMLElement)) return;
  if (el.matches(EN_TRANCHES)) tranches(el, { chaud: !el.matches(".x-section, .c-partie") });
  else if (el.matches(".x-hero-t, .c-titre-sec, .c-tags")) tranches(el, { chaud: true, n: 6, duree: 520 });
}
