"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

/**
 * Le ciel du Pulpys Shop : à la place du disque, des nuages qui passent au-dessus de la planète, chacun en
 * forme de l'icône d'un article (son contour devient la masse du nuage, ses traits intérieurs des ombres, ses
 * pixels de couleur une lueur au cœur).
 *
 * — Ils dérivent avec le vent, les plus proches plus grands et plus rapides ; on peut aussi souffler dessus
 *   (glisser le ciel de côté) pour les faire défiler.
 * — Un toucher : le nuage ralentit jusqu'à s'arrêter, son nom apparaît dessous ; deux secondes plus tard, il
 *   reprend sa route.
 * — Un second toucher pendant qu'il est arrêté : les autres nuages s'effacent, lui seul monte vers le haut du
 *   ciel, et la présentation de l'article s'ouvre. À la fermeture, tout se joue à l'envers.
 *
 * Chaque nuage est peint une seule fois dans son <canvas> ; ensuite seules ses positions changent (GPU).
 */
export type NuageArticle = { id: string; nom: string; aide: string; grille: string[]; c2: string };

const LARGEUR = 124; // largeur d'un nuage au premier plan (px CSS)
const ARRET = 2000; // le temps que le nuage reste arrêté, nom affiché
const MONTEE = 900; // la montée (ou la descente) du nuage choisi
const ZOOM_CHOISI = 1.3;

type Nuage = {
  id: string;
  z: number; // profondeur : 0,7 (loin) … 1 (près)
  w: number;
  h: number;
  lane: number; // hauteur dans le ciel (0 … 1)
  p: number; // position le long du trajet
  k: number; // facteur de vitesse (1 = au vent, 0 = arrêté)
  cible: number;
  jusque: number; // fin de l'arrêt
  phase: number;
  x: number;
  y: number;
  s: number;
};

/** un hasard qui redonne toujours les mêmes nuages pour le même article */
const graine = (txt: string) => {
  let h = 2166136261;
  for (const c of txt) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
};

const hexa = (c: string, a: number) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(c);
  if (!m) return `rgba(157,188,255,${a})`;
  const n = parseInt(m[1]!, 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};

/** La silhouette d'une icône : ses pixels, et tout ce que son contour enferme. */
function silhouette(grille: string[]) {
  const rows = grille.length;
  const cols = Math.max(...grille.map((l) => l.length));
  const plein = (x: number, y: number) => {
    const c = grille[y]?.[x];
    return !!c && c !== "." && c !== "l" && c !== " ";
  };
  // le dehors : tout ce qu'on atteint depuis le haut et les côtés sans traverser de trait
  // (pas depuis le bas : une main, ouverte au poignet, reste pleine)
  const dehors = Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false));
  const file: [number, number][] = [];
  const semer = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= cols || y >= rows || dehors[y]![x] || plein(x, y)) return;
    dehors[y]![x] = true;
    file.push([x, y]);
  };
  for (let x = 0; x < cols; x++) semer(x, 0);
  for (let y = 0; y < rows; y++) {
    semer(0, y);
    semer(cols - 1, y);
  }
  while (file.length) {
    const [x, y] = file.pop()!;
    semer(x + 1, y);
    semer(x - 1, y);
    semer(x, y + 1);
    semer(x, y - 1);
  }
  const dedans = (x: number, y: number) => x >= 0 && y >= 0 && x < cols && y < rows && (plein(x, y) || !dehors[y]![x]);
  // le cadre utile (les lignes et colonnes vides autour ne comptent pas)
  let x0 = cols, x1 = -1, y0 = rows, y1 = -1;
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < cols; x++)
      if (dedans(x, y)) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  return { grille, dedans, plein, x0, x1, y0, y1, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

/** Peint un nuage dans son canvas (une fois) ; rend sa taille CSS. */
function peindreNuage(cv: HTMLCanvasElement, a: NuageArticle, largeur: number) {
  const sil = silhouette(a.grille);
  const C = largeur / (sil.w + 4);
  const marge = 2.2 * C;
  const w = sil.w * C + 2 * marge;
  const h = sil.h * C + 2 * marge;
  const dpr = Math.min(window.devicePixelRatio || 1, 2) * ZOOM_CHOISI;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  cv.style.width = `${w}px`;
  cv.style.height = `${h}px`;
  const ctx = cv.getContext("2d");
  if (!ctx) return { w, h };
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const hasard = graine(a.id);
  const centre = (x: number, y: number): [number, number] => [marge + (x - sil.x0 + 0.5) * C, marge + (y - sil.y0 + 0.5) * C];
  const rond = (x: number, y: number, r: number) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  const bords: { x: number; y: number; dx: number; dy: number; haut: boolean }[] = [];

  // 1. la masse : une bouffée par case, et des bouffées plus grosses, poussées vers l'extérieur, sur le bord
  ctx.fillStyle = "#e8ecf4";
  for (let y = sil.y0; y <= sil.y1; y++)
    for (let x = sil.x0; x <= sil.x1; x++) {
      if (!sil.dedans(x, y)) continue;
      const [cx, cy] = centre(x, y);
      rond(cx, cy, 0.8 * C);
      let dx = 0;
      let dy = 0;
      for (const [vx, vy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const)
        if (!sil.dedans(x + vx, y + vy)) {
          dx += vx;
          dy += vy;
        }
      if (dx || dy || !sil.dedans(x + 1, y + 1) || !sil.dedans(x - 1, y - 1)) bords.push({ x: cx, y: cy, dx, dy, haut: !sil.dedans(x, y - 1) });
    }
  // le bord, duveteux : chaque bouffée laisse un halo flou (son ombre portée, de la même couleur)
  ctx.shadowColor = "rgba(232,236,244,.9)";
  ctx.shadowBlur = 0.9 * C * dpr;
  // de grosses bouffées rondes tout autour (une case sur deux à peu près), qui débordent du contour
  const bouffees: { x: number; y: number; r: number }[] = [];
  for (const b of bords) {
    if (hasard() < 0.45) continue;
    const r = C * (0.95 + 0.85 * hasard());
    const n = Math.hypot(b.dx, b.dy) || 1;
    const bx = b.x + (b.dx / n) * 0.4 * C + (hasard() - 0.5) * 0.4 * C;
    const by = b.y + (b.dy / n) * 0.4 * C + (hasard() - 0.5) * 0.4 * C;
    rond(bx, by, r);
    bouffees.push({ x: bx, y: by, r });
  }
  ctx.shadowBlur = 0;

  // 2. le volume (seulement dans le nuage) : le dessous s'assombrit, le dessus des bosses prend la lumière
  ctx.globalCompositeOperation = "source-atop";
  const dessous = ctx.createLinearGradient(0, 0, 0, h);
  dessous.addColorStop(0, "rgba(255,255,255,0)");
  dessous.addColorStop(0.5, "rgba(150,165,198,.08)");
  dessous.addColorStop(1, "rgba(92,108,148,.62)");
  ctx.fillStyle = dessous;
  ctx.fillRect(0, 0, w, h);
  // chaque bouffée a son propre volume : un creux d'ombre dessous, la lumière de la lune dessus
  for (const b of bouffees) {
    const o = ctx.createRadialGradient(b.x, b.y + 0.55 * b.r, 0, b.x, b.y + 0.55 * b.r, 1.1 * b.r);
    o.addColorStop(0, "rgba(96,112,152,.30)");
    o.addColorStop(1, "rgba(96,112,152,0)");
    ctx.fillStyle = o;
    rond(b.x, b.y + 0.55 * b.r, 1.1 * b.r);
  }
  for (const b of bouffees) {
    const lx = b.x - 0.25 * b.r;
    const ly = b.y - 0.4 * b.r;
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 0.95 * b.r);
    g.addColorStop(0, "rgba(255,255,255,.85)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    rond(lx, ly, 0.95 * b.r);
  }
  // 3. le dessin de l'icône, dans le nuage : ses traits intérieurs en creux, ses pixels de couleur en lueur
  for (let y = sil.y0; y <= sil.y1; y++)
    for (let x = sil.x0; x <= sil.x1; x++) {
      const c = sil.grille[y]?.[x];
      if (c !== "#" && c !== "o") continue;
      const tour = [[1, 0], [-1, 0], [0, 1], [0, -1]].every(([vx, vy]) => sil.dedans(x + vx!, y + vy!));
      const [cx, cy] = centre(x, y);
      if (c === "o") {
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 1.1 * C);
        g.addColorStop(0, hexa(a.c2, 0.55));
        g.addColorStop(1, hexa(a.c2, 0));
        ctx.fillStyle = g;
        rond(cx, cy, 1.1 * C);
      } else if (tour) {
        const g = ctx.createRadialGradient(cx, cy + 0.15 * C, 0, cx, cy + 0.15 * C, 0.8 * C);
        g.addColorStop(0, "rgba(78,92,130,.42)");
        g.addColorStop(1, "rgba(78,92,130,0)");
        ctx.fillStyle = g;
        rond(cx, cy + 0.15 * C, 0.8 * C);
      }
    }
  ctx.globalCompositeOperation = "source-over";
  return { w, h };
}

const lisse = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);

export function Nuages({
  articles,
  ouvrir,
  fiche,
  pause,
  aide,
  encore,
}: {
  articles: NuageArticle[];
  ouvrir: (id: string) => void;
  fiche: string | null;
  pause: boolean;
  aide: string;
  encore: string;
}) {
  const ciel = useRef<HTMLDivElement>(null);
  const toiles = useRef<Record<string, HTMLCanvasElement | null>>({});
  const boutons = useRef<Record<string, HTMLButtonElement | null>>({});
  const titreRef = useRef<HTMLDivElement>(null);
  const nuages = useRef<Nuage[]>([]);
  const [arret, setArret] = useState<string | null>(null);
  const [titrePart, setTitrePart] = useState(false);
  const [choisi, setChoisi] = useState<string | null>(null);
  const [efface, setEfface] = useState(false);
  // l'état que la boucle d'animation lit sans attendre React
  const vif = useRef({
    pause,
    arret: null as string | null,
    choisi: null as string | null,
    // la montée (+1) ou la descente (-1) du nuage choisi : départ, arrivée, début
    mvt: null as null | { sens: 1 | -1; de: { x: number; y: number; s: number }; t0: number },
    souffle: 0, // la poussée du doigt (px/s), qui retombe
    glisse: false,
    finGlisse: 0,
  });
  vif.current.pause = pause;
  const ouvrirRef = useRef(ouvrir);
  ouvrirRef.current = ouvrir;

  // les nuages : peints une fois, posés sur leurs couloirs du ciel
  useEffect(() => {
    const liste: Nuage[] = [];
    const n = articles.length;
    articles.forEach((a, i) => {
      const cv = toiles.current[a.id];
      if (!cv) return;
      const hasard = graine(`${a.id}-ciel`);
      const z = 0.7 + 0.3 * ((i * 0.618 + hasard() * 0.3) % 1);
      const { w, h } = peindreNuage(cv, a, LARGEUR * z);
      const b = boutons.current[a.id];
      if (b) b.style.zIndex = String(Math.round(z * 10));
      liste.push({ id: a.id, z, w, h, lane: (i * 0.381966 + 0.13) % 1, p: (i / n) * 1000 + hasard() * 60, k: 1, cible: 1, jusque: 0, phase: hasard() * 6.28, x: 0, y: 0, s: 1 });
    });
    nuages.current = liste;
  }, [articles]);

  // la boucle : le vent, les arrêts, la montée du nuage choisi
  useEffect(() => {
    const zone = ciel.current;
    if (!zone) return;
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let id = 0;
    let avant = 0;
    let W = zone.clientWidth;
    let H = zone.clientHeight;
    const ro = new ResizeObserver(() => {
      W = zone.clientWidth;
      H = zone.clientHeight;
    });
    ro.observe(zone);
    const trajet = () => Math.max(W + 2 * LARGEUR, nuages.current.length * LARGEUR * 0.66);

    const placer = (nu: Nuage, t: number) => {
      const L = trajet();
      const x = ((((nu.p % L) + L) % L) - LARGEUR * 1.1) * 1;
      // le ciel : du haut du disque jusqu'au-dessus de l'horizon de la planète (56 % de la hauteur)
      const haut = H * 0.05;
      const bas = H * 0.5;
      const y = haut + nu.lane * Math.max(0, bas - haut - nu.h) + (calme ? 0 : Math.sin(t / 1900 + nu.phase) * 3);
      return { x, y, s: 1 };
    };

    const boucle = (t: number) => {
      id = requestAnimationFrame(boucle);
      const v = vif.current;
      if (v.pause || document.hidden) {
        avant = t;
        return;
      }
      const dt = avant ? Math.min(50, t - avant) / 1000 : 0.016;
      avant = t;
      v.souffle *= Math.exp(-dt / 0.6);
      if (Math.abs(v.souffle) < 1) v.souffle = 0;
      const titre = titreRef.current;
      for (const nu of nuages.current) {
        // l'arrêt fini : le nuage repart (et son nom s'en va)
        if (nu.cible === 0 && v.arret === nu.id && !v.choisi && t > nu.jusque) {
          nu.cible = 1;
          v.arret = null;
          setTitrePart(true);
          window.setTimeout(() => {
            if (!vif.current.arret) setArret(null);
            setTitrePart(false);
          }, 320);
        }
        nu.k += (nu.cible - nu.k) * (1 - Math.exp(-dt / (nu.cible ? 0.7 : 0.28)));
        if (v.choisi !== nu.id) nu.p += ((calme ? 0 : (10 + 14 * nu.z) * nu.k) + (v.choisi ? 0 : v.souffle * (0.55 + 0.45 * nu.z))) * dt;
        let pos = placer(nu, t);
        if (v.choisi === nu.id && v.mvt) {
          // la montée vers le haut du ciel (ou la descente, à l'envers)
          const u = lisse(Math.min(1, (t - v.mvt.t0) / MONTEE));
          const haut = { x: W / 2 - nu.w / 2, y: H * 0.03, s: ZOOM_CHOISI };
          const [de, a] = v.mvt.sens === 1 ? [v.mvt.de, haut] : [haut, pos];
          pos = { x: de.x + (a.x - de.x) * u, y: de.y + (a.y - de.y) * u, s: de.s + (a.s - de.s) * u };
          if (u >= 1 && v.mvt.sens === -1) {
            v.mvt = null;
            v.choisi = null;
            setChoisi(null);
            setEfface(false);
            nu.cible = 1;
          }
        }
        nu.x = pos.x;
        nu.y = pos.y;
        nu.s = pos.s;
        const b = boutons.current[nu.id];
        if (b) b.style.transform = `translate3d(${pos.x.toFixed(1)}px,${pos.y.toFixed(1)}px,0) scale(${pos.s.toFixed(3)})`;
        if (titre && v.arret === nu.id) {
          const tw = titre.offsetWidth;
          const tx = Math.max(8, Math.min(W - tw - 8, pos.x + nu.w / 2 - tw / 2));
          titre.style.transform = `translate3d(${tx.toFixed(1)}px,${(pos.y + nu.h * pos.s - 4).toFixed(1)}px,0)`;
        }
      }
    };
    id = requestAnimationFrame(boucle);
    return () => {
      cancelAnimationFrame(id);
      ro.disconnect();
    };
  }, [articles]);

  // la présentation se referme : le nuage choisi redescend à sa place, les autres reviennent
  useEffect(() => {
    const v = vif.current;
    if (fiche || !v.choisi || !v.mvt || v.mvt.sens !== 1) return;
    const nu = nuages.current.find((x) => x.id === v.choisi);
    v.mvt = { sens: -1, de: nu ? { x: nu.x, y: nu.y, s: nu.s } : { x: 0, y: 0, s: 1 }, t0: performance.now() };
    setEfface(false);
  }, [fiche]);

  const toucher = (id: string) => {
    const v = vif.current;
    if (v.glisse || v.choisi || performance.now() - v.finGlisse < 350) return;
    const nu = nuages.current.find((x) => x.id === id);
    if (!nu) return;
    if (v.arret === id) {
      // second toucher : les autres s'effacent, lui monte, puis la présentation s'ouvre
      v.choisi = id;
      boutons.current[id]?.blur();
      v.mvt = { sens: 1, de: { x: nu.x, y: nu.y, s: nu.s }, t0: performance.now() };
      v.arret = null;
      setChoisi(id);
      setEfface(true);
      setTitrePart(true);
      window.setTimeout(() => {
        setArret(null);
        setTitrePart(false);
      }, 320);
      window.setTimeout(() => ouvrirRef.current(id), MONTEE - 120);
      return;
    }
    // premier toucher : il ralentit jusqu'à l'arrêt, son nom apparaît ; un autre nuage arrêté repart
    for (const x of nuages.current) if (x.id !== id && x.cible === 0) x.cible = 1;
    nu.cible = 0;
    nu.jusque = performance.now() + 600 + ARRET;
    v.arret = id;
    setTitrePart(false);
    setArret(id);
  };

  // souffler sur les nuages : glisser le ciel de côté
  const doigt = useRef({ x: 0, t: 0, actif: false, bouge: 0 });
  const article = arret ? articles.find((a) => a.id === arret) : null;

  return (
    <div
      ref={ciel}
      className={`pu-ciel${efface ? " efface" : ""}`}
      onPointerDown={(e) => {
        doigt.current = { x: e.clientX, t: performance.now(), actif: true, bouge: 0 };
        vif.current.glisse = false;
      }}
      onPointerMove={(e) => {
        const d = doigt.current;
        if (!d.actif || vif.current.choisi) return;
        const dx = e.clientX - d.x;
        d.bouge += Math.abs(dx);
        if (d.bouge > 8) vif.current.glisse = true;
        const now = performance.now();
        const dt = Math.max(8, now - d.t);
        if (vif.current.glisse) vif.current.souffle = Math.max(-900, Math.min(900, (dx / dt) * 1000));
        d.x = e.clientX;
        d.t = now;
      }}
      onPointerUp={() => {
        doigt.current.actif = false;
        // le clic qui suit une glissade ne compte pas
        if (vif.current.glisse) vif.current.finGlisse = performance.now();
        vif.current.glisse = false;
      }}
      onPointerCancel={() => {
        doigt.current.actif = false;
        vif.current.glisse = false;
      }}
    >
      {articles.map((a, i) => (
        <button
          key={a.id}
          ref={(b) => {
            boutons.current[a.id] = b;
          }}
          type="button"
          className={`pu-nuage${arret === a.id ? " arret" : ""}${choisi === a.id ? " choisi" : ""}`}
          style={{ "--i": i } as CSSProperties}
          aria-label={a.nom}
          data-sans-lueur
          onClick={() => toucher(a.id)}
        >
          <canvas
            ref={(c) => {
              toiles.current[a.id] = c;
            }}
            aria-hidden="true"
          />
        </button>
      ))}
      {article ? (
        <div ref={titreRef} className={`pu-ciel-titre${titrePart ? " part" : ""}`} aria-live="polite">
          <b>{article.nom}</b>
          <small>{article.aide}</small>
          <em>{encore}</em>
        </div>
      ) : null}
      <p className="pu-ciel-aide" aria-hidden="true">
        ‹ {aide} ›
      </p>
    </div>
  );
}
