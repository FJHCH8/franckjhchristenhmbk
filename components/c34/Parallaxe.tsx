"use client";

import { useEffect } from "react";

/**
 * Les photos glissent dans leur cadre quand on défile : le cadre monte avec la page, la photo, un peu plus
 * grande que lui, monte moins vite. Rien ne bouge hors de l'écran ; rien du tout si l'on préfère moins
 * d'animations. Une seule écoute du défilement pour tout le site, une transformation 2D par photo visible.
 */
const PHOTOS = [
  ".c34 .x-hero-fond > img",
  ".c34 .x-hero-fond > video",
  ".c34 .c-vid > img",
  ".c34 .c-vid > video",
  ".c34 .c-ev-image > img",
  ".c34 .q-photo-cadre > img",
].join(",");

/** la photo dépasse son cadre de 7 % de chaque côté : c'est la marge dans laquelle elle glisse */
const ECHELLE = 1.14;
const COURSE = 0.065;

export function Parallaxe() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let liste: HTMLElement[] = [];
    let releve = 0;
    let rafId = 0;
    const vues = new WeakSet<HTMLElement>();
    const peindre = () => {
      rafId = 0;
      const t = performance.now();
      // la liste des photos est relevée au plus deux fois par seconde (les pages changent sans recharger)
      if (t - releve > 500) {
        liste = Array.from(document.querySelectorAll<HTMLElement>(PHOTOS));
        releve = t;
      }
      const vh = window.innerHeight;
      for (const img of liste) {
        const cadre = img.parentElement;
        if (!cadre) continue;
        const r = cadre.getBoundingClientRect();
        if (r.bottom < -40 || r.top > vh + 40 || r.height === 0) continue;
        // -1 quand le cadre arrive en bas, 0 au milieu de l'écran, 1 quand il sort en haut
        const p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2)));
        const y = (p * r.height * COURSE).toFixed(1);
        img.style.transform = `translateY(${y}px) scale(${ECHELLE})`;
        if (!vues.has(img)) {
          vues.add(img);
          img.classList.add("px-glisse");
        }
      }
    };
    const demander = () => {
      if (!rafId) rafId = requestAnimationFrame(peindre);
    };
    demander();
    window.addEventListener("scroll", demander, { passive: true });
    window.addEventListener("resize", demander);
    // une page qui vient de s'ouvrir : on repeint quand ses photos arrivent
    const relance = window.setInterval(() => {
      releve = 0;
      demander();
    }, 700);
    return () => {
      window.removeEventListener("scroll", demander);
      window.removeEventListener("resize", demander);
      window.clearInterval(relance);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);
  return null;
}
