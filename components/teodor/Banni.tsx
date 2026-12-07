"use client";

/**
 * La page des visiteurs bannis (pour l'instant : les téléphones Android), dans le style de la 404 : le panneau
 * d'avertissement FJHC allumé en cathodique, puis le verdict en grandes lettres. Pas de bouton retour : il n'y a
 * nulle part où aller.
 */
import { PiedLogo } from "@/components/LogoFjhc";
import { useEffect, useState } from "react";
import { LocaleProvider, useTraduire } from "@/components/Locale";
import { EcranDanger } from "@/components/PanneauDanger";
import "./teodor.css";
import "@/components/introuvable/introuvable.css";

/** Le texte arrive une fois le panneau allumé et son signe tracé (ms). */
const TEXTE = 2100;

function Contenu() {
  const t = useTraduire();
  const [pret, setPret] = useState(false);
  useEffect(() => {
    // la page a sa propre ouverture : on retire celle du site
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    const id = window.setTimeout(() => setPret(true), TEXTE);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <main className="teo-page e404 e4 e4-v4 e4-eas e4-ban est-pret">
      <EcranDanger className="e4-panneau" />
      <div className={`e4-texte${pret ? " vu" : ""}`}>
        <h1>{t("Vous avez un Android ? Dommage.")}</h1>
        <p className="e4-ban-sous">{t("(Le site n’est accessible qu’avec un iPhone ou un ordinateur.)")}</p>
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
