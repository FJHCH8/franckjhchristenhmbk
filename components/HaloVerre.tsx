"use client";

import { useEffect } from "react";

/** Les surfaces de verre du nouvel UI qui s'éclairent sous le doigt (app/ui-verre.css : --uv-halo). */
const SURFACES =
  ".x-bouton, .c-bt, .c-x, .c-play, .c-son-bt, .lc-bt, .c-pt-fl, .c-champ, .c-tile, .c-pt, .c-note, .x-ev, .lc, .uv-halo, .ptac .p2-ligne, .ptac button, .st-badge, .al-carte button, .e4 button, .e4 a";

/**
 * Le halo sous le doigt, partout (comme sur la page de connexion) : la position du pointeur est posée sur la surface
 * de verre touchée (--lx, --ly), le CSS y dessine une lueur douce. Sans effet avec l'ancien UI (html.ui-ancien).
 */
export function HaloVerre() {
  useEffect(() => {
    const suivre = (e: PointerEvent) => {
      if (!document.documentElement.classList.contains("ui-verre")) return;
      const el = (e.target as Element | null)?.closest?.(SURFACES) as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--lx", `${Math.round(e.clientX - r.left)}px`);
      el.style.setProperty("--ly", `${Math.round(e.clientY - r.top)}px`);
    };
    window.addEventListener("pointermove", suivre, { passive: true });
    window.addEventListener("pointerdown", suivre, { passive: true });
    return () => {
      window.removeEventListener("pointermove", suivre);
      window.removeEventListener("pointerdown", suivre);
    };
  }, []);
  return null;
}
