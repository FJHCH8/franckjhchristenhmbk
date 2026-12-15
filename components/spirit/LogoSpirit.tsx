/**
 * Spirit Security : le logo. Le cheval cabré (l'image fournie par Franck, détourée et affinée : public/spirit), cerné
 * d'un contour d'or, debout sur un sol tracé au trait devant une chaîne de montagnes ; « Spirit » en grande écriture
 * western derrière lui, « SECURITY » en lettres de ranch entre deux filets.
 * L'ouverture, dans l'ordre : le sol se trace depuis le centre, les montagnes se dessinent, « Spirit » s'écrit, le
 * contour fait le tour du cheval, le cheval apparaît dedans, puis « SECURITY », les étoiles, et un reflet court une
 * fois le long du contour. Pas de rebond ni de grossissement. `pose` : le cheval seul, immobile (petit bouton).
 */
import type { CSSProperties } from "react";
import { Rochester, Rye } from "next/font/google";
import { CONTOUR } from "./contour";
import "./spirit.css";

const western = Rochester({ subsets: ["latin"], weight: "400", variable: "--sp-western", display: "swap" });
const ranch = Rye({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--sp-ranch", display: "swap" });

/** Les montagnes (repère 1600 × 1000, le sol à y = 870) : une chaîne au loin, une plus proche de chaque côté. */
const LOIN = "M330 870L430 742 480 768 600 600 676 690 760 632 840 700 930 590 1030 728 1090 700 1250 870";
const PRES_G = "M40 870L150 760 205 786 318 566 382 650 420 622 520 770 600 870";
const PRES_D = "M1000 870L1086 786 1150 812 1290 548 1352 628 1392 598 1494 752 1580 870";
/** Les neiges : un petit zigzag sous chaque grand sommet. */
const NEIGES = "M286 628L302 620 316 636 334 612 352 632M1258 612L1274 604 1290 622 1306 598 1326 616M572 650L588 642 600 656 614 640";
/** Le sol : la ligne d'horizon, une seconde plus courte dessous, des touffes d'herbe et quelques cailloux. */
const HERBES =
  "M262 870q4-22 14-32M270 870q1-14-7-24M402 870q3-16 11-22M1196 870q-3-18-12-27M1204 870q2-13 9-19M1338 870q-4-20-14-28M1346 870q1-12-5-20";
const CAILLOUX = "M470 896h22M520 902h10M1090 898h18M1140 904h9";
/** Les étoiles à quatre branches, semées dans le ciel. */
const ETOILES: [number, number, number][] = [
  [180, 250, 16],
  [1430, 210, 20],
  [1520, 420, 11],
  [96, 470, 10],
  [1250, 120, 9],
];
const etoile = (x: number, y: number, r: number) =>
  `M${x} ${y - r}Q${x + r * 0.14} ${y - r * 0.14} ${x + r} ${y}Q${x + r * 0.14} ${y + r * 0.14} ${x} ${y + r}Q${x - r * 0.14} ${y + r * 0.14} ${x - r} ${y}Q${x - r * 0.14} ${y - r * 0.14} ${x} ${y - r}z`;

export function LogoSpirit({ className, pose = false }: { className?: string; pose?: boolean }) {
  if (pose)
    return (
      <span className={["sp-logo sp-pose", className].filter(Boolean).join(" ")} role="img" aria-label="Spirit Security">
        {/* eslint-disable-next-line @next/next/no-img-element -- une petite image fixe, sans optimisation à faire */}
        <img src="/spirit/cheval-128.webp" alt="" width={95} height={128} draggable={false} />
      </span>
    );
  return (
    <span className={["sp-logo", western.variable, ranch.variable, className].filter(Boolean).join(" ")} role="img" aria-label="Spirit Security">
      <svg className="sp-scene" viewBox="0 0 1600 1000" aria-hidden="true">
        <defs>
          <linearGradient id="sp-roche" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#e2b76c" stopOpacity=".16" />
            <stop offset="1" stopColor="#e2b76c" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="sp-horizon" gradientUnits="userSpaceOnUse" x1="120" y1="0" x2="1480" y2="0">
            <stop offset="0" stopColor="#c99a52" stopOpacity="0" />
            <stop offset=".22" stopColor="#e2c48d" />
            <stop offset=".78" stopColor="#e2c48d" />
            <stop offset="1" stopColor="#c99a52" stopOpacity="0" />
          </linearGradient>
          {/* les montagnes s'effacent vers les bords du logo */}
          <linearGradient id="sp-bords" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".14" stopColor="#fff" />
            <stop offset=".86" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="sp-fondu" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="1000">
            <rect width="1600" height="1000" fill="url(#sp-bords)" />
          </mask>
        </defs>
        <g className="sp-etoiles" fill="#f3dea8">
          {ETOILES.map(([x, y, r], i) => (
            <path key={i} d={etoile(x, y, r)} style={{ "--i": i } as CSSProperties} />
          ))}
        </g>
        <g className="sp-monts" mask="url(#sp-fondu)">
          <path className="sp-loin" d={LOIN} style={{ "--l": 1280 } as CSSProperties} />
          <path d={PRES_G} style={{ "--l": 880 } as CSSProperties} />
          <path d={PRES_D} style={{ "--l": 900 } as CSSProperties} />
          <path className="sp-neige" d={NEIGES} style={{ "--l": 260 } as CSSProperties} />
        </g>
        <g className="sp-sol">
          {/* l'horizon part du centre, sous les sabots, vers les deux bords */}
          <path className="sp-horizon" d="M800 870H120" style={{ "--l": 680 } as CSSProperties} />
          <path className="sp-horizon" d="M800 870H1480" style={{ "--l": 680 } as CSSProperties} />
          <path className="sp-horizon sp-second" d="M800 892H430" style={{ "--l": 370 } as CSSProperties} />
          <path className="sp-horizon sp-second" d="M800 892H1170" style={{ "--l": 370 } as CSSProperties} />
          <path className="sp-herbe" d={HERBES} />
          <path className="sp-herbe" d={CAILLOUX} />
        </g>
      </svg>
      <span className="sp-mot" aria-hidden="true" translate="no">
        Spirit
      </span>
      <span className="sp-cavalier">
        {/* le contour vient avant l'image : son voile sombre passe sous le cheval, son trait d'or l'entoure */}
        <svg className="sp-contour" viewBox="0 0 817 1105" aria-hidden="true">
          <defs>
            <linearGradient id="sp-cerne" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="300" y2="1105">
              <stop offset="0" stopColor="#fff4d6" />
              <stop offset=".45" stopColor="#ecc983" />
              <stop offset="1" stopColor="#c48f45" />
            </linearGradient>
            {/* le contour s'arrête au sol : le cheval y pose ses sabots */}
            <clipPath id="sp-au-sol">
              <rect x="-200" y="-200" width="1217" height="1302" />
            </clipPath>
          </defs>
          {CONTOUR.map((c, i) => (
            <g key={i} clipPath="url(#sp-au-sol)" style={{ "--l": c.l } as CSSProperties}>
              <path className="sp-ombre" d={c.d} />
              <path className="sp-trait" d={c.d} />
              {i === 0 ? <path className="sp-reflet" d={c.d} /> : null}
            </g>
          ))}
        </svg>
        {/* eslint-disable-next-line @next/next/no-img-element -- l'image détourée garde sa transparence telle quelle */}
        <img className="sp-cheval" src="/spirit/cheval.webp" alt="" width={665} height={900} draggable={false} />
      </span>
      <span className="sp-sec" aria-hidden="true" translate="no">
        <i>✦</i>Security<i>✦</i>
      </span>
    </span>
  );
}
