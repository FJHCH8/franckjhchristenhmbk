/**
 * La plaque d'un article du Pulpys Store : son sigle (LP, AP1…) ou son logo unicolore, dessinés dans un carré
 * de 100 × 100, avec une des quatre apparitions des génériques des années 80 :
 *  - « trace » : le contour se dessine, la forme se remplit, puis des raies rouges la balaient et s'effacent ;
 *  - « barres » : des barres obliques passent une à une et découvrent la forme derrière elles ;
 *  - « echo » : la forme se retourne, se remplit, et deux échos rouges glissent en diagonale derrière elle ;
 *  - « balaye » : la forme se lève, dorée, refroidit vers sa couleur, et une bande de lumière la traverse.
 * Sans animation (mouvement réduit, copie qui vole), la plaque est dans son état final.
 *
 * Les logos sont des silhouettes d'une seule couleur, faites de pièces séparées par un vide
 * (une enveloppe = le rabat + le corps ; un micro = la capsule, l'étrier, le pied, le socle).
 */
import { useId, type CSSProperties } from "react";
import { police80 } from "./Neon";
import "./plaque.css";

export type ModePlaque = "sigle" | "logo";
export type AnimPlaque = "trace" | "barres" | "echo" | "balaye";

/** une étoile à `n` branches, centrée en (cx, cy) */
function etoile(cx: number, cy: number, R: number, r: number, n = 5) {
  const pts = Array.from({ length: n * 2 }, (_, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / n;
    const d = k % 2 ? r : R;
    return `${(cx + d * Math.cos(a)).toFixed(2)} ${(cy + d * Math.sin(a)).toFixed(2)}`;
  });
  return `M${pts.join(" L")} Z`;
}
const rond = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} A${r} ${r} 0 1 0 ${cx + r} ${cy} A${r} ${r} 0 1 0 ${cx - r} ${cy} Z`;

/** les logos : chaque entrée est une liste de pièces (remplies en pair-impair : un rond dans une pièce est un trou) */
export const LOGOS: Record<string, string[]> = {
  lettre: [
    "M14 30 Q14 26 18 26 H82 Q86 26 86 30 L52 55 Q50 56.5 48 55 Z",
    "M12 37 L46 62 Q50 65 54 62 L88 37 V74 Q88 80 82 80 H18 Q12 80 12 74 Z",
  ],
  audio: [
    "M38 24 A12 12 0 0 1 62 24 V40 A12 12 0 0 1 38 40 Z",
    "M28 38 H34 V42 A16 16 0 0 0 66 42 V38 H72 V42 A22 22 0 0 1 28 42 Z",
    "M47 68 H53 V80 H47 Z",
    "M37 84 H63 A3 3 0 0 1 63 90 H37 A3 3 0 0 1 37 84 Z",
  ],
  video: [
    "M36 21 Q36 18 39 18 H59 Q62 18 62 21 V29 H36 Z",
    `M20 33 H80 Q88 33 88 41 V76 Q88 84 80 84 H20 Q12 84 12 76 V41 Q12 33 20 33 Z ${rond(50, 58, 17)} ${rond(77, 43, 3)}`,
    rond(50, 58, 11),
  ],
  autographe: [
    "M41 24 H59 Q61 24 61 26 V32 H39 V26 Q39 24 41 24 Z",
    "M48 86 L30 57 Q28 53 31 50 L42 36 H48 V52 A5 5 0 0 0 48 62 Z",
    "M52 86 L70 57 Q72 53 69 50 L58 36 H52 V52 A5 5 0 0 1 52 62 Z",
  ],
  discussion: [
    "M20 14 H54 Q64 14 64 24 V36 Q64 46 54 46 H28 L16 56 V44 Q10 41 10 34 V24 Q10 14 20 14 Z",
    `M46 52 H80 Q90 52 90 62 V74 Q90 81 84 84 V94 L72 84 H46 Q36 84 36 74 V62 Q36 52 46 52 Z ${rond(51, 68, 3.5)} ${rond(63, 68, 3.5)} ${rond(75, 68, 3.5)}`,
  ],
  coaching: [`${etoile(50, 53, 40, 17)} ${rond(50, 53, 6)}`],
  document: [
    "M24 12 H55 V30 Q55 39 64 39 H80 V84 Q80 88 76 88 H24 Q20 88 20 84 V16 Q20 12 24 12 Z M30 50 H70 V55 H30 Z M30 61 H70 V66 H30 Z M30 72 H56 V77 H30 Z",
    "M60 12 L80 33 H64 Q60 33 60 29 Z",
  ],
  conlang: ["M18 86 L42 14 H48 L28 86 Z", "M82 86 L58 14 H52 L72 86 Z", "M39 58 H61 L58.6 66 H41.4 Z"],
  site: [
    `M20 14 H80 Q88 14 88 22 V30 H12 V22 Q12 14 20 14 Z ${rond(21, 22, 2.6)} ${rond(29, 22, 2.6)} ${rond(37, 22, 2.6)}`,
    "M12 35 H88 V78 Q88 86 80 86 H20 Q12 86 12 78 Z M30 52 L22 60 L30 68 L34 64 L30 60 L34 56 Z M70 52 L78 60 L70 68 L66 64 L70 60 L66 56 Z M52 48 H57 L48 72 H43 Z",
  ],
  dlc: [`M14 50 L33 22 H82 Q88 22 88 28 V72 Q88 78 82 78 H33 Z ${rond(34, 50, 6)}`],
  montage: [`M6 50 Q50 6 94 50 Q50 94 6 50 Z ${rond(50, 50, 21)}`, etoile(50, 50, 15, 6.5)],
};

/** les barres obliques de l'apparition « barres » : du rouge sombre au blanc */
const BARRES = ["#5c0808", "#a00f0f", "#d8231a", "#ff3b30", "#ffe9e6"];

export function Plaque({
  sigle,
  logo,
  mode = "sigle",
  anim = "trace",
  className,
  style,
  serre,
}: {
  sigle: string;
  /** l'id de l'article, pour son logo */
  logo?: string;
  mode?: ModePlaque;
  anim?: AnimPlaque;
  className?: string;
  style?: CSSProperties;
  /** un sigle seul, cadré serré (100 × 60) : pour la grande plaque de la fiche */
  serre?: boolean;
}) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, "");
  const pieces = mode === "logo" && logo ? LOGOS[logo] : undefined;
  const taille = sigle.length > 2 ? 31 : 42;
  const forme = pieces ? (
    pieces.map((d, k) => <path key={k} d={d} fillRule="evenodd" />)
  ) : (
    <text x="50" y="51" textAnchor="middle" dominantBaseline="central" fontSize={taille} letterSpacing={sigle.length > 2 ? -0.5 : 0}>
      {sigle}
    </text>
  );
  const f = `pl${u}f`;
  return (
    <svg
      className={["pl", `pl-${anim}`, pieces ? "pl-logo" : "pl-sigle", serre && !pieces ? "pl-serre" : "", police80.variable, className].filter(Boolean).join(" ")}
      viewBox={serre && !pieces ? "0 20 100 60" : "0 0 100 100"}
      aria-hidden="true"
      style={style}
    >
      <defs>
        <g id={f}>{forme}</g>
        {/* la forme en masque (un masque, lui, peut reprendre le groupe : le texte y est placé comme le texte visible) */}
        <mask id={`pl${u}c`} maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
          <use href={`#${f}`} fill="#fff" />
        </mask>
        <pattern id={`pl${u}r`} width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="4" height="2" fill="#ff3b30" />
        </pattern>
        {/* la fenêtre qui découvre la forme derrière les barres (elle glisse de gauche à droite) */}
        <clipPath id={`pl${u}v`}>
          <rect className="pl-volet" x="-100" y="-10" width="100" height="120" />
        </clipPath>
      </defs>
      <g className="pl-objet">
        {anim === "echo" ? (
          <>
            <use className="pl-e2" href={`#${f}`} />
            <use className="pl-e1" href={`#${f}`} />
          </>
        ) : null}
        <g clipPath={anim === "barres" ? `url(#pl${u}v)` : undefined}>
          <use className="pl-trait" href={`#${f}`} />
          <use className="pl-plein" href={`#${f}`} />
          <g mask={`url(#pl${u}c)`}>
            {anim === "trace" ? <rect className="pl-raies" x="0" y="0" width="100" height="100" fill={`url(#pl${u}r)`} /> : null}
            {anim === "balaye" ? <rect className="pl-bande" x="-10" y="-30" width="120" height="22" /> : null}
          </g>
        </g>
        {anim === "barres" ? (
          <g className="pl-bars">
            {BARRES.map((c, k) => (
              <path key={k} d={`M${k * 9} 96 L${k * 9 + 26} 4 H${k * 9 + 32} L${k * 9 + 6} 96 Z`} fill={c} style={{ "--k": k } as CSSProperties} />
            ))}
          </g>
        ) : null}
      </g>
    </svg>
  );
}
