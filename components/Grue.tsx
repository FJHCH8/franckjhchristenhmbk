"use client";

/**
 * La grue en 8 bits de Franck, à garder et à réutiliser partout (pages en construction, chargements, travaux…).
 *  — <Grue />      : la grue seule, en SVG (elle prend la largeur de sa boîte).
 *  — <EcranGrue /> : la grue dans son écran cathodique (balayage, luminophores, verre bombé, reflet),
 *                    comme sur la page Outils.
 * Couleurs : l'acier suit la variable --grue-acier (blanc par défaut), la brique est orange.
 */
import { useEffect, useState } from "react";
import "./ecran-crt.css";
import "./grue.css";

/**
 * La grue en 8 bits (grille de 48 × 28) : elle roule, descend son crochet, prend la brique, la pose plus loin,
 * revient la chercher et la pose plus près, puis la rapporte au départ. Une image toutes les 110 ms.
 * Chaque image : la position de la grue (cx = son mât), la hauteur du crochet, et la brique (posée ou accrochée).
 */
const SOL = 25;
const HAUT_CROCHET = 7;
const BAS_CROCHET = SOL - 3; // le crochet touche le haut de la brique
const PLACES = [14, 38, 24]; // départ, plus loin, plus près (centre de la brique)
type Image = { cx: number; h: number; bx: number; prise: boolean; roule: boolean };
const IMAGES: Image[] = (() => {
  const l: Image[] = [];
  let cx = PLACES[0]! - 8;
  let h = HAUT_CROCHET;
  let bx = PLACES[0]!;
  const pose = (n: number, prise: boolean) => {
    for (let i = 0; i < n; i++) l.push({ cx, h, bx, prise, roule: false });
  };
  const rouler = (vers: number, prise: boolean) => {
    while (cx !== vers) {
      cx += Math.sign(vers - cx);
      if (prise) bx = cx + 8;
      l.push({ cx, h, bx, prise, roule: true });
    }
  };
  const monter = (vers: number, prise: boolean) => {
    while (h !== vers) {
      h += Math.sign(vers - h);
      l.push({ cx, h, bx, prise, roule: false });
    }
  };
  for (let k = 0; k < PLACES.length; k++) {
    const de = PLACES[k]!;
    const a = PLACES[(k + 1) % PLACES.length]!;
    rouler(de - 8, false);
    monter(BAS_CROCHET, false);
    pose(3, false);
    monter(HAUT_CROCHET + 2, true);
    rouler(a - 8, true);
    monter(BAS_CROCHET, true);
    pose(3, false);
    monter(HAUT_CROCHET, false);
    pose(4, false);
  }
  return l;
})();

export function Grue({ className }: { className?: string }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setN((x) => (x + 1) % IMAGES.length), 110);
    return () => window.clearInterval(id);
  }, []);
  const { cx, h, bx, prise, roule } = IMAGES[n]!;
  const by = prise ? h + 1 : SOL - 2;
  const pas = roule && n % 2 ? 1 : 0;
  return (
    <svg className={`grue${className ? ` ${className}` : ""}`} viewBox="0 0 48 28" shapeRendering="crispEdges" aria-hidden="true">
      {/* le sol, pointillé qui défile quand la grue roule */}
      <path className="grue-sol" d={`M0 ${SOL}h48v1H0z`} />
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} className="grue-sol2" x={i * 4 + ((cx % 4) + 4) % 4} y={SOL + 2} width="2" height="1" />
      ))}
      {/* les marques des trois places */}
      {PLACES.map((x) => (
        <rect key={x} className="grue-place" x={x - 2} y={SOL + 1} width="4" height="1" />
      ))}
      <g transform={`translate(${cx} 0)`}>
        {/* le mât en treillis */}
        <path className="grue-acier" d="M0 5h2v16H0z" />
        <path className="grue-trou" d="M1 7h1v1H1zM0 10h1v1H0zM1 13h1v1H1zM0 16h1v1H0zM1 19h1v1H1z" />
        {/* la flèche, le contrepoids, la cabine */}
        <path className="grue-acier" d="M-4 4h15v1H-4zM-1 3h3v1h-3z" />
        <path className="grue-acier" d="M3 5h1v1H3zM5 5h1v1H5zM7 5h1v1H7zM9 5h1v1H9z" />
        <path className="grue-poids" d="M-4 5h3v2h-4z" />
        <path className="grue-cabine" d="M2 8h3v3H2z" />
        <path className="grue-vitre" d="M3 9h1v1H3z" />
        {/* le chariot et le câble */}
        <path className="grue-acier" d="M7 5h3v1H7z" />
        <path className="grue-cable" d={`M8 6h1v${Math.max(0, h - 6)}H8z`} />
        <path className={`grue-crochet${prise ? " prise" : ""}`} d={`M7 ${h}h3v1H7z`} />
        {/* le châssis et les roues (elles tournent d'un cran à chaque pas) */}
        <path className="grue-acier" d="M-3 21h9v2h-9z" />
        <path className="grue-roue" d={`M-2 23h3v2h-3zM3 23h3v2H3z`} />
        <path className="grue-trou" d={pas ? "M-1 23h1v1h-1zM4 24h1v1H4z" : "M-1 24h1v1h-1zM4 23h1v1H4z"} />
      </g>
      {/* la brique */}
      <path className="grue-brique" d={`M${bx - 2} ${by}h4v2h-4z`} />
      <path className="grue-joint" d={`M${bx} ${by}h1v1h-1z`} />
    </svg>
  );
}

/** La grue dans son écran cathodique, comme sur la page Outils. */
export function EcranGrue({ className }: { className?: string }) {
  return (
    <div className={`ecran-crt grue-ecran${className ? ` ${className}` : ""}`}>
      <Grue />
      <span className="ecran-crt-voile" aria-hidden="true" />
    </div>
  );
}
