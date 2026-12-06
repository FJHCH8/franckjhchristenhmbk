"use client";

/**
 * Le lecteur audio du site : le même pour tout ce qui se joue (la radio, les écoutes de Bienvenue,
 * les sons des dossiers). Dix allures à comparer ; le choix se fait avec ?lecteur=4 à 13
 * (il est gardé dans le navigateur et suivi par tous les lecteurs ouverts).
 *  4. Cassette — une étiquette blanche, deux bobines en pixels qui tournent (la bande passe de l'une à l'autre),
 *                un compteur à volets, des touches de magnétophone.
 *  5. Matrice  — un afficheur à points lumineux : le titre défile, deux vumètres bougent avec le son.
 *  6. Ruban    — l'onde du son défile sous une tête de lecture fixe ; on la fait glisser pour avancer ou reculer.
 *  7. Platine  — un vinyle en pixels qui tourne ; le bras avance du bord vers le centre au fil du morceau.
 *  8. Oscilloscope — une trace lumineuse qui vibre avec le son sur un quadrillage, la position en segments.
 *  9. Cadran   — un anneau de pixels qui se remplit comme une horloge, un balai qui tourne, le bouton au centre.
 *  10. Console — une tranche de table de mixage : deux vumètres à diodes, un fader qu'on fait glisser.
 *  11. Télétexte — une page de télétexte : numéro de page, titre en double hauteur, barre en mosaïque, touches de couleur.
 *  12. Pellicule — une bande de film à perforations qui défile ; une image = 5 secondes, on touche une image pour y aller.
 *  13. Minimal — un grand bouton, le titre, une seule ligne ; le temps suit la tête de lecture.
 */
import { useEffect, useMemo, useRef, useState, type PointerEvent as PE } from "react";
import { Icone } from "@/components/Icone";
import { useTraduire } from "@/components/Locale";
import { Volet } from "@/components/c34/Volet";
import { useSeul } from "@/lib/seul";
import "./volet.css";
import "./lecteur.css";

export type StyleLecteur = 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;
const CLE = "fjhc-lecteur";
const valide = (n: number): n is StyleLecteur => Number.isInteger(n) && n >= 4 && n <= 13;

/** L'allure choisie : ?lecteur=N dans l'adresse, sinon celle gardée, sinon 4. */
export function useStyleLecteur(): StyleLecteur {
  const [s, setS] = useState<StyleLecteur>(4);
  useEffect(() => {
    const lire = () => {
      let n = Number(new URLSearchParams(window.location.search).get("lecteur"));
      if (valide(n)) {
        try {
          localStorage.setItem(CLE, String(n));
        } catch {}
      } else {
        try {
          n = Number(localStorage.getItem(CLE));
        } catch {
          n = 4;
        }
      }
      setS(valide(n) ? n : 4);
    };
    lire();
    window.addEventListener(CLE, lire);
    return () => window.removeEventListener(CLE, lire);
  }, []);
  return s;
}

const mmss = (s: number) => (Number.isFinite(s) && s > 0 ? `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "00:00");

/** Le niveau du son à un endroit (0 → 1) : celui du fichier si on l'a, sinon une onde stable tirée du titre. */
function useNiveau(env: string | undefined, graine: string) {
  return useMemo(() => {
    if (env && env.length > 4) {
      const v = [...env].map((c) => parseInt(c, 36) / 35);
      return (x: number) => {
        const i = Math.max(0, Math.min(v.length - 1, x * (v.length - 1)));
        const a = Math.floor(i);
        const b = Math.min(v.length - 1, a + 1);
        return Math.max(0.08, (v[a] ?? 0) + ((v[b] ?? 0) - (v[a] ?? 0)) * (i - a));
      };
    }
    let h = 7;
    for (const c of graine) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const p1 = (h % 97) / 97;
    const p2 = (h % 89) / 89;
    return (x: number) => {
      const y = x * 400;
      const n = Math.abs(Math.sin(y * 1.7 + p1 * 6) * 0.5 + Math.sin(y * 0.43 + p2 * 9) * 0.35 + Math.sin(y * 5.3) * 0.15);
      return 0.15 + 0.85 * Math.min(1, n * (0.75 + 0.25 * Math.sin(x * 9 + p1)));
    };
  }, [env, graine]);
}

/** Le temps qui avance entre deux nouvelles du son (elles n'arrivent que quatre fois par seconde). */
function useTempsFluide(t: number, joue: boolean, duree: number) {
  const ref = useRef({ t, quand: 0 });
  useEffect(() => {
    ref.current = { t, quand: performance.now() };
  }, [t]);
  return () => {
    const { t: t0, quand } = ref.current;
    const v = joue ? t0 + (performance.now() - quand) / 1000 : t0;
    return Math.min(duree || v, Math.max(0, v));
  };
}

export type ProprietesLecteur = {
  titre: string;
  sous?: string;
  numero?: string;
  joue: boolean;
  t: number;
  duree: number;
  basculer: () => void;
  aller: (p: number) => void;
  precedente?: () => void;
  suivante?: () => void;
  onde?: string;
  compact?: boolean;
};

function Touches({ p, libelles }: { p: ProprietesLecteur; libelles?: boolean }) {
  const tr = useTraduire();
  return (
    <div className={`lc-touches${p.precedente ? " trois" : ""}`}>
      {p.precedente ? (
        <button type="button" className="lc-bt" onClick={p.precedente} aria-label={tr("Précédente")}>
          <Icone nom="skip_previous" />
        </button>
      ) : null}
      <button type="button" className={`lc-bt lc-jouer${p.joue ? " on" : ""}`} onClick={p.basculer} aria-label={tr(p.joue ? "Pause" : "Lecture")}>
        <Icone nom={p.joue ? "pause" : "play_arrow"} />
        {libelles ? <span>{tr(p.joue ? "Pause" : "Lecture")}</span> : null}
      </button>
      {p.suivante ? (
        <button type="button" className="lc-bt" onClick={p.suivante} aria-label={tr("Suivante")}>
          <Icone nom="skip_next" />
        </button>
      ) : null}
    </div>
  );
}

function usePiste(p: ProprietesLecteur) {
  const tr = useTraduire();
  return {
    role: "slider",
    tabIndex: 0,
    "aria-label": tr("Position"),
    "aria-valuemin": 0,
    "aria-valuemax": Math.round(p.duree || 0),
    "aria-valuenow": Math.round(p.t),
    "aria-valuetext": `${mmss(p.t)} / ${mmss(p.duree)}`,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (!p.duree) return;
      if (e.key === "ArrowRight") p.aller((p.t + 5) / p.duree);
      if (e.key === "ArrowLeft") p.aller((p.t - 5) / p.duree);
    },
  } as const;
}

/* ---------------- 4. Cassette ---------------- */

/** un disque en pixels (rayon en pixels, grille de 32) */
function disque(r: number, trou = 0) {
  let d = "";
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const q = Math.hypot(x + 0.5 - 16, y + 0.5 - 16);
      if (q <= r && q > trou) d += `M${x} ${y}h1v1h-1z`;
    }
  return d;
}
const MOYEU = (() => {
  // l'anneau du moyeu et ses six dents
  let d = disque(5.2, 3.2);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const x = Math.round(16 + Math.cos(a) * 2.6 - 0.5);
    const y = Math.round(16 + Math.sin(a) * 2.6 - 0.5);
    d += `M${x} ${y}h1v1h-1z`;
  }
  return d;
})();

function Bobine({ plein, joue, sens }: { plein: number; joue: boolean; sens: 1 | -1 }) {
  const r = Math.round(7 + plein * 8);
  const bande = useMemo(() => disque(r, 5.6), [r]);
  return (
    <svg className="k7-bobine" viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
      <path d={bande} className="k7-bande" />
      <g className={`k7-moyeu${joue ? " tourne" : ""}${sens < 0 ? " inverse" : ""}`}>
        <path d={MOYEU} />
      </g>
    </svg>
  );
}

function Cassette(p: ProprietesLecteur) {
  const tr = useTraduire();
  const piste = usePiste(p);
  const part = p.duree ? Math.min(1, p.t / p.duree) : 0;
  const temps = mmss(p.t);
  return (
    <div className={`lc lc-4${p.joue ? " joue" : ""}${p.compact ? " compact" : ""}`}>
      <div className="k7-etiquette">
        <span className="k7-n">{p.numero ?? "A"}</span>
        <span className="k7-titre">
          <b lang="und">{p.titre}</b>
          {p.sous ? <small className="lc-sous">{p.sous}</small> : null}
        </span>
        <span className="k7-face">{mmss(p.duree)}</span>
      </div>
      <div className="k7-fenetre">
        <Bobine plein={1 - part} joue={p.joue} sens={1} />
        <div className="k7-compteur" aria-label={`${temps} / ${mmss(p.duree)}`}>
          {[...temps].map((c, i) => (c === ":" ? <i key={i}>:</i> : <Volet key={i} c={c} />))}
        </div>
        <Bobine plein={part} joue={p.joue} sens={1} />
      </div>
      <div
        className="k7-piste"
        {...piste}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          p.aller((e.clientX - r.left) / r.width);
        }}
      >
        <i style={{ transform: `scaleX(${part})` }} />
      </div>
      <Touches p={p} libelles={!p.precedente} />
      <span className="lc-cache">{tr(p.joue ? "Lecture" : "Pause")}</span>
    </div>
  );
}

/* ---------------- 5. Matrice ---------------- */

function Matrice(p: ProprietesLecteur) {
  const piste = usePiste(p);
  const can = useRef<HTMLCanvasElement>(null);
  const niveau = useNiveau(p.onde, p.titre);
  const fluide = useTempsFluide(p.t, p.joue, p.duree);
  const etat = useRef({ p, niveau, fluide });
  useEffect(() => {
    etat.current = { p, niveau, fluide };
  });
  useEffect(() => {
    const c = can.current;
    if (!c) return;
    const x = c.getContext("2d")!;
    const PAS = 4; // un point tous les 4 px (3 px de point, 1 px de vide)
    const LIGNES = 17; // 9 pour le texte, 1 vide, 2 × 2 pour les vumètres, 1 vide, 2 pour la position
    let texte: Uint8Array = new Uint8Array(0);
    let largeurTexte = 0;
    let cols = 0;
    let dpr = 1;
    let decal = 0;
    const crete = [0, 0];
    let raf = 0;
    let dernier = 0;
    let titreRendu = "";
    const rendreTexte = () => {
      const { p } = etat.current;
      titreRendu = p.titre;
      const o = document.createElement("canvas");
      const ox = o.getContext("2d")!;
      const famille = getComputedStyle(c).fontFamily || "monospace";
      ox.font = `12px ${famille}`;
      largeurTexte = Math.ceil(ox.measureText(p.titre.toUpperCase()).width) + 2;
      o.width = largeurTexte;
      o.height = 9;
      ox.font = `12px ${famille}`;
      ox.fillStyle = "#fff";
      ox.textBaseline = "alphabetic";
      ox.fillText(p.titre.toUpperCase(), 1, 8);
      const d = ox.getImageData(0, 0, largeurTexte, 9).data;
      texte = new Uint8Array(largeurTexte * 9);
      for (let i = 0; i < texte.length; i++) texte[i] = (d[i * 4 + 3] ?? 0) > 110 ? 1 : 0;
    };
    const taille = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = c.clientWidth;
      cols = Math.floor(w / PAS);
      c.width = Math.round(cols * PAS * dpr);
      c.height = Math.round(LIGNES * PAS * dpr);
    };
    const point = (cx: number, cy: number, couleur: string) => {
      x.fillStyle = couleur;
      x.fillRect(cx * PAS * dpr, cy * PAS * dpr, 3 * dpr, 3 * dpr);
    };
    const dessiner = (now: number) => {
      const { p, niveau, fluide } = etat.current;
      if (p.titre !== titreRendu) rendreTexte();
      x.clearRect(0, 0, c.width, c.height);
      const ETEINT = "rgba(255,255,255,.07)";
      const BLANC = "#f4f5f9";
      const BLEU = "#9dbcff";
      // 1. le titre, qui défile s'il dépasse
      const defile = largeurTexte > cols;
      if (defile && p.joue && now - dernier > 70) {
        decal = (decal + 1) % (largeurTexte + 12);
        dernier = now;
      }
      for (let cy = 0; cy < 9; cy++)
        for (let cx = 0; cx < cols; cx++) {
          let tx = defile ? cx + decal : cx;
          if (defile) tx = tx % (largeurTexte + 12);
          const on = tx < largeurTexte && texte[cy * largeurTexte + tx];
          point(cx, cy, on ? BLANC : ETEINT);
        }
      // 2. les vumètres (gauche et droite), avec un point de crête
      const t = fluide();
      const part = p.duree ? t / p.duree : 0;
      const base = p.joue ? niveau(part) : 0;
      [0, 1].forEach((k) => {
        const bruit = p.joue ? 0.82 + 0.18 * Math.sin(now / (k ? 83 : 61) + k * 2) : 0;
        const v = Math.min(1, base * bruit);
        const n = Math.round(v * cols);
        crete[k] = Math.max(n, (crete[k] ?? 0) - (p.joue ? 0.35 : 2));
        for (let r = 0; r < 2; r++)
          for (let cx = 0; cx < cols; cx++) {
            const cy = 10 + k * 2 + r;
            const lit = cx < n;
            const chaud = cx > cols * 0.82;
            point(cx, cy, cx === Math.round(crete[k] ?? 0) && crete[k]! > 1 ? BLEU : lit ? (chaud ? BLEU : BLANC) : ETEINT);
          }
      });
      // 3. la position dans le morceau
      const lu = Math.round(part * cols);
      for (let cx = 0; cx < cols; cx++) for (let r = 0; r < 2; r++) point(cx, 15 + r, cx < lu ? BLANC : cx === lu ? BLEU : ETEINT);
      if (p.joue || crete[0]! > 0 || crete[1]! > 0) raf = requestAnimationFrame(dessiner);
      else raf = 0;
    };
    const relancer = () => {
      if (!raf) raf = requestAnimationFrame(dessiner);
    };
    taille();
    void document.fonts?.ready.then(() => {
      rendreTexte();
      relancer();
    });
    rendreTexte();
    relancer();
    const ro = new ResizeObserver(() => {
      taille();
      relancer();
    });
    ro.observe(c);
    c.addEventListener("fjhc-redessine", relancer);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      c.removeEventListener("fjhc-redessine", relancer);
    };
  }, []);
  // chaque changement (lecture, position, titre) relance le dessin
  useEffect(() => {
    can.current?.dispatchEvent(new Event("fjhc-redessine"));
  }, [p.joue, p.t, p.titre, p.duree]);
  return (
    <div className={`lc lc-5${p.joue ? " joue" : ""}${p.compact ? " compact" : ""}`}>
      <div className="mx-haut">
        {p.numero ? <span className="lc-n">{p.numero}</span> : null}
        {p.sous ? <small className="lc-sous">{p.sous}</small> : <small className="lc-sous">{p.joue ? "▶ ON AIR" : "■ STANDBY"}</small>}
      </div>
      <canvas
        ref={can}
        className="mx-ecran"
        {...piste}
        aria-label={p.titre}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          // seule la bande du bas (la position) sert à chercher
          if (e.clientY - r.top > r.height * 0.78) p.aller((e.clientX - r.left) / r.width);
        }}
      />
      <div className="mx-bas">
        <span className="mx-temps">
          {mmss(p.t)}
          <em> / {mmss(p.duree)}</em>
        </span>
        <Touches p={p} />
      </div>
    </div>
  );
}

/* ---------------- 6. Ruban ---------------- */

function Ruban(p: ProprietesLecteur) {
  const piste = usePiste(p);
  const can = useRef<HTMLCanvasElement>(null);
  const niveau = useNiveau(p.onde, p.titre);
  const fluide = useTempsFluide(p.t, p.joue, p.duree);
  const glisse = useRef<{ x: number; t: number; dt: number } | null>(null);
  const [vise, setVise] = useState<number | null>(null);
  const etat = useRef({ p, niveau, fluide });
  useEffect(() => {
    etat.current = { p, niveau, fluide };
  });
  const SEC = 24; // secondes visibles de part et d'autre de la tête
  useEffect(() => {
    const c = can.current;
    if (!c) return;
    const x = c.getContext("2d")!;
    let raf = 0;
    let dpr = 1;
    const taille = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
    };
    const dessiner = () => {
      const { p, niveau, fluide } = etat.current;
      const W = c.width;
      const H = c.height;
      x.clearRect(0, 0, W, H);
      const g = glisse.current;
      const t = g ? Math.max(0, Math.min(p.duree || 0, g.t + g.dt)) : fluide();
      const pxSec = W / (SEC * 2);
      const barre = 3 * dpr;
      const pas = 4 * dpr;
      const milieu = W / 2;
      const cellule = 3 * dpr; // les barres sont des piles de carrés
      const n = Math.ceil(W / pas) + 2;
      const premier = Math.floor((t - SEC) * (pxSec / pas)) - 1;
      for (let k = 0; k < n; k++) {
        const i = premier + k;
        const ts = (i * pas) / pxSec;
        if (ts < 0 || (p.duree && ts > p.duree)) continue;
        const bx = milieu + (ts - t) * pxSec;
        const v = niveau(p.duree ? ts / p.duree : 0);
        const piles = Math.max(1, Math.round((v * (H * 0.44)) / (cellule + dpr)));
        x.fillStyle = ts <= t ? "#f4f5f9" : "rgba(255,255,255,.28)";
        for (let s = 0; s < piles; s++) {
          const dy = s * (cellule + dpr);
          x.fillRect(bx, H / 2 - dy - cellule, barre, cellule);
          x.fillRect(bx, H / 2 + dy + dpr, barre, cellule);
        }
      }
      // la tête de lecture
      x.fillStyle = "#9dbcff";
      x.fillRect(milieu - dpr, 0, 2 * dpr, H);
      x.fillRect(milieu - 5 * dpr, 0, 10 * dpr, 6 * dpr);
      x.fillRect(milieu - 5 * dpr, H - 6 * dpr, 10 * dpr, 6 * dpr);
      raf = p.joue || glisse.current ? requestAnimationFrame(dessiner) : 0;
    };
    const relancer = () => {
      if (!raf) raf = requestAnimationFrame(dessiner);
    };
    taille();
    relancer();
    const ro = new ResizeObserver(() => {
      taille();
      relancer();
    });
    ro.observe(c);
    c.addEventListener("fjhc-redessine", relancer);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      c.removeEventListener("fjhc-redessine", relancer);
    };
  }, []);
  useEffect(() => {
    can.current?.dispatchEvent(new Event("fjhc-redessine"));
  }, [p.joue, p.t, p.titre, p.duree]);
  const debut = (e: PE<HTMLCanvasElement>) => {
    if (!p.duree) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    glisse.current = { x: e.clientX, t: p.t, dt: 0 };
    can.current?.dispatchEvent(new Event("fjhc-redessine"));
  };
  const bouge = (e: PE<HTMLCanvasElement>) => {
    const g = glisse.current;
    if (!g) return;
    const pxSec = e.currentTarget.clientWidth / (SEC * 2);
    g.dt = -(e.clientX - g.x) / pxSec;
    setVise(Math.max(0, Math.min(p.duree, g.t + g.dt)));
  };
  const fin = () => {
    const g = glisse.current;
    if (!g) return;
    glisse.current = null;
    setVise(null);
    if (Math.abs(g.dt) > 0.2 && p.duree) p.aller((g.t + g.dt) / p.duree);
    can.current?.dispatchEvent(new Event("fjhc-redessine"));
  };
  const t = vise ?? p.t;
  return (
    <div className={`lc lc-6${p.joue ? " joue" : ""}${p.compact ? " compact" : ""}${vise != null ? " glisse" : ""}`}>
      <div className="rb-haut">
        {p.numero ? <span className="lc-n">{p.numero}</span> : null}
        <span className="rb-t">
          <b lang="und">{p.titre}</b>
          {p.sous ? <small className="lc-sous">{p.sous}</small> : null}
        </span>
        <Touches p={p} />
      </div>
      <div className="rb-ruban">
        <canvas ref={can} className="rb-onde" {...piste} onPointerDown={debut} onPointerMove={bouge} onPointerUp={fin} onPointerCancel={fin} />
        <span className="rb-temps gauche">{mmss(t)}</span>
        <span className="rb-temps droite">-{mmss(Math.max(0, p.duree - t))}</span>
      </div>
    </div>
  );
}

/* ---------------- 7. Platine ---------------- */

const VINYLE = (() => {
  // le disque : noir, des sillons plus clairs, un reflet qui montre qu'il tourne
  let noir = "";
  let sillons = "";
  let reflet = "";
  let etiquette = "";
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const q = Math.hypot(x + 0.5 - 16, y + 0.5 - 16);
      const a = Math.atan2(y + 0.5 - 16, x + 0.5 - 16);
      const px = `M${x} ${y}h1v1h-1z`;
      if (q > 15.6) continue;
      if (q <= 5.2) {
        if (q > 1) etiquette += px;
        continue;
      }
      const sillon = Math.round(q) % 2 === 0 && q > 6.5 && q < 15;
      if (sillon && a > -2.3 && a < -1.9) reflet += px;
      else if (sillon) sillons += px;
      else noir += px;
    }
  return { noir, sillons, reflet, etiquette };
})();
const BRAS = "M27 2h3v3h-3zM28 5h1v9h-1zM27 14h1v4h-1zM26 18h1v3h-1zM24 21h3v2h-3z";

function Platine(p: ProprietesLecteur) {
  const piste = usePiste(p);
  const part = p.duree ? Math.min(1, p.t / p.duree) : 0;
  const pose = p.joue || p.t > 0;
  // le bras : au repos hors du disque, puis du bord vers le centre au fil du morceau
  const angle = pose ? 14 + part * 20 : 0;
  return (
    <div className={`lc lc-7${p.joue ? " joue" : ""}${p.compact ? " compact" : ""}`}>
      <div className="pl-plateau">
        <svg className="pl-disque" viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
          <path d={VINYLE.noir} fill="#0c0d10" />
          <path d={VINYLE.sillons} fill="#22252c" />
          <path d={VINYLE.reflet} fill="#8a909c" />
          <path d={VINYLE.etiquette} fill="#f4f5f9" />
        </svg>
        {p.numero ? <span className="pl-num">{p.numero}</span> : null}
        <svg className="pl-bras" viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true" style={{ transform: `rotate(${angle}deg)` }}>
          <path d={BRAS} fill="#f4f5f9" />
        </svg>
      </div>
      <div className="pl-droite">
        <span className="pl-t">
          <b lang="und">{p.titre}</b>
          {p.sous ? <small className="lc-sous">{p.sous}</small> : null}
        </span>
        <span className="pl-temps">
          {mmss(p.t)}
          <em> / {mmss(p.duree)}</em>
        </span>
        <div
          className="pl-piste"
          {...piste}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            p.aller((e.clientX - r.left) / r.width);
          }}
        >
          <i style={{ transform: `scaleX(${part})` }} />
        </div>
        <Touches p={p} />
      </div>
    </div>
  );
}

/* ---------------- 8. Oscilloscope ---------------- */

function Oscilloscope(p: ProprietesLecteur) {
  const piste = usePiste(p);
  const can = useRef<HTMLCanvasElement>(null);
  const niveau = useNiveau(p.onde, p.titre);
  const fluide = useTempsFluide(p.t, p.joue, p.duree);
  const etat = useRef({ p, niveau, fluide });
  useEffect(() => {
    etat.current = { p, niveau, fluide };
  });
  useEffect(() => {
    const c = can.current;
    if (!c) return;
    const x = c.getContext("2d")!;
    let raf = 0;
    let dpr = 1;
    let calme = 0;
    const taille = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = Math.round(c.clientWidth * dpr);
      c.height = Math.round(c.clientHeight * dpr);
    };
    const dessiner = (now: number) => {
      const { p, niveau, fluide } = etat.current;
      const W = c.width;
      const H = c.height;
      const C = 3 * dpr; // un point de trace
      // la rémanence : l'image d'avant s'efface doucement au lieu de disparaître
      x.fillStyle = "rgba(3,4,5,.42)";
      x.fillRect(0, 0, W, H);
      // le quadrillage
      x.fillStyle = "rgba(255,255,255,.1)";
      const cases = 8;
      for (let i = 1; i < cases; i++) for (let j = 0; j < W; j += 4 * dpr) x.fillRect(j, (H * i) / cases, dpr, dpr);
      for (let i = 1; i < 10; i++) for (let j = 0; j < H; j += 4 * dpr) x.fillRect((W * i) / 10, j, dpr, dpr);
      x.fillStyle = "rgba(255,255,255,.22)";
      x.fillRect(0, H / 2, W, dpr);
      // la trace
      const t = fluide();
      const v = p.joue ? niveau(p.duree ? t / p.duree : 0) : 0.04;
      const ph = now / 1000;
      x.fillStyle = "#f4f5f9";
      let avant = H / 2;
      for (let i = 0; i < W; i += C) {
        const u = i / W;
        const y =
          H / 2 -
          (H * 0.42) *
            v *
            (Math.sin(u * 14 + ph * 7) * 0.55 + Math.sin(u * 37 - ph * 11 + Math.sin(ph) * 2) * 0.3 + Math.sin(u * 83 + ph * 23) * 0.15) *
            Math.sin(u * Math.PI);
        const ya = Math.round(y / C) * C;
        const lo = Math.min(avant, ya);
        const hi = Math.max(avant, ya);
        x.fillRect(Math.round(i / C) * C, lo, C, Math.max(C, hi - lo));
        avant = ya;
      }
      calme = p.joue ? 0 : calme + 1;
      raf = calme < 30 ? requestAnimationFrame(dessiner) : 0;
    };
    const relancer = () => {
      if (!raf) {
        calme = 0;
        raf = requestAnimationFrame(dessiner);
      }
    };
    taille();
    relancer();
    const ro = new ResizeObserver(() => {
      taille();
      relancer();
    });
    ro.observe(c);
    c.addEventListener("fjhc-redessine", relancer);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      c.removeEventListener("fjhc-redessine", relancer);
    };
  }, []);
  useEffect(() => {
    can.current?.dispatchEvent(new Event("fjhc-redessine"));
  }, [p.joue, p.t, p.titre, p.duree]);
  const part = p.duree ? Math.min(1, p.t / p.duree) : 0;
  const N = 24;
  return (
    <div className={`lc lc-8${p.joue ? " joue" : ""}${p.compact ? " compact" : ""}`}>
      <div className="os-haut">
        {p.numero ? <span className="lc-n">{p.numero}</span> : null}
        <span className="os-t">
          <b lang="und">{p.titre}</b>
          {p.sous ? <small className="lc-sous">{p.sous}</small> : null}
        </span>
        <span className="os-mesure">
          <i>CH1</i> {mmss(p.t)}
        </span>
      </div>
      <canvas ref={can} className="os-ecran" aria-hidden="true" />
      <div className="os-bas">
        <div
          className="os-segments"
          {...piste}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            p.aller((e.clientX - r.left) / r.width);
          }}
        >
          {Array.from({ length: N }, (_, i) => (
            <i key={i} className={i < Math.round(part * N) ? "on" : ""} />
          ))}
        </div>
        <Touches p={p} />
      </div>
    </div>
  );
}

/* ---------------- 9. Cadran ---------------- */

const ANNEAU = (() => {
  // les cases de l'anneau, rangées par angle (0 en haut, sens des aiguilles)
  const cases: { d: string; a: number }[] = [];
  for (let y = 0; y < 40; y++)
    for (let x = 0; x < 40; x++) {
      const dx = x + 0.5 - 20;
      const dy = y + 0.5 - 20;
      const q = Math.hypot(dx, dy);
      if (q >= 15.2 && q <= 18.6) cases.push({ d: `M${x} ${y}h1v1h-1z`, a: ((Math.atan2(dx, -dy) / (Math.PI * 2) + 1) % 1) });
    }
  return cases;
})();
const GRADUATIONS = (() => {
  let d = "";
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    const x = Math.round(20 + Math.sin(a) * 13.2 - 0.5);
    const y = Math.round(20 - Math.cos(a) * 13.2 - 0.5);
    d += `M${x} ${y}h1v1h-1z`;
  }
  return d;
})();

function Cadran(p: ProprietesLecteur) {
  const tr = useTraduire();
  const piste = usePiste(p);
  const part = p.duree ? Math.min(1, p.t / p.duree) : 0;
  const { lu, reste } = useMemo(() => {
    let lu = "";
    let reste = "";
    for (const c of ANNEAU) if (c.a < part) lu += c.d;
    else reste += c.d;
    return { lu, reste };
  }, [part]);
  return (
    <div className={`lc lc-9${p.joue ? " joue" : ""}${p.compact ? " compact" : ""}`}>
      <div
        className="cd-cadran"
        {...piste}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("button")) return;
          const r = e.currentTarget.getBoundingClientRect();
          const a = Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2));
          p.aller(((a / (Math.PI * 2) + 1) % 1));
        }}
      >
        <svg viewBox="0 0 40 40" shapeRendering="crispEdges" aria-hidden="true">
          <path d={reste} fill="rgba(255,255,255,.1)" />
          <path d={lu} fill="#f4f5f9" />
          <path d={GRADUATIONS} fill="rgba(255,255,255,.35)" />
        </svg>
        <i className="cd-balai" aria-hidden="true" />
        <button type="button" className={`lc-bt lc-jouer cd-jouer${p.joue ? " on" : ""}`} onClick={p.basculer} aria-label={tr(p.joue ? "Pause" : "Lecture")}>
          <Icone nom={p.joue ? "pause" : "play_arrow"} />
        </button>
      </div>
      <div className="cd-droite">
        <span className="cd-haut">
          {p.numero ? <span className="lc-n">{p.numero}</span> : null}
          <span className="cd-pc">{Math.round(part * 100)}%</span>
        </span>
        <span className="cd-t">
          <b lang="und">{p.titre}</b>
          {p.sous ? <small className="lc-sous">{p.sous}</small> : null}
        </span>
        <span className="cd-temps">
          {mmss(p.t)}
          <em> / {mmss(p.duree)}</em>
        </span>
        {p.precedente || p.suivante ? (
          <div className="lc-touches">
            {p.precedente ? (
              <button type="button" className="lc-bt" onClick={p.precedente} aria-label={tr("Précédente")}>
                <Icone nom="skip_previous" />
              </button>
            ) : null}
            {p.suivante ? (
              <button type="button" className="lc-bt" onClick={p.suivante} aria-label={tr("Suivante")}>
                <Icone nom="skip_next" />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** un battement régulier pendant la lecture (pour les vumètres, le code temporel) */
function useTic(actif: boolean, ms = 90) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!actif) return;
    const id = window.setInterval(() => setN((x) => x + 1), ms);
    return () => window.clearInterval(id);
  }, [actif, ms]);
  return n;
}

/** une piste qu'on fait glisser (au doigt ou à la souris) ; la position suit le doigt, le son saute au lâcher */
function useGlissiere(p: ProprietesLecteur) {
  const [vise, setVise] = useState<number | null>(null);
  const lire = (e: PE<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  };
  return {
    vise,
    props: {
      onPointerDown: (e: PE<HTMLElement>) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setVise(lire(e));
      },
      onPointerMove: (e: PE<HTMLElement>) => {
        if (vise != null) setVise(lire(e));
      },
      onPointerUp: (e: PE<HTMLElement>) => {
        if (vise == null) return;
        p.aller(lire(e));
        setVise(null);
      },
      onPointerCancel: () => setVise(null),
    },
  };
}

/* ---------------- 10. Console ---------------- */

function Console(p: ProprietesLecteur) {
  const piste = usePiste(p);
  const niveau = useNiveau(p.onde, p.titre);
  const tic = useTic(p.joue);
  const g = useGlissiere(p);
  const part = g.vise ?? (p.duree ? Math.min(1, p.t / p.duree) : 0);
  const N = 14;
  const base = p.joue ? niveau(p.duree ? p.t / p.duree : 0) : 0;
  const vu = [0, 1].map((k) => Math.round(Math.min(1, base * (0.78 + 0.22 * Math.abs(Math.sin(tic * (k ? 0.9 : 1.3) + k)))) * N));
  return (
    <div className={`lc lc-10${p.joue ? " joue" : ""}${p.compact ? " compact" : ""}`}>
      <div className="cs-vu" aria-hidden="true">
        {vu.map((n, k) => (
          <span key={k}>
            {Array.from({ length: N }, (_, i) => (
              <i key={i} className={i < n ? (i >= N - 3 ? "on chaud" : "on") : ""} />
            ))}
          </span>
        ))}
        <small>L R</small>
      </div>
      <div className="cs-corps">
        <div className="cs-haut">
          {p.numero ? <span className="lc-n">{p.numero}</span> : null}
          <span className="cs-t">
            <b lang="und">{p.titre}</b>
            {p.sous ? <small className="lc-sous">{p.sous}</small> : null}
          </span>
        </div>
        <div className={`cs-fader${g.vise != null ? " tenu" : ""}`} {...piste} {...g.props}>
          <span className="cs-rail" />
          <span className="cs-grad" aria-hidden="true">
            {Array.from({ length: 11 }, (_, i) => (
              <i key={i} />
            ))}
          </span>
          <span className="cs-capuchon" style={{ left: `${part * 100}%` }} />
        </div>
        <div className="cs-bas">
          <span className="cs-temps">
            {mmss(g.vise != null ? g.vise * p.duree : p.t)}
            <em> / {mmss(p.duree)}</em>
          </span>
          <Touches p={p} />
        </div>
      </div>
    </div>
  );
}

/* ---------------- 11. Télétexte ---------------- */

function Teletexte(p: ProprietesLecteur) {
  const tr = useTraduire();
  const piste = usePiste(p);
  const part = p.duree ? Math.min(1, p.t / p.duree) : 0;
  const N = 20;
  const plein = part * N;
  const page = `P${100 + Number(p.numero ?? 0)}`;
  return (
    <div className={`lc lc-11${p.joue ? " joue" : ""}${p.compact ? " compact" : ""}`}>
      <p className="tt-ligne">
        <span className="tt-page">{page}</span>
        <span>FJHC</span>
        <span className="tt-heure">{mmss(p.t)}</span>
      </p>
      <p className="tt-titre">
        <b lang="und">{p.titre}</b>
      </p>
      {p.sous ? <p className="tt-sous">{p.sous}</p> : null}
      <p
        className="tt-mosaique"
        {...piste}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          p.aller((e.clientX - r.left) / r.width);
        }}
      >
        {Array.from({ length: N }, (_, i) => (
          <i key={i} className={i + 1 <= plein ? "plein" : i < plein ? "moitie" : ""} />
        ))}
      </p>
      <div className="tt-touches">
        {p.precedente ? (
          <button type="button" className="tt-k gris" onClick={p.precedente} aria-label={tr("Précédente")}>
            {"<<"}
          </button>
        ) : null}
        <button type="button" className={`tt-k blanc lc-jouer${p.joue ? " on" : ""}`} onClick={p.basculer}>
          {p.joue ? "❚❚" : "▶"} {tr(p.joue ? "Pause" : "Lecture")}
        </button>
        {p.suivante ? (
          <button type="button" className="tt-k bleu" onClick={p.suivante} aria-label={tr("Suivante")}>
            {">>"}
          </button>
        ) : null}
      </div>
    </div>
  );
}

/* ---------------- 12. Pellicule ---------------- */

function Pellicule(p: ProprietesLecteur) {
  const piste = usePiste(p);
  const niveau = useNiveau(p.onde, p.titre);
  const tic = useTic(p.joue, 42);
  const SEC = 5; // une image de la pellicule = 5 secondes
  const L = 58; // largeur d'une image
  const n = p.duree ? Math.ceil(p.duree / SEC) : 12;
  const ici = Math.min(n - 1, Math.floor(p.t / SEC));
  const decalage = -(p.t / SEC) * L;
  const ff = p.joue ? tic % 24 : 0;
  const tc = `${mmss(p.t)}:${String(ff).padStart(2, "0")}`;
  const images = useMemo(
    () => Array.from({ length: n }, (_, i) => Array.from({ length: 6 }, (_, k) => niveau(Math.min(1, ((i + (k + 0.5) / 6) * SEC) / (p.duree || n * SEC))))),
    [n, niveau, p.duree],
  );
  return (
    <div className={`lc lc-12${p.joue ? " joue" : ""}${p.compact ? " compact" : ""}`}>
      <div className="pe-haut">
        {p.numero ? <span className="lc-n">{p.numero}</span> : null}
        <span className="pe-t">
          <b lang="und">{p.titre}</b>
          {p.sous ? <small className="lc-sous">{p.sous}</small> : null}
        </span>
        <span className="pe-tc">
          <i>TC</i> {tc}
        </span>
      </div>
      <div className="pe-bande" {...piste}>
        <div className="pe-defile" style={{ transform: `translateX(${decalage}px)` }}>
          {images.map((bars, i) => (
            <button key={i} type="button" tabIndex={-1} className={`pe-image${i === ici ? " ici" : i < ici ? " vue" : ""}`} style={{ width: L }} onClick={() => p.duree && p.aller((i * SEC) / p.duree)} aria-hidden="true">
              {bars.map((h, k) => (
                <i key={k} style={{ height: `${Math.round(10 + h * 70)}%` }} />
              ))}
              <small>{mmss(i * SEC)}</small>
            </button>
          ))}
        </div>
        <span className="pe-fenetre" aria-hidden="true" />
      </div>
      <div className="pe-bas">
        <span className="pe-temps">-{mmss(Math.max(0, p.duree - p.t))}</span>
        <Touches p={p} />
      </div>
    </div>
  );
}

/* ---------------- 13. Minimal ---------------- */

function Minimal(p: ProprietesLecteur) {
  const tr = useTraduire();
  const piste = usePiste(p);
  const g = useGlissiere(p);
  const part = g.vise ?? (p.duree ? Math.min(1, p.t / p.duree) : 0);
  const t = g.vise != null ? g.vise * p.duree : p.t;
  return (
    <div className={`lc lc-13${p.joue ? " joue" : ""}${p.compact ? " compact" : ""}`}>
      <div className="mi-haut">
        <button type="button" className={`mi-jouer lc-jouer${p.joue ? " on" : ""}`} onClick={p.basculer} aria-label={tr(p.joue ? "Pause" : "Lecture")}>
          <Icone nom={p.joue ? "pause" : "play_arrow"} />
        </button>
        <span className="mi-t">
          {p.numero ? <em>{p.numero}</em> : null}
          <b lang="und">{p.titre}</b>
          {p.sous ? <small className="lc-sous">{p.sous}</small> : null}
        </span>
      </div>
      <div className={`mi-ligne${g.vise != null ? " tenu" : ""}`} {...piste} {...g.props}>
        <i style={{ width: `${part * 100}%` }} />
        <span className="mi-curseur" style={{ left: `${part * 100}%`, translate: `${-part * 100}% 0` }}>
          {mmss(t)}
        </span>
        <span className="mi-fin">{mmss(p.duree)}</span>
      </div>
      {p.precedente || p.suivante ? (
        <div className="mi-nav">
          {p.precedente ? (
            <button type="button" onClick={p.precedente}>
              ← {tr("Précédente")}
            </button>
          ) : (
            <span />
          )}
          {p.suivante ? (
            <button type="button" onClick={p.suivante}>
              {tr("Suivante")} →
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export function Lecteur(p: ProprietesLecteur) {
  const style = useStyleLecteur();
  if (style === 10) return <Console {...p} />;
  if (style === 11) return <Teletexte {...p} />;
  if (style === 12) return <Pellicule {...p} />;
  if (style === 13) return <Minimal {...p} />;
  if (style === 5) return <Matrice {...p} />;
  if (style === 6) return <Ruban {...p} />;
  if (style === 7) return <Platine {...p} />;
  if (style === 8) return <Oscilloscope {...p} />;
  if (style === 9) return <Cadran {...p} />;
  return <Cassette {...p} />;
}

/** Un lecteur pour un fichier seul (les sons des dossiers) : il porte son propre son. */
export function LecteurFichier({ src, titre, sous }: { src: string; titre: string; sous?: string }) {
  const son = useRef<HTMLAudioElement>(null);
  const [joue, setJoue] = useState(false);
  const [t, setT] = useState(0);
  const [duree, setDuree] = useState(0);
  useSeul(`fichier-${src}`, joue, () => son.current?.pause());
  return (
    <>
      <audio
        ref={son}
        src={src}
        preload="metadata"
        onPlay={() => setJoue(true)}
        onPause={() => setJoue(false)}
        onEnded={() => setJoue(false)}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuree(e.currentTarget.duration)}
      />
      <Lecteur
        titre={titre}
        sous={sous}
        joue={joue}
        t={t}
        duree={duree}
        basculer={() => (son.current?.paused ? void son.current.play().catch(() => {}) : son.current?.pause())}
        aller={(x) => {
          const a = son.current;
          if (a && Number.isFinite(a.duration)) a.currentTime = Math.min(1, Math.max(0, x)) * a.duration;
        }}
      />
    </>
  );
}
