"use client";

/** Une erreur dans une page (un bug) : le panneau d'avertissement FJHC, et on peut réessayer ou revenir à l'accueil. */
import { PiedLogo } from "@/components/LogoFjhc";
import { useEffect, useState } from "react";
import { EcranDanger } from "@/components/PanneauDanger";
import "./teodor.css";

export function Erreur({ reessayer }: { reessayer: () => void }) {
  const [pret, setPret] = useState(false);
  useEffect(() => {
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    // le panneau s'allume et son signe se trace : le texte arrive ensuite
    const id = window.setTimeout(() => setPret(true), 1300);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <main className={`teo-page${pret ? " est-pret" : ""}`}>
      <EcranDanger />
      <div className="teo-texte">
        <h1>Oups.</h1>
        <p className="teo-sous">Quelque chose s’est mal passé sur cette page.</p>
        <p className="teo-bas">Franck a été prévenu.</p>
        <p className="teo-actions">
          <button type="button" className="teo-bt" onClick={reessayer}>
            Réessayer
          </button>
          <a className="teo-bt" href="/">
            Accueil
          </a>
        </p>
      </div>
      <PiedLogo />
    </main>
  );
}
