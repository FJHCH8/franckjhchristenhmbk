"use client";

/** Labo, dernière série : entrées, toucher, navigation, données, médias, petits bonheurs, textes, fonds. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as PE, type ReactNode } from "react";
import { Icone } from "@/components/Icone";

const calme = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useVu<T extends Element>(seuil = 0.35, unefois = false) {
  const ref = useRef<T>(null);
  const [vu, setVu] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) setVu(true);
      else if (!unefois) setVu(false);
    }, { threshold: seuil });
    io.observe(el);
    return () => io.disconnect();
  }, [seuil, unefois]);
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

/* ======================= 17 · Entrées ======================= */

function Entree({ type, children }: { type: string; children: ReactNode }) {
  const [ref, vu] = useVu<HTMLDivElement>(0.4);
  return (
    <div ref={ref} className={`lb-entree ${type}${vu ? " vu" : ""}`}>
      {children}
    </div>
  );
}

export function FonduMontant() {
  return (
    <Entree type="monte">
      <b className="lb-entree-titre">Bonjour.</b>
      <p className="lb-entree-txt">Le texte monte doucement quand il arrive à l’écran.</p>
    </Entree>
  );
}

export function ZoomEntree() {
  return (
    <Entree type="zoom">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="lb-entree-img" src="/media/franck.jpg" alt="" />
    </Entree>
  );
}

export function Rideau() {
  return (
    <Entree type="rideau">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="lb-entree-img" src="/explorer/autoromantisme.webp" alt="" />
    </Entree>
  );
}

export function Cascade() {
  return (
    <Entree type="cascade">
      {["Chercher", "Relier", "Créer", "Montrer", "Recommencer"].map((x, k) => (
        <span key={x} style={{ "--k": k } as CSSProperties}>
          <small>0{k + 1}</small>
          {x}
        </span>
      ))}
    </Entree>
  );
}

export function Rotation3D() {
  return (
    <Entree type="rot3d">
      <div className="lb-carte-3d">
        <small>{"// DOSSIER"}</small>
        <b>Wer bin ich</b>
      </div>
    </Entree>
  );
}

export function LettresDepliees() {
  return (
    <Entree type="deplie">
      <b className="lb-deplie">
        {[..."ENDURREISEN"].map((c, k) => (
          <span key={k} style={{ "--k": k } as CSSProperties}>
            {c}
          </span>
        ))}
      </b>
    </Entree>
  );
}

export function Volets() {
  return (
    <Entree type="volets">
      <div className="lb-volets">
        {Array.from({ length: 6 }, (_, k) => (
          <i key={k} style={{ "--k": k, backgroundPosition: `${(k / 5) * 100}% 30%` } as CSSProperties} />
        ))}
      </div>
    </Entree>
  );
}

export function TraitDefilement() {
  const ref = useRef<SVGSVGElement>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const maj = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setP(Math.min(1, Math.max(0, (window.innerHeight * 0.9 - r.top) / (r.height + window.innerHeight * 0.4))));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(maj);
    };
    maj();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const pts = [
    [30, 40],
    [110, 60],
    [150, 30],
    [200, 90],
    [260, 70],
    [300, 140],
    [220, 170],
    [120, 150],
  ];
  const d = "M" + pts.map((q) => q.join(" ")).join(" L");
  return (
    <svg ref={ref} className="lb-trait-def" viewBox="0 0 330 200">
      <path d={d} className="fond" />
      <path d={d} pathLength={1} className="trait" style={{ strokeDashoffset: 1 - p }} />
      {pts.map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r={k / (pts.length - 1) <= p + 0.001 ? 5 : 3} className={k / (pts.length - 1) <= p + 0.001 ? "on" : ""} />
      ))}
    </svg>
  );
}

/* ======================= 18 · Toucher ======================= */

export function RevelationCouleur() {
  const [p, setP] = useState<[number, number] | null>(null);
  return (
    <div
      className="lb-couleur"
      style={p ? ({ "--x": `${p[0]}px`, "--y": `${p[1]}px` } as CSSProperties) : undefined}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setP([e.clientX - r.left, e.clientY - r.top]);
      }}
      onPointerLeave={() => setP(null)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/explorer/polymathie.webp" alt="" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={`vrai${p ? " on" : ""}`} src="/explorer/polymathie.webp" alt="" />
      <small>la couleur apparaît sous ton doigt</small>
    </div>
  );
}

export function Pixels() {
  const cv = useRef<HTMLCanvasElement>(null);
  const img = useRef<HTMLImageElement | null>(null);
  const [net, setNet] = useState(false);
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const i = new Image();
    i.src = "/media/franck-enfant-900.webp";
    img.current = i;
    let raf = 0;
    let taille = 28;
    const dessine = () => {
      const g = c.getContext("2d");
      if (!g || !i.naturalWidth) return;
      const w = (c.width = c.clientWidth);
      const h = (c.height = c.clientHeight);
      const cible = net ? 1 : 28;
      taille += (cible - taille) * 0.12;
      const t = Math.max(1, Math.round(taille));
      const sw = Math.ceil(w / t);
      const sh = Math.ceil(h / t);
      const off = document.createElement("canvas");
      off.width = sw;
      off.height = sh;
      const og = off.getContext("2d")!;
      const s = Math.max(sw / i.naturalWidth, sh / i.naturalHeight);
      og.drawImage(i, (sw - i.naturalWidth * s) / 2, (sh - i.naturalHeight * s) * 0.3, i.naturalWidth * s, i.naturalHeight * s);
      g.imageSmoothingEnabled = false;
      g.drawImage(off, 0, 0, sw * t, sh * t);
      if (Math.abs(cible - taille) > 0.3) raf = requestAnimationFrame(dessine);
    };
    if (i.complete) dessine();
    else i.onload = dessine;
    raf = requestAnimationFrame(dessine);
    return () => cancelAnimationFrame(raf);
  }, [net]);
  return (
    <div className="lb-pixels" onPointerEnter={() => setNet(true)} onPointerLeave={() => setNet(false)} onClick={() => setNet((n) => !n)}>
      <canvas ref={cv} />
      <small>{net ? "net" : "touche pour dépixeliser"}</small>
    </div>
  );
}

export function Mosaique() {
  const [eclate, setEclate] = useState(false);
  const cases = useMemo(() => Array.from({ length: 24 }, (_, k) => ({ x: k % 6, y: Math.floor(k / 6), dx: ((k * 37) % 60) - 30, dy: ((k * 53) % 60) - 30, r: ((k * 29) % 40) - 20 })), []);
  return (
    <button type="button" className={`lb-mosaique${eclate ? " eclate" : ""}`} onClick={() => setEclate((e) => !e)} onPointerEnter={() => setEclate(true)} onPointerLeave={() => setEclate(false)}>
      {cases.map((c, k) => (
        <i key={k} style={{ "--dx": `${c.dx}px`, "--dy": `${c.dy}px`, "--r": `${c.r}deg`, backgroundPosition: `${c.x * 20}% ${c.y * 33.3}%` } as CSSProperties} />
      ))}
    </button>
  );
}

export function Ondulation() {
  const [actif, setActif] = useState(false);
  const [t, setT] = useState(0);
  useEffect(() => {
    if (!actif) return;
    let raf = 0;
    const pas = () => {
      setT((x) => x + 1);
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [actif]);
  return (
    <div className="lb-ondule" onPointerEnter={() => setActif(true)} onPointerLeave={() => setActif(false)} onClick={() => setActif((a) => !a)}>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="lb-ondule">
          <feTurbulence type="fractalNoise" baseFrequency={`0.012 ${0.03 + Math.sin(t / 30) * 0.01}`} numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale={actif ? 26 : 0} />
        </filter>
      </svg>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/explorer/polymathie.webp" alt="" style={{ filter: "url(#lb-ondule)" }} />
      <small>{actif ? "l’eau bouge" : "touche l’image"}</small>
    </div>
  );
}

export function Reflet() {
  return (
    <div className="lb-reflet">
      <b>ODYSSÉE</b>
      <b className="miroir" aria-hidden="true">
        ODYSSÉE
      </b>
    </div>
  );
}

export function Halo() {
  const [p, setP] = useState<[number, number]>([50, 50]);
  return (
    <div
      className="lb-halo"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setP([((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100]);
      }}
    >
      <div className="lb-halo-carte" style={{ "--x": `${p[0]}%`, "--y": `${p[1]}%` } as CSSProperties}>
        <small>{"// HALO"}</small>
        <b>La lumière te suit</b>
      </div>
    </div>
  );
}

export function Eventail() {
  const [o, setO] = useState(false);
  const imgs = ["/media/franck-enfant-900.webp", "/explorer/polymathie.webp", "/media/franck.jpg", "/explorer/autoromantisme.webp", "/blason-christen.jpg"];
  return (
    <button type="button" className={`lb-eventail${o ? " on" : ""}`} onClick={() => setO((x) => !x)} onPointerEnter={() => setO(true)} onPointerLeave={() => setO(false)}>
      {imgs.map((s, k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={s} src={s} alt="" style={{ "--k": k - 2 } as CSSProperties} />
      ))}
    </button>
  );
}

export function Gyroscope() {
  const [r, setR] = useState<[number, number]>([0, 0]);
  const [actif, setActif] = useState(false);
  useEffect(() => {
    if (!actif) return;
    const f = (e: DeviceOrientationEvent) => setR([Math.max(-30, Math.min(30, (e.beta ?? 0) - 45)), Math.max(-30, Math.min(30, e.gamma ?? 0))]);
    window.addEventListener("deviceorientation", f);
    return () => window.removeEventListener("deviceorientation", f);
  }, [actif]);
  const demander = async () => {
    const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
    try {
      if (D.requestPermission) {
        const ok = await D.requestPermission();
        if (ok !== "granted") return;
      }
      setActif(true);
    } catch {
      setActif(false);
    }
  };
  return (
    <div
      className="lb-gyro"
      onPointerMove={(e) => {
        if (actif) return;
        const b = e.currentTarget.getBoundingClientRect();
        setR([((e.clientY - b.top) / b.height - 0.5) * -30, ((e.clientX - b.left) / b.width - 0.5) * 30]);
      }}
    >
      <div className="lb-gyro-carte" style={{ transform: `rotateX(${-r[0] * 0.6}deg) rotateY(${r[1] * 0.6}deg)`, "--gx": `${50 + r[1] * 1.4}%`, "--gy": `${50 + r[0] * 1.4}%` } as CSSProperties}>
        <b>Penche ton téléphone</b>
      </div>
      {!actif ? (
        <button type="button" className="lb-bouton" onClick={demander}>
          Activer l’inclinaison
        </button>
      ) : (
        <small className="lb-aide">inclinaison active</small>
      )}
    </div>
  );
}

/* ======================= 19 · Navigation ======================= */

export function MenuPleinEcran() {
  const [o, setO] = useState(false);
  return (
    <>
      <button type="button" className="lb-bouton" onClick={() => setO(true)}>
        Ouvrir le menu
      </button>
      <div className={`lb-plein${o ? " on" : ""}`} aria-hidden={!o}>
        <button type="button" className="fermer" onClick={() => setO(false)} aria-label="Fermer">
          <Icone nom="close" />
        </button>
        <nav>
          {["Startseite", "Wer bin ich", "Projekte", "Labo"].map((x, k) => (
            <a key={x} href={["/test", "/test/qui-suis-je", "/test/projets", "/test/labo"][k]} style={{ "--k": k } as CSSProperties} tabIndex={o ? 0 : -1}>
              <small>0{k + 1}</small>
              {x}
            </a>
          ))}
        </nav>
      </div>
    </>
  );
}

export function FilAriane() {
  const [n, setN] = useState(3);
  const l = ["Odyssée", "Projekte", "Endurreisen", "Ouverture"];
  return (
    <nav className="lb-ariane">
      {l.slice(0, n).map((x, k) => (
        <span key={x}>
          {k > 0 ? <Icone nom="chevron_right" /> : null}
          <button type="button" className={k === n - 1 ? "on" : ""} onClick={() => setN(k + 1)}>
            {x}
          </button>
        </span>
      ))}
      {n < l.length ? (
        <button type="button" className="plus" onClick={() => setN((x) => x + 1)}>
          +
        </button>
      ) : null}
    </nav>
  );
}

export function Pagination() {
  const [p, setP] = useState(2);
  return (
    <div className="lb-pages" style={{ "--p": p } as CSSProperties}>
      <button type="button" onClick={() => setP((x) => Math.max(0, x - 1))} aria-label="Précédent">
        <Icone nom="chevron_left" />
      </button>
      <div className="nums">
        <i />
        {[1, 2, 3, 4, 5].map((n, k) => (
          <button key={n} type="button" className={k === p ? "on" : ""} onClick={() => setP(k)}>
            {n}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => setP((x) => Math.min(4, x + 1))} aria-label="Suivant">
        <Icone nom="chevron_right" />
      </button>
    </div>
  );
}

function BoiteDefile({ children, surDefile, className = "" }: { children: ReactNode; surDefile: (p: number, y: number, el: HTMLDivElement) => void; className?: string }) {
  return (
    <div
      className={`lb-boite-defile ${className}`}
      onScroll={(e) => {
        const el = e.currentTarget;
        surDefile(el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight), el.scrollTop, el);
      }}
    >
      {children}
    </div>
  );
}

const PARAS = [
  "Bonjour, je m’appelle Franck J. H. Christen H. M. B. K.",
  "Je suis né en 2007 en France.",
  "Je suis né différent : TTHPI, profondément et exceptionnellement surdoué, et TDAH.",
  "Depuis toujours, je me suis intéressé à ce que personne ne voulait ou ne pouvait regarder.",
  "Depuis toujours, je vis, je vois, je mange, je fais, je parle, je pense et je rêve différemment.",
  "Ce site sert à publier ce que je fais, à montrer à des gens qui veulent comprendre.",
];

export function RetourHaut() {
  const [p, setP] = useState(0);
  const boite = useRef<HTMLDivElement | null>(null);
  const C = 2 * Math.PI * 20;
  return (
    <div className="lb-rh">
      <BoiteDefile surDefile={(x, _y, el) => ((boite.current = el), setP(x))}>
        {PARAS.concat(PARAS).map((t, k) => (
          <p key={k}>{t}</p>
        ))}
      </BoiteDefile>
      <button type="button" className={`lb-rh-btn${p > 0.08 ? " on" : ""}`} onClick={() => boite.current?.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Remonter">
        <svg viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="20" className="f" />
          <circle cx="24" cy="24" r="20" className="p" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - p) }} />
        </svg>
        <span>↑</span>
      </button>
    </div>
  );
}

export function Sommaire() {
  const [a, setA] = useState(0);
  const titres = ["Naissance", "Différence", "Curiosité", "Ce site"];
  return (
    <div className="lb-sommaire">
      <nav style={{ "--i": a } as CSSProperties}>
        <i />
        {titres.map((t, k) => (
          <span key={t} className={k === a ? "on" : ""}>
            {t}
          </span>
        ))}
      </nav>
      <BoiteDefile
        surDefile={(_p, y, el) => {
          const secs = [...el.querySelectorAll("section")];
          let k = 0;
          secs.forEach((s, i) => {
            if ((s as HTMLElement).offsetTop - el.offsetTop - 30 <= y) k = i;
          });
          setA(k);
        }}
      >
        {titres.map((t, k) => (
          <section key={t}>
            <b>{t}</b>
            <p>{PARAS[k + 1]}</p>
            <p>{PARAS[(k + 3) % PARAS.length]}</p>
          </section>
        ))}
      </BoiteDefile>
    </div>
  );
}

export function BarreQuiSeCache() {
  const [cache, setCache] = useState(false);
  const der = useRef(0);
  return (
    <div className="lb-cachee">
      <header className={cache ? "cache" : ""}>
        <b>Odyssée</b>
        <Icone nom="search" />
      </header>
      <BoiteDefile
        surDefile={(_p, y) => {
          setCache(y > der.current && y > 40);
          der.current = y;
        }}
      >
        <div style={{ height: 50 }} />
        {PARAS.concat(PARAS).map((t, k) => (
          <p key={k}>{t}</p>
        ))}
      </BoiteDefile>
      <span className="lb-aide lb-sur-bas">descends : la barre se cache ; remonte : elle revient</span>
    </div>
  );
}

/* ======================= 20 · Données ======================= */

export function Barres() {
  const [ref, vu] = useVu<HTMLDivElement>(0.4);
  const d: [string, number][] = [
    ["Lun", 40],
    ["Mar", 72],
    ["Mer", 55],
    ["Jeu", 90],
    ["Ven", 64],
    ["Sam", 100],
    ["Dim", 80],
  ];
  return (
    <div ref={ref} className={`lb-barres${vu ? " vu" : ""}`}>
      {d.map(([j, v], k) => (
        <div key={j} style={{ "--v": v / 100, "--k": k } as CSSProperties}>
          <em>{v}</em>
          <i />
          <small>{j}</small>
        </div>
      ))}
    </div>
  );
}

export function Courbe() {
  const [ref, vu] = useVu<SVGSVGElement>(0.4);
  const pts = [20, 45, 30, 60, 52, 80, 70, 95, 88, 110].map((y, k) => [k * 34 + 6, 130 - y]);
  const d = "M" + pts.map((p) => p.join(" ")).join(" L");
  return (
    <svg ref={ref} className={`lb-courbe${vu ? " vu" : ""}`} viewBox="0 0 320 140">
      <defs>
        <linearGradient id="lb-cg" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#1ba1e2" stopOpacity=".45" />
          <stop offset="1" stopColor="#1ba1e2" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L ${pts[pts.length - 1]![0]} 140 L 6 140 Z`} className="aire" fill="url(#lb-cg)" />
      <path d={d} pathLength={1} className="ligne" />
      <circle cx={pts[pts.length - 1]![0]} cy={pts[pts.length - 1]![1]} r="5" className="pt" />
    </svg>
  );
}

export function Donut() {
  const [ref, vu] = useVu<HTMLDivElement>(0.4);
  const parts: [string, number, string][] = [
    ["Art", 0.35, "#8fd0ff"],
    ["Science", 0.25, "#d58cff"],
    ["Musique", 0.2, "#3dd6b0"],
    ["Rêves", 0.2, "#ffd36b"],
  ];
  const R = 50;
  const C = 2 * Math.PI * R;
  let acc = 0;
  return (
    <div ref={ref} className={`lb-donut${vu ? " vu" : ""}`}>
      <svg viewBox="0 0 140 140">
        {parts.map(([n, v, c]) => {
          const debut = acc;
          acc += v;
          return <circle key={n} cx="70" cy="70" r={R} stroke={c} style={{ strokeDasharray: `${vu ? v * C - 3 : 0} ${C}`, strokeDashoffset: -debut * C }} />;
        })}
      </svg>
      <ul>
        {parts.map(([n, v, c]) => (
          <li key={n} style={{ "--c": c } as CSSProperties}>
            {n} <b>{Math.round(v * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Chaleur() {
  const cases = useMemo(() => Array.from({ length: 7 * 20 }, (_, k) => Math.floor((Math.sin(k * 12.9898) * 43758.5453) % 1 < 0 ? 0 : (((Math.sin(k * 12.9898) * 43758.5453) % 1) * 5))), []);
  return (
    <div className="lb-chaleur">
      <div>
        {cases.map((v, k) => (
          <i key={k} className={`n${v}`} style={{ animationDelay: `${(k % 20) * 30}ms` }} />
        ))}
      </div>
      <small>140 jours de créations (essai)</small>
    </div>
  );
}

export function Jauge() {
  const [v, setV] = useState(72);
  const [ref, vu] = useVu<HTMLDivElement>(0.4);
  return (
    <div ref={ref} className="lb-jauge">
      <svg viewBox="0 0 200 120">
        <path d="M20 100 A80 80 0 0 1 180 100" className="f" />
        <path d="M20 100 A80 80 0 0 1 180 100" className="p" pathLength={100} style={{ strokeDashoffset: 100 - (vu ? v : 0) }} />
        <line x1="100" y1="100" x2="100" y2="34" className="aiguille" style={{ transform: `rotate(${((vu ? v : 0) / 100) * 180 - 90}deg)` }} />
        <circle cx="100" cy="100" r="6" fill="#fff" />
      </svg>
      <b>{v}</b>
      <input type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} aria-label="Valeur" />
    </div>
  );
}

export function Classement() {
  const [l, setL] = useState<[string, number][]>([
    ["Polymathie", 42],
    ["Autoromantik", 38],
    ["Teodor", 35],
    ["Endurreisen", 30],
  ]);
  useEffect(() => {
    const id = window.setInterval(() => setL((a) => a.map(([n, v]) => [n, v + Math.floor(Math.random() * 9)] as [string, number])), 1800);
    return () => window.clearInterval(id);
  }, []);
  const tri = [...l].sort((a, b) => b[1] - a[1]);
  const max = tri[0]![1];
  return (
    <div className="lb-classement" style={{ height: l.length * 46 }}>
      {l.map(([n, v]) => {
        const rang = tri.findIndex((x) => x[0] === n);
        return (
          <div key={n} style={{ transform: `translateY(${rang * 46}px)` }}>
            <span className="r">{rang + 1}</span>
            <span className="n">{n}</span>
            <span className="barre">
              <i style={{ width: `${(v / max) * 100}%` }} />
            </span>
            <b>{v}</b>
          </div>
        );
      })}
    </div>
  );
}

/* ======================= 21 · Médias ======================= */

export function Vinyle() {
  const [lit, setLit] = useState(false);
  return (
    <button type="button" className={`lb-vinyle${lit ? " on" : ""}`} onClick={() => setLit((x) => !x)}>
      <span className="disque">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/explorer/polymathie.webp" alt="" />
      </span>
      <span className="bras" />
      <small>{lit ? "en lecture" : "touche pour lancer"}</small>
    </button>
  );
}

export function VisualiseurRond() {
  return (
    <Toile
      className="lb-h240"
      init={() => Array.from({ length: 64 }, () => 0)}
      dessine={(g, w, h, t, v) => {
        g.clearRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;
        const R = Math.min(w, h) * 0.22;
        for (let k = 0; k < v.length; k++) {
          const cible = 0.25 + 0.75 * Math.abs(Math.sin(t * 2.3 + k * 0.4) * Math.sin(t * 1.1 + k * 0.13));
          v[k] = v[k]! + (cible - v[k]!) * 0.2;
          const a = (k / v.length) * Math.PI * 2 - Math.PI / 2;
          const L = R * 0.15 + v[k]! * R * 0.8;
          g.strokeStyle = `hsl(${200 + (k / v.length) * 80}, 90%, 65%)`;
          g.lineWidth = 3;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
          g.lineTo(cx + Math.cos(a) * (R + L), cy + Math.sin(a) * (R + L));
          g.stroke();
        }
        g.fillStyle = "#0b0d12";
        g.beginPath();
        g.arc(cx, cy, R - 6, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = "#fff";
        g.font = "600 13px sans-serif";
        g.textAlign = "center";
        g.fillText("ODYSSÉE FM", cx, cy + 4);
      }}
    />
  );
}

export function KenBurns() {
  const imgs = ["/media/franck-enfant-900.webp", "/explorer/polymathie.webp", "/media/franck.jpg"];
  const [k, setK] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setK((x) => (x + 1) % imgs.length), 4000);
    return () => window.clearInterval(id);
  }, [imgs.length]);
  return (
    <div className="lb-kb">
      {imgs.map((s, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={s} src={s} alt="" className={i === k ? "on" : ""} style={{ "--i": i } as CSSProperties} />
      ))}
    </div>
  );
}

export function Polaroid() {
  const [cle, setCle] = useState(0);
  const [ref, vu] = useVu<HTMLButtonElement>(0.5);
  return (
    <button ref={ref} type="button" className={`lb-polaroid${vu ? " vu" : ""}`} key={cle} onClick={() => setCle((x) => x + 1)}>
      <span className="photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/franck.jpg" alt="" />
      </span>
      <span className="legende">Franck · 2026</span>
    </button>
  );
}

export function Pellicule() {
  const imgs = ["/media/franck-enfant-900.webp", "/explorer/polymathie.webp", "/media/franck.jpg", "/explorer/autoromantisme.webp", "/blason-christen.jpg", "/media/franck-poster.jpg"];
  return (
    <div className="lb-pellicule">
      <div>
        {imgs.concat(imgs).map((s, k) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={k} src={s} alt="" />
        ))}
      </div>
    </div>
  );
}

export function PlayPause() {
  const [lit, setLit] = useState(false);
  return (
    <button type="button" className={`lb-pp${lit ? " on" : ""}`} onClick={() => setLit((x) => !x)} aria-label={lit ? "Pause" : "Lecture"}>
      <svg viewBox="0 0 24 24">
        <path d={lit ? "M6 5h4v14H6zM14 5h4v14h-4z" : "M7 4.5v15l6-3.75V8.25zM13 8.25v7.5L19 12z"} />
      </svg>
    </button>
  );
}

/* ======================= 22 · Petits bonheurs ======================= */

export function Reactions() {
  const [l, setL] = useState<{ id: number; e: string; x: number }[]>([]);
  const n = useRef(0);
  const envoie = (e: string) => {
    const id = ++n.current;
    setL((a) => [...a, { id, e, x: 20 + Math.random() * 60 }]);
    window.setTimeout(() => setL((a) => a.filter((x) => x.id !== id)), 2200);
  };
  return (
    <div className="lb-reactions">
      {l.map((r) => (
        <span key={r.id} style={{ left: `${r.x}%` }}>
          {r.e}
        </span>
      ))}
      <div className="barre">
        {["❤️", "🔥", "😂", "😮", "🌹", "💙"].map((e) => (
          <button key={e} type="button" onClick={() => envoie(e)}>
            {e}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Gratter() {
  const cv = useRef<HTMLCanvasElement>(null);
  const [cle, setCle] = useState(0);
  const [fini, setFini] = useState(false);
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    c.width = c.clientWidth * 2;
    c.height = c.clientHeight * 2;
    const g = c.getContext("2d")!;
    g.scale(2, 2);
    const gr = g.createLinearGradient(0, 0, c.clientWidth, c.clientHeight);
    gr.addColorStop(0, "#9aa3b2");
    gr.addColorStop(0.5, "#e6e9ee");
    gr.addColorStop(1, "#8a909c");
    g.fillStyle = gr;
    g.fillRect(0, 0, c.clientWidth, c.clientHeight);
    g.fillStyle = "#4d525c";
    g.font = "600 14px sans-serif";
    g.textAlign = "center";
    g.fillText("GRATTE ICI", c.clientWidth / 2, c.clientHeight / 2 + 5);
  }, [cle]);
  const gratte = (e: PE<HTMLCanvasElement>) => {
    if (e.buttons === 0 && e.pointerType === "mouse") return;
    const c = e.currentTarget;
    const r = c.getBoundingClientRect();
    const g = c.getContext("2d")!;
    g.globalCompositeOperation = "destination-out";
    g.beginPath();
    g.arc(e.clientX - r.left, e.clientY - r.top, 18, 0, Math.PI * 2);
    g.fill();
    g.globalCompositeOperation = "source-over";
  };
  return (
    <div className="lb-gratter">
      <div className="dessous">
        <small>TU AS GAGNÉ</small>
        <b>Un câlin de Teodor 💙</b>
      </div>
      <canvas
        key={cle}
        ref={cv}
        className={fini ? "fini" : ""}
        onPointerDown={(e) => (e.currentTarget.setPointerCapture(e.pointerId), gratte(e))}
        onPointerMove={gratte}
        onPointerUp={(e) => {
          const c = e.currentTarget;
          const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
          let vide = 0;
          for (let i = 3; i < d.length; i += 64) if (d[i] === 0) vide++;
          if (vide / (d.length / 64) > 0.5) setFini(true);
        }}
      />
      {fini ? (
        <button type="button" className="lb-lien" onClick={() => (setFini(false), setCle((k) => k + 1))}>
          rejouer
        </button>
      ) : null}
    </div>
  );
}

export function Piece() {
  const [tours, setTours] = useState(0);
  const [face, setFace] = useState(true);
  return (
    <div className="lb-piece-boite">
      <button
        type="button"
        className="lb-piece"
        style={{ transform: `rotateY(${tours * 180}deg)` }}
        onClick={() => {
          const pile = Math.random() < 0.5;
          const n = 6 + (pile === face ? 0 : 1);
          setTours((t) => t + n);
          setFace((f) => (n % 2 ? !f : f));
        }}
      >
        <span className="f">F</span>
        <span className="p">✦</span>
      </button>
      <small className="lb-aide">{face ? "face" : "pile"} · touche pour lancer</small>
    </div>
  );
}

export function De() {
  const [r, setR] = useState<[number, number]>([-20, 20]);
  const [v, setV] = useState(1);
  const faces: Record<number, [number, number]> = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [180, 0] };
  return (
    <div className="lb-de-boite">
      <button
        type="button"
        className="lb-de"
        style={{ transform: `rotateX(${r[0]}deg) rotateY(${r[1]}deg)` }}
        onClick={() => {
          const n = 1 + Math.floor(Math.random() * 6);
          const f = faces[n]!;
          setV(n);
          setR((a) => [f[0] + 720 * (Math.round(a[0] / 720) + 1), f[1] + 720 * (Math.round(a[1] / 720) + 1)]);
        }}
      >
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <span key={n} className={`face f${n}`}>
            {Array.from({ length: n }, (_, k) => (
              <i key={k} />
            ))}
          </span>
        ))}
      </button>
      <small className="lb-aide">résultat : {v}</small>
    </div>
  );
}

export function Roue() {
  const l = ["Câlin", "Poème", "Étoile", "Dessin", "Chanson", "Secret"];
  const [a, setA] = useState(0);
  const [res, setRes] = useState<string | null>(null);
  return (
    <div className="lb-roue-boite">
      <span className="fleche" />
      <div className="lb-roue" style={{ transform: `rotate(${a}deg)` }} onTransitionEnd={() => setRes(l[Math.floor((((360 - (a % 360)) % 360) / 60 + 0.5) % 6)]!)}>
        {l.map((x, k) => (
          <span key={x} style={{ transform: `rotate(${k * 60}deg) translateY(-70px)` }}>
            {x}
          </span>
        ))}
      </div>
      <button type="button" className="lb-bouton" onClick={() => (setRes(null), setA((x) => x + 1440 + Math.floor(Math.random() * 360)))}>
        Tourner
      </button>
      <small className="lb-aide">{res ? `gagné : ${res}` : " "}</small>
    </div>
  );
}

export function Fusee() {
  const [n, setN] = useState<number | null>(null);
  const [partie, setPartie] = useState(false);
  const lance = () => {
    if (n !== null || partie) return;
    setN(3);
    [2, 1, 0].forEach((v, k) => window.setTimeout(() => setN(v), (k + 1) * 800));
    window.setTimeout(() => (setN(null), setPartie(true)), 3200);
    window.setTimeout(() => setPartie(false), 5600);
  };
  return (
    <div className={`lb-fusee${partie ? " partie" : ""}`}>
      <span className="r">🚀</span>
      <b>{n === null ? "" : n === 0 ? "Décollage !" : n}</b>
      <button type="button" className="lb-bouton" onClick={lance}>
        Lancer Odyssée
      </button>
    </div>
  );
}

export function Farceur() {
  const [p, setP] = useState<[number, number]>([0, 0]);
  const [n, setN] = useState(0);
  return (
    <div className="lb-farceur">
      <button
        type="button"
        className="lb-bouton"
        style={{ transform: `translate(${p[0]}px, ${p[1]}px)` }}
        onPointerEnter={() => {
          if (n >= 6) return;
          setN((x) => x + 1);
          setP([(Math.random() - 0.5) * 180, (Math.random() - 0.5) * 100]);
        }}
        onClick={() => setN(99)}
      >
        {n >= 99 ? "Bravo 🏆" : n >= 6 ? "D’accord, vas-y" : "Attrape-moi"}
      </button>
    </div>
  );
}

export function BullesSavon() {
  const [l, setL] = useState(() => Array.from({ length: 10 }, (_, k) => ({ id: k, x: 8 + ((k * 37) % 84), y: 10 + ((k * 53) % 70), s: 30 + ((k * 13) % 30), pop: false })));
  const n = useRef(10);
  return (
    <div className="lb-savon">
      {l.map((b) => (
        <button
          key={b.id}
          type="button"
          className={b.pop ? "pop" : ""}
          style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.s, height: b.s }}
          onClick={() => {
            setL((a) => a.map((x) => (x.id === b.id ? { ...x, pop: true } : x)));
            window.setTimeout(() => {
              const id = n.current++;
              setL((a) => [...a.filter((x) => x.id !== b.id), { id, x: 8 + Math.random() * 84, y: 10 + Math.random() * 70, s: 30 + Math.random() * 30, pop: false }]);
            }, 400);
          }}
          aria-label="Bulle"
        />
      ))}
    </div>
  );
}

/* ======================= 23 · Textes ======================= */

export function Texte3D() {
  return <b className="lb-t3d">ODYSSÉE</b>;
}

export function NeonGresille() {
  return (
    <b className="lb-gresille">
      OUV<span>E</span>RT
    </b>
  );
}

export function RefletEau() {
  return (
    <div className="lb-eau-reflet">
      <b>Christen</b>
      <b className="r" aria-hidden="true">
        Christen
      </b>
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="lb-eau">
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.12" numOctaves="1" seed="2">
            <animate attributeName="baseFrequency" dur="6s" values="0.02 0.12;0.02 0.16;0.02 0.12" repeatCount="indefinite" />
          </feTurbulence>
          <feDisplacementMap in="SourceGraphic" scale="8" />
        </filter>
      </svg>
    </div>
  );
}

export function RemplissageEau() {
  return (
    <div className="lb-remplit-eau">
      <b>TEODOR</b>
      <b className="eau" aria-hidden="true">
        TEODOR
      </b>
    </div>
  );
}

export function LettresAssemblees() {
  const [ref, vu] = useVu<HTMLDivElement>(0.5);
  const l = useMemo(() => [..."POLYMATH"].map((c, k) => ({ c, x: ((k * 71) % 160) - 80, y: ((k * 43) % 120) - 60, r: ((k * 97) % 180) - 90 })), []);
  return (
    <div ref={ref} className={`lb-assemble${vu ? " vu" : ""}`}>
      {l.map((x, k) => (
        <span key={k} style={{ "--x": `${x.x}px`, "--y": `${x.y}px`, "--r": `${x.r}deg`, "--k": k } as CSSProperties}>
          {x.c}
        </span>
      ))}
    </div>
  );
}

/* ======================= 24 · Fonds ======================= */

export function AuroreToile() {
  return (
    <Toile
      init={() => null}
      dessine={(g, w, h, t) => {
        g.fillStyle = "#020610";
        g.fillRect(0, 0, w, h);
        g.globalCompositeOperation = "lighter";
        for (let b = 0; b < 3; b++) {
          for (let x = 0; x < w; x += 3) {
            const y = h * (0.35 + b * 0.08) + Math.sin(x * 0.012 + t * 0.7 + b) * 22 + Math.sin(x * 0.03 - t * 0.4) * 8;
            const hh = 60 + Math.sin(x * 0.02 + t + b * 2) * 30;
            const gr = g.createLinearGradient(0, y - hh, 0, y);
            const c = ["61,214,176", "27,161,226", "160,64,255"][b]!;
            gr.addColorStop(0, `rgba(${c},0)`);
            gr.addColorStop(1, `rgba(${c},.18)`);
            g.fillStyle = gr;
            g.fillRect(x, y - hh, 3, hh);
          }
        }
        g.globalCompositeOperation = "source-over";
      }}
    />
  );
}

export function Galaxie() {
  return (
    <Toile
      className="lb-h240"
      init={() => Array.from({ length: 900 }, (_, k) => ({ bras: k % 3, d: Math.random() ** 0.7, o: (Math.random() - 0.5) * 0.5 }))}
      dessine={(g, w, h, t, e, m) => {
        g.fillStyle = "rgba(0,0,0,.3)";
        g.fillRect(0, 0, w, h);
        const cx = w / 2;
        const cy = h / 2;
        const R = Math.min(w, h) * 0.48;
        const tour = t * 0.15 + (m ? (m[0] / w - 0.5) * 2 : 0);
        for (const s of e) {
          const a = s.bras * ((Math.PI * 2) / 3) + s.d * 5 + s.o + tour * (1.2 - s.d);
          const x = cx + Math.cos(a) * s.d * R;
          const y = cy + Math.sin(a) * s.d * R * 0.55;
          g.fillStyle = s.d < 0.15 ? "#fff6dc" : s.bras === 0 ? "#8fd0ff" : s.bras === 1 ? "#d58cff" : "#cfeaff";
          g.globalAlpha = 1 - s.d * 0.6;
          g.fillRect(x, y, 1.4, 1.4);
        }
        g.globalAlpha = 1;
      }}
    />
  );
}

export function Fumee() {
  return (
    <Toile<{ p: { x: number; y: number; r: number; a: number; vx: number }[] }>
      init={() => ({ p: [] })}
      dessine={(g, w, h, _t, e, m) => {
        g.clearRect(0, 0, w, h);
        const src = m ?? [w / 2, h - 10];
        for (let k = 0; k < 2; k++) e.p.push({ x: src[0] + (Math.random() - 0.5) * 10, y: src[1], r: 6, a: 0.35, vx: (Math.random() - 0.5) * 0.5 });
        for (const p of e.p) {
          p.y -= 0.9;
          p.x += p.vx + Math.sin(p.y * 0.03) * 0.4;
          p.r += 0.45;
          p.a -= 0.004;
          const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
          gr.addColorStop(0, `rgba(170,200,255,${Math.max(0, p.a) * 0.5})`);
          gr.addColorStop(1, "rgba(170,200,255,0)");
          g.fillStyle = gr;
          g.beginPath();
          g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          g.fill();
        }
        e.p = e.p.filter((p) => p.a > 0).slice(-180);
      }}
      enfants={<span className="lb-aide lb-sur-bas">la fumée suit ton doigt</span>}
    />
  );
}

export function Topographie() {
  return (
    <Toile
      init={() => null}
      dessine={(g, w, h, t) => {
        g.fillStyle = "#03060c";
        g.fillRect(0, 0, w, h);
        const f = (x: number, y: number) => Math.sin(x * 0.02 + t * 0.3) + Math.cos(y * 0.025 - t * 0.2) + Math.sin((x + y) * 0.012 + t * 0.15) * 1.2;
        const pas = 6;
        for (let lv = -2.5; lv <= 2.5; lv += 0.5) {
          g.strokeStyle = `rgba(143,208,255,${0.15 + (lv + 2.5) * 0.08})`;
          g.lineWidth = 1;
          g.beginPath();
          for (let x = 0; x < w; x += pas)
            for (let y = 0; y < h; y += pas) {
              const a = f(x, y) > lv;
              const b = f(x + pas, y) > lv;
              const c = f(x, y + pas) > lv;
              if (a !== b) {
                g.moveTo(x + pas / 2, y);
                g.lineTo(x + pas / 2, y + 0.8);
              }
              if (a !== c) {
                g.moveTo(x, y + pas / 2);
                g.lineTo(x + 0.8, y + pas / 2);
              }
            }
          g.stroke();
        }
      }}
    />
  );
}

export function OndesEau() {
  return (
    <Toile<{ o: { x: number; y: number; r: number }[]; der: number }>
      init={() => ({ o: [], der: 0 })}
      dessine={(g, w, h, t, e, m, appui) => {
        g.fillStyle = "#031322";
        g.fillRect(0, 0, w, h);
        if (m && appui && t - e.der > 0.12) {
          e.o.push({ x: m[0], y: m[1], r: 0 });
          e.der = t;
        }
        if (!m && t - e.der > 1.6) {
          e.o.push({ x: Math.random() * w, y: Math.random() * h, r: 0 });
          e.der = t;
        }
        for (const o of e.o) {
          o.r += 1.6;
          for (let k = 0; k < 3; k++) {
            const r = o.r - k * 14;
            if (r <= 0) continue;
            g.strokeStyle = `rgba(143,208,255,${Math.max(0, 0.6 - o.r / 220) * (1 - k * 0.3)})`;
            g.lineWidth = 1.5;
            g.beginPath();
            g.ellipse(o.x, o.y, r, r * 0.55, 0, 0, Math.PI * 2);
            g.stroke();
          }
        }
        e.o = e.o.filter((o) => o.r < 220);
      }}
      enfants={<span className="lb-aide lb-sur-bas">touche l’eau</span>}
    />
  );
}
