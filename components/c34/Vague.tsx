"use client";

/**
 * Deux effets d'ouverture, dans la grammaire pixel du site.
 *
 * PixelVague : l'écran se remplit d'une vague de carrés qui part du bouton touché.
 * Chaque carré grandit depuis son centre ; au moment où il naît, il s'allume (blanc, puis bleu)
 * puis s'éteint en noir : le front de la vague brille, l'arrière devient le fond du panneau.
 * À la fermeture, la vague repart à l'envers : les carrés les plus loin s'éteignent d'abord,
 * et tout se resserre vers le bouton.
 *
 * Decode : un texte qui se décode comme dans un terminal : des caractères au hasard défilent,
 * puis chaque lettre se fixe, de gauche à droite.
 */
import { useEffect, useRef, useState } from "react";

const CASE = 22;
const lisse = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

export function PixelVague({ ouvert, origine, duree = 560, retour = 340, retard = 0, retardRetour = 100, className = "" }: { ouvert: boolean; origine: { x: number; y: number }; duree?: number; retour?: number; retard?: number; retardRetour?: number; className?: string }) {
  const toile = useRef<HTMLCanvasElement>(null);
  const etat = useRef({ p: 0, dir: 1, t0: 0, raf: 0 });

  useEffect(() => {
    const c = toile.current;
    if (!c) return;
    const x = c.getContext("2d")!;
    const r = c.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(r.width * dpr);
    c.height = Math.round(r.height * dpr);
    x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = Math.ceil(r.width / CASE);
    const rows = Math.ceil(r.height / CASE);
    const ox = origine.x - r.left;
    const oy = origine.y - r.top;
    // le moment où naît chaque carré : sa distance au bouton, un peu de hasard pour que le front vibre
    const loin = Math.hypot(Math.max(ox, r.width - ox), Math.max(oy, r.height - oy));
    const naissance = new Float32Array(cols * rows);
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const d = Math.hypot(i * CASE + CASE / 2 - ox, j * CASE + CASE / 2 - oy) / loin;
        naissance[j * cols + i] = Math.pow(d, 0.85) * 0.78 + Math.random() * 0.12;
      }
    const lent = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = etat.current;
    s.dir = ouvert ? 1 : -1;
    s.t0 = performance.now() + (ouvert ? retard : retardRetour);
    const p0 = s.p;
    const tout = ouvert ? duree : retour;

    const dessine = (now: number) => {
      const k = lent ? 1 : Math.max(0, Math.min(1, (now - s.t0) / tout));
      s.p = ouvert ? p0 + (1 - p0) * k : p0 * (1 - k);
      x.clearRect(0, 0, r.width, r.height);
      for (let n = 0; n < naissance.length; n++) {
        // a : 0 avant la naissance, 1 une fois posé (la naissance dure 10 % de l'ouverture)
        const a = (s.p - naissance[n]!) / 0.1;
        if (a <= 0) continue;
        const i = n % cols;
        const j = (n - i) / cols;
        const g = lisse(a);
        const cote = CASE * g + 0.6;
        const cx = i * CASE + CASE / 2;
        const cy = j * CASE + CASE / 2;
        // l'éclat de naissance : blanc, puis bleu, puis noir
        const e = Math.max(0, 1 - a / 1.6);
        if (e > 0) {
          const b = e > 0.6 ? 244 : Math.round(244 * (e / 0.6));
          x.fillStyle = e > 0.6 ? `rgb(${b},${b + 1},${b + 5})` : `rgb(${Math.round(60 * e)},${Math.round(90 * e)},${Math.round(200 * e)})`;
        } else x.fillStyle = "#000";
        x.fillRect(cx - cote / 2, cy - cote / 2, cote, cote);
      }
      if (k < 1) s.raf = requestAnimationFrame(dessine);
    };
    cancelAnimationFrame(s.raf);
    s.raf = requestAnimationFrame(dessine);
    return () => cancelAnimationFrame(s.raf);
  }, [ouvert, origine.x, origine.y, duree, retour, retard, retardRetour]);

  return <canvas ref={toile} className={`pixel-vague ${className}`} aria-hidden="true" />;
}

const SIGNES = "#$%&*+=<>/\\?!01▚▞▖▘";

export function Decode({ texte, delai = 0, duree = 420, className }: { texte: string; delai?: number; duree?: number; className?: string }) {
  const [vu, setVu] = useState(texte.replace(/\S/g, " "));
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- sans mouvement : le texte tout de suite
      setVu(texte);
      return;
    }
    let raf = 0;
    let dernier = 0;
    const t0 = performance.now() + delai;
    const pas = (now: number) => {
      raf = requestAnimationFrame(pas);
      if (now < t0 || now - dernier < 38) return;
      dernier = now;
      const k = Math.min(1, (now - t0) / duree);
      const n = texte.length;
      // les lettres se fixent de gauche à droite ; celles qui attendent défilent au hasard
      const fixe = Math.floor(k * (n + 3)) - 3;
      const montre = Math.floor(k * (n + 3));
      let out = "";
      for (let i = 0; i < n; i++) {
        const ch = texte[i]!;
        if (ch === " " || i <= fixe) out += ch;
        else if (i <= montre) out += SIGNES[Math.floor(Math.random() * SIGNES.length)];
        else out += " ";
      }
      setVu(out);
      if (k >= 1) {
        setVu(texte);
        cancelAnimationFrame(raf);
      }
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [texte, delai, duree]);
  return (
    <span className={className} aria-label={texte}>
      <span aria-hidden="true">{vu}</span>
    </span>
  );
}
