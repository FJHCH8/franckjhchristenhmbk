"use client";

/**
 * Les paramètres en disque.
 * En bas, un grand disque porte les rubriques (on le fait tourner) ; de la rubrique choisie monte une lumière
 * qui révèle, au-dessus, un second disque avec ses choix. Tout s'enchaîne : le disque monte, les icônes arrivent,
 * la choisie s'allume, la lumière monte, le disque du haut se trace, puis les choix arrivent un à un.
 * Pour changer de rubrique : la lumière se retire, le disque tourne, la lumière revient.
 *
 * Sans lumière : ce qui est au centre est net, ce qui s'en éloigne s'efface.
 * Une rubrique ouverte : les choix s'effacent, le disque descend à la place du titre, puis le contenu se déplie.
 * Les deux disques suivent le doigt, à la vitesse qu'on veut : lâché, le disque file sur son élan,
 * ralentit et se pose sans rebond sur la rubrique la plus proche.
 */
import { useCallback, useEffect, useId, useRef } from "react";

/** px : l'icône en chemins sur 24 × 24 ; c : sa couleur (blanc si absente) */
export type RubriqueDisque = { id: string; nom: string; aide: string; px: string[]; c?: string };
export type ChoixDisque = { id: string; nom: string };

const cl = (x: number) => Math.min(1, Math.max(0, x));
const doux = (x: number) => 1 - Math.pow(1 - cl(x), 3);
const io = (x: number) => {
  x = cl(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const seg = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const f1 = (n: number) => n.toFixed(1);
const PAS = 12; // degrés entre deux rubriques sur le grand disque
const PAS_HAUT = 14; // entre deux choix sur le disque du haut

type Cercle = { cx: number; cy: number; R: number };
const pol = (c: Cercle, r: number, a: number) => {
  const t = (a * Math.PI) / 180;
  return [c.cx + r * Math.cos(t), c.cy + r * Math.sin(t)] as const;
};
const arc = (c: Cercle, r: number, a0: number, a1: number) => {
  const [x0, y0] = pol(c, r, a0);
  const [x1, y1] = pol(c, r, a1);
  return `M${f1(x0)} ${f1(y0)}A${r} ${r} 0 0 1 ${f1(x1)} ${f1(y1)}`;
};
/** Une roue qu'on fait tourner : suivie au doigt, puis lancée sur son élan jusqu'à un cran, sans rebond. */
type Roue = { pos: number; vel: number; anim: boolean; de: number; vers: number; m: number; t: number; d: number };
const roue = (pos: number): Roue => ({ pos, vel: 0, anim: false, de: pos, vers: pos, m: 0, t: 1, d: 0.4 });
/** Lance la roue vers un cran : la courbe part avec la vitesse du doigt et arrive à vitesse nulle (Hermite, monotone). */
const lancer = (r: Roue, vers: number, d?: number) => {
  const delta = vers - r.pos;
  r.de = r.pos;
  r.vers = vers;
  r.d = d ?? Math.min(1.25, Math.max(0.42, Math.abs(r.vel) > 0.5 ? (2.2 * Math.abs(delta)) / Math.abs(r.vel) : 0.45 + 0.07 * Math.abs(delta)));
  let m = r.vel * r.d;
  if (delta === 0 || Math.sign(m) !== Math.sign(delta)) m = 0;
  if (Math.abs(m) > 2.6 * Math.abs(delta)) m = 2.6 * delta;
  r.m = m;
  r.t = 0;
  r.anim = true;
};
/** Fait avancer la roue ; renvoie vrai à l'image où elle se pose. */
const avance = (r: Roue, dt: number) => {
  if (!r.anim) return false;
  r.t = Math.min(1, r.t + dt / r.d);
  const t = r.t;
  const t2 = t * t;
  const t3 = t2 * t;
  const delta = r.vers - r.de;
  r.pos = r.de + (t3 - 2 * t2 + t) * r.m + (-2 * t3 + 3 * t2) * delta;
  r.vel = ((3 * t2 - 4 * t + 1) * r.m + (-6 * t2 + 6 * t) * delta) / r.d;
  if (t >= 1) {
    r.anim = false;
    r.pos = r.vers;
    r.vel = 0;
    return true;
  }
  return false;
};
/** Un mot posé sur un arc, lettre par lettre : les lettres arrivent une à une et se resserrent. */
const mot = (texte: string, ap: number) => {
  const l = Array.from(texte);
  if (ap >= 1) return esc(texte);
  return l.map((c, k) => `<tspan fill-opacity="${doux(ap * (l.length + 3) - k * 0.9).toFixed(2)}">${esc(c)}</tspan>`).join("");
};
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/** La couleur d'une icône : sur la carte blanche du centre, elle garde sa couleur (noire si elle n'en a pas ;
 *  un peu assombrie seulement si elle est presque blanche, sinon on ne la verrait plus). */
function surBlanc(c: string | undefined, blanc: boolean) {
  if (!c) return blanc ? "#000" : "#f4f5f9";
  if (!blanc) return c;
  const m = /^#([0-9a-f]{6})$/i.exec(c);
  if (!m) return c;
  const n = parseInt(m[1]!, 16);
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 225 ? "#3a3f4d" : c;
}

export function ParametresDisque({
  rubriques,
  survol,
  setSurvol,
  ouvrir,
  choix,
  choixActif,
  choisirOption,
  libelleOuvrir,
  libelleTourner,
  ouvert,
  ferme = false,
  epure = false,
}: {
  rubriques: RubriqueDisque[];
  survol: number;
  setSurvol: (k: number) => void;
  ouvrir: (id: string) => void;
  /** les choix montrés au-dessus, pour la rubrique qui en a (la langue) */
  choix: Record<string, ChoixDisque[]>;
  choixActif: Record<string, string>;
  choisirOption: (rubrique: string, option: string) => void;
  libelleOuvrir: string;
  libelleTourner: string;
  /** la rubrique dépliée au-dessus du disque (son contenu est rendu par le parent) */
  ouvert: boolean;
  /** la fenêtre se ferme : le disque se « ravale », son ouverture jouée à l'envers */
  ferme?: boolean;
  /** la version épurée (la boutique) : l'arc seul, sans graduations ni cartes ; seule l'icône du centre a un cadre */
  epure?: boolean;
}) {
  const boite = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const lentille = useRef<HTMLElement>(null);
  // des noms propres à ce disque : deux disques à l'écran (la boutique et le menu +) ne doivent pas partager
  // leurs courbes (Safari prenait celle de l'autre disque, et le nom flottait au milieu de la page)
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  // tout ce qui bouge vit ici, hors de React
  const st = useRef({
    t0: 0,
    /** le moment où la fermeture a commencé */
    tf: 0,
    bas: roue(survol),
    /** la roue a été lancée au doigt : à l'arrêt, elle choisit la rubrique */
    lance: false,
    cible: survol,
    lum: 0,
    rub: survol,
    haut: roue(0),
    hautLance: false,
    hautRub: "",
    hautActif: 0,
    pan: ouvert ? 1 : 0,
    /** le doigt tient une roue */
    tient: "" as "" | "bas" | "haut",
    raf: 0,
    last: 0,
    W: 390,
    H: 700,
    apex: 0,
    apexHaut: 0,
  });
  const props = useRef({ rubriques, choix, choixActif, libelleOuvrir, libelleTourner, ouvert, ferme, setSurvol, choisirOption, epure });
  useEffect(() => {
    props.current = { rubriques, choix, choixActif, libelleOuvrir, libelleTourner, ouvert, ferme, setSurvol, choisirOption, epure };
    // les textes ont pu changer (langue choisie sur le disque) : on redessine tout de suite
    relance();
  });
  const boucle = useRef<(now: number) => void>(() => {});
  const relance = () => {
    const s = st.current;
    if (!s.raf) {
      s.last = 0;
      s.raf = requestAnimationFrame((n) => boucle.current(n));
    }
  };
  // la taille de la scène
  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      st.current.W = el.clientWidth;
      st.current.H = el.clientHeight;
      relance();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // une nouvelle rubrique demandée (clavier, toucher) : les choix s'effacent, puis le disque tourne, puis ils reviennent
  useEffect(() => {
    if (!st.current.tient && !st.current.lance) st.current.cible = survol;
  }, [survol]);

  const dessine = useCallback((now: number) => {
    const s = st.current;
    const P = props.current;
    const N = P.rubriques.length;
    if (!s.t0) s.t0 = now;
    const dt = s.last ? Math.min(0.05, (now - s.last) / 1000) : 1 / 60;
    s.last = now;
    const t = (now - s.t0) / 1000;
    const mod = (k: number) => ((Math.round(k) % N) + N) % N;
    // ouverture : le disque se pose pendant le fondu de la fenêtre
    let ouv = cl((t - 0.05) / 1.0) * 1.5;
    // fermeture : la même ouverture, jouée à l'envers (les choix s'effacent d'abord, puis les cartes repartent
    // une à une, le nom se défait, la ligne se rétracte vers le centre)
    if (P.ferme) {
      if (!s.tf) s.tf = now;
      ouv = Math.min(ouv, 1.5 * (1 - cl((now - s.tf) / 1000 / 0.55)));
      s.lum = Math.max(0, s.lum - dt / 0.12);
    } else s.tf = 0;
    // ---- le grand disque ----
    if (avance(s.bas, dt) && s.lance) {
      // lancé au doigt : il s'est posé, c'est la nouvelle rubrique
      s.lance = false;
      s.rub = s.cible = mod(s.bas.pos);
      P.setSurvol(s.rub);
    }
    const bouge = s.tient === "bas" || s.bas.anim;
    const veut = !bouge && s.cible !== s.rub;
    if (bouge || veut) {
      // les choix du haut s'effacent d'abord (vite si on tient le disque)
      s.lum = Math.max(0, s.lum - dt / (bouge ? 0.14 : 0.26));
      if (veut && s.lum === 0) {
        let d = (((s.cible - mod(s.bas.pos)) % N) + N) % N;
        if (d > N / 2) d -= N;
        s.bas.vel = 0;
        lancer(s.bas, Math.round(s.bas.pos) + d);
        s.rub = s.cible;
      }
    } else if (ouv >= 1.2) s.lum = Math.min(1, s.lum + dt / 0.9);

    // ---- le disque du haut : il suit le choix actif, ou le doigt ----
    const rubId = P.rubriques[mod(s.rub)]!.id;
    const opts = P.choix[rubId] ?? [];
    const actif = Math.max(0, opts.findIndex((o) => o.id === P.choixActif[rubId]));
    if (avance(s.haut, dt) && s.hautLance) {
      s.hautLance = false;
      const j = Math.round(s.haut.pos);
      s.hautActif = j;
      if (opts[j] && j !== actif) P.choisirOption(rubId, opts[j]!.id);
    }
    if (s.hautRub !== rubId) {
      s.hautRub = rubId;
      s.haut = roue(actif);
      s.hautActif = actif;
    } else if (actif !== s.hautActif && !s.tient && !s.hautLance) {
      s.hautActif = actif;
      s.haut.vel = 0;
      lancer(s.haut, actif);
    }

    const { W, H } = s;
    const R = Math.max(480, W * 0.9);
    // une rubrique s'ouvre : les choix s'effacent, puis le disque descend à la place du titre
    s.pan = P.ouvert ? Math.min(1, s.pan + dt / 0.62) : Math.max(0, s.pan - dt / 0.62);
    const efface = seg(s.pan, 0, 0.3);
    const descend = io(seg(s.pan, 0.22, 1));
    const apex = H * 0.56 + (H - 178 - H * 0.56) * descend;
    const apexHaut = H * 0.28;
    s.apex = apex;
    s.apexHaut = apexHaut;
    const D: Cercle = { cx: W / 2, cy: apex + R, R };
    const U: Cercle = { cx: W / 2, cy: apexHaut + R * 0.85, R: R * 0.85 };
    const SX = W / 2;
    const lum = s.lum * (1 - efface);
    // ---- la scène ----
    let h = `<defs><path id="pd-lb${uid}" d="${arc(D, R - 36, -175, -5)}"/><path id="pd-lh${uid}" d="${arc(U, U.R + 22, -175, -5)}"/></defs>`;
    // disque du haut : sa ligne se trace depuis le centre, puis les choix arrivent un à un, lettre par lettre
    const ua = io(seg(lum, 0.1, 0.55)) * 34;
    if (ua > 0) {
      // épuré : pas de ligne du haut quand il n'y a pas de choix à porter (le bouton suffit)
      for (let k = -34; k < 34 && !(P.epure && !opts.length); k += 2) {
        if (Math.abs(k) > ua) continue;
        const e = 0.7 * (1 - Math.abs(k) / 38);
        h += `<path d="${arc(U, U.R, -90 + k, -90 + k + 2)}" fill="none" stroke="rgba(255,255,255,${e.toFixed(2)})" stroke-width="1.5"/>`;
      }
      if (opts.length) {
        opts.forEach((o, j) => {
          // l'arrivée en cascade tient dans l'animation, quel que soit le nombre de choix (sinon les derniers restaient à moitié écrits)
          const pas = Math.min(0.07, 0.3 / Math.max(1, opts.length - 1));
          const ap = seg(lum, 0.35 + j * pas, 0.7 + j * pas);
          if (ap <= 0) return;
          const q = j - s.haut.pos;
          const a = -90 + q * PAS_HAUT;
          const da = Math.abs(a + 90);
          if (da > 46) return;
          const pj = Math.max(0, 1 - Math.abs(q));
          const vu = Math.max(0, 1 - Math.max(0, da - 10) / 34);
          const [x, y] = pol(U, U.R, a);
          // le cran : un carré bleu au centre, des points ailleurs
          const c = 3 + 2 * pj;
          h += `<rect x="${f1(x - c)}" y="${f1(y - c)}" width="${f1(2 * c)}" height="${f1(2 * c)}" fill="${pj > 0.5 ? "#6f9bff" : `rgba(255,255,255,${(0.25 + 0.6 * vu).toFixed(2)})`}" opacity="${doux(ap * 2).toFixed(2)}"/>`;
          if (pj > 0.02) h += `<rect x="${f1(x - 11)}" y="${f1(y - 11)}" width="22" height="22" fill="none" stroke="rgba(111,155,255,${(0.55 * pj * ap).toFixed(2)})" transform="rotate(${f1(a + 90)} ${f1(x)} ${f1(y)})"/>`;
          // zone de toucher, tournée avec le disque
          h += `<rect data-act="opt:${o.id}" x="${f1(x - 54)}" y="${f1(y - 70)}" width="108" height="84" fill="rgba(0,0,0,0)" transform="rotate(${f1(a + 90)} ${f1(x)} ${f1(y)})" style="cursor:pointer"/>`;
          // taille et espacement fixes : seule la clarté change, le mot ne bouge pas sur l'arc
          const op = (0.3 + 0.7 * pj) * vu * doux(ap * 1.4) * Math.max(0, 1 - Math.max(0, Math.abs(q) - 1.4) / 0.6);
          h += `<text class="t-titre" pointer-events="none" dy="-10" font-size="${Math.min(25, Math.round(250 / Math.max(10, Array.from(o.nom).length)))}" font-weight="400" letter-spacing=".01em" fill="rgba(255,255,255,${op.toFixed(3)})"><textPath href="#pd-lh${uid}" startOffset="${f1(50 + (a + 90) / 1.7)}%" text-anchor="middle">${mot(o.nom, ap)}</textPath></text>`;
        });
      } else {
        // une rubrique sans choix : son aide, posée sur l'arc, et un bloc « ouvrir » sur le disque
        const ap = seg(lum, 0.4, 0.95);
        const aide = P.rubriques[mod(s.rub)]!.aide;
        const lignes: string[] = [""];
        for (const m of aide.split(" ")) {
          const l = lignes[lignes.length - 1]!;
          if ((l + " " + m).trim().length > 24 && l) lignes.push(m);
          else lignes[lignes.length - 1] = (l + " " + m).trim();
        }
        const yTop = U.cy - U.R;
        lignes.slice(0, 3).forEach((l, k, tout) => {
          const y = yTop - 34 - (tout.length - 1 - k) * 24;
          const apk = seg(ap, k * 0.15, 0.7 + k * 0.15);
          h += `<text x="${f1(SX)}" y="${f1(y + (1 - doux(apk)) * 6)}" text-anchor="middle" font-size="${P.epure ? 15 : 17}" font-weight="${P.epure ? 400 : 600}" fill="rgba(255,255,255,${(0.9 * doux(apk)).toFixed(2)})">${esc(l)}</text>`;
        });
        const ab = doux(seg(lum, 0.75, 1));
        if (ab > 0 && P.epure) {
          // épuré : un simple cadre au trait, et le mot
          h += `<g data-act="ouvrir" style="cursor:pointer" opacity="${ab.toFixed(2)}"><rect x="${f1(SX - 58)}" y="${f1(yTop - 17)}" width="116" height="34" fill="rgba(0,0,0,.001)" stroke="rgba(255,255,255,.75)" stroke-width="1"/><text x="${f1(SX)}" y="${f1(yTop + 4)}" class="t-sous" text-anchor="middle" font-size="10" font-weight="500" letter-spacing=".22em" fill="#f4f5f9">${esc(P.libelleOuvrir.toUpperCase())}</text></g>`;
        } else if (ab > 0) {
          // le bloc se remplit de bas en haut, comme le bouton actif du sélecteur
          h += `<g data-act="ouvrir" style="cursor:pointer"><rect x="${f1(SX - 62)}" y="${f1(yTop - 19)}" width="124" height="38" fill="rgba(110,110,110,.42)" stroke="rgba(255,255,255,.5)" stroke-width="1.5" opacity="${ab.toFixed(2)}"/><rect x="${f1(SX - 62)}" y="${f1(yTop + 19 - 38 * ab)}" width="124" height="${f1(38 * ab)}" fill="#f4f5f9"/><text x="${f1(SX)}" y="${f1(yTop + 4)}" class="t-sous" text-anchor="middle" font-size="10" font-weight="600" letter-spacing=".14em" fill="#000" opacity="${ab.toFixed(2)}">${esc(P.libelleOuvrir.toUpperCase())}</text></g>`;
        }
      }
    }
    // le grand disque
    const m = doux(seg(ouv, 0, 0.45));
    const dy = (1 - m) * 18;
    const ouvA = 62 * io(seg(ouv, 0.05, 0.5));
    h += `<g transform="translate(0 ${f1(dy)})">`;
    h += `<path d="${arc(D, R, -90 - ouvA, -90 + ouvA)}" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.5"/>`;
    // les graduations tournent avec le disque
    const rotDeg = s.bas.pos * PAS;
    const k0 = Math.ceil((-ouvA + rotDeg) / 3);
    for (let k = k0; !P.epure && k * 3 - rotDeg <= ouvA; k++) {
      const a = -90 + k * 3 - rotDeg;
      const da = Math.abs(a + 90);
      const L = k % 4 === 0 ? 7 : 3;
      const [x0, y0] = pol(D, R - 8, a);
      const [x1, y1] = pol(D, R - 8 - L, a);
      h += `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="rgba(255,255,255,${(0.3 * (1 - da / 70)).toFixed(2)})" stroke-width="1"/>`;
    }
    P.rubriques.forEach((r, i) => {
      const arr = seg(ouv, 0.3 + i * 0.06, 0.62 + i * 0.06);
      if (arr <= 0) return;
      let q = (((i - s.bas.pos) % N) + N) % N;
      if (q > N / 2) q -= N;
      const off = q * PAS;
      const a = -90 + off + (1 - doux(arr)) * (off > 0 ? 40 : off < 0 ? -40 : 0);
      const da = Math.abs(a + 90);
      if (da > 70) return;
      const prox = Math.max(0, 1 - Math.abs(q));
      const vis = doux(arr) * Math.max(0, 1 - da / 68) * (0.6 + 0.4 * prox);
      const [x, y] = pol(D, R + 36, a);
      const sz = 44;
      // le bloc se remplit de blanc quand il passe au centre (et se vide en le quittant)
      const blanc = prox * prox * doux(seg(ouv, 0.95, 1.15));
      // le fond de la carte devient plein bien avant l'icône : on ne voit pas le décor à travers
      h += `<g transform="rotate(${f1(a + 90)} ${f1(x)} ${f1(y)})" data-act="rub:${i}" style="cursor:pointer">`;
      if (P.epure) {
        // épuré : l'icône seule, blanche et pâle ; au centre, en couleur, dans un cadre fin qui se trace
        const c = prox * prox;
        // (le cadre du centre, c'est la lentille de verre posée au-dessus du disque : voir .pd-lentille)
        h += `<rect x="${f1(x - sz / 2)}" y="${f1(y - sz / 2)}" width="${f1(sz)}" height="${f1(sz)}" fill="rgba(0,0,0,.001)"/>`;
        h += `<g transform="translate(${Math.round(x - 12)} ${Math.round(y - 12)})" fill="${c > 0.5 ? surBlanc(r.c, false) : "#f4f5f9"}" opacity="${(vis * (0.42 + 0.58 * c)).toFixed(3)}" shape-rendering="crispEdges">${r.px.map((d) => `<path d="${d}"/>`).join("")}</g>`;
        h += `</g>`;
        if (c > 0.02) {
          const [px, py] = pol(D, R, a);
          h += `<rect x="${f1(px - 2)}" y="${f1(py - 2)}" width="4" height="4" fill="#f4f5f9" opacity="${(vis * c).toFixed(2)}"/>`;
        }
        h += `<text class="t-sous" font-size="10" font-weight="500" letter-spacing=".2em" fill="rgba(255,255,255,${(vis * seg(prox, 0.35, 1)).toFixed(3)})"><textPath href="#pd-lb${uid}" startOffset="${f1(50 + (a + 90) / 1.7)}%" text-anchor="middle">${mot(r.nom.toUpperCase(), arr)}</textPath></text>`;
        return;
      }
      h += `<rect class="pd-carte" x="${f1(x - sz / 2)}" y="${f1(y - sz / 2)}" width="${f1(sz)}" height="${f1(sz)}" fill="rgba(110,110,110,.3)" stroke="none" opacity="${Math.min(1, vis * 2.2).toFixed(3)}"/>`;
      h += `<g opacity="${vis.toFixed(3)}">`;
      h += `<rect x="${f1(x - sz / 2)}" y="${f1(y - sz / 2)}" width="${f1(sz)}" height="${f1(sz)}" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="1.5"/>`;
      if (blanc > 0.01) h += `<rect x="${f1(x - sz / 2)}" y="${f1(y + sz / 2 - sz * blanc)}" width="${f1(sz)}" height="${f1(sz * blanc)}" fill="#f4f5f9"/>`;
      h += `<g transform="translate(${Math.round(x - 12)} ${Math.round(y - 12)})" fill="${surBlanc(r.c, blanc > 0.5)}" shape-rendering="crispEdges">${r.px.map((d) => `<path d="${d}"/>`).join("")}</g>`;
      h += `</g></g>`;
      const [px, py] = pol(D, R, a);
      h += `<rect x="${f1(px - 2)}" y="${f1(py - 2)}" width="4" height="4" fill="#fff" opacity="${(vis * (0.5 + 0.5 * prox)).toFixed(2)}"/>`;
      // le nom suit la courbe : plus grand et plus serré au centre, plus espacé en s'éloignant
      // seul le nom du centre se lit : il se fond avec son voisin pendant qu'on tourne, sans jamais le toucher
      const voisin = seg(prox, 0.35, 1);
      h += `<text class="t-sous" font-size="10" font-weight="600" letter-spacing=".12em" fill="rgba(255,255,255,${(vis * voisin).toFixed(3)})"><textPath href="#pd-lb${uid}" startOffset="${f1(50 + (a + 90) / 1.7)}%" text-anchor="middle">${mot(r.nom.toUpperCase(), arr)}</textPath></text>`;
    });
    h += `</g>`;
    // sous le disque : l'aide de la rubrique, puis le geste
    const reste = 1 - seg(s.pan, 0, 0.25);
    const aide = P.choix[rubId] ? P.rubriques[mod(s.rub)]!.aide : "";
    h += `<text x="${f1(SX)}" y="${f1(apex + 74)}" class="t-sous" text-anchor="middle" font-size="9" font-weight="500" letter-spacing=".12em" fill="rgba(255,255,255,${(0.5 * cl(lum * 1.5) * reste).toFixed(2)})">${esc(aide.toUpperCase())}</text>`;
    h += `<text x="${f1(SX)}" y="${f1(apex + 100)}" class="t-sous" text-anchor="middle" font-size="9" font-weight="500" letter-spacing=".12em" fill="rgba(255,255,255,${(0.24 * doux(seg(ouv, 1, 1.3)) * reste).toFixed(2)})">‹  ${esc(P.libelleTourner.toUpperCase())}  ›</text>`;
    if (svg.current) {
      svg.current.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.current.innerHTML = h;
    }
    // la lentille : un carré de verre fixe au sommet du disque ; l'icône qui passe dessous l'éclaire de sa couleur
    const l = lentille.current;
    if (l) {
      const rub = P.rubriques[mod(s.bas.pos)];
      const vu = P.epure ? doux(seg(ouv, 0.9, 1.2)) * reste : 0;
      l.style.setProperty("--lx", `${f1(SX)}px`);
      l.style.setProperty("--ly", `${f1(apex - 36)}px`);
      l.style.setProperty("--lc", rub?.c ?? "#f4f5f9");
      // entre deux crans, la lentille se vide un peu : elle s'allume quand une icône s'y pose
      const cran = 1 - Math.min(1, Math.abs(s.bas.pos - Math.round(s.bas.pos)) * 2);
      l.style.setProperty("--lv", (0.35 + 0.65 * cran).toFixed(3));
      l.style.opacity = vu.toFixed(3);
    }
    const calme = (P.ferme ? ouv <= 0 : ouv >= 1.5) && !s.tient && !veut && !s.bas.anim && !s.haut.anim && s.lum >= 1 && (s.pan === 0 || s.pan === 1);
    s.raf = calme ? 0 : requestAnimationFrame((n) => boucle.current(n));
  }, []);

  // la boucle : tourne tant que quelque chose bouge, et repart à chaque demande
  useEffect(() => {
    boucle.current = dessine;
  }, [dessine]);
  useEffect(() => {
    relance();
  }, [survol, choixActif, ouvert, ferme, dessine]);
  useEffect(() => () => cancelAnimationFrame(st.current.raf), []);

  // toucher et glisser : on lit la cible au moment où le doigt se pose (la scène est redessinée à chaque image)
  const geste = useRef<{ x: number; y: number; p0: number; act: string | null; px: number; lx: number; lt: number; parti: boolean } | null>(null);
  const N = rubriques.length;
  const agir = (act: string | null) => {
    if (!act) return;
    const [quoi, val] = act.split(":");
    if (quoi === "rub") {
      const i = Number(val);
      if (i === survol) {
        if (!choix[rubriques[i]!.id]) ouvrir(rubriques[i]!.id);
      } else setSurvol(i);
    } else if (quoi === "opt") choisirOption(rubriques[survol]!.id, val!);
    else if (quoi === "ouvrir") ouvrir(rubriques[survol]!.id);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") setSurvol((survol + 1) % N);
      else if (e.key === "ArrowLeft") setSurvol((survol - 1 + N) % N);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  return (
    <div
      className="pd"
      ref={boite}
      onPointerDown={(e) => {
        const s = st.current;
        const r = boite.current!.getBoundingClientRect();
        const y = e.clientY - r.top;
        const opts = choix[rubriques[survol]!.id] ?? [];
        // au-dessus du grand disque : on tient le disque du haut (s'il porte des choix)
        const quelle = !ouvert && opts.length && y < (s.apexHaut + s.apex) / 2 ? "haut" : "bas";
        const w = quelle === "haut" ? s.haut : s.bas;
        geste.current = { x: e.clientX, y: e.clientY, p0: w.pos, act: (e.target as Element).closest("[data-act]")?.getAttribute("data-act") ?? null, px: (quelle === "haut" ? 0.85 : 1) * Math.max(480, s.W * 0.9) * ((quelle === "haut" ? PAS_HAUT : PAS) * Math.PI) / 180, lx: e.clientX, lt: e.timeStamp, parti: false };
        s.tient = quelle;
        w.anim = false;
        w.vel = 0;
        boite.current!.setPointerCapture(e.pointerId);
        relance();
      }}
      onPointerMove={(e) => {
        const g = geste.current;
        const s = st.current;
        if (!g || !s.tient) return;
        const dx = e.clientX - g.x;
        if (!g.parti && Math.abs(dx) < 8) return;
        if (!g.parti) {
          g.parti = true;
          // une rubrique était ouverte : elle se replie dès que le disque bouge
          if (ouvert && s.tient === "bas") setSurvol(survol);
        }
        const w = s.tient === "haut" ? s.haut : s.bas;
        let pos = g.p0 - dx / g.px;
        if (s.tient === "haut") {
          // au bout des choix, le disque résiste
          const n = (choix[rubriques[survol]!.id] ?? []).length - 1;
          if (pos < 0) pos = pos * 0.3;
          else if (pos > n) pos = n + (pos - n) * 0.3;
        }
        const dtm = Math.max(1, e.timeStamp - g.lt) / 1000;
        const inst = (pos - w.pos) / dtm;
        w.vel = w.vel * 0.25 + inst * 0.75;
        w.pos = pos;
        g.lx = e.clientX;
        g.lt = e.timeStamp;
        relance();
      }}
      onPointerUp={(e) => {
        const g = geste.current;
        const s = st.current;
        geste.current = null;
        const quelle = s.tient;
        s.tient = "";
        if (!g || !quelle) return;
        const w = quelle === "haut" ? s.haut : s.bas;
        if (!g.parti) {
          // un simple toucher
          w.pos = g.p0;
          relance();
          return agir(g.act);
        }
        // l'élan se perd si le doigt s'est arrêté avant de lâcher
        if (e.timeStamp - g.lt > 90) w.vel = 0;
        let vers = Math.round(w.pos + w.vel * 0.32);
        if (quelle === "haut") {
          const n = (choix[rubriques[survol]!.id] ?? []).length - 1;
          vers = Math.max(0, Math.min(n, vers));
          s.hautLance = true;
        } else s.lance = true;
        lancer(w, vers);
        relance();
      }}
      onPointerCancel={() => {
        const s = st.current;
        const w = s.tient === "haut" ? s.haut : s.bas;
        if (s.tient) {
          w.vel = 0;
          lancer(w, Math.round(w.pos));
          if (s.tient === "haut") s.hautLance = true;
          else s.lance = true;
        }
        s.tient = "";
        geste.current = null;
        relance();
      }}
    >
      <svg ref={svg} className="pd-scene" aria-hidden="true" textRendering="geometricPrecision" />
      {epure ? <i ref={lentille} className="pd-lentille" aria-hidden="true" /> : null}
      {/* pour les lecteurs d'écran et le clavier : les mêmes choix, en vrais boutons */}
      <nav className="pd-acces">
        {rubriques.map((r, i) => (
          <button key={r.id} type="button" aria-current={i === survol} onClick={() => (i === survol ? ouvrir(r.id) : setSurvol(i))}>
            {r.nom}
          </button>
        ))}
        {(choix[rubriques[survol]!.id] ?? []).map((o) => (
          <button key={o.id} type="button" aria-pressed={choixActif[rubriques[survol]!.id] === o.id} onClick={() => choisirOption(rubriques[survol]!.id, o.id)}>
            {o.nom}
          </button>
        ))}
      </nav>
    </div>
  );
}
