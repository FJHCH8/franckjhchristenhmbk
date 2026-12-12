"use client";

/**
 * La vitrine du Pulpys Shop : une seule page qui se déroule, chaque partie entre à la suite de la précédente.
 *  1. le héros : les icônes en voxels (des cubes en 3D) qui se défont et se refont au défilement — Pulpy, puis
 *     la lettre, l'audio, la vidéo et le site ; le texte de chaque chapitre monte mot à mot ;
 *  2. le terminal : la boutique en lignes de commande (liste, ajoute, panier, commande, suivi…), qui marche vraiment ;
 *  3. les incontournables : un carrousel qui glisse de côté pendant qu'on descend ;
 *  4. la collection : la grille de tous les articles, avec des favoris (gardés dans le navigateur) ;
 *  5. les ambiances de site : un point de départ à choisir, avant le site fait sur mesure ;
 *  6. le disque des articles (celui d'avant, comme les paramètres) ;
 *  7. le pied : PULPYS en grand, les avis, le suivi, les conditions.
 * Aucun avis, compteur ou offre inventés : seulement les vrais articles et leurs vrais prix.
 * Pas de rebond ni de grossissement : des masques, des glissés, des rotations. Ce qui sort repart par où il est venu.
 */
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as KE, type ReactNode, type RefObject } from "react";
import { useTraduire } from "@/components/Locale";
import type { Article, Ligne } from "./Boutique";
import "./vitrine.css";

/** une icône en voxels : ses pixels (x, y sur la grille), leur couleur, et ceux qui avancent un peu (« o ») */
export type Forme = { id: string; w: number; h: number; c: string; vox: { x: number; y: number; c: string; o?: boolean }[] };

type Props = {
  articles: Article[];
  /** les chapitres du héros : null = Pulpy, sinon l'article ; et leurs formes en voxels, dans le même ordre */
  chapitres: (Article | null)[];
  formes: Forme[];
  icone: (a: Article) => ReactNode;
  disque: ReactNode;
  conditions: ReactNode;
  panier: Ligne[];
  prixLigne: (l: Ligne) => number | null;
  choixLigne: (l: Ligne) => string;
  ouvrir: (id: string) => void;
  ajouter: (l: Ligne) => void;
  voirPanier: () => void;
  voirSuivi: () => void;
  voirAvis: () => void;
  pause: boolean;
  /** le dernier article ouvert (« Parce que vous avez regardé… ») */
  vu: string | null;
};

const borne = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lisse = (a: number, b: number, v: number) => {
  const x = borne((v - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const doux = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const calme = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const euros = (n: number) => `${new Intl.NumberFormat("fr-FR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 }).format(n)} €`;
const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const nomCourt = (s: string) => sansAccent(nomTerm(s));
/** le nom d'un article au terminal : « lettre-personnalisée » */
const nomTerm = (s: string) => s.toLowerCase().replace(/[’'«»]/g, "").trim().replace(/\s+/g, "-");
/** le premier prix écrit (« Dès 10 € » → 10), ou null (« Sur devis ») */
const prixDe = (a: Article) => {
  const m = /(\d+)\s*€/.exec(a.prix);
  return m ? Number(m[1]) : null;
};
/** la ligne de panier d'un article, avec ses choix par défaut (10 min, ou la première formule) */
const ligneDe = (a: Article, o: { min?: number; f?: string; n?: number } = {}): Ligne => {
  if (a.duree) return { id: a.id, min: borne(Math.round((o.min ?? 10) / 10) * 10, 10, 60) };
  if (a.formules?.length) {
    const f = a.formules.find((x) => x.id === o.f) ?? a.formules[0]!;
    const n = o.n && f.pas.includes(o.n) ? o.n : f.pas[0]!;
    return { id: a.id, f: f.id, n };
  }
  return { id: a.id };
};

/* ---------------- le défilement : chaque bloc [data-sc] reçoit --p (0 → 1), lissé ---------------- */

function useDefilement(racine: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const reduit = calme();
    // pin : un bloc collé (0 quand il se colle, 1 quand il se décolle) ; bas : 0 quand son haut entre, 1 quand son bas arrive en bas de l'écran ;
    // vue : de son entrée en bas à sa sortie en haut
    const items = [...el.querySelectorAll<HTMLElement>("[data-sc]")].map((e) => ({ e, mode: e.dataset.sc, v: -1 }));
    let raf = 0;
    let avant = 0;
    const pas = (now: number) => {
      raf = 0;
      const dt = avant ? Math.min(0.05, (now - avant) / 1000) : 1 / 60;
      avant = now;
      const k = 1 - Math.exp(-dt * 11);
      const vh = window.innerHeight;
      let encore = false;
      for (const it of items) {
        const r = it.e.getBoundingClientRect();
        const c = it.mode === "pin" ? borne(-r.top / Math.max(1, r.height - vh)) : it.mode === "bas" ? borne((vh - r.top) / Math.max(1, r.height)) : borne((vh - r.top) / (vh + r.height));
        let v = it.v < 0 || reduit ? c : it.v + (c - it.v) * k;
        if (Math.abs(c - v) < 0.0004) v = c;
        else encore = true;
        if (v !== it.v) {
          it.v = v;
          it.e.style.setProperty("--p", v.toFixed(4));
        }
      }
      if (encore) raf = requestAnimationFrame(pas);
      else avant = 0;
    };
    const reveil = () => {
      if (!raf) raf = requestAnimationFrame(pas);
    };
    // un carrousel collé : sa course = ce qui dépasse de la page (la page du site est parfois une colonne étroite)
    const mesurer = () => {
      for (const it of items) {
        const piste = it.e.querySelector<HTMLElement>("[data-piste]");
        if (piste) it.e.style.setProperty("--course", `${Math.max(0, piste.scrollWidth - it.e.clientWidth)}px`);
      }
      reveil();
    };
    const ro = new ResizeObserver(mesurer);
    items.forEach((it) => ro.observe(it.e));
    window.addEventListener("scroll", reveil, { passive: true, capture: true });
    window.addEventListener("resize", reveil);
    mesurer();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", reveil, { capture: true });
      window.removeEventListener("resize", reveil);
    };
  }, [racine]);
}

/** Appelle « vu » quand le haut de l'élément passe sous 88 % de l'écran (ou s'il est déjà plus haut).
 *  Mesuré au défilement, pas avec IntersectionObserver : les blocs masqués (clip-path) n'ont pas de surface visible. */
function quandArrive(el: () => Element[], vu: (e: Element) => void) {
  let raf = 0;
  const voir = () => {
    raf = 0;
    const lim = window.innerHeight * 0.88;
    for (const e of el()) if (e.getBoundingClientRect().top < lim) vu(e);
  };
  const reveil = () => {
    if (!raf) raf = requestAnimationFrame(voir);
  };
  window.addEventListener("scroll", reveil, { passive: true, capture: true });
  window.addEventListener("resize", reveil);
  reveil();
  return {
    reveil,
    fin: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", reveil, { capture: true });
      window.removeEventListener("resize", reveil);
    },
  };
}

/** les blocs [data-vu] reçoivent .vu en arrivant à l'écran, une fois (ceux qui apparaissent plus tard aussi) */
function useApparition(racine: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const q = quandArrive(() => [...el.querySelectorAll("[data-vu]:not(.vu)")], (e) => e.classList.add("vu"));
    const mo = new MutationObserver(q.reveil);
    mo.observe(el, { childList: true, subtree: true });
    return () => {
      q.fin();
      mo.disconnect();
    };
  }, [racine]);
}

/** un texte qui monte mot à mot, chaque mot sorti de son masque (et qui y redescend quand il part) */
function Mots({ texte, debut = 0, pas = 38 }: { texte: string; debut?: number; pas?: number }) {
  return (
    <>
      {texte.split(/\s+/).filter(Boolean).map((m, i) => (
        <Fragment key={i}>
          <span className="vt-m">
            <span style={{ "--d": `${debut + i * pas}ms` } as CSSProperties}>{m}</span>
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}

/* ---------------- les voxels ---------------- */

type Rvb = [number, number, number];
const rvb = (h: string): Rvb => {
  const x = h.replace("#", "");
  const n = parseInt(x.length === 3 ? [...x].map((c) => c + c).join("") : x, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** les quatre coins de chaque face du cube (bit 4 = x, 2 = y, 1 = z ; face +axe puis −axe) */
const FACES = [0, 1, 2].flatMap((a) => {
  const bit = [4, 2, 1][a]!;
  const [b1, b2] = [4, 2, 1].filter((b) => b !== bit) as [number, number];
  return [bit, 0].map((f) => [f, f | b1, f | b1 | b2, f | b2] as const);
});

/** Le moteur : un seul canvas, des cubes dessinés du plus loin au plus près, éclairés d'en haut à gauche.
 *  Les particules passent d'une forme à l'autre : elles s'écartent, tournent d'un tour et se reposent ailleurs. */
function Voxels({ formes, section, pause, chapitre }: { formes: Forme[]; section: RefObject<HTMLElement | null>; pause: boolean; chapitre: (i: number, sortie: number) => void }) {
  const toile = useRef<HTMLCanvasElement>(null);
  const pauseRef = useRef(pause);
  const chapRef = useRef(chapitre);
  useEffect(() => {
    pauseRef.current = pause;
    chapRef.current = chapitre;
  }, [pause, chapitre]);

  // les formes, mises à la même taille (la plus grande dimension = 1) et triées de haut en bas
  const donnees = useMemo(() => {
    const F = formes.map((f) => {
      const u = 1 / Math.max(f.w, f.h);
      const v = [...f.vox].sort((a, b) => a.y - b.y || a.x - b.x);
      return { u, c: rvb(f.c), v: v.map((p) => ({ x: (p.x - (f.w - 1) / 2) * u, y: (p.y - (f.h - 1) / 2) * u, z: p.o ? -0.45 * u : 0, c: rvb(p.c) })) };
    });
    const N = Math.max(...F.map((f) => f.v.length));
    const S = F.length;
    const X = new Float32Array(N * S), Y = new Float32Array(N * S), Z = new Float32Array(N * S), T = new Float32Array(N * S), C = new Float32Array(N * S * 3);
    F.forEach((f, s) => {
      const k = f.v.length;
      for (let i = 0; i < N; i++) {
        const p = f.v[Math.floor((i * k) / N)]!;
        const j = s * N + i;
        X[j] = p.x; Y[j] = p.y; Z[j] = p.z; T[j] = f.u;
        C[j * 3] = p.c[0]; C[j * 3 + 1] = p.c[1]; C[j * 3 + 2] = p.c[2];
      }
    });
    // pour chaque particule : une direction où s'envoler, et un retard (la vague descend de haut en bas)
    let a = 7;
    const h = () => ((a = (a * 16807) % 2147483647) / 2147483647);
    const D = new Float32Array(N * 3), R = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const th = h() * Math.PI * 2, ph = Math.acos(2 * h() - 1), m = 0.45 + h() * 0.75;
      D[i * 3] = Math.sin(ph) * Math.cos(th) * m; D[i * 3 + 1] = Math.sin(ph) * Math.sin(th) * m; D[i * 3 + 2] = Math.cos(ph) * m;
      R[i] = borne(i / N + (h() - 0.5) * 0.25);
    }
    // la poussière autour : des points qui tournent plus lentement (la profondeur)
    const P = new Float32Array(110 * 4);
    for (let i = 0; i < 110; i++) {
      P[i * 4] = (h() - 0.5) * 3.4; P[i * 4 + 1] = (h() - 0.5) * 3.4; P[i * 4 + 2] = (h() - 0.5) * 2.4; P[i * 4 + 3] = h();
    }
    return { F, N, S, X, Y, Z, T, C, D, R, P };
  }, [formes]);

  useEffect(() => {
    const cv = toile.current;
    const sec = section.current;
    if (!cv || !sec) return;
    const ctx = cv.getContext("2d", { alpha: true });
    if (!ctx) return;
    const { F, N, S, X, Y, Z, T, C, D, R, P } = donnees;
    const reduit = calme();
    let W = 0, H = 0, dpr = 1;
    const taille = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    };
    taille();
    const ro = new ResizeObserver(() => {
      taille();
      reveil();
    });
    ro.observe(cv);

    // la souris penche un peu la scène (au doigt, rien : le doigt sert à défiler)
    const souris = { x: 0, y: 0, vx: 0, vy: 0 };
    const bouge = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      souris.x = (e.clientX / window.innerWidth - 0.5) * 2;
      souris.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", bouge, { passive: true });

    const ordre = new Uint16Array(N);
    const prof = new Float32Array(N);
    const PX = new Float32Array(N * 3), PC = new Float32Array(N * 3), PT = new Float32Array(N);
    for (let i = 0; i < N; i++) ordre[i] = i;
    const coins = new Float32Array(16);
    const ax = new Float32Array(9);
    let p = -1;
    const debut = performance.now();
    let dernierChap = -2;
    let visible = true;
    let raf = 0;

    const image = (now: number) => {
      raf = 0;
      const t = reduit ? 0 : (now - debut) / 1000;
      // l'arrivée : les cubes se rassemblent depuis le vide pendant 1,8 s
      const arrivee = reduit ? 1 : borne(t / 1.8);
      const r = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      const cible = borne(-r.top / Math.max(1, r.height - vh));
      p = p < 0 || reduit ? cible : p + (cible - p) * 0.12;
      if (Math.abs(cible - p) < 0.0002) p = cible;
      const brut = p * S;
      const s0 = Math.min(S - 1, Math.floor(brut));
      const s1 = Math.min(S - 1, s0 + 1);
      const sortie = borne((brut - (S - 1) - 0.4) / 0.6);
      const tt = s0 < S - 1 ? brut - s0 : 0;
      const e = reduit ? (tt < 0.5 ? 0 : 1) : lisse(0.22, 0.82, tt);
      const chap = e < 0.5 ? s0 : s1;
      if (chap !== dernierChap) {
        dernierChap = chap;
        chapRef.current(chap, sortie);
      }
      cv.style.opacity = String(1 - sortie * 0.92);

      souris.vx += (souris.x - souris.vx) * 0.06;
      souris.vy += (souris.y - souris.vy) * 0.06;
      const yaw = Math.sin(t * 0.42) * 0.5 + souris.vx * 0.35 + doux(e) * Math.PI * 2 + sortie * 1.4;
      const pitch = -0.32 + Math.sin(t * 0.31) * 0.09 + souris.vy * 0.2;
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      // rotation : d'abord autour de l'axe vertical, puis on penche (la caméra regarde un peu d'en haut)
      const rot = (x: number, y: number, z: number, o: Float32Array, k: number) => {
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
        o[k] = x1; o[k + 1] = y * cp - z1 * sp; o[k + 2] = y * sp + z1 * cp;
      };

      const L = Math.min(W * 0.74, H * 0.4);
      const Dc = 3.4;
      const cx = W / 2, cyE = H * 0.38;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      // le halo, à la couleur du chapitre
      const ca = F[s0]!.c, cb = F[s1]!.c;
      const hr = ca[0] + (cb[0] - ca[0]) * e, hg = ca[1] + (cb[1] - ca[1]) * e, hb = ca[2] + (cb[2] - ca[2]) * e;
      const g = ctx.createRadialGradient(cx, cyE, 0, cx, cyE, L * 0.95);
      g.addColorStop(0, `rgba(${hr | 0},${hg | 0},${hb | 0},${0.24 * arrivee * (1 - sortie)})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // la poussière
      for (let i = 0; i < 110; i++) {
        const k = i * 4;
        const yy = ((P[k + 1]! + t * 0.03 * (0.4 + P[k + 3]!) + 1.7) % 3.4) - 1.7;
        const x1 = P[k]! * Math.cos(yaw * 0.35) + P[k + 2]! * Math.sin(yaw * 0.35);
        const z1 = -P[k]! * Math.sin(yaw * 0.35) + P[k + 2]! * Math.cos(yaw * 0.35);
        const f = Dc / (z1 + Dc);
        if (f <= 0) continue;
        const a = (0.15 + P[k + 3]! * 0.5) * arrivee * (1 - sortie * 0.6) * Math.min(1, f * 0.8);
        ctx.fillStyle = `rgba(244,245,249,${a.toFixed(3)})`;
        const s = P[k + 3]! > 0.85 ? 2 : 1.2;
        ctx.fillRect(cx + x1 * L * f, cyE + yy * L * f, s, s);
      }

      // les particules : position, couleur et taille du moment
      const ea = s0 * N, eb = s1 * N;
      for (let i = 0; i < N; i++) {
        const ei = reduit ? e : doux(borne((e - R[i]! * 0.38) / 0.62));
        const sa = Math.sin(Math.PI * ei) * 0.62;
        const vole = sa + (1 - doux(borne(arrivee * 1.25 - R[i]! * 0.25))) * 2.2 + sortie * sortie * 2.6;
        const ja = ea + i, jb = eb + i;
        const x = X[ja]! + (X[jb]! - X[ja]!) * ei + D[i * 3]! * vole;
        const y = Y[ja]! + (Y[jb]! - Y[ja]!) * ei + D[i * 3 + 1]! * vole - sortie * 0.5;
        const z = Z[ja]! + (Z[jb]! - Z[ja]!) * ei + D[i * 3 + 2]! * vole;
        rot(x, y, z, PX, i * 3);
        prof[i] = PX[i * 3 + 2]!;
        PT[i] = T[ja]! + (T[jb]! - T[ja]!) * ei;
        for (let c = 0; c < 3; c++) PC[i * 3 + c] = C[ja * 3 + c]! + (C[jb * 3 + c]! - C[ja * 3 + c]!) * ei;
      }
      ordre.sort((a, b) => prof[b]! - prof[a]!);

      // les trois axes du cube tournés, et l'éclairage de chaque face (le même pour tous les cubes)
      rot(1, 0, 0, ax, 0); rot(0, 1, 0, ax, 3); rot(0, 0, 1, ax, 6);
      // la lumière vient d'en haut à gauche, un peu de devant (y vers le bas, z vers le fond)
      const ombre = (sx: number, k: number) => 0.32 + 0.74 * Math.max(0, sx * (ax[k]! * -0.43 + ax[k + 1]! * -0.74 + ax[k + 2]! * -0.52));
      const sh = [ombre(1, 0), ombre(-1, 0), ombre(1, 3), ombre(-1, 3), ombre(1, 6), ombre(-1, 6)];
      const fondu = arrivee;

      for (let n = 0; n < N; n++) {
        const i = ordre[n]!;
        const px = PX[i * 3]!, py = PX[i * 3 + 1]!, pz = PX[i * 3 + 2]!;
        const h = PT[i]! * 0.47;
        // les 8 coins, projetés
        for (let q = 0; q < 8; q++) {
          const sx = q & 4 ? 1 : -1, syy = q & 2 ? 1 : -1, sz = q & 1 ? 1 : -1;
          const X3 = px + (ax[0]! * sx + ax[3]! * syy + ax[6]! * sz) * h;
          const Y3 = py + (ax[1]! * sx + ax[4]! * syy + ax[7]! * sz) * h;
          const Z3 = pz + (ax[2]! * sx + ax[5]! * syy + ax[8]! * sz) * h;
          const f = Dc / (Z3 + Dc);
          coins[q * 2] = cx + X3 * L * f;
          coins[q * 2 + 1] = cyE + Y3 * L * f;
        }
        const vx = px, vy = py, vz = pz + Dc;
        const r0 = PC[i * 3]!, g0 = PC[i * 3 + 1]!, b0 = PC[i * 3 + 2]!;
        // chaque axe : la face de devant (celle qui regarde la caméra)
        for (let a = 0; a < 3; a++) {
          const k = a * 3;
          const d = ax[k]! * vx + ax[k + 1]! * vy + ax[k + 2]! * vz;
          const s = d < 0 ? 1 : -1; // la face +axe est visible si sa normale va vers la caméra
          const [q0, q1, q2, q3] = FACES[a * 2 + (s > 0 ? 0 : 1)]!;
          const l = sh[a * 2 + (s > 0 ? 0 : 1)]!;
          ctx.fillStyle = `rgba(${Math.min(255, r0 * l) | 0},${Math.min(255, g0 * l) | 0},${Math.min(255, b0 * l) | 0},${fondu.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(coins[q0 * 2]!, coins[q0 * 2 + 1]!);
          ctx.lineTo(coins[q1 * 2]!, coins[q1 * 2 + 1]!);
          ctx.lineTo(coins[q2 * 2]!, coins[q2 * 2 + 1]!);
          ctx.lineTo(coins[q3 * 2]!, coins[q3 * 2 + 1]!);
          ctx.closePath();
          ctx.fill();
        }
      }
      if (visible && !pauseRef.current && !document.hidden && (!reduit || Math.abs(cible - p) > 0)) raf = requestAnimationFrame(image);
    };
    const reveil = () => {
      if (!raf && visible) raf = requestAnimationFrame(image);
    };
    const io = new IntersectionObserver(([en]) => {
      visible = !!en?.isIntersecting;
      reveil();
    });
    io.observe(sec);
    const vis = () => reveil();
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("scroll", reveil, { passive: true, capture: true });
    reveil();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
      window.removeEventListener("scroll", reveil, { capture: true });
      window.removeEventListener("pointermove", bouge);
    };
  }, [donnees, section]);

  // la pause levée (un panneau se ferme) : l'image repart
  useEffect(() => {
    if (!pause) window.dispatchEvent(new Event("scroll"));
  }, [pause]);

  return <canvas ref={toile} className="vt-toile" aria-hidden="true" />;
}

/* ---------------- 1. le héros ---------------- */

function Heros({ chapitres, formes, pause, ouvrir, descendre }: { chapitres: (Article | null)[]; formes: Forme[]; pause: boolean; ouvrir: (id: string) => void; descendre: () => void }) {
  const t = useTraduire();
  const sec = useRef<HTMLElement>(null);
  const [actif, setActif] = useState(0);
  const [parti, setParti] = useState(false);
  const chapitre = useCallback((i: number, sortie: number) => {
    setActif(i);
    setParti(sortie > 0.5);
  }, []);
  const n = chapitres.length;
  return (
    <section ref={sec} className="vt-heros" data-sc="pin" style={{ "--n": n } as CSSProperties}>
      <div className="vt-colle">
        <Voxels formes={formes} section={sec} pause={pause} chapitre={chapitre} />
        <div className="vt-chaps">
          {chapitres.map((a, i) => {
            const on = i === actif && !parti;
            if (!a)
              return (
                <div key="pulpy" className={`vt-chap vt-chap-0${on ? " on" : ""}`} aria-hidden={!on}>
                  <p className="vt-sur">
                    <Mots texte="Pulpys Shop" />
                  </p>
                  <h1 className="vt-titre">
                    <Mots texte={t("Des cadeaux qu’on ne trouve nulle part ailleurs.")} debut={120} />
                  </h1>
                  <p className="vt-sous">
                    <Mots texte={t("Faits pour vous, un par un.")} debut={420} pas={24} />
                  </p>
                  <div className="vt-actions">
                    <button type="button" className="vt-bt vt-bt-plein" tabIndex={on ? 0 : -1} onClick={descendre}>
                      {t("Découvrir")}
                    </button>
                  </div>
                </div>
              );
            const phrase = t(a.detail).split(/(?<=[.!?:])\s/)[0]!.replace(/\s*[:;,]$/, "").replace(/([^.!?])$/, "$1.");
            return (
              <div key={a.id} className={`vt-chap${on ? " on" : ""}`} aria-hidden={!on} style={{ "--c": a.c } as CSSProperties}>
                <p className="vt-sur">
                  <Mots texte={`${String(i).padStart(2, "0")} — ${t(a.nom)}`} />
                </p>
                <h2 className="vt-titre">
                  <Mots texte={phrase} debut={120} />
                </h2>
                <div className="vt-actions">
                  <span className="vt-prix">
                    <Mots texte={t(a.prix)} debut={380} />
                  </span>
                  <button type="button" className="vt-bt" tabIndex={on ? 0 : -1} onClick={() => ouvrir(a.id)}>
                    {t("voir")}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <ol className="vt-compte" aria-hidden="true">
          {chapitres.map((_, i) => (
            <li key={i} className={i === actif && !parti ? "on" : i < actif || parti ? "passe" : ""} />
          ))}
        </ol>
        <p className={`vt-defiler${actif > 0 || parti ? " parti" : ""}`} aria-hidden="true">
          <span>{t("Faites défiler")}</span>
          <i />
        </p>
      </div>
    </section>
  );
}

/* ---------------- 2. le terminal ---------------- */

type Sortie = { k: number; cl: string; n: ReactNode };
const COMMANDES = ["aide", "liste", "liste --moins-de 10", "voir ", "ajoute ", "panier", "commande", "suivi", "avis", "efface"];

function Terminal({ articles, panier, prixLigne, choixLigne, ouvrir, ajouter, voirPanier, voirSuivi, voirAvis }: Pick<Props, "articles" | "panier" | "prixLigne" | "choixLigne" | "ouvrir" | "ajouter" | "voirPanier" | "voirSuivi" | "voirAvis">) {
  const t = useTraduire();
  const [lignes, setLignes] = useState<Sortie[]>([]);
  const [saisie, setSaisie] = useState("");
  const [tape, setTape] = useState<string | null>(null);
  const histo = useRef<string[]>([]);
  const hi = useRef(-1);
  const compteur = useRef(0);
  const corps = useRef<HTMLDivElement>(null);
  const champ = useRef<HTMLInputElement>(null);
  const boite = useRef<HTMLDivElement>(null);
  const panierRef = useRef(panier);
  useEffect(() => {
    panierRef.current = panier;
  }, [panier]);

  const ecrire = useCallback((items: { cl: string; n: ReactNode }[]) => {
    setLignes((l) => [...l, ...items.map((x) => ({ k: compteur.current++, cl: x.cl, n: x.n }))].slice(-120));
  }, []);

  const trouver = useCallback(
    (q: string) => {
      const n = Number(q);
      if (Number.isInteger(n) && n >= 1 && n <= articles.length) return articles[n - 1];
      const s = nomCourt(q);
      return articles.find((a) => a.id.startsWith(s) || nomCourt(t(a.nom)).startsWith(s) || nomCourt(a.nom).startsWith(s));
    },
    [articles, t],
  );

  const ligneArticle = (a: Article) => {
    const i = articles.indexOf(a);
    return (
      <>
        <span className="vt-tm-num">{String(i + 1).padStart(2, "0")}</span>
        <span className="vt-tm-nom" style={{ color: a.c }}>
          {nomTerm(t(a.nom))}
        </span>
        <span className="vt-tm-px">{t(a.prix)}</span>
      </>
    );
  };

  const executer = useCallback(
    (brut: string) => {
      const s = brut.trim();
      if (!s) return;
      histo.current = [s, ...histo.current.filter((h) => h !== s)].slice(0, 30);
      hi.current = -1;
      const [cmd = "", ...args] = s.split(/\s+/);
      const opt = (nom: string) => {
        const k = args.indexOf(nom);
        return k >= 0 ? args[k + 1] : undefined;
      };
      const libres = args.filter((x, k) => !x.startsWith("--") && !(k > 0 && args[k - 1]!.startsWith("--")));
      const sortie: { cl: string; n: ReactNode }[] = [{ cl: "cmd", n: s }];
      switch (sansAccent(cmd)) {
        case "aide":
        case "help":
          sortie.push(
            ...[
              ["liste [--moins-de 10]", t("les articles et leurs prix")],
              ["voir <n°>", t("ouvrir la fiche d’un article")],
              ["ajoute <n°> [--duree 20]", t("ajouter au panier")],
              ["panier", t("voir le panier")],
              ["commande", t("passer la commande")],
              ["suivi", t("suivre une commande")],
              ["avis", t("lire les avis")],
              ["efface", t("vider l’écran")],
            ].map(([c, d]) => ({ cl: "aide", n: (<><b>{c}</b><span>{d}</span></>) as ReactNode })),
          );
          break;
        case "liste":
        case "ls": {
          const max = Number(opt("--moins-de"));
          const l = articles.filter((a) => !max || ((prixDe(a) ?? Infinity) <= max && !/devis/i.test(a.prix)));
          sortie.push(...l.map((a) => ({ cl: "art", n: ligneArticle(a) })));
          break;
        }
        case "voir":
        case "ouvre": {
          const a = libres[0] ? trouver(libres[0]) : undefined;
          if (!a) sortie.push({ cl: "err", n: `${t("Article introuvable :")} ${libres[0] ?? "?"}` });
          else {
            sortie.push({ cl: "ok", n: `→ ${nomTerm(t(a.nom))}` });
            window.setTimeout(() => ouvrir(a.id), 260);
          }
          break;
        }
        case "ajoute":
        case "ajouter":
        case "add": {
          const a = libres[0] ? trouver(libres[0]) : undefined;
          if (!a) {
            sortie.push({ cl: "err", n: `${t("Article introuvable :")} ${libres[0] ?? "?"}` });
            break;
          }
          const l = ligneDe(a, { min: Number(opt("--duree")) || undefined, f: opt("--formule"), n: Number(opt("--n")) || undefined });
          ajouter(l);
          const px = prixLigne(l);
          sortie.push({ cl: "ok", n: `✓ ${nomTerm(t(a.nom))}${choixLigne(l)} — ${t("ajouté au panier")}${px !== null ? ` (${euros(px)})` : ` (${t(a.prix)})`}` });
          break;
        }
        case "panier":
        case "cart": {
          const p = panierRef.current;
          if (!p.length) {
            sortie.push({ cl: "txt", n: t("Le panier est vide.") });
            break;
          }
          let total = 0;
          let devis = false;
          sortie.push({
            cl: "boite",
            n: (
              <>
                {p.map((l, k) => {
                  const a = articles.find((x) => x.id === l.id)!;
                  const px = prixLigne(l);
                  if (px === null) devis = true;
                  else total += px;
                  return (
                    <span key={k} className="vt-tm-ligne">
                      <span>
                        {nomTerm(t(a.nom))}
                        {choixLigne(l)}
                      </span>
                      <span>{px === null ? t(a.prix) : euros(px)}</span>
                    </span>
                  );
                })}
                <span className="vt-tm-total">
                  <span>TOTAL</span>
                  <span>
                    {euros(total)}
                    {devis ? ` + ${t("Sur devis")}` : ""}
                  </span>
                </span>
              </>
            ),
          });
          break;
        }
        case "commande":
        case "payer":
          sortie.push({ cl: "ok", n: "→ ticket" });
          window.setTimeout(voirPanier, 260);
          break;
        case "suivi":
          sortie.push({ cl: "ok", n: "→ suivi" });
          window.setTimeout(voirSuivi, 260);
          break;
        case "avis":
          sortie.push({ cl: "ok", n: "→ avis" });
          window.setTimeout(voirAvis, 260);
          break;
        case "efface":
        case "clear":
          setLignes([]);
          return;
        default:
          sortie.push({ cl: "err", n: `${t("Commande inconnue :")} ${cmd} — ${t("tapez « aide »")}` });
      }
      ecrire(sortie);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [articles, ajouter, prixLigne, choixLigne, ouvrir, voirPanier, voirSuivi, voirAvis, t, trouver, ecrire],
  );

  // taper une commande lettre à lettre, puis la lancer (l'ouverture, et les boutons du bas)
  const taper = useCallback(
    (cmd: string) => {
      if (calme()) return executer(cmd);
      let k = 0;
      setTape("");
      const id = window.setInterval(() => {
        k++;
        setTape(cmd.slice(0, k));
        if (k >= cmd.length) {
          window.clearInterval(id);
          window.setTimeout(() => {
            setTape(null);
            executer(cmd);
          }, 160);
        }
      }, 42);
    },
    [executer],
  );

  // l'ouverture : quand le terminal arrive à l'écran, il se présente et liste les petits prix
  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    let fait = false;
    const q = quandArrive(
      () => (fait ? [] : [el]),
      () => {
        fait = true;
        ecrire([{ cl: "txt", n: `Pulpys Shop v34 — ${t("tapez « aide » pour la liste des commandes")}` }]);
        window.setTimeout(() => taper("liste --moins-de 10"), 900);
      },
    );
    return q.fin;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const c = corps.current;
    if (c) c.scrollTo({ top: c.scrollHeight, behavior: calme() ? "auto" : "smooth" });
  }, [lignes, tape]);

  // la suggestion grisée (Tab ou → pour la prendre)
  const fantome = useMemo(() => {
    const s = saisie;
    if (!s) return "";
    const m = /^(voir|ajoute)\s+(\S+)$/i.exec(s);
    if (m) {
      const a = articles.find((x) => nomCourt(t(x.nom)).startsWith(nomCourt(m[2]!)));
      const nom = a ? nomTerm(t(a.nom)) : "";
      return nom.toLowerCase().startsWith(m[2]!.toLowerCase()) ? nom.slice(m[2]!.length) : "";
    }
    const c = COMMANDES.find((x) => x.startsWith(s.toLowerCase()) && x !== s.toLowerCase());
    return c ? c.slice(s.length) : "";
  }, [saisie, articles, t]);

  const clavier = (e: KE<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      executer(saisie);
      setSaisie("");
    } else if ((e.key === "Tab" || e.key === "ArrowRight") && fantome && e.currentTarget.selectionStart === saisie.length) {
      e.preventDefault();
      setSaisie(saisie + fantome);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      hi.current = Math.min(histo.current.length - 1, hi.current + 1);
      setSaisie(histo.current[hi.current] ?? "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      hi.current = Math.max(-1, hi.current - 1);
      setSaisie(hi.current < 0 ? "" : (histo.current[hi.current] ?? ""));
    }
  };

  return (
    <section className="vt-terminal" aria-label={t("Terminal")}>
      <header className="vt-tete" data-vu="">
        <p className="vt-sur">
          <Mots texte={t("Pour ceux qui préfèrent le clavier")} />
        </p>
        <h2 className="vt-h2">
          <Mots texte={t("La boutique, en lignes de commande.")} debut={100} />
        </h2>
      </header>
      <div ref={boite} className="vt-tm" data-vu="" onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        champ.current?.focus({ preventScroll: true });
      }}>
        <div className="vt-tm-barre">
          <span className="vt-tm-feux" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <span>pulpys — boutique — 80×24</span>
        </div>
        <div ref={corps} className="vt-tm-corps" data-lenis-prevent="" role="log" aria-live="polite">
          {lignes.map((l, i) => (
            <div key={l.k} className={`vt-tm-l vt-tm-${l.cl}`} style={{ "--d": `${Math.max(0, i - (lignes.length - 12)) * 32}ms` } as CSSProperties}>
              {l.cl === "cmd" ? (
                <>
                  <span className="vt-tm-invite">~/pulpys ❯</span> {l.n}
                </>
              ) : (
                l.n
              )}
            </div>
          ))}
          <label className="vt-tm-saisie">
            <span className="vt-tm-invite">~/pulpys ❯</span>
            <span className="vt-tm-champ">
              <input
                ref={champ}
                value={tape ?? saisie}
                readOnly={tape !== null}
                onChange={(e) => {
                  setSaisie(e.target.value);
                  hi.current = -1;
                }}
                onKeyDown={clavier}
                aria-label={t("Commande")}
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="off"
                spellCheck={false}
                enterKeyHint="send"
              />
              <span className="vt-tm-reflet" aria-hidden="true">
                <span>{tape ?? saisie}</span>
                {tape === null && fantome ? (
                  <button type="button" tabIndex={-1} className="vt-tm-fantome" onClick={() => setSaisie(saisie + fantome)}>
                    {fantome}
                  </button>
                ) : null}
                <i className="vt-tm-curseur" />
              </span>
            </span>
          </label>
          <p className="vt-tm-astuce">⇥ {t("Tab pour compléter")}</p>
        </div>
        <div className="vt-tm-puces">
          {["liste", "ajoute", "panier", "commande", "suivi", "aide"].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                if (tape !== null) return;
                if (c === "ajoute") {
                  setSaisie("ajoute ");
                  champ.current?.focus({ preventScroll: true });
                } else taper(c);
              }}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- 3. les incontournables (le carrousel qui glisse de côté) ---------------- */

function Carrousel({ choix, icone, ouvrir, ajouter, versCollection }: { choix: Article[]; icone: (a: Article) => ReactNode; ouvrir: (id: string) => void; ajouter: (l: Ligne) => void; versCollection: () => void }) {
  const t = useTraduire();
  const [fait, setFait] = useState<string | null>(null);
  useEffect(() => {
    if (!fait) return;
    const id = window.setTimeout(() => setFait(null), 1600);
    return () => window.clearTimeout(id);
  }, [fait]);
  return (
    <section className="vt-carrousel" data-sc="pin" style={{ "--k": choix.length } as CSSProperties} id="vt-incontournables">
      <div className="vt-colle">
        <header className="vt-tete vt-tete-l" data-vu="">
          <h2 className="vt-h2">
            <Mots texte={t("Les incontournables")} />
          </h2>
          <button type="button" className="vt-lien" onClick={versCollection}>
            {t("Tout voir")}
          </button>
        </header>
        <div className="vt-piste" data-piste="">
          {choix.map((a, i) => (
            <article key={a.id} className="vt-carte" style={{ "--i": i, "--c": a.c } as CSSProperties}>
              <button type="button" className="vt-carte-img" onClick={() => ouvrir(a.id)} aria-label={t(a.nom)}>
                <span className="vt-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="vt-carte-ic">{icone(a)}</span>
              </button>
              <p className="vt-marque">PULPYS</p>
              <h3>{t(a.nom)}</h3>
              <p className="vt-carte-px">{t(a.prix)}</p>
              <button type="button" className={`vt-bt vt-bt-large${fait === a.id ? " fait" : ""}`} onClick={() => {
                ajouter(ligneDe(a));
                setFait(a.id);
              }}>
                <span>{t("Ajouter")}</span>
                <span aria-hidden="true">✓ {t("Ajouté")}</span>
              </button>
            </article>
          ))}
        </div>
        <div className="vt-jauge" aria-hidden="true">
          <i />
        </div>
      </div>
    </section>
  );
}

/* ---------------- 4. la collection (la grille, avec les favoris) ---------------- */

const CLE_FAV = "pulpys-favoris";
type Filtre = "tout" | "favoris" | "petits" | "devis";

function Collection({ articles, icone, ouvrir, vu }: { articles: Article[]; icone: (a: Article) => ReactNode; ouvrir: (id: string) => void; vu: string | null }) {
  const t = useTraduire();
  const [fav, setFav] = useState<string[]>([]);
  const [filtre, setFiltre] = useState<Filtre>("tout");
  useEffect(() => {
    // lus après le premier rendu (la page est d'abord rendue sur le serveur, sans favoris)
    const id = requestAnimationFrame(() => {
      try {
        const f = JSON.parse(localStorage.getItem(CLE_FAV) ?? "[]");
        if (Array.isArray(f)) setFav(f.filter((x) => typeof x === "string"));
      } catch {}
    });
    return () => cancelAnimationFrame(id);
  }, []);
  const basculer = (id: string) =>
    setFav((f) => {
      const n = f.includes(id) ? f.filter((x) => x !== id) : [...f, id];
      try {
        localStorage.setItem(CLE_FAV, JSON.stringify(n));
      } catch {}
      return n;
    });
  const liste = articles.filter((a) =>
    filtre === "favoris" ? fav.includes(a.id) : filtre === "petits" ? (prixDe(a) ?? Infinity) <= 10 && !/devis/i.test(a.prix) : filtre === "devis" ? /devis/i.test(a.prix) : true,
  );
  const vuA = vu ? articles.find((a) => a.id === vu) : undefined;
  const titre = vuA && filtre === "tout" ? `${t("Parce que vous avez regardé")} « ${t(vuA.nom)} »` : t("Toute la collection");
  const tri = vuA && filtre === "tout" ? [...liste.filter((a) => a.id !== vu), vuA] : liste;
  return (
    <section className="vt-collection" id="vt-collection">
      <header className="vt-tete" data-vu="" key={titre}>
        <h2 className="vt-h2">
          <Mots texte={titre} />
        </h2>
      </header>
      <div className="vt-filtres" role="tablist" data-vu="">
        {(
          [
            ["tout", t("Tout")],
            ["favoris", `${t("Favoris")}${fav.length ? ` · ${fav.length}` : ""}`],
            ["petits", t("Moins de 10 €")],
            ["devis", t("Sur devis")],
          ] as [Filtre, string][]
        ).map(([id, nom]) => (
          <button key={id} type="button" role="tab" aria-selected={filtre === id} className={filtre === id ? "on" : ""} onClick={() => setFiltre(id)}>
            {nom}
          </button>
        ))}
      </div>
      <div className="vt-grille" key={filtre}>
        {tri.length === 0 ? <p className="vt-vide">{t("Touchez ♡ sur un article pour le garder ici.")}</p> : null}
        {tri.map((a, i) => (
          <article key={a.id} className="vt-case" data-vu="" style={{ "--i": i % 2, "--c": a.c } as CSSProperties}>
            <button type="button" className="vt-case-img" onClick={() => ouvrir(a.id)} aria-label={t(a.nom)}>
              {icone(a)}
            </button>
            <button type="button" className={`vt-coeur${fav.includes(a.id) ? " on" : ""}`} aria-pressed={fav.includes(a.id)} aria-label={t("Favoris")} onClick={() => basculer(a.id)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path className="vt-coeur-trait" d="M12 20.3 4.6 13a4.7 4.7 0 0 1 6.7-6.7l.7.7.7-.7a4.7 4.7 0 0 1 6.7 6.7Z" />
                <path className="vt-coeur-plein" d="M12 20.3 4.6 13a4.7 4.7 0 0 1 6.7-6.7l.7.7.7-.7a4.7 4.7 0 0 1 6.7 6.7Z" />
              </svg>
            </button>
            <button type="button" className="vt-case-txt" onClick={() => ouvrir(a.id)}>
              <span>{t(a.nom)}</span>
              <b>{t(a.prix)}</b>
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ---------------- 5. les ambiances de site ---------------- */

type Ambiance = { id: string; nom: string; cat: string; fond: string; encre: string; accent: string; police: "serif" | "sans" | "mono" };
const AMBIANCES: Ambiance[] = [
  { id: "aube", nom: "Aube", cat: "Portfolio", fond: "#f3efe7", encre: "#2a2622", accent: "#b9a88f", police: "serif" },
  { id: "pierre", nom: "Pierre", cat: "Restaurant", fond: "#151311", encre: "#d8b26a", accent: "#3a3126", police: "sans" },
  { id: "echo", nom: "Écho", cat: "Musique", fond: "#170f2b", encre: "#b48cff", accent: "#33215a", police: "sans" },
  { id: "nord", nom: "Nord", cat: "Boutique", fond: "#e8eef5", encre: "#35506d", accent: "#c3d1df", police: "sans" },
  { id: "neon", nom: "Néon", cat: "Portfolio", fond: "#050a07", encre: "#4be3a1", accent: "#123524", police: "mono" },
  { id: "corail", nom: "Corail", cat: "Boutique", fond: "#1d0e0c", encre: "#ff8a6b", accent: "#4a221b", police: "serif" },
];

function Ambiances({ ouvrir }: { ouvrir: (id: string) => void }) {
  const t = useTraduire();
  const [cat, setCat] = useState("Tous");
  const [choix, setChoix] = useState("echo");
  const liste = AMBIANCES.filter((a) => cat === "Tous" || a.cat === cat);
  const actuelle = AMBIANCES.find((a) => a.id === choix)!;
  return (
    <section className="vt-ambiances" id="vt-sites">
      <header className="vt-tete" data-vu="">
        <p className="vt-sur">
          <Mots texte={t("Création de site internet")} />
        </p>
        <h2 className="vt-h2">
          <Mots texte={t("Choisissez une ambiance.")} debut={80} />
          <span className="vt-gris">
            <Mots texte={t("On s’occupe du reste.")} debut={260} />
          </span>
        </h2>
        <p className="vt-texte">{t("Un point de départ : votre site est ensuite fait sur mesure, avec vous.")}</p>
      </header>
      <div className="vt-filtres" data-vu="">
        {["Tous", "Portfolio", "Boutique", "Restaurant", "Musique"].map((c) => (
          <button key={c} type="button" className={cat === c ? "on" : ""} aria-pressed={cat === c} onClick={() => setCat(c)}>
            {t(c)}
          </button>
        ))}
      </div>
      <div className="vt-modeles" key={cat}>
        {liste.map((a, i) => (
          <button
            key={a.id}
            type="button"
            className={`vt-modele vt-f-${a.police}${choix === a.id ? " on" : ""}`}
            data-vu=""
            aria-pressed={choix === a.id}
            style={{ "--i": i % 2, "--fond": a.fond, "--encre": a.encre, "--accent": a.accent } as CSSProperties}
            onClick={() => setChoix(a.id)}
          >
            <span className="vt-mini">
              <span className="vt-mini-nav">
                <i />
                <i />
                <i />
              </span>
              <span className="vt-mini-nom">{a.nom}</span>
              <span className="vt-mini-bloc" />
              <span className="vt-mini-l" />
              <span className="vt-mini-l vt-mini-l2" />
              <span className="vt-mini-rang">
                <i />
                <i />
                <i />
              </span>
            </span>
            <span className="vt-modele-txt">
              <b>{a.nom}</b>
              <span>{t(a.cat)}</span>
            </span>
          </button>
        ))}
      </div>
      <button type="button" className="vt-bt vt-bt-plein vt-bt-large vt-commencer" data-vu="" onClick={() => ouvrir("site")}>
        <span key={choix} className="vt-commencer-t">
          {t("Commencer avec")} « {actuelle.nom} » · {t("Sur devis")}
        </span>
      </button>
    </section>
  );
}

/* ---------------- la vitrine ---------------- */

export function Vitrine(props: Props) {
  const t = useTraduire();
  const { articles, chapitres, formes, icone, disque, conditions, ouvrir, ajouter, pause } = props;
  const racine = useRef<HTMLDivElement>(null);
  useDefilement(racine);
  useApparition(racine);
  const versCollection = useCallback(() => {
    document.getElementById("vt-collection")?.scrollIntoView({ behavior: calme() ? "auto" : "smooth", block: "start" });
  }, []);
  const versSuite = useCallback(() => {
    document.getElementById("vt-suite")?.scrollIntoView({ behavior: calme() ? "auto" : "smooth", block: "start" });
  }, []);
  const choix = useMemo(() => ["video", "audio", "lettre", "conlang", "coaching", "discussion"].map((id) => articles.find((a) => a.id === id)!).filter(Boolean), [articles]);
  const [lois, setLois] = useState(false);
  return (
    <div ref={racine} className="vt">
      <Heros chapitres={chapitres} formes={formes} pause={pause} ouvrir={ouvrir} descendre={versSuite} />
      <div id="vt-suite" />
      <Terminal {...props} />
      <Carrousel choix={choix} icone={icone} ouvrir={ouvrir} ajouter={ajouter} versCollection={versCollection} />
      <Collection articles={articles} icone={icone} ouvrir={ouvrir} vu={props.vu} />
      <Ambiances ouvrir={ouvrir} />
      <section className="vt-disque" aria-label={t("Le disque des services")}>
        <header className="vt-tete" data-vu="">
          <p className="vt-sur">
            <Mots texte={t("Le disque des services")} />
          </p>
          <h2 className="vt-h2">
            <Mots texte={t("Ou faites tourner le disque.")} debut={80} />
          </h2>
        </header>
        {disque}
      </section>
      <footer className="vt-pied" data-sc="bas">
        <nav className="vt-pied-liens" data-vu="">
          <button type="button" onClick={props.voirAvis}>
            {t("Avis")}
          </button>
          <button type="button" onClick={props.voirSuivi}>
            {t("Suivi de commande")}
          </button>
          <button type="button" aria-expanded={lois} onClick={() => setLois((l) => !l)}>
            {t("Conditions")}
          </button>
        </nav>
        {lois ? <div className="vt-pied-lois">{conditions}</div> : null}
        <p className="vt-marque-geante" aria-label="Pulpys">
          {[..."PULPYS"].map((l, i) => (
            <span key={i} style={{ "--i": i } as CSSProperties} aria-hidden="true">
              {l}
            </span>
          ))}
        </p>
      </footer>
    </div>
  );
}
