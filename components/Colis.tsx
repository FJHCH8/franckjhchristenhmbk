"use client";

/**
 * Le colis en 8 bits (même famille que la grue : grille de pixels, couleurs franches), sur une grille de 48 × 36.
 * Il arrive, tremble, son scotch saute, ses rabats s'envolent, ses parois tombent à plat… et une main en sort,
 * doigt d'honneur levé. Tout est joué par le CSS (colis.css), en pas francs, une seule fois.
 */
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

export function Colis({ className }: { className?: string }) {
  return (
    <svg className={`colis${className ? ` ${className}` : ""}`} viewBox="0 0 48 36" shapeRendering="crispEdges" role="img" aria-label="🖕">
      <defs>
        <clipPath id="colis-sous-sol">
          <rect x="0" y="-20" width="48" height="52" />
        </clipPath>
      </defs>
      {/* le sol */}
      <path className="colis-sol" d="M2 32h44v1H2z" />
      <g className="colis-tout">
        {/* la paroi du fond (derrière la main), qui tombe en arrière */}
        <path className="colis-fond" d="M15 16h18v16H15z" />
        {/* la main, derrière les parois : elle monte une fois le colis ouvert */}
        <g clipPath="url(#colis-sous-sol)">
          <g className="colis-main" transform="translate(17 12)">
            <path className="colis-contour" d={chemin("#")} />
            <path className="colis-peau" d={chemin("o")} />
            <path className="colis-manche" d={chemin("s")} />
          </g>
        </g>
        {/* les deux parois de côté, qui tombent vers l'extérieur */}
        <path className="colis-cote g" d="M13 16h2v16h-2z" />
        <path className="colis-cote d" d="M33 16h2v16h-2z" />
        {/* la face avant, son scotch et son étiquette */}
        <g className="colis-face">
          <path className="colis-carton" d="M13 16h22v16H13z" />
          <path className="colis-ombre" d="M13 30h22v2H13z" />
          <path className="colis-etiquette" d="M15 24h7v5h-7z" />
          <path className="colis-ecrit" d="M16 25h5v1h-5zM16 27h3v1h-3z" />
          <path className="colis-fragile" d="M28 24h4v1h-4zM28 26h4v1h-4z" />
          <path className="colis-scotch" d="M23 16h2v8h-2z" />
        </g>
        {/* les rabats du dessus et leur scotch */}
        <path className="colis-rabat g" d="M13 13h11v3H13z" />
        <path className="colis-rabat d" d="M24 13h11v3H24z" />
        <path className="colis-scotch haut" d="M22 13h4v3h-4z" />
      </g>
    </svg>
  );
}
