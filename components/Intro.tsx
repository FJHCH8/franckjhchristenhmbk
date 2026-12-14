"use client";

import { useEffect, useRef } from "react";
import { T_CONSTELLATION, useIdent } from "@/components/teodor/useIdent";
import "./intro-logo.css";

/** Le plus longtemps qu'on attend le chargement complet de la page avant de quitter le cercle (ms, depuis l'ouverture). */
const ATTENTE_MAX = 6500;
/** La constellation formée reste un instant au milieu de l'écran (ms). */
const POSE = 450;
/** Le noir qui s'efface sur le site, la constellation se brouillant avec lui (intro-logo.css). */
const FONDU = 850;
/** Filet de sécurité : si l'ouverture ne finit jamais (onglet en arrière-plan…), le site s'ouvre quand même (ms). */
const SECOURS = 11_000;

/**
 * L'ouverture du site, à chaque chargement (et avant l'écran d'entrée, celui des lois et des cookies) : l'animation
 * du logo de Franck (components/teodor/useIdent.ts). Le monogramme arrive en tranches, les étoiles plongent en
 * spirale et tournent autour de lui — tant que la page n'a pas fini de charger, elles continuent de tourner —, puis
 * chacune se pose à sa place et la ligne les relie : la constellation. Elle reste un instant, puis le noir s'efface
 * sur la page. Un appui accélère l'ouverture.
 * Les pages qui ont leur propre ouverture (ban, maintenance, erreur…) retirent la classe html.intro-joue :
 * l'ouverture s'efface alors tout de suite.
 */
export function Intro() {
  const ref = useRef<HTMLDivElement>(null);
  const finir = useRef<() => void>(() => {});
  const { toile, liberer, accelerer, arreter } = useIdent(
    () => {},
    () => finir.current(),
    { jusqua: T_CONSTELLATION },
  );

  useEffect(() => {
    const root = document.documentElement;
    const node = ref.current;
    if (!node) return;
    const cacher = () => {
      arreter();
      node.style.display = "none";
    };
    if (!root.classList.contains("intro-joue")) {
      cacher();
      return;
    }
    let fin = false;
    const minuteries: number[] = [];
    const plusTard = (ms: number, f: () => void) => minuteries.push(window.setTimeout(f, ms));

    // la fin : la constellation reste un instant, puis le noir s'efface sur le site
    finir.current = () => {
      if (fin) return;
      fin = true;
      plusTard(POSE, () => {
        node.classList.add("part");
        root.classList.remove("intro-joue");
        window.dispatchEvent(new Event("fjhc-intro-fin"));
        plusTard(FONDU + 60, cacher);
      });
    };
    // la page chargée (ou trop longue à venir) : les étoiles quittent le cercle
    if (document.readyState === "complete") liberer();
    else {
      window.addEventListener("load", liberer, { once: true });
      plusTard(Math.max(0, ATTENTE_MAX - performance.now()), liberer);
    }
    plusTard(SECOURS, () => {
      liberer();
      finir.current();
    });
    // une page qui a sa propre ouverture retire la classe : l'ouverture s'efface sans attendre
    const veille = new MutationObserver(() => {
      if (!fin && !root.classList.contains("intro-joue")) {
        fin = true;
        cacher();
        window.dispatchEvent(new Event("fjhc-intro-fin"));
      }
    });
    veille.observe(root, { attributes: true, attributeFilter: ["class"] });
    const vite = () => accelerer();
    node.addEventListener("pointerdown", vite);

    return () => {
      minuteries.forEach((m) => window.clearTimeout(m));
      window.removeEventListener("load", liberer);
      veille.disconnect();
      node.removeEventListener("pointerdown", vite);
      root.classList.remove("intro-joue");
    };
  }, [liberer, accelerer, arreter]);

  return (
    <div className="intro-logo-ouv" ref={ref} aria-hidden="true">
      <canvas ref={toile} />
    </div>
  );
}

/** Vrai tant que l'ouverture du site joue ; `apres` est appelé quand elle s'efface (tout de suite si elle est finie). */
export function apresIntro(apres: () => void) {
  if (!document.documentElement.classList.contains("intro-joue")) {
    apres();
    return () => {};
  }
  const f = () => apres();
  window.addEventListener("fjhc-intro-fin", f, { once: true });
  return () => window.removeEventListener("fjhc-intro-fin", f);
}
