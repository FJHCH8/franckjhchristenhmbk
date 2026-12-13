/**
 * Les cinq yeux de l'avertissement (Vigie.tsx). Aucun ne fixe ni ne suit le visiteur : ils s'ouvrent, clignent,
 * regardent un peu ailleurs, puis se referment en un trait. Chacun se dessine dans la même boîte (-60 -30 120 60)
 * et reçoit à chaque image son ouverture `o` (0 = un trait, 1 = ouvert) et l'heure `t` (ms).
 *
 *  1. 8 bits     : un œil de jeu vidéo, en gros pixels blancs, la pupille rouge qui fait un pas de côté
 *  2. Sobre      : l'icône « afficher » des applications, un trait blanc et un disque, rien de plus
 *  3. Sourire    : deux yeux fermés en arc, comme quand on sourit (^ ^)
 *  4. Curieux    : deux yeux ronds de dessin animé qui regardent à gauche, à droite
 *  5. Terminal   : un œil à six côtés, la pupille est le curseur rouge du site, qui clignote
 */
import type { ReactNode } from "react";

export type Oeil = { nom: string; dessin: ReactNode; anime: (svg: SVGSVGElement, o: number, t: number) => void };

const cl = (x: number) => Math.min(1, Math.max(0, x));
const P = 4; // la taille d'un pixel de l'œil 8 bits

/** le contour en amande de l'œil 8 bits, case par case (demi-largeur de chaque rangée, du haut au milieu) */
function cases() {
  const demi = [12, 24, 32, 36];
  const out: [number, number][] = [];
  for (let k = 0; k < 4; k++) {
    const w = demi[k]!;
    const avant = k ? demi[k - 1]! : 0;
    const rangees = k === 3 ? [-P / 2] : [-P / 2 - (3 - k) * P, -P / 2 + (3 - k) * P];
    for (const y of rangees)
      for (let x = -w; x < w; x += P) if (k === 0 || x < -avant || x >= avant) out.push([x, y]);
  }
  // les deux pointes
  out.push([-40, -P / 2], [36, -P / 2]);
  return out;
}

const pixel = (cs: [number, number][], cle: string) => cs.map(([x, y]) => <rect key={`${cle}${x},${y}`} x={x} y={y} width={P} height={P} />);

export const YEUX: Oeil[] = [
  {
    nom: "8 bits",
    dessin: (
      <>
        <defs>
          <clipPath id="vg1-ouvre">
            <rect className="vg1-clip" x="-60" y="-2" width="120" height="4" />
          </clipPath>
        </defs>
        <g clipPath="url(#vg1-ouvre)">
          <g className="vg1-contour">{pixel(cases(), "c")}</g>
          <g className="vg1-pupille">
            <rect x="-8" y="-6" width="16" height="12" className="vg1-rouge" />
            <rect x="-8" y="-6" width="4" height="4" className="vg1-reflet" />
          </g>
        </g>
        <g className="vg1-ferme">{pixel(Array.from({ length: 19 }, (_, i) => [-38 + i * P, -P / 2] as [number, number]), "f")}</g>
      </>
    ),
    anime(svg, o, t) {
      // l'ouverture se fait par crans de pixels
      const h = Math.round(o * 4) * P;
      const clip = svg.querySelector(".vg1-clip");
      clip?.setAttribute("y", String(-h - P / 2));
      clip?.setAttribute("height", String(2 * h + P));
      (svg.querySelector(".vg1-ferme") as SVGGElement | null)?.style.setProperty("opacity", h < P ? "1" : "0");
      // un pas de côté de temps en temps, puis retour (jamais vers vous : il regarde ailleurs)
      const c = t % 2600;
      const dx = c > 1200 && c < 1700 ? -P : c > 1700 && c < 2100 ? P : 0;
      svg.querySelector(".vg1-pupille")?.setAttribute("transform", `translate(${dx} 0)`);
    },
  },
  {
    nom: "Sobre",
    dessin: (
      <>
        <defs>
          <clipPath id="vg2-dedans">
            <path className="vg2-forme" d="M -30 0 Q 0 0 30 0 Q 0 0 -30 0 Z" />
          </clipPath>
        </defs>
        <g clipPath="url(#vg2-dedans)">
          <circle r="11" className="vg2-iris" />
          <circle r="4.2" className="vg2-point" />
        </g>
        <path className="vg2-bord" d="M -30 0 Q 0 0 30 0 Q 0 0 -30 0 Z" />
      </>
    ),
    anime(svg, o) {
      const h = 21 * o;
      const d = `M -30 0 Q 0 ${-h * 2} 30 0 Q 0 ${h * 2} -30 0 Z`;
      svg.querySelector(".vg2-forme")?.setAttribute("d", d);
      svg.querySelector(".vg2-bord")?.setAttribute("d", d);
    },
  },
  {
    nom: "Sourire",
    dessin: (
      <>
        <path className="vg3-arc" d="M -38 4 Q -22 4 -6 4" />
        <path className="vg3-arc" d="M 6 4 Q 22 4 38 4" />
      </>
    ),
    anime(svg, o, t) {
      // fermés, ils se courbent en arc ; un petit sursaut de temps en temps, comme un rire
      const rire = Math.max(0, Math.sin((t % 2200) / 2200 * Math.PI * 2 - 1.2)) * 0.12;
      const h = 26 * o * (1 - rire);
      const arcs = svg.querySelectorAll(".vg3-arc");
      arcs[0]?.setAttribute("d", `M -38 6 Q -22 ${6 - h} -6 6`);
      arcs[1]?.setAttribute("d", `M 6 6 Q 22 ${6 - h} 38 6`);
    },
  },
  {
    nom: "Curieux",
    dessin: (
      <>
        <defs>
          <clipPath id="vg4-g">
            <ellipse className="vg4-paupiere" cx="-19" cy="0" rx="16" ry="0.5" />
          </clipPath>
          <clipPath id="vg4-d">
            <ellipse className="vg4-paupiere" cx="19" cy="0" rx="16" ry="0.5" />
          </clipPath>
        </defs>
        {[-19, 19].map((x) => (
          <g key={x} clipPath={`url(#vg4-${x < 0 ? "g" : "d"})`}>
            <circle cx={x} r="16" className="vg4-blanc" />
            <g className="vg4-pupille">
              <circle cx={x} r="7.5" className="vg4-noir" />
              <circle cx={x - 2.6} cy="-2.8" r="2.3" className="vg4-reflet" />
            </g>
          </g>
        ))}
        <ellipse className="vg4-trait" cx="-19" cy="0" rx="16" ry="0.5" />
        <ellipse className="vg4-trait" cx="19" cy="0" rx="16" ry="0.5" />
      </>
    ),
    anime(svg, o, t) {
      const ry = String(Math.max(0.5, 16 * o));
      svg.querySelectorAll(".vg4-paupiere, .vg4-trait").forEach((e) => e.setAttribute("ry", ry));
      // ils regardent à gauche, puis à droite, en prenant leur temps (jamais droit sur vous)
      const c = (t / 2400) % 2;
      const v = c < 1 ? cl(c * 3) : 1 - cl((c - 1) * 3);
      const dx = -6 + 12 * (v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2);
      svg.querySelectorAll(".vg4-pupille").forEach((e) => e.setAttribute("transform", `translate(${dx.toFixed(2)} 2)`));
    },
  },
  {
    nom: "Terminal",
    dessin: (
      <>
        <polygon className="vg5-bord" points="-40,0 -24,0 24,0 40,0 24,0 -24,0" />
        <rect className="vg5-curseur" x="-6" y="-7" width="12" height="14" />
      </>
    ),
    anime(svg, o, t) {
      const h = 17 * o;
      svg.querySelector(".vg5-bord")?.setAttribute("points", `-40,0 -24,${-h} 24,${-h} 40,0 24,${h} -24,${h}`);
      const c = svg.querySelector(".vg5-curseur");
      // le curseur clignote comme celui du terminal ; l'œil fermé, il s'aplatit en tiret bas
      const hc = Math.max(2, 14 * cl((o - 0.25) / 0.6));
      c?.setAttribute("y", String(-hc / 2));
      c?.setAttribute("height", String(hc));
      c?.setAttribute("opacity", o > 0.6 && Math.floor(t / 530) % 2 ? "0" : "1");
    },
  },
];

/** l'œil choisi pour le site (0 à 4) */
export const OEIL = 4;
