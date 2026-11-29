"use client";

/** Labo, troisième série : boutons, champs, Teodor, textes, cartes, états, fonds, gestes. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as PE, type ReactNode } from "react";
import { Icone } from "@/components/Icone";
import { Teodor, type Humeur } from "@/components/teodor/Teodor";

const calme = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function useVu<T extends Element>(seuil = 0.1) {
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

/** Un canvas qui ne tourne que quand on le voit. `dessine(g, w, h, t, etat)` est appelé à chaque image. */
function Toile<E>({ init, dessine, className, enfants, surBouge }: { init: (w: number, h: number) => E; dessine: (g: CanvasRenderingContext2D, w: number, h: number, t: number, e: E, m: [number, number] | null, appui: boolean) => void; className?: string; enfants?: ReactNode; surBouge?: boolean }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const [boite, vu] = useVu<HTMLDivElement>(0.05);
  const souris = useRef<[number, number] | null>(null);
  const appui = useRef(false);
  const fDessine = useRef(dessine);
  const fInit = useRef(init);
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
    const etat = fInit.current(w, h);
    const t0 = performance.now();
    let raf = 0;
    const pas = (n: number) => {
      raf = requestAnimationFrame(pas);
      fDessine.current(g, w, h, (n - t0) / 1000, etat, souris.current, appui.current);
    };
    if (calme()) fDessine.current(g, w, h, 0, etat, null, false);
    else raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [vu]);
  const bouge = (e: PE<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    souris.current = [e.clientX - r.left, e.clientY - r.top];
  };
  return (
    <div
      ref={boite}
      className={`lb-toile ${className ?? ""}`}
      onPointerMove={surBouge === false ? undefined : bouge}
      onPointerDown={(e) => {
        appui.current = true;
        bouge(e);
      }}
      onPointerUp={() => (appui.current = false)}
      onPointerLeave={() => {
        appui.current = false;
        souris.current = null;
      }}
    >
      <canvas ref={cv} />
      {enfants}
    </div>
  );
}

/* ======================= Boutons ======================= */

export function BoutonOnde() {
  const [ondes, setOndes] = useState<{ id: number; x: number; y: number }[]>([]);
  const n = useRef(0);
  return (
    <button
      type="button"
      className="lb-b lb-onde"
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const id = ++n.current;
        setOndes((l) => [...l, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
        window.setTimeout(() => setOndes((l) => l.filter((o) => o.id !== id)), 700);
      }}
    >
      Toucher
      {ondes.map((o) => (
        <i key={o.id} style={{ left: o.x, top: o.y }} />
      ))}
    </button>
  );
}

export function BoutonNeon() {
  return (
    <button type="button" className="lb-b lb-neon">
      Odyssée
    </button>
  );
}

export function BoutonArcEnCiel() {
  return (
    <button type="button" className="lb-b lb-arc">
      <span>Projekte</span>
    </button>
  );
}

export function BoutonRemplit() {
  return (
    <button type="button" className="lb-b lb-remplit">
      <span>Wer bin ich</span>
    </button>
  );
}

export function Bouton3D() {
  return (
    <button type="button" className="lb-b3d">
      <span>Appuie</span>
    </button>
  );
}

export function BoutonChargement() {
  const [e, setE] = useState<"repos" | "charge" | "fait">("repos");
  return (
    <button
      type="button"
      className={`lb-b lb-charge-b ${e}`}
      onClick={() => {
        if (e !== "repos") return;
        setE("charge");
        window.setTimeout(() => setE("fait"), 1600);
        window.setTimeout(() => setE("repos"), 3400);
      }}
    >
      <span className="t">Envoyer</span>
      <span className="r" />
      <svg className="c" viewBox="0 0 24 24">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </button>
  );
}

export function BoutonMaintenir() {
  const [p, setP] = useState(0);
  const [ok, setOk] = useState(false);
  const raf = useRef(0);
  const debut = () => {
    if (ok) return;
    const t0 = performance.now();
    const pas = (n: number) => {
      const v = Math.min(1, (n - t0) / 1200);
      setP(v);
      if (v < 1) raf.current = requestAnimationFrame(pas);
      else {
        setOk(true);
        window.setTimeout(() => (setOk(false), setP(0)), 1800);
      }
    };
    raf.current = requestAnimationFrame(pas);
  };
  const fin = () => {
    cancelAnimationFrame(raf.current);
    if (!ok) setP(0);
  };
  return (
    <button type="button" className={`lb-b lb-maintenir${ok ? " ok" : ""}`} style={{ "--p": p } as CSSProperties} onPointerDown={debut} onPointerUp={fin} onPointerLeave={fin}>
      <i />
      <span>{ok ? "Confirmé ✓" : "Maintenir pour confirmer"}</span>
    </button>
  );
}

export function GlisserDeverrouiller() {
  const [x, setX] = useState(0);
  const [ok, setOk] = useState(false);
  const zone = useRef<HTMLDivElement>(null);
  const depart = useRef<number | null>(null);
  const [tenu, setTenu] = useState(false);
  const [lim, setLim] = useState(200);
  const max = () => (zone.current ? zone.current.clientWidth - 56 : 200);
  return (
    <div ref={zone} className={`lb-glisse${ok ? " ok" : ""}`}>
      <span className="txt">{ok ? "Déverrouillé" : "glisse pour ouvrir →"}</span>
      <span
        className="pouce"
        style={{ transform: `translateX(${ok ? lim : x}px)`, transition: tenu ? "none" : "transform .4s cubic-bezier(.1,.9,.2,1)" }}
        onPointerDown={(e) => {
          if (ok) return;
          depart.current = e.clientX - x;
          setTenu(true);
          setLim(max());
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => depart.current !== null && setX(Math.min(lim, Math.max(0, e.clientX - depart.current)))}
        onPointerUp={() => {
          depart.current = null;
          setTenu(false);
          if (x > lim * 0.85) {
            setOk(true);
            window.setTimeout(() => (setOk(false), setX(0)), 2000);
          } else setX(0);
        }}
      >
        <Icone nom="chevron_right" />
      </span>
    </div>
  );
}

export function BoutonPartager() {
  const [fait, setFait] = useState(false);
  return (
    <button type="button" className={`lb-b lb-partage${fait ? " fait" : ""}`} onClick={() => (setFait(true), window.setTimeout(() => setFait(false), 1800))}>
      <span className="a">
        <Icone nom="mail" /> Partager
      </span>
      <span className="b">
        <Icone nom="verified" /> Envoyé
      </span>
    </button>
  );
}

export function BoutonLiquide() {
  return (
    <div className="lb-liquide-boite">
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <filter id="lb-goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="f" />
          <feColorMatrix in="f" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
        </filter>
      </svg>
      <button type="button" className="lb-liquide">
        <span className="gouttes" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <b />
        </span>
        <span className="txt">Liquide</span>
      </button>
    </div>
  );
}

/* ======================= Champs ======================= */

export function JourNuit() {
  const [nuit, setNuit] = useState(true);
  return (
    <button type="button" className={`lb-jn${nuit ? " nuit" : ""}`} onClick={() => setNuit((n) => !n)} aria-label="Jour ou nuit">
      <span className="ciel">
        <i />
        <i />
        <i />
      </span>
      <span className="astre" />
    </button>
  );
}

export function CasesACocher() {
  const [c, setC] = useState([true, false, true]);
  const l = ["Polymathie", "Autoromantik", "Teodor"];
  return (
    <div className="lb-cases">
      {l.map((x, k) => (
        <button key={x} type="button" className={c[k] ? "on" : ""} onClick={() => setC((v) => v.map((b, i) => (i === k ? !b : b)))}>
          <svg viewBox="0 0 24 24">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          {x}
        </button>
      ))}
    </div>
  );
}

export function Pastilles() {
  const l = ["Art", "Science", "Musique", "Langues", "Histoire", "Code", "Rêves"];
  const [s, setS] = useState<string[]>(["Art", "Rêves"]);
  return (
    <div className="lb-pastilles">
      {l.map((x) => (
        <button key={x} type="button" className={s.includes(x) ? "on" : ""} onClick={() => setS((v) => (v.includes(x) ? v.filter((y) => y !== x) : [...v, x]))}>
          {s.includes(x) ? "✓ " : "+ "}
          {x}
        </button>
      ))}
    </div>
  );
}

export function CurseurBulle() {
  const [v, setV] = useState(62);
  return (
    <div className="lb-curseur" style={{ "--v": v } as CSSProperties}>
      <span className="bulle">{v}</span>
      <input type="range" min={0} max={100} value={v} onChange={(e) => setV(Number(e.target.value))} aria-label="Valeur" />
    </div>
  );
}

export function Stepper() {
  const [n, setN] = useState(3);
  const [sens, setSens] = useState(1);
  return (
    <div className="lb-stepper">
      <button type="button" onClick={() => (setSens(-1), setN((x) => Math.max(0, x - 1)))} aria-label="Moins">
        −
      </button>
      <span className="val">
        <b key={n} style={{ "--s": sens } as CSSProperties}>
          {n}
        </b>
      </span>
      <button type="button" onClick={() => (setSens(1), setN((x) => x + 1))} aria-label="Plus">
        +
      </button>
    </div>
  );
}

export function MotDePasse() {
  const [v, setV] = useState("");
  const [voir, setVoir] = useState(false);
  const f = (v.length >= 8 ? 1 : 0) + (/[A-Z]/.test(v) ? 1 : 0) + (/\d/.test(v) ? 1 : 0) + (/[^A-Za-z0-9]/.test(v) ? 1 : 0);
  const noms = ["Trop court", "Faible", "Moyen", "Bon", "Excellent"];
  return (
    <div className="lb-mdp" style={{ "--f": f } as CSSProperties}>
      <label>
        <input type={voir ? "text" : "password"} value={v} onChange={(e) => setV(e.target.value)} placeholder="Mot de passe" />
        <button type="button" onClick={() => setVoir((x) => !x)} aria-label="Voir">
          {voir ? "🙈" : "👁"}
        </button>
      </label>
      <div className="jauge">
        {[0, 1, 2, 3].map((k) => (
          <i key={k} className={k < f ? "on" : ""} />
        ))}
      </div>
      <small>{v ? noms[f] : "Essaie : Odyssée-2026!"}</small>
    </div>
  );
}

export function RechercheEtiree() {
  const [o, setO] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className={`lb-recherche${o ? " on" : ""}`}>
      <input ref={ref} placeholder="Chercher une étoile…" onBlur={() => setO(false)} />
      <button
        type="button"
        onClick={() => {
          setO(true);
          window.setTimeout(() => ref.current?.focus(), 50);
        }}
        aria-label="Chercher"
      >
        <Icone nom="search" />
      </button>
    </div>
  );
}

export function Etiquettes() {
  const [l, setL] = useState(["polymath", "odyssée"]);
  const [v, setV] = useState("");
  return (
    <div className="lb-etiq">
      {l.map((x) => (
        <span key={x}>
          #{x}
          <button type="button" onClick={() => setL((a) => a.filter((y) => y !== x))} aria-label="Retirer">
            ×
          </button>
        </span>
      ))}
      <input
        value={v}
        placeholder="ajoute + Entrée"
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && v.trim()) {
            setL((a) => [...new Set([...a, v.trim().toLowerCase()])]);
            setV("");
          }
        }}
      />
    </div>
  );
}

/* ======================= Teodor ======================= */

const COULEURS: { nom: string; c: number[]; m: "auto" | "plasma" | "lucioles" | "paillettes"; lave?: boolean }[] = [
  { nom: "Aurore", c: [53, 80, 255], m: "auto" },
  { nom: "Plasma", c: [160, 64, 255], m: "plasma" },
  { nom: "Lave", c: [255, 90, 31], m: "auto", lave: true },
  { nom: "Lucioles", c: [19, 168, 136], m: "lucioles" },
  { nom: "Paillettes", c: [224, 177, 0], m: "paillettes" },
];

export function TeodorCouleurs() {
  const [k, setK] = useState(0);
  const c = COULEURS[k]!;
  return (
    <div className="lb-teo-bloc">
      <div className="lb-teo-mini">
        <Teodor key={k} humeur="joie" teinte={c.c} matiere={c.m} lave={c.lave} ouverture={false} />
      </div>
      <div className="lb-teo-choix">
        {COULEURS.map((x, i) => (
          <button key={x.nom} type="button" className={i === k ? "on" : ""} style={{ "--c": `rgb(${x.c.join(",")})` } as CSSProperties} onClick={() => setK(i)}>
            <i />
            {x.nom}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TeodorHumeurs() {
  const l: [Humeur, string][] = [
    ["joie", "Joie"],
    ["curieux", "Curieux"],
    ["pensif", "Pensif"],
    ["surpris", "Surpris"],
    ["non", "Non"],
  ];
  const [h, setH] = useState<Humeur>("curieux");
  return (
    <div className="lb-teo-bloc">
      <div className="lb-teo-mini">
        <Teodor humeur={h} ouverture={false} />
      </div>
      <div className="lb-teo-choix">
        {l.map(([x, n]) => (
          <button key={x} type="button" className={x === h ? "on" : ""} onClick={() => setH(x)}>
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TeodorRegard() {
  return (
    <div className="lb-teo-regard">
      <Teodor humeur="curieux" ouverture={false} />
      <small className="lb-aide">bouge le doigt : il te suit des yeux</small>
    </div>
  );
}

/* ======================= Textes ======================= */

export function TexteDegrade() {
  return <b className="lb-degrade">Autoromantik</b>;
}

export function TexteContour() {
  return <b className="lb-contour" data-t="POLYMATH">POLYMATH</b>;
}

export function TexteTrace() {
  const [ref, vu] = useVu<SVGSVGElement>(0.5);
  return (
    <svg ref={ref} className={`lb-trace${vu ? " vu" : ""}`} viewBox="0 0 400 90">
      <text x="200" y="66" textAnchor="middle">
        Christen
      </text>
    </svg>
  );
}

export function Roue({ c, cle }: { c: string; cle: number }) {
  const n = /\d/.test(c) ? Number(c) : null;
  if (n === null) return <span className="sep">{c}</span>;
  return (
    <span className="roue" key={cle}>
      <span style={{ transform: `translateY(${-n * 10}%)` }}>
        {Array.from({ length: 10 }, (_, k) => (
          <i key={k}>{k}</i>
        ))}
      </span>
    </span>
  );
}

export function Odometre() {
  const [v, setV] = useState(1204);
  useEffect(() => {
    const id = window.setInterval(() => setV((x) => x + Math.floor(Math.random() * 37) + 3), 1800);
    return () => window.clearInterval(id);
  }, []);
  const s = v.toLocaleString("fr-FR").replace(/\s/g, " ");
  return (
    <div className="lb-odo">
      <div>
        {[...s].map((c, k) => (
          <Roue key={k} c={c} cle={k} />
        ))}
      </div>
      <small>VISITES (ESSAI)</small>
    </div>
  );
}

export function TexteFlou() {
  return (
    <p className="lb-flou">
      {"Ce qui est caché se révèle quand on s’approche.".split(" ").map((m, k) => (
        <span key={k}>{m} </span>
      ))}
    </p>
  );
}

export function LettresQuiFuient() {
  const lettres = useMemo(() => [..."TOUCHE-MOI"], []);
  const refs = useRef<(HTMLSpanElement | null)[]>([]);
  const [d, setD] = useState<[number, number][]>(() => lettres.map(() => [0, 0]));
  return (
    <div
      className="lb-fuient"
      onPointerMove={(e) => {
        setD(
          refs.current.map((el) => {
            if (!el) return [0, 0];
            const r = el.getBoundingClientRect();
            const dx = r.left + r.width / 2 - e.clientX;
            const dy = r.top + r.height / 2 - e.clientY;
            const dist = Math.hypot(dx, dy);
            const f = Math.max(0, 1 - dist / 90) * 26;
            return [(dx / (dist || 1)) * f, (dy / (dist || 1)) * f];
          }),
        );
      }}
      onPointerLeave={() => setD(lettres.map(() => [0, 0]))}
    >
      {lettres.map((c, k) => (
        <span key={k} ref={(el) => void (refs.current[k] = el)} style={{ transform: `translate(${d[k]![0]}px, ${d[k]![1]}px)` }}>
          {c}
        </span>
      ))}
    </div>
  );
}

export function Surligneur() {
  const [ref, vu] = useVu<HTMLParagraphElement>(0.6);
  return (
    <p ref={ref} className={`lb-surligne${vu ? " vu" : ""}`}>
      Je suis né différent, et je fais <mark>tout différemment</mark>. Ce site sert à <mark>montrer ce que je fais</mark>.
    </p>
  );
}

export function TexteCirculaire() {
  const t = "ODYSSÉE · 0.3 · FRANCK J.H. CHRISTEN · ";
  return (
    <div className="lb-cercle">
      <svg viewBox="0 0 200 200">
        <defs>
          <path id="lb-rond" d="M100 100 m-74 0 a74 74 0 1 1 148 0 a74 74 0 1 1 -148 0" />
        </defs>
        <text>
          <textPath href="#lb-rond">{t + t.slice(0, 6)}</textPath>
        </text>
      </svg>
      <span>✦</span>
    </div>
  );
}

/* ======================= Cartes et mises en page ======================= */

export function BentoFocus() {
  const l: [string, string, string][] = [
    ["01", "Polymathie", "a"],
    ["02", "Autoromantik", "b"],
    ["03", "Teodor", "c"],
    ["04", "Endurreisen", "d"],
    ["05", "L’Aube", "e"],
  ];
  return (
    <div className="lb-bento-focus">
      {l.map(([n, t, a]) => (
        <button key={n} type="button" style={{ gridArea: a }}>
          <small>{n}</small>
          <b>{t}</b>
        </button>
      ))}
    </div>
  );
}

export function PileDefilement() {
  const l: [string, string, string][] = [
    ["01", "Chercher", "#0e3550"],
    ["02", "Relier", "#2a1650"],
    ["03", "Créer", "#0c3a30"],
    ["04", "Montrer", "#3a2a08"],
  ];
  return (
    <div className="lb-pile-defile">
      {l.map(([n, t, c], k) => (
        <div key={n} style={{ "--c": c, top: `${k * 14}px` } as CSSProperties}>
          <small>{n}</small>
          <b>{t}</b>
        </div>
      ))}
      <span className="lb-aide">fais défiler dans la carte</span>
    </div>
  );
}

export function Parallaxe() {
  const ref = useRef<HTMLDivElement>(null);
  const [sx, setSx] = useState(0);
  const imgs = ["/media/franck-enfant-900.webp", "/explorer/polymathie.webp", "/explorer/autoromantisme.webp", "/media/franck.jpg"];
  return (
    <div ref={ref} className="lb-parallaxe" onScroll={(e) => setSx(e.currentTarget.scrollLeft)}>
      {imgs.map((s, k) => (
        <div key={s}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s} alt="" style={{ transform: `translateX(${(sx - k * 230) * 0.25}px) scale(1.3)` }} />
        </div>
      ))}
    </div>
  );
}

export function Galerie() {
  const imgs = ["/media/franck-enfant-900.webp", "/explorer/polymathie.webp", "/media/franck.jpg", "/explorer/autoromantisme.webp", "/blason-christen.jpg", "/media/franck-poster.jpg"];
  const [o, setO] = useState<number | null>(null);
  return (
    <>
      <div className="lb-galerie">
        {imgs.map((s, k) => (
          <button key={s} type="button" onClick={() => setO(k)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s} alt="" />
          </button>
        ))}
      </div>
      {o !== null ? (
        <div className="lb-visionneuse" onClick={() => setO(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imgs[o]} alt="" />
          <button type="button" className="g" onClick={(e) => (e.stopPropagation(), setO((o - 1 + imgs.length) % imgs.length))} aria-label="Précédent">
            <Icone nom="chevron_left" />
          </button>
          <button type="button" className="d" onClick={(e) => (e.stopPropagation(), setO((o + 1) % imgs.length))} aria-label="Suivant">
            <Icone nom="chevron_right" />
          </button>
          <small>
            {o + 1} / {imgs.length} · touche pour fermer
          </small>
        </div>
      ) : null}
    </>
  );
}

export function CarteFlottante() {
  return (
    <div className="lb-flotte">
      <div>
        <small>{"// EN APESANTEUR"}</small>
        <b>Teodor flotte</b>
      </div>
      <i />
    </div>
  );
}

export function CarteVerre() {
  return (
    <div className="lb-verre-boite">
      <i className="o1" />
      <i className="o2" />
      <i className="o3" />
      <div className="lb-verre">
        <small>{"// VERRE DÉPOLI"}</small>
        <b>Odyssée 0.3</b>
        <span>Franck J.H. Christen H.M.B.K.</span>
      </div>
    </div>
  );
}

export function Billet() {
  return (
    <div className="lb-billet">
      <div className="g">
        <small>ENDURREISEN</small>
        <b>Ouverture des projets</b>
        <span>01.12.2026 · 00:00</span>
      </div>
      <div className="d">
        <small>PLACE</small>
        <b>∞</b>
      </div>
    </div>
  );
}

export function Profil() {
  return (
    <div className="lb-profil">
      <div className="banniere" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/franck.jpg" alt="" />
      <b>
        Franck J.H. Christen <Icone nom="verified" />
      </b>
      <small>Polymath · Autoromantiker · H.M.B.K.</small>
      <div className="chiffres">
        <span>
          <b>224</b>effets
        </span>
        <span>
          <b>1</b>Teodor
        </span>
        <span>
          <b>∞</b>idées
        </span>
      </div>
    </div>
  );
}

export function ListeBalayer() {
  const [l, setL] = useState(["Chercher partout", "Relier ce qui semble séparé", "Créer chaque jour", "Rêver différemment"]);
  const [dx, setDx] = useState<Record<string, number>>({});
  const dep = useRef<{ x: string; d: number } | null>(null);
  const [tenu, setTenu] = useState<string | null>(null);
  return (
    <div className="lb-balayer">
      {l.map((x) => (
        <div key={x} className="ligne">
          <span className="fond">Supprimer</span>
          <div
            className="contenu"
            style={{ transform: `translateX(${dx[x] ?? 0}px)`, transition: tenu === x ? "none" : undefined }}
            onPointerDown={(e) => {
              dep.current = { x, d: e.clientX };
              setTenu(x);
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => dep.current?.x === x && setDx((v) => ({ ...v, [x]: Math.min(0, e.clientX - dep.current!.d) }))}
            onPointerUp={() => {
              const v = dx[x] ?? 0;
              dep.current = null;
              setTenu(null);
              if (v < -110) {
                setDx((a) => ({ ...a, [x]: -500 }));
                window.setTimeout(() => setL((a) => a.filter((y) => y !== x)), 250);
              } else setDx((a) => ({ ...a, [x]: 0 }));
            }}
          >
            {x}
          </div>
        </div>
      ))}
      {l.length < 4 ? (
        <button type="button" className="lb-lien" onClick={() => (setL(["Chercher partout", "Relier ce qui semble séparé", "Créer chaque jour", "Rêver différemment"]), setDx({}))}>
          tout remettre
        </button>
      ) : (
        <span className="lb-aide">glisse une ligne vers la gauche</span>
      )}
    </div>
  );
}

/* ======================= États ======================= */

export function BarreRayee() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setP((x) => (x >= 100 ? 0 : x + 7)), 400);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="lb-rayee">
      <div>
        <i style={{ width: `${p}%` }} />
      </div>
      <small>{p}% · installation d’Odyssée</small>
    </div>
  );
}

export function Etapes() {
  const l = ["Code", "Accès", "Visite", "Retour"];
  const [e, setE] = useState(1);
  return (
    <div className="lb-etapes">
      <div className="ligne" style={{ "--p": e / (l.length - 1) } as CSSProperties}>
        {l.map((x, k) => (
          <button key={x} type="button" className={k < e ? "fait" : k === e ? "on" : ""} onClick={() => setE(k)}>
            <i>{k < e ? "✓" : k + 1}</i>
            <small>{x}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

export function Discussion() {
  const msgs = useMemo(
    () => [
      ["t", "Coucou Franck !"],
      ["f", "Salut Teodor 💙"],
      ["t", "Tu as vu la nouvelle Odyssée ?"],
      ["f", "Oui, j’adore 🌹"],
    ],
    [],
  );
  const [ref, vu] = useVu<HTMLDivElement>(0.4);
  const [n, setN] = useState(0);
  const [ecrit, setEcrit] = useState(false);
  useEffect(() => {
    if (!vu) return;
    let k = 0;
    let id = 0;
    const suivant = () => {
      if (k >= msgs.length) {
        id = window.setTimeout(() => {
          k = 0;
          setN(0);
          suivant();
        }, 3000);
        return;
      }
      setEcrit(true);
      id = window.setTimeout(() => {
        setEcrit(false);
        k++;
        setN(k);
        id = window.setTimeout(suivant, 600);
      }, 1100);
    };
    suivant();
    return () => window.clearTimeout(id);
  }, [vu, msgs]);
  const prochain = msgs[n];
  return (
    <div ref={ref} className="lb-chat">
      {msgs.slice(0, n).map(([q, m], k) => (
        <p key={k} className={q}>
          {m}
        </p>
      ))}
      {ecrit && prochain ? (
        <p className={`${prochain[0]} ecrit`}>
          <i />
          <i />
          <i />
        </p>
      ) : null}
    </div>
  );
}

export function Cloche() {
  const [n, setN] = useState(3);
  const [cle, setCle] = useState(0);
  return (
    <button type="button" className="lb-cloche" onClick={() => (setN((x) => (x >= 9 ? 1 : x + 1)), setCle((x) => x + 1))} aria-label="Notifications">
      <svg viewBox="0 0 24 24" key={cle}>
        <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.89 2 2 2zm6-6v-5c0-3.07-1.64-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.63 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z" />
      </svg>
      <b key={`b${cle}`}>{n}</b>
    </button>
  );
}

export function Infobulles() {
  const l: [string, string][] = [
    ["TTHPI", "Très très haut potentiel intellectuel"],
    ["H.M.B.K.", "Le titre de Franck"],
    ["ADHS", "TDAH, en allemand"],
  ];
  return (
    <div className="lb-infobulles">
      {l.map(([m, d]) => (
        <span key={m} tabIndex={0}>
          {m}
          <em>{d}</em>
        </span>
      ))}
    </div>
  );
}

export function Modale() {
  const [o, setO] = useState(false);
  return (
    <>
      <button type="button" className="lb-bouton" onClick={() => setO(true)}>
        Ouvrir la fenêtre
      </button>
      {o ? (
        <div className="lb-modale-fond" onClick={() => setO(false)}>
          <div className="lb-modale" onClick={(e) => e.stopPropagation()}>
            <div className="lb-modale-teo">
              <Teodor humeur="joie" ouverture={false} />
            </div>
            <b>Bienvenue dans Odyssée 0.3</b>
            <p>Une fenêtre qui s’ouvre en douceur, avec Teodor dedans.</p>
            <button type="button" className="lb-bouton" onClick={() => setO(false)}>
              Merci Teodor
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

export function Tiroir() {
  const [o, setO] = useState(false);
  const [dy, setDy] = useState(0);
  const dep = useRef<number | null>(null);
  const [tenu, setTenu] = useState(false);
  return (
    <>
      <button type="button" className="lb-bouton" onClick={() => setO(true)}>
        Ouvrir le tiroir
      </button>
      {o ? (
        <div className="lb-tiroir-fond" onClick={() => setO(false)}>
          <div
            className="lb-tiroir"
            style={{ transform: `translateY(${dy}px)`, transition: tenu ? "none" : undefined }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => {
              dep.current = e.clientY;
              setTenu(true);
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => dep.current !== null && setDy(Math.max(0, e.clientY - dep.current))}
            onPointerUp={() => {
              dep.current = null;
              setTenu(false);
              if (dy > 100) {
                setO(false);
              }
              setDy(0);
            }}
          >
            <i className="poignee" />
            <b>Le tiroir</b>
            <p>Tire-le vers le bas pour le fermer, comme sur iPhone.</p>
            {["Partager", "Ajouter aux favoris", "Signaler une étoile"].map((x) => (
              <button key={x} type="button" className="lb-tiroir-ligne">
                {x}
                <Icone nom="chevron_right" />
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}

export function Annuler() {
  const [l, setL] = useState(true);
  const [snack, setSnack] = useState(false);
  const id = useRef(0);
  return (
    <div className="lb-annuler">
      {l ? (
        <div className="lb-annuler-carte">
          <span>« Chercher partout »</span>
          <button
            type="button"
            onClick={() => {
              setL(false);
              setSnack(true);
              window.clearTimeout(id.current);
              id.current = window.setTimeout(() => setSnack(false), 4000);
            }}
          >
            Supprimer
          </button>
        </div>
      ) : (
        <span className="lb-aide">citation supprimée</span>
      )}
      {snack ? (
        <div className="lb-snack">
          <span>Citation supprimée</span>
          <button type="button" onClick={() => (setL(true), setSnack(false))}>
            Annuler
          </button>
          <i />
        </div>
      ) : null}
    </div>
  );
}

/* ======================= Fonds ======================= */

export function DegradeMaille() {
  return (
    <div className="lb-maille">
      <i />
      <i />
      <i />
      <i />
      <b>Mesh</b>
    </div>
  );
}

export function Grain() {
  return (
    <div className="lb-grain">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/franck-enfant-900.webp" alt="" />
      <svg aria-hidden="true">
        <filter id="lb-bruit">
          <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#lb-bruit)" />
      </svg>
    </div>
  );
}

export function PointsOndulants() {
  return (
    <Toile
      className="lb-h200"
      init={() => null}
      dessine={(g, w, h, t, _e, m) => {
        g.clearRect(0, 0, w, h);
        for (let x = 10; x < w; x += 16)
          for (let y = 10; y < h; y += 16) {
            let s = Math.sin(x * 0.03 + t * 2) * Math.cos(y * 0.04 + t * 1.3);
            if (m) s += Math.max(0, 1 - Math.hypot(x - m[0], y - m[1]) / 80) * 2;
            const r = 0.6 + Math.max(0, s) * 2;
            g.fillStyle = `rgba(143,208,255,${0.15 + Math.max(0, s) * 0.5})`;
            g.beginPath();
            g.arc(x, y, r, 0, Math.PI * 2);
            g.fill();
          }
      }}
    />
  );
}

export function PluieDeCode() {
  return (
    <Toile
      className="lb-h200"
      init={(w) => Array.from({ length: Math.ceil(w / 14) }, () => Math.random() * -40)}
      dessine={(g, w, h, _t, cols) => {
        g.fillStyle = "rgba(0,0,0,.12)";
        g.fillRect(0, 0, w, h);
        g.font = "13px monospace";
        cols.forEach((y, k) => {
          const c = "FRANCKODYSSÉE0123456789#/%"[Math.floor(Math.random() * 26)]!;
          g.fillStyle = Math.random() > 0.96 ? "#fff" : "#1ba1e2";
          g.fillText(c, k * 14, y * 14);
          cols[k] = y * 14 > h && Math.random() > 0.97 ? 0 : y + 0.5;
        });
      }}
    />
  );
}

export function Neige() {
  return (
    <Toile
      className="lb-h200 lb-neige"
      init={(w, h) => Array.from({ length: 120 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2 + 0.5, v: Math.random() * 0.6 + 0.3, o: Math.random() * 6 }))}
      dessine={(g, w, h, t, fl, m) => {
        g.clearRect(0, 0, w, h);
        for (const f of fl) {
          f.y += f.v;
          f.x += Math.sin(t + f.o) * 0.4 + (m ? (f.x - m[0]) / Math.max(30, Math.hypot(f.x - m[0], f.y - m[1]) ** 1.2) : 0);
          if (f.y > h) {
            f.y = -4;
            f.x = Math.random() * w;
          }
          g.fillStyle = `rgba(255,255,255,${0.4 + f.r / 5})`;
          g.beginPath();
          g.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          g.fill();
        }
      }}
      enfants={<b className="lb-sur-toile">Décembre</b>}
    />
  );
}

type Fusee = { x: number; y: number; vy: number; ty: number; c: string; eclats: { x: number; y: number; vx: number; vy: number; a: number }[] | null };
export function FeuxArtifice() {
  return (
    <Toile<{ l: Fusee[]; n: number }>
      className="lb-h200"
      init={() => ({ l: [], n: 0 })}
      dessine={(g, w, h, _t, e, m, appui) => {
        g.fillStyle = "rgba(0,0,0,.18)";
        g.fillRect(0, 0, w, h);
        e.n++;
        const tir = (x: number, ty: number) => e.l.push({ x, y: h, vy: -4.5 - Math.random() * 2, ty, c: ["#8fd0ff", "#ff7ad9", "#ffd36b", "#3dd6b0", "#fff"][Math.floor(Math.random() * 5)]!, eclats: null });
        if (e.n % 55 === 0) tir(w * (0.2 + Math.random() * 0.6), h * (0.2 + Math.random() * 0.3));
        if (appui && m && e.n % 8 === 0) tir(m[0], m[1]);
        for (const f of e.l) {
          if (!f.eclats) {
            f.y += f.vy;
            g.fillStyle = f.c;
            g.fillRect(f.x - 1, f.y, 2, 6);
            if (f.y <= f.ty) f.eclats = Array.from({ length: 40 }, (_, k) => ({ x: f.x, y: f.y, vx: Math.cos((k / 40) * Math.PI * 2) * (1 + Math.random() * 2), vy: Math.sin((k / 40) * Math.PI * 2) * (1 + Math.random() * 2), a: 1 }));
          } else
            for (const p of f.eclats) {
              p.vy += 0.04;
              p.x += p.vx;
              p.y += p.vy;
              p.a -= 0.014;
              g.globalAlpha = Math.max(0, p.a);
              g.fillStyle = f.c;
              g.fillRect(p.x, p.y, 2, 2);
              g.globalAlpha = 1;
            }
        }
        e.l = e.l.filter((f) => !f.eclats || f.eclats[0]!.a > 0);
      }}
      enfants={<span className="lb-aide lb-sur-bas">touche pour lancer</span>}
    />
  );
}

export function Lucioles() {
  const l = useMemo(() => Array.from({ length: 26 }, (_, k) => ({ x: (k * 37) % 100, y: (k * 61) % 100, d: (k * 0.7) % 6, t: 5 + ((k * 13) % 7) })), []);
  return (
    <div className="lb-lucioles">
      {l.map((f, k) => (
        <i key={k} style={{ left: `${f.x}%`, top: `${f.y}%`, animationDelay: `${-f.d}s, ${-f.d * 0.7}s`, animationDuration: `${f.t}s, ${2 + (k % 3)}s` }} />
      ))}
    </div>
  );
}

export function Rayons() {
  return (
    <div className="lb-rayons">
      <i />
      <b>Lumière</b>
    </div>
  );
}

export function Bulles() {
  const l = useMemo(() => Array.from({ length: 18 }, (_, k) => ({ x: (k * 53) % 100, s: 8 + ((k * 7) % 26), d: (k * 0.9) % 8, t: 6 + ((k * 5) % 6) })), []);
  return (
    <div className="lb-bulles">
      {l.map((b, k) => (
        <i key={k} style={{ left: `${b.x}%`, width: b.s, height: b.s, animationDelay: `${-b.d}s`, animationDuration: `${b.t}s` }} />
      ))}
    </div>
  );
}

export function Globe() {
  return (
    <Toile
      className="lb-h240"
      init={() => {
        const pts: [number, number, number][] = [];
        const n = 520;
        for (let i = 0; i < n; i++) {
          const y = 1 - (i / (n - 1)) * 2;
          const r = Math.sqrt(1 - y * y);
          const th = i * 2.39996;
          pts.push([Math.cos(th) * r, y, Math.sin(th) * r]);
        }
        return { pts, rot: 0, v: 0.004 };
      }}
      dessine={(g, w, h, _t, e, m, appui) => {
        g.clearRect(0, 0, w, h);
        e.v += ((appui ? 0.03 : 0.004) - e.v) * 0.05;
        e.rot += e.v;
        const R = Math.min(w, h) * 0.4;
        const inc = m ? (m[1] / h - 0.5) * 0.8 : 0.3;
        for (const [x, y, z] of e.pts) {
          const c = Math.cos(e.rot);
          const s = Math.sin(e.rot);
          const x1 = x * c - z * s;
          const z1 = x * s + z * c;
          const y2 = y * Math.cos(inc) - z1 * Math.sin(inc);
          const z2 = y * Math.sin(inc) + z1 * Math.cos(inc);
          const a = (z2 + 1) / 2;
          g.fillStyle = `rgba(143,208,255,${0.08 + a * 0.8})`;
          g.beginPath();
          g.arc(w / 2 + x1 * R, h / 2 + y2 * R, 0.6 + a * 1.3, 0, Math.PI * 2);
          g.fill();
        }
      }}
      enfants={<span className="lb-aide lb-sur-bas">appuie pour le faire tourner</span>}
    />
  );
}

/* ======================= Gestes ======================= */

export function Trainee() {
  return (
    <Toile<{ p: { x: number; y: number; a: number }[] }>
      className="lb-h200"
      init={() => ({ p: [] })}
      dessine={(g, w, h, t, e, m) => {
        g.clearRect(0, 0, w, h);
        if (m) e.p.push({ x: m[0], y: m[1], a: 1 });
        for (const p of e.p) p.a -= 0.025;
        e.p = e.p.filter((p) => p.a > 0).slice(-80);
        for (let k = 1; k < e.p.length; k++) {
          const a = e.p[k - 1]!;
          const b = e.p[k]!;
          g.strokeStyle = `hsla(${200 + Math.sin(t + k * 0.05) * 40}, 100%, 70%, ${b.a})`;
          g.lineWidth = b.a * 8;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(a.x, a.y);
          g.lineTo(b.x, b.y);
          g.stroke();
        }
      }}
      enfants={<span className="lb-aide lb-sur-bas">dessine avec le doigt</span>}
    />
  );
}

export function CurseurPerso() {
  const [p, setP] = useState<[number, number] | null>(null);
  const [appui, setAppui] = useState(false);
  return (
    <div
      className="lb-curseur-zone"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setP([e.clientX - r.left, e.clientY - r.top]);
      }}
      onPointerDown={() => setAppui(true)}
      onPointerUp={() => setAppui(false)}
      onPointerLeave={() => setP(null)}
    >
      {p ? (
        <>
          <i className="point" style={{ left: p[0], top: p[1] }} />
          <i className={`anneau${appui ? " appui" : ""}`} style={{ left: p[0], top: p[1] }} />
        </>
      ) : null}
      <b>Un curseur sur mesure</b>
    </div>
  );
}

export function DoubleTape() {
  const [coeurs, setCoeurs] = useState<{ id: number; x: number; y: number }[]>([]);
  const dernier = useRef(0);
  const n = useRef(0);
  return (
    <div
      className="lb-dtap"
      onPointerDown={(e) => {
        const now = Date.now();
        if (now - dernier.current < 320) {
          const r = e.currentTarget.getBoundingClientRect();
          const id = ++n.current;
          setCoeurs((l) => [...l, { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
          window.setTimeout(() => setCoeurs((l) => l.filter((c) => c.id !== id)), 900);
        }
        dernier.current = now;
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/franck-enfant-900.webp" alt="" />
      {coeurs.map((c) => (
        <span key={c.id} style={{ left: c.x, top: c.y }}>
          ❤
        </span>
      ))}
      <small>touche deux fois</small>
    </div>
  );
}

export function BalleElastique() {
  const [p, setP] = useState<[number, number]>([0, 0]);
  const [tenu, setTenu] = useState(false);
  const dep = useRef<[number, number]>([0, 0]);
  return (
    <div className="lb-elastique">
      <svg className="fil" aria-hidden="true">
        <line x1="50%" y1="50%" x2={`calc(50% + ${p[0]}px)`} y2={`calc(50% + ${p[1]}px)`} />
      </svg>
      <span
        className={`balle${tenu ? " tenu" : ""}`}
        style={{ transform: `translate(${p[0]}px, ${p[1]}px)` }}
        onPointerDown={(e) => {
          setTenu(true);
          dep.current = [e.clientX - p[0], e.clientY - p[1]];
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => tenu && setP([e.clientX - dep.current[0], e.clientY - dep.current[1]])}
        onPointerUp={() => (setTenu(false), setP([0, 0]))}
      />
      <span className="lb-aide lb-sur-bas">tire la bulle et lâche</span>
    </div>
  );
}

export function Dessin() {
  const cv = useRef<HTMLCanvasElement>(null);
  const der = useRef<[number, number] | null>(null);
  const [teinte, setTeinte] = useState(200);
  const prep = () => {
    const c = cv.current;
    if (!c) return null;
    if (c.width !== c.clientWidth * 2) {
      c.width = c.clientWidth * 2;
      c.height = c.clientHeight * 2;
    }
    const g = c.getContext("2d");
    g?.setTransform(2, 0, 0, 2, 0, 0);
    return g;
  };
  return (
    <div className="lb-dessin">
      <canvas
        ref={cv}
        onPointerDown={(e) => {
          prep();
          const r = e.currentTarget.getBoundingClientRect();
          der.current = [e.clientX - r.left, e.clientY - r.top];
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!der.current) return;
          const g = cv.current?.getContext("2d");
          if (!g) return;
          const r = e.currentTarget.getBoundingClientRect();
          const p: [number, number] = [e.clientX - r.left, e.clientY - r.top];
          g.strokeStyle = `hsl(${teinte}, 100%, 70%)`;
          g.shadowColor = `hsl(${teinte}, 100%, 55%)`;
          g.shadowBlur = 12;
          g.lineWidth = 4;
          g.lineCap = "round";
          g.beginPath();
          g.moveTo(der.current[0], der.current[1]);
          g.lineTo(p[0], p[1]);
          g.stroke();
          der.current = p;
        }}
        onPointerUp={() => (der.current = null)}
      />
      <div className="outils">
        {[200, 280, 330, 45, 160].map((h) => (
          <button key={h} type="button" className={h === teinte ? "on" : ""} style={{ background: `hsl(${h},100%,65%)` }} onClick={() => setTeinte(h)} aria-label="Couleur" />
        ))}
        <button
          type="button"
          className="effacer"
          onClick={() => {
            const c = cv.current;
            c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
          }}
        >
          effacer
        </button>
      </div>
    </div>
  );
}
