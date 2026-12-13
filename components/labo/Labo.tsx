"use client";

/**
 * Le Labo (site test) : les effets les plus marquants des bibliothèques d'interface libres
 * (React Bits, Aceternity UI, Magic UI, Uiverse, shadcn/ui, 21st.dev, Origin UI, HyperUI, Preline),
 * réécrits pour Odyssée 0.3 : noir, bleu, coins tactiques. Aucune dépendance ajoutée.
 */
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type PointerEvent as PE } from "react";
import { Icone, type NomIcone } from "@/components/Icone";
import { Logo } from "@/components/Logo";
import { LogoOdyssee } from "@/components/LogoOdyssee";
import { avertir } from "@/components/Vigie";
import { YEUX } from "@/components/Yeux";
import "@/components/teodor/teodor.css";
import "./labo.css";
import {
  AnneauAube, AvantApres, AvatarsBulles, BarreLecture, BarreOnglets, CarteHolo, CarteRetournee, CartesExtensibles, Carrousel, CoeurEtoiles, Confettis,
  Egaliseur, Glitch, Hamburger, HorlogeVolets, Hyperespace, Lampe, LettresVague, Loupe, MachineAEcrire, MenuRadial, MotsQuiTournent, Notifications,
  PileCartes, RevelationDefilement, Squelette, TeodorHaut, TexteBrillant, Vagues,
} from "./Labo2";
import * as L3 from "./Labo3";
import * as L4 from "./Labo4";
import * as L5 from "./Labo5";
import * as L6 from "./Labo6";

const CARS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#/%&";
const calme = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Vrai quand l'élément est à l'écran (pour démarrer / mettre en pause). */
function useVu<T extends Element>(seuil = 0.25) {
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

function Coins() {
  return (
    <>
      <i className="lb-coin hg" />
      <i className="lb-coin hd" />
      <i className="lb-coin bg" />
      <i className="lb-coin bd" />
    </>
  );
}

/* ---------- le choix des effets ---------- */

type Choix = { liste: [number, string][]; a: (n: number) => boolean; basculer: (n: number, nom: string) => void; vider: () => void };
const ChoixCtx = createContext<Choix | null>(null);
const CLE = "labo-choix";

function useChoixEtat(): Choix {
  const [liste, setListe] = useState<[number, string][]>([]);
  useEffect(() => {
    try {
      const v = JSON.parse(window.localStorage.getItem(CLE) ?? "[]") as [number, string][];
      // eslint-disable-next-line react-hooks/set-state-in-effect -- le choix gardé n'existe que dans le navigateur
      if (Array.isArray(v)) setListe(v);
    } catch {}
  }, []);
  const garde = (l: [number, string][]) => {
    try {
      window.localStorage.setItem(CLE, JSON.stringify(l));
    } catch {}
  };
  return {
    liste,
    a: (n) => liste.some(([x]) => x === n),
    basculer: (n, nom) =>
      setListe((l) => {
        const v = l.some(([x]) => x === n) ? l.filter(([x]) => x !== n) : [...l, [n, nom] as [number, string]].sort((a, b) => a[0] - b[0]);
        garde(v);
        return v;
      }),
    vider: () => {
      garde([]);
      setListe([]);
    },
  };
}

function Bloc({ n, source, nom, children, large, className = "" }: { n: number; source: string; nom: string; children: ReactNode; large?: boolean; className?: string }) {
  const c = useContext(ChoixCtx);
  const pris = c?.a(n) ?? false;
  return (
    <section id={`effet-${n}`} className={`lb-bloc${large ? " large" : ""}${pris ? " pris" : ""} ${className}`}>
      <header>
        <small>{`// ${String(n).padStart(2, "0")} · ${source}`}</small>
        <b>{nom}</b>
      </header>
      <button type="button" className={`lb-ajout${pris ? " on" : ""}`} onClick={() => c?.basculer(n, nom)} aria-label={pris ? `Retirer l’effet ${n}` : `Ajouter l’effet ${n}`} aria-pressed={pris}>
        <span>{pris ? "✓" : "+"}</span>
      </button>
      <div className="lb-scene">{children}</div>
    </section>
  );
}

function PastilleChoix() {
  const c = useContext(ChoixCtx);
  const n = c?.liste.length ?? 0;
  if (!n) return null;
  return (
    <a href="#mes-effets" className="lb-pastille-choix" key={n}>
      <b>{n}</b> effet{n > 1 ? "s" : ""} choisi{n > 1 ? "s" : ""} ↓
    </a>
  );
}

function MesEffets() {
  const c = useContext(ChoixCtx);
  const [copie, setCopie] = useState(false);
  const liste = c?.liste ?? [];
  const texte = liste.length ? `Mes effets (${liste.length}) : ${liste.map(([n, nom]) => `${n} ${nom}`).join(", ")}` : "";
  const copier = async () => {
    try {
      await navigator.clipboard.writeText(texte);
      setCopie(true);
      window.setTimeout(() => setCopie(false), 2000);
    } catch {
      const t = document.getElementById("lb-texte-choix") as HTMLTextAreaElement | null;
      t?.select();
    }
  };
  return (
    <section id="mes-effets" className="lb-mes-effets">
      <small>{"// MES EFFETS"}</small>
      <h2>Ta sélection</h2>
      {liste.length === 0 ? (
        <p className="vide">Touche le + en haut à droite d’un effet pour l’ajouter ici.</p>
      ) : (
        <>
          <div className="lb-mes-liste">
            {liste.map(([n, nom]) => (
              <span key={n}>
                <a href={`#effet-${n}`}>
                  <b>{n}</b>
                  {nom}
                </a>
                <button type="button" onClick={() => c?.basculer(n, nom)} aria-label={`Retirer ${n}`}>
                  ×
                </button>
              </span>
            ))}
          </div>
          <textarea id="lb-texte-choix" readOnly value={texte} rows={3} onFocus={(e) => e.currentTarget.select()} />
          <div className="lb-mes-actions">
            <button type="button" className="lb-bouton" onClick={copier}>
              {copie ? "Copié ✓" : "Copier ma sélection"}
            </button>
            <button type="button" className="lb-lien" onClick={() => c?.vider()}>
              tout effacer
            </button>
          </div>
          <p className="aide">Copie, puis colle-le-moi dans la conversation.</p>
        </>
      )}
    </section>
  );
}

/* ---------- React Bits ---------- */

/** Aurore : des voiles de couleur qui dérivent lentement (fond du haut). */
function Aurore() {
  return (
    <div className="lb-aurore" aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  );
}

/** Particules : un champ d'étoiles qui s'écarte du doigt. */
function Particules() {
  const cv = useRef<HTMLCanvasElement>(null);
  const [boite, vu] = useVu<HTMLDivElement>(0.05);
  const souris = useRef<[number, number] | null>(null);
  useEffect(() => {
    const c = cv.current;
    if (!c || !vu) return;
    const g = c.getContext("2d");
    if (!g) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let w = 0;
    let h = 0;
    const taille = () => {
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    taille();
    const pts = Array.from({ length: 90 }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.15, vy: (Math.random() - 0.5) * 0.15, r: Math.random() * 1.4 + 0.4, ox: 0, oy: 0 }));
    let raf = 0;
    const pas = () => {
      raf = requestAnimationFrame(pas);
      g.clearRect(0, 0, w, h);
      const m = souris.current;
      for (const p of pts) {
        p.x = (p.x + p.vx + w) % w;
        p.y = (p.y + p.vy + h) % h;
        let tx = 0;
        let ty = 0;
        if (m) {
          const dx = p.x - m[0];
          const dy = p.y - m[1];
          const d = Math.hypot(dx, dy);
          if (d < 90) {
            const f = (1 - d / 90) * 28;
            tx = (dx / (d || 1)) * f;
            ty = (dy / (d || 1)) * f;
          }
        }
        p.ox += (tx - p.ox) * 0.12;
        p.oy += (ty - p.oy) * 0.12;
        g.beginPath();
        g.arc(p.x + p.ox, p.y + p.oy, p.r, 0, Math.PI * 2);
        g.fillStyle = p.r > 1.4 ? "#cfeaff" : "rgba(143,208,255,.7)";
        g.fill();
      }
      for (let a = 0; a < pts.length; a++)
        for (let b = a + 1; b < pts.length; b++) {
          const A = pts[a]!;
          const B = pts[b]!;
          const d = Math.hypot(A.x + A.ox - B.x - B.ox, A.y + A.oy - B.y - B.oy);
          if (d < 52) {
            g.strokeStyle = `rgba(143,208,255,${(1 - d / 52) * 0.35})`;
            g.lineWidth = 0.6;
            g.beginPath();
            g.moveTo(A.x + A.ox, A.y + A.oy);
            g.lineTo(B.x + B.ox, B.y + B.oy);
            g.stroke();
          }
        }
    };
    if (calme()) pas();
    else raf = requestAnimationFrame(pas);
    window.addEventListener("resize", taille);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", taille);
    };
  }, [vu]);
  const bouge = (e: PE<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    souris.current = [e.clientX - r.left, e.clientY - r.top];
  };
  return (
    <div ref={boite} className="lb-particules" onPointerMove={bouge} onPointerDown={bouge} onPointerLeave={() => (souris.current = null)}>
      <canvas ref={cv} />
      <span>touche les étoiles</span>
    </div>
  );
}

/** Texte décodé : les lettres se brouillent puis se remettent en place au survol / au toucher. */
function Decode({ texte }: { texte: string }) {
  const [v, setV] = useState(texte);
  const raf = useRef(0);
  const lance = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const t0 = performance.now();
    const pas = (n: number) => {
      const p = Math.min(1, (n - t0) / 900);
      const fixe = Math.floor(p * texte.length);
      setV([...texte].map((c, i) => (i < fixe || c === " " ? c : CARS[Math.floor(Math.random() * CARS.length)]!)).join(""));
      if (p < 1) raf.current = requestAnimationFrame(pas);
    };
    raf.current = requestAnimationFrame(pas);
  }, [texte]);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return (
    <button type="button" className="lb-decode" onPointerEnter={lance} onClick={lance}>
      {v}
    </button>
  );
}

/** Étincelles au clic. */
export function Etincelles({ children }: { children: ReactNode }) {
  const [eclats, setEclats] = useState<{ id: number; x: number; y: number }[]>([]);
  const n = useRef(0);
  const clic = (e: PE<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const id = ++n.current;
    setEclats((l) => [...l, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
    window.setTimeout(() => setEclats((l) => l.filter((x) => x.id !== id)), 650);
  };
  return (
    <div className="lb-etincelles" onPointerDown={clic}>
      {children}
      {eclats.map((e) => (
        <span key={e.id} className="lb-eclat" style={{ left: e.x, top: e.y }}>
          {Array.from({ length: 8 }, (_, k) => (
            <i key={k} style={{ "--a": `${k * 45}deg` } as CSSProperties} />
          ))}
        </span>
      ))}
    </div>
  );
}

/** Bouton aimanté : il suit un peu le doigt. */
function Aimant({ children }: { children: ReactNode }) {
  const [d, setD] = useState<[number, number]>([0, 0]);
  return (
    <div
      className="lb-aimant-zone"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setD([(e.clientX - r.left - r.width / 2) * 0.3, (e.clientY - r.top - r.height / 2) * 0.3]);
      }}
      onPointerLeave={() => setD([0, 0])}
    >
      <button type="button" className="lb-aimant" style={{ transform: `translate(${d[0]}px, ${d[1]}px)` }}>
        {children}
      </button>
    </div>
  );
}

/* ---------- Aceternity UI ---------- */

/** Météores qui traversent en diagonale. */
function Meteores({ nombre = 14 }: { nombre?: number }) {
  const m = useMemo(() => Array.from({ length: nombre }, (_, k) => ({ g: (k * 37) % 100, d: ((k * 53) % 40) / 10, t: 3 + ((k * 29) % 50) / 10 })), [nombre]);
  return (
    <div className="lb-meteores" aria-hidden="true">
      {m.map((x, k) => (
        <i key={k} style={{ left: `${x.g}%`, animationDelay: `${x.d}s`, animationDuration: `${x.t}s` }} />
      ))}
    </div>
  );
}

/** Carte projecteur : une lumière suit le doigt sur la carte. */
export function Projecteur({ children }: { children: ReactNode }) {
  const [p, setP] = useState<[number, number] | null>(null);
  return (
    <div
      className={`lb-projecteur${p ? " on" : ""}`}
      style={p ? ({ "--x": `${p[0]}px`, "--y": `${p[1]}px` } as CSSProperties) : undefined}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setP([e.clientX - r.left, e.clientY - r.top]);
      }}
      onPointerLeave={() => setP(null)}
    >
      {children}
      <Coins />
    </div>
  );
}

/** Carte 3D : elle s'incline vers le doigt, l'image ressort. */
function Carte3D() {
  const [r, setR] = useState<[number, number]>([0, 0]);
  return (
    <div
      className="lb-3d-zone"
      onPointerMove={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        setR([((e.clientY - b.top) / b.height - 0.5) * -16, ((e.clientX - b.left) / b.width - 0.5) * 18]);
      }}
      onPointerLeave={() => setR([0, 0])}
    >
      <div className="lb-3d" style={{ transform: `rotateX(${r[0]}deg) rotateY(${r[1]}deg)` }}>
        <small>{"// DOSSIER 01"}</small>
        <b>Franck J.H. Christen</b>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/franck-poster.jpg" alt="" />
        <Coins />
      </div>
    </div>
  );
}

/** Faisceaux : des lignes lumineuses qui glissent sur des courbes. */
function Faisceaux() {
  const chemins = ["M-20 160 C 80 40, 200 40, 420 120", "M-20 60 C 120 160, 260 -20, 420 60", "M-20 120 C 140 120, 220 200, 420 20", "M-20 20 C 100 60, 300 200, 420 160"];
  return (
    <svg className="lb-faisceaux" viewBox="0 0 400 180" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="lb-fx" x1="0" x2="1">
          <stop offset="0" stopColor="#1ba1e2" stopOpacity="0" />
          <stop offset=".5" stopColor="#cfeaff" />
          <stop offset="1" stopColor="#1ba1e2" stopOpacity="0" />
        </linearGradient>
      </defs>
      {chemins.map((d, k) => (
        <g key={k}>
          <path d={d} className="lb-fx-base" />
          <path d={d} className="lb-fx-trait" pathLength={1} style={{ animationDelay: `${k * 0.9}s` }} stroke="url(#lb-fx)" />
        </g>
      ))}
    </svg>
  );
}

/** Texte qui apparaît mot par mot, du flou au net. */
function Genere({ texte }: { texte: string }) {
  const [ref, vu] = useVu<HTMLParagraphElement>(0.5);
  return (
    <p ref={ref} className={`lb-genere${vu ? " vu" : ""}`}>
      {texte.split(" ").map((m, k) => (
        <span key={k} style={{ animationDelay: `${k * 70}ms` }}>
          {m}{" "}
        </span>
      ))}
    </p>
  );
}

/* ---------- Magic UI ---------- */

/** Compteur qui roule jusqu'à sa valeur. */
export function Compteur({ valeur, suffixe = "" }: { valeur: number; suffixe?: string }) {
  const [ref, vu] = useVu<HTMLSpanElement>(0.6);
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!vu) return;
    let raf = 0;
    const t0 = performance.now();
    const pas = (n: number) => {
      const p = Math.min(1, (n - t0) / 1400);
      setV(Math.round(valeur * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [vu, valeur]);
  return (
    <span ref={ref} className="lb-compteur">
      {v}
      {suffixe}
    </span>
  );
}

/** Défilé infini. */
function Defile({ mots, inverse }: { mots: string[]; inverse?: boolean }) {
  const l = [...mots, ...mots];
  return (
    <div className={`lb-defile${inverse ? " inverse" : ""}`}>
      <div>
        {l.map((m, k) => (
          <span key={k}>
            {m}
            <i>✦</i>
          </span>
        ))}
      </div>
    </div>
  );
}

/** Dock : les icônes grossissent sous le doigt. */
function Dock() {
  const icones: NomIcone[] = ["home", "person", "star", "search", "photo_camera", "mail", "settings"];
  const [x, setX] = useState<number | null>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const [centres, setCentres] = useState<number[]>([]);
  return (
    <div
      className="lb-dock"
      onPointerEnter={() => setCentres(refs.current.map((b) => (b ? b.getBoundingClientRect().left + b.offsetWidth / 2 : 0)))}
      onPointerMove={(e) => setX(e.clientX)}
      onPointerLeave={() => setX(null)}
    >
      {icones.map((n, k) => {
        const d = x === null || !centres[k] ? 999 : Math.abs(x - centres[k]!);
        const s = 1 + Math.max(0, 1 - d / 110) * 0.65;
        return (
          <button key={n} ref={(b) => void (refs.current[k] = b)} type="button" aria-label={n} style={{ "--s": s } as CSSProperties}>
            <Icone nom={n} />
          </button>
        );
      })}
    </div>
  );
}

/** Grille dont des cases s'allument au hasard. */
export function Grille() {
  const cases = useMemo(() => Array.from({ length: 18 }, (_, k) => ({ c: (k * 7) % 14, r: (k * 5) % 8, d: (k * 0.37) % 4 })), []);
  return (
    <div className="lb-grille" aria-hidden="true">
      {cases.map((c, k) => (
        <i key={k} style={{ gridColumn: c.c + 1, gridRow: c.r + 1, animationDelay: `${c.d}s` }} />
      ))}
    </div>
  );
}

/* ---------- shadcn/ui ---------- */

function Onglets() {
  const ong = ["Endurreisen", "L’Aube", "Cadran"];
  const [a, setA] = useState(0);
  return (
    <div className="lb-onglets">
      <div className="lb-onglets-liste" style={{ "--i": a, "--n": ong.length } as CSSProperties}>
        <i />
        {ong.map((o, k) => (
          <button key={o} type="button" className={k === a ? "on" : ""} onClick={() => setA(k)}>
            {o}
          </button>
        ))}
      </div>
      <p key={a} className="lb-onglets-corps">
        {["L’ouverture des projets, le 1er décembre 2026.", "Six mois, du 3 décembre 2026 au 3 juin 2027.", "L’heure du site, en direct."][a]}
      </p>
    </div>
  );
}

function Accordeon() {
  const items = [
    ["Qu’est-ce que la polymathie ?", "Chercher partout, relier ce qui semble séparé."],
    ["Qu’est-ce que l’autoromantisme ?", "S’aimer soi-même comme on aime un paysage."],
    ["Quand le site rouvre-t-il ?", "La mise à jour sortira au plus tard le 5 décembre."],
  ];
  const [o, setO] = useState(0);
  return (
    <div className="lb-accordeon">
      {items.map(([q, r], k) => (
        <div key={q} className={o === k ? "on" : ""}>
          <button type="button" onClick={() => setO(o === k ? -1 : k)}>
            {q}
            <Icone nom="expand_more" />
          </button>
          <div>
            <p>{r}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Uiverse ---------- */

function Interrupteur() {
  const [on, setOn] = useState(true);
  return (
    <button type="button" role="switch" aria-checked={on} className={`lb-inter${on ? " on" : ""}`} onClick={() => setOn((x) => !x)}>
      <i />
    </button>
  );
}

/* ---------- Origin UI ---------- */

function ChampFlottant() {
  const [v, setV] = useState("");
  return (
    <label className={`lb-champ${v ? " rempli" : ""}`}>
      <input value={v} onChange={(e) => setV(e.target.value)} />
      <span>Ton prénom</span>
    </label>
  );
}

function CodeSix() {
  const [c, setC] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="lb-code" onClick={() => ref.current?.focus()}>
      <input ref={ref} inputMode="numeric" maxLength={6} value={c} onChange={(e) => setC(e.target.value.replace(/\D/g, "").slice(0, 6))} aria-label="Code à 6 chiffres" />
      {Array.from({ length: 6 }, (_, k) => (
        <span key={k} className={k === c.length ? "actif" : c[k] ? "plein" : ""}>
          {c[k] ?? ""}
        </span>
      ))}
    </div>
  );
}

function Segments() {
  const s = ["Jour", "Semaine", "Mois"];
  const [a, setA] = useState(1);
  return (
    <div className="lb-segments" style={{ "--i": a } as CSSProperties}>
      <i />
      {s.map((x, k) => (
        <button key={x} type="button" className={a === k ? "on" : ""} onClick={() => setA(k)}>
          {x}
        </button>
      ))}
    </div>
  );
}

/* ---------- 21st.dev ---------- */

function Palette() {
  const [ouvert, setOuvert] = useState(false);
  const [q, setQ] = useState("");
  const tout: [NomIcone, string, string][] = [
    ["home", "Startseite", "/test"],
    ["person", "Wer bin ich", "/test/qui-suis-je"],
    ["star", "Projekte", "/test/projets"],
    ["lightbulb", "Labo", "/test/labo"],
  ];
  const l = tout.filter((x) => x[1].toLowerCase().includes(q.toLowerCase()));
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOuvert((o) => !o);
      }
      if (e.key === "Escape") setOuvert(false);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  return (
    <>
      <button type="button" className="lb-palette-ouvrir" onClick={() => setOuvert(true)}>
        <Icone nom="search" />
        Chercher…
        <kbd>⌘K</kbd>
      </button>
      {ouvert ? (
        <div className="lb-palette-fond" onClick={() => setOuvert(false)}>
          <div className="lb-palette" onClick={(e) => e.stopPropagation()}>
            <label>
              <Icone nom="search" />
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Aller à…" />
            </label>
            {l.map(([i, n, h]) => (
              <Link key={h} href={h} onClick={() => setOuvert(false)}>
                <Icone nom={i} />
                {n}
                <Icone nom="chevron_right" />
              </Link>
            ))}
            {l.length === 0 ? <p>Rien trouvé.</p> : null}
          </div>
        </div>
      ) : null}
    </>
  );
}

/* ---------- la page ---------- */

export function Labo() {
  const choix = useChoixEtat();
  useEffect(() => {
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
  }, []);
  return (
    <ChoixCtx.Provider value={choix}>
    <Etincelles>
      <div className="lb">
        <header className="lb-tete">
          <Link href="/test" className="lb-logos" aria-label="Odyssée 0.3">
            <Logo />
            <i />
            <LogoOdyssee />
          </Link>
          <Palette />
        </header>

        <BarreLecture />
        <section className="lb-hero">
          <Aurore />
          <Meteores />
          <TeodorHaut />
          <div className="lb-hero-txt">
            <a href="#liquid-glass" className="lb-lg-lien">
              ✦ Nouveau : Liquid Glass ↓
            </a>
            <small>{"// LABO · ODYSSÉE 0.3"}</small>
            <h1>
              <Decode texte="L’INTERFACE" />
              <br />
              <Decode texte="DE DEMAIN" />
            </h1>
            <Genere texte="Tous les effets des bibliothèques libres, réunis et réécrits aux couleurs d’Odyssée. Touche, survole, appuie : tout réagit." />
          </div>
        </section>

        {/* les cinq yeux proposés pour l'avertissement : on en touche un, la vraie plaque s'ouvre avec lui */}
        <section className="lb-selection lb-yeux">
          <small>{"// AVERTISSEMENT · 5 YEUX"}</small>
          <h2>Choisis ton œil</h2>
          <div className="lb-yeux-liste">
            {YEUX.map((y, k) => (
              <button key={y.nom} type="button" onClick={() => avertir("clics", 3, k)}>
                <b>{k + 1}</b> {y.nom}
              </button>
            ))}
          </div>
        </section>

        <Defile mots={["POLYMATH", "AUTOROMANTIKER", "TTHPI", "ADHS", "H.M.B.K.", "ODYSSÉE 0.3"]} />
        <Defile mots={["REACT BITS", "ACETERNITY", "MAGIC UI", "UIVERSE", "SHADCN", "21ST.DEV", "ORIGIN UI", "HYPERUI", "PRELINE"]} inverse />

        <section className="lb-selection">
          <small>{"// MA SÉLECTION POUR TOI"}</small>
          <h2>Les 14 que je garderais</h2>
          <p>Parmi les 224 effets, voici ceux qui te ressemblent le plus : Teodor, les étoiles, le verre, le bleu, et la touche Odyssée. Touche-en un pour y aller.</p>
          <div className="lb-selection-liste">
            <a href="#effet-105">
              <b>105</b>
              <span>
                <strong>Lentille Liquid Glass</strong>
                <small>Sur la photo d’accueil : ton nom vu à travers le verre.</small>
              </span>
            </a>
            <a href="#effet-187">
              <b>187</b>
              <span>
                <strong>Verre sur la constellation</strong>
                <small>Ton logo qui respire sous une goutte de verre.</small>
              </span>
            </a>
            <a href="#effet-109">
              <b>109</b>
              <span>
                <strong>Onglets en verre</strong>
                <small>La barre du haut d’Odyssée, en verre liquide.</small>
              </span>
            </a>
            <a href="#effet-24">
              <b>24</b>
              <span>
                <strong>Horloge à volets</strong>
                <small>Le compte à rebours d’Endurreisen, en volets.</small>
              </span>
            </a>
            <a href="#effet-181">
              <b>181</b>
              <span>
                <strong>Démarrage du système</strong>
                <small>Une nouvelle intro, plus Odyssée que jamais.</small>
              </span>
            </a>
            <a href="#effet-217">
              <b>217</b>
              <span>
                <strong>Le fil</strong>
                <small>Ton fil infini, que l’on tire du doigt.</small>
              </span>
            </a>
            <a href="#effet-21">
              <b>21</b>
              <span>
                <strong>Révélation au défilement</strong>
                <small>Pour lire « Wer bin ich » mot à mot.</small>
              </span>
            </a>
            <a href="#effet-29">
              <b>29</b>
              <span>
                <strong>Avant / maintenant</strong>
                <small>Toi enfant et toi aujourd’hui, dans « Wer bin ich ».</small>
              </span>
            </a>
            <a href="#effet-71">
              <b>71</b>
              <span>
                <strong>Surligneur</strong>
                <small>Pour souligner l’essentiel de tes textes.</small>
              </span>
            </a>
            <a href="#effet-34">
              <b>34</b>
              <span>
                <strong>Notifications</strong>
                <small>Pour annoncer les nouveautés, avec Teodor.</small>
              </span>
            </a>
            <a href="#effet-171">
              <b>171</b>
              <span>
                <strong>Relie les étoiles</strong>
                <small>Un easter egg : redessiner ta constellation.</small>
              </span>
            </a>
            <a href="#effet-62">
              <b>62</b>
              <span>
                <strong>Les couleurs de Teodor</strong>
                <small>Teodor dans toutes ses matières.</small>
              </span>
            </a>
            <a href="#effet-201">
              <b>201</b>
              <span>
                <strong>Calendrier de l’Avent</strong>
                <small>Une surprise par jour en décembre.</small>
              </span>
            </a>
            <a href="#effet-182">
              <b>182</b>
              <span>
                <strong>Terminal</strong>
                <small>Un easter egg pour les curieux.</small>
              </span>
            </a>
          </div>
        </section>

        <div className="lb-grid">
          <h2 className="lb-chapitre"><small>{"// SÉRIE 01"}</small>Les essentiels</h2>
          <Bloc n={1} source="REACT BITS" nom="Particules" large>
            <Particules />
          </Bloc>
          <Bloc n={2} source="REACT BITS" nom="Texte décodé">
            <div className="lb-centre">
              <Decode texte="FRANCK J.H. CHRISTEN" />
              <small className="lb-aide">survole ou touche</small>
            </div>
          </Bloc>
          <Bloc n={3} source="REACT BITS" nom="Bouton aimanté">
            <div className="lb-centre">
              <Aimant>Wer bin ich →</Aimant>
            </div>
          </Bloc>
          <Bloc n={4} source="ACETERNITY UI" nom="Carte projecteur">
            <Projecteur>
              <small>{"// MISSIONEN"}</small>
              <b className="lb-gros">01</b>
              <b>Projekte</b>
            </Projecteur>
          </Bloc>
          <Bloc n={5} source="ACETERNITY UI" nom="Carte 3D">
            <Carte3D />
          </Bloc>
          <Bloc n={6} source="ACETERNITY UI" nom="Faisceaux" large>
            <div className="lb-faisceaux-boite">
              <Faisceaux />
              <b>Endurreisen</b>
            </div>
          </Bloc>
          <Bloc n={7} source="MAGIC UI" nom="Bordure lumineuse">
            <div className="lb-centre">
              <div className="lb-bordure">
                <small>{"// LIVE"}</small>
                <b>Öffnung am 1. Dezember</b>
              </div>
            </div>
          </Bloc>
          <Bloc n={8} source="MAGIC UI" nom="Bouton scintillant">
            <div className="lb-centre">
              <button type="button" className="lb-scintille">
                <span>Startseite</span>
              </button>
            </div>
          </Bloc>
          <Bloc n={9} source="MAGIC UI" nom="Compteurs" large>
            <div className="lb-stats">
              <div>
                <Compteur valeur={2007} />
                <small>NÉ EN</small>
              </div>
              <div>
                <Compteur valeur={99} suffixe="%" />
                <small>ENDURREISEN</small>
              </div>
              <div>
                <Compteur valeur={182} />
                <small>JOURS DE L’AUBE</small>
              </div>
            </div>
          </Bloc>
          <Bloc n={10} source="MAGIC UI" nom="Dock" large>
            <div className="lb-centre">
              <Dock />
            </div>
          </Bloc>
          <Bloc n={11} source="MAGIC UI" nom="Grille vivante">
            <div className="lb-grille-boite">
              <Grille />
              <b>Odyssée</b>
            </div>
          </Bloc>
          <Bloc n={12} source="UIVERSE" nom="Interrupteur et chargement">
            <div className="lb-centre lb-rangee">
              <Interrupteur />
              <span className="lb-charge">
                <i />
                <i />
                <i />
              </span>
              <span className="lb-anneau" />
            </div>
          </Bloc>
          <Bloc n={13} source="SHADCN/UI" nom="Onglets">
            <Onglets />
          </Bloc>
          <Bloc n={14} source="SHADCN/UI" nom="Accordéon">
            <Accordeon />
          </Bloc>
          <Bloc n={15} source="ORIGIN UI" nom="Champs">
            <div className="lb-colonne">
              <ChampFlottant />
              <CodeSix />
              <Segments />
            </div>
          </Bloc>
          <Bloc n={16} source="21ST.DEV" nom="Palette de commandes">
            <div className="lb-centre">
              <Palette />
              <small className="lb-aide">ou ⌘K / Ctrl K</small>
            </div>
          </Bloc>
          <Bloc n={17} source="HYPERUI · PRELINE" nom="Chronologie" large>
            <ol className="lb-chrono">
              {[
                ["2007", "Naissance", "En France."],
                ["0.1 → 0.2", "Odyssée", "Le premier système du site."],
                ["01.12.2026", "Endurreisen", "L’ouverture des projets."],
                ["03.12.2026", "L’Aube", "Six mois jusqu’au 3 juin 2027."],
              ].map(([d, t, p]) => (
                <li key={t}>
                  <small>{d}</small>
                  <b>{t}</b>
                  <p>{p}</p>
                </li>
              ))}
            </ol>
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 02"}</small>Textes</h2>
          <Bloc n={18} source="MAGIC UI" nom="Texte brillant">
            <div className="lb-centre"><TexteBrillant /></div>
          </Bloc>
          <Bloc n={19} source="REACT BITS" nom="Machine à écrire">
            <div className="lb-centre"><MachineAEcrire /></div>
          </Bloc>
          <Bloc n={20} source="MAGIC UI" nom="Mots qui tournent">
            <div className="lb-centre"><MotsQuiTournent /></div>
          </Bloc>
          <Bloc n={21} source="REACT BITS" nom="Révélation au défilement" large>
            <RevelationDefilement />
          </Bloc>
          <Bloc n={22} source="REACT BITS" nom="Lettres en vague">
            <div className="lb-centre"><LettresVague /><small className="lb-aide">survole ou touche</small></div>
          </Bloc>
          <Bloc n={23} source="UIVERSE" nom="Glitch">
            <div className="lb-centre"><Glitch /></div>
          </Bloc>

          <h2 className="lb-chapitre"><small>{"// SÉRIE 03"}</small>Temps</h2>
          <Bloc n={24} source="21ST.DEV" nom="Horloge à volets · Endurreisen" large>
            <div className="lb-centre"><HorlogeVolets /></div>
          </Bloc>
          <Bloc n={25} source="MAGIC UI" nom="Anneau de progression">
            <div className="lb-centre"><AnneauAube /></div>
          </Bloc>

          <h2 className="lb-chapitre"><small>{"// SÉRIE 04"}</small>Cartes et images</h2>
          <Bloc n={26} source="ACETERNITY UI" nom="Carte holographique">
            <div className="lb-centre"><CarteHolo /></div>
          </Bloc>
          <Bloc n={27} source="REACT BITS" nom="Pile de cartes">
            <PileCartes />
          </Bloc>
          <Bloc n={28} source="UIVERSE" nom="Carte qui se retourne">
            <div className="lb-centre"><CarteRetournee /></div>
          </Bloc>
          <Bloc n={29} source="21ST.DEV" nom="Avant / maintenant" large>
            <AvantApres />
          </Bloc>
          <Bloc n={30} source="ACETERNITY UI" nom="Loupe">
            <Loupe />
          </Bloc>
          <Bloc n={31} source="SHADCN/UI" nom="Carrousel aimanté" large>
            <Carrousel />
          </Bloc>
          <Bloc n={32} source="ACETERNITY UI" nom="Cartes extensibles">
            <CartesExtensibles />
          </Bloc>
          <Bloc n={33} source="ACETERNITY UI" nom="Avatars et bulles">
            <div className="lb-centre"><AvatarsBulles /><small className="lb-aide">survole ou touche</small></div>
          </Bloc>

          <h2 className="lb-chapitre"><small>{"// SÉRIE 05"}</small>Réactions</h2>
          <Bloc n={34} source="SONNER · SHADCN" nom="Notifications">
            <Notifications />
          </Bloc>
          <Bloc n={35} source="MAGIC UI" nom="Confettis">
            <Confettis />
          </Bloc>
          <Bloc n={36} source="UIVERSE" nom="Cœur et note">
            <div className="lb-centre"><CoeurEtoiles /></div>
          </Bloc>
          <Bloc n={37} source="SHADCN/UI" nom="Chargement squelette">
            <div className="lb-centre"><Squelette /></div>
          </Bloc>

          <h2 className="lb-chapitre"><small>{"// SÉRIE 06"}</small>Navigation et son</h2>
          <Bloc n={38} source="21ST.DEV" nom="Barre d’onglets" large>
            <div className="lb-centre"><BarreOnglets /></div>
          </Bloc>
          <Bloc n={39} source="UIVERSE" nom="Menu radial et menu burger">
            <div className="lb-centre lb-rangee"><MenuRadial /><Hamburger /></div>
          </Bloc>
          <Bloc n={40} source="UIVERSE" nom="Lecteur et égaliseur" large>
            <Egaliseur />
          </Bloc>

          <h2 className="lb-chapitre"><small>{"// SÉRIE 07"}</small>Fonds</h2>
          <Bloc n={41} source="REACT BITS" nom="Hyperespace" large>
            <Hyperespace />
          </Bloc>
          <Bloc n={42} source="REACT BITS" nom="Vagues">
            <Vagues />
          </Bloc>
          <Bloc n={43} source="ACETERNITY UI" nom="Lampe de poche" large>
            <Lampe>
              <b>Cherche dans le noir</b>
            </Lampe>
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 08"}</small>Boutons</h2>
          <Bloc n={44} source="MATERIAL · UIVERSE" nom="Bouton à onde">
            <div className="lb-centre"><L3.BoutonOnde /></div>
          </Bloc>
          <Bloc n={45} source="UIVERSE" nom="Bouton néon">
            <div className="lb-centre"><L3.BoutonNeon /></div>
          </Bloc>
          <Bloc n={46} source="MAGIC UI" nom="Bordure arc-en-ciel">
            <div className="lb-centre"><L3.BoutonArcEnCiel /></div>
          </Bloc>
          <Bloc n={47} source="UIVERSE" nom="Bouton qui se remplit">
            <div className="lb-centre"><L3.BoutonRemplit /></div>
          </Bloc>
          <Bloc n={48} source="UIVERSE" nom="Bouton 3D">
            <div className="lb-centre"><L3.Bouton3D /></div>
          </Bloc>
          <Bloc n={49} source="21ST.DEV" nom="Envoi puis coche">
            <div className="lb-centre"><L3.BoutonChargement /></div>
          </Bloc>
          <Bloc n={50} source="21ST.DEV" nom="Maintenir pour confirmer">
            <div className="lb-centre"><L3.BoutonMaintenir /></div>
          </Bloc>
          <Bloc n={51} source="UIVERSE" nom="Glisser pour ouvrir">
            <div className="lb-centre"><L3.GlisserDeverrouiller /></div>
          </Bloc>
          <Bloc n={52} source="MAGIC UI" nom="Partager → envoyé">
            <div className="lb-centre"><L3.BoutonPartager /></div>
          </Bloc>
          <Bloc n={53} source="UIVERSE" nom="Bouton liquide">
            <div className="lb-centre"><L3.BoutonLiquide /></div>
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 09"}</small>Interrupteurs et champs</h2>
          <Bloc n={54} source="UIVERSE" nom="Jour / nuit">
            <div className="lb-centre"><L3.JourNuit /></div>
          </Bloc>
          <Bloc n={55} source="UIVERSE" nom="Cases à cocher">
            <div className="lb-centre"><L3.CasesACocher /></div>
          </Bloc>
          <Bloc n={56} source="SHADCN/UI" nom="Pastilles de choix">
            <div className="lb-centre"><L3.Pastilles /></div>
          </Bloc>
          <Bloc n={57} source="ORIGIN UI" nom="Curseur à bulle">
            <div className="lb-centre"><L3.CurseurBulle /></div>
          </Bloc>
          <Bloc n={58} source="ORIGIN UI" nom="Compteur + / −">
            <div className="lb-centre"><L3.Stepper /></div>
          </Bloc>
          <Bloc n={59} source="ORIGIN UI" nom="Mot de passe">
            <div className="lb-centre"><L3.MotDePasse /></div>
          </Bloc>
          <Bloc n={60} source="UIVERSE" nom="Recherche qui s’étire">
            <div className="lb-centre"><L3.RechercheEtiree /></div>
          </Bloc>
          <Bloc n={61} source="ORIGIN UI" nom="Étiquettes">
            <div className="lb-centre"><L3.Etiquettes /></div>
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 10"}</small>Teodor</h2>
          <Bloc n={62} source="ODYSSÉE" nom="Les couleurs de Teodor" large>
            <L3.TeodorCouleurs />
          </Bloc>
          <Bloc n={63} source="ODYSSÉE" nom="Les humeurs de Teodor">
            <L3.TeodorHumeurs />
          </Bloc>
          <Bloc n={64} source="ODYSSÉE" nom="Teodor te regarde">
            <div className="lb-centre"><L3.TeodorRegard /></div>
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 11"}</small>Textes, encore</h2>
          <Bloc n={65} source="MAGIC UI" nom="Dégradé qui coule">
            <div className="lb-centre"><L3.TexteDegrade /></div>
          </Bloc>
          <Bloc n={66} source="UIVERSE" nom="Contour qui se remplit">
            <div className="lb-centre"><L3.TexteContour /></div>
          </Bloc>
          <Bloc n={67} source="ACETERNITY UI" nom="Écriture au trait">
            <div className="lb-centre"><L3.TexteTrace /></div>
          </Bloc>
          <Bloc n={68} source="21ST.DEV" nom="Odomètre">
            <div className="lb-centre"><L3.Odometre /></div>
          </Bloc>
          <Bloc n={69} source="REACT BITS" nom="Flou qui devient net">
            <div className="lb-centre"><L3.TexteFlou /></div>
          </Bloc>
          <Bloc n={70} source="REACT BITS" nom="Lettres qui fuient">
            <div className="lb-centre"><L3.LettresQuiFuient /></div>
          </Bloc>
          <Bloc n={71} source="MAGIC UI" nom="Surligneur" large>
            <div className="lb-centre"><L3.Surligneur /></div>
          </Bloc>
          <Bloc n={72} source="REACT BITS" nom="Texte circulaire">
            <div className="lb-centre"><L3.TexteCirculaire /></div>
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 12"}</small>Cartes et mises en page</h2>
          <Bloc n={73} source="ACETERNITY UI" nom="Bento qui fait le point" large>
            <L3.BentoFocus />
          </Bloc>
          <Bloc n={74} source="ACETERNITY UI" nom="Cartes empilées au défilement">
            <L3.PileDefilement />
          </Bloc>
          <Bloc n={75} source="21ST.DEV" nom="Parallaxe horizontale">
            <L3.Parallaxe />
          </Bloc>
          <Bloc n={76} source="HYPERUI" nom="Galerie et visionneuse">
            <L3.Galerie />
          </Bloc>
          <Bloc n={77} source="UIVERSE" nom="Carte en apesanteur">
            <div className="lb-centre"><L3.CarteFlottante /></div>
          </Bloc>
          <Bloc n={78} source="UIVERSE" nom="Verre dépoli">
            <L3.CarteVerre />
          </Bloc>
          <Bloc n={79} source="UIVERSE" nom="Billet">
            <div className="lb-centre"><L3.Billet /></div>
          </Bloc>
          <Bloc n={80} source="PRELINE" nom="Carte de profil">
            <div className="lb-centre"><L3.Profil /></div>
          </Bloc>
          <Bloc n={81} source="21ST.DEV" nom="Glisser pour supprimer">
            <L3.ListeBalayer />
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 13"}</small>États et fenêtres</h2>
          <Bloc n={82} source="PRELINE" nom="Barre rayée">
            <div className="lb-centre"><L3.BarreRayee /></div>
          </Bloc>
          <Bloc n={83} source="PRELINE" nom="Étapes">
            <div className="lb-centre"><L3.Etapes /></div>
          </Bloc>
          <Bloc n={84} source="21ST.DEV" nom="Discussion avec Teodor">
            <L3.Discussion />
          </Bloc>
          <Bloc n={85} source="UIVERSE" nom="Cloche de notifications">
            <div className="lb-centre"><L3.Cloche /></div>
          </Bloc>
          <Bloc n={86} source="SHADCN/UI" nom="Infobulles">
            <div className="lb-centre"><L3.Infobulles /></div>
          </Bloc>
          <Bloc n={87} source="SHADCN/UI" nom="Fenêtre">
            <div className="lb-centre"><L3.Modale /></div>
          </Bloc>
          <Bloc n={88} source="VAUL · SHADCN" nom="Tiroir du bas">
            <div className="lb-centre"><L3.Tiroir /></div>
          </Bloc>
          <Bloc n={89} source="SONNER" nom="Annuler">
            <div className="lb-centre"><L3.Annuler /></div>
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 14"}</small>Fonds, encore</h2>
          <Bloc n={90} source="MAGIC UI" nom="Dégradé maillé">
            <L3.DegradeMaille />
          </Bloc>
          <Bloc n={91} source="21ST.DEV" nom="Grain de film">
            <L3.Grain />
          </Bloc>
          <Bloc n={92} source="REACT BITS" nom="Points qui ondulent" large>
            <L3.PointsOndulants />
          </Bloc>
          <Bloc n={93} source="REACT BITS" nom="Pluie de code">
            <L3.PluieDeCode />
          </Bloc>
          <Bloc n={94} source="MAGIC UI" nom="Neige">
            <L3.Neige />
          </Bloc>
          <Bloc n={95} source="MAGIC UI" nom="Feux d’artifice" large>
            <L3.FeuxArtifice />
          </Bloc>
          <Bloc n={96} source="REACT BITS" nom="Lucioles">
            <L3.Lucioles />
          </Bloc>
          <Bloc n={97} source="ACETERNITY UI" nom="Rayons de lumière">
            <L3.Rayons />
          </Bloc>
          <Bloc n={98} source="UIVERSE" nom="Bulles">
            <L3.Bulles />
          </Bloc>
          <Bloc n={99} source="MAGIC UI" nom="Globe de points" large>
            <L3.Globe />
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 15"}</small>Gestes</h2>
          <Bloc n={100} source="REACT BITS" nom="Traînée lumineuse" large>
            <L3.Trainee />
          </Bloc>
          <Bloc n={101} source="REACT BITS" nom="Curseur sur mesure">
            <L3.CurseurPerso />
          </Bloc>
          <Bloc n={102} source="21ST.DEV" nom="Double toucher">
            <L3.DoubleTape />
          </Bloc>
          <Bloc n={103} source="REACT BITS" nom="Bulle élastique">
            <L3.BalleElastique />
          </Bloc>
          <Bloc n={104} source="21ST.DEV" nom="Dessiner" large>
            <L3.Dessin />
          </Bloc>
          <h2 className="lb-chapitre" id="liquid-glass"><small>{"// SÉRIE 16"}</small>Liquid Glass</h2>
          <Bloc n={105} source="APPLE · LIQUID GLASS" nom="Lentille Liquid Glass" large>
            <L4.LentilleLiquide />
          </Bloc>
          <Bloc n={106} source="LIQUID GLASS" nom="Gouttes qui fusionnent" large>
            <L4.GouttesLiquides />
          </Bloc>
          <Bloc n={107} source="LIQUID GLASS" nom="Bulle sur photo">
            <L4.BulleSurPhoto />
          </Bloc>
          <Bloc n={108} source="LIQUID GLASS" nom="Texte sous le verre" large>
            <L4.DefileSousVerre />
          </Bloc>
          <Bloc n={109} source="LIQUID GLASS" nom="Onglets en verre">
            <L4.OngletsVerre />
          </Bloc>
          <Bloc n={110} source="LIQUID GLASS" nom="Boutons en verre">
            <L4.BoutonsVerre />
          </Bloc>
          <Bloc n={111} source="LIQUID GLASS" nom="Interrupteur et curseur en verre">
            <L4.InterrupteurVerre />
          </Bloc>
          <Bloc n={112} source="LIQUID GLASS" nom="Notification en verre">
            <L4.NotificationVerre />
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 17"}</small>Entrées</h2>
          <Bloc n={113} source="AOS · MOTION" nom="Fondu montant">
            <L5.FonduMontant />
          </Bloc>
          <Bloc n={114} source="MOTION" nom="Zoom d’entrée">
            <L5.ZoomEntree />
          </Bloc>
          <Bloc n={115} source="21ST.DEV" nom="Rideau">
            <L5.Rideau />
          </Bloc>
          <Bloc n={116} source="MOTION" nom="Cascade">
            <L5.Cascade />
          </Bloc>
          <Bloc n={117} source="MOTION" nom="Rotation 3D">
            <div className="lb-centre"><L5.Rotation3D /></div>
          </Bloc>
          <Bloc n={118} source="REACT BITS" nom="Lettres qui se déplient">
            <div className="lb-centre"><L5.LettresDepliees /></div>
          </Bloc>
          <Bloc n={119} source="21ST.DEV" nom="Volets">
            <L5.Volets />
          </Bloc>
          <Bloc n={120} source="ODYSSÉE" nom="Constellation au défilement">
            <L5.TraitDefilement />
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 18"}</small>Toucher</h2>
          <Bloc n={121} source="ACETERNITY UI" nom="La couleur revient">
            <L5.RevelationCouleur />
          </Bloc>
          <Bloc n={122} source="REACT BITS" nom="Dépixeliser">
            <L5.Pixels />
          </Bloc>
          <Bloc n={123} source="21ST.DEV" nom="Mosaïque qui éclate">
            <div className="lb-centre"><L5.Mosaique /></div>
          </Bloc>
          <Bloc n={124} source="REACT BITS" nom="Image qui ondule">
            <L5.Ondulation />
          </Bloc>
          <Bloc n={125} source="UIVERSE" nom="Reflet miroir">
            <div className="lb-centre"><L5.Reflet /></div>
          </Bloc>
          <Bloc n={126} source="MAGIC UI" nom="Halo">
            <L5.Halo />
          </Bloc>
          <Bloc n={127} source="UIVERSE" nom="Éventail">
            <div className="lb-centre"><L5.Eventail /></div>
          </Bloc>
          <Bloc n={128} source="21ST.DEV" nom="Inclinaison du téléphone">
            <L5.Gyroscope />
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 19"}</small>Navigation, encore</h2>
          <Bloc n={129} source="21ST.DEV" nom="Menu plein écran">
            <div className="lb-centre"><L5.MenuPleinEcran /></div>
          </Bloc>
          <Bloc n={130} source="SHADCN/UI" nom="Fil d’Ariane">
            <div className="lb-centre"><L5.FilAriane /></div>
          </Bloc>
          <Bloc n={131} source="SHADCN/UI" nom="Pagination">
            <div className="lb-centre"><L5.Pagination /></div>
          </Bloc>
          <Bloc n={132} source="PRELINE" nom="Retour en haut">
            <L5.RetourHaut />
          </Bloc>
          <Bloc n={133} source="PRELINE" nom="Sommaire qui suit" large>
            <L5.Sommaire />
          </Bloc>
          <Bloc n={134} source="21ST.DEV" nom="Barre qui se cache">
            <L5.BarreQuiSeCache />
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 20"}</small>Données</h2>
          <Bloc n={135} source="SHADCN CHARTS" nom="Barres">
            <L5.Barres />
          </Bloc>
          <Bloc n={136} source="SHADCN CHARTS" nom="Courbe">
            <L5.Courbe />
          </Bloc>
          <Bloc n={137} source="SHADCN CHARTS" nom="Anneau de parts">
            <L5.Donut />
          </Bloc>
          <Bloc n={138} source="21ST.DEV" nom="Calendrier de chaleur">
            <L5.Chaleur />
          </Bloc>
          <Bloc n={139} source="MAGIC UI" nom="Jauge">
            <L5.Jauge />
          </Bloc>
          <Bloc n={140} source="21ST.DEV" nom="Classement vivant">
            <L5.Classement />
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 21"}</small>Médias</h2>
          <Bloc n={141} source="UIVERSE" nom="Vinyle">
            <div className="lb-centre"><L5.Vinyle /></div>
          </Bloc>
          <Bloc n={142} source="REACT BITS" nom="Visualiseur rond">
            <L5.VisualiseurRond />
          </Bloc>
          <Bloc n={143} source="21ST.DEV" nom="Diaporama Ken Burns">
            <L5.KenBurns />
          </Bloc>
          <Bloc n={144} source="UIVERSE" nom="Polaroïd qui se développe">
            <div className="lb-centre"><L5.Polaroid /></div>
          </Bloc>
          <Bloc n={145} source="MAGIC UI" nom="Pellicule" large>
            <L5.Pellicule />
          </Bloc>
          <Bloc n={146} source="UIVERSE" nom="Lecture ↔ pause">
            <div className="lb-centre"><L5.PlayPause /></div>
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 22"}</small>Petits bonheurs</h2>
          <Bloc n={147} source="21ST.DEV" nom="Réactions">
            <L5.Reactions />
          </Bloc>
          <Bloc n={148} source="21ST.DEV" nom="Carte à gratter">
            <L5.Gratter />
          </Bloc>
          <Bloc n={149} source="UIVERSE" nom="Pile ou face">
            <div className="lb-centre"><L5.Piece /></div>
          </Bloc>
          <Bloc n={150} source="UIVERSE" nom="Dé 3D">
            <div className="lb-centre"><L5.De /></div>
          </Bloc>
          <Bloc n={151} source="21ST.DEV" nom="Roue de la chance">
            <div className="lb-centre"><L5.Roue /></div>
          </Bloc>
          <Bloc n={152} source="UIVERSE" nom="Fusée 3, 2, 1">
            <div className="lb-centre"><L5.Fusee /></div>
          </Bloc>
          <Bloc n={153} source="UIVERSE" nom="Bouton farceur">
            <div className="lb-centre"><L5.Farceur /></div>
          </Bloc>
          <Bloc n={154} source="UIVERSE" nom="Bulles de savon">
            <div className="lb-centre"><L5.BullesSavon /></div>
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 23"}</small>Textes, la fin</h2>
          <Bloc n={155} source="UIVERSE" nom="Texte en relief">
            <div className="lb-centre"><L5.Texte3D /></div>
          </Bloc>
          <Bloc n={156} source="UIVERSE" nom="Néon qui grésille">
            <div className="lb-centre"><L5.NeonGresille /></div>
          </Bloc>
          <Bloc n={157} source="21ST.DEV" nom="Reflet dans l’eau">
            <div className="lb-centre"><L5.RefletEau /></div>
          </Bloc>
          <Bloc n={158} source="UIVERSE" nom="Rempli d’eau">
            <div className="lb-centre"><L5.RemplissageEau /></div>
          </Bloc>
          <Bloc n={159} source="REACT BITS" nom="Lettres qui s’assemblent">
            <div className="lb-centre"><L5.LettresAssemblees /></div>
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 24"}</small>Fonds, la fin</h2>
          <Bloc n={160} source="REACT BITS" nom="Aurore boréale">
            <L5.AuroreToile />
          </Bloc>
          <Bloc n={161} source="REACT BITS" nom="Galaxie" large>
            <L5.Galaxie />
          </Bloc>
          <Bloc n={162} source="REACT BITS" nom="Fumée">
            <L5.Fumee />
          </Bloc>
          <Bloc n={163} source="21ST.DEV" nom="Lignes de niveau">
            <L5.Topographie />
          </Bloc>
          <Bloc n={164} source="REACT BITS" nom="Ondes dans l’eau">
            <L5.OndesEau />
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 25"}</small>Teodor et toi</h2>
          <Bloc n={165} source="ODYSSÉE" nom="Teodor dort">
            <div className="lb-centre"><L6.TeodorDort /></div>
          </Bloc>
          <Bloc n={166} source="ODYSSÉE" nom="Teodor et ses amis" large>
            <L6.TeodorAmis />
          </Bloc>
          <Bloc n={167} source="ODYSSÉE" nom="Teodor te suit">
            <L6.TeodorSuiveur />
          </Bloc>
          <Bloc n={168} source="ODYSSÉE" nom="Carte de vœux">
            <div className="lb-centre"><L6.CarteVoeux /></div>
          </Bloc>
          <Bloc n={169} source="ODYSSÉE" nom="Teodor dans sa bulle">
            <div className="lb-centre"><L6.TeodorBulle /></div>
          </Bloc>
          <Bloc n={170} source="ODYSSÉE" nom="L’humeur du jour">
            <div className="lb-centre"><L6.HumeurDuJour /></div>
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 26"}</small>Étoiles</h2>
          <Bloc n={171} source="ODYSSÉE" nom="Relie les étoiles">
            <div className="lb-centre"><L6.RelieEtoiles /></div>
          </Bloc>
          <Bloc n={172} source="REACT BITS" nom="Ciel qui tourne">
            <L6.FilsEtoiles />
          </Bloc>
          <Bloc n={173} source="MAGIC UI" nom="Étoile filante au geste">
            <L6.EtoileFilanteGeste />
          </Bloc>
          <Bloc n={174} source="21ST.DEV" nom="Planétarium">
            <L6.Planetarium />
          </Bloc>
          <Bloc n={175} source="REACT BITS" nom="Supernova">
            <L6.Supernova />
          </Bloc>
          <Bloc n={176} source="UIVERSE" nom="Orbites">
            <div className="lb-centre"><L6.Orbites /></div>
          </Bloc>
          <Bloc n={177} source="REACT BITS" nom="Trou noir">
            <L6.TrouNoir />
          </Bloc>
          <Bloc n={178} source="21ST.DEV" nom="Nébuleuse">
            <L6.Nebuleuse />
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 27"}</small>Tactique</h2>
          <Bloc n={179} source="UIVERSE" nom="Radar">
            <L6.Radar />
          </Bloc>
          <Bloc n={180} source="21ST.DEV" nom="Viseur">
            <L6.Viseur />
          </Bloc>
          <Bloc n={181} source="ODYSSÉE" nom="Démarrage du système">
            <L6.Demarrage />
          </Bloc>
          <Bloc n={182} source="21ST.DEV" nom="Terminal">
            <L6.Terminal />
          </Bloc>
          <Bloc n={183} source="21ST.DEV" nom="Scanner">
            <L6.Scanner />
          </Bloc>
          <Bloc n={184} source="UIVERSE" nom="Cible verrouillée">
            <div className="lb-centre"><L6.Verrouillage /></div>
          </Bloc>
          <Bloc n={185} source="REACT BITS" nom="Oscilloscope">
            <L6.Oscilloscope />
          </Bloc>
          <Bloc n={186} source="UIVERSE" nom="Écran cathodique">
            <L6.EcranCRT />
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 28"}</small>Liquid Glass, encore</h2>
          <Bloc n={187} source="LIQUID GLASS" nom="Verre sur la constellation" large>
            <L6.VerreConstellation />
          </Bloc>
          <Bloc n={188} source="LIQUID GLASS" nom="Goutte qui tombe">
            <L6.GoutteQuiTombe />
          </Bloc>
          <Bloc n={189} source="LIQUID GLASS" nom="Trois bulles">
            <L6.TroisBulles />
          </Bloc>
          <Bloc n={190} source="LIQUID GLASS" nom="Dock et loupe">
            <L6.DockLoupe />
          </Bloc>
          <Bloc n={191} source="LIQUID GLASS" nom="Aurore sous le verre" large>
            <L6.VerreAurore />
          </Bloc>
          <Bloc n={192} source="LIQUID GLASS" nom="Centre de contrôle">
            <L6.CentreControle />
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 29"}</small>Utiles</h2>
          <Bloc n={193} source="SHADCN/UI" nom="Calendrier">
            <L6.Calendrier />
          </Bloc>
          <Bloc n={194} source="21ST.DEV" nom="Roue de sélection">
            <L6.RoueIOS />
          </Bloc>
          <Bloc n={195} source="ORIGIN UI" nom="Code PIN">
            <div className="lb-centre"><L6.PavePIN /></div>
          </Bloc>
          <Bloc n={196} source="SHADCN/UI" nom="Recherche en direct">
            <L6.RechercheDirecte />
          </Bloc>
          <Bloc n={197} source="UIVERSE" nom="Avis en émojis">
            <div className="lb-centre"><L6.NoteEmoji /></div>
          </Bloc>
          <Bloc n={198} source="21ST.DEV" nom="Liste à réordonner">
            <L6.ListeReordonnable />
          </Bloc>
          <Bloc n={199} source="21ST.DEV" nom="Minuteur">
            <div className="lb-centre"><L6.Minuteur /></div>
          </Bloc>
          <Bloc n={200} source="ODYSSÉE" nom="Citation du jour">
            <div className="lb-centre"><L6.CitationDuJour /></div>
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 30"}</small>Décembre</h2>
          <Bloc n={201} source="ODYSSÉE" nom="Calendrier de l’Avent" large>
            <L6.CalendrierAvent />
          </Bloc>
          <Bloc n={202} source="UIVERSE" nom="Guirlande">
            <div className="lb-centre"><L6.Guirlande /></div>
          </Bloc>
          <Bloc n={203} source="UIVERSE" nom="Boule à neige">
            <div className="lb-centre"><L6.BouleANeige /></div>
          </Bloc>
          <Bloc n={204} source="REACT BITS" nom="Sapin de lumière">
            <L6.SapinParticules />
          </Bloc>
          <Bloc n={205} source="UIVERSE" nom="Cadeau">
            <div className="lb-centre"><L6.CadeauOuvre /></div>
          </Bloc>
          <Bloc n={206} source="UIVERSE" nom="Bougie">
            <div className="lb-centre"><L6.Bougie /></div>
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 31"}</small>Typographie</h2>
          <Bloc n={207} source="UIVERSE" nom="Texte qui respire">
            <div className="lb-centre"><L6.TexteRespire /></div>
          </Bloc>
          <Bloc n={208} source="21ST.DEV" nom="Ruban 3D">
            <div className="lb-centre"><L6.RubanTexte /></div>
          </Bloc>
          <Bloc n={209} source="REACT BITS" nom="Lettres qui tombent">
            <div className="lb-centre"><L6.LettresTombent /></div>
          </Bloc>
          <Bloc n={210} source="21ST.DEV" nom="Kaléidoscope de lettres">
            <div className="lb-centre"><L6.Kaleido /></div>
          </Bloc>
          <Bloc n={211} source="REACT BITS" nom="Lettres en points">
            <L6.PointsTexte />
          </Bloc>
          <Bloc n={212} source="21ST.DEV" nom="Bandes croisées">
            <L6.BandesCroisees />
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 32"}</small>Ambiances</h2>
          <Bloc n={213} source="REACT BITS" nom="Pluie sur la vitre">
            <L6.PluieVitre />
          </Bloc>
          <Bloc n={214} source="UIVERSE" nom="Lave">
            <L6.Lave />
          </Bloc>
          <Bloc n={215} source="UIVERSE" nom="Océan de nuit">
            <L6.Ocean />
          </Bloc>
          <Bloc n={216} source="REACT BITS" nom="Orage">
            <L6.Orage />
          </Bloc>
          <Bloc n={217} source="ODYSSÉE" nom="Le fil">
            <L6.LeFil />
          </Bloc>
          <Bloc n={218} source="REACT BITS" nom="Kaléidoscope">
            <L6.Kaleidoscope />
          </Bloc>
          <h2 className="lb-chapitre"><small>{"// SÉRIE 33"}</small>Finitions</h2>
          <Bloc n={219} source="21ST.DEV" nom="Transition de page">
            <L6.TransitionPage />
          </Bloc>
          <Bloc n={220} source="ODYSSÉE" nom="Écran de bienvenue">
            <div className="lb-centre"><L6.Bienvenue /></div>
          </Bloc>
          <Bloc n={221} source="SHADCN/UI" nom="En ligne">
            <div className="lb-centre"><L6.EnLigne /></div>
          </Bloc>
          <Bloc n={222} source="MAGIC UI" nom="Thème en vague">
            <L6.ThemeVague />
          </Bloc>
          <Bloc n={223} source="ODYSSÉE" nom="Langues qui tournent">
            <div className="lb-centre"><L6.LangueQuiTourne /></div>
          </Bloc>
          <Bloc n={224} source="21ST.DEV" nom="Grand pied de page" large>
            <L6.GrandPied />
          </Bloc>
        </div>

        <MesEffets />
        <PastilleChoix />

        <footer className="lb-pied">
          <Link href="/test" className="lb-retour">
            <Icone nom="arrow_back" />
            Retour à Odyssée 0.3
          </Link>
          <small>Effets inspirés de React Bits, Aceternity UI, Magic UI, Uiverse, shadcn/ui, 21st.dev, Origin UI, HyperUI et Preline — réécrits pour ce site.</small>
        </footer>
      </div>
    </Etincelles>
    </ChoixCtx.Provider>
  );
}
