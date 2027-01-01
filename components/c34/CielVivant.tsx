"use client";

/**
 * Le ciel de la constellation, en pixels : des étoiles qui scintillent, une étoile filante de temps en temps,
 * et un feu d'artifice pendant la nuit du réveillon et le jour de l'an.
 * Dessiné petit puis agrandi sans lissage, dix-huit images par seconde, seulement quand on le voit.
 */
import { useEffect, useRef, useState } from "react";

/** « Bon réveillon » le 31 décembre dès 18 h, « Bonne année » tout le 1er janvier, sinon rien (heure du téléphone). */
function feteDe(d: Date): { texte: string; an: number } | null {
  if (d.getMonth() === 11 && d.getDate() === 31 && d.getHours() >= 18) return { texte: "Bon réveillon", an: 0 };
  if (d.getMonth() === 0 && d.getDate() === 1) return { texte: "Bonne année", an: d.getFullYear() };
  return null;
}

export function useFete() {
  const [fete, setFete] = useState<ReturnType<typeof feteDe>>(null);
  useEffect(() => {
    const voir = () => setFete((avant) => {
      const f = feteDe(new Date());
      return avant?.texte === f?.texte ? avant : f;
    });
    const premier = requestAnimationFrame(voir);
    const minute = window.setInterval(voir, 60_000);
    return () => {
      cancelAnimationFrame(premier);
      window.clearInterval(minute);
    };
  }, []);
  return fete;
}

/** un pixel du dessin = deux points de l'écran */
const PAS = 2;
const COULEURS = ["#ffffff", "#aecbff", "#ffd46b", "#ff9ad5", "#a1f0c1", "#6d8cf0"];
type Eclat = { x: number; y: number; vx: number; vy: number; vie: number; age: number; c: string };

export function CielVivant({ fete }: { fete: boolean }) {
  const toile = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = toile.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) return;
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let L = 0;
    let H = 0;
    let etoiles: { x: number; y: number; f: number; v: number; c: string }[] = [];
    // le même ciel à chaque visite : un petit tirage qui part toujours du même nombre
    const semer = () => {
      const r = cv.getBoundingClientRect();
      L = Math.max(1, Math.round(r.width / PAS));
      H = Math.max(1, Math.round(r.height / PAS));
      cv.width = L;
      cv.height = H;
      let s = 1742;
      const tire = () => ((s = (s * 48271) % 2147483647) / 2147483647);
      etoiles = Array.from({ length: Math.round((L * H) / 260) }, () => {
        const c = tire();
        return { x: Math.floor(tire() * L), y: Math.floor(tire() * H), f: tire() * 6.28, v: 0.5 + tire() * 1.8, c: c < 0.12 ? "174,203,255" : c < 0.18 ? "255,226,160" : "255,255,255" };
      });
    };
    let filante: { x: number; y: number; t: number } | null = null;
    let prochaine = 2.5;
    let fusees: { x: number; y: number; but: number; c: string }[] = [];
    let eclats: Eclat[] = [];
    let tir = 0.6;
    const peindre = (t: number, dt: number) => {
      g.clearRect(0, 0, L, H);
      for (const e of etoiles) {
        // quatre crans de lumière : le scintillement reste en pixels
        const a = Math.round((0.5 + 0.5 * Math.sin(t * e.v + e.f)) * 3) / 3;
        g.fillStyle = `rgba(${e.c},${(0.12 + a * 0.5).toFixed(2)})`;
        g.fillRect(e.x, e.y, 1, 1);
      }
      if (calme) return;
      prochaine -= dt;
      if (!filante && prochaine < 0) {
        filante = { x: L * (0.15 + Math.random() * 0.5), y: H * (0.05 + Math.random() * 0.25), t: 0 };
        prochaine = 6 + Math.random() * 8;
      }
      if (filante) {
        filante.t += dt;
        const p = filante.t * 95;
        for (let k = 0; k < 16; k++) {
          const q = p - k * 1.6;
          if (q < 0) break;
          g.fillStyle = `rgba(230,240,255,${((1 - k / 16) * Math.max(0, 1 - filante.t / 0.9)).toFixed(2)})`;
          g.fillRect(Math.round(filante.x + q), Math.round(filante.y + q * 0.45), 1, 1);
        }
        if (filante.t > 0.9) filante = null;
      }
      if (!fete) return;
      tir -= dt;
      if (tir < 0) {
        tir = 0.7 + Math.random() * 1.1;
        fusees.push({ x: L * (0.1 + Math.random() * 0.8), y: H, but: H * (0.14 + Math.random() * 0.36), c: COULEURS[Math.floor(Math.random() * COULEURS.length)]! });
      }
      fusees = fusees.filter((f) => {
        f.y -= dt * H * 0.95;
        g.fillStyle = "#ffe9b0";
        g.fillRect(Math.round(f.x), Math.round(f.y), 1, 2);
        if (f.y > f.but) return true;
        // la fleur : deux couronnes d'éclats, la seconde plus lente et blanche
        const n = 26 + Math.floor(Math.random() * 12);
        for (let k = 0; k < n; k++) {
          const a = (k / n) * 6.28 + Math.random() * 0.1;
          const v = (k % 3 ? 34 : 20) * (0.9 + Math.random() * 0.2);
          eclats.push({ x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 1 + Math.random() * 0.5, age: 0, c: k % 3 ? f.c : "#ffffff" });
        }
        return false;
      });
      eclats = eclats.filter((e) => {
        e.age += dt;
        e.vx *= 1 - dt * 1.5;
        e.vy = e.vy * (1 - dt * 1.5) + 16 * dt;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        const reste = 1 - e.age / e.vie;
        if (reste <= 0) return false;
        // en fin de vie, l'éclat crépite avant de s'éteindre
        if (reste > 0.35 || Math.random() < 0.55) {
          g.globalAlpha = Math.min(1, reste * 1.7);
          g.fillStyle = e.c;
          g.fillRect(Math.round(e.x), Math.round(e.y), 1, 1);
        }
        return true;
      });
      g.globalAlpha = 1;
    };
    semer();
    peindre(0, 0);
    if (calme) return;
    let raf = 0;
    let avant = 0;
    let vu = true;
    const boucle = (ms: number) => {
      raf = requestAnimationFrame(boucle);
      const dt = (ms - avant) / 1000;
      if (dt < 1 / 19) return;
      avant = ms;
      peindre(ms / 1000, Math.min(0.1, dt));
    };
    const regler = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (vu && !document.hidden) raf = requestAnimationFrame(boucle);
    };
    const oeil = new IntersectionObserver(([e]) => {
      vu = !!e?.isIntersecting;
      regler();
    });
    const taille = new ResizeObserver(() => {
      semer();
      peindre(performance.now() / 1000, 0);
    });
    oeil.observe(cv);
    taille.observe(cv);
    document.addEventListener("visibilitychange", regler);
    regler();
    return () => {
      cancelAnimationFrame(raf);
      oeil.disconnect();
      taille.disconnect();
      document.removeEventListener("visibilitychange", regler);
    };
  }, [fete]);
  return <canvas ref={toile} className="c-ciel-vivant" aria-hidden="true" />;
}
