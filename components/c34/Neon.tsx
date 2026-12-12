/**
 * Le Pulpys Store façon années 80 : le logo aux 8 arches (Pulpy vu comme une enseigne au néon) et les icônes
 * des articles en tubes de néon.
 *  - les icônes sont tracées au « triple trait » : chaque tube est dessiné trois fois (large et rouge, moyen et de la
 *    couleur du fond, fin et rouge), ce qui donne deux contours et un fil au milieu, comme le logo ;
 *    les détails (le code, les lignes d'une lettre…) sont d'un seul trait crème ;
 *  - immobiles dans la vitrine ; dans la fiche, elles se tracent puis grésillent comme une vraie enseigne.
 * Pas de rebond ni de grossissement : des tracés et des fondus.
 */
import { Michroma } from "next/font/google";
import type { CSSProperties } from "react";
import "./neon.css";

/** la police du mot « pulpys » et des titres néon */
export const police80 = Michroma({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--f-80", display: "swap" });

/** les icônes, sur une grille de 48 (ou v) : l = les tubes, p = les détails crème. D'après les dessins de Franck. */
const NEON: Record<string, { v?: string; l: string[]; p: string[] }> = {
  // l'ordinateur au lion (le lionceau de Franck et sa crinière dépassent du bas de l'écran), le clavier et la souris
  site: { v: "0 0 60 60", l: ["M6 5 H54 V33 H6 Z", "M30 33 V38.5", "M20 39 H40", "M4 45 H45 V54 H4 Z", "M50 45 H56 V54 H50 Z"], p: ["M17 32 A13 13 0 0 1 43 32", "M15.3 28.1 L12.8 27.4 M25.3 17.5 L24.5 15.1 M30.0 16.8 L30.0 14.2 M34.7 17.5 L35.5 15.1 M44.7 28.1 L47.2 27.4", "M22.5 32 A7.5 8.5 0 0 1 37.5 32", "M18.3 19.5 a2.2 2.2 0 1 0 4.4 0 a2.2 2.2 0 1 0 -4.4 0", "M37.3 19.5 a2.2 2.2 0 1 0 4.4 0 a2.2 2.2 0 1 0 -4.4 0", "M26.1 26.5 a0.9 0.9 0 1 0 1.8 0 a0.9 0.9 0 1 0 -1.8 0", "M32.1 26.5 a0.9 0.9 0 1 0 1.8 0 a0.9 0.9 0 1 0 -1.8 0", "M28.8 30 H31.2", "M8.5 49.5 H10.5 M14.5 49.5 H16.5 M20.5 49.5 H22.5 M26.5 49.5 H28.5 M32.5 49.5 H34.5 M38.5 49.5 H40.5", "M52.2 48.5 a0.8 0.8 0 1 0 1.6 0 a0.8 0.8 0 1 0 -1.6 0"] },
  // la main levée
  discussion: { l: ["M15.5 27 V10", "M22 26 V7", "M28.5 26 V8.5", "M35 27 V13", "M13.5 33 L8.5 25", "M15.5 27 V33 Q15.5 42 25 42 Q35 42 35 33 V27"], p: ["M21 35 Q25.5 37.5 30 35"] },
  // la grande étoile, l'étincelle au cœur
  coaching: { l: ["M24 6.5 L28.6 18.7 L41.6 19.3 L31.4 27.4 L34.9 40 L24 32.8 L13.1 40 L16.6 27.4 L6.4 19.3 L19.4 18.7 Z"], p: ["M24 20.5 L27 24.8 L24 29 L21 24.8 Z"] },
  // la carte microSD : DLC, la constellation de Franck, le monogramme FJHC
  dlc: { l: ["M8.5 3.5 H32.5 V14 L39.5 21 V44.5 H8.5 Z"], p: ["M12.5 8 V13.5 H14.5 Q17 13.5 17 10.75 Q17 8 14.5 8 Z", "M19.5 8 V13.5 H23.5", "M29.5 8.6 Q25.2 7.4 25 10.75 Q25.2 14.1 29.5 12.9", "M17 19.5 L25 20.5 L28 16 M17 19.5 L20 24.5 L24.5 27.5 H29.5", "M26.9 16 a1.1 1.1 0 1 0 2.2 0 a1.1 1.1 0 1 0 -2.2 0", "M23.9 20.5 a1.1 1.1 0 1 0 2.2 0 a1.1 1.1 0 1 0 -2.2 0", "M15.9 19.5 a1.1 1.1 0 1 0 2.2 0 a1.1 1.1 0 1 0 -2.2 0", "M18.9 24.5 a1.1 1.1 0 1 0 2.2 0 a1.1 1.1 0 1 0 -2.2 0", "M23.4 27.5 a1.1 1.1 0 1 0 2.2 0 a1.1 1.1 0 1 0 -2.2 0", "M28.4 27.5 a1.1 1.1 0 1 0 2.2 0 a1.1 1.1 0 1 0 -2.2 0", "M13 32.5 V40.5 M13 32.5 H17 M13 36.5 H16", "M21.5 32.5 V38.5 Q21.5 40.5 19.5 40.5", "M24.5 32.5 V40.5 M29 32.5 V40.5 M24.5 36.5 H29", "M35.5 33 Q31.8 32 31.8 36.5 Q31.8 41 35.5 40"] },
  // [N:NG] : le crochet, un N, les deux points sous le toit, un N, le crochet G
  conlang: { v: "0 0 49 48", l: ["M6.5 10 H3 V38 H6.5", "M11 38 V10 L18 38", "M18 38 V10 H29 V38", "M29 10 L36 38", "M36 38 V10 H46", "M40 16 H44 V38 H36"], p: ["M22.2 15 a1.3 1.3 0 1 0 2.6 0 a1.3 1.3 0 1 0 -2.6 0", "M22.2 33 a1.3 1.3 0 1 0 2.6 0 a1.3 1.3 0 1 0 -2.6 0"] },
  // la page cornée et ses lignes
  document: { l: ["M11.5 6 H29 L37 14 V42 H11.5 Z", "M29 6 V14 H37"], p: ["M17 21 H31.5", "M17 27 H31.5", "M17 33 H25.5"] },
  // la plume et la signature
  autographe: { l: ["M24 31 L15 19 L19 7.5 H29 L33 19 Z"], p: ["M24 31 V21.5", "M24 18.5 m-1.6 0 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0", "M7 40.5 Q10 34 13 40 T19.5 40 T26 38.5 T34 40 T41 38.5"] },
  // l'enveloppe fermée par un cœur
  lettre: { l: ["M7 12.5 H41 V36 H7 Z", "M7 12.5 L24 25.5 L41 12.5"], p: ["M24 33.5 L20.6 30.1 A2.2 2.2 0 0 1 24 27.4 A2.2 2.2 0 0 1 27.4 30.1 Z"] },
  // le micro, sa grille, son support et son pied
  audio: { l: ["M17 13.5 a7 7 0 0 1 14 0 V23.5 a7 7 0 0 1 -14 0 Z", "M11.5 22 a12.5 12.5 0 0 0 25 0", "M24 34.5 V40.5", "M16.5 40.5 H31.5"], p: ["M21 13.5 H27", "M21 18.5 H27", "M21 23.5 H27"] },
  // l'appareil : le viseur, le flash, l'objectif et ses deux poignées
  video: { l: ["M4 15 H44 V45 H4 Z", "M16 15 L18.5 8 H29.5 L32 15", "M7.5 15 V11 H13 V15", "M15 30 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0"], p: ["M20.4 30 a3.6 3.6 0 1 0 7.2 0 a3.6 3.6 0 1 0 -7.2 0", "M23 30 a1 1 0 1 0 2 0 a1 1 0 1 0 -2 0", "M10 21 V39", "M38 21 V39"] },
  // l'œil en amande, une étoile dans l'iris
  montage: { l: ["M2.5 24 Q24 -3 45.5 24 Q24 51 2.5 24 Z", "M16.5 24 a7.5 7.5 0 1 0 15 0 a7.5 7.5 0 1 0 -15 0"], p: ["M24.00 20.00 L25.06 22.94 L28.18 23.04 L25.71 24.96 L26.59 27.96 L24.00 26.20 L21.41 27.96 L22.29 24.96 L19.82 23.04 L22.94 22.94 Z"] },
};

/**
 * L'icône néon d'un article. `trace` : elle se dessine (dans la fiche) ; `simple` : un seul trait, pour les
 * petites tailles où le triple trait ferait une bouillie.
 */
export function IconeNeon({ id, className, trace, simple }: { id: string; className?: string; trace?: boolean; simple?: boolean }) {
  const ic = NEON[id];
  if (!ic) return null;
  const tubes = (c: string) => (
    <g className={c}>
      {ic.l.map((d, i) => (
        <path key={i} d={d} pathLength={1} />
      ))}
    </g>
  );
  return (
    <svg className={["nn-ic", trace ? "nn-trace" : "", simple ? "nn-simple" : "", className].filter(Boolean).join(" ")} viewBox={ic.v ?? "0 0 48 48"} aria-hidden="true">
      {simple ? tubes("nn-w") : (
        <>
          {tubes("nn-w")}
          {tubes("nn-g")}
          {tubes("nn-f")}
        </>
      )}
      <g className="nn-p">
        {ic.p.map((d, i) => (
          <path key={i} d={d} pathLength={1} />
        ))}
      </g>
    </svg>
  );
}

/** les 8 arches emboîtées, de la plus grande à la plus petite : des jambes droites et un sommet en demi-ellipse */
const ARCHES = Array.from({ length: 8 }, (_, k) => {
  const w = 58 - k * 6.7;
  const haut = 18 + k * 6.7 * 1.05;
  const ry = w * 1.12;
  const f = (n: number) => +n.toFixed(2);
  return `M${f(100 - w)} 118 V${f(haut + ry)} A${f(w)} ${f(ry)} 0 0 1 ${f(100 + w)} ${f(haut + ry)} V118`;
});

/**
 * Le logo Pulpys : les 8 arches qui se tracent de l'extérieur vers le cœur, le trait du sol, puis « pulpys » qui
 * s'allume ; ensuite une onde de lumière part du cœur et traverse les arches (le poulpe respire).
 */
export function LogoArches({ className, mot = true }: { className?: string; mot?: boolean }) {
  return (
    <span className={["nn-logo", police80.variable, className].filter(Boolean).join(" ")} role="img" aria-label="Pulpys">
      <svg viewBox="30 8 140 124" aria-hidden="true">
        {ARCHES.map((d, k) => (
          <path key={k} className="nn-arche" d={d} pathLength={1} style={{ "--k": k } as CSSProperties} />
        ))}
        <path className="nn-sol" d="M34 130 H166" pathLength={1} />
      </svg>
      {mot ? (
        <span className="nn-mot" aria-hidden="true">
          pulpys
        </span>
      ) : null}
    </span>
  );
}
