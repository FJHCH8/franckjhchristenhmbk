"use client";

import { useEffect } from "react";

/**
 * Les photos, en deux familles.
 *
 * — Les photos de fond (le grand portrait de l'accueil, celui de Qui suis-je, l'image d'un projet) ne bougent
 *   pas : c'est la page qui monte par-dessus, et elles s'assombrissent à mesure qu'elle les recouvre. La photo
 *   est fixée à l'écran et découpée par son cadre (c34.css) ; ici, on lui donne seulement la place de son cadre
 *   (mesurée hors défilement) et, pour les navigateurs qui ne savent pas lier une animation au défilement,
 *   l'ombre qui la gagne.
 *
 * — Les photos posées à côté des textes apparaissent et glissent d'un seul geste : quand leur cadre arrive à
 *   l'écran, la photo monte dans le cadre en se découvrant de bas en haut, et ce même mouvement se fond dans
 *   la parallaxe (la photo, un peu plus grande que son cadre, monte moins vite que lui). Le tout est lissé :
 *   la photo suit le défilement avec un très léger retard, sans à-coup.
 *
 * Une seule écoute du défilement pour tout le site ; rien du tout si l'on préfère moins d'animations.
 */
const FONDS = [".c34 .x-hero-fond", ".c34 .c-proj-ecran .c-proj-img"].join(",");
const PHOTOS = [".c34 .c-vid > img", ".c34 .c-vid > video", ".c34 .c-ev-image > img", ".c34 .q-photo-cadre > img"].join(",");

/** la photo dépasse son cadre de 7 % de chaque côté : c'est la marge dans laquelle elle glisse */
const ECHELLE = 1.14;
const COURSE = 0.065;
/** l'apparition : la photo part de 22 % plus bas et se découvre en 1,1 s */
const DEPART = 0.22;
const APPARITION = 1100;
/** le lissage (constante de temps, ms) : petit = colle au doigt, grand = flotte */
const LISSAGE = 110;

type Etat = { debut: number; y: number };
const sortie = (x: number) => 1 - Math.pow(1 - x, 3);

export function Parallaxe() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // l'ombre des photos de fond : liée au défilement par le navigateur quand il sait le faire
    const ombreCss = typeof CSS !== "undefined" && CSS.supports?.("animation-timeline: view()");
    let fonds: HTMLElement[] = [];
    let photos: HTMLElement[] = [];
    let releve = 0;
    let rafId = 0;
    let avant = 0;
    const etats = new WeakMap<HTMLElement, Etat>();
    // la place du cadre dans la page, sans zoom ni glissement en cours (une page qui entre, le fond qui se pose) :
    // la photo fixe s'y pose exactement
    const placer = (c: HTMLElement) => {
      const w = c.offsetWidth;
      const h = c.offsetHeight;
      if (!w || !h) return;
      let x = 0;
      let y = 0;
      for (let e: HTMLElement | null = c; e; e = e.offsetParent as HTMLElement | null) {
        x += e.offsetLeft;
        y += e.offsetTop;
      }
      const v = `${x.toFixed(1)}|${y.toFixed(1)}|${w}|${h}`;
      if (c.dataset.fx === v) return;
      c.dataset.fx = v;
      c.style.setProperty("--fx-x", `${x.toFixed(1)}px`);
      c.style.setProperty("--fx-y", `${y.toFixed(1)}px`);
      c.style.setProperty("--fx-w", `${w}px`);
      c.style.setProperty("--fx-h", `${h}px`);
    };

    const peindre = (t: number) => {
      rafId = 0;
      const dt = avant ? Math.min(64, t - avant) : 16;
      avant = t;
      // la liste des photos est relevée au plus deux fois par seconde (les pages changent sans recharger)
      if (t - releve > 500) {
        fonds = Array.from(document.querySelectorAll<HTMLElement>(FONDS));
        for (const c of fonds) placer(c);
        photos = Array.from(document.querySelectorAll<HTMLElement>(PHOTOS));
        releve = t;
      }
      const vh = window.innerHeight;
      let encore = false;

      if (!ombreCss) {
        for (const cadre of fonds) {
          const r = cadre.getBoundingClientRect();
          if (r.bottom < 0 || r.top > vh || r.height === 0) continue;
          const y = Math.max(0, Math.min(r.height, -r.top));
          cadre.style.setProperty("--couvert", (y / r.height).toFixed(3));
        }
      }

      const k = 1 - Math.exp(-dt / LISSAGE);
      for (const img of photos) {
        const cadre = img.parentElement;
        if (!cadre) continue;
        const r = cadre.getBoundingClientRect();
        if (r.height === 0) continue;
        let e = etats.get(img);
        if (!e) {
          e = { debut: 0, y: Number.NaN };
          etats.set(img, e);
          img.classList.add("px-glisse");
        }
        const loin = r.bottom < -60 || r.top > vh + 60;
        // pas encore vue : elle attend, cachée, sous le bord de son cadre
        if (!e.debut && r.top < vh * 0.88 && r.bottom > 0) e.debut = t;
        if (loin && e.debut && t - e.debut > APPARITION) continue;
        const q = e.debut ? sortie(Math.min(1, (t - e.debut) / APPARITION)) : 0;
        // -1 quand le cadre arrive en bas, 0 au milieu de l'écran, 1 quand il sort en haut
        const p = Math.max(-1, Math.min(1, (vh / 2 - (r.top + r.height / 2)) / (vh / 2 + r.height / 2)));
        const cible = p * r.height * COURSE + (1 - q) * r.height * DEPART;
        e.y = Number.isNaN(e.y) ? cible : e.y + (cible - e.y) * k;
        if (Math.abs(cible - e.y) > 0.25) encore = true;
        else e.y = cible;
        img.style.transform = `translate3d(0,${e.y.toFixed(2)}px,0) scale(${ECHELLE})`;
        if (q < 1) {
          encore = encore || !!e.debut;
          img.style.clipPath = `inset(${((1 - q) * 100).toFixed(2)}% 0 0 0)`;
          img.style.opacity = (0.15 + 0.85 * q).toFixed(3);
        } else if (img.style.clipPath) {
          img.style.clipPath = "";
          img.style.opacity = "";
        }
      }
      if (encore) demander();
    };
    const demander = () => {
      if (!rafId) rafId = requestAnimationFrame(peindre);
    };
    demander();
    window.addEventListener("scroll", demander, { passive: true });
    const redimension = () => {
      releve = 0;
      demander();
    };
    window.addEventListener("resize", redimension);
    // une page qui vient de s'ouvrir : on repeint quand ses photos arrivent
    const relance = window.setInterval(() => {
      releve = 0;
      demander();
    }, 700);
    return () => {
      window.removeEventListener("scroll", demander);
      window.removeEventListener("resize", redimension);
      window.clearInterval(relance);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);
  return null;
}
