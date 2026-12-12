"use client";

/**
 * Le passage d'une page à l'autre, comme les génériques des années 80 de l'ouverture :
 * la nouvelle page est couverte de bandes noires horizontales qui s'écartent, une sur deux vers la droite,
 * les autres vers la gauche, de haut en bas. Le bord de chaque bande brûle (blanc → jaune → orange → rouge)
 * et laisse une traînée qui refroidit. Sous le menu et la barre du haut : depuis le menu, il se replie
 * pendant que les bandes s'en vont.
 */
import { useLayoutEffect, useRef } from "react";

const DUREE = 0.78; // s
const COURSE = 0.46; // durée du glissement d'une bande (s)

const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const borne = (x: number) => Math.max(0, Math.min(1, x));

/** La couleur du bord selon sa chaleur (1 = blanc, 0 = rouge éteint). */
function braise(c: number): [number, number, number] {
  if (c > 0.66) return [255, 255, Math.round(255 * (c - 0.66) / 0.34 * 0.6 + 160)];
  if (c > 0.33) return [255, Math.round(150 + 105 * (c - 0.33) / 0.33), 60];
  return [Math.round(200 + 55 * c / 0.33), Math.round(40 + 110 * c / 0.33), 40];
}

export function Passage80({ cle }: { cle: unknown }) {
  const toile = useRef<HTMLCanvasElement>(null);
  const premier = useRef(true);

  useLayoutEffect(() => {
    if (premier.current) {
      premier.current = false;
      return;
    }
    const cv = toile.current;
    if (!cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = window.innerWidth, H = window.innerHeight;
    cv.width = Math.round(W * dpr);
    cv.height = Math.round(H * dpr);
    cv.style.display = "block";
    const n = Math.max(9, Math.min(22, Math.round(H / 52)));
    const hb = H / n;
    const depart = Array.from({ length: n }, (_, i) => (i / (n - 1)) * (DUREE - COURSE - 0.06) + (i % 2) * 0.04);

    const dessine = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      for (let i = 0; i < n; i++) {
        const q = borne((t - depart[i]!) / COURSE);
        if (q >= 1) continue;
        const e = eio(q);
        const vers = i % 2 ? -1 : 1;
        const y = Math.floor(i * hb), h = Math.ceil(hb) + 1;
        // la bande noire
        const x = vers * W * e;
        ctx.globalCompositeOperation = "source-over";
        ctx.fillStyle = "#000";
        ctx.fillRect(x, y, W, h);
        if (q <= 0) continue;
        // le bord qui brûle, côté page découverte, et sa traînée
        const bord = vers > 0 ? x : x + W;
        const [r, g, b] = braise(1 - q);
        const a = Math.min(1, (1 - q) * 1.6);
        ctx.globalCompositeOperation = "lighter";
        const long = 40 + 220 * (1 - Math.abs(2 * q - 1));
        const gr = ctx.createLinearGradient(bord, 0, bord - vers * long, 0);
        gr.addColorStop(0, `rgba(${r},${g},${b},${0.32 * a})`);
        gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = gr;
        ctx.fillRect(Math.min(bord, bord - vers * long), y, long, h);
        // deux filets aux arêtes de la bande, plus vifs
        const gf = ctx.createLinearGradient(bord, 0, bord - vers * long * 1.6, 0);
        gf.addColorStop(0, `rgba(${r},${g},${b},${0.85 * a})`);
        gf.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = gf;
        ctx.fillRect(Math.min(bord, bord - vers * long * 1.6), y, long * 1.6, 1.5);
        // le bord lui-même, avec son halo
        ctx.shadowColor = `rgba(${r},${g},${b},${a})`;
        ctx.shadowBlur = 14;
        ctx.fillStyle = `rgba(${r},${g},${b},${a})`;
        ctx.fillRect(bord - 1.5, y, 3, h);
        ctx.shadowBlur = 0;
      }
    };

    dessine(0);
    let raf = 0;
    const t0 = performance.now();
    const pas = (now: number) => {
      const t = (now - t0) / 1000;
      if (t >= DUREE) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, cv.width, cv.height);
        cv.style.display = "none";
        return;
      }
      dessine(t);
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => {
      cancelAnimationFrame(raf);
      cv.style.display = "none";
    };
  }, [cle]);

  return <canvas ref={toile} className="c-passage80" aria-hidden="true" />;
}
