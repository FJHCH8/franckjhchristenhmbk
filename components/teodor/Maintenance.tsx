"use client";

/**
 * La page d'accueil pendant la maintenance : Teodor content, et un mot pour les visiteurs.
 * Mise à jour avec l'allure du nouveau site : titres en pixels (VT323), textes en Cascadia Mono,
 * surtitre numéroté, compte à rebours en volets jusqu'à l'ouverture ; à l'heure dite, la page se recharge
 * et le nouveau site apparaît.
 */
import { PiedLogo } from "@/components/LogoFjhc";
import { Cascadia_Mono, VT323 } from "next/font/google";
import { useCallback, useEffect, useState } from "react";
import { LocaleProvider, useTraduire } from "@/components/Locale";
import { Logo } from "@/components/Logo";
import { Volet } from "@/components/c34/Volet";
import { OUVERTURE_SITE } from "@/lib/maintenance";
import { PERSON_NAME } from "@/lib/site";
import { Nouveautes } from "./Nouveautes";
import { Teodor } from "./Teodor";
import "./teodor.css";

const pixel = VT323({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--m-titre" });
const mono = Cascadia_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--m-texte" });

const deux = (n: number) => String(Math.max(0, n)).padStart(2, "0");

function Contenu() {
  const t = useTraduire();
  const [pret, setPret] = useState(false);
  const [nouv, setNouv] = useState(false);
  const [origine, setOrigine] = useState<{ x: number; y: number }>();
  const fermer = useCallback(() => setNouv(false), []);
  // le temps qu'il reste jusqu'à l'ouverture (18 h, heure de Paris) ; à zéro, la page se recharge sur le nouveau site
  const [reste, setReste] = useState<number | null>(null);
  useEffect(() => {
    let parti = false;
    const calcule = () => {
      const s = Math.max(0, Math.ceil((OUVERTURE_SITE - Date.now()) / 1000));
      setReste(s);
      if (s === 0 && !parti) {
        parti = true;
        window.setTimeout(() => window.location.reload(), 1200);
      }
    };
    calcule();
    const id = window.setInterval(calcule, 1000);
    return () => window.clearInterval(id);
  }, []);
  const morceaux = reste === null ? null : [Math.floor(reste / 3600), Math.floor((reste % 3600) / 60), reste % 60];
  const heure = new Date(OUVERTURE_SITE).toLocaleTimeString("fr-FR", { hour: "numeric", timeZone: "Europe/Paris" }).replace(/\s*h.*$/, "");
  // Teodor a sa propre ouverture : on retire celle du site, qui jouait en double en dessous
  useEffect(() => {
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
  }, []);
  return (
    <main className={`teo-page teo-v2 ${pixel.variable} ${mono.variable}${pret ? " est-pret" : ""}${nouv ? " nv-actif" : ""}`}>
      <div className="teo-ciel teo-ciel-a" aria-hidden="true" />
      <div className="teo-ciel teo-ciel-b" aria-hidden="true" />
      <Teodor humeur="joie" onPret={() => setPret(true)} />
      <div className="teo-texte">
        <p className="teo-sur">
          <b>00</b>
          <span>{t("Maintenance")}</span>
        </p>
        <h1>{t("Site en maintenance")}</h1>
        <p className="teo-sous">{t("(Votre site va revenir encore plus beau)")}</p>
        <p className="teo-bas">{t(`Le nouveau site ouvre aujourd’hui à ${heure} h.`)}</p>
        {morceaux ? (
          <div className="teo-volets" role="timer" aria-label={t(`Encore ${morceaux[0]} h ${deux(morceaux[1]!)} min`)}>
            {morceaux.map((v, k) => (
              <span key={k} className="teo-bloc">
                {k ? <i aria-hidden="true">:</i> : null}
                <span>
                  <b>
                    {[...deux(v)].map((ch, j) => (
                      <Volet key={j} c={ch} />
                    ))}
                  </b>
                  <small>{t(["heures", "min", "sec"][k]!)}</small>
                </span>
              </span>
            ))}
          </div>
        ) : null}
        <button
          type="button"
          className="teo-fleche"
          onClick={(ev) => {
            // les nouveautés s'ouvrent en cercle depuis le bouton
            const r = ev.currentTarget.getBoundingClientRect();
            setOrigine({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
            setNouv(true);
          }}
        >
          <span>{t("Nouveautés").toUpperCase()}</span>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
            <path d="M6 8h2v2H6zm2 2h2v2H8zm2 2h2v2h-2zm2 0h2v-2h-2zm2-2h2V8h-2z" />
          </svg>
        </button>
      </div>
      <Nouveautes ouvert={nouv} fermer={fermer} origine={origine} />
      <p className="teo-marque" translate="no">
        <Logo />
        <span>{PERSON_NAME.toUpperCase()}</span>
      </p>
      <PiedLogo />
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
