"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Le chargement de l'écran d'entrée, dessiné sur une toile qui couvre l'écran :
 *  - « anneau » : le chargement PS2 du site (sept ronds blancs sur un cercle qui bascule en 3D) ;
 *  - « points » : chargé, les ronds quittent l'anneau et se posent sur une ligne, d'autres points s'allument entre eux ;
 *  - « lien »   : les points se lient et s'épaississent jusqu'à former le trait du haut du tableau (le CSS prend le relais) ;
 *  - « delie » puis « rassemble » : le même chemin à l'envers, quand le tableau s'est replié.
 * Le hook rend trois refs : `toile` (le canvas), `place` (l'anneau tourne en son centre) et `ligne` (le trait
 * d'arrivée est sa bordure haute), et `lancer`.
 */
type Mode = "anneau" | "points" | "lien" | "delie" | "rassemble" | "rien";
type Point = { x: number; y: number; r: number };

const ORBES = 7;
const POINTS = 25;
const DUREES = { points: 950, lien: 650, delie: 480, rassemble: 820 };
const COULEUR = "#eef2fa";

const lisse = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const borne = (k: number) => Math.max(0, Math.min(1, k));
const melange = (a: number, b: number, k: number) => a + (b - a) * k;

/** les sept ronds de l'anneau à l'instant t (s), centrés en (cx, cy), pour un anneau de `taille` px */
function anneau(t: number, taille: number, cx: number, cy: number): Point[] {
  const R = taille * 0.3;
  const ouverture = 0.5 - 0.5 * Math.cos(t * 0.9);
  const ecart = 0.3 + ouverture * ((2 * Math.PI) / ORBES - 0.3);
  const phase = t * 2.4;
  const ax = 0.9 + Math.sin(t * 0.55) * 0.75;
  const ay = Math.sin(t * 0.37) * 0.9;
  const az = t * 0.25;
  const pts: (Point & { z: number })[] = [];
  for (let i = 0; i < ORBES; i += 1) {
    const a = phase + i * ecart;
    let x = Math.cos(a) * R;
    let y = Math.sin(a) * R;
    let z = 0;
    [y, z] = [y * Math.cos(ax) - z * Math.sin(ax), y * Math.sin(ax) + z * Math.cos(ax)];
    [x, z] = [x * Math.cos(ay) + z * Math.sin(ay), -x * Math.sin(ay) + z * Math.cos(ay)];
    [x, y] = [x * Math.cos(az) - y * Math.sin(az), x * Math.sin(az) + y * Math.cos(az)];
    const persp = 1 / (1 - z / (taille * 1.4));
    pts.push({ x: cx + x * persp, y: cy + y * persp, r: taille * 0.028 * persp, z });
  }
  return pts;
}

export function useAnneau() {
  const toile = useRef<HTMLCanvasElement>(null);
  const place = useRef<HTMLDivElement>(null);
  const ligne = useRef<HTMLElement>(null);
  const mode = useRef<Mode>("anneau");
  const debut = useRef(0);
  const fin = useRef<(() => void) | null>(null);
  // l'ordre des ronds sur la ligne (de gauche à droite), fixé au départ de l'anneau
  const depart = useRef<Point[]>([]);
  const dernierAnneau = useRef({ cx: 0, cy: 0, taille: 96 });
  // l'horloge de l'anneau (la même pour la toile et pour le départ des ronds)
  const origine = useRef(0);

  useEffect(() => {
    const c = toile.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dpr = 1;
    const dimension = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      c.width = Math.round(innerWidth * dpr);
      c.height = Math.round(innerHeight * dpr);
    };
    dimension();
    window.addEventListener("resize", dimension);
    origine.current = performance.now();
    let raf = 0;

    const centre = () => {
      const r = place.current?.getBoundingClientRect();
      if (r && r.width > 4 && r.height > 4) dernierAnneau.current = { cx: r.left + r.width / 2, cy: r.top + r.height / 2, taille: Math.min(r.width, r.height) };
      return dernierAnneau.current;
    };
    const trait = () => {
      const r = ligne.current?.getBoundingClientRect();
      const x1 = r ? r.left : innerWidth * 0.2;
      const x2 = r ? r.right : innerWidth * 0.8;
      const y = r ? r.top + 1 : innerHeight / 2;
      return Array.from({ length: POINTS }, (_, j) => ({ x: melange(x1, x2, j / (POINTS - 1)), y }));
    };
    const indexOrbe = (i: number) => Math.round((i * (POINTS - 1)) / (ORBES - 1));
    // le rang d'apparition d'un point de la ligne : sa distance au rond le plus proche
    const eloignement = (j: number) => Math.min(...Array.from({ length: ORBES }, (_, i) => Math.abs(indexOrbe(i) - j)));

    const rond = (p: Point) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.01, p.r), 0, Math.PI * 2);
      ctx.fill();
    };
    // les segments entre les points : chacun pousse depuis ses deux bouts et se rejoint au milieu
    const segments = (pts: { x: number; y: number }[], q: number, epaisseur: number) => {
      ctx.lineWidth = epaisseur;
      ctx.lineCap = "butt";
      ctx.beginPath();
      const m = (POINTS - 1) / 2;
      for (let j = 0; j < POINTS - 1; j += 1) {
        const d = Math.abs(j + 0.5 - m) / m;
        const f = borne((q - d * 0.35) / 0.65) / 2;
        if (f <= 0) continue;
        const a = pts[j];
        const b = pts[j + 1];
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(melange(a.x, b.x, f), a.y);
        ctx.moveTo(b.x, b.y);
        ctx.lineTo(melange(b.x, a.x, f), b.y);
      }
      ctx.stroke();
    };

    const image = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.fillStyle = COULEUR;
      ctx.strokeStyle = COULEUR;
      ctx.shadowBlur = 0;
      const t = calme ? 4 : (now - origine.current) / 1000;
      const m = mode.current;
      const k = (d: number) => borne((now - debut.current) / d);
      const { cx, cy, taille } = centre();

      if (m === "anneau") {
        anneau(t, taille, cx, cy)
          .sort((a, b) => (a as Point & { z: number }).z - (b as Point & { z: number }).z)
          .forEach(rond);
      } else if (m === "points" || m === "rassemble") {
        // aller : de l'anneau vers la ligne ; retour (rassemble) : de la ligne vers l'anneau qui tourne
        const aller = m === "points";
        const kk = k(aller ? DUREES.points : DUREES.rassemble);
        const p = lisse(aller ? kk : 1 - kk);
        const cible = trait();
        const vivant = anneau(t, taille, cx, cy);
        depart.current.forEach((s, i) => {
          const sur = cible[indexOrbe(i)];
          // à l'aller, les ronds partent de leur place figée ; au retour, ils rejoignent l'anneau vivant
          const a = aller ? s : vivant[i];
          rond({ x: melange(a.x, sur.x, p), y: melange(a.y, sur.y, p), r: melange(a.r, 2, p) });
        });
        // les autres points s'allument, de proche en proche, une fois les ronds presque posés
        cible.forEach((pt, j) => {
          const e = eloignement(j);
          if (e === 0) return;
          const seuil = 0.55 + e * 0.07;
          if (p >= seuil) rond({ x: pt.x, y: pt.y, r: 1.6 });
        });
        if (kk >= 1) {
          if (aller) {
            mode.current = "lien";
            debut.current = now;
          } else {
            mode.current = "anneau";
            fin.current?.();
            fin.current = null;
          }
        }
      } else if (m === "lien" || m === "delie") {
        const aller = m === "lien";
        const kk = k(aller ? DUREES.lien : DUREES.delie);
        const q = lisse(aller ? kk : 1 - kk);
        const pts = trait();
        ctx.shadowColor = "rgba(238, 242, 250, .6)";
        ctx.shadowBlur = 12 * q;
        segments(pts, q, melange(1, 2, q));
        ctx.shadowBlur = 0;
        pts.forEach((pt, j) => rond({ x: pt.x, y: pt.y, r: melange(eloignement(j) === 0 ? 2 : 1.6, 1, q) }));
        if (kk >= 1) {
          if (aller) {
            // le trait est formé : le CSS prend le relais (on le garde encore deux images, le temps du rendu)
            fin.current?.();
            fin.current = null;
            mode.current = "rien";
            debut.current = now;
          } else {
            mode.current = "rassemble";
            debut.current = now;
            // les ronds repartent des points qu'ils occupaient
            depart.current = anneau(t, taille, cx, cy);
          }
        }
      } else if (m === "rien" && now - debut.current < 50) {
        segments(trait(), 1, 2);
      }
      if (!calme || m !== "anneau") raf = requestAnimationFrame(image);
    };
    raf = requestAnimationFrame(image);
    const relance = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(image);
    };
    c.addEventListener("relance", relance);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", dimension);
      c.removeEventListener("relance", relance);
    };
  }, []);

  /** lance « points » (l'anneau devient le trait) ou « delie » (le trait redevient l'anneau) ; `fini` à l'arrivée */
  const lancer = useCallback(
    (quoi: "points" | "delie", fini: () => void) => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        mode.current = quoi === "points" ? "rien" : "anneau";
        toile.current?.dispatchEvent(new Event("relance"));
        fini();
        return;
      }
      if (quoi === "points") {
        // les ronds partent de là où ils sont, triés de gauche à droite pour ne pas se croiser
        const { cx, cy, taille } = dernierAnneau.current;
        const r = place.current?.getBoundingClientRect();
        const centre = r && r.width > 4 ? { cx: r.left + r.width / 2, cy: r.top + r.height / 2, taille: r.width } : { cx, cy, taille };
        depart.current = anneau((performance.now() - origine.current) / 1000, centre.taille, centre.cx, centre.cy).sort((a, b) => a.x - b.x);
      }
      fin.current = fini;
      mode.current = quoi;
      debut.current = performance.now();
      toile.current?.dispatchEvent(new Event("relance"));
    },
    [],
  );

  return { toile, place, ligne, lancer };
}
