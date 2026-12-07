"use client";

/**
 * La page des visiteurs bannis (pour l'instant : les téléphones Android). Teodor, rouge, dit non à côté d'un
 * colis en 8 bits qui se démonte tout seul… et d'où sort un doigt d'honneur. Puis le verdict, en fiche :
 * cause, durée, appareil, date, recours. Pas de bouton retour : il n'y a nulle part où aller.
 */
import { PiedLogo } from "@/components/LogoFjhc";
import { useEffect, useState, type CSSProperties } from "react";
import { LocaleProvider, useLocale, useTraduire } from "@/components/Locale";
import { Colis } from "@/components/Colis";
import { Teodor } from "./Teodor";
import "./teodor.css";
import "@/components/introuvable/introuvable.css";

const ROUGE = [235, 52, 64];

/** Le verdict arrive une fois le doigt levé (ms). */
const TEXTE = 3300;

function Contenu() {
  const t = useTraduire();
  const { locale } = useLocale();
  const [pret, setPret] = useState(false);
  const [jour, setJour] = useState("");
  useEffect(() => {
    // la page a sa propre ouverture : on retire celle du site
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    const date = (l: string) => new Intl.DateTimeFormat(l, { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date());
    try {
      setJour(date(locale));
    } catch {
      setJour(date("fr")); // le tavissiv n'a pas de format de date à lui
    }
    const id = window.setTimeout(() => setPret(true), TEXTE);
    return () => window.clearTimeout(id);
  }, [locale]);
  const fiche: [string, string][] = [
    [t("Cause"), t("Téléphone Android")],
    [t("Durée"), t("Tant que vous aurez un Android")],
    [t("Date"), jour],
    [t("Recours"), t("Revenir avec un iPhone ou un ordinateur")],
  ];
  return (
    <main className="teo-page e404 e4-eas ban est-pret">
      <div className="ban-scene">
        <Teodor humeur="non" teinte={ROUGE} reflet={false} className="ban-teodor" />
        <Colis className="ban-colis" />
      </div>
      <div className={`ban-texte${pret ? " vu" : ""}`}>
        <h1>{t("Vous avez été banni.")}</h1>
        <dl className="ban-fiche">
          {fiche.map(([k, v], i) => (
            <div key={k} style={{ "--i": i } as CSSProperties}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <PiedLogo />
    </main>
  );
}

export function Banni() {
  return (
    <LocaleProvider>
      <Contenu />
    </LocaleProvider>
  );
}
