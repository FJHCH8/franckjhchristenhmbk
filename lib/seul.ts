"use client";

import { useEffect, useRef } from "react";

/**
 * Une seule chose ouverte à la fois : un menu, un audio ou une vidéo.
 * Celui qui s'ouvre l'annonce ; tous les autres se ferment (ou se mettent en pause).
 */
const SEUL = "fjhc-seul";
/** Des panneaux (pas des sons) : la radio peut jouer pendant qu'ils sont ouverts. */
const PANNEAUX = new Set(["menu", "recherche", "accueil-carte", "parametres"]);

export function annonceSeul(qui: unknown) {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(SEUL, { detail: qui }));
}

export function useSeul(qui: string, ouvert: boolean, fermer: () => void) {
  const f = useRef(fermer);
  const o = useRef(ouvert);
  useEffect(() => {
    f.current = fermer;
    o.current = ouvert;
  });
  useEffect(() => {
    if (ouvert) annonceSeul(qui);
  }, [ouvert, qui]);
  useEffect(() => {
    const ecoute = (e: Event) => {
      const autre = (e as CustomEvent).detail;
      // la radio coupe les autres sons, mais ne ferme pas les panneaux (menu, recherche…)
      if (autre === "radio" && PANNEAUX.has(qui)) return;
      if (autre !== qui && o.current) f.current();
    };
    window.addEventListener(SEUL, ecoute);
    return () => window.removeEventListener(SEUL, ecoute);
  }, [qui]);
}

/**
 * Les lecteurs natifs (contrôles du navigateur) : quand l'un se lance il l'annonce,
 * et il se met en pause quand autre chose s'ouvre.
 */
export function useLecteursNatifs() {
  useEffect(() => {
    const natif = (el: EventTarget | null): el is HTMLMediaElement =>
      el instanceof HTMLMediaElement && el.hasAttribute("controls");
    const joue = (e: Event) => {
      if (natif(e.target)) annonceSeul(e.target);
    };
    const ecoute = (e: Event) => {
      const qui = (e as CustomEvent).detail;
      document.querySelectorAll<HTMLMediaElement>("video[controls], audio[controls]").forEach((m) => m !== qui && !m.paused && m.pause());
    };
    document.addEventListener("play", joue, true);
    window.addEventListener(SEUL, ecoute);
    return () => {
      document.removeEventListener("play", joue, true);
      window.removeEventListener(SEUL, ecoute);
    };
  }, []);
}
