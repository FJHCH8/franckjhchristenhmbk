"use client";

import { useEffect } from "react";

/**
 * Les photos, en deux familles.
 *
 * — Les photos de fond (le grand portrait de l'accueil, celui de Qui suis-je, l'image d'un projet) ne bougent
 *   pas : c'est la page qui monte par-dessus, et elles s'assombrissent à mesure qu'elle les recouvre. Le
 *   navigateur le fait seul, au rythme du défilement (c34.css, « px-fixe ») ; ici, seulement pour les
 *   navigateurs qui ne savent pas le faire, on les retient à la main.
 *
 * — Les photos posées à côté des textes apparaissent et glissent d'un seul geste : quand leur cadre arrive à
 *   l'écran, la photo monte dans le cadre en se découvrant de bas en haut, et ce même mouvement se fond dans
 *   la parallaxe (la photo, un peu plus grande que son cadre, monte moins vite que lui). Le tout est lissé :
 *   la photo suit le défilement avec un très léger retard, sans à-coup.
 *
 * Une seule écoute du défilement pour tout le site ; rien du tout si l'on préfère moins d'animations.
 */
const FONDS = [".c34 .x-hero-fond > img", ".c34 .x-hero-fond > video", ".c34 .c-proj-ecran .c-proj-img > img"].join(",");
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
    // le navigateur tient lui-même les photos de fond (animation liée au défilement) : on ne s'en mêle pas
    const fondsCss = typeof CSS !== "undefined" && CSS.supports?.("animation-timeline: view()");
    let fonds: HTMLElement[] = [];
    let photos: HTMLElement[] = [];
    let releve = 0;
    let rafId = 0;
    let avant = 0;
    const etats = new WeakMap<HTMLElement, Etat>();

    const peindre = (t: number) => {
      rafId = 0;
      const dt = avant ? Math.min(64, t - avant) : 16;
      avant = t;
      // la liste des photos est relevée au plus deux fois par seconde (les pages changent sans recharger)
      if (t - releve > 500) {
        fonds = fondsCss ? [] : Array.from(document.querySelectorAll<HTMLElement>(FONDS));
        photos = Array.from(document.querySelectorAll<HTMLElement>(PHOTOS));
        releve = t;
      }
      const vh = window.innerHeight;
      let encore = false;

      for (const img of fonds) {
        const cadre = img.parentElement;
        if (!cadre) continue;
        const r = cadre.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh || r.height === 0) continue;
        // retenue exactement de ce que la page a monté : elle reste en place, la page passe dessus
        const y = Math.max(0, Math.min(r.height, -r.top));
        img.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
        cadre.style.setProperty("--couvert", (y / r.height).toFixed(3));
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
