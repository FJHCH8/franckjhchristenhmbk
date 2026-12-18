/**
 * Spirit Security : le logo. Un écu cordé d'or où le soleil se couche derrière les montagnes, le cheval cabré en
 * ombre noire bordée d'orange devant lui ; à droite « Spirit » en lettres western dégradées, un filet de corde et
 * « SECURITY » ; dessous, la bannière rouge « Spirit Security ».
 * L'ouverture, dans l'ordre : la corde fait le tour de l'écu, la nuit s'y pose, le soleil monte, ses raies le
 * traversent, les montagnes se lèvent ; le bord orange du cheval se trace et l'ombre le remplit ; « Spirit »
 * s'écrit, la corde se tend, « SECURITY » paraît ; la bannière se déroule depuis son centre, ses pans sortent, puis
 * un reflet passe une fois sur le soleil. Pas de rebond ni de grossissement.
 * `pose` : l'écu seul, immobile (petit bouton).
 */
"use client";

import { useId, type CSSProperties } from "react";
import { Rye, Sancreek } from "next/font/google";
import { SILHOUETTE } from "./contour";
import "./spirit.css";

const western = Sancreek({ subsets: ["latin"], weight: "400", variable: "--sp-western", display: "swap" });
const ranch = Rye({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--sp-ranch", display: "swap" });

/** L'écu (pointe en bas), dans le repère du logo. */
const ECU = "M20 40H190V141C190 207 142 238 105 260C68 238 20 207 20 141Z";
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
        <rect className="sp-nuit" x="10" y="30" width="190" height="240" fill="#0e0a16" />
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
          <rect x="10" y="208" width="190" height="70" fill="#000" />
        </g>
        {anime ? <rect className="sp-lueur" x="-70" y="30" width="44" height="240" fill={u("reflet")} /> : null}
      </g>
      {/* la corde : un trait d'or, puis ses torsades par-dessus */}
      <path className="sp-corde" d={ECU} pathLength={1} fill="none" stroke="url(#sp-or)" strokeWidth="9" />
      <path className="sp-torsade" d={ECU} fill="none" stroke="#5a3b12" strokeWidth="9" strokeDasharray="2.5 7" opacity=".55" />
      <g transform={CHEVAL}>
        <path className="sp-bord" d={SILHOUETTE} pathLength={1} fill="none" stroke="#ffbf6b" strokeWidth="33" strokeLinejoin="round" />
        <path className="sp-ombre" d={SILHOUETTE} fill="#000" />
      </g>
    </g>
  );
}

/** Le dégradé d'or de la corde : un seul par page suffit, il ne dépend pas de l'instance. */
const OR = (
  <linearGradient id="sp-or" x1="0" y1="0" x2=".4" y2="1">
    <stop offset="0" stopColor="#fff4d6" />
    <stop offset=".45" stopColor="#ecc983" />
    <stop offset="1" stopColor="#b98238" />
  </linearGradient>
);

export function LogoSpirit({ className, pose = false }: { className?: string; pose?: boolean }) {
  const id = "sp" + useId().replace(/[^a-zA-Z0-9]/g, "");
  if (pose)
    return (
      <span className={["sp-logo sp-pose", className].filter(Boolean).join(" ")} role="img" aria-label="Spirit Security">
        <svg viewBox="12 20 186 248" aria-hidden="true">
          <defs>{OR}</defs>
          <Ecu id={id} anime={false} />
        </svg>
      </span>
    );
  return (
    <span className={["sp-logo", western.variable, ranch.variable, className].filter(Boolean).join(" ")} role="img" aria-label="Spirit Security">
      <svg className="sp-dessin" viewBox="0 12 544 340" aria-hidden="true">
        <defs>
          {OR}
          <linearGradient id={`${id}-texte`} x1="0" y1="0" x2="0" y2="1">
            <stop offset=".1" stopColor="#ffe3a0" />
            <stop offset="1" stopColor="#ff7a45" />
          </linearGradient>
          <path id={`${id}-courbe`} d="M119 314Q268 282 417 314" />
        </defs>
        <Ecu id={id} anime />
        {/* la bannière : deux pans, puis la bande qui se déroule depuis le centre */}
        <g className="sp-banniere">
          <path className="sp-pan sp-pan-g" d="M117 290L61 298 75 322 59 346 117 340Z" fill="#3d0d0d" stroke="url(#sp-or)" strokeWidth="2" />
          <path className="sp-pan sp-pan-d" d="M419 290L475 298 461 322 477 346 419 340Z" fill="#3d0d0d" stroke="url(#sp-or)" strokeWidth="2" />
          <path className="sp-bande" d="M103 280Q268 248 433 280V330Q268 298 103 330Z" fill="#6b1515" stroke="url(#sp-or)" strokeWidth="2.5" />
          <text className="sp-devise" fill={`url(#${id}-texte)`}>
            <textPath href={`#${id}-courbe`} startOffset="50%" textAnchor="middle">
              Spirit Security
            </textPath>
          </text>
        </g>
      </svg>
      {/* le nom, en HTML : il s'écrit de gauche à droite (un découpage qui marche aussi sur Safari) */}
      <span className="sp-mot" aria-hidden="true" translate="no">
        Spirit
      </span>
      <span className="sp-filet" aria-hidden="true" />
      <span className="sp-sec" aria-hidden="true" translate="no">
        Security
      </span>
    </span>
  );
}
