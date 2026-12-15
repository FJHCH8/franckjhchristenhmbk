/**
 * Spirit Security : le logo. Le cheval cabré (l'image fournie par Franck, détourée et affinée : public/spirit) et,
 * derrière lui, « Spirit » en grande écriture western, « SECURITY » en lettres de ranch entre deux filets.
 * L'ouverture : « Spirit » s'écrit de gauche à droite, le cheval monte en fondu, puis « SECURITY » et ses filets.
 * Pas de rebond ni de grossissement. `pose` : le cheval seul, immobile (le petit bouton de la page de ban).
 */
import { Rochester, Rye } from "next/font/google";
import "./spirit.css";

const western = Rochester({ subsets: ["latin"], weight: "400", variable: "--sp-western", display: "swap" });
const ranch = Rye({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--sp-ranch", display: "swap" });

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
      <span className="sp-mot" aria-hidden="true" translate="no">
        Spirit
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element -- l'image détourée garde sa transparence telle quelle */}
      <img className="sp-cheval" src="/spirit/cheval.webp" alt="" width={665} height={900} draggable={false} />
      <span className="sp-sec" aria-hidden="true" translate="no">
        <i>✦</i>Security<i>✦</i>
      </span>
    </span>
  );
}
