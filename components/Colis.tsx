"use client";

/**
 * Le colis en 8 bits (même famille que la grue : grille de pixels, couleurs franches, une image toutes les
 * 90 ms), sur une grille de 48 × 36. Il tombe, tremble, son scotch saute, ses rabats s'envolent, ses parois
 * tombent à plat… et une main en sort, doigt d'honneur levé, qui bat ensuite la mesure.
 * Chaque image est calculée ici et dessinée avec des transformations SVG (attributs), pas avec des
 * transformations CSS : Safari place mal les transformations CSS sur les formes SVG.
 */
import { useEffect, useState } from "react";
import "./colis.css";

/** La main, ligne par ligne : # contour, o peau, s manche. */
const MAIN = [
  "......###......",
  ".....#ooo#.....",
  ".....#ooo#.....",
  ".....#ooo#.....",
  ".....#ooo#.....",
  ".....#ooo#.....",
  ".....#ooo#.....",
  ".....#ooo#.....",
  "..####ooo####..",
  ".#ooo#ooo#ooo#.",
  ".#ooo#ooo#ooo#.",
  "#oooooooooooo#.",
  "#ooooooooooooo#",
  "#ooooooooooooo#",
  ".#oooooooooooo#",
  "..#ooooooooooo#",
  "..#oooooooooo#.",
  "..#ssssssssss#.",
  "..#ssssssssss#.",
  "..#ssssssssss#.",
];

/** Les pixels d'une couleur, regroupés en traits horizontaux (un seul chemin par couleur). */
function chemin(c: string) {
  let d = "";
  MAIN.forEach((l, y) => {
    for (let x = 0; x < l.length; x++) {
      if (l[x] !== c) continue;
      let n = 1;
      while (l[x + n] === c) n++;
      d += `M${x} ${y}h${n}v1h-${n}z`;
      x += n - 1;
    }
  });
  return d;
}
const CONTOUR = chemin("#");
const PEAU = chemin("o");
const MANCHE = chemin("s");

/**
 * La main seule (15 × 20 pixels), doigt d'honneur levé : pour la page de ban, où elle monte dans un disque de verre.
 * monte : 0 (sous le bord) … 1 (à sa place), par crans.
 */
export function Main({ monte = 1, className }: { monte?: number; className?: string }) {
  const y = Math.round(20 * (1 - Math.min(1, Math.max(0, monte))));
  return (
    <svg className={`colis${className ? ` ${className}` : ""}`} viewBox="0 0 15 20" shapeRendering="crispEdges" role="img" aria-label="🖕">
      <g transform={`translate(0 ${y})`}>
        <path className="colis-contour" d={CONTOUR} />
        <path className="colis-peau" d={PEAU} />
        <path className="colis-manche" d={MANCHE} />
      </g>
    </svg>
  );
}

/** Le déroulé, en images de 90 ms. */
const ARRIVE = 5; // il tombe en place
const TREMBLE = ARRIVE + 3; // puis tremble
const SAUTE = TREMBLE + 9; // le scotch saute
const ENVOLE = SAUTE + 1; // les rabats s'envolent (4 images)
const TOMBE = ENVOLE + 4; // les parois tombent (4 images)
const SORT = TOMBE + 4; // la main monte (6 images)
const FIN = SORT + 6;
const SECOUSSE = [0, -1, 1, -1, 1, 0, -1, 1, 0];

export function Colis({ className }: { className?: string }) {
  const [f, setF] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setF(FIN);
      return;
    }
    const id = window.setInterval(() => setF((x) => x + 1), 90);
    return () => window.clearInterval(id);
  }, []);
  // le colis tombe, puis tremble
  const chute = f < ARRIVE ? (ARRIVE - f) * -3 : 0;
  const dx = f >= TREMBLE && f < SAUTE ? SECOUSSE[f - TREMBLE]! : 0;
  // les rabats : 0 fermés … 4 partis
  const r = Math.min(4, Math.max(0, f - ENVOLE + 1));
  // les parois : 0 debout … 4 à plat ; le fond tombe une image après
  const p = Math.min(4, Math.max(0, f - TOMBE + 1));
  const pf = Math.min(4, Math.max(0, f - TOMBE));
  const haut = (k: number) => [16, 11, 6, 3, 2][k]!;
  // la main : de sous le sol jusqu'à sa place, puis elle bat la mesure
  const m = Math.min(6, Math.max(0, f - SORT + 1));
  const bat = f > FIN && Math.floor((f - FIN) / 6) % 2 === 1 ? -1 : 0;
  const my = 32 - Math.round((20 * m) / 6) + bat;
  return (
    <svg className={`colis${className ? ` ${className}` : ""}`} viewBox="0 0 48 36" shapeRendering="crispEdges" role="img" aria-label="🖕">
      <defs>
        <clipPath id="colis-sous-sol">
          <rect x="-10" y="-20" width="68" height="52" />
        </clipPath>
      </defs>
      <path className="colis-sol" d="M2 32h44v1H2z" />
      <g transform={`translate(${dx} ${chute})`} opacity={f < ARRIVE ? (f + 1) / ARRIVE : 1}>
        {/* la paroi du fond (derrière la main), qui tombe en arrière */}
        {pf < 4 ? <rect className="colis-fond" x="15" y={32 - haut(pf)} width="18" height={haut(pf)} /> : <rect className="colis-fond" x="15" y="31" width="18" height="1" />}
        {/* la main */}
        <g clipPath="url(#colis-sous-sol)">
          <g transform={`translate(17 ${my})`}>
            <path className="colis-contour" d={CONTOUR} />
            <path className="colis-peau" d={PEAU} />
            <path className="colis-manche" d={MANCHE} />
          </g>
        </g>
        {/* les parois de côté, qui pivotent vers l'extérieur sur leur coin du bas */}
        <rect className="colis-cote" x="13" y="16" width="2" height="16" transform={`rotate(${-22.5 * p} 13 32)`} />
        <rect className="colis-cote" x="33" y="16" width="2" height="16" transform={`rotate(${22.5 * p} 35 32)`} />
        {/* la face avant, qui tombe vers nous : elle s'écrase jusqu'à n'être plus qu'une planche */}
        <g transform={`translate(0 32) scale(1 ${haut(p) / 16}) translate(0 -32)`}>
          <rect className="colis-carton" x="13" y="16" width="22" height="16" />
          <rect className="colis-ombre" x="13" y="30" width="22" height="2" />
          <path className="colis-etiquette" d="M15 24h7v5h-7z" />
          <path className="colis-ecrit" d="M16 25h5v1h-5zM16 27h3v1h-3z" />
          <path className="colis-fragile" d="M28 24h4v1h-4zM28 26h4v1h-4z" />
          {f < SAUTE ? <path className="colis-scotch" d="M23 16h2v8h-2z" /> : null}
        </g>
        {/* les rabats, qui s'envolent en tournant puis disparaissent */}
        {r < 4 ? (
          <>
            <rect className="colis-rabat" x="13" y="13" width="11" height="3" transform={`translate(${-3 * r} ${-4 * r}) rotate(${-20 * r} 13 16)`} />
            <rect className="colis-rabat" x="24" y="13" width="11" height="3" transform={`translate(${3 * r} ${-4 * r}) rotate(${20 * r} 35 16)`} />
          </>
        ) : null}
        {f < SAUTE ? <path className="colis-scotch" d="M22 13h4v3h-4z" /> : null}
      </g>
    </svg>
  );
}
