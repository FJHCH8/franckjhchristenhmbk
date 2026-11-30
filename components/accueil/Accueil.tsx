"use client";

/**
 * La page d'accueil dessinée par Franck.
 * Fond : le ciel qui tourne. Titre : « Franck J.H. Christen » en lettres en points.
 * Les neuf étoiles de sa constellation ; quatre deviennent des Teodor de couleur
 * (Qui suis-je, Projets, Comprendre, Évènements). Touche une étoile : une carte en verre s'ouvre.
 * En bas à gauche, la bulle « emplacement » dit où l'on est.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as PE, type ReactNode } from "react";
import { Icone } from "@/components/Icone";
import { LocaleProvider } from "@/components/Locale";
import { Logo, RONDS } from "@/components/Logo";
import { Etincelles } from "@/components/labo/Labo";
import { LogoOdyssee } from "@/components/LogoOdyssee";
import { Parametres } from "@/components/Parametres";
import { Teodor } from "@/components/teodor/Teodor";
import "@/components/teodor/teodor.css";
import "@/components/labo/labo.css";
import "./accueil.css";

export const BASE = "/test";

export type IdSection = "qui-suis-je" | "projets" | "comprendre" | "evenements";
export type Section = {
  id: IdSection;
  nom: string;
  couleur: string;
  teinte: number[];
  matiere: "auto" | "plasma" | "lucioles" | "paillettes";
  accroche: string;
  couverture: string;
  etoile: number;
};
export const SECTIONS: Section[] = [
  {
    id: "qui-suis-je",
    nom: "Qui suis-je",
    couleur: "#ff9f1a",
    teinte: [255, 140, 20],
    matiere: "auto",
    accroche: "« Je suis né différent. »",
    couverture: "Franck J.H. Christen H.M.B.K., né en 2007 en France. Polymath, autoromantiker, TTHPI et ADHS. Depuis toujours, il regarde ce que personne ne voulait ou ne pouvait regarder — et il fait tout différemment.",
    etoile: 0,
  },
  {
    id: "projets",
    nom: "Projets",
    couleur: "#4d7dff",
    teinte: [53, 80, 255],
    matiere: "auto",
    accroche: "« Ce qui se construit. »",
    couverture: "Endurreisen ouvre le 1er décembre 2026. Puis L’Aube : six mois, du 3 décembre 2026 au 3 juin 2027. Les missions, les citations, et tout ce qui arrive.",
    etoile: 1,
  },
  {
    id: "comprendre",
    nom: "Comprendre",
    couleur: "#45e04a",
    teinte: [40, 200, 70],
    matiere: "lucioles",
    accroche: "« Chercher partout, relier ce qui semble séparé. »",
    couverture: "La polymathie, l’autoromantisme, TTHPI, ADHS : les mots de Franck, et ce qu’ils veulent dire pour lui.",
    etoile: 2,
  },
  {
    id: "evenements",
    nom: "Évènements",
    couleur: "#c23bff",
    teinte: [160, 64, 255],
    matiere: "plasma",
    accroche: "« Ce qui s’est passé, et ce qui arrive. »",
    couverture: "AakanOS, Endurreisen, L’Aube : les dates qui comptent, étoile après étoile.",
    etoile: 3,
  },
];

/** Les neuf étoiles du logo de Franck, exactement à leur place (sans les traits). */
const ETOILES: [number, number][] = RONDS.map(([x, y]) => [(x - 27.2) / 140.9, (y - 17.6) / 158.9]);

const calme = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- le ciel qui tourne (fond) ---------------- */
function CielTourne() {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const g = c.getContext("2d");
    if (!g) return;
    let w = 0;
    let h = 0;
    let etoiles: { r: number; a: number; b: number }[] = [];
    const taille = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      c.width = w * dpr;
      c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.fillStyle = "#000";
      g.fillRect(0, 0, w, h);
      const R = Math.hypot(w, h);
      etoiles = Array.from({ length: Math.round((w * h) / 2600) }, () => ({ r: Math.sqrt(Math.random()) * R, a: Math.random() * Math.PI * 2, b: Math.random() }));
    };
    taille();
    let raf = 0;
    const pas = () => {
      raf = requestAnimationFrame(pas);
      g.fillStyle = "rgba(0,0,0,.05)";
      g.fillRect(0, 0, w, h);
      const cx = w * 0.5;
      const cy = h * 0.18;
      for (const e of etoiles) {
        e.a += 0.0007;
        const x = cx + Math.cos(e.a) * e.r;
        const y = cy + Math.sin(e.a) * e.r;
        if (x < -2 || y < -2 || x > w + 2 || y > h + 2) continue;
        g.fillStyle = `rgba(${190 + e.b * 65},${210 + e.b * 45},255,${0.25 + e.b * 0.5})`;
        g.fillRect(x, y, e.b > 0.85 ? 1.6 : 1.1, e.b > 0.85 ? 1.6 : 1.1);
      }
    };
    if (calme()) pas();
    else raf = requestAnimationFrame(pas);
    window.addEventListener("resize", taille);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", taille);
    };
  }, []);
  return <canvas ref={cv} className="acc-ciel" aria-hidden="true" />;
}

/* ---------------- le titre en lettres en points ---------------- */
function TitrePoints({ texte }: { texte: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const souris = useRef<[number, number] | null>(null);
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const g = c.getContext("2d");
    if (!g) return;
    let raf = 0;
    let pts: { x: number; y: number; px: number; py: number; ox: number; oy: number; d: number }[] = [];
    let w = 0;
    let h = 0;
    let pas = 4;
    const prepare = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = c.clientWidth;
      if (w < 10) return;
      const police = getComputedStyle(document.body).getPropertyValue("--p2").trim() || "Helvetica Neue";
      const m = document.createElement("canvas").getContext("2d")!;
      m.font = `700 100px ${police}, "Helvetica Neue", Arial, sans-serif`;
      const t = Math.min(120, (100 * w * 0.94) / m.measureText(texte).width);
      h = Math.ceil(t * 1.35);
      c.style.height = `${h}px`;
      c.width = w * dpr;
      c.height = h * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      pas = Math.max(2.1, Math.min(4, t / 17));
      const o = document.createElement("canvas");
      o.width = w;
      o.height = h;
      const og = o.getContext("2d")!;
      og.fillStyle = "#fff";
      og.textAlign = "center";
      og.textBaseline = "middle";
      og.font = `700 ${t}px ${police}, "Helvetica Neue", Arial, sans-serif`;
      og.fillText(texte, w / 2, h / 2);
      const d = og.getImageData(0, 0, w, h).data;
      pts = [];
      for (let y = 0; y < h; y += pas)
        for (let x = 0; x < w; x += pas) {
          if (d[(Math.round(y) * w + Math.round(x)) * 4 + 3]! > 120) {
            const a = Math.random() * Math.PI * 2;
            const r = 80 + Math.random() * 200;
            pts.push({ x, y, px: x + Math.cos(a) * r, py: y + Math.sin(a) * r, ox: 0, oy: 0, d: Math.random() * 0.5 });
          }
        }
    };
    prepare();
    const t0 = performance.now();
    const dessine = (n: number) => {
      raf = requestAnimationFrame(dessine);
      const t = (n - t0) / 1000;
      g.clearRect(0, 0, w, h);
      const m = souris.current;
      for (const p of pts) {
        const k = calme() ? 1 : Math.min(1, Math.max(0, (t - p.d) / 1.4));
        const e = 1 - Math.pow(1 - k, 3);
        let tx = 0;
        let ty = 0;
        if (m) {
          const dx = p.x - m[0];
          const dy = p.y - m[1];
          const dd = Math.hypot(dx, dy);
          if (dd < 46) {
            tx = (dx / (dd || 1)) * (46 - dd) * 0.7;
            ty = (dy / (dd || 1)) * (46 - dd) * 0.7;
          }
        }
        p.ox += (tx - p.ox) * 0.15;
        p.oy += (ty - p.oy) * 0.15;
        const x = p.px + (p.x - p.px) * e + p.ox;
        const y = p.py + (p.y - p.py) * e + p.oy;
        const loin = Math.hypot(p.ox, p.oy) > 3;
        const brille = Math.sin(t * 2.2 + p.d * 40) > 0.97;
        const bleu = 0.5 + 0.5 * Math.sin(p.x / w * 4 - t * 0.8);
        g.fillStyle = loin ? "#8fd0ff" : brille ? "#ffffff" : `rgba(${Math.round(255 - bleu * 70)},${Math.round(255 - bleu * 30)},255,${0.4 + e * 0.6})`;
        const s = pas * (brille ? 0.95 : 0.74);
        g.beginPath();
        g.arc(x, y, s / 2, 0, Math.PI * 2);
        g.fill();
      }
    };
    raf = requestAnimationFrame(dessine);
    const ro = new ResizeObserver(() => {
      if (Math.abs(c.clientWidth - w) > 2) prepare();
    });
    ro.observe(c);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [texte]);
  const bouge = (e: PE<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    souris.current = [e.clientX - r.left, e.clientY - r.top];
  };
  return (
    <h1 className="acc-titre" aria-label={texte}>
      <canvas ref={cv} onPointerMove={bouge} onPointerDown={bouge} onPointerLeave={() => (souris.current = null)} />
    </h1>
  );
}

/* ---------------- la barre du haut (logos, recherche, réglages) ---------------- */
/** 60 · la loupe se déroule en barre de recherche, les résultats tombent en dessous. */
function Recherche({ ouvert, setOuvert }: { ouvert: boolean; setOuvert: (o: boolean) => void }) {
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const liste = [{ id: "", nom: "Accueil", couleur: "#ffffff" }, ...SECTIONS.map((s) => ({ id: s.id, nom: s.nom, couleur: s.couleur }))];
  const r = liste.filter((x) => x.nom.toLowerCase().includes(q.trim().toLowerCase()));
  useEffect(() => {
    if (!ouvert) return;
    const id = window.setTimeout(() => ref.current?.focus(), 120);
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(false);
    window.addEventListener("keydown", k);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("keydown", k);
    };
  }, [ouvert, setOuvert]);
  const aller = (id: string) => {
    setOuvert(false);
    setQ("");
    router.push(id ? `${BASE}/${id}` : BASE);
  };
  const surligne = (t: string) => {
    const i = q.trim() ? t.toLowerCase().indexOf(q.trim().toLowerCase()) : -1;
    if (i < 0) return t;
    const n = q.trim().length;
    return (
      <>
        {t.slice(0, i)}
        <mark>{t.slice(i, i + n)}</mark>
        {t.slice(i + n)}
      </>
    );
  };
  return (
    <div className={`acc-cherche${ouvert ? " on" : ""}`}>
      <div className="lg acc-cherche-barre">
        <Icone nom="search" />
        <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher…" tabIndex={ouvert ? 0 : -1} onKeyDown={(e) => e.key === "Enter" && r[0] && aller(r[0].id)} />
        <button type="button" className="acc-cherche-bouton" onClick={() => (setOuvert(!ouvert), setQ(""))} aria-label={ouvert ? "Fermer la recherche" : "Rechercher"}>
          <Icone nom={ouvert ? "close" : "search"} />
        </button>
      </div>
      {ouvert ? (
        <div className="lg acc-cherche-res">
          {r.map((x, k) => (
            <button key={x.nom} type="button" onClick={() => aller(x.id)} style={{ "--c": x.couleur, "--k": k } as CSSProperties}>
              <i />
              <span>{surligne(x.nom)}</span>
              <Icone nom="chevron_right" />
            </button>
          ))}
          {r.length === 0 ? <p>Rien trouvé.</p> : null}
        </div>
      ) : null}
    </div>
  );
}

function Tete() {
  const [cherche, setCherche] = useState(false);
  return (
    <header className={`acc-tete${cherche ? " cherche" : ""}`}>
      <Link href={BASE} className="lg acc-logos" aria-label="Accueil">
        <Logo />
        <i />
        <LogoOdyssee />
      </Link>
      <div className="acc-outils">
        <Recherche ouvert={cherche} setOuvert={setCherche} />
        <div className="lg acc-carre acc-param">
          <Parametres />
        </div>
      </div>
      {cherche ? <div className="acc-cherche-voile" onClick={() => setCherche(false)} /> : null}
    </header>
  );
}

/** Le cadre commun : ciel, barre du haut, titre. */
export function Cadre({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
  }, []);
  return (
    <LocaleProvider>
      <Etincelles>
        <div className="acc lb">
          <CielTourne />
          <div className="lb-aurore acc-aurore" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <div className="lb-meteores acc-meteores" aria-hidden="true">
            {[12, 38, 64, 88].map((g, k) => (
              <i key={g} style={{ left: `${g}%`, animationDelay: `${k * 2.3 + 1}s`, animationDuration: `${6 + k * 1.5}s` }} />
            ))}
          </div>
          <Tete />
          <main className="acc-page">
            <TitrePoints texte="Franck J.H. Christen" />
            {children}
          </main>
        </div>
      </Etincelles>
    </LocaleProvider>
  );
}

/* ---------------- la constellation, en planétarium ---------------- */
/** Teodor arrive dans la vignette une fois la fenêtre ouverte (il mesure sa taille au départ). */
function AvatarTeodor({ s }: { s: Section }) {
  const [la, setLa] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setLa(true), 420);
    return () => window.clearTimeout(id);
  }, []);
  return la ? (
    <span className="acc-avatar-teo">
      <Teodor humeur="joie" teinte={s.teinte} matiere={s.matiere} ouverture={false} />
    </span>
  ) : null;
}

function Constellation() {
  const [ouvert, setOuvert] = useState<IdSection | null>(null);
  const [vu, setVu] = useState(false);
  const [doigt, setDoigt] = useState<[number, number]>([0, 0]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  const sec = SECTIONS.find((s) => s.id === ouvert) ?? null;
  const pos = sec ? ETOILES[sec.etoile]! : null;
  const aDroite = pos ? pos[0] < 0.5 : true;
  return (
    <div
      className={`acc-constel${ouvert ? " ouvert" : ""}`}
      onClick={() => setOuvert(null)}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setDoigt([(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5]);
      }}
      onPointerLeave={() => setDoigt([0, 0])}
    >
      {ETOILES.map(([x, y], k) => {
        const s = SECTIONS.find((z) => z.etoile === k);
        const prof = 0.6 + ((k * 37) % 10) / 10;
        return (
          <div
            key={k}
            className={`acc-etoile${s ? " nav" : ""}${s && ouvert === s.id ? " choisie" : ""}`}
            style={{ left: `${x * 100}%`, top: `${y * 100}%`, "--c": s?.couleur ?? "#cfe6ff", "--k": k, transform: `translate(${doigt[0] * -14 * prof}px, ${doigt[1] * -14 * prof}px)` } as CSSProperties}
          >
            {s ? (
              <button
                type="button"
                className="acc-astre"
                onClick={(e) => {
                  e.stopPropagation();
                  setVu(true);
                  setOuvert(ouvert === s.id ? null : s.id);
                }}
                aria-label={s.nom}
              >
                <i className="halo" />
                <i className="coeur" />
                <i className="onde" />
                <span className="lg nom">{s.nom}</span>
              </button>
            ) : (
              <span className="acc-astre deco" aria-hidden="true">
                <i className="halo" />
                <i className="coeur" />
              </span>
            )}
          </div>
        );
      })}

      {!vu ? (
        <p className="lg acc-indice">
          <span className="lb-brillant">Touche une étoile</span>
        </p>
      ) : null}

      {sec && pos ? (
        <div
          key={sec.id}
          className={`acc-carte ${aDroite ? "d" : "g"}`}
          style={{ ["--c" as string]: sec.couleur, top: `${pos[1] * 100}%`, left: aDroite ? `calc(${pos[0] * 100}% + 26px)` : undefined, right: aDroite ? undefined : `calc(${(1 - pos[0]) * 100}% + 26px)` } as CSSProperties}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="acc-carte-tete">
            <span className="lg acc-avatar">
              <AvatarTeodor s={sec} />
            </span>
            <span className="lg acc-carte-titre">
              <small>{`// 0${SECTIONS.indexOf(sec) + 1}`}</small>
              <b>{sec.nom}</b>
            </span>
            <button type="button" className="lg acc-fermer" onClick={() => setOuvert(null)} aria-label="Fermer">
              <Icone nom="close" />
            </button>
          </div>
          <div className="lg acc-carte-corps">
            <q>{sec.accroche}</q>
            <p>{sec.couverture}</p>
            <Link href={`${BASE}/${sec.id}`} className="acc-entrer">
              <span>Entrer</span>
              <Icone nom="chevron_right" />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function Accueil() {
  return (
    <Cadre>
      <Constellation />
    </Cadre>
  );
}

/** Les pages pas encore construites : même ciel, même titre. */
export function Bientot({ id }: { id: IdSection }) {
  const s = SECTIONS.find((x) => x.id === id)!;
  return (
    <Cadre>
      <div className="acc-bientot" style={{ "--c": s.couleur } as CSSProperties}>
        <span className="teo">
          <Teodor humeur="curieux" teinte={s.teinte} matiere={s.matiere} ouverture={false} />
        </span>
        <div className="lg acc-carte-corps">
          <b>{s.nom}</b>
          <p>Cette page arrive bientôt.</p>
          <Link href={BASE} className="acc-entrer">
            <Icone nom="chevron_left" />
            Retour aux étoiles
          </Link>
        </div>
      </div>
    </Cadre>
  );
}
