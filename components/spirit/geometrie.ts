/**
 * La géométrie du cheval de Spirit Security : un mustang sauvage de profil, tête haute, la crinière dans le vent.
 * Dessin original (aucun personnage existant n'est repris) : des traits d'or fins pour le profil, et des mèches
 * en rubans qui s'affinent de la racine à la pointe, comme un trait de plume.
 */

type Pt = [number, number];

/** Les tracés « M x y C … C … » : une suite de courbes de Bézier cubiques. */
function courbes(d: string): Pt[][] {
  const n = d.match(/-?\d*\.?\d+/g)!.map(Number);
  const segs: Pt[][] = [];
  let p: Pt = [n[0], n[1]];
  for (let i = 2; i + 5 < n.length; i += 6) {
    const s: Pt[] = [p, [n[i], n[i + 1]], [n[i + 2], n[i + 3]], [n[i + 4], n[i + 5]]];
    segs.push(s);
    p = s[3];
  }
  return segs;
}

function bez(s: Pt[], t: number): Pt {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, e = t * t * t;
  return [a * s[0][0] + b * s[1][0] + c * s[2][0] + e * s[3][0], a * s[0][1] + b * s[1][1] + c * s[2][1] + e * s[3][1]];
}

const f = (x: number) => +x.toFixed(2);

/**
 * Un ruban autour d'un tracé : large de `w0` à la racine, il s'affine jusqu'à `w1` à la pointe (en douceur), avec
 * des bouts arrondis. Rend un contour fermé à remplir.
 */
export function ruban(d: string, w0: number, w1: number): string {
  const pts: Pt[] = [];
  for (const s of courbes(d)) for (let i = pts.length ? 1 : 0; i <= 20; i++) pts.push(bez(s, i / 20));
  // la longueur parcourue, pour que la largeur suive le trait et non les segments
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1];
  const g: Pt[] = [], dr: Pt[] = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const t = L[i] / tot;
    // la racine s'élargit vite, puis le trait file vers la pointe
    const w = (w1 + (w0 - w1) * Math.pow(1 - t, 1.6)) * Math.min(1, 0.55 + t * 6) / 2;
    g.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]);
    dr.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w]);
  });
  const fin = (w1 + (w0 - w1) * 0) / 2;
  const deb = (w0 * 0.55) / 2;
  const ligne = (q: Pt[]) => q.map((p) => `${f(p[0])} ${f(p[1])}`).join(" L");
  return `M${ligne(g)} A${f(fin)} ${f(fin)} 0 0 1 ${f(dr[dr.length - 1][0])} ${f(dr[dr.length - 1][1])} L${ligne(dr.reverse())} A${f(deb)} ${f(deb)} 0 0 1 ${f(g[0][0])} ${f(g[0][1])}Z`;
}

/** Le profil d'un seul trait : le poitrail, la gorge, la ganache, le bout du nez, le chanfrein, l'oreille. */
export const PROFIL =
  "M116 190.6 C104 166 100 136 106 121 C108 115 113 113 119 117 C129 124 144 136 152 145 C158 151 166 150 168 144 C175 140 180 132 176 124 C168 106 150 78 136 56 C131 48 127 38 124 24 C123 17 122 12 120 7 C114 14 110 24 108 36";
/** L'encolure, sous la crinière */
export const ENCOLURE = "M106 38 C90 50 76 78 68 110 C63 132 59 156 57 181";
/**
 * Le sceau : un anneau (la protection) que le cheval déborde — les oreilles en haut, la crinière à gauche, libre.
 * Centre 100 100, rayon 92 ; le grand arc va de -62° à 128°, le petit, plus pâle, passe derrière la crinière.
 */
export const ANNEAU = "M143.19 18.77 A92 92 0 1 1 43.36 172.5";
export const ANNEAU_PALE = "M11.56 74.64 A92 92 0 0 1 59.67 17.31";
/** Les détails : l'œil en amande, la joue, le naseau, la seconde oreille */
export const DETAILS = [
  "M121 65 C125 60 132 59 136 63 C132 68 126 69 121 65",
  "M121 57 C126 53 133 54 137 58",
  "M140 80 C123 75 112 92 121 109",
  "M165 121 C161 117 161 111 167 112",
  "M156 146 C160 143 164 142 168 144",
  "M108 33 C103 26 101 18 103 11 C108 16 111 22 113 28",
];

/** Les mèches, de la plus haute (le toupet) à la plus basse : [tracé, largeur à la racine] */
export const MECHES: [string, number][] = [
  ["M117 28 C108 20 96 18 84 22 C74 25 66 22 60 15", 3.6],
  ["M105 39 C88 31 68 30 50 38 C38 44 26 43 15 34", 6],
  ["M100 44 C86 42 74 46 64 54 C58 59 52 60 46 57", 2.6],
  ["M95 50 C77 50 59 60 45 74 C35 84 23 87 9 81", 6.5],
  ["M86 63 C70 70 56 84 46 100 C38 112 27 119 13 120", 6.5],
  ["M81 74 C70 84 64 96 60 108 C57 116 52 120 45 121", 2.6],
  ["M77 86 C63 97 53 113 47 131 C42 144 33 152 19 156", 6],
  ["M71 106 C62 121 55 139 50 156 C46 169 38 178 26 183", 5],
];
