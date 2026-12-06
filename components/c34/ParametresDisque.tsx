"use client";

/**
 * Les paramètres en disque.
 * En bas, un grand disque porte les rubriques (on le fait tourner) ; de la rubrique choisie monte une lumière
 * qui révèle, au-dessus, un second disque avec ses choix. Tout s'enchaîne : le disque monte, les icônes arrivent,
 * la choisie s'allume, la lumière monte, le disque du haut se trace, puis les choix arrivent un à un.
 * Pour changer de rubrique : la lumière se retire, le disque tourne, la lumière revient.
 *
 * Deux rendus : « lumière » (un faisceau calculé au processeur graphique, rayons, diffusion, poussière)
 * et « simple » (sans lumière). Le simple s'impose si le téléphone ne sait pas faire le premier
 * ou demande moins d'animations ; sinon on peut basculer de l'un à l'autre.
 */
import { useCallback, useEffect, useRef, useState } from "react";

export type RubriqueDisque = { id: string; nom: string; aide: string; px: string[] };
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
const DEMI = 0.36; // demi-ouverture du faisceau (radians)
const PENOMBRE = 0.07;
const CLE = "fjch-lumiere";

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
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FS = `precision highp float;uniform vec2 res,src;uniform float lb,t,reach;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p*=2.03;a*=.5;}return s;}
void main(){
 vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
 vec2 v=src-px; float vy=v.y; float d=length(v);
 float ang=atan(abs(v.x),max(vy,.001));
 float cone=1.-smoothstep(${(DEMI - PENOMBRE).toFixed(3)},${(DEMI + PENOMBRE).toFixed(3)},ang); if(vy<0.) cone=0.;
 float fade=exp(-max(vy,0.)/(reach*.58))*smoothstep(reach*lb,reach*lb-120.,vy);
 float rays=fbm(vec2(ang*16.+t*.05,d*.0025-t*.12));
 float rays2=fbm(vec2(ang*42.-t*.03,d*.001));
 float brume=fbm(px*.008+vec2(t*.03,-t*.06));
 float I=cone*fade*(.35+.55*rays*rays2*2.2)*(.75+.5*brume);
 I+=.10*exp(-d/170.)*lb+.04*cone*fade;
 vec2 e=v*vec2(.55,1.6);
 float s=exp(-dot(e,e)/(2.*14.*14.))*1.8+exp(-d/55.)*.45;
 I+=s*lb;
 vec3 col=vec3(1.,.9,.76)*I+vec3(1.,.97,.92)*s*lb*.6;
 col=1.-exp(-col*1.5);
 col+=(h(gl_FragCoord.xy+t)-.5)*.03;
 gl_FragColor=vec4(col,1.);
}`;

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
}) {
  const boite = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const [rendu, setRendu] = useState<"lumiere" | "simple" | null>(null);
  const [glOk, setGlOk] = useState(true);
  // tout ce qui bouge vit ici, hors de React
  const st = useRef({
    t0: 0,
    rot: survol,
    rotDe: survol,
    rotVers: survol,
    rotT: 1,
    cible: survol,
    lum: 0,
    rub: survol,
    haut: 0,
    hautDe: 0,
    hautVers: 0,
    hautT: 1,
    hautRub: "",
    raf: 0,
    last: 0,
    W: 390,
    H: 700,
  });
  const props = useRef({ rubriques, choix, choixActif, libelleOuvrir, libelleTourner });
  props.current = { rubriques, choix, choixActif, libelleOuvrir, libelleTourner };
  const gl = useRef<{ g: WebGLRenderingContext; p: WebGLProgram } | null>(null);

  // le rendu choisi : « simple » si moins d'animations demandées ou si l'appareil ne sait pas
  useEffect(() => {
    let r: "lumiere" | "simple" = "lumiere";
    try {
      if (localStorage.getItem(CLE) === "simple") r = "simple";
    } catch {
      /* navigation privée */
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) r = "simple";
    const t = window.setTimeout(() => setRendu(r), 0);
    return () => window.clearTimeout(t);
  }, []);

  // le faisceau : un programme WebGL plein écran
  useEffect(() => {
    if (rendu !== "lumiere") return;
    const c = toile.current;
    const g = c?.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!c || !g) {
      const t = window.setTimeout(() => (setGlOk(false), setRendu("simple")), 0);
      return () => window.clearTimeout(t);
    }
    const sh = (type: number, src: string) => {
      const o = g.createShader(type)!;
      g.shaderSource(o, src);
      g.compileShader(o);
      return o;
    };
    const p = g.createProgram()!;
    g.attachShader(p, sh(g.VERTEX_SHADER, VS));
    g.attachShader(p, sh(g.FRAGMENT_SHADER, FS));
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) {
      const t = window.setTimeout(() => (setGlOk(false), setRendu("simple")), 0);
      return () => window.clearTimeout(t);
    }
    g.useProgram(p);
    const b = g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER, b);
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
    const l = g.getAttribLocation(p, "p");
    g.enableVertexAttribArray(l);
    g.vertexAttribPointer(l, 2, g.FLOAT, false, 0, 0);
    gl.current = { g, p };
    return () => {
      gl.current = null;
      g.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [rendu]);

  // la taille de la scène
  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      st.current.W = el.clientWidth;
      st.current.H = el.clientHeight;
      const c = toile.current;
      if (c) {
        c.width = el.clientWidth;
        c.height = el.clientHeight;
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [rendu]);

  // une nouvelle rubrique demandée : la lumière se retire, puis le disque tourne (le plus court chemin), puis elle revient
  useEffect(() => {
    st.current.cible = survol;
  }, [survol]);

  const dessine = useCallback(
    (now: number) => {
      const s = st.current;
      const P = props.current;
      const N = P.rubriques.length;
      if (!s.t0) s.t0 = now;
      const dt = s.last ? Math.min(0.05, (now - s.last) / 1000) : 1 / 60;
      s.last = now;
      const t = (now - s.t0) / 1000;
      const simple = rendu !== "lumiere";
      // ouverture : après le dépliage du panneau
      const ouv = cl((t - 0.45) / 1.6) * 1.5;
      // le disque tourne seulement quand la lumière est éteinte
      const veut = s.cible !== s.rub;
      if (veut) {
        s.lum = Math.max(0, s.lum - dt / 0.32);
        if (s.lum === 0 && s.rotT >= 1) {
          let d = (((s.cible - s.rot) % N) + N) % N;
          if (d > N / 2) d -= N;
          s.rotDe = s.rot;
          s.rotVers = s.rot + d;
          s.rotT = 0;
          s.rub = s.cible;
        }
      } else if (s.rotT >= 1 && ouv >= 1.2) s.lum = Math.min(1, s.lum + dt / 1.15);
      if (s.rotT < 1) {
        s.rotT = Math.min(1, s.rotT + dt / 0.5);
        s.rot = s.rotDe + (s.rotVers - s.rotDe) * io(s.rotT);
      }
      // le disque du haut tourne vers le choix actif
      const rubId = P.rubriques[((s.rub % N) + N) % N]!.id;
      const opts = P.choix[rubId] ?? [];
      const actif = Math.max(0, opts.findIndex((o) => o.id === P.choixActif[rubId]));
      if (s.hautRub !== rubId) {
        s.hautRub = rubId;
        s.haut = s.hautDe = s.hautVers = actif;
        s.hautT = 1;
      } else if (actif !== s.hautVers) {
        s.hautDe = s.haut;
        s.hautVers = actif;
        s.hautT = 0;
      }
      if (s.hautT < 1) {
        s.hautT = Math.min(1, s.hautT + dt / 0.45);
        s.haut = s.hautDe + (s.hautVers - s.hautDe) * io(s.hautT);
      }

      const { W, H } = s;
      const R = Math.max(480, W * 0.9);
      const haut = H * 0.66;
      const D: Cercle = { cx: W / 2, cy: haut + R, R };
      const U: Cercle = { cx: W / 2, cy: H * 0.33 + R * 0.85, R: R * 0.85 };
      const SX = W / 2, SY = haut - 56;
      const portee = H * 1.1;
      const lb = simple ? 0 : doux(seg(s.lum, 0, 0.45));
      const lum = s.lum;
      // la lumière en un point : éclaire l'écriture et les traits
      const eclat = (x: number, y: number) => {
        if (simple) return 1;
        const vx = SX - x, vy = SY - y;
        if (vy <= 0) return 0;
        const ang = Math.atan2(Math.abs(vx), vy);
        const cone = 1 - cl((ang - (DEMI - PENOMBRE)) / (2 * PENOMBRE));
        const fade = Math.exp(-vy / (portee * 0.58)) * cl((portee * lb - vy) / 120);
        return cl(cone * fade * 1.9);
      };

      // ---- la lumière ----
      const G = gl.current;
      if (G && !simple) {
        const { g, p } = G;
        g.viewport(0, 0, g.drawingBufferWidth, g.drawingBufferHeight);
        g.uniform2f(g.getUniformLocation(p, "res"), g.drawingBufferWidth, g.drawingBufferHeight);
        g.uniform2f(g.getUniformLocation(p, "src"), SX, SY);
        g.uniform1f(g.getUniformLocation(p, "lb"), lb);
        g.uniform1f(g.getUniformLocation(p, "t"), t);
        g.uniform1f(g.getUniformLocation(p, "reach"), portee);
        g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
      }

      // ---- la scène ----
      let h = `<defs><path id="pd-lb" d="${arc(D, R - 24, -150, -30)}"/></defs>`;
      // disque du haut : sa ligne, éclairée par morceaux, puis les choix un à un
      const ua = io(seg(lum, 0.35, 0.7)) * 32;
      if (ua > 0) {
        for (let k = -32; k < 32; k += 2) {
          if (Math.abs(k) > ua) continue;
          const [x, y] = pol(U, U.R, -90 + k + 1);
          const e = simple ? 0.75 * (1 - Math.abs(k) / 40) : 0.1 + 0.85 * eclat(x, y);
          h += `<path d="${arc(U, U.R, -90 + k, -90 + k + 2)}" fill="none" stroke="rgba(255,255,255,${e.toFixed(2)})" stroke-width="1.5"/>`;
        }
        if (opts.length) {
          opts.forEach((o, j) => {
            const ap = doux(seg(lum, 0.62 + j * 0.06, 0.85 + j * 0.06));
            if (ap <= 0) return;
            const a = -90 + (j - s.haut) * PAS_HAUT;
            if (Math.abs(a + 90) > 34) return;
            const [x, y] = pol(U, U.R, a);
            const sel = j === actif;
            const [tx, ty] = pol(U, U.R + (sel ? 34 : 24), a);
            const e = simple ? (sel ? 1 : 0.55 * (1 - Math.max(0, Math.abs(a + 90) - 14) / 20)) : eclat(tx, ty - 8);
            h += `<g opacity="${ap.toFixed(3)}" transform="translate(0 ${f1((1 - ap) * 10)})" data-act="opt:${o.id}" style="cursor:pointer">`;
            h += `<rect x="${f1(tx - 60)}" y="${f1(ty - 30)}" width="120" height="${f1(y - ty + 44)}" fill="rgba(0,0,0,0)"/>`;
            h += sel
              ? `<rect x="${f1(x - 5)}" y="${f1(y - 5)}" width="10" height="10" fill="#6f9bff"/><rect x="${f1(x - 11)}" y="${f1(y - 11)}" width="22" height="22" fill="none" stroke="rgba(111,155,255,.55)"/>`
              : `<rect x="${f1(x - 3)}" y="${f1(y - 3)}" width="6" height="6" fill="rgba(255,255,255,${(0.2 + 0.8 * e).toFixed(2)})"/>`;
            h += `<text x="${f1(tx)}" y="${f1(ty)}" text-anchor="middle" transform="rotate(${f1(a + 90)} ${f1(tx)} ${f1(ty)})" font-size="${sel ? 24 : 16}" font-weight="${sel ? 700 : 500}" fill="rgba(${simple ? "255,255,255" : "255,246,230"},${(0.1 + 0.9 * e).toFixed(2)})">${esc(o.nom)}</text></g>`;
          });
        } else {
          // une rubrique sans choix : son aide, dans la lumière, et un bloc « ouvrir » posé sur le disque
          const ap = doux(seg(lum, 0.62, 0.9));
          const aide = P.rubriques[((s.rub % N) + N) % N]!.aide;
          const mots = aide.split(" ");
          const lignes: string[] = [""];
          for (const m of mots) {
            const l = lignes[lignes.length - 1]!;
            if ((l + " " + m).trim().length > 26 && l) lignes.push(m);
            else lignes[lignes.length - 1] = (l + " " + m).trim();
          }
          const yTop = U.cy - U.R;
          lignes.slice(0, 3).forEach((l, k) => {
            const y = yTop - 30 - (lignes.length - 1 - k) * 22;
            const e = simple ? 0.85 : eclat(SX, y);
            h += `<text x="${f1(SX)}" y="${f1(y + (1 - ap) * 10)}" text-anchor="middle" font-size="15" font-weight="600" letter-spacing=".04em" fill="rgba(255,246,230,${(ap * (0.12 + 0.88 * e)).toFixed(2)})">${esc(l)}</text>`;
          });
          const ab = doux(seg(lum, 0.78, 1));
          if (ab > 0) {
            h += `<g opacity="${ab.toFixed(3)}" data-act="ouvrir" style="cursor:pointer"><rect x="${f1(SX - 58)}" y="${f1(yTop - 18)}" width="116" height="36" fill="#f4f5f9"/><text x="${f1(SX)}" y="${f1(yTop + 4)}" text-anchor="middle" font-size="10" font-weight="600" letter-spacing=".24em" fill="#000">${esc(P.libelleOuvrir.toUpperCase())}</text></g>`;
          }
        }
      }
      // le grand disque
      const m = doux(seg(ouv, 0, 0.45));
      const dy = (1 - m) * 260;
      const ouvA = 60 * io(seg(ouv, 0.05, 0.5));
      h += `<g transform="translate(0 ${f1(dy)})">`;
      h += `<path d="${arc(D, R, -90 - ouvA, -90 + ouvA)}" fill="none" stroke="rgba(255,255,255,${simple ? 0.55 : 0.3})" stroke-width="1.5"/>`;
      if (!simple && lb > 0) h += `<path d="${arc(D, R, -90 - 8 * lb, -90 + 8 * lb)}" fill="none" stroke="#fff3da" stroke-width="2" opacity="${(lb * 0.9).toFixed(2)}"/>`;
      for (let k = -40; k <= 40; k++) {
        const a = -90 + k * 3;
        const da = Math.abs(a + 90);
        if (da > ouvA) continue;
        const L = k % 4 === 0 ? 7 : 3;
        const [x0, y0] = pol(D, R - 8, a);
        const [x1, y1] = pol(D, R - 8 - L, a);
        const lit = Math.max(0, 1 - da / 12) * lb;
        h += `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="rgba(255,255,255,${((simple ? 0.3 : 0.12) + 0.6 * lit).toFixed(2)})" stroke-width="1"/>`;
      }
      P.rubriques.forEach((r, i) => {
        const arr = doux(seg(ouv, 0.3 + i * 0.06, 0.62 + i * 0.06));
        if (arr <= 0) return;
        let q = (((i - s.rot) % N) + N) % N;
        if (q > N / 2) q -= N;
        const off = q * PAS;
        const a = -90 + off + (1 - arr) * (off > 0 ? 40 : off < 0 ? -40 : 0);
        const da = Math.abs(a + 90);
        if (da > 70) return;
        const prox = Math.max(0, 1 - Math.abs(q));
        const sombre = simple ? 0.75 : 0.32;
        const vis = arr * Math.max(0, 1 - da / 68) * (sombre + (1 - sombre) * prox);
        const [x, y] = pol(D, R + 36, a);
        const sz = 40 + 8 * prox;
        const blanc = prox * doux(seg(ouv, 0.95, 1.15));
        h += `<g opacity="${vis.toFixed(3)}" transform="rotate(${f1(a + 90)} ${f1(x)} ${f1(y)})" data-act="rub:${i}" style="cursor:pointer">`;
        h += `<rect x="${f1(x - sz / 2)}" y="${f1(y - sz / 2)}" width="${sz}" height="${sz}" fill="rgba(110,110,110,.3)" stroke="rgba(255,255,255,.45)" stroke-width="1.5"/>`;
        if (blanc > 0) h += `<rect x="${f1(x - sz / 2)}" y="${f1(y + sz / 2 - sz * blanc)}" width="${sz}" height="${f1(sz * blanc)}" fill="${simple ? "#f4f5f9" : "#fbf6ec"}"/>`;
        h += `<g transform="translate(${f1(x - 11)} ${f1(y - 11)}) scale(${(22 / 24).toFixed(4)})" fill="${blanc > 0.5 ? "#000" : "#f4f5f9"}" shape-rendering="crispEdges">${r.px.map((d) => `<path d="${d}"/>`).join("")}</g>`;
        h += `</g>`;
        const [px, py] = pol(D, R, a);
        h += `<rect x="${f1(px - 2)}" y="${f1(py - 2)}" width="4" height="4" fill="#fff" opacity="${(vis * (prox > 0.5 ? 1 : 0.5)).toFixed(2)}"/>`;
        h += `<text font-size="${f1(8 + 2 * prox)}" font-weight="600" letter-spacing=".24em" fill="rgba(255,255,255,${(vis * (0.3 + 0.7 * prox)).toFixed(2)})"><textPath href="#pd-lb" startOffset="${f1(50 + (a + 90) / 1.2)}%" text-anchor="middle">${esc(r.nom.toUpperCase())}</textPath></text>`;
      });
      h += `</g>`;
      const aide = P.choix[rubId] ? P.rubriques[((s.rub % N) + N) % N]!.aide : "";
      h += `<text x="${f1(SX)}" y="${f1(haut + 110)}" text-anchor="middle" font-size="9" font-weight="600" letter-spacing=".24em" fill="rgba(255,255,255,${(0.45 * cl(lum * 1.5)).toFixed(2)})">${esc(aide.toUpperCase())}</text>`;
      h += `<text x="${f1(SX)}" y="${f1(haut + 146)}" text-anchor="middle" font-size="9" font-weight="600" letter-spacing=".24em" fill="rgba(255,255,255,${(0.22 * doux(seg(ouv, 1, 1.3))).toFixed(2)})">‹  ${esc(P.libelleTourner.toUpperCase())}  ›</text>`;
      if (svg.current) {
        svg.current.setAttribute("viewBox", `0 0 ${W} ${H}`);
        svg.current.innerHTML = h;
      }
      // le titre, éclairé lui aussi
      const titre = boite.current?.closest(".ptac")?.querySelector<HTMLElement>(".ptac-titre");
      if (titre) titre.style.opacity = simple ? "" : String(0.3 + 0.7 * Math.max(eclat(120, -40), 0.0));
      const calme = simple && ouv >= 1.5 && !veut && s.rotT >= 1 && s.hautT >= 1 && s.lum >= 1;
      s.raf = calme ? 0 : requestAnimationFrame(dessine);
    },
    [rendu],
  );

  // la boucle : tourne tant que quelque chose bouge (toujours en mode lumière : les rayons ondulent)
  useEffect(() => {
    if (!rendu) return;
    const s = st.current;
    cancelAnimationFrame(s.raf);
    s.last = 0;
    s.raf = requestAnimationFrame(dessine);
    return () => cancelAnimationFrame(s.raf);
  }, [rendu, dessine]);
  // relancer la boucle en mode simple quand on tourne ou change de choix
  useEffect(() => {
    const s = st.current;
    if (rendu && !s.raf) {
      s.last = 0;
      s.raf = requestAnimationFrame(dessine);
    }
  }, [survol, choixActif, rendu, dessine]);
  useEffect(() => {
    const titre = boite.current?.closest(".ptac")?.querySelector<HTMLElement>(".ptac-titre");
    return () => {
      if (titre) titre.style.opacity = "";
    };
  }, []);

  // toucher et glisser : on lit la cible au moment où le doigt se pose (la scène est redessinée à chaque image)
  const geste = useRef<{ x: number; act: string | null } | null>(null);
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

  const basculer = () => {
    const r = rendu === "lumiere" ? "simple" : "lumiere";
    try {
      localStorage.setItem(CLE, r);
    } catch {
      /* navigation privée */
    }
    st.current.raf = 0;
    setRendu(r);
  };

  return (
    <div
      className={`pd${rendu === "simple" ? " simple" : ""}`}
      ref={boite}
      onPointerDown={(e) => {
        geste.current = { x: e.clientX, act: (e.target as Element).closest("[data-act]")?.getAttribute("data-act") ?? null };
      }}
      onPointerUp={(e) => {
        const g = geste.current;
        geste.current = null;
        if (!g) return;
        const dx = e.clientX - g.x;
        if (Math.abs(dx) > 28) {
          const n = Math.max(1, Math.round(Math.abs(dx) / 70));
          setSurvol((((survol + (dx < 0 ? n : -n)) % N) + N) % N);
        } else agir(g.act);
      }}
    >
      {rendu === "lumiere" ? <canvas ref={toile} className="pd-lumiere" aria-hidden="true" /> : null}
      <svg ref={svg} className="pd-scene" aria-hidden="true" />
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
      {glOk ? (
        <button type="button" className="pd-mode" onClick={basculer}>
          {rendu === "lumiere" ? "Lumière" : "Simple"}
        </button>
      ) : null}
    </div>
  );
}
