"use client";

/**
 * Les objets des nouveautés, dans le style « lumière douce » :
 * un trait en dégradé qui brille, un intérieur coloré avec un reflet, un liseré clair et une étincelle.
 */
import { useId, type ReactNode } from "react";

type Couleurs = [string, string]; // [foncé, clair]

function Objet({ c, d, fond, children, etincelle, className }: { c: Couleurs; d: string; fond: string; children?: ReactNode; etincelle: [number, number]; className?: string }) {
  const id = useId().replace(/:/g, "");
  const [x, y] = etincelle;
  return (
    <svg viewBox="0 0 100 100" className={["objet", className].filter(Boolean).join(" ")} aria-hidden="true" style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={c[1]} />
          <stop offset="1" stopColor={c[0]} />
        </linearGradient>
        <radialGradient id={`f${id}`} cx="35%" cy="25%" r="85%">
          <stop offset="0" stopColor={c[1]} stopOpacity=".5" />
          <stop offset=".6" stopColor={c[0]} stopOpacity=".18" />
          <stop offset="1" stopColor={c[0]} stopOpacity=".05" />
        </radialGradient>
        <linearGradient id={`r${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset=".4" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={`h${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <g className="objet-flotte">
      <path d={d} stroke={`url(#g${id})`} strokeWidth="10" fill="none" opacity=".3" filter={`url(#h${id})`} />
      <path d={fond} fill={`url(#f${id})`} />
      <path d={fond} fill={`url(#r${id})`} />
      <path d={d} stroke={`url(#g${id})`} strokeWidth="2.4" fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <path d={d} stroke="#fff" strokeOpacity=".35" strokeWidth=".7" fill="none" strokeLinejoin="round" transform="translate(-.4 -.6)" />
      <g fill={`url(#g${id})`} stroke={`url(#g${id})`}>{children}</g>
      <path className="objet-etincelle" d={`M${x} ${y - 3.5} L${x + 0.9} ${y - 0.9} L${x + 3.5} ${y} L${x + 0.9} ${y + 0.9} L${x} ${y + 3.5} L${x - 0.9} ${y + 0.9} L${x - 3.5} ${y} L${x - 0.9} ${y - 0.9} Z`} fill="#fff" />
      </g>
    </svg>
  );
}

export const Pinceau = ({ className }: { className?: string }) => (
  <Objet className={className} c={["#3550ff", "#9fe8ff"]} d="M24 84 L70 26 M70 26 L78 33 L32 90 M24 84 Q18 92 14 97 Q26 96 32 90" fond="M24 84 L70 26 L78 33 L32 90 Z" etincelle={[70, 26]}>
    <circle cx="9" cy="86" r="2.2" opacity=".7" stroke="none" />
  </Objet>
);

export const Livre = ({ className }: { className?: string }) => (
  <Objet className={className} c={["#a040ff", "#ffb0e0"]} d="M50 30 Q32 20 12 26 L12 80 Q32 74 50 84 Q68 74 88 80 L88 26 Q68 20 50 30 Z M50 30 L50 84" fond="M50 30 Q32 20 12 26 L12 80 Q32 74 50 84 Q68 74 88 80 L88 26 Q68 20 50 30 Z" etincelle={[50, 30]}>
    <path d="M22 40 Q32 36 42 40 M22 50 Q32 46 42 50 M58 40 Q68 36 78 40" strokeWidth="1" fill="none" opacity=".5" />
  </Objet>
);

export const Radio = ({ className }: { className?: string }) => (
  <Objet className={className} c={["#0e9a7c", "#d8ffb0"]} d="M18 40 L82 40 Q90 40 90 48 L90 80 Q90 88 82 88 L18 88 Q10 88 10 80 L10 48 Q10 40 18 40 Z M66 40 L80 12" fond="M18 40 L82 40 Q90 40 90 48 L90 80 Q90 88 82 88 L18 88 Q10 88 10 80 L10 48 Q10 40 18 40 Z" etincelle={[80, 12]}>
    <path d="M22 56 L44 56 M22 64 L40 64 M22 72 L44 72" strokeWidth="1.4" strokeLinecap="round" fill="none" opacity=".6" />
    <g className="radio-bouton" style={{ transformOrigin: "64px 64px" }}>
      <circle cx="64" cy="64" r="11" fill="none" strokeWidth="1.6" />
      <circle cx="64" cy="55.5" r="2.2" stroke="none" />
    </g>
  </Objet>
);

export const Cadeau = ({ className }: { className?: string }) => (
  <Objet className={className} c={["#c99a00", "#fff6d0"]} d="M18 46 L82 46 L82 90 L18 90 Z M50 46 L50 90 M50 46 Q34 22 30 38 Q30 46 50 46 Q66 22 70 38 Q70 46 50 46" fond="M18 46 L82 46 L82 90 L18 90 Z" etincelle={[18, 46]} />
);

export const Sapin = ({ className }: { className?: string }) => (
  <Objet className={className} c={["#0e9a7c", "#9dffdf"]} d="M50 12 L66 40 L58 40 L74 64 L64 64 L82 88 L18 88 L36 64 L26 64 L42 40 L34 40 Z M50 88 L50 97" fond="M50 12 L66 40 L58 40 L74 64 L64 64 L82 88 L18 88 L36 64 L26 64 L42 40 L34 40 Z" etincelle={[66, 40]}>
    <path className="sapin-etoile" d="M50 3 L52.4 9.4 L59 10 L54 14 L55.6 20.6 L50 17 L44.4 20.6 L46 14 L41 10 L47.6 9.4 Z" fill="#fff6d0" stroke="none" />
  </Objet>
);
