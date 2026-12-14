/**
 * Le Pulpys Store façon années 80 : le logo aux 8 arches (Pulpy vu comme une enseigne au néon) et les icônes
 * des articles en tubes de néon.
 *  - les icônes sont tracées au « triple trait » : chaque tube est dessiné trois fois (large et rouge, moyen et de la
 *    couleur du fond, fin et rouge), ce qui donne deux contours et un fil au milieu, comme le logo ;
 *    les détails (le code, les lignes d'une lettre…) sont d'un seul trait crème ;
 *  - immobiles dans la vitrine ; dans la fiche, elles se tracent puis grésillent comme une vraie enseigne.
 * Pas de rebond ni de grossissement : des tracés et des fondus.
 */
import { Michroma } from "next/font/google";
import type { CSSProperties } from "react";
import "./neon.css";

/** la police du mot « pulpys » et des titres néon */
export const police80 = Michroma({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--f-80", display: "swap" });

export { IconeNeon } from "./Icones";

/** les 8 arches emboîtées, de la plus grande à la plus petite : des jambes droites et un sommet en demi-ellipse */
const ARCHES = Array.from({ length: 8 }, (_, k) => {
  const w = 58 - k * 6.7;
  const haut = 18 + k * 6.7 * 1.05;
  const ry = w * 1.12;
  const f = (n: number) => +n.toFixed(2);
  return `M${f(100 - w)} 118 V${f(haut + ry)} A${f(w)} ${f(ry)} 0 0 1 ${f(100 + w)} ${f(haut + ry)} V118`;
});

/**
 * Le logo Pulpys : les 8 arches qui se tracent de l'extérieur vers le cœur, le trait du sol, puis « pulpys » qui
 * s'allume ; ensuite une onde de lumière part du cœur et traverse les arches (le poulpe respire).
 */
export function LogoArches({ className, mot = true }: { className?: string; mot?: boolean }) {
  return (
    <span className={["nn-logo", police80.variable, className].filter(Boolean).join(" ")} role="img" aria-label="Pulpys">
      <svg viewBox="30 8 140 124" aria-hidden="true">
        {ARCHES.map((d, k) => (
          <path key={k} className="nn-arche" d={d} pathLength={1} style={{ "--k": k } as CSSProperties} />
        ))}
        <path className="nn-sol" d="M34 130 H166" pathLength={1} />
      </svg>
      {mot ? (
        <span className="nn-mot" aria-hidden="true">
          pulpys
        </span>
      ) : null}
    </span>
  );
}
