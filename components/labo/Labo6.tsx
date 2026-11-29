"use client";

/** Labo, la sélection finale : Teodor, étoiles, tactique, verre, gestes utiles, décembre, typographie, ambiances, finitions. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as PE, type ReactNode } from "react";
import { Icone } from "@/components/Icone";
import { LIGNE, Logo, RONDS } from "@/components/Logo";
import { Teodor, type Humeur } from "@/components/teodor/Teodor";
import { VerreGL } from "./Labo4";

const calme = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useVu<T extends Element>(seuil = 0.05) {
  const ref = useRef<T>(null);
  const [vu, setVu] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVu(!!e?.isIntersecting), { threshold: seuil });
    io.observe(el);
    return () => io.disconnect();
  }, [seuil]);
  return [ref, vu] as const;
}

function Toile<E>({ init, dessine, className = "lb-h200", enfants }: { init: (w: number, h: number) => E; dessine: (g: CanvasRenderingContext2D, w: number, h: number, t: number, e: E, m: [number, number] | null, appui: boolean) => void; className?: string; enfants?: ReactNode }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [boite, vu] = useVu<HTMLDivElement>(0.02);
  const m = useRef<[number, number] | null>(null);
  const appui = useRef(false);
  const fD = useRef(dessine);
  const fI = useRef(init);
  useEffect(() => {
    const c = cv.current;
    if (!c || !vu) return;
    const g = c.getContext("2d");
    if (!g) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = c.clientWidth;
    const h = c.clientHeight;
    c.width = w * dpr;
    c.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const e = fI.current(w, h);
    const t0 = performance.now();
    let raf = 0;
    const pas = (n: number) => {
      raf = requestAnimationFrame(pas);
      fD.current(g, w, h, (n - t0) / 1000, e, m.current, appui.current);
    };
    if (calme()) fD.current(g, w, h, 0, e, null, false);
    else raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [vu]);
  const bouge = (ev: PE<HTMLDivElement>) => {
    const r = ev.currentTarget.getBoundingClientRect();
    m.current = [ev.clientX - r.left, ev.clientY - r.top];
  };
  return (
    <div
      ref={boite}
      className={`lb-toile ${className}`}
      onPointerMove={bouge}
      onPointerDown={(ev) => ((appui.current = true), bouge(ev))}
      onPointerUp={() => (appui.current = false)}
      onPointerLeave={() => ((appui.current = false), (m.current = null))}
    >
      <canvas ref={cv} />
      {enfants}
    </div>
  );
}

/* ======================= 25 · Teodor et toi ======================= */

export function TeodorDort() {
  const [eveil, setEveil] = useState(false);
  return (
    <button type="button" className={`lb-dodo${eveil ? " eveil" : ""}`} onClick={() => (setEveil(true), window.setTimeout(() => setEveil(false), 3500))}>
      <span className="teo">
        <Teodor humeur={eveil ? "surpris" : "pensif"} ouverture={false} />
      </span>
      {!eveil ? (
        <span className="zzz" aria-hidden="true">
          <i>z</i>
          <i>z</i>
          <i>Z</i>
        </span>
      ) : null}
      <small className="lb-aide">{eveil ? "oh ! bonjour" : "Teodor dort · touche pour le réveiller"}</small>
    </button>
  );
}

const AMIS: { c: number[]; m: "auto" | "plasma" | "lucioles" | "paillettes"; lave?: boolean }[] = [
  { c: [53, 80, 255], m: "auto" },
  { c: [160, 64, 255], m: "plasma" },
  { c: [255, 90, 31], m: "auto", lave: true },
  { c: [19, 168, 136], m: "lucioles" },
  { c: [224, 177, 0], m: "paillettes" },
];
export function TeodorAmis() {
  const [saute, setSaute] = useState<number | null>(null);
  return (
    <div className="lb-amis">
      {AMIS.map((a, k) => (
        <button key={k} type="button" className={saute === k ? "saute" : ""} onClick={() => (setSaute(k), window.setTimeout(() => setSaute(null), 700))}>
          <Teodor humeur={saute === k ? "surpris" : "joie"} teinte={a.c} matiere={a.m} lave={a.lave} ouverture={false} />
        </button>
      ))}
    </div>
  );
}

export function TeodorSuiveur() {
  const [p, setP] = useState<[number, number]>([0, 0]);
  return (
    <div
      className="lb-suiveur"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setP([e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]);
      }}
      onPointerLeave={() => setP([0, 0])}
    >
      <span style={{ transform: `translate(${p[0] * 0.8}px, ${p[1] * 0.6}px)` }}>
        <Teodor humeur="joie" ouverture={false} />
      </span>
      <small className="lb-aide lb-sur-bas">Teodor te suit partout</small>
    </div>
  );
}

export function CarteVoeux() {
  return (
    <div className="lb-voeux">
      <i className="neige" />
      <span className="teo">
        <Teodor humeur="joie" teinte={[224, 177, 0]} matiere="paillettes" ouverture={false} />
      </span>
      <b>Joyeux décembre</b>
      <small>— Teodor & Franck</small>
    </div>
  );
}

export function TeodorBulle() {
  return (
    <div className="lb-teo-bulle">
      <span className="bulle">
        <Teodor humeur="joie" teinte={[160, 64, 255]} matiere="plasma" ouverture={false} />
      </span>
    </div>
  );
}

const HUMEURS: [Humeur, string][] = [
  ["joie", "Aujourd’hui Teodor est heureux de te voir."],
  ["curieux", "Teodor se demande ce que tu vas créer."],
  ["pensif", "Teodor réfléchit à la polymathie."],
  ["surpris", "Teodor n’en revient pas : Odyssée 0.3 est là !"],
];
export function HumeurDuJour() {
  const [k, setK] = useState(0);
  return (
    <button type="button" className="lb-humeur-jour" onClick={() => setK((x) => (x + 1) % HUMEURS.length)}>
      <span className="teo">
        <Teodor humeur={HUMEURS[k]![0]} ouverture={false} />
      </span>
      <span className="txt">
        <small>L’HUMEUR DU JOUR</small>
        <b key={k}>{HUMEURS[k]![1]}</b>
      </span>
    </button>
  );
}

/* ======================= 26 · Étoiles ======================= */

export function RelieEtoiles() {
  const [n, setN] = useState(0);
  const fini = n >= RONDS.length;
  return (
    <div className={`lb-relie${fini ? " fini" : ""}`}>
      <svg viewBox="0 0 200 200">
        <path d={LIGNE} pathLength={1} className="trace" style={{ strokeDashoffset: 1 - (n > 0 ? RONDS[Math.min(n, RONDS.length) - 1]![2] : 0) }} />
        {RONDS.map(([x, y], k) => (
          <g key={k} onClick={() => k === n && setN(n + 1)}>
            <circle cx={x} cy={y} r={14} className="zone" />
            <circle cx={x} cy={y} r={k < n ? 5 : 4} className={k < n ? "on" : k === n ? "suivant" : ""} />
          </g>
        ))}
      </svg>
      <small className="lb-aide">{fini ? "la constellation de Franck ✦" : `relie les étoiles dans l’ordre (${n}/${RONDS.length})`}</small>
      {fini ? (
        <button type="button" className="lb-lien" onClick={() => setN(0)}>
          recommencer
        </button>
      ) : null}
    </div>
  );
}

export function FilsEtoiles() {
  return (
    <Toile
      className="lb-h240"
      init={(w, h) => Array.from({ length: 260 }, () => ({ r: Math.random() * Math.hypot(w, h) * 0.6, a: Math.random() * Math.PI * 2, b: Math.random() }))}
      dessine={(g, w, h, _t, s) => {
        g.fillStyle = "rgba(1,3,10,.06)";
        g.fillRect(0, 0, w, h);
        const cx = w * 0.5;
        const cy = h * 0.15;
        for (const e of s) {
          e.a += 0.0012;
          g.fillStyle = `rgba(${200 + e.b * 55},${220 + e.b * 35},255,${0.5 + e.b * 0.5})`;
          g.fillRect(cx + Math.cos(e.a) * e.r, cy + Math.sin(e.a) * e.r, 1.2, 1.2);
        }
      }}
    />
  );
}

export function EtoileFilanteGeste() {
  return (
    <Toile<{ l: { x: number; y: number; vx: number; vy: number; a: number }[]; der: [number, number] | null; fond: [number, number, number][] }>
      className="lb-h240"
      init={(w, h) => ({ l: [], der: null, fond: Array.from({ length: 80 }, () => [Math.random() * w, Math.random() * h, Math.random()] as [number, number, number]) })}
      dessine={(g, w, h, t, e, m, appui) => {
        g.fillStyle = "rgba(2,4,12,.35)";
        g.fillRect(0, 0, w, h);
        for (const [x, y, b] of e.fond) {
          g.fillStyle = `rgba(255,255,255,${0.3 + Math.sin(t * 2 + b * 10) * 0.3})`;
          g.fillRect(x, y, 1.2, 1.2);
        }
        if (appui && m && e.der) {
          const vx = m[0] - e.der[0];
          const vy = m[1] - e.der[1];
          if (Math.hypot(vx, vy) > 6) e.l.push({ x: m[0], y: m[1], vx: vx * 0.6, vy: vy * 0.6, a: 1 });
        }
        e.der = m;
        for (const s of e.l) {
          s.x += s.vx;
          s.y += s.vy;
          s.a -= 0.012;
          const gr = g.createLinearGradient(s.x, s.y, s.x - s.vx * 8, s.y - s.vy * 8);
          gr.addColorStop(0, `rgba(255,255,255,${s.a})`);
          gr.addColorStop(1, "rgba(143,208,255,0)");
          g.strokeStyle = gr;
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(s.x, s.y);
          g.lineTo(s.x - s.vx * 8, s.y - s.vy * 8);
          g.stroke();
        }
        e.l = e.l.filter((s) => s.a > 0).slice(-30);
      }}
      enfants={<span className="lb-aide lb-sur-bas">lance une étoile d’un geste</span>}
    />
  );
}

export function Planetarium() {
  const etoiles: [number, number, string][] = [
    [18, 30, "Véga"],
    [42, 18, "Deneb"],
    [70, 40, "Altaïr"],
    [30, 70, "Polaris"],
    [82, 72, "Sirius"],
    [56, 58, "Franck ✦"],
  ];
  return (
    <div className="lb-planetarium">
      {etoiles.map(([x, y, n]) => (
        <button key={n} type="button" style={{ left: `${x}%`, top: `${y}%` }} className={n.includes("Franck") ? "fr" : ""}>
          <i />
          <span>{n}</span>
        </button>
      ))}
    </div>
  );
}

export function Supernova() {
  return (
    <Toile<{ p: { x: number; y: number; vx: number; vy: number; a: number; c: string }[]; anneau: number }>
      init={() => ({ p: [], anneau: -1 })}
      dessine={(g, w, h, t, e, m, appui) => {
        g.fillStyle = "rgba(0,0,0,.2)";
        g.fillRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;
        if (appui && e.p.length === 0) {
          e.anneau = 0;
          e.p = Array.from({ length: 260 }, () => {
            const a = Math.random() * Math.PI * 2;
            const v = Math.random() * 5 + 0.5;
            return { x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 1, c: ["#fff", "#8fd0ff", "#ffd36b", "#ff7ad9"][Math.floor(Math.random() * 4)]! };
          });
        }
        if (e.p.length === 0) {
          const r = 6 + Math.sin(t * 3) * 1.5;
          const gr = g.createRadialGradient(cx, cy, 0, cx, cy, r * 4);
          gr.addColorStop(0, "#fff");
          gr.addColorStop(0.3, "rgba(143,208,255,.6)");
          gr.addColorStop(1, "rgba(143,208,255,0)");
          g.fillStyle = gr;
          g.beginPath();
          g.arc(cx, cy, r * 4, 0, Math.PI * 2);
          g.fill();
        }
        if (e.anneau >= 0) {
          e.anneau += 4;
          g.strokeStyle = `rgba(255,255,255,${Math.max(0, 1 - e.anneau / 200)})`;
          g.lineWidth = 3;
          g.beginPath();
          g.arc(cx, cy, e.anneau, 0, Math.PI * 2);
          g.stroke();
        }
        for (const p of e.p) {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.985;
          p.vy *= 0.985;
          p.a -= 0.006;
          g.globalAlpha = Math.max(0, p.a);
          g.fillStyle = p.c;
          g.fillRect(p.x, p.y, 2, 2);
        }
        g.globalAlpha = 1;
        e.p = e.p.filter((p) => p.a > 0);
        void m;
      }}
      enfants={<span className="lb-aide lb-sur-bas">touche l’étoile</span>}
    />
  );
}

export function Orbites() {
  return (
    <div className="lb-orbites">
      <i className="soleil" />
      {[60, 90, 120].map((r, k) => (
        <span key={r} className="orbite" style={{ width: r * 2, height: r * 2, animationDuration: `${6 + k * 5}s` }}>
          <b style={{ background: ["#8fd0ff", "#d58cff", "#ffd36b"][k] }} />
        </span>
      ))}
    </div>
  );
}

export function TrouNoir() {
  return (
    <Toile
      className="lb-h240"
      init={(w, h) => Array.from({ length: 500 }, () => ({ r: 30 + Math.random() * Math.max(w, h) * 0.5, a: Math.random() * Math.PI * 2, v: 0 }))}
      dessine={(g, w, h, _t, s) => {
        g.fillStyle = "rgba(0,0,0,.25)";
        g.fillRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;
        for (const e of s) {
          e.a += 0.6 / e.r;
          e.r -= 0.12 + 18 / e.r;
          if (e.r < 26) {
            e.r = 60 + Math.random() * Math.max(w, h) * 0.5;
            e.a = Math.random() * Math.PI * 2;
          }
          const x = cx + Math.cos(e.a) * e.r;
          const y = cy + Math.sin(e.a) * e.r * 0.4;
          const k = Math.min(1, 80 / e.r);
          g.fillStyle = `rgba(255,${180 + k * 60},${120 + k * 135},${0.4 + k * 0.6})`;
          g.fillRect(x, y, 1.5, 1.5);
        }
        g.fillStyle = "#000";
        g.beginPath();
        g.arc(cx, cy, 24, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "rgba(255,200,140,.6)";
        g.lineWidth = 2;
        g.beginPath();
        g.arc(cx, cy, 26, 0, Math.PI * 2);
        g.stroke();
      }}
    />
  );
}

export function Nebuleuse() {
  return (
    <div className="lb-nebuleuse">
      <i />
      <i />
      <i />
      <i />
      <span className="etoiles" />
    </div>
  );
}

/* ======================= 27 · Tactique ======================= */

export function Radar() {
  return (
    <div className="lb-radar">
      <i className="balai" />
      {[
        [30, 40],
        [64, 28],
        [72, 66],
        [40, 74],
      ].map(([x, y], k) => (
        <b key={k} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${k * 0.7}s` }} />
      ))}
      <span>RADAR · 4 CONTACTS</span>
    </div>
  );
}

export function Viseur() {
  const [p, setP] = useState<[number, number]>([50, 50]);
  return (
    <div
      className="lb-viseur"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setP([((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100]);
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/franck-poster.jpg" alt="" />
      <i className="h" style={{ top: `${p[1]}%` }} />
      <i className="v" style={{ left: `${p[0]}%` }} />
      <span className="cible" style={{ left: `${p[0]}%`, top: `${p[1]}%` }} />
      <small>
        X {p[0].toFixed(1).padStart(5, "0")} · Y {p[1].toFixed(1).padStart(5, "0")}
      </small>
    </div>
  );
}

const BOOT = ["ODYSSÉE 0.3 · DÉMARRAGE", "› vérification des étoiles ........ OK", "› chargement de Teodor ............ OK", "› liaison Endurreisen ............. OK", "› verre liquide ................... OK", "› bienvenue, Franck."];
export function Demarrage() {
  const [ref, vu] = useVu<HTMLDivElement>(0.5);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!vu) return;
    let k = 0;
    const id = window.setInterval(() => {
      k = k >= BOOT.length + 4 ? 0 : k + 1;
      setN(k);
    }, 450);
    return () => window.clearInterval(id);
  }, [vu]);
  return (
    <div ref={ref} className="lb-boot">
      {BOOT.slice(0, n).map((l, k) => (
        <p key={k} className={k === BOOT.length - 1 ? "fin" : ""}>
          {l}
        </p>
      ))}
      <i />
    </div>
  );
}

export function Terminal() {
  const [l, setL] = useState<string[]>(["tape « aide »"]);
  const [v, setV] = useState("");
  const rep = (c: string): string[] => {
    const x = c.trim().toLowerCase();
    if (x === "aide") return ["commandes : teodor, date, qui, etoiles, effacer"];
    if (x === "teodor") return ["Teodor : « coucou ! 💙 »"];
    if (x === "date") return [new Date().toLocaleString("fr-FR")];
    if (x === "qui") return ["Franck J.H. Christen H.M.B.K. · polymath"];
    if (x === "etoiles" || x === "étoiles") return ["✦ ✦  ✦   ✦ ✦  ✦"];
    return [`commande inconnue : ${c}`];
  };
  return (
    <div className="lb-term">
      <div className="lignes">
        {l.slice(-6).map((x, k) => (
          <p key={k}>{x}</p>
        ))}
      </div>
      <label>
        <span>›</span>
        <input
          value={v}
          onChange={(e) => setV(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || !v.trim()) return;
            if (v.trim() === "effacer") setL([]);
            else setL((a) => [...a, `› ${v}`, ...rep(v)]);
            setV("");
          }}
          placeholder="aide"
          autoCapitalize="none"
        />
      </label>
    </div>
  );
}

export function Scanner() {
  return (
    <div className="lb-scanner">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/franck-enfant-900.webp" alt="" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="fil" src="/media/franck-enfant-900.webp" alt="" />
      <i className="ligne" />
      <small>ANALYSE · SUJET IDENTIFIÉ</small>
    </div>
  );
}

export function Verrouillage() {
  const [cle, setCle] = useState(0);
  return (
    <button type="button" className="lb-verrou" key={cle} onClick={() => setCle((k) => k + 1)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/franck.jpg" alt="" />
      <span className="cadre">
        <i />
        <i />
        <i />
        <i />
      </span>
      <small>CIBLE VERROUILLÉE</small>
    </button>
  );
}

export function Oscilloscope() {
  return (
    <Toile
      init={() => null}
      dessine={(g, w, h, t, _e, m) => {
        g.fillStyle = "rgba(0,8,4,.3)";
        g.fillRect(0, 0, w, h);
        g.strokeStyle = "rgba(61,214,176,.12)";
        g.lineWidth = 1;
        for (let x = 0; x < w; x += 24) {
          g.beginPath();
          g.moveTo(x, 0);
          g.lineTo(x, h);
          g.stroke();
        }
        for (let y = 0; y < h; y += 24) {
          g.beginPath();
          g.moveTo(0, y);
          g.lineTo(w, y);
          g.stroke();
        }
        const a = m ? 1 + (m[0] / w) * 4 : 3;
        const b = m ? 1 + (m[1] / h) * 4 : 2;
        g.strokeStyle = "#3dd6b0";
        g.shadowColor = "#3dd6b0";
        g.shadowBlur = 10;
        g.lineWidth = 2;
        g.beginPath();
        for (let k = 0; k <= 400; k++) {
          const s = (k / 400) * Math.PI * 2;
          const x = w / 2 + Math.sin(a * s + t) * w * 0.38;
          const y = h / 2 + Math.sin(b * s) * h * 0.38;
          if (k === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
        g.shadowBlur = 0;
      }}
      enfants={<span className="lb-aide lb-sur-bas">bouge le doigt pour changer la figure</span>}
    />
  );
}

export function EcranCRT() {
  return (
    <div className="lb-crt">
      <div>
        <b>ODYSSÉE</b>
        <small>CANAL 03 · FRANCK J.H. CHRISTEN</small>
      </div>
    </div>
  );
}

/* ======================= 28 · Verre, encore ======================= */

const police = (t: number, poids = 800) => `${poids} ${t}px "Helvetica Neue", Helvetica, Arial, sans-serif`;

export function VerreConstellation() {
  const pos = useRef<[number, number] | null>(null);
  return (
    <VerreGL
      hauteur={280}
      anime
      reglages={{ bord: 40, force: 40, disp: 0.3, liq: 1, loupe: 0.3 }}
      peindre={(g, w, h, _i, t) => {
        const gr = g.createLinearGradient(0, 0, w, h);
        gr.addColorStop(0, "#040a1e");
        gr.addColorStop(1, "#0a0420");
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
        for (let k = 0; k < 90; k++) {
          g.fillStyle = `rgba(255,255,255,${0.3 + ((k * 37) % 10) / 15})`;
          g.fillRect((k * 97) % w, (k * 53) % h, 1.5, 1.5);
        }
        const s = Math.min(w, h) / 210;
        const ox = w / 2 - 100 * s;
        const oy = h / 2 - 100 * s;
        g.strokeStyle = "#8fd0ff";
        g.lineWidth = 2;
        g.beginPath();
        RONDS.forEach(([x, y], k) => (k ? g.lineTo(ox + x * s, oy + y * s) : g.moveTo(ox + x * s, oy + y * s)));
        g.stroke();
        RONDS.forEach(([x, y], k) => {
          g.fillStyle = "#fff";
          g.beginPath();
          g.arc(ox + x * s, oy + y * s, 4 + Math.sin(t * 2 + k) * 1.2, 0, Math.PI * 2);
          g.fill();
        });
      }}
      formes={(t, m, w, h) => {
        const c: [number, number] = m ?? [w / 2 + Math.cos(t * 0.5) * w * 0.25, h / 2 + Math.sin(t * 0.7) * h * 0.2];
        const p = pos.current ?? c;
        pos.current = [p[0] + (c[0] - p[0]) * 0.1, p[1] + (c[1] - p[1]) * 0.1];
        return [[pos.current[0], pos.current[1], Math.min(w, h) * 0.24]];
      }}
    />
  );
}

export function GoutteQuiTombe() {
  const etat = useRef({ y: 40, v: 0, x: 0 });
  return (
    <VerreGL
      hauteur={300}
      reglages={{ k: 70, bord: 34, force: 40, disp: 0.28, liq: 1.2, loupe: 0.08 }}
      peindre={(g, w, h) => {
        g.fillStyle = "#06091a";
        g.fillRect(0, 0, w, h);
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = police(Math.min(w / 5, 70));
        g.fillStyle = "#fff";
        g.fillText("TEODOR", w / 2, h * 0.38);
        g.font = police(Math.min(w / 14, 22), 500);
        g.fillStyle = "#8fd0ff";
        g.fillText("une goutte de verre qui tombe", w / 2, h * 0.56);
      }}
      formes={(_t, m, w, h, appui) => {
        const e = etat.current;
        if (!e.x) e.x = w / 2;
        if (appui && m) {
          e.x = m[0];
          e.y = m[1];
          e.v = 0;
        } else {
          e.v += 0.45;
          e.y += e.v;
          if (e.y > h - 40) {
            e.y = h - 40;
            e.v *= -0.55;
            if (Math.abs(e.v) < 1) {
              e.y = 40;
              e.v = 0;
              e.x = w * (0.25 + Math.random() * 0.5);
            }
          }
        }
        return [
          [e.x, e.y, 34],
          [w / 2, h + 60, w * 0.55],
        ];
      }}
      enfants={<span className="lb-aide lb-sur-bas">attrape la goutte et lâche-la</span>}
    />
  );
}

export function TroisBulles() {
  return (
    <VerreGL
      hauteur={260}
      reglages={{ k: 30, bord: 30, force: 36, disp: 0.35, liq: 0.6, loupe: 0.25 }}
      peindre={(g, w, h) => {
        const gr = g.createLinearGradient(0, 0, w, 0);
        gr.addColorStop(0, "#3550ff");
        gr.addColorStop(0.5, "#a040ff");
        gr.addColorStop(1, "#ff5a8a");
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
        g.fillStyle = "#fff";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = police(Math.min(w / 6.2, 64));
        g.fillText("ODYSSÉE", w / 2, h / 2);
      }}
      formes={(t, _m, w, h) =>
        [0, 1, 2].map((k) => {
          const a = t * 0.8 + (k * Math.PI * 2) / 3;
          return [w / 2 + Math.cos(a) * w * 0.28, h / 2 + Math.sin(a) * h * 0.22, Math.min(w, h) * 0.17] as [number, number, number];
        })
      }
    />
  );
}

export function DockLoupe() {
  const icones = ["🏠", "⭐", "📷", "✉️", "🎵", "⚙️", "💙"];
  return (
    <VerreGL
      hauteur={160}
      reglages={{ bord: 30, force: 26, disp: 0.2, liq: 0, loupe: 0.45 }}
      peindre={(g, w, h) => {
        g.fillStyle = "#0b0f1e";
        g.fillRect(0, 0, w, h);
        const pas = w / (icones.length + 1);
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = `${Math.min(30, pas * 0.6)}px sans-serif`;
        icones.forEach((ic, k) => {
          g.fillStyle = "rgba(255,255,255,.07)";
          g.beginPath();
          g.roundRect?.(pas * (k + 1) - 22, h / 2 - 22, 44, 44, 12);
          g.fill();
          g.fillText(ic, pas * (k + 1), h / 2 + 1);
        });
      }}
      formes={(t, m, w, h) => [[m ? m[0] : w / 2 + Math.sin(t * 0.8) * w * 0.35, h / 2, 44]]}
      enfants={<span className="lb-aide lb-sur-bas">glisse le long du dock</span>}
    />
  );
}

export function VerreAurore() {
  return (
    <VerreGL
      hauteur={260}
      anime
      reglages={{ k: 50, bord: 44, force: 50, disp: 0.25, liq: 2, loupe: 0.15 }}
      peindre={(g, w, h, _i, t) => {
        g.fillStyle = "#020610";
        g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = "lighter";
        for (let b = 0; b < 3; b++)
          for (let x = 0; x < w; x += 4) {
            const y = h * (0.4 + b * 0.1) + Math.sin(x * 0.012 + t * 0.8 + b) * 24;
            const hh = 70 + Math.sin(x * 0.02 + t + b * 2) * 30;
            const gr = g.createLinearGradient(0, y - hh, 0, y);
            const c = ["61,214,176", "27,161,226", "160,64,255"][b]!;
            gr.addColorStop(0, `rgba(${c},0)`);
            gr.addColorStop(1, `rgba(${c},.22)`);
            g.fillStyle = gr;
            g.fillRect(x, y - hh, 4, hh);
          }
        g.globalCompositeOperation = "source-over";
        g.fillStyle = "rgba(255,255,255,.9)";
        g.textAlign = "center";
        g.font = police(Math.min(w / 9, 40), 300);
        g.fillText("aurore boréale", w / 2, h * 0.82);
      }}
      formes={(t, m, w, h) => [
        [m ? m[0] : w * 0.35 + Math.sin(t * 0.4) * w * 0.15, m ? m[1] : h * 0.5, Math.min(w, h) * 0.22],
        [w * 0.7 + Math.cos(t * 0.5) * w * 0.1, h * 0.45 + Math.sin(t * 0.6) * h * 0.1, Math.min(w, h) * 0.14],
      ]}
    />
  );
}

export function CentreControle() {
  const [w, setW] = useState(true);
  const [b, setB] = useState(true);
  const [v, setV] = useState(70);
  const [l, setL] = useState(45);
  return (
    <div className="lg-fond cc">
      <i className="o1" />
      <i className="o2" />
      <i className="o3" />
      <div className="lb-cc">
        <div className="lg grand">
          <button type="button" className={w ? "on" : ""} onClick={() => setW((x) => !x)}>
            ✈︎
          </button>
          <button type="button" className={b ? "on b" : "b"} onClick={() => setB((x) => !x)}>
            ✦
          </button>
          <button type="button">◐</button>
          <button type="button">☾</button>
        </div>
        <div className="lg musique">
          <small>EN LECTURE</small>
          <b>La polymathie</b>
          <span>⏮ ▶︎ ⏭</span>
        </div>
        <label className="lg vertical" style={{ "--v": v } as CSSProperties}>
          <i />
          <input type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} aria-label="Lumière" />
          <span>☀︎</span>
        </label>
        <label className="lg vertical" style={{ "--v": l } as CSSProperties}>
          <i />
          <input type="range" min={0} max={100} value={l} onChange={(e) => setL(Number(e.target.value))} aria-label="Volume" />
          <span>♪</span>
        </label>
      </div>
    </div>
  );
}

/* ======================= 29 · Utiles ======================= */

export function Calendrier() {
  const [sel, setSel] = useState(1);
  const ev: Record<number, string> = { 1: "Endurreisen", 3: "L’Aube commence", 5: "Mise à jour d’Odyssée" };
  return (
    <div className="lb-cal">
      <b>Décembre 2026</b>
      <div className="grille">
        {["L", "M", "M", "J", "V", "S", "D"].map((j, k) => (
          <small key={k}>{j}</small>
        ))}
        <span />
        {Array.from({ length: 31 }, (_, k) => k + 1).map((d) => (
          <button key={d} type="button" className={`${d === sel ? "on" : ""}${ev[d] ? " ev" : ""}`} onClick={() => setSel(d)}>
            {d}
          </button>
        ))}
      </div>
      <p>{ev[sel] ? `${sel} décembre · ${ev[sel]}` : `${sel} décembre · rien de prévu`}</p>
    </div>
  );
}

export function RoueIOS() {
  const l = ["Polymathie", "Autoromantik", "Teodor", "Endurreisen", "L’Aube", "Odyssée", "Freya", "Les étoiles"];
  const ref = useRef<HTMLDivElement>(null);
  const [y, setY] = useState(0);
  const H = 40;
  return (
    <div className="lb-roue-ios">
      <div ref={ref} className="liste" onScroll={(e) => setY(e.currentTarget.scrollTop)}>
        <div style={{ height: H * 2 }} />
        {l.map((x, k) => {
          const d = (k * H - y) / H;
          return (
            <div key={x} className="item" style={{ transform: `rotateX(${-d * 22}deg)`, opacity: Math.max(0.15, 1 - Math.abs(d) * 0.35) }}>
              {x}
            </div>
          );
        })}
        <div style={{ height: H * 2 }} />
      </div>
      <i className="selection" />
    </div>
  );
}

export function PavePIN() {
  const [c, setC] = useState("");
  const [etat, setEtat] = useState<"" | "faux" | "ok">("");
  const tape = (n: string) => {
    if (etat) return;
    const v = (c + n).slice(0, 4);
    setC(v);
    if (v.length === 4) {
      const ok = v === "2007";
      setEtat(ok ? "ok" : "faux");
      window.setTimeout(() => (setC(""), setEtat("")), ok ? 1600 : 700);
    }
  };
  return (
    <div className={`lb-pin ${etat}`}>
      <div className="points">
        {[0, 1, 2, 3].map((k) => (
          <i key={k} className={k < c.length ? "on" : ""} />
        ))}
      </div>
      <small>{etat === "ok" ? "Bienvenue ✓" : "indice : l’année de naissance"}</small>
      <div className="pave">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((n, k) =>
          n === "" ? (
            <span key={k} />
          ) : (
            <button key={k} type="button" onClick={() => (n === "⌫" ? setC((x) => x.slice(0, -1)) : tape(n))}>
              {n}
            </button>
          ),
        )}
      </div>
    </div>
  );
}

export function RechercheDirecte() {
  const l = ["Polymathie", "Autoromantik", "Teodor", "Endurreisen", "L’Aube", "Odyssée", "Freya", "TTHPI", "H.M.B.K.", "Liquid Glass", "Constellation", "Décembre"];
  const [q, setQ] = useState("");
  const r = l.filter((x) => x.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="lb-rdirecte">
      <label>
        <Icone nom="search" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher…" />
      </label>
      <div className="res">
        {r.map((x) => {
          const i = x.toLowerCase().indexOf(q.toLowerCase());
          return (
            <span key={x}>
              {q ? (
                <>
                  {x.slice(0, i)}
                  <mark>{x.slice(i, i + q.length)}</mark>
                  {x.slice(i + q.length)}
                </>
              ) : (
                x
              )}
            </span>
          );
        })}
        {r.length === 0 ? <em>aucune étoile</em> : null}
      </div>
    </div>
  );
}

export function NoteEmoji() {
  const [v, setV] = useState(80);
  const visages = ["😢", "😕", "😐", "🙂", "😄", "😍"];
  const k = Math.min(5, Math.floor(v / 17));
  return (
    <div className="lb-emoji-note">
      <span key={k}>{visages[k]}</span>
      <input type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} aria-label="Avis" />
      <small>Ton avis sur Odyssée 0.3</small>
    </div>
  );
}

export function ListeReordonnable() {
  const [l, setL] = useState(["Chercher", "Relier", "Créer", "Montrer"]);
  const [prise, setPrise] = useState<number | null>(null);
  const [dy, setDy] = useState(0);
  const dep = useRef(0);
  const H = 50;
  return (
    <div className="lb-reord" style={{ height: l.length * H }}>
      {l.map((x, k) => {
        let pos = k;
        if (prise !== null && k !== prise) {
          const cible = Math.max(0, Math.min(l.length - 1, prise + Math.round(dy / H)));
          if (prise < k && cible >= k) pos = k - 1;
          if (prise > k && cible <= k) pos = k + 1;
        }
        const enMain = prise === k;
        return (
          <div
            key={x}
            className={enMain ? "main" : ""}
            style={{ transform: `translateY(${enMain ? k * H + dy : pos * H}px)` }}
            onPointerDown={(e) => {
              setPrise(k);
              dep.current = e.clientY;
              setDy(0);
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => enMain && setDy(e.clientY - dep.current)}
            onPointerUp={() => {
              if (prise === null) return;
              const cible = Math.max(0, Math.min(l.length - 1, prise + Math.round(dy / H)));
              setL((a) => {
                const b = [...a];
                const [it] = b.splice(prise, 1);
                b.splice(cible, 0, it!);
                return b;
              });
              setPrise(null);
              setDy(0);
            }}
          >
            <span className="poignee">⋮⋮</span>
            {x}
          </div>
        );
      })}
    </div>
  );
}

export function Minuteur() {
  const [reste, setReste] = useState(25 * 60);
  const [lance, setLance] = useState(false);
  useEffect(() => {
    if (!lance) return;
    const id = window.setInterval(() => setReste((r) => (r <= 1 ? (setLance(false), 25 * 60) : r - 1)), 1000);
    return () => window.clearInterval(id);
  }, [lance]);
  const C = 2 * Math.PI * 56;
  return (
    <div className="lb-minuteur">
      <svg viewBox="0 0 130 130">
        <circle cx="65" cy="65" r="56" className="f" />
        <circle cx="65" cy="65" r="56" className="p" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - reste / 1500) }} />
      </svg>
      <b>
        {String(Math.floor(reste / 60)).padStart(2, "0")}:{String(reste % 60).padStart(2, "0")}
      </b>
      <button type="button" className="lb-bouton" onClick={() => setLance((x) => !x)}>
        {lance ? "Pause" : "Concentration"}
      </button>
    </div>
  );
}

const CITATIONS = [
  ["Chercher partout, relier ce qui semble séparé.", "La polymathie"],
  ["S’aimer soi-même comme on aime un paysage.", "L’autoromantisme"],
  ["Je fais tout différemment.", "Franck J.H. Christen"],
  ["Ce que personne ne voulait regarder, je l’ai regardé.", "Franck J.H. Christen"],
];
export function CitationDuJour() {
  const [k, setK] = useState(0);
  return (
    <div className="lb-citation">
      <span className="guillemet">“</span>
      <q key={k}>{CITATIONS[k]![0]}</q>
      <small>— {CITATIONS[k]![1]}</small>
      <button type="button" className="lb-lien" onClick={() => setK((x) => (x + 1) % CITATIONS.length)}>
        une autre
      </button>
    </div>
  );
}

/* ======================= 30 · Décembre ======================= */

export function CalendrierAvent() {
  const [o, setO] = useState<number[]>([]);
  const cadeaux = ["⭐", "💙", "🎁", "❄️", "🌹", "✨", "🎄", "🕯️"];
  return (
    <div className="lb-avent">
      {Array.from({ length: 24 }, (_, k) => k + 1).map((d) => (
        <button key={d} type="button" className={o.includes(d) ? "ouvert" : ""} onClick={() => setO((a) => (a.includes(d) ? a : [...a, d]))}>
          <span className="dedans">{cadeaux[d % cadeaux.length]}</span>
          <span className="porte">{d}</span>
        </button>
      ))}
    </div>
  );
}

export function Guirlande() {
  const [mode, setMode] = useState(0);
  const couleurs = ["#ff5a5a", "#ffd36b", "#3dd6b0", "#8fd0ff", "#d58cff"];
  return (
    <button type="button" className={`lb-guirlande m${mode}`} onClick={() => setMode((m) => (m + 1) % 3)}>
      <svg viewBox="0 0 300 60" preserveAspectRatio="none">
        <path d="M0 10 Q75 60 150 20 T300 15" />
      </svg>
      {Array.from({ length: 12 }, (_, k) => (
        <i key={k} style={{ left: `${4 + k * 8}%`, top: `${18 + Math.sin(k * 0.9) * 12 + (k % 2) * 6}px`, "--c": couleurs[k % couleurs.length], "--k": k } as CSSProperties} />
      ))}
      <small className="lb-aide">touche pour changer de rythme</small>
    </button>
  );
}

export function BouleANeige() {
  const [cle, setCle] = useState(0);
  const flocons = useMemo(() => Array.from({ length: 40 }, (_, k) => ({ x: (k * 37) % 100, d: (k * 0.21) % 4, s: 2 + (k % 3) })), []);
  return (
    <button type="button" className="lb-boule" onClick={() => setCle((k) => k + 1)}>
      <span className="verre" key={cle}>
        {flocons.map((f, k) => (
          <i key={k} style={{ left: `${f.x}%`, width: f.s, height: f.s, animationDelay: `${f.d}s` }} />
        ))}
        <span className="mini">
          <Logo />
        </span>
      </span>
      <span className="socle" />
      <small className="lb-aide">secoue-la</small>
    </button>
  );
}

export function SapinParticules() {
  return (
    <Toile
      className="lb-h240"
      init={() => null}
      dessine={(g, w, h, t) => {
        g.fillStyle = "rgba(0,4,10,.35)";
        g.fillRect(0, 0, w, h);
        const cx = w / 2;
        const haut = h * 0.12;
        const bas = h * 0.9;
        for (let k = 0; k < 220; k++) {
          const p = k / 220;
          const y = haut + p * (bas - haut);
          const r = p * h * 0.32;
          const a = p * 40 + t * 1.5;
          const x = cx + Math.cos(a) * r;
          const z = Math.sin(a);
          g.fillStyle = k % 9 === 0 ? `hsl(${(k * 40) % 360},90%,70%)` : `rgba(61,214,176,${0.3 + (z + 1) * 0.35})`;
          g.fillRect(x, y, z > 0 ? 2.2 : 1.2, z > 0 ? 2.2 : 1.2);
        }
        g.fillStyle = "#ffd36b";
        g.shadowColor = "#ffd36b";
        g.shadowBlur = 16;
        g.beginPath();
        g.arc(cx, haut - 6, 5 + Math.sin(t * 3), 0, Math.PI * 2);
        g.fill();
        g.shadowBlur = 0;
      }}
    />
  );
}

export function CadeauOuvre() {
  const [o, setO] = useState(false);
  return (
    <button type="button" className={`lb-cadeau${o ? " ouvert" : ""}`} onClick={() => setO((x) => !x)}>
      <span className="surprise">
        <Teodor humeur="joie" teinte={[224, 177, 0]} matiere="paillettes" ouverture={false} />
      </span>
      <span className="boite" />
      <span className="couvercle" />
      <small className="lb-aide">{o ? "surprise !" : "ouvre le cadeau"}</small>
    </button>
  );
}

export function Bougie() {
  const [eteinte, setEteinte] = useState(false);
  return (
    <button type="button" className={`lb-bougie${eteinte ? " eteinte" : ""}`} onClick={() => setEteinte((x) => !x)}>
      <span className="flamme" />
      <span className="fumee" />
      <span className="cire" />
      <small className="lb-aide">{eteinte ? "rallume-la" : "souffle (touche)"}</small>
    </button>
  );
}

/* ======================= 31 · Typographie ======================= */

export function TexteRespire() {
  return <b className="lb-respire-t">respire</b>;
}

export function RubanTexte() {
  const mots = "ODYSSÉE · TEODOR · POLYMATH · ";
  return (
    <div className="lb-ruban">
      {[...mots + mots].map((c, k) => (
        <span key={k} style={{ transform: `rotateY(${(k * 360) / (mots.length * 2)}deg) translateZ(120px)` }}>
          {c}
        </span>
      ))}
    </div>
  );
}

export function LettresTombent() {
  const [cle, setCle] = useState(0);
  const lettres = useMemo(() => [..."GRAVITÉ"].map((c, k) => ({ c, r: ((k * 47) % 60) - 30, d: k * 0.08 })), []);
  return (
    <button type="button" className="lb-tombent" key={cle} onClick={() => setCle((k) => k + 1)}>
      {lettres.map((l, k) => (
        <span key={k} style={{ "--r": `${l.r}deg`, animationDelay: `${l.d}s` } as CSSProperties}>
          {l.c}
        </span>
      ))}
      <small className="lb-aide">touche pour recommencer</small>
    </button>
  );
}

export function Kaleido() {
  return (
    <div className="lb-kaleido">
      {[0, 1, 2, 3].map((k) => (
        <b key={k} className={`q${k}`}>
          FJHC
        </b>
      ))}
    </div>
  );
}

export function PointsTexte({ texte = "TEODOR" }: { texte?: string }) {
  return (
    <Toile<{ pts: { x: number; y: number; ox: number; oy: number }[] }>
      init={(w, h) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const g = c.getContext("2d")!;
        g.fillStyle = "#fff";
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = `800 ${Math.min(w / (texte.length * 0.72), 90)}px "Helvetica Neue", Helvetica, Arial, sans-serif`;
        g.fillText(texte, w / 2, h / 2);
        const d = g.getImageData(0, 0, w, h).data;
        const pts = [];
        for (let y = 0; y < h; y += 5) for (let x = 0; x < w; x += 5) if (d[(y * w + x) * 4 + 3]! > 128) pts.push({ x, y, ox: 0, oy: 0 });
        return { pts };
      }}
      dessine={(g, w, h, _t, e, m) => {
        g.clearRect(0, 0, w, h);
        for (const p of e.pts) {
          let tx = 0;
          let ty = 0;
          if (m) {
            const dx = p.x - m[0];
            const dy = p.y - m[1];
            const d = Math.hypot(dx, dy);
            if (d < 60) {
              tx = (dx / (d || 1)) * (60 - d) * 0.8;
              ty = (dy / (d || 1)) * (60 - d) * 0.8;
            }
          }
          p.ox += (tx - p.ox) * 0.15;
          p.oy += (ty - p.oy) * 0.15;
          g.fillStyle = Math.hypot(p.ox, p.oy) > 4 ? "#8fd0ff" : "#fff";
          g.fillRect(p.x + p.ox - 1.2, p.y + p.oy - 1.2, 2.4, 2.4);
        }
      }}
      enfants={<span className="lb-aide lb-sur-bas">passe le doigt dans les lettres</span>}
    />
  );
}

export function BandesCroisees() {
  return (
    <div className="lb-bandes">
      <div className="a">
        <span>ODYSSÉE 0.3 ✦ ODYSSÉE 0.3 ✦ ODYSSÉE 0.3 ✦ ODYSSÉE 0.3 ✦ </span>
        <span>ODYSSÉE 0.3 ✦ ODYSSÉE 0.3 ✦ ODYSSÉE 0.3 ✦ ODYSSÉE 0.3 ✦ </span>
      </div>
      <div className="b">
        <span>TEODOR ✦ POLYMATH ✦ TEODOR ✦ POLYMATH ✦ TEODOR ✦ POLYMATH ✦ </span>
        <span>TEODOR ✦ POLYMATH ✦ TEODOR ✦ POLYMATH ✦ TEODOR ✦ POLYMATH ✦ </span>
      </div>
    </div>
  );
}

/* ======================= 32 · Ambiances ======================= */

export function PluieVitre() {
  return (
    <Toile<{ g: { x: number; y: number; r: number; v: number }[]; img: HTMLImageElement }>
      className="lb-h240 lb-pluie"
      init={(w, h) => {
        const img = new Image();
        img.src = "/media/franck-poster.jpg";
        return { g: Array.from({ length: 40 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 2 + Math.random() * 5, v: 0 })), img };
      }}
      dessine={(g, w, h, _t, e) => {
        g.clearRect(0, 0, w, h);
        if (Math.random() < 0.3) e.g.push({ x: Math.random() * w, y: Math.random() * h * 0.3, r: 1.5 + Math.random() * 4, v: 0 });
        for (const d of e.g) {
          if (d.r > 3.5) d.v = Math.min(4, d.v + 0.04);
          d.y += d.v;
          const gr = g.createRadialGradient(d.x - d.r * 0.3, d.y - d.r * 0.3, 0, d.x, d.y, d.r);
          gr.addColorStop(0, "rgba(255,255,255,.7)");
          gr.addColorStop(0.6, "rgba(160,190,230,.25)");
          gr.addColorStop(1, "rgba(0,0,0,.35)");
          g.fillStyle = gr;
          g.beginPath();
          g.ellipse(d.x, d.y, d.r * 0.85, d.r, 0, 0, Math.PI * 2);
          g.fill();
          if (d.v > 0) {
            g.fillStyle = "rgba(200,220,255,.08)";
            g.fillRect(d.x - d.r * 0.3, d.y - 30, d.r * 0.6, 30);
          }
        }
        e.g = e.g.filter((d) => d.y < h + 10).slice(-160);
      }}
    />
  );
}

export function Lave() {
  return (
    <div className="lb-lave">
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="lb-lave-goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="12" result="f" />
          <feColorMatrix in="f" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" />
        </filter>
      </svg>
      <div className="blobs">
        {Array.from({ length: 7 }, (_, k) => (
          <i key={k} style={{ left: `${10 + k * 12}%`, animationDelay: `${-k * 1.7}s`, animationDuration: `${8 + (k % 3) * 3}s`, width: 40 + (k % 3) * 18, height: 40 + (k % 3) * 18 }} />
        ))}
      </div>
    </div>
  );
}

export function Ocean() {
  return (
    <div className="lb-ocean">
      <i className="lune" />
      {[0, 1, 2, 3].map((k) => (
        <svg key={k} className={`v v${k}`} viewBox="0 0 800 100" preserveAspectRatio="none">
          <path d="M0 50 Q100 20 200 50 T400 50 T600 50 T800 50 V100 H0 Z" />
        </svg>
      ))}
    </div>
  );
}

export function Orage() {
  return (
    <Toile<{ eclair: { pts: [number, number][]; a: number } | null; prochain: number }>
      className="lb-h240"
      init={() => ({ eclair: null, prochain: 1 })}
      dessine={(g, w, h, t, e, m, appui) => {
        g.fillStyle = "rgba(4,6,16,.35)";
        g.fillRect(0, 0, w, h);
        if ((t > e.prochain || (appui && !e.eclair)) && !e.eclair) {
          let x = m && appui ? m[0] : w * (0.2 + Math.random() * 0.6);
          let y = 0;
          const pts: [number, number][] = [[x, y]];
          while (y < h) {
            x += (Math.random() - 0.5) * 40;
            y += 10 + Math.random() * 20;
            pts.push([x, y]);
          }
          e.eclair = { pts, a: 1 };
          e.prochain = t + 1.5 + Math.random() * 3;
        }
        if (e.eclair) {
          g.fillStyle = `rgba(180,200,255,${e.eclair.a * 0.25})`;
          g.fillRect(0, 0, w, h);
          g.strokeStyle = `rgba(230,240,255,${e.eclair.a})`;
          g.shadowColor = "#8fd0ff";
          g.shadowBlur = 18;
          g.lineWidth = 2.5;
          g.beginPath();
          e.eclair.pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
          g.stroke();
          g.shadowBlur = 0;
          e.eclair.a -= 0.07;
          if (e.eclair.a <= 0) e.eclair = null;
        }
      }}
      enfants={<span className="lb-aide lb-sur-bas">touche pour appeler la foudre</span>}
    />
  );
}

export function LeFil() {
  return (
    <Toile<{ p: { x: number; y: number; px: number; py: number }[] }>
      className="lb-h240"
      init={(w) => ({ p: Array.from({ length: 30 }, (_, k) => ({ x: w / 2, y: 10 + k * 7, px: w / 2, py: 10 + k * 7 })) })}
      dessine={(g, w, h, t, e, m) => {
        g.clearRect(0, 0, w, h);
        const p = e.p;
        p[0]!.x = p[0]!.px = w / 2;
        p[0]!.y = p[0]!.py = 10;
        for (let k = 1; k < p.length; k++) {
          const q = p[k]!;
          const vx = (q.x - q.px) * 0.98;
          const vy = (q.y - q.py) * 0.98;
          q.px = q.x;
          q.py = q.y;
          q.x += vx + Math.sin(t + k * 0.3) * 0.05;
          q.y += vy + 0.35;
        }
        if (m) {
          const d = p[p.length - 1]!;
          d.x += (m[0] - d.x) * 0.3;
          d.y += (m[1] - d.y) * 0.3;
        }
        for (let it = 0; it < 6; it++)
          for (let k = 1; k < p.length; k++) {
            const a = p[k - 1]!;
            const b = p[k]!;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.hypot(dx, dy) || 1;
            const diff = (d - 7) / d;
            if (k > 1) {
              a.x += dx * diff * 0.5;
              a.y += dy * diff * 0.5;
            }
            b.x -= dx * diff * 0.5;
            b.y -= dy * diff * 0.5;
          }
        g.strokeStyle = "rgba(255,255,255,.85)";
        g.lineWidth = 1.5;
        g.beginPath();
        p.forEach((q, k) => (k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
        g.stroke();
        const d = p[p.length - 1]!;
        const gr = g.createRadialGradient(d.x, d.y, 0, d.x, d.y, 18);
        gr.addColorStop(0, "#fff");
        gr.addColorStop(0.3, "rgba(143,208,255,.6)");
        gr.addColorStop(1, "rgba(143,208,255,0)");
        g.fillStyle = gr;
        g.beginPath();
        g.arc(d.x, d.y, 18, 0, Math.PI * 2);
        g.fill();
      }}
      enfants={<span className="lb-aide lb-sur-bas">tire le fil</span>}
    />
  );
}

export function Kaleidoscope() {
  return (
    <Toile
      className="lb-h240"
      init={() => null}
      dessine={(g, w, h, t, _e, m) => {
        g.fillStyle = "rgba(0,0,0,.15)";
        g.fillRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;
        const n = 12;
        for (let s = 0; s < n; s++) {
          g.save();
          g.translate(cx, cy);
          g.rotate((s * Math.PI * 2) / n + t * 0.1);
          if (s % 2) g.scale(1, -1);
          for (let k = 0; k < 4; k++) {
            const r = 20 + k * 22 + Math.sin(t * 1.3 + k) * 10 + (m ? (m[0] / w) * 30 : 0);
            g.fillStyle = `hsla(${(t * 40 + k * 50) % 360}, 90%, 65%, .5)`;
            g.beginPath();
            g.ellipse(r, 8 + k * 2, 6 + k * 2, 3 + k, t + k, 0, Math.PI * 2);
            g.fill();
          }
          g.restore();
        }
      }}
    />
  );
}

/* ======================= 33 · Finitions ======================= */

export function TransitionPage() {
  const [p, setP] = useState(0);
  const pages = [
    ["Startseite", "#0e3550"],
    ["Wer bin ich", "#2a1650"],
    ["Projekte", "#0c3a30"],
  ];
  return (
    <div className="lb-transition">
      {pages.map(([n, c], k) => (
        <div key={n} className={k === p ? "on" : ""} style={{ background: c }}>
          <b>{n}</b>
        </div>
      ))}
      <nav>
        {pages.map(([n], k) => (
          <button key={n} type="button" className={k === p ? "on" : ""} onClick={() => setP(k)}>
            {n}
          </button>
        ))}
      </nav>
    </div>
  );
}

export function Bienvenue() {
  const [cle, setCle] = useState(0);
  return (
    <button type="button" className="lb-bienvenue" key={cle} onClick={() => setCle((k) => k + 1)}>
      <span className="logo-b">
        <Logo anime />
      </span>
      <b>Franck J.H. Christen</b>
      <small>ODYSSÉE 0.3</small>
    </button>
  );
}

export function EnLigne() {
  const [en, setEn] = useState(true);
  return (
    <button type="button" className={`lb-enligne${en ? " on" : ""}`} onClick={() => setEn((x) => !x)}>
      <i />
      {en ? "Teodor est en ligne" : "Teodor se repose"}
    </button>
  );
}

export function ThemeVague() {
  const [clair, setClair] = useState(false);
  const [o, setO] = useState<[number, number]>([50, 50]);
  return (
    <div className={`lb-theme${clair ? " clair" : ""}`} style={{ "--ox": `${o[0]}%`, "--oy": `${o[1]}%` } as CSSProperties}>
      <div className="couche">
        <b>{clair ? "Mode clair" : "Mode sombre"}</b>
        <button
          type="button"
          onClick={(e) => {
            const r = e.currentTarget.parentElement!.getBoundingClientRect();
            setO([((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100]);
            setClair((x) => !x);
          }}
        >
          {clair ? "☾" : "☀︎"}
        </button>
      </div>
    </div>
  );
}

export function LangueQuiTourne() {
  const l = ["Willkommen", "Bienvenue", "Välkommen", "Degemer mat"];
  const [k, setK] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setK((x) => (x + 1) % l.length), 1600);
    return () => window.clearInterval(id);
  }, [l.length]);
  return (
    <div className="lb-langue-t">
      <span key={k}>{l[k]}</span>
      <small>DE · FR · SV · BR</small>
    </div>
  );
}

export function GrandPied() {
  const [ref, vu] = useVu<HTMLDivElement>(0.6);
  return (
    <div ref={ref} className={`lb-grand-pied${vu ? " vu" : ""}`}>
      <small>© 2026 · TOUS DROITS RÉSERVÉS</small>
      <b>CHRISTEN</b>
    </div>
  );
}
