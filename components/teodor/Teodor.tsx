"use client";

/**
 * Teodor, la mascotte du site : un triangle bleu posé sur les 9 étoiles du logo de Franck.
 * Six étoiles font son corps, deux ses yeux, une sa bouche. Les étoiles sont invisibles,
 * mais elles bougent : Teodor respire, cligne des yeux, suit ton doigt du regard.
 *
 * Ouverture, sobre et fluide (courbes « Metro » : départ franc, arrivée très douce) :
 * le logo se dessine sous l'anneau PS2, puis sa ligne se retire ; une nouvelle ligne part du
 * sommet, des deux côtés, et entoure les étoiles du tour ; le bleu apparaît en fondu, puis
 * le visage. Teodor ouvre les yeux.
 *
 * Son corps est souple : chaque coin est tenu par un ressort, il ondule et rebondit.
 * Une caresse (glisser le doigt ou la souris sur lui) le rend heureux : il ferme les yeux,
 * rosit et se blottit contre le doigt (sans cœurs : il reste sobre). Une tape le fait sursauter : il est vexé, fronce les
 * yeux et détourne le regard un moment (il ne pleure jamais). Une caresse le réconcilie.
 *
 * Sur la page d'erreur, il est curieux mais méfiant. Il écoute l'événement « teodor-espoir »
 * (detail : { x, y } à l'écran, ou null) : il regarde alors le bouton du retour, intéressé.
 */
import { useEffect, useRef } from "react";
import { AnneauPS2 } from "@/components/AnneauPS2";
import { RONDS } from "@/components/Logo";

export type Humeur = "joie" | "curieux" | "non" | "pensif" | "surpris" | "triste" | "ravi";

type V = [number, number];
const ETOILES: V[] = RONDS.map(([x, y]) => [x, y]);
const OEIL_G = ETOILES[1]!;
const OEIL_D = ETOILES[2]!;
const BOUCHE = ETOILES[3]!;
const CORPS = [0, 4, 5, 6, 7, 8]; // le tour : sommet, gauche, gauche-bas, bas, bas, bas-droite
const FACE: V = [(OEIL_G[0] + OEIL_D[0]) / 2, (OEIL_G[1] + OEIL_D[1]) / 2];
const ANGLE = Math.atan2(OEIL_D[1] - OEIL_G[1], OEIL_D[0] - OEIL_G[0]);
const ECART = Math.hypot(OEIL_D[0] - OEIL_G[0], OEIL_D[1] - OEIL_G[1]);
const longueur = (pts: V[]) =>
  pts
    .slice(1)
    .reduce(
      (n, p, i) => n + Math.hypot(p[0] - pts[i]![0], p[1] - pts[i]![1]),
      0,
    );
const LONG_LOGO = longueur(ETOILES);
/** Le chemin du serpent (le croquis de Franck) : la ligne du logo, puis le retour au sommet et la descente vers l'étoile de gauche. */
const SERPENT: V[] = [...ETOILES, ETOILES[0]!, ETOILES[4]!];
const LONG_QUEUE = longueur(ETOILES.slice(0, 5)); // du sommet à l'étoile de gauche, en passant par le visage
const LONG_RALLONGE = longueur([ETOILES[8]!, ETOILES[0]!, ETOILES[4]!]); // de la dernière étoile au sommet, puis à gauche
const CENTRE: V = [100, 110]; // un peu bas dans le cadre, pour laisser la place au reflet
const SOL = 184; // la ligne du sol, pour l'ombre et l'ancrage de la respiration
const MARGE = 1.3; // la toile déborde du cadre (pour le reflet) ; le halo, lui, est un dégradé CSS derrière
const VISAGE = 1.3; // le visage, un peu plus grand que les étoiles pour bien lire ses émotions

const BLEU = [53, 80, 255];
const BLANC = [255, 255, 255];
const NUIT = [10, 10, 10];

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** La courbe Metro : départ franc, arrivée très douce. */
const metro = (x: number) => 1 - (1 - x) ** 4;
const ease = (x: number) =>
  x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
const sortie = (x: number) => 1 - (1 - x) ** 3;
/** Très doux au départ et à l'arrivée (smootherstep). */
const doux = (x: number) =>
  x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10);
const ressort = (x: number) =>
  x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
const mix = (a: number[], b: number[], k: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i]! - v) * k)).join(",")})`;
const vers = (cur: number, cible: number, dt: number, vitesse: number) =>
  cur + (cible - cur) * (1 - Math.exp(-dt * vitesse));

/** Le contour aux coins arrondis, échantillonné en points (tracé partiel, remplissage, toucher). */
function contour(pts: V[], r: number): V[] {
  const out: V[] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i]!;
    const a = pts[(i - 1 + n) % n]!;
    const b = pts[(i + 1) % n]!;
    const da = Math.hypot(a[0] - p[0], a[1] - p[1]) || 1;
    const db = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1;
    const rr = Math.min(r, da / 2.3, db / 2.3);
    const s: V = [
      p[0] + ((a[0] - p[0]) * rr) / da,
      p[1] + ((a[1] - p[1]) * rr) / da,
    ];
    const e: V = [
      p[0] + ((b[0] - p[0]) * rr) / db,
      p[1] + ((b[1] - p[1]) * rr) / db,
    ];
    for (let k = 0; k <= 8; k++) {
      const t = k / 8;
      const m = 1 - t;
      out.push([
        m * m * s[0] + 2 * m * t * p[0] + t * t * e[0],
        m * m * s[1] + 2 * m * t * p[1] + t * t * e[1],
      ]);
    }
  }
  return out;
}

function dedans(poly: V[], x: number, y: number) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i]!;
    const [xj, yj] = poly[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      c = !c;
  }
  return c;
}

type Ressort = { x: number; y: number; vx: number; vy: number };

export function Teodor({
  humeur,
  onPret,
  className,
  teinte = BLEU,
  ouverture = true,
  coins = "etoiles",
  lave = false,
  matiere: styleInterieur = "auto",
  regard,
  reflet = true,
}: {
  humeur: Humeur;
  onPret?: () => void;
  className?: string;
  teinte?: number[];
  /** false : pas d'ouverture (logo, anneau), Teodor est là tout de suite */
  ouverture?: boolean;
  /** ronds : coins arrondis ; pointus : coins nets ; etoiles : coins nets avec les points du logo gardés */
  coins?: "ronds" | "pointus" | "etoiles";
  /** de la lave orange et rouge qui bouge lentement à l'intérieur (page d'erreur) */
  lave?: boolean;
  /** ce qui bouge à l'intérieur : auto (aurore en bleu, taches sinon), plasma (rose), lucioles (vert), paillettes (or) */
  matiere?: "auto" | "plasma" | "lucioles" | "paillettes";
  /** forcer son regard (repère du visage, environ -1.6 à 1.6) ; null = il suit le doigt */
  regard?: [number, number] | null;
  /** false : pas de reflet sur le sol (Teodor penché, logo) */
  reflet?: boolean;
}) {
  const toile = useRef<HTMLCanvasElement>(null);
  const cadre = useRef<HTMLDivElement>(null);
  const anneau = useRef<HTMLDivElement>(null);
  const halo = useRef<HTMLDivElement>(null);
  const pret = useRef(onPret);
  // l'humeur peut changer sans tout recommencer (il passe d'une expression à l'autre)
  const humeurActuelle = useRef(humeur);
  const teinteVoulue = useRef(teinte);
  const regardForce = useRef(regard);
  useEffect(() => {
    pret.current = onPret;
    humeurActuelle.current = humeur;
    teinteVoulue.current = teinte;
    regardForce.current = regard;
  }, [onPret, humeur, teinte, regard]);

  useEffect(() => {
    const c = toile.current;
    const z = cadre.current;
    const ctx = c?.getContext("2d");
    if (!c || !z || !ctx) return;
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let dpr = 1;
    // la pleine définition de l'écran, et une toile calée pile sur les pixels de l'écran
    // (sinon le navigateur la rééchantillonne d'un demi-pixel et elle paraît floue)
    const mesure = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      const cadre = z.getBoundingClientRect().width;
      const taille = Math.round(cadre * MARGE);
      const decal = Math.round((cadre - taille) / 2);
      c.style.width = `${taille}px`;
      c.style.height = `${taille}px`;
      c.style.left = `${decal}px`;
      c.style.top = `${decal}px`;
      c.style.transform = "none";
      const r = c.getBoundingClientRect();
      const fx = (((r.left * dpr) % 1) + 1) % 1;
      const fy = (((r.top * dpr) % 1) + 1) % 1;
      c.style.transform = `translate3d(${(-fx / dpr).toFixed(4)}px, ${(-fy / dpr).toFixed(4)}px, 0)`;
      c.width = Math.round(taille * dpr);
      c.height = Math.round(taille * dpr);
    };
    mesure();
    const ro = new ResizeObserver(mesure);
    ro.observe(z);
    window.addEventListener("resize", mesure);

    // ---- le temps de l'ouverture ----
    const debut = performance.now();
    let charge = document.readyState === "complete";
    const surCharge = () => (charge = true);
    window.addEventListener("load", surCharge, { once: true });
    // sans ouverture (ou mouvements réduits) : la transformation est déjà finie depuis longtemps
    let tDefait = calme || !ouverture ? -1000 : -1;
    let annonce = false;

    // ---- l'état de Teodor ----
    const e = {
      sourire: 0,
      bouche: 0,
      heureux: 0,
      triste: 0,
      grand: 0,
      rose: 0,
      frisson: 0,
      regard: 0,
      calin: 0,
      fache: 0,
      aie: 0,
      espoir: 0,
      mefiance: 0,
      penche: 0,
      ouvert: 1,
    };
    let clignement = 3;
    let clin = -1;
    let doubleClin = false;
    let paupiere = 0;
    let etatAvant = -1;
    const vit: Record<string, number> = {};
    let facheJusque = 0;
    let aieJusque = 0;
    let caresseA = -10;
    let heureuxJusque = 0;
    let calinX = 100;
    let calinY = 100;
    let corpsActuel: V[] = [];
    let echelle = 0.66;
    // le corps souple : un ressort par coin, et un pour le visage
    let ressorts: Ressort[] | null = null;
    const visageR: Ressort = { x: FACE[0], y: FACE[1], vx: 0, vy: 0 };
    // où regarde-t-il ? (un point du monde, ou rien)
    let cibleRegard: V | null = null;
    let regardX = 0;
    let regardY = 0;
    let espoirVers: V | null = null;
    // l'élan : quand on fait glisser les cartes, il se penche dans le sens du mouvement
    let elanCible = 0;
    let elan = 0;
    // de petits mouvements d'yeux (saccades), comme un vrai regard
    let saccadeX = 0;
    let saccadeY = 0;
    let prochaineSaccade = 0;
    // de temps en temps, un petit sautillement de bonne humeur

    // ---- le toucher ----
    let appui: {
      x: number;
      y: number;
      t: number;
      dist: number;
      px: number;
      py: number;
    } | null = null;
    let survol = 0;
    const versMonde = (cx: number, cy: number): V => {
      const r = z.getBoundingClientRect();
      const s = (r.width / 200) * echelle;
      return [
        CENTRE[0] + (cx - r.left - r.width / 2) / s,
        CENTRE[1] + (cy - r.top - r.height / 2) / s,
      ];
    };
    const surLui = (p: V) => {
      if (corpsActuel.length === 0) return false;
      if (dedans(corpsActuel, p[0], p[1])) return true;
      return corpsActuel.some(([x, y]) => Math.hypot(x - p[0], y - p[1]) < 9); // un doigt est large
    };
    const caresse = (p: V, now: number) => {
      caresseA = now;
      calinX = p[0];
      calinY = p[1];
      if (now < facheJusque) facheJusque = now; // une caresse le réconcilie
    };
    const tape = (p: V, now: number) => {
      facheJusque = now + 2600; // vexé, pas triste : il ne pleure jamais
      aieJusque = now + 420;
      heureuxJusque = 0;
      caresseA = -10;
      // le coup : il se tasse, puis rebondit en tremblotant
      ressorts?.forEach((r) => {
        const dx = r.x - p[0];
        const dy = r.y - p[1];
        const d = Math.hypot(dx, dy) || 1;
        const w = Math.exp(-(d * d) / (2 * 50 * 50));
        r.vx += (CENTRE[0] - r.x) * 2.2 + (dx / d) * 60 * w;
        r.vy += (CENTRE[1] - r.y) * 2.2 + 70 + (dy / d) * 60 * w;
      });
      visageR.vy += 90;
      try {
        navigator.vibrate?.(30);
      } catch {}
    };
    let derniereTape = 0;
    const commence = (x: number, y: number) => {
      const p = versMonde(x, y);
      if (!surLui(p)) return false;
      appui = {
        x: p[0],
        y: p[1],
        t: performance.now(),
        dist: 0,
        px: p[0],
        py: p[1],
      };
      return true;
    };
    const avance = (x: number, y: number) => {
      if (!appui) return false;
      const p = versMonde(x, y);
      appui.dist += Math.hypot(p[0] - appui.px, p[1] - appui.py);
      appui.px = p[0];
      appui.py = p[1];
      if (appui.dist > 24 && performance.now() - appui.t > 140)
        caresse(p, performance.now());
      return true;
    };
    // une tape : appui court, doigt presque immobile (un vrai doigt bouge toujours un peu)
    const finit = () => {
      const now = performance.now();
      if (
        appui &&
        appui.dist <= 24 &&
        now - appui.t < 700 &&
        now - derniereTape > 250
      ) {
        derniereTape = now;
        tape([appui.x, appui.y], now);
      }
      appui = null;
    };
    const bas = (ev: PointerEvent) => {
      if (!commence(ev.clientX, ev.clientY)) return;
      try {
        z.setPointerCapture(ev.pointerId);
      } catch {}
    };
    const bouge = (ev: PointerEvent) => {
      const p = versMonde(ev.clientX, ev.clientY);
      const now = performance.now();
      z.style.cursor = surLui(p) ? "grab" : "";
      if (avance(ev.clientX, ev.clientY)) return;
      // à la souris, sans cliquer : passer doucement sur lui est aussi une caresse
      if (ev.pointerType === "mouse" && surLui(p)) {
        survol += Math.min(12, Math.hypot(ev.movementX, ev.movementY)); // un grand saut de souris n'est pas une caresse
        if (survol > 160) caresse(p, now);
      } else survol = 0;
    };
    const haut = () => finit();
    // Safari peut annuler le geste au lieu de le finir : un appui court compte quand même
    const annule = () => finit();
    // en plus des « pointer events », les événements tactiles (certains téléphones ne donnent que ceux-là)
    const toucheDebut = (ev: TouchEvent) => {
      const t0 = ev.changedTouches[0];
      if (t0 && !appui) commence(t0.clientX, t0.clientY);
      if (appui) ev.preventDefault();
    };
    const toucheBouge = (ev: TouchEvent) => {
      const t0 = ev.changedTouches[0];
      if (t0) avance(t0.clientX, t0.clientY);
      if (appui) ev.preventDefault();
    };
    const toucheFin = () => finit();
    const quitte = () => (survol = 0);
    // il suit du regard le doigt ou la souris, partout sur la page
    let dernierGeste = 0;
    const regarde = (ev: PointerEvent) => {
      cibleRegard = versMonde(ev.clientX, ev.clientY);
      dernierGeste = performance.now();
    };
    const espoir = (ev: Event) => {
      const d = (ev as CustomEvent<{ x: number; y: number } | null>).detail;
      espoirVers = d ? versMonde(d.x, d.y) : null;
    };
    z.addEventListener("pointerdown", bas);
    z.addEventListener("pointermove", bouge);
    z.addEventListener("pointerup", haut);
    z.addEventListener("pointercancel", annule);
    z.addEventListener("pointerleave", quitte);
    z.addEventListener("touchstart", toucheDebut, { passive: false });
    z.addEventListener("touchmove", toucheBouge, { passive: false });
    z.addEventListener("touchend", toucheFin);
    z.addEventListener("touchcancel", toucheFin);
    window.addEventListener("pointermove", regarde, { passive: true });
    window.addEventListener("pointerdown", regarde, { passive: true });
    window.addEventListener("teodor-espoir", espoir);
    const surElan = (ev: Event) => {
      elanCible = clamp((ev as CustomEvent<number>).detail ?? 0, -1, 1);
    };
    window.addEventListener("teodor-elan", surElan);

    let avant = debut;
    let haloAvant = "";
    const couleur = [...teinteVoulue.current];
    let frame = 0;
    let visible = true;
    const vu = new IntersectionObserver(([en]) => {
      visible = !!en?.isIntersecting;
    });
    vu.observe(z);
    const dessine = () => {
      frame = requestAnimationFrame(dessine);
      if (!visible) {
        avant = performance.now();
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.04, (now - avant) / 1000);
      avant = now;
      const t = (now - debut) / 1000;
      const humeur = humeurActuelle.current;
      if (tDefait === -1 && t > 1.85 && (charge || t > 6)) tDefait = t;
      const tv = tDefait === -1 ? -1 : t - tDefait; // temps depuis le début de la transformation
      // la ligne du logo glisse comme un serpent : sa queue quitte le sommet et le visage,
      // sa tête remonte de la dernière étoile jusqu'au sommet puis redescend à gauche : le tour est fermé
      // 1. le serpent (le croquis de Franck) : la ligne glisse et ferme le tour
      // 1. comme avant : la ligne glisse en serpent et ferme le tour
      const pSerpent = tv < 0 ? 0 : ease(clamp(tv / 1.4));
      // 2. puis elle s'épaissit en devenant bleue (le bleu descend depuis le haut)
      const pEpais = doux(clamp((tv - 1.3) / 0.65));
      // 2. le tour devient bleu, en vague, étoile après étoile
      // 3. la ligne se colore depuis le haut : blanc, blanc bleuté, puis bleu
      const pBleu = clamp((tv - 1.3) / 0.65);
      // 3. il se déforme pour prendre la forme de Teodor (coins arrondis, étirement élastique)
      const pForme = clamp((tv - 1.95) / 0.6);
      const pRelie = pForme > 0 ? 1 : 0;
      const pCouleur = clamp((tv - 2.15) / 0.65); // 4. il se remplit de bleu
      const pVisage = clamp((tv - 2.4) / 0.85); // les étoiles du visage s'étirent en yeux et en bouche // les étoiles du visage deviennent les yeux et la bouche
      // 5. il se réveille : il s'étire en baillant, les yeux fermés, puis se détend et ouvre les yeux
      // l'étirement en trois temps : il monte lentement, tient un instant (avec un petit frisson d'effort), puis se relâche
      const etirementReveil = 0;
      const enReveil = false;
      const vivant = tv >= 3.25;
      const vie = vivant ? tv - 3.25 : -1; // temps depuis qu'il est « né »
      if (vie >= 0.35 && !annonce) {
        annonce = true;
        pret.current?.();
      }
      if (anneau.current)
        anneau.current.style.opacity = String(
          tv < 0 ? 1 : 1 - metro(clamp(tv / 0.35)),
        );

      const W = c.width;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, W, W);
      // il grandit en se formant, d'un seul mouvement
      echelle = 0.66 + 0.34 * doux(clamp(tv / 2.2));
      const s = (W / MARGE / 200) * echelle;
      ctx.setTransform(
        s,
        0,
        0,
        s,
        W / 2 - CENTRE[0] * s,
        W / 2 - CENTRE[1] * s,
      );
      ctx.lineCap = "round";
      ctx.lineJoin = coins === "ronds" ? "round" : "miter";

      // ===== 1. le logo se dessine ; puis ses points coulent en gouttes et se relient =====
      const bleu = couleur.map(Math.round);
      const HAUT_Y = 17.6;
      const BAS_Y = 176.5;
      // la couleur qui descend depuis le haut : blanc → blanc bleuté → bleu
      const BLEUTE = [205, 215, 255];
      const teinteA = (y: number) => {
        const front = HAUT_Y - 30 + doux(pBleu) * (BAS_Y - HAUT_Y + 80);
        const k = clamp((front - y) / 45);
        return k < 0.5
          ? mix(BLANC, BLEUTE, k * 2)
          : mix(BLEUTE, bleu, (k - 0.5) * 2);
      };
      const vague = (u: number) => doux(clamp(pBleu * 1.8 - u * 0.8));
      const RL = 2.2; // la demi-épaisseur de la ligne une fois épaissie
      if (pForme === 0) {
        const trace = calme ? 1 : ease(clamp((t - 0.2) / 1.6));
        const queue = pSerpent * LONG_QUEUE;
        const tete = trace * LONG_LOGO + pSerpent * LONG_RALLONGE;
        ctx.lineWidth = 1.8 + (2 * RL - 1.8) * pEpais;
        // la ligne, découpée en petits morceaux regroupés par couleur (le bleu descend du haut)
        const pinceaux = new Map<string, Path2D>();
        let parcouru = 0;
        for (let k = 0; k < SERPENT.length - 1; k++) {
          const a = SERPENT[k]!;
          const b = SERPENT[k + 1]!;
          const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
          const d0 = clamp((queue - parcouru) / L);
          const d1 = clamp((tete - parcouru) / L);
          parcouru += L;
          if (d1 <= d0) continue;
          const n =
            pBleu > 0 && pBleu < 1
              ? Math.max(1, Math.ceil(((d1 - d0) * L) / 2.5))
              : 1;
          for (let m = 0; m < n; m++) {
            const u0 = d0 + ((d1 - d0) * m) / n;
            const u1 = d0 + ((d1 - d0) * (m + 1)) / n;
            const x0 = a[0] + (b[0] - a[0]) * u0;
            const y0 = a[1] + (b[1] - a[1]) * u0;
            const x1 = a[0] + (b[0] - a[0]) * u1;
            const y1 = a[1] + (b[1] - a[1]) * u1;
            const c = pBleu > 0 ? teinteA((y0 + y1) / 2) : "#fff";
            let p = pinceaux.get(c);
            if (!p) pinceaux.set(c, (p = new Path2D()));
            p.moveTo(x0, y0);
            p.lineTo(x1, y1);
          }
        }
        // les points du tour restent entiers, SOUS la ligne : elle grossit jusqu'à les recouvrir
        if (tv >= 0) {
          CORPS.forEach((i) => {
            const P = ETOILES[i]!;
            const demi = ctx.lineWidth / 2;
            const r =
              coins === "etoiles" ? 4 : Math.max(demi, 4 - (4 - RL) * pEpais);
            ctx.fillStyle = pBleu > 0 ? teinteA(P[1]) : "#fff";
            ctx.beginPath();
            ctx.arc(P[0], P[1], r, 0, Math.PI * 2);
            ctx.fill();
          });
        }
        pinceaux.forEach((p, c) => {
          ctx.strokeStyle = c;
          ctx.stroke(p);
        });
      }

      // ===== l'humeur et les réactions =====
      const fache = now < facheJusque;
      const aie = now < aieJusque;
      const caressé = now - caresseA < 650;
      if (caressé) heureuxJusque = now + 1400;
      const content = now < heureuxJusque;
      const fete = false;
      const reveil = vivant && vie < 0.5;
      const cible = {
        sourire: 0,
        bouche: 0,
        heureux: 0,
        triste: 0,
        grand: 0,
        rose: 0,
        frisson: 0,
        regard: 0,
        calin: 0,
        fache: 0,
        aie: 0,
        espoir: 0,
        mefiance: 0,
        penche: 0,
      };
      if (humeur === "joie")
        Object.assign(cible, { sourire: 0.8, bouche: 0.12, rose: 0.3 });
      else if (humeur === "triste")
        // fatigué et triste : les paupières lourdes tombent, le coin intérieur remonte, la bouche à l'envers, la tête basse
        Object.assign(cible, { sourire: -0.6, triste: 1.35, penche: 0.3, regard: 0.4 });
      else if (humeur === "ravi")
        // très heureux : les yeux en croissant, un grand sourire, les joues roses
        Object.assign(cible, { sourire: 1, bouche: 0.25, heureux: 1, rose: 0.85 });
      else if (humeur === "pensif") {
        // il réfléchit : regarde en l'air sur le côté, la tête penchée, la bouche en coin
        Object.assign(cible, {
          sourire: -0.05,
          mefiance: 0.25,
          penche: 0.7,
          regard: -0.9,
        });
      } else if (humeur === "surpris") {
        // étonné : grands yeux, bouche en « o »
        Object.assign(cible, {
          sourire: 0,
          bouche: 0.7,
          grand: 1,
          penche: -0.2,
        });
      } else if (humeur === "non") {
        // « Dommage. » : déçu mais ferme, il secoue la tête (voir plus bas)
        Object.assign(cible, { sourire: -0.45, triste: 0.35, mefiance: 0.25 });
      } else {
        // curieux mais méfiant : il plisse un œil, te surveille du coin de l'œil, puis la curiosité
        // l'emporte (yeux grands ouverts, tête penchée, petite bouche en « o »), puis il se méfie à nouveau
        const cycle = 7.5;
        const k = vivant ? (vie % cycle) / cycle : 0;
        const tour = vivant ? Math.floor(vie / cycle) : 0;
        const surveille = now - dernierGeste < 2500;
        if (k < 0.62 || surveille) {
          const coinDoeil = surveille
            ? 0
            : Math.sin(t * 0.55) * 0.8 + (Math.sin(t * 0.21) > 0.7 ? 0.4 : 0);
          Object.assign(cible, {
            sourire: -0.18,
            mefiance: surveille ? 0.9 : 0.72,
            regard: coinDoeil,
            penche: surveille ? 0.25 : 0,
          });
        } else {
          Object.assign(cible, {
            sourire: 0.05,
            bouche: 0.32,
            grand: 0.65,
            mefiance: 0,
            penche: tour % 2 ? -1 : 1,
          });
        }
        if (espoirVers)
          Object.assign(cible, {
            sourire: 0.3,
            bouche: 0.1,
            grand: 0.8,
            mefiance: 0,
            penche: 0.6,
            regard: 0,
            espoir: 1,
          });
      }
      if (fete)
        Object.assign(cible, {
          sourire: 1,
          bouche: 0.8,
          heureux: vie < 1.5 ? 1 : 0,
          rose: 0.7,
        });
      if (content)
        Object.assign(cible, {
          sourire: 1,
          bouche: 0.1,
          heureux: 1,
          triste: 0,
          grand: 0,
          rose: 1,
          frisson: 0,
          regard: 0,
          calin: caressé ? 1 : 0,
          espoir: 0,
          mefiance: 0,
          penche: 0,
        });
      // vexé : les yeux froncés, la bouche pincée, il détourne le regard (il ne pleure pas)
      if (fache)
        Object.assign(cible, {
          sourire: -0.45,
          bouche: 0,
          heureux: 0,
          triste: 0,
          grand: 0,
          rose: 0,
          frisson: 0,
          regard: 1.1,
          calin: 0,
          fache: 1,
          espoir: 0,
          mefiance: 0,
          penche: 0,
        });
      if (aie) Object.assign(cible, { aie: 1, sourire: -0.6, bouche: 0.3 });
      if (enReveil) {
        const baille = Math.sin(Math.PI * clamp((tv - 3.15) / 1.55));
        Object.assign(cible, {
          sourire: 0.3 * (1 - baille),
          bouche: 1.05 * baille,
          heureux: 0,
          triste: 0,
          grand: 0,
          rose: 0.25 * baille,
          frisson: 0,
          regard: 0,
          mefiance: 0,
          penche: 0.35 * baille,
        });
      } else if (!vivant || reveil)
        Object.assign(cible, {
          sourire: reveil ? 0.35 : 0.2,
          bouche: 0,
          heureux: 0,
          triste: 0,
          grand: 0,
          rose: 0,
          frisson: 0,
          regard: 0,
          mefiance: 0,
          penche: 0,
        });
      (Object.keys(cible) as (keyof typeof cible)[]).forEach((k) => {
        // raideur : vite pour le sursaut, lent pour le câlin, naturel pour le reste
        const raid =
          k === "aie"
            ? 520
            : k === "regard"
              ? 160
              : k === "calin"
                ? 45
                : k === "rose"
                  ? 30
                  : k === "penche"
                    ? 40
                    : 70;
        const n = Math.max(1, Math.ceil(dt / (1 / 240)));
        const h = dt / n;
        let v = vit[k] ?? 0;
        for (let m = 0; m < n; m++) {
          v += ((cible[k] - e[k]) * raid - 2 * Math.sqrt(raid) * v) * h;
          e[k] += v * h;
        }
        vit[k] = v;
      });
      // quand l'humeur change, il cligne (comme nous)
      const etat =
        (fache ? 3 : aie ? 4 : content ? 2 : fete ? 1 : 0) * 10 +
        ["joie", "curieux", "non", "pensif", "surpris", "triste", "ravi"].indexOf(humeur);
      if (etat !== etatAvant) {
        if (etatAvant >= 0 && clignement > 0.25) clignement = 0.12;
        // il réagit avec tout le corps : la pointe s'élance, la base se tasse un peu
        if (etatAvant >= 0 && vivant && ressorts) {
          ressorts.forEach((r, k) => {
            r.vy += k === 0 ? -95 : 18;
          });
          visageR.vy -= 45;
        }
        etatAvant = etat;
      }
      // l'élan des cartes retombe doucement
      elanCible *= Math.exp(-dt * 5);
      elan = vers(elan, elanCible, dt, 10);
      // le clignement : la paupière tombe vite (70 ms), reste un instant, remonte plus lentement
      clignement -= dt;
      if (clignement < 0 && clin < 0) {
        clin = 0;
        clignement = 2.4 + Math.random() * 3.4;
        doubleClin = Math.random() < 0.18;
      }
      if (clin >= 0) {
        clin += dt;
        const dure = doubleClin ? 0.5 : 0.25;
        const k = doubleClin && clin > 0.25 ? clin - 0.25 : clin;
        paupiere =
          k < 0.07
            ? (k / 0.07) ** 2
            : k < 0.1
              ? 1
              : 1 - sortie(clamp((k - 0.1) / 0.14));
        if (clin > dure) {
          clin = -1;
          paupiere = 0;
        }
      }
      // le réveil : les yeux restent fermés, s'entrouvrent, se referment, puis s'ouvrent grand
      // « non » de la tête : deux allers-retours en 1,2 s, puis une pause d'1,3 s
      let non = 0;
      if (humeur === "non" && vivant && !fache && !content) {
        const k = (vie % 2.5) / 1.2;
        if (k < 1) non = Math.sin(k * Math.PI * 4) * Math.sin(k * Math.PI);
      }
      // le regard : vers le bouton d'espoir, sinon vers le doigt s'il a bougé récemment
      let lx = 0;
      let ly = 0;
      const vise =
        espoirVers ?? (now - dernierGeste < 2500 ? cibleRegard : null);
      if (regardForce.current && vivant) {
        lx = regardForce.current[0];
        ly = regardForce.current[1];
      } else if (vise && vivant && e.heureux < 0.5) {
        const dx = vise[0] - visageR.x;
        const dy = vise[1] - visageR.y;
        const d = Math.hypot(dx, dy) || 1;
        const f = Math.min(1, d / 70);
        // dans le repère du visage
        lx = ((dx * Math.cos(-ANGLE) - dy * Math.sin(-ANGLE)) / d) * 1.6 * f;
        ly = ((dx * Math.sin(-ANGLE) + dy * Math.cos(-ANGLE)) / d) * 1.3 * f;
      }
      if (now > prochaineSaccade) {
        prochaineSaccade = now + 500 + Math.random() * 1500;
        saccadeX = (Math.random() - 0.5) * 0.7;
        saccadeY = (Math.random() - 0.5) * 0.5;
      }
      // les yeux vont vite vers leur cible (comme de vrais yeux), le reste suit plus lentement
      regardX = vers(
        regardX,
        lx +
          e.regard * 1.3 +
          non * 1.8 +
          saccadeX * (vise ? 0.3 : 1) -
          elan * 1.2,
        dt,
        11,
      );
      regardY = vers(regardY, ly + saccadeY * (vise ? 0.3 : 1), dt, 11);

      // le petit saut de joie (deux fois)
      const saut = 0;

      // ===== les étoiles du tour et la respiration =====
      const souffle = calme ? 0 : Math.sin((t * 2 * Math.PI) / 3.6);
      const tremble = (k: number) =>
        Math.sin(t * 37 + k * 1.7) * 0.55 + Math.sin(t * 23 + k * 2.9) * 0.45;
      const eveil = vivant ? ease(clamp(vie / 1.5)) : 0;
      const cibleCorps = (p: V, k: number): V => {
        // il respire depuis le sol : en inspirant il s'étire vers le haut, en expirant il s'élargit
        const inspire = 0.028 * souffle;
        let x =
          CENTRE[0] +
          (p[0] - CENTRE[0]) * (1 - inspire * 0.45) +
          0.6 * Math.sin(t * 1.7 + k * 1.3);
        // le réveil : un long étirement vers le haut, puis il se relâche (une seule courbe douce, sans rebond)
        const etirement = etirementReveil;
        const haut0 = clamp((SOL - p[1]) / 160);
        let y = SOL + (p[1] - SOL) * (1 + inspire + 0.14 * etirement);
        x =
          CENTRE[0] +
          (x - CENTRE[0]) * (1 - 0.07 * etirement) +
          5 * etirement * haut0;
        x += e.frisson * 0.9 * tremble(k);
        y += e.frisson * 0.6 * tremble(k + 4) + saut;
        if (k === 0) x += e.penche * 4.5 + non * 6; // la pointe suit la tête
        // il se penche légèrement vers le doigt qu'il regarde, et dans le sens des cartes qu'on fait glisser
        const haut = clamp((SOL - p[1]) / 160);
        if (vise && vivant)
          x += clamp((vise[0] - CENTRE[0]) / 120, -1, 1) * 3.2 * haut;
        x -= elan * 14 * haut;
        y += Math.abs(elan) * 3 * haut;
        // le câlin : il se penche et ses coins viennent entourer le doigt
        if (e.calin > 0.001) {
          const dx = calinX - x;
          const dy = calinY - y;
          const w = Math.exp(-(dx * dx + dy * dy) / (2 * 55 * 55));
          x +=
            dx * (0.24 * w + 0.05) * e.calin + Math.sin(t * 18) * 0.3 * e.calin;
          y += dy * (0.24 * w + 0.05) * e.calin;
        }
        // avant d'être vivant : pile sur les étoiles du logo (aucun saut entre le dessin et Teodor)
        return [p[0] + (x - p[0]) * eveil, p[1] + (y - p[1]) * eveil];
      };
      const cibles = CORPS.map((i) => cibleCorps(ETOILES[i]!, i));
      if (!ressorts)
        ressorts = cibles.map(([x, y]) => ({ x, y, vx: 0, vy: 0 }));
      // les ressorts : raides au début (la forme doit rester exacte), souples une fois vivant
      const souple = eveil;
      const raideur = 900 + (230 - 900) * souple;
      const amorti = 60 + (13 - 60) * souple;
      for (let pas = 0; pas < 2; pas++) {
        const h = dt / 2;
        ressorts.forEach((r, i) => {
          const [tx, ty] = cibles[i]!;
          r.vx += ((tx - r.x) * raideur - r.vx * amorti) * h;
          r.vy += ((ty - r.y) * raideur - r.vy * amorti) * h;
          r.x += r.vx * h;
          r.y += r.vy * h;
        });
        const [vx0, vy0] = cibleCorps(FACE, 1.5);
        const fx0 = vx0 + e.penche * 2.2 + non * 3.6;
        visageR.vx +=
          ((fx0 - visageR.x) * raideur * 0.8 - visageR.vx * amorti) * h;
        visageR.vy +=
          ((vy0 - visageR.y) * raideur * 0.8 - visageR.vy * amorti) * h;
        visageR.x += visageR.vx * h;
        visageR.y += visageR.vy * h;
      }
      const pts: V[] = ressorts.map((r) => [r.x, r.y]);
      let tour = contour(pts, coins === "ronds" ? 12 : 0);
      if (pForme < 1) {
        // les coins s'arrondissent doucement
        const k = ease(pForme);
        const anguleux = contour(pts, 0);
        tour = tour.map(([x, y], i) => {
          const [ax, ay] = anguleux[i]!;
          return [ax + (x - ax) * k, ay + (y - ay) * k] as V;
        });
      }
      corpsActuel = tour;
      // sa couleur glisse en douceur vers celle qu'on lui demande
      for (let i = 0; i < 3; i++)
        couleur[i] = vers(couleur[i]!, teinteVoulue.current[i]!, dt, 6);
      const teinte = couleur.map(Math.round);
      const couleurCorps = mix(BLANC, teinte, tv < 0 ? 0 : vague(1));
      void vague;
      const couleurVisage = mix(BLANC, NUIT, pCouleur);
      const chemin = () => {
        ctx.beginPath();
        tour.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
      };

      // le halo : un dégradé CSS derrière la toile ; on ne touche au style que quand ça change
      const haloCle = `${teinte.join(",")}|${pCouleur > 0 ? 1 : 0}`;
      if (haloCle !== haloAvant && halo.current) {
        haloAvant = haloCle;
        halo.current.style.setProperty("--halo", teinte.join(","));
        halo.current.style.opacity = pCouleur > 0 ? "1" : "0";
      }

      // le reflet sur un sol brillant : Teodor à l'envers, qui s'efface en s'éloignant du sol.
      // Quand il saute, son reflet s'éloigne.
      if (pCouleur > 0 && reflet) {
        // le sol est là où il pose son point le plus bas (sans compter le saut)
        const MIROIR = tour.reduce((m, [, y]) => Math.max(m, y), 0) - saut;
        ctx.save();
        ctx.beginPath();
        ctx.rect(-50, MIROIR, 300, 60);
        ctx.clip();
        const fondu = ctx.createLinearGradient(0, MIROIR, 0, MIROIR + 32);
        fondu.addColorStop(
          0,
          `rgba(${teinte.join(",")},${0.34 * metro(pCouleur)})`,
        );
        fondu.addColorStop(
          0.35,
          `rgba(${teinte.join(",")},${0.12 * metro(pCouleur)})`,
        );
        fondu.addColorStop(1, `rgba(${teinte.join(",")},0)`);
        ctx.fillStyle = fondu;
        ctx.beginPath();
        tour.forEach(([x, y], i) =>
          i ? ctx.lineTo(x, 2 * MIROIR - y) : ctx.moveTo(x, 2 * MIROIR - y),
        );
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // ===== 3. le tour s'arrondit, le bleu apparaît =====
      // la matière intérieure (servira aussi au contour et aux points : tout se fond ensemble)
      let matiere: CanvasGradient | null = null;
      if (pRelie > 0) {
        if (pCouleur > 0) {
          ctx.globalAlpha = doux(pCouleur);
          {
            // toujours vivant à l'intérieur : un cœur clair qui se promène lentement, et des taches qui flottent
            // (lave : orange et rouge ; sinon : sa couleur, avec du blanc bleuté et une teinte plus profonde)
            const clair = lave ? "#ffb347" : mix(teinte, BLANC, 0.55);
            const fonce = lave ? "#c3121c" : mix(teinte, [0, 0, 40], 0.35);
            const rgba = (c: string, a: number) =>
              c.replace("rgb(", "rgba(").replace(")", `,${a})`);
            const lx = 100 + 32 * Math.sin(t * 0.55);
            const ly = 100 + 30 * Math.cos(t * 0.43);
            const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 150);
            g.addColorStop(0, clair);
            g.addColorStop(0.45, lave ? "#ff5a1f" : mix(teinte, teinte, 1));
            g.addColorStop(1, fonce);
            matiere = g;
            ctx.fillStyle = g;
            chemin();
            ctx.fill();
            ctx.save();
            chemin();
            ctx.clip();
            const tache = (x: number, y: number, r: number, c: string) => {
              const gt = ctx.createRadialGradient(x, y, 0, x, y, r);
              gt.addColorStop(0, c);
              gt.addColorStop(1, c.replace(/[\d.]+\)$/, "0)"));
              ctx.fillStyle = gt;
              ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
            };
            // Teodor bleu : une aurore boréale (des voiles turquoise, lavande et bleu clair qui ondulent)
            const bleuAurore =
              !lave && styleInterieur === "auto" && teinte[2]! > 200 && teinte[0]! < 100 && teinte[1]! < 120;
            if (styleInterieur === "plasma") {
              // plasma rose : des bulles rose, lilas et blanc qui se mélangent
              (
                [
                  ["255,154,216", 0.5, 34],
                  ["201,160,255", 0.5, 30],
                  ["255,95,176", 0.45, 32],
                  ["243,224,255", 0.45, 26],
                ] as const
              ).forEach(([c, a, r], i) =>
                tache(100 + 50 * Math.sin(t * (0.5 + i * 0.13) + i * 2), 100 + 45 * Math.cos(t * (0.6 + i * 0.11) + i), r + 14, `rgba(${c},${a})`),
              );
            } else if (styleInterieur === "lucioles") {
              // lucioles : de petites lumières qui flottent et clignotent
              tache(100 + 20 * Math.sin(t * 0.4), 110, 70, rgba(fonce, 0.35));
              for (let i = 0; i < 10; i++) {
                const a = Math.max(0, Math.sin(t * 2 + i * 1.7));
                const x = 40 + ((i * 41) % 130) + 10 * Math.sin(t * 1.3 + i);
                const y = 40 + ((i * 29) % 140) + 10 * Math.cos(t + i);
                tache(x, y, 7, `rgba(216,255,176,${(0.15 + 0.6 * a).toFixed(3)})`);
                ctx.fillStyle = `rgba(240,255,220,${(0.2 + 0.8 * a).toFixed(3)})`;
                ctx.beginPath();
                ctx.arc(x, y, 1.6, 0, Math.PI * 2);
                ctx.fill();
              }
            } else if (styleInterieur === "paillettes") {
              // paillettes : de petits éclats blancs qui scintillent dans l'or
              tache(80 + 30 * Math.sin(t * 0.5), 90 + 20 * Math.cos(t * 0.4), 60, "rgba(255,251,230,0.45)");
              for (let i = 0; i < 18; i++) {
                const a = Math.max(0, Math.sin(t * 3 + i * 1.3));
                if (a < 0.05) continue;
                const x = 30 + ((i * 53) % 150);
                const y = 30 + ((i * 37) % 160);
                const r = (1 + (i % 3) * 0.6) * (0.6 + 0.4 * a);
                ctx.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
                ctx.beginPath();
                ctx.moveTo(x, y - r * 2.4);
                ctx.lineTo(x + r * 0.6, y - r * 0.6);
                ctx.lineTo(x + r * 2.4, y);
                ctx.lineTo(x + r * 0.6, y + r * 0.6);
                ctx.lineTo(x, y + r * 2.4);
                ctx.lineTo(x - r * 0.6, y + r * 0.6);
                ctx.lineTo(x - r * 2.4, y);
                ctx.lineTo(x - r * 0.6, y - r * 0.6);
                ctx.fill();
              }
            } else if (bleuAurore) {
              ctx.fillStyle = "rgba(22,30,140,0.45)";
              ctx.fillRect(-20, -20, 240, 240);
              const voiles: [string, number][] = [
                ["159,232,255", 0],
                ["201,184,255", 1],
                ["127,168,255", 2],
              ];
              ctx.lineCap = "round";
              voiles.forEach(([c, i]) => {
                const y0 = 60 + i * 40;
                ctx.beginPath();
                ctx.moveTo(-20, y0 + 14 * Math.sin(t * 0.5 + i));
                ctx.bezierCurveTo(
                  40,
                  y0 - 30 + 20 * Math.cos(t * 0.6 + i),
                  120,
                  y0 + 50 - i * 10 + 20 * Math.sin(t * 0.45 + i),
                  220,
                  y0 - 10 + 18 * Math.cos(t * 0.5 + i * 2),
                );
                // un voile doux : plusieurs passes de plus en plus fines (flou sans filtre, fluide sur iPhone)
                Array.from({ length: 14 }, (_, n) => [44 - n * 3, 0.035] as const).forEach(([w, al]) => {
                  ctx.strokeStyle = `rgba(${c},${al})`;
                  ctx.lineWidth = w!;
                  ctx.stroke();
                });
              });
            } else {
              tache(
                80 + 42 * Math.sin(t * 0.71),
                125 + 32 * Math.cos(t * 0.53),
                52,
                lave
                  ? "rgba(255,210,122,0.5)"
                  : rgba(mix(teinte, BLANC, 0.75), 0.42),
              );
              tache(
                140 + 24 * Math.cos(t * 0.62),
                72 + 32 * Math.sin(t * 0.48),
                46,
                lave ? "rgba(255,42,42,0.55)" : rgba(fonce, 0.45),
              );
              tache(
                110 + 30 * Math.cos(t * 0.37 + 2),
                150 + 18 * Math.sin(t * 0.66),
                40,
                lave
                  ? "rgba(255,140,40,0.45)"
                  : rgba(mix(teinte, BLANC, 0.35), 0.4),
              );
            }
            ctx.restore();
          }
          ctx.globalAlpha = 1;
        }
        // le contour : d'abord sa couleur pleine, puis il se fond dans la matière intérieure
        ctx.lineWidth = 2 * RL + (3.6 - 2 * RL) * doux(pForme);
        const fusion = matiere ? doux(pCouleur) : 0;
        ctx.strokeStyle = couleurCorps;
        ctx.globalAlpha = pRelie * (1 - fusion);
        chemin();
        ctx.stroke();
        if (matiere && fusion > 0) {
          ctx.strokeStyle = matiere;
          ctx.globalAlpha = pRelie * fusion;
          chemin();
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      // les ronds du logo : ils apparaissent, puis fondent dans Teodor
      ETOILES.forEach((p, i) => {
        const apparu = calme
          ? 1
          : ressort(clamp((t - 0.2 - RONDS[i]![2] * 1.6) / 0.45));
        const visage = i >= 1 && i <= 3;
        // les étoiles du tour fondent dans le corps, celles du visage deviennent les yeux et la bouche
        if (visage && pVisage > 0) return;
        if (!visage && tv >= 0) return; // dessinées sous la ligne (voir plus haut)
        const fond = 0;
        const v = 0;
        const bat = visage ? 1 : 1 + 0.45 * Math.sin(Math.PI * v); // elle bat quand la vague la traverse
        const r = 4 * apparu * (1 - 0.6 * fond) * bat;
        if (r <= 0.05 || fond >= 1) return;
        ctx.globalAlpha = 1 - fond;
        ctx.fillStyle = visage || pBleu <= 0 ? "#fff" : teinteA(p[1]);
        ctx.beginPath();
        ctx.arc(p[0], p[1], r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      // les points du logo gardés aux coins (variante « etoiles »)
      if (coins === "etoiles" && tv >= 0 && pForme > 0) {
        const fusion = matiere ? doux(pCouleur) : 0;
        pts.forEach(([x, y]) => {
          ctx.fillStyle = couleurCorps;
          ctx.globalAlpha = 1 - fusion;
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
          if (matiere && fusion > 0) {
            ctx.fillStyle = matiere;
            ctx.globalAlpha = fusion;
            ctx.fill();
          }
        });
        ctx.globalAlpha = 1;
      }

      // ===== le visage =====
      if (pVisage > 0) {
        // la naissance du visage : chaque étoile s'étire (comme une goutte) jusqu'à sa forme
        const k = pVisage;
        const m = k * k * k * (k * (k * 6 - 15) + 10); // la position et la forme, très douces
        const etire = Math.sin(Math.PI * k) ** 2 * 0.55; // un étirement léger, fort au milieu puis relâché
        // l'encre : un noir qui naît au cœur de chaque étoile blanche et grandit jusqu'à la remplir (pas de gris)
        const fondu = (x: number) => x * x * x * (x * (x * 6 - 15) + 10); // très doux au départ et à l'arrivée
        const encre = mix(BLANC, NUIT, fondu(clamp((k - 0.15) / 0.75)));
        const R0 = 4 / VISAGE; // le rayon d'une étoile dans le repère du visage
        const apparition = 1;
        const fx = visageR.x;
        const fy = visageR.y;
        ctx.save();
        ctx.translate(fx, fy);
        ctx.rotate(ANGLE + e.penche * 0.2);
        const sv = VISAGE;
        ctx.scale(sv, sv);
        ctx.globalAlpha = apparition;
        const yeux: [number, number][] = [
          [-ECART / 2, 1],
          [ECART / 2, -1],
        ];
        // fermeture totale de l'œil : clignement, sursaut
        const ferme = clamp(Math.max(paupiere, e.aie, 0));
        yeux.forEach(([ox0, cote]) => {
          // depuis l'étoile (plus près du centre) jusqu'à la place de l'œil
          const ox = (ox0 / VISAGE) * (1 - m) + ox0 * m;
          const rx =
            (R0 + (3.5 * (1 + 0.12 * e.grand) - R0) * m) * (1 - 0.2 * etire);
          const ry =
            (R0 + (4.3 * (1 + 0.16 * e.grand) - R0) * m) * (1 + 0.32 * etire);
          ctx.save();
          ctx.translate(ox + regardX * 0.4 * m, regardY * 0.3 * m);
          // la paupière du haut : elle descend pour cligner, et penche quand il est triste
          // triste : le coin intérieur remonte ; vexé : il descend (les yeux froncés)
          const pente = e.triste * 1.4 - e.fache * 1.9;
          const haut =
            -ry -
            0.6 +
            e.triste * 1.8 +
            e.fache * 1.6 +
            e.mefiance * ry * (cote > 0 ? 1 : 0.55) +
            ferme * (2 * ry + 0.6); // méfiant : un œil plus plissé que l'autre
          // la joue du bas : elle remonte quand il sourit des yeux (yeux en croissant)
          ctx.beginPath();
          ctx.moveTo(-9, 12);
          ctx.lineTo(9, 12);
          ctx.lineTo(9, haut - pente * cote);
          ctx.lineTo(-9, haut + pente * cote);
          ctx.closePath();
          ctx.clip();
          // sourire des yeux : la joue remonte et ne laisse qu'un croissant (on découpe l'œil,
          // on ne peint plus par-dessus : ça marche sur n'importe quel fond, même la lave)
          if (e.heureux > 0.01) {
            ctx.beginPath();
            ctx.rect(-12, -12, 24, 26);
            ctx.ellipse(
              0,
              ry * (2.25 - 1.75 * e.heureux),
              rx * 1.5,
              ry * 1.25,
              0,
              0,
              Math.PI * 2,
            );
            ctx.clip("evenodd");
          }
          ctx.fillStyle = encre;
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
          // la pupille brillante bouge avec le regard (elle apparaît à la fin de l'étirement)
          ctx.fillStyle = lave ? "rgba(255,225,190,.9)" : couleurCorps;
          ctx.beginPath();
          ctx.arc(
            -1.1 + regardX * 0.9,
            -1.6 + regardY * 0.8,
            (1 + 0.4 * e.grand + 0.3 * e.espoir) *
              metro(clamp((k - 0.55) / 0.45)),
            0,
            Math.PI * 2,
          );
          ctx.fill();
          if (e.espoir > 0.3) {
            ctx.beginPath();
            ctx.arc(
              1.2 + regardX * 0.9,
              1.2 + regardY * 0.8,
              0.5 * e.espoir,
              0,
              Math.PI * 2,
            );
            ctx.fill();
          }
          ctx.restore();
          // œil fermé : un trait fin et courbe à la place (il apparaît à la fin de la fermeture)
          const trait = clamp((ferme - 0.75) / 0.25);
          if (trait > 0) {
            ctx.save();
            ctx.translate(ox, 0);
            ctx.strokeStyle = couleurVisage;
            ctx.lineWidth = 1.7;
            ctx.globalAlpha = apparition * trait;
            ctx.beginPath();
            if (e.aie > 0.5) {
              // le sursaut : > <, les yeux plissés fort
              ctx.moveTo(-2.6 * cote, -2.6);
              ctx.lineTo(2.2 * cote, 0);
              ctx.lineTo(-2.6 * cote, 2.6);
            } else {
              ctx.moveTo(-rx, ry * 0.25);
              ctx.quadraticCurveTo(
                0,
                ry * 0.25 + 2.2 - 3.4 * e.heureux,
                rx,
                ry * 0.25,
              );
            }
            ctx.stroke();
            ctx.restore();
            ctx.globalAlpha = apparition;
          }
        });
        // joues roses
        if (e.rose > 0.02) {
          ctx.fillStyle = `rgba(255,122,184,${0.55 * clamp(e.rose) * pCouleur * m})`;
          [-1, 1].forEach((k) => {
            ctx.beginPath();
            ctx.ellipse(
              k * (ECART / 2 + 2.6),
              5.6 - 0.8 * e.heureux,
              2.6,
              1.4,
              0,
              0,
              Math.PI * 2,
            );
            ctx.fill();
          });
        }
        // la bouche : l'étoile s'étire en trait, puis le trait se courbe en sourire
        const bx =
          ((BOUCHE[0] - FACE[0]) * Math.cos(-ANGLE) -
            (BOUCHE[1] - FACE[1]) * Math.sin(-ANGLE)) /
          VISAGE;
        const by =
          ((BOUCHE[0] - FACE[0]) * Math.sin(-ANGLE) +
            (BOUCHE[1] - FACE[1]) * Math.cos(-ANGLE)) /
          VISAGE;
        const mx0 = bx * VISAGE * 0.3 + regardX * 0.25 + e.mefiance * 1.1;
        const mx = bx * (1 - m) + mx0 * m;
        const mw =
          7.4 *
          (1 - 0.15 * e.triste) *
          (1 + 0.15 * e.heureux) *
          (1 - 0.25 * e.aie) *
          (1 - 0.3 * e.fache) *
          m;
        const my = by * (1 - m) + (8.4 + regardY * 0.2) * m;
        const courbe = e.sourire * 4.2 * m * m; // la courbe arrive en douceur, à la fin
        const ouv = clamp(e.bouche, 0, 1.2) * 5.5 * m * m;
        const bout = my - courbe * 0.25;
        // vers le bas quand il sourit ou s'étonne, vers le haut quand il fait la moue : un passage doux entre les deux
        const sensOuverture =
          -0.8 + 1.8 * doux(clamp((e.sourire + 0.6) / 0.45));
        const epais = 2 * R0 + (3.1 - 2 * R0) * m;
        ctx.lineJoin = "round"; // la bouche fait l'aller-retour : des jonctions rondes, sinon elle paraît coupée
        const bouche = () => {
          ctx.beginPath();
          ctx.moveTo(mx - mw / 2, bout);
          ctx.quadraticCurveTo(
            mx + e.mefiance * 1.6,
            my + courbe,
            mx + mw / 2,
            bout - e.mefiance * 0.8,
          ); // une moue en coin quand il se méfie
          ctx.quadraticCurveTo(
            mx + e.mefiance * 1.6,
            my + courbe + ouv * sensOuverture,
            mx - mw / 2,
            bout,
          );
        };
        ctx.strokeStyle = encre;
        ctx.fillStyle = encre;
        ctx.lineWidth = epais;
        bouche();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    };
    frame = requestAnimationFrame(dessine);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      vu.disconnect();
      window.removeEventListener("resize", mesure);
      window.removeEventListener("load", surCharge);
      window.removeEventListener("pointermove", regarde);
      window.removeEventListener("pointerdown", regarde);
      window.removeEventListener("teodor-espoir", espoir);
      window.removeEventListener("teodor-elan", surElan);
      z.removeEventListener("pointerdown", bas);
      z.removeEventListener("pointermove", bouge);
      z.removeEventListener("pointerup", haut);
      z.removeEventListener("pointercancel", annule);
      z.removeEventListener("pointerleave", quitte);
      z.removeEventListener("touchstart", toucheDebut);
      z.removeEventListener("touchmove", toucheBouge);
      z.removeEventListener("touchend", toucheFin);
      z.removeEventListener("touchcancel", toucheFin);
    };
  }, [ouverture, coins, lave, styleInterieur, reflet]);

  return (
    <div
      ref={cadre}
      className={["teodor", className].filter(Boolean).join(" ")}
    >
      <div ref={halo} className="teodor-halo" aria-hidden="true" />
      <canvas
        ref={toile}
        className="teodor-toile"
        role="img"
        aria-label="Teodor"
      />
      <div ref={anneau} className="teodor-anneau" aria-hidden="true">
        <AnneauPS2 taille={88} />
      </div>
    </div>
  );
}
