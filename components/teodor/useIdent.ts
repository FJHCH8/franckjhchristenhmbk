"use client";

import { useCallback, useEffect, useRef } from "react";
import { LIGNE, RONDS } from "@/components/Logo";
import { MONOGRAMME } from "@/components/LogoFjhc";

/**
 * L'ouverture de l'écran d'entrée, façon générique des années 80, dessinée sur une toile qui couvre l'écran.
 * Une seule ligne de temps (en secondes), jouée à l'aller puis à l'envers au départ :
 *  0   → 1,5  le monogramme seul arrive en tranches horizontales, de gauche et de droite, qui se soudent ;
 *  1,1 → 4,5  neuf ronds plongent en spirale et font le tour du monogramme ; leur chemin s'arrondit en cercle
 *             (si la page n'a pas fini de charger, les ronds continuent de tourner sur ce cercle) ;
 *  4,5 → 6,3  le monogramme glisse à gauche, chaque rond quitte le cercle et se pose dans la constellation,
 *             puis la ligne les relie ;
 *  6,3 → 7,2  le logo entier rejoint sa place en haut de l'écran, où le néon du DOM s'allume (surLogo) ;
 *  6,8 → 8,2  trois lignes vertes glissent en place puis se fondent en un seul trait : le haut du tableau,
 *             qui se déploie (surFin).
 * Refs rendues : `toile` (le canvas), `logo` (le logo du DOM, sa place finale) et `ligne` (le cadre dont le trait
 * du haut est l'arrivée).
 * Avec `jusqua` (en secondes), la lecture s'arrête là et garde sa dernière image : l'ouverture du site
 * (components/Intro.tsx) s'arrête à T_CONSTELLATION, la constellation formée au milieu de l'écran.
 */
const T_ORBITE = 4.4;
/** La constellation est formée et reliée, au milieu de l'écran. */
export const T_CONSTELLATION = 6.3;
const T_LOGO = 7.2;
const T_FIN = 8.2;
const T_RETOUR = 2.5;
const CREME = "#fff2c8";
const VERT = "#3fd14a";
const BLANC = "#eef2fa";
const NS = RONDS.length;

const cl = (v: number) => Math.min(1, Math.max(0, v));
const pr = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const eo = (k: number) => 1 - (1 - k) ** 3;
const eio = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const es = (k: number) => k * k * (3 - 2 * k);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
type Rect = { x: number; y: number; w: number; h: number };
const mixR = (a: Rect, b: Rect, k: number): Rect => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), w: mix(a.w, b.w, k), h: mix(a.h, b.h, k) });
const centreR = (r: Rect) => [r.x + r.w / 2, r.y + r.h / 2] as const;
/** du crème chauffé à blanc vers le crème : les ronds refroidissent en arrivant */
const chaleur = (k: number) => `rgb(255,${Math.round(mix(252, 242, k))},${Math.round(mix(236, 200, k))})`;

export function useIdent(surLogo: (pose: boolean) => void, surFin: () => void, options?: { jusqua?: number }) {
  const toile = useRef<HTMLCanvasElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const ligne = useRef<HTMLElement>(null);
  const rappels = useRef({ surLogo, surFin });
  useEffect(() => {
    rappels.current = { surLogo, surFin };
  });
  // l'état de la lecture : le temps de la ligne, son sens, sa vitesse, et ce qui reste à faire
  const etat = useRef({ t: 0, sens: 1, vitesse: 1, libre: false, fini: false, pose: false, arrete: false, retourFini: null as null | (() => void), relance: () => {} });
  const jusquaRef = useRef(options?.jusqua ?? T_FIN);

  useEffect(() => {
    const c = toile.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const e = etat.current;
    const jusqua = jusquaRef.current;
    const arretAvant = jusqua < T_FIN;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const tranches = document.createElement("canvas");
    const tc = tranches.getContext("2d");
    let dpr = 1;
    const dimension = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      c.width = tranches.width = Math.round(innerWidth * dpr);
      c.height = tranches.height = Math.round(innerHeight * dpr);
    };
    dimension();
    window.addEventListener("resize", dimension);
    const pMono = new Path2D(MONOGRAMME);
    const pLigne = new Path2D(LIGNE);

    // les places : celles du DOM (logo du haut, trait du cadre), et la grande composition au milieu de l'écran
    const mesure = (el: Element | null | undefined): Rect | null => {
      const r = el?.getBoundingClientRect();
      return r && r.width > 2 ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;
    };
    const places = () => {
      const vw = innerWidth, vh = innerHeight;
      const hm = mesure(logo.current?.querySelector(".en-mono svg")) ?? { x: vw / 2 - 58, y: 40, w: 54, h: 41 };
      const hc = mesure(logo.current?.querySelector(".en-const")) ?? { x: vw / 2 + 11, y: 38, w: 48, h: 45 };
      const F = Math.min((vw - 48) / 117, 3.4, (vh * 0.34) / 45);
      const cx = vw / 2, cy = vh * 0.44;
      const x0 = cx - (117 * F) / 2;
      const gm: Rect = { x: x0, y: cy - (41 * F) / 2, w: 54 * F, h: 41 * F };
      const gc: Rect = { x: x0 + 69 * F, y: cy - (45 * F) / 2, w: 48 * F, h: 45 * F };
      const seul: Rect = { x: cx - (54 * F * 1.15) / 2, y: cy - (41 * F * 1.15) / 2, w: 54 * F * 1.15, h: 41 * F * 1.15 };
      const cadre = mesure(ligne.current) ?? { x: vw * 0.1, y: vh * 0.6, w: vw * 0.8, h: 0 };
      return { vw, vh, F, hm, hc, gm, gc, seul, cadre };
    };
    // le monogramme et la constellation dans un rectangle (leurs viewBox : 66 66 848 648 et 15 5 166 184)
    const versMono = (x: CanvasRenderingContext2D, r: Rect) => x.setTransform((dpr * r.w) / 848, 0, 0, (dpr * r.h) / 648, dpr * (r.x - (66 * r.w) / 848), dpr * (r.y - (66 * r.h) / 648));
    const versConst = (x: CanvasRenderingContext2D, r: Rect) => x.setTransform((dpr * r.w) / 166, 0, 0, (dpr * r.h) / 184, dpr * (r.x - (15 * r.w) / 166), dpr * (r.y - (5 * r.h) / 184));
    const ptConst = (r: Rect, [u, v]: readonly number[]) => [r.x + ((u - 15) * r.w) / 166, r.y + ((v - 5) * r.h) / 184] as const;

    let horloge = performance.now();
    let rot = 0;
    let raf = 0;
    const image = (now: number) => {
      if (e.arrete) return;
      // sans mouvement : rien ne se joue ; tout se pose d'un coup quand la page est prête (liberer)
      if (calme && !e.libre) {
        raf = requestAnimationFrame(image);
        return;
      }
      const dt = Math.min(0.05, (now - horloge) / 1000);
      horloge = now;
      rot += dt;
      // le temps avance (ou recule) ; il attend sur le cercle tant que la page n'est pas chargée
      if (!e.fini) {
        e.t += dt * e.sens * e.vitesse;
        if (e.sens > 0 && !e.libre && e.t > T_ORBITE) e.t = T_ORBITE;
        if (arretAvant && e.sens > 0 && e.t > jusqua) e.t = jusqua;
      }
      const t = e.t;
      if (e.sens > 0 && t >= T_LOGO && !e.pose) {
        e.pose = true;
        rappels.current.surLogo(true);
      }
      if (e.sens < 0 && t < T_LOGO && e.pose) {
        e.pose = false;
        rappels.current.surLogo(false);
      }
      const P = places();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, c.width, c.height);

      // où sont le monogramme et la constellation à l'instant t
      const dec = eio(pr(t, 4.5, 5.6)), vole = eio(pr(t, 6.3, T_LOGO));
      const rm = mixR(mixR(P.seul, P.gm, dec), P.hm, vole);
      const rc = mixR(P.gc, P.hc, vole);
      const fondu = 1 - pr(t, T_LOGO, T_LOGO + 0.15);

      if (fondu > 0) {
        // 1. le monogramme, en tranches qui arrivent de gauche et de droite puis se soudent
        if (tc) {
          tc.setTransform(1, 0, 0, 1, 0, 0);
          tc.clearRect(0, 0, tranches.width, tranches.height);
          versMono(tc, rm);
          tc.strokeStyle = CREME;
          tc.lineWidth = 34;
          tc.lineCap = "square";
          tc.lineJoin = "miter";
          tc.stroke(pMono);
          const haut = (rm.y - 12) * dpr, bh = Math.max(6, (rm.h / 14) * dpr), n = Math.ceil((rm.h + 24) / (bh / dpr));
          const serre = es(pr(t, 1, 1.5));
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.globalAlpha = fondu;
          ctx.shadowColor = "rgba(255,240,200,.55)";
          ctx.shadowBlur = 14 * dpr;
          for (let i = 0; i < n; i += 1) {
            const k = eo(pr(t, 0.1 + (i % 5) * 0.05 + (i % 2) * 0.1, 0.95 + (i % 5) * 0.05 + (i % 2) * 0.1));
            if (k <= 0) continue;
            const y = haut + i * bh, h = bh * (0.5 + 0.5 * serre), dir = i % 2 ? 1 : -1;
            const dx = dir * (1 - k) * c.width * 0.9;
            for (let s = 2; s >= 0; s -= 1) {
              ctx.globalAlpha = fondu * (s ? 0.22 * (1 - k) : 1);
              ctx.drawImage(tranches, 0, y, c.width, h, dx - dir * s * (1 - k) * 120 * dpr, y, c.width, h);
            }
          }
          ctx.globalAlpha = 1;
        }
        // 2. la ligne de la constellation relie les ronds une fois posés
        const pl = eio(pr(t, 5.6, 6.3));
        if (pl > 0) {
          versConst(ctx, rc);
          ctx.globalAlpha = fondu;
          ctx.strokeStyle = CREME;
          ctx.lineWidth = 6;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.setLineDash([pl * 520, 600]);
          ctx.stroke(pLigne);
          ctx.setLineDash([]);
        }
        // 3. les ronds : spirale, tour du monogramme, cercle, puis leur place dans la constellation
        const [ox, oy] = centreR(P.seul);
        const rayonEtoile = (8.5 * rc.w) / 166;
        const pos = (i: number, tt: number) => {
          const m = es(pr(tt, 2.2, T_ORBITE)), R = P.seul.w * 0.72;
          const a = mix(P.seul.w / 2 + 26, R, m), b = mix(P.seul.h / 2 + 26, R, m), p = 9 - 7 * m;
          const th = 2.2 * eo(pr(tt, 1.2, 4.6)) + 0.35 * rot + (i * 2 * Math.PI) / NS - Math.PI / 2;
          const co = Math.cos(th), si = Math.sin(th);
          let x = ox + a * Math.sign(co) * Math.abs(co) ** (2 / p), y = oy + b * Math.sign(si) * Math.abs(si) ** (2 / p);
          // l'arrivée en spirale depuis le bord de l'écran
          const k = eo(pr(tt, 1.1 + i * 0.09, 2.1 + i * 0.09));
          const ang = 1.4 + (i * 2 * Math.PI) / NS, L = Math.hypot(P.vw, P.vh);
          const sp = (1 - k) * 1.2, dx = x - ox, dy = y - oy;
          const rx = dx * Math.cos(sp) - dy * Math.sin(sp), ry = dx * Math.sin(sp) + dy * Math.cos(sp);
          x = ox + rx + (ox + Math.cos(ang) * L - ox - rx) * (1 - k) ** 2;
          y = oy + ry + (oy + Math.sin(ang) * L - oy - ry) * (1 - k) ** 2;
          // la pose : une courbe douce du cercle à sa place dans la constellation
          const f = eio(pr(tt, 4.5 + i * 0.06, 5.5 + i * 0.06));
          if (f > 0) {
            const [qx, qy] = ptConst(rc, RONDS[i]);
            const mx = (x + qx) / 2, my = Math.min(y, qy) - 50 * (1 - Math.abs(0.5 - f) * 2);
            const u = 1 - f;
            x = u * u * x + 2 * u * f * mx + f * f * qx;
            y = u * u * y + 2 * u * f * my + f * f * qy;
          }
          return [x, y, k] as const;
        };
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.shadowColor = "rgba(255,240,200,.7)";
        ctx.shadowBlur = 10;
        for (let i = 0; i < NS; i += 1) {
          const [x, y, k] = pos(i, t);
          if (k <= 0) continue;
          const r = mix(Math.max(rayonEtoile, 3), rayonEtoile, vole);
          for (let j = 8; j >= 1; j -= 1) {
            const [qx, qy, kq] = pos(i, t - j * 0.03 * Math.max(0, Math.min(1, e.sens)));
            if (kq <= 0) continue;
            ctx.globalAlpha = fondu * (1 - j / 9) * 0.3 * (1 - vole);
            ctx.fillStyle = CREME;
            ctx.beginPath();
            ctx.arc(qx, qy, r * (1 - j / 12), 0, 7);
            ctx.fill();
          }
          ctx.globalAlpha = fondu;
          ctx.fillStyle = chaleur(cl(k * 1.2 - 0.2));
          ctx.beginPath();
          ctx.arc(x, y, r, 0, 7);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      }

      // 4. trois lignes vertes glissent en place, puis se fondent en un trait : le haut du tableau
      const pv = pr(t, 6.8, 7.6), pf = eio(pr(t, 7.5, T_FIN));
      if (pv > 0) {
        const { x, y, w } = P.cadre;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.shadowBlur = 12;
        [-11, 0, 11].forEach((d, j) => {
          const k = eio(cl(pv * 1.3 - j * 0.15));
          if (k <= 0) return;
          const dir = j % 2 ? 1 : -1;
          const yy = y + d * (1 - pf) + 1;
          const demi = (w / 2) * k;
          ctx.globalAlpha = j === 1 ? 1 : 1 - pf;
          ctx.fillStyle = ctx.shadowColor = j === 1 && pf > 0.5 ? BLANC : VERT;
          ctx.fillRect(x + w / 2 - demi + dir * (1 - k) * 200, yy - 1.5 + pf * 0.5, demi * 2, 3 - pf);
        });
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 0;
      }

      // les arrivées : le tableau s'ouvre (aller), ou la page s'ouvre (retour)
      if (e.sens > 0 && t >= jusqua && !e.fini) {
        e.fini = true;
        rappels.current.surFin();
      }
      if (e.sens < 0 && t <= T_RETOUR && !e.fini) {
        e.fini = true;
        e.retourFini?.();
      }
      // une fois le trait remis au CSS, la toile s'arrête (elle tourne tant qu'il reste quelque chose à jouer)
      // arrêtée avant la fin : la dernière image reste sur la toile
      if (arretAvant && e.fini && e.sens > 0) return;
      if (!(e.fini && e.sens > 0 && t >= T_FIN + 0.1)) raf = requestAnimationFrame(image);
      else {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, c.width, c.height);
      }
      if (e.fini && e.sens > 0) e.t += 0.016;
    };
    e.relance = () => {
      cancelAnimationFrame(raf);
      horloge = performance.now();
      raf = requestAnimationFrame(image);
    };
    raf = requestAnimationFrame(image);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", dimension);
    };
  }, []);

  /** la page est chargée : l'ouverture peut quitter le cercle */
  const liberer = useCallback(() => {
    etat.current.libre = true;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) etat.current.t = jusquaRef.current;
  }, []);
  /** un appui pendant l'ouverture : elle file vers la fin */
  const accelerer = useCallback(() => {
    if (etat.current.sens > 0 && !etat.current.fini) etat.current.vitesse = 3.2;
  }, []);
  /** au départ : toute l'ouverture se rejoue à l'envers, plus vite, jusqu'aux ronds sur le cercle */
  const retour = useCallback((fini: () => void) => {
    const e = etat.current;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return fini();
    e.t = T_FIN;
    e.sens = -1;
    e.vitesse = 2.6;
    e.fini = false;
    e.retourFini = fini;
    e.relance();
  }, []);

  /** tout s'arrête (la toile garde son image) */
  const arreter = useCallback(() => {
    etat.current.arrete = true;
  }, []);

  return { toile, logo, ligne, liberer, accelerer, retour, arreter };
}
