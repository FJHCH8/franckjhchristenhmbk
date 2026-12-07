/**
 * Le panneau d'avertissement FJHC : triangle équilatéral (façon ISO 7010), fond rouge, bande et signe blancs.
 * Posé sur toutes les pages d'erreur (404, bug, page en construction), derrière un écran cathodique.
 */
import "./ecran-crt.css";
import "./panneau-danger.css";

const ROUGE = "#c8102e";
const COTE = 200;
const HAUTEUR = (COTE * Math.sqrt(3)) / 2;

/** Le triangle réduit depuis son centre de gravité (k = 1 : le bord extérieur). */
function triangle(k: number) {
  const cy = (HAUTEUR * 2) / 3;
  const points = [
    [0, -cy],
    [COTE / 2, HAUTEUR - cy],
    [-COTE / 2, HAUTEUR - cy],
  ].map(([x, y]) => `${(x! * k).toFixed(2)} ${(y! * k).toFixed(2)}`);
  return `M${points.join("L")}Z`;
}

/** Le panneau seul, en vectoriel. */
export function PanneauDanger({ className }: { className?: string }) {
  return (
    <svg className={`panneau-danger${className ? ` ${className}` : ""}`} viewBox="-112 -128 224 196" role="img" aria-label="Danger">
      <path d={triangle(1)} fill={ROUGE} stroke={ROUGE} strokeWidth="10" strokeLinejoin="round" />
      <path d={triangle(0.86)} fill="none" stroke="#fff" strokeWidth="12" strokeLinejoin="round" />
      {/* le signe, symétrique : deux bras égaux en haut, la tige au centre, deux pieds égaux en bas */}
      <g transform="translate(0 4) scale(.74)" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="butt" strokeLinejoin="miter">
        <path className="pd-trait" d="M-22 -40V-4H22V-40" pathLength={1} />
        <path className="pd-trait" d="M0 -40V40" pathLength={1} />
        <path className="pd-trait" d="M-22 40V20H22V40" pathLength={1} />
      </g>
    </svg>
  );
}

/** Le panneau dans un écran cathodique : balayage, luminophores, verre bombé, reflet. */
export function EcranDanger({ className }: { className?: string }) {
  return (
    <div className={`ecran-crt ecran-danger${className ? ` ${className}` : ""}`}>
      <PanneauDanger />
      <span className="ecran-crt-voile" aria-hidden="true" />
    </div>
  );
}
