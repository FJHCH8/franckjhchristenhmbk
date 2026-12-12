"use client";

import { useEffect } from "react";

/**
 * Le verre du site, à la manière d'Apple : il n'y a pas de lampe. Ce sont les choses affichées qui éclairent le
 * verre. Une photo claire juste au-dessus d'un bouton allume son bord haut de la couleur de la photo ; un grand
 * titre blanc à côté d'une carte fait briller le bord tourné vers lui ; un bouton posé sur une image prend sa
 * teinte. Quand la page défile, les boutons passent devant les photos et les textes, et leurs reflets changent
 * avec eux. Toucher un bouton n'allume rien : l'appui, lui, a son propre geste (Metro, appui.css).
 *
 * Chaque surface de verre reçoit un petit calque <vx-lueur> (posé après l'affichage, jamais par React ; une
 * balise à lui, qu'aucune règle du site — un badge, un voyant — ne peut habiller par erreur),
 * qui peint le reflet : point d'impact en --lx/--ly (px, dans la surface), couleur en --lc, force en --li.
 * Les couleurs des photos sont mesurées une fois, sur une vignette de 8 × 8 pixels.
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
  ".ptac a[href]",
].join(",");
/** ce qui n'est jamais en verre (textes, bandeaux, zones déjà éclairées autrement) */
const PAS_VERRE = ".c-pensee, .c-pensee-ombre, .vx-lueur, .vx-verre, [data-sans-lueur], .c-sh-nom, .c-burger, .c-rech, .pd, svg, canvas";

/** ce qui éclaire : les photos et les vidéos… */
const IMAGES = ".c34 img, .c34 video";
/** …et les textes (leur couleur, à la mesure de leur taille) */
const TEXTES = ".c34 h1, .c34 h2, .c34 h3, .c34 .x-titre, .c34 blockquote, .c34 .c-pensee-t, .c34 p, .ptac .p2-h";
/** le cadre qui découpe une photo (la photo peut déborder de son cadre, ou être fixée à l'écran) */
const CADRES = ".x-hero-fond, .c-proj-img, .c-vid, .q-photo-cadre, .c-ev-image, .lc, .pu-carte";

type Rvb = [number, number, number];
type Source = { x0: number; y0: number; x1: number; y1: number; c: Rvb; f: number };

const transparent = (c: string) => c === "transparent" || /rgba\([^)]*,\s*0\)$/.test(c);
const lum = (c: Rvb) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
const BLANC: Rvb = [244, 245, 249];

function rvb(css: string): Rvb | null {
  const m = css.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+))?/);
  if (!m) return null;
  if (m[4] !== undefined && Number(m[4]) < 0.2) return null;
  return [Number(m[1]), Number(m[2]), Number(m[3])];
}

export function Lumiere() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const vues = new WeakSet<Element>();
    let surfaces: HTMLElement[] = [];
    let images: HTMLElement[] = [];
    let textes: { el: HTMLElement; c: Rvb; f: number }[] = [];
    // la couleur d'une photo : la moyenne de ses pixels, pondérée par leur clarté (une photo éclaire de ses
    // parties claires). Mesurée une fois par image ; les vidéos, toutes les deux secondes.
    const teintes = new WeakMap<HTMLElement, { c: Rvb; f: number; t: number; src: string }>();
    const toile = document.createElement("canvas");
    toile.width = toile.height = 8;
    const ctx = toile.getContext("2d", { willReadFrequently: true });
    const teinte = (el: HTMLElement, t: number) => {
      const video = el instanceof HTMLVideoElement;
      const src = video ? el.currentSrc : (el as HTMLImageElement).currentSrc || (el as HTMLImageElement).src;
      const vu = teintes.get(el);
      if (vu && vu.src === src && (!video || t - vu.t < 2000)) return vu;
      let c: Rvb = [200, 202, 210];
      let f = 0.55;
      let lue = false;
      try {
        const pret = video ? (el as HTMLVideoElement).readyState >= 2 : (el as HTMLImageElement).complete && (el as HTMLImageElement).naturalWidth > 0;
        if (pret && ctx) {
          ctx.clearRect(0, 0, 8, 8);
          ctx.drawImage(el as CanvasImageSource, 0, 0, 8, 8);
          const d = ctx.getImageData(0, 0, 8, 8).data;
          let r = 0, g = 0, b = 0, p = 0, l = 0;
          for (let i = 0; i < d.length; i += 4) {
            const a = d[i + 3]! / 255;
            const y = (0.2126 * d[i]! + 0.7152 * d[i + 1]! + 0.0722 * d[i + 2]!) / 255;
            const w = a * (0.08 + y * y);
            r += d[i]! * w;
            g += d[i + 1]! * w;
            b += d[i + 2]! * w;
            p += w;
            l += y * a;
          }
          if (p > 0) c = [r / p, g / p, b / p];
          f = Math.min(1, 0.25 + (l / 64) * 1.3);
          lue = true;
        }
      } catch {
        // une image d'un autre site ne se laisse pas lire : elle éclaire en blanc doux
        lue = true;
      }
      const e = { c, f, t, src: lue ? src : "" };
      teintes.set(el, e);
      return e;
    };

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

    // le verre trempé : une plaque de verre dépoli de 5 px, posée derrière chaque bouton (elle déborde tout autour).
    // Le flou d'arrière-plan coûte de la mémoire graphique : seules les plaques à l'écran le reçoivent (.vx-vu).
    const vus = new IntersectionObserver(
      (entrees) => entrees.forEach((e) => e.target.classList.toggle("vx-vu", e.isIntersecting)),
      { rootMargin: "80px 0px" },
    );
    const BOUTON = "button, a[href], [role='button']";
    const plaque = (el: HTMLElement) => {
      if (!el.matches(BOUTON) || el.querySelector(":scope > vx-verre")) return;
      const r = el.getBoundingClientRect();
      // un bouton, pas une carte ni une ligne de liste (elles se toucheraient)
      if (r.width > 300 || r.height > 120 || el.closest(".c-int-liste, .pu-avis-liste, .p2-liste, .p2-ed-liste")) return;
      const rayon = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      const v = document.createElement("vx-verre");
      v.className = "vx-verre";
      v.setAttribute("aria-hidden", "true");
      v.style.borderRadius = rayon >= 1 ? `${rayon + 5}px` : "2px";
      el.classList.add("vx-trempe");
      el.appendChild(v);
      vus.observe(el);
    };
    const relever = () => {
      const liste: HTMLElement[] = [];
      document.querySelectorAll<HTMLElement>(VERRE).forEach((el) => {
        if (el.querySelector(":scope > vx-lueur")) {
          plaque(el);
          liste.push(el);
          return;
        }
        // un élément vu et écarté n'est plus regardé
        if (vues.has(el)) return;
        if (el.getBoundingClientRect().width === 0) return;
        vues.add(el);
        if (!estVerre(el)) return;
        const i = document.createElement("vx-lueur");
        i.className = "vx-lueur";
        i.setAttribute("aria-hidden", "true");
        el.appendChild(i);
        plaque(el);
        liste.push(el);
      });
      surfaces = liste;
      images = Array.from(document.querySelectorAll<HTMLElement>(IMAGES));
      // la couleur et la taille des textes ne changent pas d'une image à l'autre : relevées ici
      textes = [];
      document.querySelectorAll<HTMLElement>(TEXTES).forEach((el) => {
        if (el.closest(".vx-lueur, [aria-hidden='true'], [data-sans-lueur]")) return;
        const cs = getComputedStyle(el);
        const c = rvb(cs.color);
        if (!c || cs.visibility === "hidden") return;
        const l = lum(c);
        if (l < 0.25) return;
        // un grand titre éclaire plus qu'une ligne de texte courant
        textes.push({ el, c, f: l * Math.min(1, (parseFloat(cs.fontSize) || 16) / 40) });
      });
    };

    const sources = (t: number, w: number, h: number) => {
      const s: Source[] = [];
      for (const el of images) {
        const r = el.getBoundingClientRect();
        let x0 = r.left, y0 = r.top, x1 = r.right, y1 = r.bottom;
        const cadre = el.parentElement?.closest(CADRES);
        if (cadre) {
          const c = cadre.getBoundingClientRect();
          x0 = Math.max(x0, c.left);
          y0 = Math.max(y0, c.top);
          x1 = Math.min(x1, c.right);
          y1 = Math.min(y1, c.bottom);
        }
        if (x1 - x0 < 24 || y1 - y0 < 24) continue;
        if (y1 < -120 || y0 > h + 120 || x1 < 0 || x0 > w) continue;
        const o = parseFloat(getComputedStyle(el).opacity || "1");
        if (o < 0.05) continue;
        const e = teinte(el, t);
        const aire = (x1 - x0) * (y1 - y0);
        s.push({ x0, y0, x1, y1, c: e.c, f: e.f * o * Math.min(1.2, 0.35 + aire / 90000) });
      }
      for (const { el, c, f } of textes) {
        const r = el.getBoundingClientRect();
        if (r.width < 20 || r.bottom < -80 || r.top > h + 80) continue;
        // un paragraphe long éclaire un peu plus qu'une ligne
        s.push({ x0: r.left, y0: r.top, x1: r.right, y1: r.bottom, c, f: f * (0.6 + Math.min(0.6, r.height / 300)) });
      }
      return s;
    };

    const peindre = (t: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const S = sources(t, w, h);
      for (const el of surfaces) {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > h || r.width === 0) continue;
        const mx = r.left + r.width / 2;
        const my = r.top + r.height / 2;
        let vx = 0, vy = 0, tot = 0, cr = 0, cg = 0, cb = 0;
        for (const s of S) {
          // ce qui est dans la surface elle-même (son propre texte) ne l'éclaire pas
          if (s.x0 >= r.left - 1 && s.x1 <= r.right + 1 && s.y0 >= r.top - 1 && s.y1 <= r.bottom + 1) continue;
          // le point de la source le plus proche du centre de la surface, et sa distance au bord de la surface
          const px = Math.max(s.x0, Math.min(mx, s.x1));
          const py = Math.max(s.y0, Math.min(my, s.y1));
          const dx = Math.max(0, Math.abs(px - mx) - r.width / 2);
          const dy = Math.max(0, Math.abs(py - my) - r.height / 2);
          const d = Math.hypot(dx, dy);
          const k = s.f / (1 + (d / 120) * (d / 120));
          if (k < 0.004) continue;
          // la direction : entre le point le plus proche de la source et son cœur
          const cx = (px + (s.x0 + s.x1) / 2) / 2 - mx;
          const cy = (py + (s.y0 + s.y1) / 2) / 2 - my;
          const n = Math.hypot(cx, cy) || 1;
          vx += (cx / n) * k;
          vy += (cy / n) * k;
          tot += k;
          cr += s.c[0] * k;
          cg += s.c[1] * k;
          cb += s.c[2] * k;
        }
        const li = Math.min(1, tot * 0.9);
        let lx = r.width / 2;
        let ly = -r.height * 0.4;
        if (tot > 0) {
          const n = Math.hypot(vx, vy);
          // éclairée de tous côtés (une surface posée sur une photo) : la lumière est diffuse et vient d'en haut
          const net = n / tot;
          const ux = n ? vx / n : 0;
          const uy = n ? vy / n : -1;
          lx = r.width / 2 + ux * (r.width / 2 + 24) * net;
          ly = r.height / 2 + uy * (r.height / 2 + 24) * net - (1 - net) * r.height * 0.6;
        }
        const c: Rvb = tot > 0 ? [cr / tot, cg / tot, cb / tot] : BLANC;
        // la couleur s'éclaircit vers le blanc : un reflet n'est jamais sombre
        const m = (v: number) => Math.round(v + (255 - v) * 0.35);
        el.style.setProperty("--lx", `${lx.toFixed(0)}px`);
        el.style.setProperty("--ly", `${ly.toFixed(0)}px`);
        el.style.setProperty("--li", Math.max(0.16, li).toFixed(2));
        el.style.setProperty("--lc", `${m(c[0])} ${m(c[1])} ${m(c[2])}`);
      }
    };
    // trente images par seconde pendant qu'on défile ; au repos, quatre par seconde
    let rafId = 0;
    let derniere = 0;
    let actif = 0;
    const boucle = (t: number) => {
      rafId = requestAnimationFrame(boucle);
      if (document.hidden) return;
      if (t - derniere < (t < actif ? 32 : 250)) return;
      derniere = t;
      peindre(t);
    };
    const reveille = (ms: number) => (actif = Math.max(actif, performance.now() + ms));
    const defile = () => reveille(500);
    const premier = window.setTimeout(relever, 900);
    const releve = window.setInterval(relever, 1200);
    rafId = requestAnimationFrame(boucle);
    window.addEventListener("scroll", defile, { passive: true });
    return () => {
      vus.disconnect();
      cancelAnimationFrame(rafId);
      window.clearTimeout(premier);
      window.clearInterval(releve);
      window.removeEventListener("scroll", defile);
    };
  }, []);
  return null;
}
