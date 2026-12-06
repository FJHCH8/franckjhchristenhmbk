"use client";

/** Une erreur dans une page (un bug) : Teodor est triste, et on peut réessayer ou revenir à l'accueil. */
import { PiedLogo } from "@/components/LogoFjhc";
import { useEffect, useState } from "react";
import { Teodor } from "./Teodor";
import "./teodor.css";

export function Erreur({ reessayer }: { reessayer: () => void }) {
  const [pret, setPret] = useState(false);
  useEffect(() => {
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
  }, []);
  return (
    <main className={`teo-page${pret ? " est-pret" : ""}`}>
      <Teodor humeur="non" onPret={() => setPret(true)} />
      <div className="teo-texte">
        <h1>Oups.</h1>
        <p className="teo-sous">Quelque chose s’est mal passé sur cette page.</p>
        <p className="teo-bas">Teodor a prévenu Franck.</p>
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
