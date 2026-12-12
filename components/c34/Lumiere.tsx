"use client";

import { useEffect } from "react";

/**
 * La lumière du site. Une lampe éclaire la page d'en haut ; les boutons, les icônes et les cartes sont en
 * verre : chacun accroche un reflet tourné vers elle. Quand la page défile, les boutons passent sous la lampe et
 * leurs reflets glissent ; au doigt ou à la souris, la lampe suit la main ; sans rien toucher, elle dérive
 * lentement, comme un néon qui respire.
 *
 * Chaque surface de verre reçoit un petit calque <i class="vx-lueur"> (posé après l'affichage, jamais par React),
 * qui ne fait que peindre le reflet : position de la lampe en --lx/--ly (px, dans la surface), force en --li.
 */
const VERRE = [
  ".c34 button",
  ".c34 a[href]",
  ".c34 [role='button']",
  ".c34 .c-detail",
  ".c34 .c-ap",
  ".c34 .c-rech-res",
  ".c34 .lc",
  ".c34 .c-ev",
  ".c34 .x-ev",
  ".c34 .pu-panneau .pu-carte",
  ".c-alerte",
  ".ptac button",
].join(",");
/** ce qui n'est jamais en verre (textes, bandeaux, zones déjà éclairées autrement) */
const PAS_VERRE = ".c-pensee, .c-pensee-ombre, .vx-lueur, [data-sans-lueur], .c-sh, svg, canvas";

const transparent = (c: string) => c === "transparent" || /rgba\([^)]*,\s*0\)$/.test(c);

export function Lumiere() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const vues = new WeakSet<Element>();
    let surfaces: HTMLElement[] = [];
    // la lampe : où elle est, où elle va (lissée), et depuis quand la main l'a lâchée
    const lampe = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.14, cx: -1, cy: -1, main: 0 };
    let rafId = 0;
    let avant = 0;
    let dernierePeinture = 0;

    const estVerre = (el: HTMLElement) => {
      if (el.closest(PAS_VERRE)) return false;
      const r = el.getBoundingClientRect();
      if (r.width < 22 || r.height < 18 || r.width > 760 || r.height > 520) return false;
      const cs = getComputedStyle(el);
      if (cs.display === "inline" || cs.display === "contents" || cs.visibility === "hidden") return false;
      // une surface : elle a un fond ou un bord ; sinon ce n'est qu'un lien dans du texte
      const bord = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderLeftWidth) > 0 && !transparent(cs.borderTopColor);
      const fond = !transparent(cs.backgroundColor) || cs.backgroundImage !== "none" || cs.backdropFilter !== "none";
      if (!bord && !fond) return false;
      if (cs.position === "static") el.classList.add("vx-hote");
      return true;
    };

    const relever = () => {
      const liste: HTMLElement[] = [];
      document.querySelectorAll<HTMLElement>(VERRE).forEach((el) => {
        const deja = el.querySelector(":scope > i.vx-lueur");
        if (deja) {
          liste.push(el);
          return;
        }
        // un élément vu et écarté n'est plus regardé (sauf s'il a grandi depuis : il sera revu au prochain passage)
        if (vues.has(el)) return;
        if (el.getBoundingClientRect().width === 0) return;
        vues.add(el);
        if (!estVerre(el)) return;
        const i = document.createElement("i");
        i.className = "vx-lueur";
        i.setAttribute("aria-hidden", "true");
        el.appendChild(i);
        liste.push(el);
      });
      surfaces = liste;
    };

    const peindre = (t: number) => {
      const dt = avant ? Math.min(64, t - avant) : 16;
      avant = t;
      const w = window.innerWidth;
      const h = window.innerHeight;
      // sans la main depuis 1,5 s : la lampe dérive (une boucle lente, en huit) au-dessus de l'écran
      if (t - lampe.main > 1500) {
        const u = t / 1000;
        lampe.cx = w * (0.5 + 0.34 * Math.sin(u * 0.21));
        lampe.cy = h * (0.18 + 0.1 * Math.sin(u * 0.42 + 1.3));
      }
      const k = 1 - Math.exp(-dt / 160);
      lampe.x += (lampe.cx - lampe.x) * k;
      lampe.y += (lampe.cy - lampe.y) * k;
      const portee = Math.hypot(w, h) * 0.75;
      for (const el of surfaces) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > h || r.width === 0) continue;
        const lx = lampe.x - r.left;
        const ly = lampe.y - r.top;
        // plus la surface est proche de la lampe, plus son reflet est vif
        const d = Math.hypot(lampe.x - (r.left + r.width / 2), lampe.y - (r.top + r.height / 2));
        const li = Math.max(0.18, 1 - d / portee);
        el.style.setProperty("--lx", `${lx.toFixed(0)}px`);
        el.style.setProperty("--ly", `${ly.toFixed(0)}px`);
        el.style.setProperty("--li", li.toFixed(2));
        el.style.setProperty("--lb", `${(((lx / Math.max(1, r.width)) * 100) | 0)}%`);
      }
      dernierePeinture = t;
    };
    // la lampe vit en continu, mais doucement : une image sur deux quand rien ne bouge, rien si l'onglet est caché
    let calme = true;
    const boucle = (t: number) => {
      rafId = requestAnimationFrame(boucle);
      if (document.hidden) return;
      if (calme && t - dernierePeinture < 40) return;
      peindre(t);
    };
    const bouge = (x: number, y: number) => {
      lampe.cx = x;
      lampe.cy = y;
      lampe.main = performance.now();
      calme = false;
      window.clearTimeout(repos);
      repos = window.setTimeout(() => (calme = true), 1800);
    };
    let repos = 0;
    const souris = (e: PointerEvent) => {
      if (e.pointerType === "mouse") bouge(e.clientX, e.clientY);
    };
    const doigt = (e: TouchEvent) => {
      const p = e.touches[0];
      if (p) bouge(p.clientX, p.clientY);
    };
    const defile = () => {
      calme = false;
      window.clearTimeout(repos);
      repos = window.setTimeout(() => (calme = true), 600);
    };
    lampe.cx = lampe.x;
    lampe.cy = lampe.y;
    const premier = window.setTimeout(relever, 900);
    const releve = window.setInterval(relever, 1200);
    rafId = requestAnimationFrame(boucle);
    window.addEventListener("pointermove", souris, { passive: true });
    window.addEventListener("touchstart", doigt, { passive: true });
    window.addEventListener("touchmove", doigt, { passive: true });
    window.addEventListener("scroll", defile, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(premier);
      window.clearTimeout(repos);
      window.clearInterval(releve);
      window.removeEventListener("pointermove", souris);
      window.removeEventListener("touchstart", doigt);
      window.removeEventListener("touchmove", doigt);
      window.removeEventListener("scroll", defile);
    };
  }, []);
  return null;
}
