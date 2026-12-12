import type { CSSProperties } from "react";

/**
 * Les chiffres de Franck, d'après son dessin : des traits droits et des angles carrés, sur une grille de 8 × 16.
 * Le 1 part du haut à gauche et redescend à droite ; le 4 a sa tige décalée ; le 6 n'a pas de toit ;
 * le 7 est le 1 barré ; le 9 a sa boucle courte, à gauche.
 */
const TRAITS: Record<string, string> = {
  "0": "M0 0H8V16H0Z",
  "1": "M0 0H8V16",
  "2": "M0 0H8V8H0V16H8",
  "3": "M0 0H8V16H0M-1 8H8",
  "4": "M0 0V9H8M6 4.5V16",
  "5": "M8 0H0V8H8V16H0",
  "6": "M0 0V16H8V7H0",
  "7": "M0 0H8V16M1 7H8",
  "8": "M0 0H8V16H0ZM0 8H8",
  "9": "M8 0H0V6H5M8 0V16H-1",
};
const PAS = 12;

/**
 * Un nombre écrit avec ces chiffres (le reste du texte est ignoré). Avec `trace`, chaque chiffre se dessine,
 * trait après trait (`--k` : son rang). La couleur est celle du texte ; la hauteur, celle de la police (1em).
 */
export function Chiffres({ valeur, className, trace = false }: { valeur: string | number; className?: string; trace?: boolean }) {
  const chiffres = [...String(valeur)].filter((c) => c in TRAITS);
  const largeur = chiffres.length * PAS - (PAS - 8);
  return (
    <svg
      className={`chiffres${trace ? " chiffres-trace" : ""}${className ? ` ${className}` : ""}`}
      viewBox={`-2 -1.5 ${largeur + 4} 19`}
      style={{ width: `${((largeur + 4) / 19).toFixed(3)}em`, height: "1em" } as CSSProperties}
      role="img"
      aria-label={String(valeur)}
    >
      {chiffres.map((c, i) => (
        <path key={i} d={TRAITS[c]} transform={`translate(${i * PAS} 0)`} pathLength={1} style={{ "--k": i } as CSSProperties} />
      ))}
    </svg>
  );
}
