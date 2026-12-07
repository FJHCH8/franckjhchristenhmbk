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

/** Le numéro de dossier posé par proxy.ts (cookie), gardé aussi dans le stockage du navigateur. */
function lireNumero() {
  const c = document.cookie.split("; ").find((x) => x.startsWith("fjhc-ban="))?.slice(9) ?? "";
  if (/^FJ-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/.test(c)) {
    try {
      localStorage.setItem("fjhc-ban", c);
    } catch {}
    return c;
  }
  return "";
}

type Dossier = { numero: string; premier?: number; tentatives?: number; deguise?: boolean };

function Contenu() {
  const t = useTraduire();
  const { locale } = useLocale();
  const [pret, setPret] = useState(false);
  const [dossier, setDossier] = useState<Dossier>({ numero: "" });
  useEffect(() => {
    // la page a sa propre ouverture : on retire celle du site
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    const numero = lireNumero();
    setDossier({ numero });
    // la visite est notée dans le registre des bannis (lib/bannis.ts), qui rend la date de la première visite
    // et le nombre de tentatives
    if (numero)
      fetch("/api/bannis", { method: "POST", credentials: "same-origin" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: Dossier | null) => d && setDossier(d))
        .catch(() => undefined);
    const id = window.setTimeout(() => setPret(true), TEXTE);
    return () => window.clearTimeout(id);
  }, []);
  const date = (ms: number) => {
    const f = (l: string) => new Intl.DateTimeFormat(l, { day: "2-digit", month: "2-digit", year: "numeric" }).format(ms);
    try {
      return f(locale);
    } catch {
      return f("fr"); // le tavissiv n'a pas de format de date à lui
    }
  };
  const n = dossier.tentatives ?? 1;
  const fiche: [string, string][] = [
    [t("N° de dossier"), dossier.numero || "—"],
    [t("Cause"), dossier.deguise ? `${t("Téléphone Android")} · ${t("Retour déguisé")}` : t("Téléphone Android")],
    [t("Durée"), t("Tant que vous aurez un Android")],
    [t("Date"), date(dossier.premier ?? Date.now())],
    [t("Tentatives"), n > 1 ? `${n} · ${t("Récidive")}` : String(n)],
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
