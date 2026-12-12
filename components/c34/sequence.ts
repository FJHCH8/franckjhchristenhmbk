"use client";

/**
 * L'enchaînement des animations d'une page : chaque élément porte un numéro de pas (data-pas="1", "2", "2.5"…).
 * Un pas ne commence jamais tout seul : il attend que le pas d'avant soit bien avancé (60 % de sa durée).
 * Le pas 3 ne peut donc pas arriver sans le 2, ni le 2.5 sans le 2.
 * Les animations sans fin (un curseur qui clignote, une flèche qui respire) ne retiennent pas la suite.
 */
import { useEffect, type RefObject } from "react";
import { entree80 } from "./ident80";

/** La vitesse des entrées : 1 = la durée écrite dans le CSS ; au-dessus, tout se joue plus vite (délais compris). */
export const VITESSE = 1.6;

/** Joue plus vite les entrées d'un élément (et de ce qu'il contient). Les boucles sans fin gardent leur rythme. */
export function accelere(el: Element | null | undefined) {
  if (!el) return;
  for (const a of el.getAnimations({ subtree: true })) {
    const fin = Number(a.effect?.getComputedTiming().endTime ?? 0);
    if (Number.isFinite(fin) && a.playbackRate === 1) a.playbackRate = VITESSE;
  }
}

const attendre = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));
const image = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

/** La durée utile d'un pas : la fin de sa plus longue animation finie, en millisecondes. */
function duree(els: HTMLElement[]) {
  let fin = 0;
  for (const el of els) {
    for (const a of el.getAnimations({ subtree: true })) {
      const nom = (a as CSSAnimation).animationName ?? "";
      if (nom.startsWith("p-curseur")) continue;
      const t = a.effect?.getComputedTiming();
      const end = Number(t?.endTime ?? 0);
      if (Number.isFinite(end)) fin = Math.max(fin, end);
    }
  }
  return fin;
}

export function useSequence(racine: RefObject<HTMLElement | null>, cle: unknown) {
  useEffect(() => {
    const root = racine.current;
    if (!root) return;
    // un bloc qui a sa propre séquence (data-seq, ex. un dossier ouvert) se joue tout seul
    const a_moi = (e: HTMLElement) => {
      const proche = e.closest("[data-seq]");
      return !proche || proche === root;
    };
    const els = [...root.querySelectorAll<HTMLElement>("[data-pas]")].filter(a_moi);
    els.forEach((e) => e.classList.remove("pas-on"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      els.forEach((e) => e.classList.add("pas-on"));
      return;
    }
    const groupes = new Map<number, HTMLElement[]>();
    for (const e of els) {
      const n = Number(e.dataset.pas);
      groupes.set(n, [...(groupes.get(n) ?? []), e]);
    }
    const pas = [...groupes.entries()].sort((a, b) => a[0] - b[0]).map(([, g]) => g);
    let fini = false;
    let veille: MutationObserver | null = null;
    void (async () => {
      // l'intro du site joue d'abord : la page attend qu'elle soit finie
      while (document.documentElement.classList.contains("intro-joue") && !fini) await attendre(80);
      // la page précédente sort d'abord (transition de page)
      await attendre(240);
      for (const g of pas) {
        if (fini) return;
        g.forEach((e) => e.classList.add("pas-on"));
        g.forEach((e) => accelere(e));
        // l'entrée des années 80 (tranches, chauffé à blanc) : avant la mesure, pour que la suite l'attende
        g.forEach((e) => entree80(e));
        await image();
        const d = duree(g) / VITESSE;
        // les pas se chevauchent davantage : la page arrive d'un seul mouvement, sans temps morts
        await attendre(Math.min(1100, Math.max(80, d * 0.6)));
      }
      if (fini) return;
      // ce qui apparaît plus tard (un détail qu'on change, une liste qui arrive) joue son entrée tout de suite
      veille = new MutationObserver(() => {
        root.querySelectorAll<HTMLElement>("[data-pas]:not(.pas-on)").forEach((e) => {
          if (!a_moi(e)) return;
          e.classList.add("pas-on");
          accelere(e);
          entree80(e);
        });
      });
      veille.observe(root, { childList: true, subtree: true });
    })();
    return () => {
      fini = true;
      veille?.disconnect();
      // si on quitte avant la fin, tout ce qui reste s'affiche (rien ne doit rester caché)
      els.forEach((e) => e.classList.add("pas-on"));
    };
  }, [racine, cle]);
}
