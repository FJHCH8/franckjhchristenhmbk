"use client";

/**
 * Liquid Glass : une vraie réfraction en WebGL. La scène (photo, texte) est peinte dans un canvas 2D,
 * puis un shader la plie à travers des formes de verre (cercles qui peuvent fusionner) :
 * bords qui courbent la lumière, dispersion arc-en-ciel, reflet, intérieur liquide qui ondule.
 */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as PE, type ReactNode } from "react";
import { Icone, type NomIcone } from "@/components/Icone";

type Forme = [number, number, number]; // x, y, rayon (px CSS)
type Peintre = (g: CanvasRenderingContext2D, w: number, h: number, imgs: HTMLImageElement[], t: number) => void;

const VERT = `attribute vec2 a; varying vec2 v; void main(){ v = vec2(a.x*.5+.5, .5-a.y*.5); gl_Position = vec4(a,0.,1.); }`;
const FRAG = `precision highp float;
uniform sampler2D u_tex; uniform vec2 u_res; uniform vec3 u_b[6]; uniform int u_n; uniform float u_t;
uniform float u_k; uniform float u_bord; uniform float u_force; uniform float u_disp; uniform float u_liq; uniform float u_loupe;
varying vec2 v;
float smin(float a, float b, float k){ float h = clamp(.5+.5*(b-a)/k, 0., 1.); return mix(b, a, h) - k*h*(1.-h); }
float sdf(vec2 p){
  float d = 1e5;
  for (int i = 0; i < 6; i++) {
    if (i >= u_n) break;
    vec3 b = u_b[i];
    float an = atan(p.y-b.y, p.x-b.x);
    float wob = (sin(an*3.+u_t*1.7+float(i)*2.)*.6 + sin(an*5.-u_t*1.3)*.4) * b.z * .025;
    float di = length(p-b.xy) - b.z + wob;
    d = (i == 0) ? di : smin(d, di, u_k);
  }
  return d;
}
vec3 fond(vec2 uv){ return texture2D(u_tex, clamp(uv, 0., 1.)).rgb; }
void main(){
  vec2 p = v*u_res;
  float d = sdf(p);
  vec3 dehors = fond(v);
  dehors *= 1. - .28*smoothstep(22., 0., d)*step(0., d);
  if (d > 1.5) { gl_FragColor = vec4(dehors, 1.); return; }
  vec2 e = vec2(1., 0.);
  vec2 g = vec2(sdf(p+e.xy)-sdf(p-e.xy), sdf(p+e.yx)-sdf(p-e.yx));
  g = length(g) > 0. ? normalize(g) : vec2(0.);
  float t = clamp(-d/u_bord, 0., 1.);
  float bend = pow(1.-t, 2.2);
  vec2 off = -g*bend*u_force;
  off += vec2(sin(p.y*.045+u_t*1.6)+sin(p.x*.02-u_t), cos(p.x*.05+u_t*1.2)+cos(p.y*.03+u_t*.7))*u_liq*(.35+.65*t);
  vec2 cen = vec2(0.);
  for (int i = 0; i < 6; i++) { if (i >= u_n) break; cen += u_b[i].xy; }
  cen /= max(1., float(u_n));
  vec2 zoom = (cen - p)*u_loupe*t;
  vec2 px = 1./u_res;
  vec2 o = (off + zoom)*px;
  float r = fond(v + o*(1.-u_disp)).r;
  float gg = fond(v + o).g;
  float b = fond(v + o*(1.+u_disp)).b;
  vec3 dedans = vec3(r, gg, b);
  dedans = mix(dedans, dedans*1.06 + .035, t);
  float spec = pow(max(dot(g, normalize(vec2(-.55, -.85))), 0.), 4.)*bend;
  float spec2 = pow(max(dot(g, normalize(vec2(.6, .8))), 0.), 6.)*bend*.5;
  float lis = smoothstep(0., 1.2, -d)*(1.-smoothstep(1.2, 3.5, -d));
  dedans += vec3(1.)*(spec*.55 + spec2*.3 + lis*.45);
  float a = smoothstep(1., -1., d);
  gl_FragColor = vec4(mix(dehors, dedans, a), 1.);
}`;

function charger(srcs: string[]) {
  return Promise.all(
    srcs.map(
      (s) =>
        new Promise<HTMLImageElement>((ok) => {
          const i = new Image();
          i.onload = () => ok(i);
          i.onerror = () => ok(i);
          i.src = s;
        }),
    ),
  );
}

/** Le moteur Liquid Glass. */
export function VerreGL({
  images = [],
  peindre,
  formes,
  anime = false,
  reglages,
  hauteur = 300,
  className = "",
  enfants,
}: {
  images?: string[];
  peindre: Peintre;
  formes: (t: number, m: [number, number] | null, w: number, h: number, appui: boolean) => Forme[];
  anime?: boolean;
  reglages?: { k?: number; bord?: number; force?: number; disp?: number; liq?: number; loupe?: number };
  hauteur?: number;
  className?: string;
  enfants?: ReactNode;
}) {
  const cv = useRef<HTMLCanvasElement>(null);
  const boite = useRef<HTMLDivElement>(null);
  const souris = useRef<[number, number] | null>(null);
  const appui = useRef(false);
  const fP = useRef(peindre);
  const fF = useRef(formes);
  const rg = useRef(reglages);
  const [vu, setVu] = useState(false);
  const [sansGL, setSansGL] = useState(false);
  const cleImages = images.join("|");
  useEffect(() => {
    const el = boite.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVu(!!e?.isIntersecting), { threshold: 0.02 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const c = cv.current;
    if (!c || !vu) return;
    const gl = c.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) {
      setSansGL(true);
      return;
    }
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = c.clientWidth;
    const h = c.clientHeight;
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    gl.viewport(0, 0, c.width, c.height);
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setSansGL(true);
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const scene = document.createElement("canvas");
    scene.width = c.width;
    scene.height = c.height;
    const g2 = scene.getContext("2d")!;
    g2.setTransform(dpr, 0, 0, dpr, 0, 0);
    let imgs: HTMLImageElement[] = [];
    let pret = false;
    const envoie = (t: number) => {
      g2.clearRect(0, 0, w, h);
      fP.current(g2, w, h, imgs, t);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene);
    };
    let vivant = true;
    charger(cleImages ? cleImages.split("|") : []).then((l) => {
      if (!vivant) return;
      imgs = l;
      envoie(0);
      pret = true;
    });
    const r = rg.current ?? {};
    gl.uniform2f(U("u_res"), c.width, c.height);
    gl.uniform1i(U("u_tex"), 0);
    gl.uniform1f(U("u_k"), (r.k ?? 40) * dpr);
    gl.uniform1f(U("u_bord"), (r.bord ?? 34) * dpr);
    gl.uniform1f(U("u_force"), (r.force ?? 38) * dpr);
    gl.uniform1f(U("u_disp"), r.disp ?? 0.18);
    gl.uniform1f(U("u_liq"), (r.liq ?? 0) * dpr);
    gl.uniform1f(U("u_loupe"), r.loupe ?? 0.12);
    const uB = U("u_b");
    const uN = U("u_n");
    const uT = U("u_t");
    const t0 = performance.now();
    let raf = 0;
    const pas = (n: number) => {
      raf = requestAnimationFrame(pas);
      if (!pret) return;
      const t = (n - t0) / 1000;
      if (anime) envoie(t);
      const f = fF.current(t, souris.current, w, h, appui.current).slice(0, 6);
      const arr = new Float32Array(18);
      f.forEach((x, k) => arr.set([x[0] * dpr, x[1] * dpr, x[2] * dpr], k * 3));
      gl.uniform3fv(uB, arr);
      gl.uniform1i(uN, f.length);
      gl.uniform1f(uT, t);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    raf = requestAnimationFrame(pas);
    return () => {
      vivant = false;
      cancelAnimationFrame(raf);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [vu, anime, cleImages]);
  const bouge = (e: PE<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    souris.current = [e.clientX - b.left, e.clientY - b.top];
  };
  return (
    <div
      ref={boite}
      className={`lb-verregl ${className}`}
      style={{ height: hauteur }}
      onPointerMove={bouge}
      onPointerDown={(e) => {
        appui.current = true;
        bouge(e);
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerUp={() => (appui.current = false)}
      onPointerCancel={() => (appui.current = false)}
    >
      <canvas ref={cv} />
      {sansGL ? <p className="lb-aide lb-sur-bas">WebGL indisponible sur cet appareil</p> : null}
      {enfants}
    </div>
  );
}

/* ---------- les scènes ---------- */

function photoFloue(g: CanvasRenderingContext2D, img: HTMLImageElement | undefined, w: number, h: number, teinte: string, flou = 14) {
  g.fillStyle = "#0a1a3a";
  g.fillRect(0, 0, w, h);
  if (img && img.naturalWidth) {
    const pw = Math.max(8, Math.round(w / flou));
    const ph = Math.max(8, Math.round(h / flou));
    const pt = document.createElement("canvas");
    pt.width = pw;
    pt.height = ph;
    const pg = pt.getContext("2d")!;
    const s = Math.max(pw / img.naturalWidth, ph / img.naturalHeight);
    pg.drawImage(img, (pw - img.naturalWidth * s) / 2, (ph - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.drawImage(pt, 0, 0, w, h);
  }
  g.globalCompositeOperation = "multiply";
  g.fillStyle = teinte;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = "screen";
  const rg = g.createRadialGradient(w * 0.3, h * 0.4, 0, w * 0.3, h * 0.4, w * 0.6);
  rg.addColorStop(0, "rgba(90,140,255,.35)");
  rg.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = rg;
  g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = "source-over";
}

function grosTexte(g: CanvasRenderingContext2D, lignes: string[], w: number, h: number, taille: number) {
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `800 ${taille}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
  const lh = taille * 0.98;
  lignes.forEach((l, k) => g.fillText(l, w / 2, h / 2 + (k - (lignes.length - 1) / 2) * lh));
}

/** 105 · La lentille : on la déplace, elle plie la lumière. */
export function LentilleLiquide() {
  const pos = useRef<[number, number] | null>(null);
  return (
    <VerreGL
      images={["/media/franck-poster.jpg"]}
      hauteur={320}
      reglages={{ bord: 46, force: 52, disp: 0.22, liq: 3, loupe: 0.1 }}
      peindre={(g, w, h, imgs) => {
        photoFloue(g, imgs[0], w, h, "#3a6cff");
        grosTexte(g, ["Plier la", "lumière."], w, h, Math.min(w / 4.6, 92));
      }}
      formes={(t, m, w, h) => {
        const cible: [number, number] = m ?? [w / 2 + Math.cos(t * 0.6) * w * 0.22, h / 2 + Math.sin(t * 0.9) * h * 0.12];
        const p = pos.current ?? cible;
        pos.current = [p[0] + (cible[0] - p[0]) * 0.12, p[1] + (cible[1] - p[1]) * 0.12];
        return [[pos.current[0], pos.current[1], Math.min(w, h) * 0.3]];
      }}
      enfants={<span className="lb-aide lb-sur-bas">déplace la lentille</span>}
    />
  );
}

/** 106 · Des gouttes de verre qui fusionnent. */
export function GouttesLiquides() {
  const pos = useRef<[number, number] | null>(null);
  return (
    <VerreGL
      hauteur={300}
      reglages={{ k: 60, bord: 30, force: 34, disp: 0.3, liq: 1.5, loupe: 0.05 }}
      peindre={(g, w, h) => {
        g.fillStyle = "#04060c";
        g.fillRect(0, 0, w, h);
        for (let k = 0; k < 22; k++) {
          g.fillStyle = k % 2 ? "#0d1530" : "#071022";
          g.fillRect(0, (k * h) / 22, w, h / 22);
        }
        g.globalAlpha = 0.9;
        g.font = `700 ${Math.min(w / 9, 44)}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        ["ODYSSÉE 0.3", "FRANCK J.H. CHRISTEN", "POLYMATH · H.M.B.K."].forEach((l, k) => {
          g.fillStyle = ["#8fd0ff", "#ffffff", "#d58cff"][k]!;
          g.fillText(l, w / 2, h * (0.28 + k * 0.22));
        });
        g.globalAlpha = 1;
      }}
      formes={(t, m, w, h) => {
        const cible: [number, number] = m ?? [w / 2 + Math.cos(t * 0.8) * w * 0.25, h / 2];
        const p = pos.current ?? cible;
        pos.current = [p[0] + (cible[0] - p[0]) * 0.15, p[1] + (cible[1] - p[1]) * 0.15];
        const R = Math.min(w, h);
        return [
          [w * 0.5 + Math.sin(t * 0.7) * w * 0.18, h * 0.5 + Math.cos(t * 0.5) * h * 0.15, R * 0.2],
          [w * 0.3 + Math.cos(t * 0.6) * w * 0.1, h * 0.35 + Math.sin(t * 0.9) * h * 0.12, R * 0.13],
          [w * 0.72 + Math.sin(t * 0.5) * w * 0.08, h * 0.65 + Math.cos(t * 0.8) * h * 0.1, R * 0.15],
          [pos.current[0], pos.current[1], R * 0.12],
        ];
      }}
      enfants={<span className="lb-aide lb-sur-bas">attrape une goutte</span>}
    />
  );
}

/** 107 · Une bulle de verre qui glisse sur la photo. */
export function BulleSurPhoto() {
  return (
    <VerreGL
      images={["/media/franck-enfant-900.webp"]}
      hauteur={300}
      reglages={{ bord: 40, force: 44, disp: 0.14, liq: 0, loupe: 0.35 }}
      peindre={(g, w, h, imgs) => {
        const img = imgs[0];
        g.fillStyle = "#000";
        g.fillRect(0, 0, w, h);
        if (img && img.naturalWidth) {
          const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
          g.drawImage(img, (w - img.naturalWidth * s) / 2, (h - img.naturalHeight * s) * 0.3, img.naturalWidth * s, img.naturalHeight * s);
        }
      }}
      formes={(t, m, w, h) => [[m ? m[0] : w / 2 + Math.sin(t * 0.5) * w * 0.3, m ? m[1] : h * 0.45 + Math.sin(t * 0.8) * h * 0.15, Math.min(w, h) * 0.22]]}
      enfants={<span className="lb-aide lb-sur-bas">la bulle grossit ce qu’elle touche</span>}
    />
  );
}

/** 108 · Le texte qui défile sous une lentille fixe. */
export function DefileSousVerre() {
  return (
    <VerreGL
      hauteur={220}
      anime
      reglages={{ bord: 38, force: 40, disp: 0.25, liq: 0.8, loupe: 0.18 }}
      peindre={(g, w, h, _i, t) => {
        g.fillStyle = "#050814";
        g.fillRect(0, 0, w, h);
        g.font = `800 ${h * 0.34}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
        g.textBaseline = "middle";
        const txt = "POLYMATH · AUTOROMANTIKER · TTHPI · H.M.B.K. · ";
        const lw = g.measureText(txt).width;
        const x = -((t * 90) % lw);
        g.fillStyle = "#fff";
        g.fillText(txt + txt, x, h / 2);
        g.fillStyle = "rgba(143,208,255,.5)";
        g.font = `500 ${h * 0.08}px monospace`;
        g.fillText("ODYSSÉE 0.3 · LIQUID GLASS · ODYSSÉE 0.3 · LIQUID GLASS · ODYSSÉE 0.3", -((t * 30) % 200), h * 0.88);
      }}
      formes={(_t, m, w, h) => [[m ? m[0] : w / 2, h / 2, Math.min(w, h) * 0.38]]}
    />
  );
}

/* ---------- l'interface en verre liquide (CSS) ---------- */

function FondVivant({ children }: { children: ReactNode }) {
  return (
    <div className="lg-fond">
      <i className="o1" />
      <i className="o2" />
      <i className="o3" />
      <div className="lg-defile">
        {Array.from({ length: 2 }, (_, k) => (
          <span key={k}>ODYSSÉE · TEODOR · POLYMATH · LIQUID GLASS · </span>
        ))}
      </div>
      {children}
    </div>
  );
}

export function OngletsVerre() {
  const l: [NomIcone, string][] = [
    ["home", "Accueil"],
    ["person", "Qui"],
    ["star", "Projets"],
    ["search", "Chercher"],
  ];
  const [a, setA] = useState(0);
  return (
    <FondVivant>
      <nav className="lg lg-onglets" style={{ "--i": a } as CSSProperties}>
        <i className="lg-goutte" />
        {l.map(([ic, n], k) => (
          <button key={n} type="button" className={k === a ? "on" : ""} onClick={() => setA(k)}>
            <Icone nom={ic} />
            <span>{n}</span>
          </button>
        ))}
      </nav>
    </FondVivant>
  );
}

export function BoutonsVerre() {
  return (
    <FondVivant>
      <div className="lg-rangee">
        <button type="button" className="lg lg-rond" aria-label="Retour">
          <Icone nom="chevron_left" />
        </button>
        <button type="button" className="lg lg-pilule">
          Startseite
        </button>
        <button type="button" className="lg lg-rond" aria-label="Réglages">
          <Icone nom="settings" />
        </button>
      </div>
    </FondVivant>
  );
}

export function InterrupteurVerre() {
  const [on, setOn] = useState(true);
  const [v, setV] = useState(55);
  return (
    <FondVivant>
      <div className="lg-colonne">
        <button type="button" role="switch" aria-checked={on} className={`lg-inter${on ? " on" : ""}`} onClick={() => setOn((x) => !x)}>
          <i className="lg" />
        </button>
        <div className="lg-curseur" style={{ "--v": v } as CSSProperties}>
          <input type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} aria-label="Volume" />
          <i className="lg" />
        </div>
      </div>
    </FondVivant>
  );
}

export function NotificationVerre() {
  const [cle, setCle] = useState(0);
  return (
    <FondVivant>
      <div className="lg-colonne">
        <div key={cle} className="lg lg-notif">
          <span className="ic">
            <Icone nom="egg_alt" />
          </span>
          <span>
            <b>Teodor</b>
            <small>Le verre liquide te va très bien.</small>
          </span>
          <em>maintenant</em>
        </div>
        <button type="button" className="lg lg-pilule petit" onClick={() => setCle((k) => k + 1)}>
          Rejouer
        </button>
      </div>
    </FondVivant>
  );
}
