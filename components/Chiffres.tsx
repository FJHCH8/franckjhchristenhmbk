// Les chiffres de Franck : un système additif, sur le principe romain.
// 25 = [20][5] · 347 = [100][100][100][40][7] · 2026 = [1000][1000][20][6].
// Il n'y a pas de zéro : 0 s'écrit par un simple point.

type Glyphe = { l: number; t: string[] };

// Chaque signe tient dans une case de 20 unités de haut, tracé au trait.
const UNITES: Record<number, Glyphe> = {
  1: { l: 0, t: ["M0 0V20"] },
  2: { l: 10, t: ["M0 0V20H10V0"] },
  3: { l: 10, t: ["M5 0A5 10 0 0 0 5 20A5 10 0 0 0 5 0Z"] },
  4: { l: 12, t: ["M0 0H6V20", "M0 0V8H6", "M6 12H12V20"] },
  5: { l: 12, t: ["M6 0V20", "M0 8H12", "M2 3V8", "M10 3V8"] },
  6: { l: 12, t: ["M6 0L0 20H12Z"] },
  7: { l: 10, t: ["M0 0H10V20H0Z"] },
  8: { l: 10, t: ["M1 0V6H9L1 20H10"] },
  9: { l: 10, t: ["M6 0L0 8H10L2 14H9L6 20"] },
};
const DIZAINES: Record<number, Glyphe> = {
  1: { l: 12, t: ["M3 0V20", "M9 0V20", "M0 6H12", "M0 13H12"] },
  2: { l: 10, t: ["M0 0V20H10V0", "M0 10H10"] },
  3: { l: 12, t: ["M0 1V6Q0 13 6 13Q12 13 12 6V1", "M6 0V20", "M3 7H9"] },
  4: { l: 14, t: ["M0 6H14", "M3 0V13H11V0", "M7 0V20"] },
  5: { l: 10, t: ["M0 7L5 0L10 7", "M0 13L5 20L10 13"] },
  6: { l: 14, t: ["M0 20L3.5 0L7 20L10.5 0L14 20"] },
  7: { l: 10, t: ["M0 0H10V20H0Z", "M0 10H10"] },
  8: { l: 12, t: ["M3 0L9 20", "M10 0L2 20", "M0 10H12"] },
  9: { l: 10, t: ["M0 0V5H10L0 15H10V20"] },
};
const CENT: Glyphe = { l: 10, t: ["M0 0H10", "M5 0V20", "M0 20H10"] };
const MILLE: Glyphe = { l: 12, t: ["M0 0H12", "M6 0V20", "M1 10H11", "M0 20H12"] };
const ZERO: Glyphe = { l: 0, t: ["M0 10h0"] };

const ECART = 4;

/** Les signes d'un nombre entier positif, du plus grand au plus petit. */
export function glyphes(n: number): Glyphe[] {
  let r = Math.max(0, Math.floor(Number.isFinite(n) ? n : 0));
  if (!r) return [ZERO];
  const g: Glyphe[] = [];
  while (r >= 1000) (g.push(MILLE), (r -= 1000));
  while (r >= 100) (g.push(CENT), (r -= 100));
  const d = Math.floor(r / 10);
  if (d) g.push(DIZAINES[d]!);
  if (r % 10) g.push(UNITES[r % 10]!);
  return g;
}

/** Le dessin d'un nombre : chemins, largeur totale. */
function dessin(n: number) {
  let x = 0;
  const morceaux: { x: number; t: string[] }[] = [];
  for (const g of glyphes(n)) {
    morceaux.push({ x, t: g.t });
    x += g.l + ECART;
  }
  return { morceaux, l: Math.max(0, x - ECART) };
}

const cadre = (l: number) => `-1.5 -1.5 ${l + 3} 23`;

/** Un nombre écrit avec les chiffres de Franck. */
export function Chiffre({ n, className }: { n: number; className?: string }) {
  const { morceaux, l } = dessin(n);
  return (
    <svg
      className={`chiffre${className ? ` ${className}` : ""}`}
      viewBox={cadre(l)}
      style={{ width: `${((l + 3) / 23).toFixed(3)}em` }}
      role="img"
      aria-label={String(Math.max(0, Math.floor(n || 0)))}
    >
      {morceaux.map((m, k) => (
        <g key={k} transform={`translate(${m.x} 0)`}>
          {m.t.map((d, j) => (
            <path key={j} d={d} />
          ))}
        </g>
      ))}
    </svg>
  );
}

/** Le même dessin, en texte SVG — pour les compteurs qui changent à chaque image sans passer par React. */
export function chiffreSvg(n: number): string {
  const { morceaux, l } = dessin(n);
  const g = morceaux.map((m) => `<g transform="translate(${m.x} 0)">${m.t.map((d) => `<path d="${d}"/>`).join("")}</g>`).join("");
  return `<svg class="chiffre" viewBox="${cadre(l)}" style="width:${((l + 3) / 23).toFixed(3)}em" role="img" aria-label="${Math.max(0, Math.floor(n || 0))}">${g}</svg>`;
}

/** Une durée en minutes et secondes : [m]:[s]. */
export function Duree({ s, className }: { s: number; className?: string }) {
  const t = Number.isFinite(s) && s > 0 ? Math.floor(s) : 0;
  return (
    <span className={`chiffres${className ? ` ${className}` : ""}`}>
      <Chiffre n={Math.floor(t / 60)} />
      <i aria-hidden="true">:</i>
      <Chiffre n={t % 60} />
    </span>
  );
}
