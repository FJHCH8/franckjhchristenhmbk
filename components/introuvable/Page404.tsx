"use client";

/**
 * La page 404, en alerte d'urgence (le style des écrans d'alerte télévisés : froid, institutionnel, lent).
 * 1. Noir.  2. L'avis officiel en 4 lignes centrées, dans un cadre rouge fin, qui apparaissent en blocs.
 * 3. Cut sec au noir.  4. Le panneau FJHC, « 404 » en signes FJHC, la question et le bouton retour.
 * Tout du long : un bandeau qui défile lentement en bas, et un léger filtre de transmission analogique.
 * Les textes suivent la langue du visiteur (l'allemand par défaut).
 */
import { PiedLogo } from "@/components/LogoFjhc";
import { useEffect, useState, type CSSProperties } from "react";
import { useTraduire } from "@/components/Locale";
import { EcranDanger } from "@/components/PanneauDanger";
import "@/components/teodor/teodor.css";
import "./introuvable.css";

/** Le déroulé, en millisecondes depuis l'arrivée sur la page. */
const AVIS = 400; // l'avis officiel apparaît
const COUPE = 5200; // cut au noir
const PANNEAU = 5500; // le panneau
const TEXTE = 8000; // la question et le bouton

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
            <path key={d} d={d} pathLength={1} style={{ "--k": k++ } as CSSProperties} />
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

/** L'adresse demandée (elle n'existe que dans le navigateur). */
function useChemin() {
  const [chemin, setChemin] = useState("/");
  useEffect(() => {
    const p = decodeURIComponent(window.location.pathname || "/");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l'adresse n'existe que dans le navigateur
    setChemin(p.length > 40 ? `${p.slice(0, 39)}…` : p);
  }, []);
  return chemin;
}

/** Le bandeau du bas : les détails de l'avis, qui défilent lentement et sans fin. */
function Bandeau() {
  const t = useTraduire();
  const chemin = useChemin();
  const texte = [
    `${t("Système d’alerte d’urgence")} — 404`,
    `${t("Adresse demandée :")} ${chemin}`,
    t("Cette adresse n’existe pas sur le réseau."),
    t("Restez calme. Utilisez le bouton retour pour revenir là où vous étiez."),
    t("Fin du message."),
  ].join("   ·   ");
  return (
    <div className="e4-crawl" aria-hidden="true" style={{ "--duree": `${Math.max(24, texte.length * 0.22)}s` } as CSSProperties}>
      <p>
        <span>{texte}</span>
        <span>{texte}</span>
      </p>
    </div>
  );
}

export function Page404() {
  const t = useTraduire();
  const [ecoule, setEcoule] = useState(0);
  useEffect(() => {
    // la page a sa propre ouverture : on retire celle du site, qui jouait en double en dessous
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    // mouvements réduits : on va directement au panneau
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- dépend d'une préférence du navigateur
      setEcoule(TEXTE);
      return;
    }
    const ids = [AVIS, COUPE, PANNEAU, TEXTE].map((ms) => window.setTimeout(() => setEcoule(ms), ms));
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, []);
  const avis = ecoule >= AVIS && ecoule < COUPE;
  const panneau = ecoule >= PANNEAU;
  return (
    <main className={`teo-page e404 e4 e4-v4 e4-eas${panneau ? " est-pret" : ""}`}>
      {avis ? (
        <section className="e4-avis" role="alert">
          <p className="e4-l1">{t("Système d’alerte d’urgence")}</p>
          <p className="e4-l2">{t("Le réseau de Franck J.H. Christen")}</p>
          <p className="e4-l3">{t("a émis un")}</p>
          <p className="e4-l4">{t("Avis d’adresse introuvable")}</p>
        </section>
      ) : null}
      {panneau ? (
        <>
          <EcranDanger className="e4-panneau" />
          <Signes404 />
          <div className={`e4-texte${ecoule >= TEXTE ? " vu" : ""}`}>
            <h1>{t("Vous essayez de faire quoi là ?")}</h1>
            <Retour />
          </div>
          <PiedLogo />
        </>
      ) : null}
      {ecoule >= AVIS ? <Bandeau /> : null}
      <span className="e4-vhs" aria-hidden="true" />
    </main>
  );
}
