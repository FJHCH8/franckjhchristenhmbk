"use client";

/**
 * Odyssée, encore plus : le menu en constellation (fond noir complet), Teodor qui forme le titre
 * à chaque changement de page, la recherche du Labo (loupe qui s'étire, palette ⌘K, surlignage en
 * direct) et la page « Qui suis-je » avec sommaire qui suit, recherche et filtres.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icone, type NomIcone } from "@/components/Icone";
import { RONDS } from "@/components/Logo";
import { useTraduire } from "@/components/Locale";
import { Teodor, type Humeur } from "@/components/teodor/Teodor";
import "@/components/teodor/teodor.css";
import "./plus.css";

export type VuePlus = "accueil" | "bienvenue" | "qui" | "projets" | "outils" | "boutique";
export type RubriquePlus = "citations" | "projets" | "evenements";

type Matiere = "auto" | "plasma" | "lucioles" | "paillettes";
export const PAGES_PLUS: { id: VuePlus; nom: string; couleur: string; rgb: string; teinte?: number[]; matiere?: Matiere; etoile: number; accroche: string; contenu: string[] }[] = [
  { id: "accueil", nom: "Accueil", couleur: "#cfe0ff", rgb: "120, 150, 255", etoile: -1, accroche: "", contenu: [] },
  {
    id: "bienvenue",
    nom: "Bienvenue",
    couleur: "#9fc4ff",
    rgb: "53, 80, 255",
    etoile: 0,
    accroche: "« Franck J.H. Christen, en un regard. »",
    contenu: ["Le portrait", "Le blason et la constellation", "La polymathie et l’autoromantisme, à écouter"],
  },
  {
    id: "qui",
    nom: "Qui suis-je",
    couleur: "#ffa63d",
    rgb: "255, 140, 20",
    teinte: [255, 140, 20],
    matiere: "auto",
    etoile: 1,
    accroche: "« Je suis né différent. »",
    contenu: ["La vidéo et la photo", "Le rapport, en quatre parties", "Information et Instagram"],
  },
  {
    id: "projets",
    nom: "Projets",
    couleur: "#5ab8ff",
    rgb: "27, 161, 226",
    teinte: [27, 161, 226],
    matiere: "auto",
    etoile: 2,
    accroche: "« Ce qui se construit. »",
    contenu: ["Endurreisen, L’Aube et le cadran", "Les citations", "Les projets", "Les événements"],
  },
  {
    id: "outils",
    nom: "Outils",
    couleur: "#f4f5f9",
    rgb: "200, 205, 220",
    etoile: 6,
    accroche: "« Apprendre, décider, tout. »",
    contenu: ["Obaytar, le jeu", "Smevaydessi, les quiz", "Лагўар ебелатисган де?, pour choisir", "Des outils pour apprendre et décider", "Bientôt disponible"],
  },
  {
    id: "boutique",
    nom: "Boutique",
    couleur: "#ff7a6e",
    rgb: "226, 70, 59",
    etoile: 8,
    accroche: "« Pulpys Shop. »",
    contenu: ["Le disque des services", "La discussion : e-mail, téléphone, visio", "Le coaching en visio : 60 € l’heure", "La commande sur ticket, réponse sous 12 h"],
  },
];

const calme = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const regarder = (el: Element | null) => {
  const r = el?.getBoundingClientRect();
  window.dispatchEvent(new CustomEvent("teodor-espoir", { detail: r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null }));
};

function Portail({ children }: { children: ReactNode }) {
  // ces panneaux n'apparaissent qu'après un geste du visiteur : le document existe déjà
  return typeof document === "undefined" ? null : createPortal(children, document.body);
}

/* ============================== LE MENU EN CONSTELLATION ============================== */

/** Les neuf étoiles du logo, posées dans une boîte (part de la largeur et de la hauteur). */
const ETOILES: [number, number][] = RONDS.map(([x, y]) => [(x - 27.2) / 140.9, (y - 17.6) / 158.9]);

/** Le titre en lettres en points, qui s'écartent sous le doigt. */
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
      w = c.clientWidth;
      if (w < 10) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const police = getComputedStyle(document.body).getPropertyValue("--p2").trim() || "Helvetica Neue";
      const m = document.createElement("canvas").getContext("2d")!;
      m.font = `700 100px ${police}, "Helvetica Neue", Arial, sans-serif`;
      const t = Math.min(84, (100 * w * 0.92) / m.measureText(texte).width);
      h = Math.ceil(t * 1.3);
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
        for (let x = 0; x < w; x += pas)
          if (d[(Math.round(y) * w + Math.round(x)) * 4 + 3]! > 120) {
            const a = Math.random() * Math.PI * 2;
            const r = 60 + Math.random() * 180;
            pts.push({ x, y, px: x + Math.cos(a) * r, py: y + Math.sin(a) * r, ox: 0, oy: 0, d: Math.random() * 0.5 });
          }
    };
    prepare();
    const t0 = performance.now();
    const dessine = (n: number) => {
      raf = requestAnimationFrame(dessine);
      const t = (n - t0) / 1000;
      g.clearRect(0, 0, w, h);
      const m = souris.current;
      for (const q of pts) {
        const k = calme() ? 1 : Math.min(1, Math.max(0, (t - q.d) / 1.3));
        const e = 1 - Math.pow(1 - k, 3);
        let tx = 0;
        let ty = 0;
        if (m) {
          const dx = q.x - m[0];
          const dy = q.y - m[1];
          const dd = Math.hypot(dx, dy);
          if (dd < 44) {
            tx = (dx / (dd || 1)) * (44 - dd) * 0.7;
            ty = (dy / (dd || 1)) * (44 - dd) * 0.7;
          }
        }
        q.ox += (tx - q.ox) * 0.15;
        q.oy += (ty - q.oy) * 0.15;
        const brille = Math.sin(t * 2.2 + q.d * 40) > 0.97;
        g.fillStyle = Math.hypot(q.ox, q.oy) > 3 ? "#8fd0ff" : brille ? "#fff" : `rgba(225,235,255,${0.35 + e * 0.6})`;
        g.beginPath();
        g.arc(q.px + (q.x - q.px) * e + q.ox, q.py + (q.y - q.py) * e + q.oy, pas * (brille ? 0.48 : 0.37), 0, Math.PI * 2);
        g.fill();
      }
    };
    raf = requestAnimationFrame(dessine);
    const ro = new ResizeObserver(() => Math.abs(c.clientWidth - w) > 2 && prepare());
    ro.observe(c);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [texte]);
  const bouge = (e: { currentTarget: HTMLCanvasElement; clientX: number; clientY: number }) => {
    const r = e.currentTarget.getBoundingClientRect();
    souris.current = [e.clientX - r.left, e.clientY - r.top];
  };
  return (
    <h1 className="n-etoiles-titre" aria-label={texte}>
      <canvas ref={cv} onPointerMove={bouge} onPointerDown={bouge} onPointerLeave={() => (souris.current = null)} />
    </h1>
  );
}

/** Teodor arrive dans la vignette une fois la fenêtre ouverte (il mesure sa taille au départ). */
function TeodorVignette({ p }: { p: (typeof PAGES_PLUS)[number] }) {
  const [la, setLa] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setLa(true), 380);
    return () => window.clearTimeout(id);
  }, []);
  return la ? (
    <span className="n-vignette-teo">
      <Teodor humeur="joie" teinte={p.teinte} matiere={p.matiere} ouverture={false} />
    </span>
  ) : null;
}

/** L'écran d'accueil : les étoiles du logo, sans traits, en planétarium. Une étoile touchée
 *  ouvre à côté d'elle un aperçu de la page (ce qu'on y trouve), avec Teodor. */
export function EtoilesAccueil({ aller, chercher }: { aller: (v: VuePlus) => void; chercher: () => void }) {
  const t = useTraduire();
  const [ouvert, setOuvert] = useState<VuePlus | null>(null);
  const [touche, setTouche] = useState(false);
  const [doigt, setDoigt] = useState<[number, number]>([0, 0]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  useEffect(() => {
    if (!ouvert) return;
    const id = window.setTimeout(() => document.querySelector(".n-apercu")?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 650);
    return () => window.clearTimeout(id);
  }, [ouvert]);
  const p = PAGES_PLUS.find((x) => x.id === ouvert) ?? null;
  const pos = p ? ETOILES[p.etoile]! : null;
  const aDroite = pos ? pos[0] < 0.55 : true;
  return (
    <section className="n-etoiles">
      <TitrePoints texte="Franck J.H. Christen" />
      <div
        className={`n-etoiles-constel${ouvert ? " ouvert" : ""}`}
        onClick={() => setOuvert(null)}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setDoigt([(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5]);
        }}
        onPointerLeave={() => setDoigt([0, 0])}
      >
        {ETOILES.map(([x, y], k) => {
          const pg = PAGES_PLUS.find((z) => z.etoile === k);
          const prof = 0.6 + ((k * 37) % 10) / 10;
          const style = {
            left: `${x * 100}%`,
            top: `${y * 100}%`,
            "--k": k,
            "--c": pg?.couleur ?? (k === 3 ? "#7dffb0" : "#cfe6ff"),
            "--rgb": pg?.rgb ?? (k === 3 ? "61, 214, 176" : "180, 200, 255"),
            transform: `translate(${doigt[0] * -14 * prof}px, ${doigt[1] * -14 * prof}px)`,
          } as CSSProperties;
          if (pg)
            return (
              <button
                key={k}
                type="button"
                className={`n-astre nav cote-${k}${ouvert === pg.id ? " ici" : ""}`}
                style={style}
                onClick={(e) => {
                  e.stopPropagation();
                  setTouche(true);
                  setOuvert(ouvert === pg.id ? null : pg.id);
                }}
                onPointerEnter={(e) => regarder(e.currentTarget)}
                onPointerLeave={() => regarder(null)}
                aria-label={t(pg.nom)}
              >
                <i className="halo" />
                <i className="coeur" />
                <i className="onde" />
                <span className="nom">{t(pg.nom)}</span>
              </button>
            );
          if (k === 3)
            return (
              <button
                key={k}
                type="button"
                className="n-astre nav petit cote-3"
                style={style}
                onClick={(e) => {
                  e.stopPropagation();
                  chercher();
                }}
                aria-label={t("Rechercher")}
              >
                <i className="halo" />
                <i className="coeur" />
                <span className="nom">
                  <Icone nom="search" /> {t("Rechercher")}
                </span>
              </button>
            );
          return (
            <span key={k} className="n-astre deco" style={style} aria-hidden="true">
              <i className="halo" />
              <i className="coeur" />
            </span>
          );
        })}

        {!touche ? <p className="lg n-etoiles-indice">{t("Touche une étoile")}</p> : null}

        {p && pos ? (
          <div
            key={p.id}
            className={`n-apercu ${aDroite ? "d" : "g"}`}
            style={{ ["--c" as string]: p.couleur, ["--rgb" as string]: p.rgb, top: `${pos[1] * 100}%`, left: aDroite ? `calc(${pos[0] * 100}% + 22px)` : undefined, right: aDroite ? undefined : `calc(${(1 - pos[0]) * 100}% + 22px)` } as CSSProperties}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="n-apercu-tete">
              <span className="lg n-vignette">
                <TeodorVignette p={p} />
              </span>
              <span className="lg n-apercu-titre">
                <small>{`// 0${PAGES_PLUS.indexOf(p)}`}</small>
                <b>{t(p.nom)}</b>
              </span>
              <button type="button" className="lg n-apercu-fermer" onClick={() => setOuvert(null)} aria-label={t("Fermer")}>
                <Icone nom="close" />
              </button>
            </div>
            <div className="lg n-apercu-corps">
              <q>{t(p.accroche)}</q>
              <small className="n-apercu-repere">{t("Dans cette page")}</small>
              <ul>
                {p.contenu.map((c) => (
                  <li key={c}>{t(c)}</li>
                ))}
              </ul>
              <button type="button" className="n-apercu-entrer" onClick={() => aller(p.id)}>
                <span>{t("Entrer")}</span>
                <Icone nom="chevron_right" />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ============================== TEODOR FORME LE TITRE ============================== */

/** Au changement de page : noir complet, Teodor de la couleur de la page, et des points
 *  qui sortent de lui pour former le titre. Puis tout s'efface sur la nouvelle page. */
export function TransitionTeodor({ vers, fin }: { vers: VuePlus; fin: () => void }) {
  const t = useTraduire();
  const p = PAGES_PLUS.find((x) => x.id === vers)!;
  const cv = useRef<HTMLCanvasElement>(null);
  const [part, setPart] = useState(false);
  const titre = t(p.nom).toUpperCase();
  const finRef = useRef(fin);
  useEffect(() => {
    finRef.current = fin;
  }, [fin]);
  useEffect(() => {
    const ids = [window.setTimeout(() => setPart(true), 1550), window.setTimeout(() => finRef.current(), 2150)];
    return () => ids.forEach((i) => window.clearTimeout(i));
  }, []);
  useEffect(() => {
    const c = cv.current;
    if (!c) return;
    const g = c.getContext("2d");
    if (!g) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = window.innerWidth;
    const h = window.innerHeight;
    c.width = w * dpr;
    c.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const police = getComputedStyle(document.body).getPropertyValue("--p2").trim() || "Helvetica Neue";
    const o = document.createElement("canvas");
    o.width = w;
    o.height = h;
    const og = o.getContext("2d")!;
    let taille = 72;
    og.font = `700 ${taille}px ${police}, "Helvetica Neue", Arial, sans-serif`;
    taille = Math.min(72, (taille * w * 0.86) / og.measureText(titre).width);
    og.font = `700 ${taille}px ${police}, "Helvetica Neue", Arial, sans-serif`;
    og.fillStyle = "#fff";
    og.textAlign = "center";
    og.textBaseline = "middle";
    const ty = h * 0.66;
    og.fillText(titre, w / 2, ty);
    const d = og.getImageData(0, 0, w, h).data;
    const pas = Math.max(2.4, taille / 16);
    const pts: { x: number; y: number; d: number }[] = [];
    for (let y = Math.max(0, ty - taille); y < Math.min(h, ty + taille); y += pas)
      for (let x = 0; x < w; x += pas) if (d[(Math.round(y) * w + Math.round(x)) * 4 + 3]! > 120) pts.push({ x, y, d: Math.random() * 0.35 });
    const sx = w / 2;
    const sy = h * 0.4;
    const t0 = performance.now();
    let raf = 0;
    const pas2 = (n: number) => {
      const tt = (n - t0) / 1000;
      g.clearRect(0, 0, w, h);
      for (const q of pts) {
        const k = calme() ? 1 : Math.min(1, Math.max(0, (tt - 0.35 - q.d) / 0.75));
        const e = 1 - Math.pow(1 - k, 3);
        const x = sx + (q.x - sx) * e;
        const y = sy + (q.y - sy) * e - Math.sin(e * Math.PI) * 36;
        g.globalAlpha = Math.min(1, k * 3);
        g.fillStyle = k < 1 ? p.couleur : "#ffffff";
        g.beginPath();
        g.arc(x, y, pas * 0.36, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;
      if (tt < 2.2) raf = requestAnimationFrame(pas2);
    };
    raf = requestAnimationFrame(pas2);
    return () => cancelAnimationFrame(raf);
  }, [titre, p.couleur]);
  return (
    <Portail>
      <div className={`n-transition${part ? " part" : ""}`} style={{ "--c": p.couleur, "--rgb": p.rgb } as CSSProperties} aria-hidden="true">
        <div className="n-transition-teo">
          <Teodor humeur="joie" teinte={p.teinte} matiere={p.matiere} ouverture={false} />
        </div>
        <canvas ref={cv} />
      </div>
    </Portail>
  );
}

/* ============================== LA RECHERCHE (Labo : 60, 16, 196) ============================== */

/** « lien » : une page à part (les jeux) ; « mots » : d'autres mots qui y mènent, jamais affichés */
export type Resultat = { titre: string; ou: string; vue: VuePlus; ancre?: string; rubrique?: RubriquePlus; icone: NomIcone; lien?: string; mots?: string };
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

function Surligne({ texte, q }: { texte: string; q: string }) {
  const n = norm(texte);
  const m = norm(q.trim());
  const i = m ? n.indexOf(m) : -1;
  if (i < 0) return <>{texte}</>;
  return (
    <>
      {texte.slice(0, i)}
      <mark>{texte.slice(i, i + m.length)}</mark>
      {texte.slice(i + m.length)}
    </>
  );
}

export function RecherchePlus({ ouvert, fermer, index, choisir }: { ouvert: boolean; fermer: () => void; index: Resultat[]; choisir: (r: Resultat) => void }) {
  const t = useTraduire();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const ref = useRef<HTMLInputElement>(null);
  const res = useMemo(() => {
    const m = norm(q.trim());
    if (!m) return index.filter((r) => r.ou === "Page" || r.icone === "folder").slice(0, 8);
    return index.filter((r) => norm(`${t(r.titre)} ${r.titre} ${t(r.ou)}`).includes(m)).slice(0, 14);
  }, [q, index, t]);
  useEffect(() => {
    if (!ouvert) return;
    const id = window.setTimeout(() => ref.current?.focus(), 160);
    return () => window.clearTimeout(id);
  }, [ouvert]);
  if (!ouvert) return null;
  const humeur: Humeur = !q.trim() ? "joie" : res.length ? "curieux" : "non";
  return (
    <Portail>
      <div className="n-cherche-fond" onClick={fermer}>
        <div className="n-cherche" onClick={(e) => e.stopPropagation()}>
          <div className="lg n-cherche-barre">
            <Icone nom="search" />
            <input
              ref={ref}
              value={q}
              onChange={(e) => (setQ(e.target.value), setSel(0))}
              placeholder={t("Une page, un mot, une citation…")}
              onKeyDown={(e) => {
                if (e.key === "Escape") fermer();
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setSel((s) => Math.min(res.length - 1, s + 1));
                }
                if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setSel((s) => Math.max(0, s - 1));
                }
                if (e.key === "Enter" && res[sel]) choisir(res[sel]!);
              }}
            />
            <kbd>⌘K</kbd>
            <button type="button" onClick={fermer} aria-label={t("Fermer")}>
              <Icone nom="close" />
            </button>
          </div>
          <div className="lg n-cherche-res">
            <div className="n-cherche-teo" aria-hidden="true">
              <Teodor humeur={humeur} ouverture={false} />
            </div>
            <small className="n-cherche-repere">{q.trim() ? `${res.length} ${t("résultat(s)")}` : t("Suggestions")}</small>
            {res.map((r, k) => (
              <button key={`${r.titre}-${r.ou}-${k}`} type="button" className={k === sel ? "sel" : ""} onPointerEnter={() => setSel(k)} onClick={() => choisir(r)} style={{ "--k": k } as CSSProperties}>
                <span className="ic">
                  <Icone nom={r.icone} />
                </span>
                <span className="txt">
                  <b>
                    <Surligne texte={t(r.titre)} q={q} />
                  </b>
                  <small>{t(r.ou)}</small>
                </span>
                <Icone nom="chevron_right" />
              </button>
            ))}
            {q.trim() && res.length === 0 ? <p className="n-cherche-rien">{t("Teodor n’a rien trouvé.")}</p> : null}
          </div>
        </div>
      </div>
    </Portail>
  );
}

/* ============================== QUI SUIS-JE, AMÉLIORÉ ============================== */

const PARTIES = [
  { nom: "Bonjour", lignes: [0, 1] },
  { nom: "Différent", lignes: [2] },
  { nom: "Curieux", lignes: [3, 4] },
  { nom: "Ce site", lignes: [5, 6] },
];
type Filtre = "tout" | "texte" | "medias" | "infos";

export function QuiPlus({ rapport, album, information }: { rapport: string[]; album: ReactNode; information: ReactNode }) {
  const t = useTraduire();
  const [q, setQ] = useState("");
  const [filtre, setFiltre] = useState<Filtre>("tout");
  const [partie, setPartie] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  const m = norm(q.trim());
  const visible = (l: string) => !m || norm(t(l)).includes(m) || norm(l).includes(m);
  const nbTexte = rapport.filter(visible).length;
  useEffect(() => {
    const io = new IntersectionObserver(
      (l) =>
        l.forEach((e) => {
          if (e.isIntersecting) setPartie(Number((e.target as HTMLElement).dataset.p));
        }),
      { rootMargin: "-40% 0px -50% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [filtre, q]);
  const montre = (f: Filtre) => filtre === "tout" || filtre === f;
  const filtres: [Filtre, string, NomIcone][] = [
    ["tout", "Tout", "star"],
    ["texte", "Texte", "format_quote"],
    ["medias", "Médias", "photo_camera"],
    ["infos", "Infos", "info"],
  ];
  return (
    <div className="n-qui">
      <div className="n-qui-outils">
        <label className="lg n-qui-champ">
          <Icone nom="search" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Chercher dans Qui suis-je…")} />
          {q ? (
            <button type="button" onClick={() => setQ("")} aria-label={t("Effacer")}>
              <Icone nom="close" />
            </button>
          ) : null}
        </label>
        <div className="n-qui-filtres" style={{ "--i": filtres.findIndex((f) => f[0] === filtre) } as CSSProperties}>
          <i />
          {filtres.map(([f, n, ic]) => (
            <button key={f} type="button" className={filtre === f ? "on" : ""} onClick={() => setFiltre(f)}>
              <Icone nom={ic} />
              {t(n)}
            </button>
          ))}
        </div>
      </div>

      {montre("medias") && !m ? (
        <section className="n-sec n-qui-bloc" id="qui-album">
          <div className="ptac-titre n-titre">
            <small>{"// DOSSIER 01"}</small>
            <h2>{t("Qui suis-je").toUpperCase()}</h2>
          </div>
          {album}
        </section>
      ) : null}

      {montre("texte") ? (
        <section className="n-sec n-qui-bloc" id="rapport">
          <div className="n-qui-rapport">
            <nav className="n-qui-sommaire" style={{ "--i": partie } as CSSProperties} aria-label={t("Sommaire")}>
              <i />
              {PARTIES.map((pt, k) => (
                <button key={pt.nom} type="button" className={k === partie ? "on" : ""} onClick={() => document.getElementById(`partie-${k}`)?.scrollIntoView({ behavior: "smooth", block: "center" })}>
                  <small>0{k + 1}</small>
                  {t(pt.nom)}
                </button>
              ))}
            </nav>
            <div className="p2-panneau n-rapport n-qui-texte">
              <small>{"// RAPPORT"}</small>
              {PARTIES.map((pt, k) => {
                const lignes = pt.lignes.filter((i) => visible(rapport[i]!));
                if (!lignes.length) return null;
                return (
                  <div key={pt.nom} id={`partie-${k}`} data-p={k} ref={(el) => void (refs.current[k] = el)} className="n-qui-partie">
                    {lignes.map((i) => (
                      <p key={i} id={`rapport-${i}`} className={i === 5 ? "q" : i === 6 ? "r" : ""}>
                        <b>{String(i + 1).padStart(2, "0")}</b>
                        <span>
                          <Surligne texte={t(rapport[i]!)} q={q} />
                        </span>
                      </p>
                    ))}
                  </div>
                );
              })}
              {nbTexte === 0 ? <p className="n-qui-rien">{t("Aucune phrase ne correspond.")}</p> : null}
            </div>
          </div>
        </section>
      ) : null}

      {montre("infos") && (!m || norm(t("Information Instagram")).includes(m)) ? (
        <section className="n-sec n-qui-bloc" id="information">
          {information}
        </section>
      ) : null}
    </div>
  );
}
