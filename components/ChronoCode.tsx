"use client";

/**
 * Le chrono du code de Google Authenticator (pharmacie de la page de ban, connexion du mode édition) :
 * le code change toutes les 30 s, calées sur l'horloge (comme lib/edit/securite.ts). 30 cases s'éteignent une par
 * seconde, de droite à gauche ; les 5 dernières secondes passent au rouge, puis les cases se rallument d'un trait.
 */
import { useEffect, useState, type CSSProperties } from "react";
import { useTraduire } from "@/components/Locale";
import "./chrono-code.css";

const PERIODE = 30;
const resteCode = () => PERIODE - (Math.floor(Date.now() / 1000) % PERIODE);

export function ChronoCode({ className = "" }: { className?: string }) {
  const t = useTraduire();
  const [reste, setReste] = useState(resteCode);
  useEffect(() => {
    const id = window.setInterval(() => setReste(resteCode()), 200);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className={`chrono-code${reste <= 5 ? " bientot" : ""}${className ? ` ${className}` : ""}`} role="timer" aria-label={`${t("Nouveau code dans")} ${reste} s`}>
      <span className="chrono-code-barre" aria-hidden="true">
        {Array.from({ length: PERIODE }, (_, i) => (
          <i key={i} className={i < reste ? "on" : undefined} style={{ "--i": i } as CSSProperties} />
        ))}
      </span>
      <b aria-hidden="true">
        {String(reste).padStart(2, "0")}
        <small>s</small>
      </b>
    </span>
  );
}
