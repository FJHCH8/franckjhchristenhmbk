"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTraduire } from "@/components/Locale";

/**
 * « Tirer pour une pensée » : sur l'accueil, tout en haut, on tire la page vers le bas. Un bandeau noir se
 * découvre sous l'en-tête, sept carrés se remplissent ; passé le seuil, on relâche et une pensée de Franck
 * s'y tape lettre par lettre, puis la page remonte d'elle-même (le chemin inverse). Chaque tirage donne une
 * autre pensée. Au doigt (iPhone) et à la molette (ordinateur, en remontant alors qu'on est déjà en haut).
 */
const SEUIL = 120;
const OUVERT = 210;
const MAX = 240;
const HAUT_MAX = 400;
/** l'inclinaison de la page (degrés) quand le bandeau est ouvert, et au plus fort du tirage */
const PIVOT = 7;
const PIVOT_MAX = 8;
/** le temps de taper la pensée (26 ms la lettre), puis de quoi la lire */
const lecture = (texte: string) => [...texte].length * 26 + 3800;

export function Pensee({ textes }: { textes: string[] }) {
  const t = useTraduire();
  const [tire, setTire] = useState(0);
  const [ouvert, setOuvert] = useState(false);
  const [n, setN] = useState(-1);
  const [suite, setSuite] = useState(0);
  const etat = useRef({ y0: -1, tire: 0, ouvert: false, roue: 0, roueT: 0, ferme: 0, h: OUVERT, vues: [] as number[] });
  const poserRef = useRef<(y: number, duree: number) => void>(() => {});
  const fermerRef = useRef<() => void>(() => {});
  const bande = useRef<HTMLDivElement>(null);
  const ombre = useRef<HTMLDivElement>(null);
  const liste = useRef(textes);
  liste.current = textes;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const e = etat.current;
    const page = () => document.querySelector<HTMLElement>(".c34 .c-bv");
    // la page et le bandeau bougent ensemble, à la même vitesse (au doigt : sans transition)
    const poser = (y: number, duree: number) => {
      const courbe = `${duree}ms cubic-bezier(.45,0,.55,1)`;
      const b = bande.current;
      if (b) {
        b.style.transition = duree ? `height ${courbe}` : "none";
        b.style.height = `${y}px`;
      }
      // la page pivote sur son bord haut, comme tirée vers soi : le haut vient devant, le bas s'éloigne
      const a = Math.min(PIVOT_MAX, (y / OUVERT) * PIVOT);
      const o = ombre.current;
      if (o) {
        o.style.transition = duree ? `transform ${courbe}, opacity ${courbe}` : "none";
        o.style.transform = `translate3d(0,${y}px,0)`;
        o.style.opacity = (a / PIVOT_MAX).toFixed(3);
      }
      if (b) b.style.setProperty("--ombre", (a / PIVOT_MAX).toFixed(3));
      const p = page();
      if (!p) return;
      p.style.transition = duree ? `translate ${courbe}, transform ${courbe}` : "none";
      p.style.translate = y ? `0 ${y}px` : "";
      if (y) {
        p.style.transformOrigin = "50% 0";
        p.style.setProperty("transform", `perspective(${Math.round(window.innerHeight * 1.5)}px) rotateX(${(-a).toFixed(2)}deg)`, "important");
      } else if (duree) {
        // la page se repose à plat, puis on lui rend son style d'origine
        p.style.setProperty("transform", `perspective(${Math.round(window.innerHeight * 1.5)}px) rotateX(0deg)`, "important");
        window.setTimeout(() => {
          if (!etat.current.tire) {
            p.style.removeProperty("transform");
            p.style.removeProperty("transform-origin");
          }
        }, duree + 30);
      } else {
        p.style.removeProperty("transform");
        p.style.removeProperty("transform-origin");
      }
    };
    poserRef.current = poser;
    const choisir = () => {
      const total = liste.current.length;
      if (!total) return -1;
      // pas deux fois la même pensée tant qu'on n'a pas tout vu
      if (e.vues.length >= total) e.vues = e.vues.slice(-1);
      let k = Math.floor(Math.random() * total);
      for (let i = 0; i < total && e.vues.includes(k); i++) k = (k + 1) % total;
      e.vues.push(k);
      return k;
    };
    const fermer = () => {
      window.clearTimeout(e.ferme);
      e.ouvert = false;
      setOuvert(false);
      e.tire = 0;
      setTire(0);
      poser(0, 650);
    };
    fermerRef.current = fermer;
    const ouvrir = () => {
      const k = choisir();
      if (k < 0) return fermer();
      e.ouvert = true;
      setN(k);
      setSuite((s) => s + 1);
      setOuvert(true);
      // la hauteur exacte est mesurée juste après, une fois la pensée posée (voir plus bas)
      e.h = OUVERT;
      e.tire = OUVERT;
      setTire(OUVERT);
      poser(OUVERT, 420);
    };
    const libre = () => window.scrollY <= 0 && !document.querySelector(".c34.menu-on") && !document.querySelector(".c-rech.ouvert, .c34 .pu-panneau");

    const debut = (ev: TouchEvent) => {
      e.y0 = libre() && ev.touches.length === 1 ? ev.touches[0]!.clientY : -1;
    };
    const bouge = (ev: TouchEvent) => {
      if (e.y0 < 0) return;
      const dy = ev.touches[0]!.clientY - e.y0;
      if (dy <= 0 && !e.tire) {
        e.y0 = -1;
        return;
      }
      ev.preventDefault();
      const base = e.ouvert ? e.h : 0;
      // la page résiste un peu : plus on tire, moins elle descend
      const y = Math.max(0, Math.min(Math.max(MAX, e.h + 30), base + dy * 0.55));
      if (e.ouvert) window.clearTimeout(e.ferme);
      e.tire = y;
      setTire(y);
      poser(y, 0);
    };
    const fin = () => {
      if (e.y0 < 0) return;
      e.y0 = -1;
      if (e.ouvert) {
        // déjà ouverte : on la referme en poussant vers le haut, sinon elle reprend sa place
        if (e.tire < e.h - 40) fermer();
        else {
          poser(e.h, 300);
          e.ferme = window.setTimeout(fermer, 2500);
        }
      } else if (e.tire >= SEUIL) ouvrir();
      else if (e.tire > 0) fermer();
    };
    const roue = (ev: WheelEvent) => {
      if (!libre() || ev.deltaY >= 0 || e.ouvert) return;
      const now = performance.now();
      if (now - e.roueT > 400) e.roue = 0;
      e.roueT = now;
      e.roue = Math.min(MAX, e.roue - ev.deltaY * 0.6);
      e.tire = e.roue;
      setTire(e.roue);
      poser(e.roue, 120);
      if (e.roue >= SEUIL) {
        e.roue = 0;
        ouvrir();
      } else {
        window.clearTimeout(e.ferme);
        e.ferme = window.setTimeout(() => !e.ouvert && fermer(), 450);
      }
    };
    window.addEventListener("touchstart", debut, { passive: true });
    window.addEventListener("touchmove", bouge, { passive: false });
    window.addEventListener("touchend", fin);
    window.addEventListener("touchcancel", fin);
    window.addEventListener("wheel", roue, { passive: true });
    return () => {
      window.removeEventListener("touchstart", debut);
      window.removeEventListener("touchmove", bouge);
      window.removeEventListener("touchend", fin);
      window.removeEventListener("touchcancel", fin);
      window.removeEventListener("wheel", roue);
      window.clearTimeout(e.ferme);
      poser(0, 0);
    };
  }, []);

  const texte = abrege(n >= 0 ? textes[n] ?? "" : "");

  // une fois la pensée posée (le texte invisible garde déjà sa place), le bandeau prend sa vraie hauteur
  useLayoutEffect(() => {
    if (!ouvert || !suite) return;
    const e = etat.current;
    const b = bande.current;
    const dedans = b?.querySelector<HTMLElement>(".c-pensee-in");
    if (!b || !dedans) return;
    const haut = parseFloat(getComputedStyle(dedans).top) || 60;
    let contenu = 0;
    for (const enfant of Array.from(dedans.children) as HTMLElement[]) contenu += enfant.offsetHeight + 10;
    const h = Math.round(Math.max(OUVERT, Math.min(HAUT_MAX, haut + contenu + 36)));
    e.h = h;
    e.tire = h;
    b.style.setProperty("--ouvert", `${h}px`);
    poserRef.current(h, 420);
    window.clearTimeout(e.ferme);
    e.ferme = window.setTimeout(() => fermerRef.current(), lecture(texte));
  }, [ouvert, suite, texte]);
  const plein = Math.min(7, Math.floor((Math.min(tire, SEUIL) / SEUIL) * 7));
  return (
    <>
    <div ref={ombre} className="c-pensee-ombre" aria-hidden="true" />
    <div ref={bande} className={`c-pensee${tire > 0 ? " vu" : ""}${ouvert ? " ouvert" : ""}`} aria-live="polite">
      <div className="c-pensee-in">
        {ouvert ? (
          <>
            <Tapee key={suite} texte={`« ${texte} »`} />
            <small>
              {t("Une pensée de Franck")} · {String(n + 1).padStart(2, "0")}/{String(textes.length).padStart(2, "0")}
            </small>
          </>
        ) : (
          <>
            <span className="c-pensee-cases" aria-hidden="true">
              {Array.from({ length: 7 }, (_, i) => (
                <i key={i} className={i < plein ? "on" : ""} />
              ))}
            </span>
            <small>{tire >= SEUIL ? t("Relâche pour une pensée") : t("Tire pour une pensée")}</small>
          </>
        )}
      </div>
    </div>
    </>
  );
}

/**
 * Une pensée tient dans le bandeau : une longue citation est coupée après sa première phrase (ou ses premières,
 * tant qu'elles tiennent), sinon au dernier mot qui tient, et finit par « … ». Elle reste entière dans Étoiles.
 */
const LONGUEUR = 170;
function abrege(texte: string) {
  const t = texte.replace(/\s+/g, " ").trim();
  if (t.length <= LONGUEUR) return t;
  const phrases = t.match(/[^.!?…]+[.!?…]+["»”’)]*\s*/g) ?? [];
  let r = "";
  for (const ph of phrases) {
    if ((r + ph).trim().length > LONGUEUR) break;
    r += ph;
  }
  if (r.trim().length >= 40) return `${r.trim()} …`;
  const coupe = t.slice(0, LONGUEUR);
  return `${coupe.slice(0, Math.max(coupe.lastIndexOf(" "), 40)).replace(/[\s,;:]+$/, "")} …`;
}

/** La pensée se tape lettre par lettre, avec le curseur du terminal au bout. */
function Tapee({ texte }: { texte: string }) {
  const lettres = [...texte];
  const [k, setK] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setK((x) => Math.min(lettres.length, x + 1)), 26);
    return () => window.clearInterval(id);
  }, [lettres.length]);
  return (
    <p className={`c-pensee-t${lettres.length > 150 ? " tres-long" : lettres.length > 90 ? " long" : ""}`}>
      <span>{lettres.slice(0, k).join("")}</span>
      <i className={k >= lettres.length ? "fini" : ""} aria-hidden="true" />
      <span className="c-pensee-reste" aria-hidden="true">{lettres.slice(k).join("")}</span>
    </p>
  );
}
