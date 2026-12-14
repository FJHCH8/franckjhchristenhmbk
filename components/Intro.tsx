"use client";

import { useEffect, useRef } from "react";
import { Logo } from "@/components/Logo";
import { AnneauPS2 } from "@/components/AnneauPS2";

/** Le plus longtemps qu'on attend le chargement complet de la page avant de partir quand même (ms, depuis l'ouverture). */
const ATTENTE_MAX = 6500;
/** Filets de sécurité, si une animation ne se termine jamais (onglet en arrière-plan…). */
const SECOURS_TRACE = 3200;
const SECOURS_DETRACE = 1600;
/** Le noir qui s'efface sur le site, une fois le logo défait (intro.css). */
const FONDU = 650;

const fin = (el: Element | null, secours: number) => {
  const anims = el ? el.getAnimations({ subtree: true }) : [];
  return Promise.race([Promise.all(anims.map((a) => a.finished.catch(() => undefined))), new Promise((r) => window.setTimeout(r, secours))]);
};

/**
 * Ouverture du site, à chaque chargement : le logo de Franck se trace en blanc sur le noir (la ligne du haut vers
 * le bas, chaque rond quand elle l'atteint), au-dessus du chargement. On n'entre qu'une fois le tracé entier fini
 * (et la page chargée) : alors tout se rejoue à l'envers — les ronds s'éteignent du bas vers le haut, la ligne
 * remonte jusqu'à son départ, le chargement s'éteint — puis le noir s'efface sur le site.
 */
export function Intro() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const node = ref.current;
    if (!node) return;
    if (!root.classList.contains("intro-joue")) {
      node.style.display = "none";
      return;
    }
    let annule = false;
    const minuteries: number[] = [];
    const attendre = (ms: number) => new Promise<void>((r) => minuteries.push(window.setTimeout(r, ms)));
    // la page entièrement chargée, sans attendre plus que ATTENTE_MAX depuis l'ouverture
    const charge = new Promise<void>((r) => {
      if (document.readyState === "complete") return r();
      window.addEventListener("load", () => r(), { once: true });
      minuteries.push(window.setTimeout(r, Math.max(0, ATTENTE_MAX - performance.now())));
    });
    const logo = node.querySelector(".intro-logo");

    (async () => {
      // 1. le tracé entier : la ligne et tous les ronds
      await Promise.all([fin(logo, SECOURS_TRACE), charge]);
      if (annule) return;
      await attendre(220);
      if (annule) return;
      // 2. à l'envers : les ronds s'éteignent, la ligne remonte, le chargement s'éteint
      node.classList.add("is-fin");
      await attendre(30);
      await fin(logo, SECOURS_DETRACE);
      if (annule) return;
      // 3. le noir s'efface ; le site fait son entrée
      node.classList.add("is-ouvre");
      root.classList.remove("intro-joue");
      await attendre(FONDU + 80);
      if (!annule) node.style.display = "none";
    })();

    return () => {
      annule = true;
      minuteries.forEach((m) => window.clearTimeout(m));
      root.classList.remove("intro-joue");
    };
  }, []);

  return (
    <div className="intro" ref={ref} aria-hidden="true">
      <div className="intro-scene">
        <Logo className="intro-logo" anime />
        <AnneauPS2 taille={96} className="intro-starload" />
      </div>
    </div>
  );
}
