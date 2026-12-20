"use client";

/**
 * La page de connexion du mode édition : une page à part, plein écran, posée sur le site.
 *  — Le fond : les tableaux choisis par Franck (le viaduc dont les arches deviennent des voiles, le champ de blé
 *    sous l'orage). Chacun reste 30 s en s'approchant très lentement, puis passe au suivant en fondu ; le zoom
 *    continue pendant le fondu, sans à-coup.
 *  — Au milieu, une carte de verre : le logo du site se trace, puis le chrono du code (un anneau qui se vide en
 *    30 s, calé sur l'horloge comme la clé temporaire), le message réservé, les six cases et le pavé.
 *  — Bon code : la carte s'allume, une coche se trace, puis tout part en fondu (l'ouverture rejouée à l'envers).
 *    Code faux : les cases rougissent et le reste des essais s'affiche. Trop d'essais : la tentative est condamnée
 *    (ban « piratage », posé par le serveur) et la page de ban s'ouvre.
 * La même page sert à Spirit Security, l'ancienne pharmacie de la page de ban : on y choisit son accès — un code de secours
 * (identifiant et mot de passe donnés par Franck) ou la clé temporaire de l'administrateur, qui lève le ban.
 * Pas de rebond : tout glisse, se trace ou passe en fondu ; la fermeture rejoue l'ouverture à l'envers.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useTraduire } from "@/components/Locale";
import { oublierBan } from "@/components/Bannissement";
import { PhotoProfil } from "@/components/PhotoProfil";
import { PAGES_SECOURS } from "@/lib/pagesSecours";
import { LIGNE, RONDS } from "@/components/Logo";
import { MONOGRAMME } from "@/components/LogoFjhc";
import { clic } from "@/lib/sons";
import { LogoSpirit } from "@/components/spirit/LogoSpirit";
import { aimant } from "@/components/gestes/Gestes";
import { MARQUE_EDITION } from "./VeilleEdition";
import "./connexion.css";

/** Les tableaux du fond, et sous chacun le nom de son créateur et l'année (le crédit, en bas de la page). */
export const FONDS = [
  { id: "voiles", credit: "Rob Gonsalves · 2001" },
  { id: "voyageur", credit: "Caspar David Friedrich · 1818" },
  { id: "ble", credit: "Vincent van Gogh · 1890" },
  { id: "vague", credit: "Ivan Aïvazovski · 1850" },
  { id: "ours", credit: "C. S. Raleigh · 1889" },
  { id: "forte", credit: "Forte dei Marmi" },
  { id: "andes", credit: "Frederic Edwin Church · 1859" },
  { id: "impression", credit: "Claude Monet · 1872" },
  { id: "ile", credit: "Arnold Böcklin · 1880" },
  { id: "portique", credit: "Zdzisław Beksiński" },
  { id: "roses", credit: "Lawrence Alma-Tadema · 1888" },
  { id: "remington", credit: "Frederic Remington · 1889" },
  { id: "seigle", credit: "Ivan Chichkine · 1878" },
  { id: "oculus", credit: "Andrea Mantegna · 1474" },
  { id: "recrue", credit: "Ilia Répine · 1879" },
  { id: "bogatyrs", credit: "Viktor Vasnetsov · 1898" },
  { id: "venise", credit: "Canaletto · vers 1729" },
  { id: "empire", credit: "Thomas Cole · 1836" },
  { id: "athenes", credit: "Raphaël · 1511" },
] as const;
const DUREE_FOND = 30_000;
const CHIFFRES = 6;
const PERIODE = 30;
const SORTIE = 620;
/** Le passage d'un écran de la pharmacie à l'autre : l'écran s'efface, puis le suivant s'écrit (ms). */
const BASCULE = 300;
const resteCode = () => PERIODE - (Math.floor(Date.now() / 1000) % PERIODE);

/** Des icônes au trait, rondes et nettes (24 × 24). */
export type NomIc = "bouclier" | "horloge" | "efface" | "retour" | "coche" | "cadenas" | "alerte" | "cle" | "couronne" | "suite" | "croix" | "oeil" | "oeil-ferme" | "personne" | "globe" | "bas" | "fermer" | "loi" | "corbeille" | "musique";
export function Ic({ nom }: { nom: NomIc }) {
  const d: Record<NomIc, string> = {
    bouclier: "M12 3l7 3v5.5c0 4.3-2.9 8.1-7 9.5-4.1-1.4-7-5.2-7-9.5V6zM9.5 12.5l2 2 3.5-4",
    horloge: "M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 7.5V12l3 2",
    efface: "M9 5h10.5A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5H9l-6-7zM12.5 9.5l5 5M17.5 9.5l-5 5",
    retour: "M15 5l-7 7 7 7",
    coche: "M5 12.5l4.5 4.5L19 7.5",
    cadenas: "M6.5 10.5h11v9h-11zM8.8 10.5V8a3.2 3.2 0 0 1 6.4 0v2.5M12 14.2v2",
    alerte: "M12 4l9 16H3zM12 10v4.5M12 17.2v.1",
    cle: "M15.5 4.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12.7 11.3L4 20M7.2 16.8l2.3 2.3M9.6 14.4l2 2M16.4 7.6v.1",
    couronne: "M4.5 16.5L3.5 7.5l4.8 3.7L12 5l3.7 6.2 4.8-3.7-1 9zM5 19.5h14",
    suite: "M9.5 5.5l6.5 6.5-6.5 6.5",
    croix: "M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z",
    oeil: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.3a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4z",
    "oeil-ferme": "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM4.5 4.5l15 15",
    personne: "M12 4a3.8 3.8 0 1 1 0 7.6A3.8 3.8 0 0 1 12 4zM4.5 20c.8-3.8 3.8-6 7.5-6s6.7 2.2 7.5 6",
    globe: "M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM3.5 12h17M12 3.5c2.3 2.5 3.4 5.3 3.4 8.5s-1.1 6-3.4 8.5c-2.3-2.5-3.4-5.3-3.4-8.5s1.1-6 3.4-8.5z",
    bas: "M6.5 9.5l5.5 5.5 5.5-5.5",
    fermer: "M6.5 6.5l11 11M17.5 6.5l-11 11",
    loi: "M7 3.5h7l4 4v13H7zM14 3.5v4h4M9.8 12h5.4M9.8 15.5h5.4",
    corbeille: "M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 10.5v6M14 10.5v6",
    musique: "M9 17.5V6.5l10-2.5v11M9 17.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM19 15a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z",
  };
  return (
    <svg className={`cx-ic cx-ic-${nom}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d[nom]} />
    </svg>
  );
}

/**
 * L'œil du mot de passe : à chaque bascule, la paupière cligne (l'amande se ferme puis se rouvre),
 * et pendant qu'elle est close, la barre se trace (caché → visible : elle s'efface à l'envers).
 * La pupille se dilate quand le mot de passe se montre.
 */
function OeilAnime({ voit, bascule }: { voit: boolean; bascule: boolean }) {
  return (
    <svg className={`cx-ic cx-oeil-svg${voit ? " voit" : ""}`} viewBox="0 0 24 24" aria-hidden="true">
      <g className={bascule ? "cx-paupiere cligne" : "cx-paupiere"} key={voit ? "a" : "b"}>
        <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
        <circle className="cx-pupille" cx="12" cy="12" r="2.7" />
      </g>
      <path className="cx-oeil-barre" d="M4.5 4.5l15 15" pathLength={1} />
    </svg>
  );
}

/** Le chrono du code : un anneau qui se vide en 30 s ; les 5 dernières secondes, il rougit. */
export function Anneau() {
  const t = useTraduire();
  const [reste, setReste] = useState(resteCode);
  useEffect(() => {
    const id = window.setInterval(() => setReste(resteCode()), 250);
    return () => window.clearInterval(id);
  }, []);
  const tour = 2 * Math.PI * 21;
  return (
    <div className={`cx-anneau${reste <= 5 ? " bientot" : ""}`} role="timer" aria-label={`${t("Nouveau code dans")} ${reste} s`}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle className="cx-anneau-fond" cx="24" cy="24" r="21" />
        <circle className="cx-anneau-plein" cx="24" cy="24" r="21" style={{ strokeDasharray: tour, strokeDashoffset: tour * (1 - reste / PERIODE) } as CSSProperties} />
      </svg>
      <b aria-hidden="true">{reste}</b>
      <span>{t("Nouveau code dans")}</span>
    </div>
  );
}


type Etat = "" | "verif" | "erreur" | "ok" | "condamne";
type Reponse = { ok?: boolean; jeton?: string; erreur?: string; reste?: number; condamne?: boolean; nom?: string; pages?: string[]; photo?: string };

const calme = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Envoie au serveur ; la vérification se voit au moins un instant (une lumière parcourt les cases). */
async function poster(url: string, corps: unknown): Promise<{ ok: boolean; d: Reponse }> {
  const depart = Date.now();
  let r: { ok: boolean; d: Reponse };
  try {
    const rep = await fetch(url, { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(corps) });
    r = { ok: rep.ok, d: (await rep.json().catch(() => ({}))) as Reponse };
  } catch {
    r = { ok: false, d: { erreur: "Pas de réseau." } };
  }
  await new Promise((f) => window.setTimeout(f, Math.max(0, 700 - (Date.now() - depart))));
  return r;
}

/** Les minuteurs d'une page : tous annulés quand elle se ferme. */
function useMinuteurs() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((id) => window.clearTimeout(id)), []);
  return useCallback((ms: number, f: () => void) => {
    ids.current.push(window.setTimeout(f, ms));
  }, []);
}

/**
 * Les tableaux du fond : chacun reste 30 s en s'approchant très lentement, puis passe au suivant en fondu ; l'ordre est tiré au hasard à chaque chargement (celui qui
 * part continue de s'approcher et se brouille un peu). Seuls le tableau affiché, celui qui part et le suivant sont
 * posés dans la page : les autres ne se téléchargent pas avant leur tour. En bas, le crédit du tableau change avec lui.
 */
/** La musique des pages au nouvel UI (cookies, connexion, pharmacie, corbeille). */
const MUSIQUE = "/audio/helsalanis.mp3";
const VOLUME = 0.55;
/** Montée du son à l'arrivée, descente au départ (ms) : le départ rejoue l'arrivée à l'envers. */
const FONDU_SON = 1200;
/** Les gestes qui débloquent le son partout, iPhone compris (« pointerdown » ne suffit pas au toucher). */
const GESTES = ["pointerdown", "pointerup", "touchend", "click", "keydown"] as const;
/** iPhone : le son du site passe même quand le bouton silencieux est activé (comme une vidéo). */
function sessionLecture() {
  try {
    const s = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (s && s.type !== "playback") s.type = "playback";
  } catch {
    /* navigateur sans session audio */
  }
}

/**
 * La musique de fond : elle part toute seule à l'ouverture de la page et tourne en boucle. Le petit bouton la coupe
 * ou la remet ; ce choix n'est pas gardé : à chaque chargement, la musique repart. Si le navigateur interdit le son
 * avant un premier geste, elle part au premier toucher (ou à la première touche) sur la page. Elle s'arrête quand
 * l'onglet est caché, et quand la page part (en fondu).
 */
function MusiqueFond() {
  const t = useTraduire();
  const bouton = useRef<HTMLButtonElement>(null);
  const son = useRef<HTMLAudioElement | null>(null);
  const voulu = useRef(true);
  // ce que la personne veut (le bouton n'est barré que si elle a coupé) ; le son réel peut attendre un premier geste
  const [joue, setJoue] = useState(true);
  useEffect(() => {
    sessionLecture();
    const a = new Audio(MUSIQUE);
    a.loop = true;
    a.preload = "auto";
    a.volume = 0;
    son.current = a;
    let raf = 0;
    const fondu = (vers: number, duree: number, fin?: () => void) => {
      cancelAnimationFrame(raf);
      const de = a.volume, t0 = performance.now();
      const pas = (now: number) => {
        const k = Math.min(1, (now - t0) / duree);
        try {
          a.volume = de + (vers - de) * k;
        } catch {}
        if (k < 1) raf = requestAnimationFrame(pas);
        else fin?.();
      };
      raf = requestAnimationFrame(pas);
    };
    const lancer = () => {
      if (!voulu.current || document.hidden || !a.paused) return;
      a.play().then(() => fondu(VOLUME, FONDU_SON), () => undefined);
    };
    // le premier geste débloque le son (sauf si c'est sur le bouton : il décide lui-même)
    const geste = (e: Event) => {
      if (bouton.current?.contains(e.target as Node)) return;
      lancer();
    };
    const vue = () => (document.hidden ? a.pause() : lancer());

    // iPhone : seuls un toucher relâché, un clic ou une touche comptent comme geste (pas le simple appui)
    for (const ev of GESTES) window.addEventListener(ev, geste, true);
    document.addEventListener("visibilitychange", vue);
    lancer();
    // le fichier arrive : on retente tout de suite (certains navigateurs laissent jouer sans geste)
    a.addEventListener("canplay", lancer, { once: true });
    return () => {
      for (const ev of GESTES) window.removeEventListener(ev, geste, true);
      document.removeEventListener("visibilitychange", vue);
      // la page part : le son descend, puis s'arrête
      fondu(0, FONDU_SON / 2, () => {
        a.pause();
        a.removeAttribute("src");
        a.load();
      });
    };
  }, []);
  const basculer = () => {
    const a = son.current;
    if (!a) return;
    if (!voulu.current || a.paused) {
      voulu.current = true;
      setJoue(true);
      a.volume = VOLUME;
      void a.play().catch(() => undefined);
    } else {
      voulu.current = false;
      setJoue(false);
      a.pause();
    }
  };
  return (
    <button ref={bouton} type="button" className={`cx-musique${joue ? " joue" : ""}`} onClick={basculer} aria-pressed={joue} aria-label={joue ? t("Couper la musique") : t("Remettre la musique")}>
      <Ic nom="musique" />
      <svg className="cx-musique-barre" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4.5 4.5l15 15" pathLength={1} />
      </svg>
    </button>
  );
}

/** Les tableaux mélangés : un ordre tiré au hasard, sans répétition avant d'avoir vu tous les tableaux. */
function melange() {
  const o = FONDS.map((_, i) => i);
  for (let i = o.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [o[i], o[j]] = [o[j]!, o[i]!];
  }
  return o;
}

export function Fonds() {
  // l'ordre est tiré dans le navigateur, à chaque chargement (le rendu serveur ne pose aucun tableau)
  const [ordre, setOrdre] = useState<number[] | null>(null);
  const [pas, setPas] = useState(0);
  useEffect(() => {
    const id = requestAnimationFrame(() => setOrdre(melange()));
    return () => cancelAnimationFrame(id);
  }, []);
  useEffect(() => {
    if (!ordre) return;
    const id = window.setTimeout(() => setPas((p) => p + 1), DUREE_FOND);
    return () => window.clearTimeout(id);
  }, [ordre, pas]);
  const n = FONDS.length;
  const fond = ordre ? ordre[pas % n]! : -1;
  const avant = ordre && pas > 0 ? ordre[(pas - 1) % n]! : -1;
  const suivant = ordre ? ordre[(pas + 1) % n]! : -1;
  return (
    <>
      <div className="cx-fonds" aria-hidden="true">
        {FONDS.map((f, i) =>
          i === fond || i === avant || i === suivant ? (
            <div key={f.id} className={`cx-fond cx-fond-${f.id}${i === fond ? " on" : i === avant ? " sort" : ""}`} />
          ) : null,
        )}
        <div className="cx-voile" />
      </div>
      <p className="cx-credit" translate="no">
        {FONDS.map((f, i) => (
          <span key={f.id} className={i === fond ? "on" : undefined} aria-hidden={i !== fond}>
            {f.credit}
          </span>
        ))}
      </p>
      <MusiqueFond />
    </>
  );
}

/** Le logo du site : le monogramme et la constellation se tracent, puis les étoiles s'allument une à une. */
export function LogoTrace({ className = "" }: { className?: string }) {
  return (
    <div className={`cx-logo${className ? ` ${className}` : ""}`} aria-hidden="true">
      <svg className="cx-mono" viewBox="66 66 848 648">
        <path d={MONOGRAMME} />
      </svg>
      <svg className="cx-const" viewBox="15 5 166 184">
        <path d={LIGNE} />
        {RONDS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={8} style={{ "--i": i } as CSSProperties} />
        ))}
      </svg>
    </div>
  );
}

/**
 * La lumière sous le doigt : sur le verre (touches, choix, champs, boutons), un halo suit le pointeur ; il ne fait
 * qu'éclairer (rien ne grossit). À poser sur le conteneur : onPointerMove={lumiere}.
 */
export function lumiere(e: { target: EventTarget | null; clientX: number; clientY: number; type?: string; pointerType?: string }) {
  // à la souris, le bouton survolé se penche aussi un peu vers le pointeur (l'aimant)
  if (e.type === "pointermove") aimant(e);
  const el = (e.target as Element | null)?.closest?.("button, a, .cx-saisie, .cx-lum");
  if (!(el instanceof HTMLElement)) return;
  const r = el.getBoundingClientRect();
  const x = e.clientX - r.left;
  const y = e.clientY - r.top;
  el.style.setProperty("--lx", `${x}px`);
  el.style.setProperty("--ly", `${y}px`);
  if (e.type === "pointerdown") onde(el, x, y, r);
}

/**
 * L'onde d'appui : là où le doigt se pose, une nappe de lumière s'étend dans le verre et s'éteint
 * (le bouton, lui, ne bouge pas). Elle vit dans une couche à part, rognée aux coins du bouton.
 */
function onde(el: HTMLElement, x: number, y: number, r: DOMRect) {
  if (el.matches(":disabled, .cx-saisie") || calme()) return;
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const couche = document.createElement("span");
  couche.className = "cx-onde";
  couche.setAttribute("aria-hidden", "true");
  const disque = document.createElement("i");
  const rayon = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
  disque.style.cssText = `left:${x}px;top:${y}px;width:${rayon * 2}px;height:${rayon * 2}px`;
  couche.append(disque);
  el.append(couche);
  disque.addEventListener("animationend", () => couche.remove(), { once: true });
  window.setTimeout(() => couche.remove(), 1200);
}

/**
 * La carte de verre : sa hauteur suit son contenu en glissant (un écran plus court ou plus long ne la fait pas
 * sauter). Le contenu est mesuré en continu ; la première mesure se pose sans transition.
 */
export function CarteVerre({ className = "", children }: { className?: string; children: ReactNode }) {
  const carte = useRef<HTMLDivElement>(null);
  const dedans = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const c = carte.current, d = dedans.current;
    if (!c || !d) return;
    let premiere = true;
    const mesurer = () => {
      const cs = getComputedStyle(c);
      const bord = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
      c.style.height = `${Math.ceil(d.offsetHeight + bord)}px`;
      if (premiere) {
        premiere = false;
        requestAnimationFrame(() => c.classList.add("souple"));
      }
    };
    mesurer();
    const ro = new ResizeObserver(mesurer);
    ro.observe(d);
    window.addEventListener("resize", mesurer);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", mesurer);
    };
  }, []);
  return (
    <div className={`cx-carte${className ? ` ${className}` : ""}`} ref={carte}>
      <div className="cx-carte-in" ref={dedans}>
        {children}
      </div>
    </div>
  );
}

/**
 * La page de connexion, commune au mode édition et à la pharmacie : plein écran, posée sur le site ; le fond, le
 * bouton retour, et la carte de verre où le logo du site se trace au-dessus du titre.
 */
function PageConnexion({ classe, logo, titre, onRetour, children }: { classe: string; logo?: ReactNode; titre: ReactNode; onRetour: () => void; children: ReactNode }) {
  const t = useTraduire();
  const hote = typeof document === "undefined" ? null : document.body;
  // la page empêche le site de défiler dessous
  useEffect(() => {
    const avant = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = avant;
    };
  }, []);
  if (!hote) return null;
  return createPortal(
    <div className={`cx ${classe}`} role="dialog" aria-modal="true" aria-labelledby="cx-titre" onPointerMove={lumiere} onPointerDown={lumiere}>
      <Fonds />
      <button type="button" className="cx-retour" onClick={() => (clic(), onRetour())} aria-label={t("Retour")}>
        <Ic nom="retour" />
        <span>{t("Retour")}</span>
      </button>
      <CarteVerre>
        {logo ?? <LogoTrace />}
        <h2 id="cx-titre">{titre}</h2>
        {children}
      </CarteVerre>
    </div>,
    hote,
  );
}

/** Les six cases (des pastilles de verre ; la case à remplir respire) et le pavé de touches rondes. */
function CodeSixChiffres({ code, etat, taper }: { code: string; etat: Etat; taper: (k: string) => void }) {
  const t = useTraduire();
  const [presse, setPresse] = useState("");
  const bloque = etat === "verif" || etat === "ok" || etat === "condamne";
  return (
    <>
      <div className="cx-cases" aria-label={`${code.length} / ${CHIFFRES}`}>
        {Array.from({ length: CHIFFRES }, (_, i) => (
          <i key={i} className={`${i < code.length ? "plein" : ""}${i === code.length && !etat ? " ici" : ""}`} style={{ "--i": i } as CSSProperties}>
            {etat === "ok" ? <Ic nom="coche" /> : null}
          </i>
        ))}
      </div>
      <div className="cx-pave">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((k, i) =>
          k ? (
            <button
              type="button"
              key={k}
              className={presse === k ? "presse" : undefined}
              style={{ "--i": i } as CSSProperties}
              aria-label={k === "⌫" ? t("Effacer") : k}
              disabled={bloque}
              onPointerDown={() => setPresse(k)}
              onPointerUp={() => setPresse("")}
              onPointerLeave={() => setPresse("")}
              onClick={() => taper(k)}
            >
              {k === "⌫" ? <Ic nom="efface" /> : k}
            </button>
          ) : (
            <span key={`vide-${i}`} aria-hidden="true" />
          ),
        )}
      </div>
    </>
  );
}

/** Le clavier de l'ordinateur : Échap ferme ; les chiffres, effacer et coller remplissent le code (si `chiffres`). */
function useClavier(taper: (k: string) => void, echap: () => void, chiffres: boolean) {
  const ref = useRef({ taper, echap, chiffres });
  useEffect(() => {
    ref.current = { taper, echap, chiffres };
  });
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        return ref.current.echap();
      }
      if (!ref.current.chiffres) return;
      if (/^[0-9]$/.test(e.key)) ref.current.taper(e.key);
      else if (e.key === "Backspace") {
        e.preventDefault();
        ref.current.taper("⌫");
      }
    };
    const colle = (e: ClipboardEvent) => {
      if (!ref.current.chiffres) return;
      const v = e.clipboardData?.getData("text").replace(/\D/g, "") ?? "";
      if (v) ref.current.taper(v);
    };
    window.addEventListener("keydown", touche, true);
    window.addEventListener("paste", colle);
    return () => {
      window.removeEventListener("keydown", touche, true);
      window.removeEventListener("paste", colle);
    };
  }, []);
}

/** La saisie d'un code à six chiffres : un chiffre, plusieurs (collés) ou effacer ; le sixième envoie. */
function saisir(k: string, code: string, etat: Etat, bloque: boolean, setCode: (c: string) => void, setEtat: (e: Etat) => void, envoyer: (c: string) => void) {
  if (etat === "verif" || etat === "ok" || etat === "condamne" || bloque) return;
  const base = etat === "erreur" ? "" : code;
  const suite = (k === "⌫" ? base.slice(0, -1) : base + k.replace(/\D/g, "")).slice(0, CHIFFRES);
  setCode(suite);
  if (etat === "erreur") setEtat("");
  if (suite.length === CHIFFRES) envoyer(suite);
}

export function ConnexionEdition({ onOk, onFermer }: { onOk: (jeton: string) => void; onFermer: () => void }) {
  const t = useTraduire();
  const [code, setCode] = useState("");
  const [etat, setEtat] = useState<Etat>("");
  const [message, setMessage] = useState("");
  const [part, setPart] = useState(false);
  const plusTard = useMinuteurs();

  const partir = (apres: () => void) => {
    setPart(true);
    window.setTimeout(apres, calme() ? 0 : SORTIE);
  };

  const verifier = async (c: string) => {
    setEtat("verif");
    setMessage("");
    const { ok, d } = await poster("/api/edition/session", { code: c });
    if (d.condamne) {
      setEtat("condamne");
      setMessage(t("Trop de tentatives. Accès condamné."));
      plusTard(1800, () => location.replace("/"));
      return;
    }
    if (!ok || !d.ok || !d.jeton) {
      setEtat("erreur");
      const reste = d.reste && d.reste < 5 ? ` ${t(`Encore ${d.reste} essais.`)}` : "";
      setMessage(`${t(d.erreur ?? "Ce code n’est pas accepté.")}${reste}`);
      plusTard(900, () => {
        setCode("");
        setEtat((e) => (e === "erreur" ? "" : e));
      });
      return;
    }
    setEtat("ok");
    setMessage(t("Accès autorisé"));
    clic();
    try {
      localStorage.setItem(MARQUE_EDITION, "1");
    } catch {}
    window.dispatchEvent(new CustomEvent("fjch-edition-ok", { detail: d.jeton }));
    const jeton = d.jeton;
    plusTard(calme() ? 0 : 1100, () => partir(() => onOk(jeton)));
  };

  const taper = (k: string) => saisir(k, code, etat, part, setCode, setEtat, (c) => void verifier(c));
  useClavier(taper, () => partir(onFermer), true);

  return (
    <PageConnexion classe={`${part ? "part " : ""}cx-${etat || "attente"}`} titre={t("Mode édition")} onRetour={() => partir(onFermer)}>
      <p className="cx-avert">
        <Ic nom="bouclier" />
        <span>{t("Seuls le créateur et les administrateurs ont accès à cette partie du site.")}</span>
      </p>
      <Anneau />
      <CodeSixChiffres code={code} etat={etat} taper={taper} />
      <p className="cx-msg" role="status" aria-live="polite">
        {etat === "verif" ? t("Vérification…") : message || t("Clé temporaire")}
      </p>
      <p className="cx-pied">
        <Ic nom="cadenas" />
        {t("Sans geste pendant 5 minutes, la session demande si vous êtes là ; 1 minute plus tard, elle se ferme.")}
      </p>
    </PageConnexion>
  );
}

/** Les deux accès de la pharmacie : un code de secours donné par Franck, ou la clé temporaire de l'administrateur. */
type Voie = "" | "secours" | "admin";
const VOIES = [
  ["secours", "cle", "J’ai un code de secours", "Identifiant et mot de passe donnés par Franck"],
  ["admin", "couronne", "Je suis administrateur", "Clé temporaire"],
] as const;

/**
 * Spirit Security (l'ancienne pharmacie), ouverte depuis la page de ban : la page de connexion, avec son logo au
 * cheval cabré (components/spirit/LogoSpirit.tsx) et les deux choix.
 *  — « J'ai un code de secours » : l'identifiant et le mot de passe ouvrent une session temporaire sur une ou
 *    plusieurs pages (le ban reste, les règles aussi) ; la carte montre la photo, le nom et les pages permises ;
 *  — « Je suis administrateur » : la clé temporaire lève le ban, puis le site reprend son cours.
 * Choisir : la ligne choisie s'allume, l'écran s'efface ligne par ligne, puis le suivant s'écrit ; « Retour » revient
 * aux choix, puis à la page de ban (le bouton retour du navigateur aussi).
 */
export function ConnexionPharmacie({ onFermer }: { onFermer: () => void }) {
  const t = useTraduire();
  const [voie, setVoie] = useState<Voie>("");
  const [va, setVa] = useState<"" | Voie | "retour">("");
  const [deja, setDeja] = useState(false);
  const [code, setCode] = useState("");
  const [etat, setEtat] = useState<Etat>("");
  const [message, setMessage] = useState("");
  const [identifiant, setIdentifiant] = useState("");
  const [motdepasse, setMotdepasse] = useState("");
  /** null : jamais basculé (rien ne s'anime à l'ouverture) ; puis vrai / faux. */
  const [voir, setVoir] = useState<boolean | null>(null);
  const [acces, setAcces] = useState<{ nom: string; pages: string[]; photo: string } | null>(null);
  const [part, setPart] = useState("");
  const plusTard = useMinuteurs();

  const partir = (apres: () => void, vers = "x") => {
    setPart(vers);
    window.setTimeout(apres, calme() ? 0 : SORTIE);
  };
  // la pharmacie est une page : le bouton retour du navigateur la referme (et revient à la page de ban)
  const fermer = useRef(() => {});
  useEffect(() => {
    fermer.current = () => partir(onFermer);
  });
  const [marque] = useState(() => `${Date.now()}.${Math.random()}`);
  useEffect(() => {
    if (history.state?.pharmakeia !== marque) history.pushState({ ...history.state, pharmakeia: marque }, "");
    const pop = () => fermer.current();
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, [marque]);
  const quitter = () => (history.state?.pharmakeia === marque ? history.back() : fermer.current());

  const occupe = etat === "verif" || (etat === "ok" && !acces) || etat === "condamne" || !!va || !!part;
  /** Aller vers un écran (ou revenir aux choix) : l'écran s'efface, puis le nouveau s'écrit. */
  const aller = (v: Voie) => {
    if (occupe) return;
    setVa(v || "retour");
    setMessage("");
    plusTard(calme() ? 0 : BASCULE, () => {
      setVoie(v);
      setVa("");
      setDeja(true);
      setCode("");
      setEtat("");
      setVoir(null);
    });
  };
  const retour = () => {
    if (occupe) return;
    if (voie && !acces) aller("");
    else quitter();
  };

  const condamner = () => {
    setEtat("condamne");
    setMessage(t("Trop de tentatives. Accès condamné."));
    plusTard(1800, () => location.replace("/"));
  };
  /** Le refus : les cases (ou les champs) rougissent, la carte dit non, puis on peut réessayer. */
  const refuser = (d: Reponse, apres: () => void) => {
    setEtat("erreur");
    const reste = d.reste && d.reste < 5 ? ` ${t(`Encore ${d.reste} essais.`)}` : "";
    setMessage(`${t(d.erreur ?? "Ce code n’est pas accepté.")}${reste}`);
    plusTard(900, () => {
      apres();
      setEtat((e) => (e === "erreur" ? "" : e));
    });
  };

  /** La clé temporaire : le ban est levé, il part aussi du navigateur, puis le site reprend son cours. */
  const lever = async (c: string) => {
    setEtat("verif");
    setMessage("");
    const { ok, d } = await poster("/api/bannis/lever", { code: c });
    if (d.condamne) return condamner();
    if (!ok) return refuser(d, () => setCode(""));
    setEtat("ok");
    setMessage(t("Ban levé. Bon retour."));
    clic();
    // le ban part aussi du navigateur (stockage, fautes) : sinon sa copie le remettrait
    const parti = oublierBan();
    plusTard(calme() ? 0 : 1600, () => void parti.finally(() => partir(() => location.replace("/"))));
  };
  const taper = (k: string) => saisir(k, code, etat, !!va || !!part, setCode, setEtat, (c) => void lever(c));
  useClavier(taper, retour, voie === "admin");

  /** Le code de secours : identifiant et mot de passe ouvrent la session temporaire. */
  const entrer = async () => {
    if (occupe) return;
    if (!identifiant.trim() || !motdepasse) {
      setEtat("erreur");
      setMessage(t("Identifiant et mot de passe, s’il vous plaît."));
      plusTard(900, () => setEtat((e) => (e === "erreur" ? "" : e)));
      return;
    }
    setEtat("verif");
    setMessage("");
    const { ok, d } = await poster("/api/bannis/secours", { identifiant: identifiant.trim(), motdepasse });
    if (d.condamne) return condamner();
    if (!ok || !d.pages?.length) return refuser(d, () => setMotdepasse(""));
    setMotdepasse("");
    setVa("secours");
    plusTard(calme() ? 0 : BASCULE, () => {
      setAcces({ nom: d.nom ?? identifiant.trim(), pages: d.pages ?? [], photo: d.photo ?? "" });
      setVa("");
      setEtat("ok");
      clic();
    });
  };
  /** Une page permise : la pharmacie part en fondu, puis la page s'ouvre. */
  const ouvrirPage = (chemin: string) => {
    if (part) return;
    clic();
    partir(() => location.assign(chemin), chemin);
  };

  const ecran = acces ? "acces" : voie || "choix";
  const msg = etat === "verif" ? t("Vérification…") : message || (voie === "admin" && !acces ? t("Clé temporaire") : "");
  return (
    <PageConnexion
      classe={`cx-pharmacie${part ? " part" : ""} cx-${etat || "attente"}`}
      logo={<LogoSpirit className="cx-spirit" />}
      titre={<span translate="no">Spirit Security</span>}
      onRetour={retour}
    >
      <div key={ecran} className={`cx-ecran cx-ecran-${ecran}${deja ? " deja" : ""}${va ? " va" : ""}`}>
        {ecran === "choix" ? (
          <>
            <p className="cx-sous">{t("Choisissez votre accès")}</p>
            <div className="cx-voies" role="group" aria-label={t("Choisissez votre accès")}>
              {VOIES.map(([v, ic, titre, detail], i) => (
                <button type="button" key={v} className={`cx-voie${va === v ? " choisi" : ""}`} style={{ "--i": i } as CSSProperties} onClick={() => (clic(), aller(v))} disabled={occupe}>
                  <span className="cx-voie-ic">
                    <Ic nom={ic} />
                  </span>
                  <span className="cx-voie-txt">
                    <b>{t(titre)}</b>
                    <small>{t(detail)}</small>
                  </span>
                  <Ic nom="suite" />
                </button>
              ))}
            </div>
          </>
        ) : null}

        {ecran === "admin" ? (
          <>
            <p className="cx-avert">
              <Ic nom="bouclier" />
              <span>{t("Seuls le créateur et les administrateurs ont accès à cette partie du site.")}</span>
            </p>
            <Anneau />
            <CodeSixChiffres code={code} etat={etat} taper={taper} />
          </>
        ) : null}

        {ecran === "secours" ? (
          <>
            <p className="cx-sous">{t("Code de secours")}</p>
            <form
              className="cx-form"
              onSubmit={(e) => {
                e.preventDefault();
                void entrer();
              }}
            >
              <label className="cx-champ">
                <span>{t("Identifiant et nom")}</span>
                <span className="cx-saisie">
                  <Ic nom="personne" />
                  <input
                    value={identifiant}
                    onChange={(e) => setIdentifiant(e.target.value)}
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={32}
                    disabled={occupe}
                  />
                </span>
              </label>
              <label className="cx-champ">
                <span>{t("Mot de passe")}</span>
                <span className="cx-saisie">
                  <Ic nom="cadenas" />
                  <input
                    type={voir ? "text" : "password"}
                    className={voir === null ? undefined : voir ? "cx-mdp-a" : "cx-mdp-b"}
                    value={motdepasse}
                    onChange={(e) => setMotdepasse(e.target.value)}
                    autoComplete="current-password"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={64}
                    disabled={occupe}
                  />
                  <button type="button" className={`cx-oeil${voir ? " voit" : ""}`} onClick={() => setVoir((v) => !v)} aria-label={voir ? t("Cacher") : t("Voir")} aria-pressed={!!voir}>
                    <OeilAnime voit={!!voir} bascule={voir !== null} />
                  </button>
                </span>
              </label>
              {/* le bouton devient la barre de la vérification, qui va au bout quand l'accès est donné */}
              <button type="submit" className={`cx-entrer ge-progres${etat === "verif" ? " en-cours" : ""}${etat === "ok" ? " fini" : ""}`} disabled={occupe} aria-busy={etat === "verif"}>
                <span>{t("Entrer")}</span>
                <Ic nom="suite" />
              </button>
            </form>
          </>
        ) : null}

        {ecran === "acces" && acces ? (
          <>
            <p className="cx-profil">
              <PhotoProfil photo={acces.photo} taille={48} />
              <span>
                <b>{acces.nom}</b>
                <small>{t("Session temporaire")}</small>
              </span>
              <Ic nom="coche" />
            </p>
            <p className="cx-sous">{t("Les règles restent les mêmes pour vous : vous avez seulement accès à :")}</p>
            <div className="cx-voies cx-pages">
              {acces.pages.map((c, i) => (
                <button type="button" key={c} className={`cx-voie cx-page${part === c ? " choisi" : ""}`} style={{ "--i": i } as CSSProperties} onClick={() => ouvrirPage(c)} disabled={!!part}>
                  <span className="cx-voie-txt">
                    <b>{t(PAGES_SECOURS.find((p) => p.chemin === c)?.nom ?? c)}</b>
                  </span>
                  <Ic nom="suite" />
                </button>
              ))}
            </div>
          </>
        ) : null}

        <p className="cx-msg" role="status" aria-live="polite">
          {msg}
        </p>
      </div>
    </PageConnexion>
  );
}
