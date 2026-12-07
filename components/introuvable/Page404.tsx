"use client";

/**
 * La page 404, dessinée par Franck : le panneau d'avertissement FJHC (dans son effet cathodique),
 * « 404 » écrit en signes FJHC juste en dessous, la question, et un bouton retour.
 * Les textes suivent la langue du visiteur (l'allemand par défaut).
 */
import { PiedLogo } from "@/components/LogoFjhc";
import { useEffect, useState } from "react";
import { useTraduire } from "@/components/Locale";
import { EcranDanger } from "@/components/PanneauDanger";
import "@/components/teodor/teodor.css";
import "./introuvable.css";

/** Les signes : le 4 (case et marche) et le signe du milieu, posés sur une grille de 20 de haut. */
const QUATRE = ["M0 0H6V20", "M0 0V8H6", "M6 12H12V20"];
const MILIEU = ["M0 0H10", "M5 0V20", "M0 20H10"];
const SIGNES = [
  { x: 0, t: QUATRE },
  { x: 18, t: MILIEU },
  { x: 34, t: QUATRE },
];

/** « 404 » en signes FJHC : chaque trait se trace l'un après l'autre, une fois le panneau allumé. */
function Signes404() {
  let k = 0;
  return (
    <svg className="e4-signes" viewBox="-2 -2 50 24" role="img" aria-label="404">
      {SIGNES.map((s, i) => (
        <g key={i} transform={`translate(${s.x} 0)`}>
          {s.t.map((d) => (
            <path key={d} d={d} pathLength={1} style={{ "--k": k++ } as React.CSSProperties} />
          ))}
        </g>
      ))}
    </svg>
  );
}

function Retour() {
  const t = useTraduire();
  const revenir = () => {
    // on revient d'où l'on vient ; sans page d'avant (lien ouvert directement), on va à l'accueil
    if (window.history.length > 1 && document.referrer.startsWith(window.location.origin)) window.history.back();
    else window.location.assign("/");
  };
  return (
    <button type="button" className="e4-bt e4-pri" onClick={revenir}>
      <svg viewBox="0 0 24 24" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
        <path d="M8 11h12v2H8zm0-4h2v2H8zM6 9h2v2H6zm0 4h2v2H6zm2 2h2v2H8zM4 11h2v2H4z" />
      </svg>
      <span>{t("Retour")}</span>
    </button>
  );
}

export function Page404() {
  const t = useTraduire();
  const [pret, setPret] = useState(false);
  useEffect(() => {
    // la page a sa propre ouverture : on retire celle du site, qui jouait en double en dessous
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    // le panneau s'allume, son signe se trace, puis « 404 » : le texte arrive ensuite
    const id = window.setTimeout(() => setPret(true), 2600);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <main className={`teo-page e404 e4 e4-v4${pret ? " est-pret" : ""}`}>
      <EcranDanger className="e4-panneau" />
      <Signes404 />
      <div className={`e4-texte${pret ? " vu" : ""}`}>
        <h1>{t("Vous essayez de faire quoi là ?")}</h1>
        <Retour />
      </div>
      <PiedLogo />
    </main>
  );
}
