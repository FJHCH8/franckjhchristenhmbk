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
    document.addEventListener("touchstart", debut, { passive: true });
    document.addEventListener("touchmove", bouge, { passive: false });
    return () => {
      document.removeEventListener("touchstart", debut);
      document.removeEventListener("touchmove", bouge);
    };
  }, []);
  return null;
}
