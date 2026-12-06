/**
 * Une partie d'échecs qui se joue toute seule, tirée au hasard, et qui finit toujours par un mat.
 * Sert de chrono au lecteur audio : un coup après l'autre au fil du morceau, le mat tombe à la fin.
 *
 * Règles gardées : tous les déplacements, échec, mat, pat, promotion (en dame).
 * Laissés de côté (sans effet sur une partie au hasard) : roque, prise en passant.
 * La case 0 est a8, la case 63 est h1. Blancs en majuscules, noirs en minuscules.
 */

export type Coup = { de: number; vers: number; prise: string; promo: boolean };
export type Partie = { coups: Coup[]; positions: string[][]; gagnant: "blancs" | "noirs" };

const DEPART = "rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR".split("").map((c) => (c === "." ? "" : c));
const VALEUR: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const blanc = (c: string) => c !== "" && c === c.toUpperCase();
const ligne = (s: number) => s >> 3;
const col = (s: number) => s & 7;
const CAVALIER = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const ROI = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const FOU = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const TOUR = [[-1, 0], [1, 0], [0, -1], [0, 1]];

/** la case s est-elle attaquée par le camp `parBlancs` ? */
function attaquee(b: string[], s: number, parBlancs: boolean): boolean {
  const r = ligne(s);
  const f = col(s);
  const a = (rr: number, ff: number) => (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 ? b[rr * 8 + ff]! : null);
  const est = (c: string | null, t: string) => !!c && blanc(c) === parBlancs && c.toLowerCase() === t;
  // pions (un pion blanc attaque vers le haut, donc depuis la ligne du dessous)
  const dp = parBlancs ? 1 : -1;
  if (est(a(r + dp, f - 1), "p") || est(a(r + dp, f + 1), "p")) return true;
  for (const [dr, df] of CAVALIER) if (est(a(r + dr!, f + df!), "n")) return true;
  for (const [dr, df] of ROI) if (est(a(r + dr!, f + df!), "k")) return true;
  for (const [dirs, t] of [[FOU, "b"], [TOUR, "r"]] as const)
    for (const [dr, df] of dirs) {
      let rr = r + dr!;
      let ff = f + df!;
      while (rr >= 0 && rr < 8 && ff >= 0 && ff < 8) {
        const c = b[rr * 8 + ff]!;
        if (c) {
          if (blanc(c) === parBlancs && (c.toLowerCase() === t || c.toLowerCase() === "q")) return true;
          break;
        }
        rr += dr!;
        ff += df!;
      }
    }
  return false;
}

const enEchec = (b: string[], blancs: boolean) => {
  const k = b.indexOf(blancs ? "K" : "k");
  return k >= 0 && attaquee(b, k, !blancs);
};

function jouer(b: string[], c: Coup): string[] {
  const n = b.slice();
  const p = n[c.de]!;
  n[c.vers] = c.promo ? (blanc(p) ? "Q" : "q") : p;
  n[c.de] = "";
  return n;
}

/** les coups légaux du camp `blancs` */
function coups(b: string[], blancs: boolean): Coup[] {
  const l: Coup[] = [];
  const ajoute = (de: number, vers: number) => {
    const p = b[de]!;
    const c: Coup = { de, vers, prise: b[vers]!, promo: p.toLowerCase() === "p" && (ligne(vers) === 0 || ligne(vers) === 7) };
    if (!enEchec(jouer(b, c), blancs)) l.push(c);
  };
  for (let s = 0; s < 64; s++) {
    const p = b[s]!;
    if (!p || blanc(p) !== blancs) continue;
    const r = ligne(s);
    const f = col(s);
    const libre = (rr: number, ff: number) => rr >= 0 && rr < 8 && ff >= 0 && ff < 8;
    const t = p.toLowerCase();
    if (t === "p") {
      const d = blancs ? -1 : 1;
      if (libre(r + d, f) && !b[(r + d) * 8 + f]) {
        ajoute(s, (r + d) * 8 + f);
        const depart = blancs ? 6 : 1;
        if (r === depart && !b[(r + 2 * d) * 8 + f]) ajoute(s, (r + 2 * d) * 8 + f);
      }
      for (const df of [-1, 1]) {
        if (!libre(r + d, f + df)) continue;
        const c = b[(r + d) * 8 + f + df]!;
        if (c && blanc(c) !== blancs) ajoute(s, (r + d) * 8 + f + df);
      }
    } else if (t === "n" || t === "k") {
      for (const [dr, df] of t === "n" ? CAVALIER : ROI) {
        if (!libre(r + dr!, f + df!)) continue;
        const c = b[(r + dr!) * 8 + f + df!]!;
        if (!c || blanc(c) !== blancs) ajoute(s, (r + dr!) * 8 + f + df!);
      }
    } else {
      const dirs = t === "b" ? FOU : t === "r" ? TOUR : [...FOU, ...TOUR];
      for (const [dr, df] of dirs) {
        let rr = r + dr!;
        let ff = f + df!;
        while (libre(rr, ff)) {
          const c = b[rr * 8 + ff]!;
          if (c && blanc(c) === blancs) break;
          ajoute(s, rr * 8 + ff);
          if (c) break;
          rr += dr!;
          ff += df!;
        }
      }
    }
  }
  return l;
}

/** un hasard qu'on peut rejouer (la même graine donne la même partie) */
function hasard(graine: number) {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Le mat du berger : la partie de secours si le hasard ne trouve pas de mat. */
const BERGER: [number, number][] = [[52, 36], [12, 28], [61, 34], [1, 18], [59, 31], [6, 21], [31, 13]];

function essai(alea: () => number, attaquant: boolean): Partie | null {
  let b = DEPART;
  let tour = true;
  const liste: Coup[] = [];
  const positions = [b];
  for (let i = 0; i < 360; i++) {
    const l = coups(b, tour);
    if (!l.length) {
      if (enEchec(b, tour) && liste.length >= 16) return { coups: liste, positions, gagnant: tour ? "noirs" : "blancs" };
      return null; // pat, ou mat trop rapide
    }
    // il ne reste que les rois : nulle, on recommence
    if (b.every((c) => !c || c.toLowerCase() === "k")) return null;
    const fort = tour === attaquant;
    let meilleur: Coup = l[0]!;
    let note = -Infinity;
    for (const c of l) {
      const n = jouer(b, c);
      const reponses = coups(n, !tour);
      const echec = enEchec(n, !tour);
      let v = alea() * (fort ? 4 : 9);
      if (!reponses.length) v += echec ? (i >= 15 ? 1e6 : -50) : -1e5; // le mat (pas trop tôt), jamais le pat
      if (c.prise) v += VALEUR[c.prise.toLowerCase()]! * (fort ? 3 : 1.5);
      if (c.promo) v += 7;
      if (echec) v += fort ? 1.5 : 0.3;
      // le camp fort ne laisse pas sa pièce en prise trop bêtement
      if (fort && attaquee(n, c.vers, !tour)) v -= VALEUR[b[c.de]!.toLowerCase()]! * 1.2;
      if (v > note) {
        note = v;
        meilleur = c;
      }
    }
    b = jouer(b, meilleur);
    liste.push(meilleur);
    positions.push(b);
    tour = !tour;
  }
  return null;
}

const cache = new Map<number, Partie>();

/** La partie de la graine donnée : aléatoire, toujours terminée par un mat. */
export function partie(graine: number): Partie {
  const deja = cache.get(graine);
  if (deja) return deja;
  const alea = hasard(graine);
  let p: Partie | null = null;
  for (let k = 0; k < 24 && !p; k++) p = essai(alea, alea() < 0.5);
  if (!p) {
    let b = DEPART;
    const positions = [b];
    const liste = BERGER.map(([de, vers]) => {
      const c: Coup = { de, vers, prise: b[vers]!, promo: false };
      b = jouer(b, c);
      positions.push(b);
      return c;
    });
    p = { coups: liste, positions, gagnant: "blancs" };
  }
  cache.set(graine, p);
  return p;
}

const CASES = "abcdefgh";
export const nomCase = (s: number) => `${CASES[col(s)]}${8 - ligne(s)}`;
export const GLYPHES: Record<string, string> = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
export { enEchec };
