"use client";

/** La page d'accueil pendant la maintenance : Teodor content, et un mot pour les visiteurs. */
import { useCallback, useEffect, useState } from "react";
import { LocaleProvider, useTraduire } from "@/components/Locale";
import { Logo } from "@/components/Logo";
import { PERSON_NAME } from "@/lib/site";
import { Nouveautes } from "./Nouveautes";
import { Teodor } from "./Teodor";
import "./teodor.css";

function Contenu() {
  const t = useTraduire();
  const [pret, setPret] = useState(false);
  const [nouv, setNouv] = useState(false);
  const fermer = useCallback(() => setNouv(false), []);
  // Teodor a sa propre ouverture : on retire celle du site, qui jouait en double en dessous
  useEffect(() => {
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
  }, []);
  return (
    <main className={`teo-page${pret ? " est-pret" : ""}`}>
      <Teodor humeur="joie" onPret={() => setPret(true)} />
      <div className="teo-texte">
        <h1>{t("Site en maintenance")}</h1>
        <p className="teo-sous">{t("(Votre site va revenir encore plus beau)")}</p>
        <p className="teo-bas">{t("Votre site devrait être prêt en fin de journée.")}</p>
        <button type="button" className="teo-fleche" onClick={() => setNouv(true)}>
          {t("Nouveautés").toUpperCase()}
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>
      <Nouveautes ouvert={nouv} fermer={fermer} />
      <p className="teo-marque" translate="no">
        <Logo />
        <span>{PERSON_NAME.toUpperCase()}</span>
      </p>
    </main>
  );
}

export function Maintenance() {
  return (
    <LocaleProvider>
      <Contenu />
    </LocaleProvider>
  );
}
