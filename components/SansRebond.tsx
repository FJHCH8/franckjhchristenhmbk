"use client";

/**
 * Aucun rebond, même sur les navigateurs qui ignorent « overscroll-behavior » (Safari d'avant iOS 16) :
 * quand le doigt tire une zone déjà au bout de son défilement, on retient le geste au lieu de laisser
 * la page s'étirer. Le CSS (app/ecritures.css) le fait déjà sur les navigateurs récents, mais Safari laisse encore
 * rebondir certaines zones qui défilent (les panneaux de Pulpys Shop) : la garde reste posée partout.
 */
import { useEffect } from "react";

const defile = (e: Element) => {
  const o = getComputedStyle(e).overflowY;
  return (o === "auto" || o === "scroll") && e.scrollHeight > e.clientHeight + 1;
};

export function SansRebond() {
  useEffect(() => {
    let y0 = 0;
    let x0 = 0;
    const debut = (e: TouchEvent) => {
      y0 = e.touches[0]!.clientY;
      x0 = e.touches[0]!.clientX;
    };
    const bouge = (e: TouchEvent) => {
      if (e.touches.length > 1 || !e.cancelable) return;
      const dy = e.touches[0]!.clientY - y0;
      const dx = e.touches[0]!.clientX - x0;
      if (Math.abs(dx) > Math.abs(dy)) return; // geste de côté : on laisse faire
      let z: Element | null = e.target as Element;
      while (z && z !== document.body && z !== document.documentElement && !defile(z)) z = z.parentElement;
      const page = !z || z === document.body || z === document.documentElement;
      const haut = page ? window.scrollY <= 0 : z!.scrollTop <= 0;
      const bas = page ? window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1 : z!.scrollTop + z!.clientHeight >= z!.scrollHeight - 1;
      if ((dy > 0 && haut) || (dy < 0 && bas)) e.preventDefault();
    };
    // au toucher : l'inclinaison Windows Phone (« tilt »). L'élément s'enfonce là où le doigt appuie, en perspective,
    // puis revient à plat en douceur quand on lâche (courbe Metro). Plus l'élément est grand, moins il penche.
    const CLIQUABLE = 'button, a[href], [role="button"], [role="tab"], [role="radio"], [role="switch"], [role="menuitem"], summary, label[for]';
    const METRO = "cubic-bezier(.1, .9, .2, 1)";
    let presse: { el: HTMLElement; transform: string; transition: string } | null = null;
    const origine = new WeakMap<HTMLElement, { transform: string; transition: string }>();
    const appui = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(CLIQUABLE) as HTMLElement | null;
      if (!el || el.matches(":disabled, [aria-disabled='true']")) return;
      lache();
      const s = getComputedStyle(el);
      if (s.display === "inline") {
        // un mot dans une phrase ne peut pas pencher : il s'assombrit seulement
        el.classList.add("appui");
        presse = { el, transform: "", transition: "" };
        return;
      }
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const px = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
      const py = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
      const taille = Math.max(r.width, r.height);
      const k = Math.max(6, Math.min(22, 2600 / taille)); // degrés au bord : fort pour une lettre, léger pour une carte
      const fond = Math.max(4, Math.min(12, 1400 / taille)); // profondeur en pixels
      // la position de départ, sans l'inclinaison d'un appui précédent encore en train de revenir
      const avant = origine.get(el) ?? { transform: el.style.transform, transition: el.style.transition };
      origine.set(el, avant);
      el.style.transition = "none";
      el.style.transform = avant.transform;
      const t0 = getComputedStyle(el).transform;
      const base = t0 && t0 !== "none" ? " " + t0 : "";
      presse = { el, ...avant };
      el.style.transition = `transform .12s ${METRO}`;
      el.style.transform = `perspective(${Math.round(Math.max(400, taille * 3))}px) rotateX(${(-py * k).toFixed(2)}deg) rotateY(${(px * k).toFixed(2)}deg) translateZ(-${fond.toFixed(1)}px)${base}`;
    };
    const lache = () => {
      const p = presse;
      presse = null;
      if (!p) return;
      p.el.classList.remove("appui");
      if (!origine.has(p.el)) return;
      p.el.style.transition = `transform .42s ${METRO}`;
      p.el.style.transform = p.transform;
      window.setTimeout(() => {
        if (presse?.el === p.el) return;
        p.el.style.transition = p.transition;
        origine.delete(p.el);
      }, 450);
    };
    document.addEventListener("pointerdown", appui, { capture: true, passive: true });
    for (const t of ["pointerup", "pointercancel", "dragstart"]) document.addEventListener(t, lache, { capture: true, passive: true });
    window.addEventListener("blur", lache);
    // garde : la page et les panneaux ne se décalent jamais sur le côté (Safari pouvait les laisser glisser à gauche)
    const PANNEAUX = ".pu-panneau, .c-menu, .c-rech-fond, .c-rech-res, .c-dos, .ptac-defile";
    const recale = (e: Event) => {
      const t = e.target;
      if (t === document || t === document.documentElement) {
        if (window.scrollX) window.scrollTo(0, window.scrollY);
      } else if (t instanceof HTMLElement && t.scrollLeft && t.matches(PANNEAUX)) t.scrollLeft = 0;
    };
    document.addEventListener("scroll", recale, { capture: true, passive: true });
    document.addEventListener("touchstart", debut, { passive: true });
    document.addEventListener("touchmove", bouge, { passive: false });
    return () => {
      document.removeEventListener("pointerdown", appui, { capture: true });
      for (const t of ["pointerup", "pointercancel", "dragstart"]) document.removeEventListener(t, lache, { capture: true });
      window.removeEventListener("blur", lache);
      document.removeEventListener("scroll", recale, { capture: true });
      document.removeEventListener("touchstart", debut);
      document.removeEventListener("touchmove", bouge);
    };
  }, []);
  return null;
}
