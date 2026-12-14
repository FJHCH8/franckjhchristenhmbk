/**
 * Les icônes des articles du Pulpys Store, d'après les dessins de Franck.
 *  - `simple` : le néon d'un seul trait (les petites tailles) ; sans : le « triple trait » de l'enseigne ;
 *  - `vrai` : le rendu « objet » façon Windows 7 : de vraies matières (papier, chrome, verre, plastique noir laqué,
 *    or), un éclairage venu d'en haut à gauche, un reflet brillant, une ombre portée ; les tubes rouges deviennent
 *    des tubes laqués en relief (une tranche sombre dessous, un reflet blanc dessus) ;
 *  - `echos` : deux échos décalés en diagonale (les logos peints des années 80) ;
 *  - `joue` : le générique d'apparition (neon.css).
 * Chaque icône a ses dégradés à elle (identifiants uniques) : une icône cachée ne prive pas les autres des leurs.
 */
import { useId, type CSSProperties, type ReactNode } from "react";

/** les icônes, sur une grille de 48 (ou v) : l = les tubes, p = les détails crème. D'après les dessins de Franck. */
const NEON: Record<string, { v?: string; l: string[]; p: string[] }> = {
  // le logo de Franck en sphère : le carré devient une boule, la barre du milieu son équateur, la diagonale un grand
  // cercle penché, et le trait du V part du bas de la boule vers le haut à droite
  site: { l: ["M3.5 27 a16.5 16.5 0 1 0 33 0 a16.5 16.5 0 1 0 -33 0", "M3.5 27 Q20 31.5 36.5 27", "M8.33 38.67 Q21.6 28.6 31.67 15.33", "M31.67 38.67 L45.5 7.5"], p: [] },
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


/* ---------------- les matières (dégradés), propres à chaque icône ---------------- */
type Arrets = [number, string, number?][];
const lin = (id: string, x2: number, y2: number, arrets: Arrets, x1 = 0, y1 = 0) => (
  <linearGradient key={id} id={id} x1={x1} y1={y1} x2={x2} y2={y2}>
    {arrets.map(([o, c, a], i) => (
      <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />
    ))}
  </linearGradient>
);
const rad = (id: string, cx: number, cy: number, r: number, arrets: Arrets) => (
  <radialGradient key={id} id={id} cx={cx} cy={cy} r={r}>
    {arrets.map(([o, c, a], i) => (
      <stop key={i} offset={o} stopColor={c} stopOpacity={a ?? 1} />
    ))}
  </radialGradient>
);

/** les matières : u est le préfixe unique de l'icône */
function matieres(u: string) {
  return [
    // le tube laqué rouge : clair en haut, profond en bas (dans tout le dessin, de y 4 à y 46)
    <linearGradient key="t" id={`${u}t`} gradientUnits="userSpaceOnUse" x1="0" y1="4" x2="0" y2="46">
      <stop offset="0" stopColor="#ff9a90" />
      <stop offset=".38" stopColor="#ff3b30" />
      <stop offset=".72" stopColor="#c4170e" />
      <stop offset="1" stopColor="#6e0906" />
    </linearGradient>,
    lin(`${u}rg`, 0, 1, [[0, "#ff8a80"], [0.45, "#e3261b"], [1, "#7a0a06"]]),
    rad(`${u}rs`, 0.36, 0.3, 0.78, [[0, "#ffc2bb"], [0.22, "#ff5348"], [0.62, "#c4170e"], [1, "#3d0503"]]),
    lin(`${u}pa`, 0, 1, [[0, "#fffdf7"], [0.6, "#f6eedb"], [1, "#e4d5b0"]]),
    lin(`${u}pd`, 0, 1, [[0, "#e9dcbc"], [1, "#b8a375"]]),
    lin(`${u}ch`, 1, 0, [[0, "#5d6068"], [0.18, "#c9ccd3"], [0.36, "#ffffff"], [0.55, "#a2a5ad"], [0.8, "#e4e6ea"], [1, "#55585f"]]),
    lin(`${u}nb`, 0, 1, [[0, "#4b4b52"], [0.12, "#26262b"], [0.6, "#121215"], [1, "#030304"]]),
    lin(`${u}gl`, 0, 1, [[0, "#ffffff", 0.62], [0.55, "#ffffff", 0.1], [1, "#ffffff", 0]]),
    lin(`${u}or`, 1, 0, [[0, "#6e4405"], [0.22, "#d99a1e"], [0.42, "#fff3c2"], [0.58, "#ffd25a"], [0.8, "#b9790f"], [1, "#5e3a04"]]),
    rad(`${u}ir`, 0.5, 0.5, 0.5, [[0, "#ffb0a8"], [0.35, "#ff3b30"], [0.75, "#a3120b"], [1, "#3d0503"]]),
    rad(`${u}bl`, 0.5, 0.42, 0.62, [[0, "#ffffff"], [0.6, "#f1ece4"], [1, "#b7afa2"]]),
    rad(`${u}ve`, 0.42, 0.38, 0.62, [[0, "#5a1a16"], [0.45, "#1d0605"], [1, "#000000"]]),
    rad(`${u}om`, 0.5, 0.5, 0.5, [[0, "#000000", 0.75], [1, "#000000", 0]]),
  ];
}

/** l'étoile taillée : dix facettes du centre vers les arêtes, chacune éclairée selon son orientation */
const POINTES: [number, number][] = [
  [24, 6.5], [28.6, 18.7], [41.6, 19.3], [31.4, 27.4], [34.9, 40], [24, 32.8], [13.1, 40], [16.6, 27.4], [6.4, 19.3], [19.4, 18.7],
];
const FACETTES = POINTES.map((a, i) => {
  const b = POINTES[(i + 1) % 10]!;
  const c: [number, number] = [24, 25];
  // la normale de l'arête (vers l'extérieur), comparée à la lumière venue d'en haut à gauche
  const mx = (a[0] + b[0]) / 2 - c[0], my = (a[1] + b[1]) / 2 - c[1];
  const n = Math.hypot(mx, my) || 1;
  const l = (-mx * 0.62 - my * 0.78) / n; // -1 (dans l'ombre) .. 1 (en pleine lumière)
  const t = (l + 1) / 2;
  const mix = (x: number, y: number) => Math.round(x + (y - x) * t);
  const fill = `rgb(${mix(120, 255)},${mix(10, 128)},${mix(6, 112)})`;
  return { d: `M24 25 L${a[0]} ${a[1]} L${b[0]} ${b[1]} Z`, fill };
});

/** sous les tubes : le corps de l'objet (papier, boîtier, sphère…) et son ombre portée */
function corps(id: string, u: string): ReactNode {
  const f = (n: string) => `url(#${u}${n})`;
  switch (id) {
    case "lettre":
      return (
        <>
          <rect x="7" y="12.5" width="34" height="23.5" fill={f("pa")} />
          <path d="M7 36 L20.5 24.2 M41 36 L27.5 24.2" stroke="#a8925f" strokeWidth=".7" strokeOpacity=".55" fill="none" />
          <path d="M7 12.5 L24 25.5 L41 12.5 Z" fill={f("pd")} />
          <path d="M7 12.5 L24 25.5 L41 12.5" stroke="#fff" strokeOpacity=".7" strokeWidth=".6" fill="none" transform="translate(0 1.1)" />
        </>
      );
    case "audio":
      return (
        <>
          <ellipse cx="24" cy="41.2" rx="8.6" ry="2" fill={f("nb")} />
          <path d="M17 13.5 a7 7 0 0 1 14 0 V23.5 a7 7 0 0 1 -14 0 Z" fill={f("ch")} />
          <g fill="#2a2c31" fillOpacity=".55">
            {[9.5, 12, 14.5, 17, 19.5, 22, 24.5, 27].flatMap((y) =>
              [19.75, 22.25, 24.75, 27.25].map((x) => <circle key={`${x}-${y}`} cx={x + (y % 5 ? 0 : 1.25)} cy={y} r=".55" />),
            )}
          </g>
        </>
      );
    case "video":
      return (
        <>
          <rect x="4" y="15" width="40" height="30" rx="1" fill={f("nb")} />
          <path d="M16 15 L18.5 8 H29.5 L32 15 Z" fill={f("nb")} />
          <rect x="7.5" y="11" width="5.5" height="4" fill="#e9eef7" />
          <rect x="7.5" y="11" width="5.5" height="1.8" fill="#fff" />
          {/* l'objectif : une bague chromée, le verre traité, ses reflets */}
          <circle cx="24" cy="30" r="10.4" fill={f("ch")} />
          <circle cx="24" cy="30" r="8.2" fill={f("ve")} />
          <circle cx="24" cy="30" r="5.4" fill="none" stroke="#ff3b30" strokeOpacity=".35" strokeWidth=".7" />
        </>
      );
    case "montage":
      return (
        <>
          <path d="M2.5 24 Q24 -3 45.5 24 Q24 51 2.5 24 Z" fill={f("bl")} />
          <circle cx="24" cy="24" r="7.5" fill={f("ir")} />
          <circle cx="24" cy="24" r="4.3" fill="#120202" />
        </>
      );
    case "autographe":
      return (
        <>
          <path d="M24 31 L15 19 L19 7.5 H29 L33 19 Z" fill={f("or")} />
          <path d="M19.4 11 H28.6 M18.6 13.4 H29.4" stroke="#6e4405" strokeOpacity=".5" strokeWidth=".55" fill="none" />
          <path d="M24 31 L15 19 L19 7.5 H24 Z" fill="#fff" fillOpacity=".16" />
        </>
      );
    case "document":
      return (
        <>
          {/* une seconde feuille dessous, décalée : le dossier a de l'épaisseur */}
          <path d="M14 8.5 H31 L39.5 17 V44.5 H14 Z" fill={f("pd")} />
          <path d="M11.5 6 H29 L37 14 V42 H11.5 Z" fill={f("pa")} />
          {/* l'en-tête rouge, une ligne de titre, le tampon validé */}
          {/* la marge rouge des cahiers, puis les lignes bleutées du papier réglé */}
          <path d="M14 6 V42" stroke="#e3261b" strokeOpacity=".45" strokeWidth=".6" />
          <path d="M14.6 19 H34.6 M14.6 25 H34.6 M14.6 31 H34.6" stroke="#9fb4d6" strokeOpacity=".35" strokeWidth=".45" />
          <rect x="15.5" y="10" width="10.5" height="3.2" fill={f("rg")} />
          <path d="M15.5 16 H26" stroke="#b9a375" strokeWidth=".8" />
          <circle cx="30.6" cy="36.2" r="3.6" fill="none" stroke="#e3261b" strokeWidth="1" strokeOpacity=".85" />
          <path d="M28.9 36.3 L30.2 37.6 L32.5 35" stroke="#e3261b" strokeWidth="1" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {/* le coin corné et son ombre */}
          <path d="M29 14 H37 L35.6 15.6 H29.8 Z" fill="#000" fillOpacity=".16" />
          <path d="M29 6 V14 H37 Z" fill={f("pd")} />
        </>
      );
    case "coaching":
      return (
        <>
          {FACETTES.map((x, i) => (
            <path key={i} d={x.d} fill={x.fill} />
          ))}
        </>
      );
    case "dlc":
      return (
        <>
          <path d="M8.5 3.5 H32.5 V14 L39.5 21 V44.5 H8.5 Z" fill={f("nb")} />
          <rect x="10.8" y="15.2" width="26.4" height="27.2" rx="1.2" fill="#3a0503" />
          <rect x="10.8" y="15.2" width="26.4" height="27.2" rx="1.2" fill={f("rg")} fillOpacity=".38" />
          <path d="M39.5 25 h-1.4 M39.5 27.2 h-1.4 M39.5 29.4 h-1.4" stroke="#000" strokeWidth=".7" />
        </>
      );
    case "conlang":
      return (
        <>
          <rect x="0.5" y="5" width="48" height="38" rx="4" fill={f("nb")} />
          <rect x="1" y="5.5" width="47" height="37" rx="3.6" fill="none" stroke="#fff" strokeOpacity=".12" strokeWidth=".6" />
        </>
      );
    case "site":
      return (
        <>
          <circle cx="20" cy="27" r="16.5" fill={f("rs")} />
          <g fill="none" stroke="#ffd2cc" strokeOpacity=".3" strokeWidth=".6">
            <ellipse cx="20" cy="27" rx="7" ry="16.5" />
            <ellipse cx="20" cy="27" rx="13" ry="16.5" />
            <path d="M5.2 19.5 Q20 22.5 34.8 19.5 M5.2 34.5 Q20 37.5 34.8 34.5" />
          </g>
        </>
      );
    case "discussion":
      return (
        <>
          <g stroke={f("rg")} strokeWidth="6.2" strokeLinecap="round" fill="none">
            <path d="M15.5 27 V10 M22 26 V7 M28.5 26 V8.5 M35 27 V13 M14 33 L8.5 25" />
          </g>
          <path d="M12.4 26 H38.1 V33 Q38.1 45.1 25 45.1 Q12.4 45.1 12.4 33 Z" fill={f("rg")} />
        </>
      );
    default:
      return null;
  }
}

/** au-dessus des tubes : les reflets (le verni brillant de Windows 7) et les éclats */
function dessus(id: string, u: string): ReactNode {
  const f = (n: string) => `url(#${u}${n})`;
  switch (id) {
    case "lettre":
      return (
        <>
          {/* le cachet de cire, où le cœur se pose */}
          <circle cx="24" cy="30.4" r="5.4" fill={f("rs")} />
          <circle cx="24" cy="30.4" r="4.3" fill="none" stroke="#5c0808" strokeOpacity=".5" strokeWidth=".6" />
          <path d="M7.5 13 H40.5 L24 25.6 Z" fill={f("gl")} opacity=".45" />
        </>
      );
    case "audio":
      return <path d="M18.6 13.6 a5.4 5.4 0 0 1 4.4 -5.1 V28.2 a5.6 5.6 0 0 1 -4.4 -4.8 Z" fill="#fff" fillOpacity=".38" />;
    case "video":
      return (
        <>
          <rect x="4.5" y="15.5" width="39" height="11" fill={f("gl")} opacity=".32" />
          <path d="M18.7 26.4 a6.4 6.4 0 0 1 6.6 -3.4" stroke="#fff" strokeOpacity=".75" strokeWidth="1.1" strokeLinecap="round" fill="none" />
          <circle cx="27.6" cy="33.2" r=".9" fill="#ff6a5f" fillOpacity=".8" />
        </>
      );
    case "montage":
      return (
        <>
          <circle cx="21.2" cy="21" r="1.7" fill="#fff" fillOpacity=".92" />
          <circle cx="26.9" cy="27" r=".7" fill="#fff" fillOpacity=".7" />
          <path d="M6 22 Q24 4 42 22 Q24 12 6 22 Z" fill={f("gl")} opacity=".5" />
        </>
      );
    case "autographe":
      return <path d="M20 8.2 H24 V19 L22 28 L16 19.2 Z" fill={f("gl")} opacity=".35" />;
    case "document":
      return (
        <>
          {/* le trombone chromé qui tient les feuilles */}
          <path d="M15.2 3.6 V12.6 a1.9 1.9 0 0 0 3.8 0 V5.4 a1.15 1.15 0 0 0 -2.3 0 V11.6" stroke={f("ch")} strokeWidth="1" fill="none" strokeLinecap="round" />
          <path d="M12 6.5 H28.5 L20 24 H12 Z" fill={f("gl")} opacity=".28" />
        </>
      );
    case "coaching":
      return <path d="M24 6.5 L28.6 18.7 L24 25 Z M6.4 19.3 L19.4 18.7 L24 25 Z" fill="#fff" fillOpacity=".22" />;
    case "dlc":
      return <path d="M9 4 H32 V13.6 L26 19.5 H9 Z" fill={f("gl")} opacity=".3" />;
    case "conlang":
      return <rect x="1" y="5.5" width="47" height="14" rx="3.6" fill={f("gl")} opacity=".22" />;
    case "site":
      return <ellipse cx="14.5" cy="19" rx="8.5" ry="5" transform="rotate(-32 14.5 19)" fill={f("gl")} opacity=".8" />;
    case "discussion":
      return <path d="M13.6 27.5 Q13.6 40 20 42.6" stroke="#fff" strokeOpacity=".35" strokeWidth="1.2" fill="none" strokeLinecap="round" />;
    default:
      return null;
  }
}

/** l'ombre portée sous l'objet */
const OMBRE: Record<string, [number, number, number]> = {
  lettre: [24, 38.4, 17], audio: [24, 43.6, 10], video: [24, 46.6, 20], montage: [24, 40, 15], autographe: [24, 42, 14],
  document: [26, 46.4, 14], coaching: [24, 42.4, 13], dlc: [24, 46.4, 15], conlang: [24.5, 45, 22], site: [20, 45.3, 13], discussion: [25, 46.6, 12],
};

/**
 * L'icône d'un article. `trace` : elle se dessine (ancienne fiche) ; `simple` : un seul trait, pour les petites
 * tailles ; `vrai` : l'objet façon Windows 7 ; `echos` : deux échos décalés ; `joue` : son générique d'apparition.
 */
export function IconeNeon({ id, className, trace, simple, echos, joue, vrai }: { id: string; className?: string; trace?: boolean; simple?: boolean; echos?: boolean; joue?: boolean; vrai?: boolean }) {
  const u = `nn${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const ic = NEON[id];
  if (!ic) return null;
  const tubes = (c: string) => (
    <g className={c}>
      {ic.l.map((d, i) => (
        <path key={i} d={d} pathLength={1} style={{ "--k": i } as CSSProperties} />
      ))}
    </g>
  );
  const om = OMBRE[id];
  return (
    <svg
      className={["nn-ic", `nn-id-${id}`, trace ? "nn-trace" : "", simple ? "nn-simple" : "", echos ? "nn-echos" : "", joue ? "nn-joue" : "", vrai ? "nn-vrai" : "", className].filter(Boolean).join(" ")}
      viewBox={ic.v ?? "0 0 48 48"}
      style={vrai ? ({ "--nn-tube": `url(#${u}t)` } as CSSProperties) : undefined}
      aria-hidden="true"
    >
      {vrai ? <defs>{matieres(u)}</defs> : null}
      {echos ? (
        <>
          {tubes("nn-e2")}
          {tubes("nn-e1")}
        </>
      ) : null}
      {vrai && om ? <ellipse className="nn-om" cx={om[0]} cy={om[1]} rx={om[2]} ry={om[2] * 0.16} fill={`url(#${u}om)`} /> : null}
      {vrai ? <g className="nn-c">{corps(id, u)}</g> : null}
      <g className="nn-t">
        {vrai ? (
          <>
            {tubes("nn-x")}
            {tubes("nn-w")}
            {tubes("nn-h")}
          </>
        ) : simple ? (
          tubes("nn-w")
        ) : (
          <>
            {tubes("nn-w")}
            {tubes("nn-g")}
            {tubes("nn-f")}
          </>
        )}
      </g>
      {vrai ? <g className="nn-v">{dessus(id, u)}</g> : null}
      <g className="nn-p">
        {ic.p.map((d, i) => (
          <path key={i} d={d} pathLength={1} style={{ "--k": i } as CSSProperties} />
        ))}
      </g>
    </svg>
  );
}
