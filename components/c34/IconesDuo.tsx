/**
 * Les icônes des articles du Pulpys Store, en deux tons (dessin plein + détail clair), sur une grille de 64.
 * Chaque article a sa couleur ; la troisième couleur (f) est celle du fond, pour les découpes (l'objectif, les points…).
 * Sur une vignette de couleur, on passe blanc = true : l'icône devient blanche et ses détails prennent la couleur.
 */
import type { CSSProperties } from "react";
import { DM_Sans } from "next/font/google";

/** la police du Pulpys Store (le reste du site garde la sienne) */
export const policeBoutique = DM_Sans({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], variable: "--ps-police" });

const etoile = (cx: number, cy: number, R: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const t = -Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r : R;
    return `${(cx + q * Math.cos(t)).toFixed(1)} ${(cy + q * Math.sin(t)).toFixed(1)}`;
  }).join(" L");

type Dessin = (a: string, b: string, f: string) => string;
const D: Record<string, Dessin> = {
  lettre: (a, b) =>
    `<rect x="7" y="15" width="50" height="36" rx="7" fill="${a}" opacity=".2"/><rect x="7" y="15" width="50" height="36" rx="7" fill="none" stroke="${a}" stroke-width="3.2"/><path d="M10 19 L32 36 L54 19" fill="none" stroke="${a}" stroke-width="3.2" stroke-linejoin="round"/><path d="M32 48c-5.5-3.6-8.5-6.4-8.5-9.6a4.2 4.2 0 0 1 8.5-1.2a4.2 4.2 0 0 1 8.5 1.2c0 3.2-3 6-8.5 9.6z" fill="${b}"/>`,
  audio: (a, b) =>
    `<rect x="23" y="6" width="18" height="32" rx="9" fill="${a}"/><path d="M27 15h10M27 21h10M27 27h10" stroke="${b}" stroke-width="2.6" stroke-linecap="round"/><path d="M15 29a17 17 0 0 0 34 0" fill="none" stroke="${a}" stroke-width="3.4" stroke-linecap="round"/><path d="M32 46v9M23 57h18" stroke="${a}" stroke-width="3.4" stroke-linecap="round"/>`,
  video: (a, b, f) =>
    `<rect x="5" y="17" width="42" height="32" rx="8" fill="${a}"/><circle cx="25" cy="33" r="9.5" fill="${f}"/><circle cx="25" cy="33" r="5.5" fill="${b}"/><path d="M47 28 L59 20 V46 L47 38 Z" fill="${a}" opacity=".7"/><circle cx="12" cy="23" r="2" fill="${b}"/>`,
  autographe: (a, b, f) =>
    `<path d="M32 5 L47 27 L32 47 L17 27 Z" fill="${a}"/><path d="M32 22 V40" stroke="${f}" stroke-width="2.6" stroke-linecap="round"/><circle cx="32" cy="22" r="3.6" fill="${f}"/><path d="M6 58c5-7 8 4 13-1s8-7 12-1 9 5 13-1 7-5 14 0" fill="none" stroke="${b}" stroke-width="3" stroke-linecap="round"/>`,
  discussion: (a, b, f) =>
    `<path d="M8 8h28a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6H18l-8 7v-7H8a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6z" fill="${a}"/><path d="M28 26h28a6 6 0 0 1 6 6v14a6 6 0 0 1-6 6h-2v7l-8-7H28a6 6 0 0 1-6-6V32a6 6 0 0 1 6-6z" fill="${b}"/><circle cx="33" cy="39" r="2.6" fill="${f}"/><circle cx="42" cy="39" r="2.6" fill="${f}"/><circle cx="51" cy="39" r="2.6" fill="${f}"/>`,
  coaching: (a, b) =>
    `<path d="M${etoile(30, 35, 25, 10.5)} Z" fill="${a}" stroke="${a}" stroke-width="2" stroke-linejoin="round"/><path d="M52 6v12M46 12h12" stroke="${b}" stroke-width="3" stroke-linecap="round"/><circle cx="30" cy="35" r="4.5" fill="${b}"/>`,
  document: (a, b) =>
    `<path d="M14 5h24l14 14v40H14z" fill="${a}" opacity=".2"/><path d="M14 5h24l14 14v40H14z M38 5v14h14" fill="none" stroke="${a}" stroke-width="3.2" stroke-linejoin="round"/><path d="M21 29h22M21 37h22M21 45h14" stroke="${b}" stroke-width="3.2" stroke-linecap="round"/>`,
  conlang: (a, b, f) =>
    `<rect x="4" y="10" width="30" height="34" rx="7" fill="${a}"/><text x="19" y="36" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="24" fill="${f}">A</text><rect x="28" y="20" width="32" height="36" rx="7" fill="${b}"/><text x="44" y="47" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="25" fill="${f}">Ω</text>`,
  site: (a, b) =>
    `<rect x="5" y="9" width="54" height="46" rx="7" fill="${a}" opacity=".2"/><rect x="5" y="9" width="54" height="46" rx="7" fill="none" stroke="${a}" stroke-width="3.2"/><path d="M5 21h54" stroke="${a}" stroke-width="3.2"/><circle cx="12" cy="15" r="2" fill="${b}"/><circle cx="18" cy="15" r="2" fill="${b}"/><circle cx="24" cy="15" r="2" fill="${b}"/><rect x="12" y="28" width="22" height="18" rx="3" fill="${b}"/><path d="M40 30h12M40 37h12M40 44h8" stroke="${a}" stroke-width="3" stroke-linecap="round"/>`,
  montage: (a, b, f) =>
    `<path d="M6 22 L54 12 L56 20 L8 30 Z" fill="${a}"/><path d="M16 20l4 8M28 17l4 8M40 15l4 8" stroke="${f}" stroke-width="3.4"/><rect x="7" y="30" width="50" height="28" rx="5" fill="${a}" opacity=".85"/><path d="M27 37 L41 44 L27 51 Z" fill="${b}"/>`,
  dlc: (a, b, f) =>
    `<path d="M30 6h22a6 6 0 0 1 6 6v22L32 60 4 32z" fill="${a}"/><circle cx="46" cy="18" r="4.6" fill="${f}"/><path d="M22 34l10-10M28 40l10-10" stroke="${b}" stroke-width="3.2" stroke-linecap="round"/>`,
};

/** la couleur de chaque article (a) et celle de son détail (b) */
export const TEINTES: Record<string, [string, string]> = {
  lettre: ["#ff7eb0", "#ffd6e6"],
  audio: ["#4be3a1", "#e6fff3"],
  video: ["#ff5a4e", "#ffe1dd"],
  autographe: ["#ff9a3d", "#ffe9d4"],
  discussion: ["#8dffc0", "#2f8f5f"],
  coaching: ["#ffd23f", "#ffffff"],
  document: ["#9fd2ff", "#e8f4ff"],
  conlang: ["#b48cff", "#7dffb0"],
  site: ["#5ab8ff", "#e2f2ff"],
  montage: ["#3df0ff", "#ff7eb0"],
  dlc: ["#ffd23f", "#5a3b00"],
};

const hex = (h: string) => {
  let s = h.replace("#", "");
  if (s.length === 3) s = [...s].map((x) => x + x).join("");
  return (s.match(/../g) ?? ["0", "0", "0"]).map((x) => parseInt(x, 16));
};
/** mélanger deux couleurs (t de 0 à 1) */
export const melange = (a: string, b: string, t: number) => {
  const x = hex(a);
  const y = hex(b);
  return "#" + x.map((v, i) => Math.round(v + ((y[i] ?? 0) - v) * t).toString(16).padStart(2, "0")).join("");
};
export const rgba = (h: string, o: number) => `rgba(${hex(h).join(",")},${o})`;

export function IconeDuo({ id, fond = "#141414", blanc, className, style }: { id: string; fond?: string; blanc?: boolean; className?: string; style?: CSSProperties }) {
  const d = D[id];
  const t = TEINTES[id];
  if (!d || !t) return null;
  const [a, b] = blanc ? ["#ffffff", melange(t[0], "#000", 0.2)] : t;
  return <svg className={className} style={style} viewBox="0 0 64 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: d(a, b, fond) }} />;
}

/** la « photo » d'un article : l'icône posée comme un objet, éclairée, avec son ombre au sol.
 *  sombre : fond noir et halo de la couleur ; couleur : fond de la couleur et icône blanche. */
export function Vignette({ id, mode = "sombre", className, taille = 54 }: { id: string; mode?: "sombre" | "couleur"; className?: string; taille?: number }) {
  const t = TEINTES[id] ?? ["#888888", "#ffffff"];
  const c = t[0];
  const fond =
    mode === "couleur"
      ? `radial-gradient(90% 80% at 30% 20%, ${melange(c, "#fff", 0.35)}, transparent 60%), linear-gradient(150deg, ${c}, ${melange(c, "#000", 0.55)})`
      : `radial-gradient(80% 70% at 50% 38%, ${rgba(c, 0.32)}, transparent 70%), linear-gradient(160deg, #1d1d22, #0e0e11)`;
  const decoupe = mode === "couleur" ? melange(c, "#000", 0.35) : "#141418";
  return (
    <span className={["ps-vign", className].filter(Boolean).join(" ")} style={{ background: fond, "--ic": `${taille}%`, "--halo": mode === "sombre" ? rgba(c, 0.45) : "transparent" } as CSSProperties}>
      <span className="ps-vign-obj">
        <IconeDuo id={id} fond={decoupe} blanc={mode === "couleur"} />
        <i />
      </span>
    </span>
  );
}
