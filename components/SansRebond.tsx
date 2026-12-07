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
    // au toucher : un texte sans fond ni cadre sera assombri (et non inversé) pendant l'appui (voir app/appui.css)
    const CLIQUABLE = 'button, a[href], [role="button"], [role="tab"], [role="radio"], [role="switch"], [role="menuitem"], summary';
    const vide = (c: string) => c === "transparent" || /rgba\([^)]*,\s*0\)$/.test(c);
    const appui = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.(CLIQUABLE) as HTMLElement | null;
      if (!el || el.dataset.appui) return;
      const s = getComputedStyle(el);
      const cadre = ["Top", "Right", "Bottom", "Left"].some((c) => parseFloat(s.getPropertyValue(`border-${c.toLowerCase()}-width`)) > 0 && !vide(s.getPropertyValue(`border-${c.toLowerCase()}-color`)));
      el.dataset.appui = vide(s.backgroundColor) && s.backgroundImage === "none" && !cadre ? "texte" : "bloc";
    };
    document.addEventListener("pointerdown", appui, { capture: true, passive: true });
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
      document.removeEventListener("scroll", recale, { capture: true });
      document.removeEventListener("touchstart", debut);
      document.removeEventListener("touchmove", bouge);
    };
  }, []);
  return null;
}
