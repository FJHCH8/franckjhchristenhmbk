"use client";

/**
 * La page des visiteurs bannis : téléphones Android, adresses IP bannies, comportement suspect, trop de
 * double-clics (voir lib/bannis.ts). La fiche dit la cause, la durée et le recours de chacun.
 *  1. Teodor, rouge, joue son ouverture (le logo qui se forme) au milieu de l'écran ;
 *  2. il s'efface en fondu, et réapparaît en fondu dans la marge du bas ;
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
/** Teodor s'efface au milieu en FONDU ms, puis réapparaît en bas en FONDU ms ; le colis arrive ensuite. */
const FONDU = 520;
const DESCENTE = FONDU + 900;
/** Le verdict arrive une fois le doigt levé, compté depuis l'arrivée du colis (ms). */
const TEXTE = 3200;

const FORMAT = /^FJ-([A-HJ-NP-Z]{4})-([1-9][0-9]{0,2})$/;

const essai = () => document.cookie.split("; ").some((x) => x.startsWith("fjhc-ban-essai="));
const cookie = (nom: string) => document.cookie.split("; ").find((x) => x.startsWith(`${nom}=`))?.slice(nom.length + 1) ?? "";

type Cause = "android" | "ip" | "suspect" | "clics";
const CAUSES: Cause[] = ["android", "ip", "suspect", "clics"];

/** La cause du ban (posée par proxy.ts ou /api/bannis/signaler) et, pour un ban à durée, sa fin. */
function lireCause(): { cause: Cause; fin: number } {
  const [c, f] = decodeURIComponent(cookie("fjhc-ban-cause")).split(".");
  return { cause: CAUSES.includes(c as Cause) ? (c as Cause) : "android", fin: Number(f) || 0 };
}

/** Le numéro de dossier posé par le site (cookie), gardé aussi dans le stockage du navigateur avec sa cause. */
function lireNumero() {
  const c = cookie("fjhc-ban");
  if (!FORMAT.test(c)) return "";
  // essai sur iPhone (proxy.ts) : le ban s'efface au bout de 3 minutes, on ne le garde pas dans le navigateur
  if (essai()) return c;
  const { cause, fin } = lireCause();
  try {
    localStorage.setItem("fjhc-ban", JSON.stringify({ n: c, c: cause, f: fin }));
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
  // Teodor ne glisse pas : il s'efface au milieu, puis réapparaît en fondu à sa place en bas
  const [pose, setPoseFaite] = useState(false);
  const [colis, setColis] = useState(false);
  const [pret, setPret] = useState(false);
  const [dossier, setDossier] = useState<Dossier>({ numero: "" });
  const [motif, setMotif] = useState<{ cause: Cause; fin: number }>({ cause: "android", fin: 0 });
  // où Teodor se pose : la place libre sous la fiche (mesurée, pour qu'il ne tombe jamais dans le texte)
  const place = useRef<HTMLDivElement>(null);
  const sol = useRef<HTMLDivElement>(null);
  const [place2, setPose] = useState<CSSProperties>({});
  useEffect(() => {
    // la page a sa propre ouverture : on retire celle du site
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    const numero = lireNumero();
    setDossier({ numero });
    setMotif(lireCause());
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
  // où Teodor se pose : au centre de la place libre sous la fiche, à la taille qui y tient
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
  // Teodor descendu : il s'efface (FONDU), se pose en bas sans être vu, réapparaît ; puis le colis, puis le verdict
  useEffect(() => {
    if (!descendu) return;
    const p = window.setTimeout(() => setPoseFaite(true), FONDU);
    const a = window.setTimeout(() => setColis(true), DESCENTE);
    const b = window.setTimeout(() => setPret(true), DESCENTE + TEXTE);
    return () => {
      window.clearTimeout(p);
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [descendu]);
  const date = (ms: number, heure = false) => {
    const o: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: "numeric", ...(heure ? { hour: "2-digit", minute: "2-digit" } : {}) };
    const f = (l: string) => new Intl.DateTimeFormat(l, o).format(ms);
    try {
      return f(locale);
    } catch {
      return f("fr"); // le tavissiv n'a pas de format de date à lui
    }
  };
  const n = dossier.tentatives ?? 1;
  const { cause, fin } = motif;
  // ce que dit la fiche, selon la cause
  const texteCause = {
    android: dossier.deguise ? `${t("Téléphone Android")} · ${t("Retour déguisé")}` : t("Téléphone Android"),
    ip: t("Adresse IP bannie"),
    suspect: t("Comportement suspect"),
    clics: t("Trop de double-clics"),
  }[cause];
  const duree = cause === "android" ? t("Tant que vous aurez un Android") : cause === "ip" ? t("Définitive") : `${t("Jusqu’au")} ${fin ? date(fin, true) : "—"}`;
  const recours = cause === "android" ? t("Revenir avec un iPhone ou un ordinateur") : cause === "ip" ? t("Aucun") : t("Attendre la fin du bannissement");
  const fiche: [string, ReactNode][] = [
    [t("N° de dossier"), <NumeroTavissiv key="n" numero={dossier.numero} />],
    [t("Cause"), texteCause],
    [t("Durée"), duree],
    [t("Date"), date(dossier.premier ?? Date.now())],
    [t("Tentatives"), n > 1 ? `${n} · ${t("Récidive")}` : String(n)],
    [t("Recours"), recours],
  ];
  return (
    <main className={`teo-page e404 e4-eas ban est-pret${descendu ? " part" : ""}${pose ? " descendu" : ""}`}>
      <div className="ban-teodor-place" ref={place} style={place2}>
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
