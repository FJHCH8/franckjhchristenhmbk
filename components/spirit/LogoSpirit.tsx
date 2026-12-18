/**
 * Spirit Security : le logo. Un écu cordé d'or où le soleil se couche derrière les montagnes, le cheval cabré en
 * ombre noire bordée d'orange devant lui ; une bannière rouge « Spirit Security » (lettres western) traverse le bas
 * de l'écu, sous les sabots, et laisse dépasser sa pointe.
 * L'ouverture, dans l'ordre : la corde fait le tour de l'écu, la nuit s'y pose, le soleil monte, ses raies le
 * traversent, les montagnes se lèvent, les étoiles s'allument ; le bord orange du cheval se trace et l'ombre le
 * remplit ; la bannière se déroule depuis son centre, ses pans sortent, la devise paraît ; un reflet passe une fois
 * sur le soleil. Pas de rebond ni de grossissement.
 * `pose` : l'écu seul, immobile (petit bouton).
 */
"use client";

import { useId, type CSSProperties } from "react";
import { Sancreek } from "next/font/google";
import { SILHOUETTE } from "./contour";
import "./spirit.css";

const western = Sancreek({ subsets: ["latin"], weight: "400", variable: "--sp-western", display: "swap" });

/** L'écu (pointe en bas), dans le repère du logo, et son filet intérieur. */
// les deux partent du milieu du bord du haut : la jonction du tracé tombe sur une ligne droite, invisible
const ECU = "M105 40H190V155C190 230 142 265 105 290C68 265 20 230 20 155V40Z";
const FILET = "M105 53H177V153C177 221 134 252 105 274C76 252 33 221 33 153V53Z";
/** Deux étoiles à quatre branches, dans le coin de ciel à droite de la tête du cheval. */
const ETOILES = [
  "M171 88Q171.6 93.4 177 94Q171.6 94.6 171 100Q170.4 94.6 165 94Q170.4 93.4 171 88Z",
  "M150 58Q150.4 61.6 154 62Q150.4 62.4 150 66Q149.6 62.4 146 62Q149.6 61.6 150 58Z",
];
/** Les montagnes, en ombres noires (repère 1600 × 1000, réduites dans l'écu). */
const MONTS = [
  "M330 870L430 742 480 768 600 600 676 690 760 632 840 700 930 590 1030 728 1090 700 1250 870",
  "M40 870L150 760 205 786 318 566 382 650 420 622 520 770 600 870",
  "M1000 870L1086 786 1150 812 1290 548 1352 628 1392 598 1494 752 1580 870",
];
/** Les raies du soleil couchant : de plus en plus épaisses vers l'horizon. */
const RAIES = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ y: 162.8 + i * 8.26 + i * i * 0.28, h: 0.84 + i * 0.91 }));
/** Le cheval : 196 de haut, centré sur l'écu (le détourage fait 817 × 1105). */
const CHEVAL = `translate(${105 - (196 * 817) / 1105 / 2} 26) scale(${196 / 1105})`;

function Ecu({ id, anime }: { id: string; anime: boolean }) {
  const u = (n: string) => `url(#${id}-${n})`;
  return (
    <g className={anime ? "sp-ecu" : undefined}>
      <defs>
        <clipPath id={`${id}-ecu`}>
          <path d={ECU} />
        </clipPath>
        <clipPath id={`${id}-disque`}>
          <circle cx="105" cy="160" r="70" />
        </clipPath>
        <linearGradient id={`${id}-soleil`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe9a3" />
          <stop offset=".5" stopColor="#ff9a3d" />
          <stop offset="1" stopColor="#d92f62" />
        </linearGradient>
        <linearGradient id={`${id}-reflet`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".45" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <g clipPath={u("ecu")}>
        <rect className="sp-nuit" x="10" y="30" width="190" height="270" fill="#0e0a16" />
        {ETOILES.map((d, i) => (
          <path key={d} className="sp-etoile" d={d} fill="#f3dea8" style={{ "--i": i } as CSSProperties} />
        ))}
        <g className="sp-soleil" clipPath={u("disque")}>
          <rect x="35" y="90" width="140" height="140" fill={u("soleil")} />
          {RAIES.map((r, i) => (
            <rect key={i} className="sp-raie" x="35" y={r.y} width="140" height={r.h} fill="#000" style={{ "--i": i } as CSSProperties} />
          ))}
        </g>
        <g className="sp-monts">
          <g transform="translate(5 76) scale(.17)" fill="#000">
            {MONTS.map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
          <rect x="10" y="208" width="190" height="100" fill="#000" />
        </g>
        {anime ? <rect className="sp-lueur" x="-70" y="30" width="44" height="270" fill={u("reflet")} /> : null}
        <path className="sp-filet" d={FILET} fill="none" stroke="url(#sp-or)" strokeWidth="1.3" opacity=".7" />
      </g>
      {/* la corde : un liseré sombre, puis la torsade d'or (un motif en biais : nette dans les angles) */}
      <path className="sp-corde" d={ECU} pathLength={1} fill="none" stroke="#1c1207" strokeWidth="12.5" />
      <path className="sp-corde" d={ECU} pathLength={1} fill="none" stroke="url(#sp-tresse)" strokeWidth="9.5" />
      <g transform={CHEVAL}>
        <path className="sp-bord" d={SILHOUETTE} pathLength={1} fill="none" stroke="#ffbf6b" strokeWidth="33" strokeLinejoin="round" strokeLinecap="round" />
        <path className="sp-ombre" d={SILHOUETTE} fill="#000" />
      </g>
    </g>
  );
}

/** L'or et la torsade de la corde : identiques d'une instance à l'autre, un même nom suffit. */
const OR = (
  <>
    <linearGradient id="sp-or" x1="0" y1="0" x2=".4" y2="1">
      <stop offset="0" stopColor="#fff4d6" />
      <stop offset=".45" stopColor="#ecc983" />
      <stop offset="1" stopColor="#b98238" />
    </linearGradient>
    {/* un brin clair, un brin d'or, un creux sombre, en biais : la corde torsadée */}
    <pattern id="sp-tresse" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
      <rect width="6" height="6" fill="#dcae5f" />
      <rect width="2.2" height="6" fill="#fff0c8" />
      <rect x="2.2" width="1.4" height="6" fill="#efcd88" />
      <rect x="4.6" width="1.4" height="6" fill="#7a4d1c" />
    </pattern>
  </>
);

export function LogoSpirit({ className, pose = false }: { className?: string; pose?: boolean }) {
  const id = "sp" + useId().replace(/[^a-zA-Z0-9]/g, "");
  if (pose)
    return (
      <span className={["sp-logo sp-pose", className].filter(Boolean).join(" ")} role="img" aria-label="Spirit Security">
        <svg viewBox="12 20 186 278" aria-hidden="true">
          <defs>{OR}</defs>
          <Ecu id={id} anime={false} />
        </svg>
      </span>
    );
  return (
    <span className={["sp-logo", western.variable, className].filter(Boolean).join(" ")} role="img" aria-label="Spirit Security">
      <svg className="sp-dessin" viewBox="-64 16 338 290" aria-hidden="true">
        <defs>
          {OR}
          <linearGradient id={`${id}-texte`} x1="0" y1="0" x2="0" y2="1">
            <stop offset=".1" stopColor="#ffe3a0" />
            <stop offset="1" stopColor="#ff7a45" />
          </linearGradient>
          <path id={`${id}-courbe`} d="M3 267Q105 235 207 267" />
          <linearGradient id={`${id}-rouge`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8a1d1d" />
            <stop offset=".55" stopColor="#6b1515" />
            <stop offset="1" stopColor="#4a0d0d" />
          </linearGradient>
          <filter id={`${id}-flou`} x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>
        <Ecu id={id} anime />
        {/* la bannière traverse le bas de l'écu : deux pans, puis la bande qui se déroule depuis le centre */}
        <g className="sp-banniere">
          <path className="sp-pan sp-pan-g" d="M1 244L-55 252-41 276-57 300 1 294Z" fill="#3d0d0d" stroke="url(#sp-or)" strokeWidth="2" strokeLinejoin="round" />
          <path className="sp-pan sp-pan-d" d="M209 244L265 252 251 276 267 300 209 294Z" fill="#3d0d0d" stroke="url(#sp-or)" strokeWidth="2" strokeLinejoin="round" />
          {/* les plis : là où la bande passe devant ses pans */}
          <path className="sp-pli" d="M-13 284L1 294V284Z" fill="#1e0505" />
          <path className="sp-pli" d="M223 284L209 294V284Z" fill="#1e0505" />
          {/* l'ombre de la bande sur l'écu */}
          <path className="sp-ombre-bande" d="M-13 238Q105 206 223 238V290Q105 258-13 290Z" fill="#000" opacity=".45" filter={`url(#${id}-flou)`} />
          <path className="sp-bande" d="M-13 234Q105 202 223 234V284Q105 252-13 284Z" fill={`url(#${id}-rouge)`} stroke="url(#sp-or)" strokeWidth="2.5" strokeLinejoin="round" />
          <text className="sp-devise" fill={`url(#${id}-texte)`}>
            <textPath href={`#${id}-courbe`} startOffset="50%" textAnchor="middle">
              SPIRIT SECURITY
            </textPath>
          </text>
        </g>
      </svg>
    </span>
  );
}
