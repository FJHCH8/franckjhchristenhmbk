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
  const [origine, setOrigine] = useState<{ x: number; y: number }>();
  const fermer = useCallback(() => setNouv(false), []);
  // le temps qu'il reste jusqu'à la fin de la journée (minuit, heure du visiteur)
  const [reste, setReste] = useState<[number, number] | null>(null);
  useEffect(() => {
    const calcule = () => {
      const n = new Date();
      const fin = new Date(n);
      fin.setHours(24, 0, 0, 0);
      const min = Math.max(0, Math.ceil((fin.getTime() - n.getTime()) / 60000));
      setReste([Math.floor(min / 60), min % 60]);
    };
    calcule();
    const id = window.setInterval(calcule, 15000);
    return () => window.clearInterval(id);
  }, []);
  // Teodor a sa propre ouverture : on retire celle du site, qui jouait en double en dessous
  useEffect(() => {
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
  }, []);
  return (
    <main className={`teo-page${pret ? " est-pret" : ""}${nouv ? " nv-actif" : ""}`}>
      <div className="teo-ciel teo-ciel-a" aria-hidden="true" />
      <div className="teo-ciel teo-ciel-b" aria-hidden="true" />
      <Teodor humeur="joie" onPret={() => setPret(true)} />
      <div className="teo-texte">
        <h1>{t("Site en maintenance")}</h1>
        <p className="teo-sous">{t("(Votre site va revenir encore plus beau)")}</p>
        <p className="teo-bas">{t("Votre site devrait être prêt en fin de journée.")}</p>
        {reste ? (
          <p className="teo-reste" aria-live="polite">
            {t(`Encore ${reste[0]} h ${String(reste[1]).padStart(2, "0")} min`)}
          </p>
        ) : null}
        <button
          type="button"
          className="teo-fleche"
          onClick={(ev) => {
            // les nouveautés s'ouvrent en cercle depuis la flèche
            const r = ev.currentTarget.getBoundingClientRect();
            setOrigine({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
            setNouv(true);
          }}
        >
          {t("Nouveautés").toUpperCase()}
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <path d="M6 9l6 6 6-6" />
          </svg>
        </button>
      </div>
      <Nouveautes ouvert={nouv} fermer={fermer} origine={origine} />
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
