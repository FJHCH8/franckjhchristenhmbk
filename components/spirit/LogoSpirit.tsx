/**
 * Spirit Security : le logo au cheval (il remplace l'ancienne enseigne de la pharmacie).
 * Un mustang sauvage de profil, tête haute, dans un anneau d'or qu'il déborde : la protection, et la liberté.
 * Comme le logo Pulpys (components/c34/Neon.tsx) : le dessin se trace trait après trait, puis il vit — ici, un
 * souffle de lumière court le long de la crinière, comme le vent. Pas de rebond ni de grossissement.
 */
import { Bodoni_Moda, Jost } from "next/font/google";
import { useId, type CSSProperties } from "react";
import { ANNEAU, ANNEAU_PALE, DETAILS, ENCOLURE, MECHES, PROFIL, ruban } from "./geometrie";
import "./spirit.css";

/** « SPIRIT » : un didone, le dessin des grandes maisons ; « SECURITY » : une linéale fine, très espacée */
const didone = Bodoni_Moda({ subsets: ["latin", "latin-ext"], weight: ["500"], variable: "--sp-didone", display: "swap" });
const lineale = Jost({ subsets: ["latin", "latin-ext"], weight: ["400"], variable: "--sp-lineale", display: "swap" });

/** Les mèches en rubans (calculées une fois) */
const RUBANS = MECHES.map(([d, w]) => ruban(d, w, 0.6));

/** Le nom, en deux lignes : « Spirit », puis « Security » entre deux filets. */
export function MotSpirit({ className }: { className?: string }) {
  return (
    <span className={["sp-mot", didone.variable, lineale.variable, className].filter(Boolean).join(" ")} translate="no">
      <b>Spirit</b>
      <small>Security</small>
    </span>
  );
}

/**
 * Le logo : l'anneau se referme, le profil se trace d'un seul trait, l'œil s'ouvre, les mèches se déroulent de la
 * racine à la pointe ; puis le vent passe dans la crinière, sans fin. `pose` : le logo immobile (le petit bouton).
 */
export function LogoSpirit({ className, mot = true, pose = false }: { className?: string; mot?: boolean; pose?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const or = `url(#${id}o)`;
  return (
    <span className={["sp-logo", pose && "sp-pose", className].filter(Boolean).join(" ")} role="img" aria-label="Spirit Security">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}o`} x1="20" y1="10" x2="180" y2="190" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fff4d6" />
            <stop offset=".42" stopColor="#e6c57d" />
            <stop offset=".72" stopColor="#b88b40" />
            <stop offset="1" stopColor="#f2dda3" />
          </linearGradient>
          {pose
            ? null
            : MECHES.map(([d], k) => (
                <mask key={k} id={`${id}m${k}`} maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="200">
                  <path className="sp-guide" d={d} pathLength={1} style={{ "--k": k } as CSSProperties} />
                </mask>
              ))}
        </defs>
        <path className="sp-trait sp-anneau" d={ANNEAU} stroke={or} pathLength={1} />
        <path className="sp-trait sp-anneau sp-pale" d={ANNEAU_PALE} stroke={or} pathLength={1} />
        <path className="sp-trait sp-profil" d={PROFIL} stroke={or} pathLength={1} />
        <path className="sp-trait sp-encolure" d={ENCOLURE} stroke={or} pathLength={1} />
        {DETAILS.map((d, k) => (
          <path key={k} className="sp-trait sp-detail" d={d} stroke={or} pathLength={1} style={{ "--k": k } as CSSProperties} />
        ))}
        {RUBANS.map((d, k) => (
          <path key={k} className="sp-meche" d={d} fill={or} stroke={or} mask={pose ? undefined : `url(#${id}m${k})`} />
        ))}
        {pose
          ? null
          : MECHES.map(([d], k) => <path key={k} className="sp-vent" d={d} pathLength={1} style={{ "--k": k } as CSSProperties} />)}
      </svg>
      {mot ? <MotSpirit /> : null}
    </span>
  );
}
