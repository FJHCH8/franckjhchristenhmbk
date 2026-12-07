"use client";

/**
 * La page des visiteurs bannis (pour l'instant : les téléphones Android).
 *  1. Teodor, rouge, joue son ouverture (le logo qui se forme) au milieu de l'écran ;
 *  2. il descend dans la marge du bas ;
 *  3. alors seulement, le colis en 8 bits se démonte tout seul… et un doigt d'honneur en sort ;
 *  4. le verdict arrive en fiche : n° de dossier (écrit en Tavissiv), cause, durée, date, tentatives, recours.
 * Pas de bouton retour : il n'y a nulle part où aller.
 */
import { PiedLogo } from "@/components/LogoFjhc";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { LocaleProvider, useLocale, useTraduire } from "@/components/Locale";
import { Colis } from "@/components/Colis";
import { Chiffre } from "@/components/Chiffres";
import { Teodor } from "./Teodor";
import "./teodor.css";
import "@/components/introuvable/introuvable.css";

const ROUGE = [235, 52, 64];

/** Si l'ouverture de Teodor ne prévient pas (ms). */
const SECOURS = 5000;
/** Le temps que Teodor descende dans la marge (ms), avant que le colis n'arrive. */
const DESCENTE = 900;
/** Le verdict arrive une fois le doigt levé, compté depuis l'arrivée du colis (ms). */
const TEXTE = 3200;

const FORMAT = /^FJ-([A-HJ-NP-Z]{4})-([1-9][0-9]{0,2})$/;

const essai = () => document.cookie.split("; ").some((x) => x.startsWith("fjhc-ban-essai="));

/** Le numéro de dossier posé par proxy.ts (cookie), gardé aussi dans le stockage du navigateur. */
function lireNumero() {
  const c = document.cookie.split("; ").find((x) => x.startsWith("fjhc-ban="))?.slice(9) ?? "";
  if (!FORMAT.test(c)) return "";
  // essai sur iPhone (proxy.ts) : le ban s'efface au bout de 3 minutes, on ne le garde pas dans le navigateur
  if (essai()) return c;
  try {
    localStorage.setItem("fjhc-ban", c);
  } catch {}
  return c;
}

/** Le numéro écrit en Tavissiv : les lettres dans l'écriture Tavissiv, le nombre avec les chiffres de Franck. */
function NumeroTavissiv({ numero }: { numero: string }): ReactNode {
  const m = FORMAT.exec(numero);
  if (!m) return "—";
  return (
    <span className="ban-num" aria-label={numero}>
      <span className="ban-tav" aria-hidden="true">fj</span>
      <i aria-hidden="true" />
      <span className="ban-tav" aria-hidden="true">{m[1]!.toLowerCase()}</span>
      <i aria-hidden="true" />
      <Chiffre n={Number(m[2])} className="ban-chif" />
    </span>
  );
}

type Dossier = { numero: string; premier?: number; tentatives?: number; deguise?: boolean };

function Contenu() {
  const t = useTraduire();
  const { locale } = useLocale();
  const [descendu, setDescendu] = useState(false);
  const [colis, setColis] = useState(false);
  const [pret, setPret] = useState(false);
  const [dossier, setDossier] = useState<Dossier>({ numero: "" });
  // où Teodor se pose : la place libre sous la fiche (mesurée, pour qu'il ne tombe jamais dans le texte)
  const place = useRef<HTMLDivElement>(null);
  const sol = useRef<HTMLDivElement>(null);
  const [pose, setPose] = useState<CSSProperties>({});
  useEffect(() => {
    // la page a sa propre ouverture : on retire celle du site
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    const numero = lireNumero();
    setDossier({ numero });
    // la visite est notée dans le registre des bannis (lib/bannis.ts), qui rend la date de la première visite
    // et le nombre de tentatives
    if (numero && !essai())
      fetch("/api/bannis", { method: "POST", credentials: "same-origin" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: Dossier | null) => d && setDossier(d))
        .catch(() => undefined);
    const id = window.setTimeout(() => setDescendu(true), SECOURS);
    return () => window.clearTimeout(id);
  }, []);
  // Teodor descend : du milieu de l'écran jusqu'au centre de la place libre, à la taille qui y tient
  useEffect(() => {
    if (!descendu) return;
    const mesurer = () => {
      const p = place.current;
      const z = sol.current;
      if (!p || !z) return;
      // sans la transformation en cours : la place de départ, au milieu de l'écran
      const cote = p.offsetHeight;
      const depart = window.innerHeight / 2;
      const b = z.getBoundingClientRect();
      // la forme de Teodor occupe environ les trois quarts de sa boîte
      const taille = Math.max(0.16, Math.min(0.42, (b.height * 0.92) / (cote * 0.78), (b.width * 0.9) / (cote * 0.78)));
      setPose({ "--dy": `${Math.round(b.top + b.height / 2 - depart)}px`, "--s": taille.toFixed(3) } as CSSProperties);
    };
    mesurer();
    window.addEventListener("resize", mesurer);
    return () => window.removeEventListener("resize", mesurer);
  }, [descendu]);
  // Teodor descendu : le colis arrive, puis le verdict
  useEffect(() => {
    if (!descendu) return;
    const a = window.setTimeout(() => setColis(true), DESCENTE);
    const b = window.setTimeout(() => setPret(true), DESCENTE + TEXTE);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [descendu]);
  const date = (ms: number) => {
    const f = (l: string) => new Intl.DateTimeFormat(l, { day: "2-digit", month: "2-digit", year: "numeric" }).format(ms);
    try {
      return f(locale);
    } catch {
      return f("fr"); // le tavissiv n'a pas de format de date à lui
    }
  };
  const n = dossier.tentatives ?? 1;
  const fiche: [string, ReactNode][] = [
    [t("N° de dossier"), <NumeroTavissiv key="n" numero={dossier.numero} />],
    [t("Cause"), dossier.deguise ? `${t("Téléphone Android")} · ${t("Retour déguisé")}` : t("Téléphone Android")],
    [t("Durée"), t("Tant que vous aurez un Android")],
    [t("Date"), date(dossier.premier ?? Date.now())],
    [t("Tentatives"), n > 1 ? `${n} · ${t("Récidive")}` : String(n)],
    [t("Recours"), t("Revenir avec un iPhone ou un ordinateur")],
  ];
  return (
    <main className={`teo-page e404 e4-eas ban est-pret${descendu ? " descendu" : ""}`}>
      <div className="ban-teodor-place" ref={place} style={pose}>
        <Teodor humeur="non" teinte={ROUGE} reflet={false} className="ban-teodor" onPret={() => setDescendu(true)} />
      </div>
      <div className="ban-colis-place">{colis ? <Colis className="ban-colis" /> : null}</div>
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
      <div className="ban-sol" ref={sol} aria-hidden="true" />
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
