"use client";

/**
 * Le site, dans le langage de la page Erreur : noir, Teodor au centre, terminal qui tape,
 * surfaces « acryliques » (dégradé sombre, lueur de couleur qui monte du bas, grain, liseré),
 * gros titres nets, question lavande, indice gris, boutons en pilule avec une flèche.
 */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { LocaleProvider, useTraduire } from "@/components/Locale";
import { Logo } from "@/components/Logo";
import { Parametres } from "@/components/Parametres";
import { Teodor, type Humeur } from "@/components/teodor/Teodor";
import "@/components/teodor/teodor.css";
import "./odyssee.css";

export const BASE = "/test";

export type IdRubrique = "accueil" | "qui-suis-je" | "projets" | "comprendre" | "evenements";
export type Rubrique = {
  id: IdRubrique;
  nom: string;
  court: string;
  href: string;
  couleur: string;
  rgb: string;
  teinte?: number[];
  matiere?: "auto" | "plasma" | "lucioles" | "paillettes";
  accroche: string;
  couverture: string;
};

export const RUBRIQUES: Rubrique[] = [
  { id: "accueil", nom: "Accueil", court: "Accueil", href: BASE, couleur: "#7d93ff", rgb: "53, 80, 255", accroche: "", couverture: "" },
  {
    id: "qui-suis-je",
    nom: "Qui suis-je",
    court: "Qui",
    href: `${BASE}/qui-suis-je`,
    couleur: "#ffa63d",
    rgb: "255, 140, 20",
    teinte: [255, 140, 20],
    matiere: "auto",
    accroche: "« Je suis né différent. »",
    couverture: "Né en 2007 en France. Polymath, autoromantiker, TTHPI et ADHS. Il regarde ce que personne ne voulait regarder.",
  },
  {
    id: "projets",
    nom: "Projets",
    court: "Projets",
    href: `${BASE}/projets`,
    couleur: "#7d93ff",
    rgb: "53, 80, 255",
    accroche: "« Ce qui se construit. »",
    couverture: "Endurreisen ouvre le 1er décembre 2026, puis L’Aube pendant six mois.",
  },
  {
    id: "comprendre",
    nom: "Comprendre",
    court: "Comprendre",
    href: `${BASE}/comprendre`,
    couleur: "#5be27a",
    rgb: "40, 200, 70",
    teinte: [40, 200, 70],
    matiere: "lucioles",
    accroche: "« Chercher partout, relier ce qui semble séparé. »",
    couverture: "La polymathie, l’autoromantisme, TTHPI, ADHS : les mots de Franck.",
  },
  {
    id: "evenements",
    nom: "Évènements",
    court: "Évènements",
    href: `${BASE}/evenements`,
    couleur: "#c77dff",
    rgb: "160, 64, 255",
    teinte: [160, 64, 255],
    matiere: "plasma",
    accroche: "« Ce qui s’est passé, et ce qui arrive. »",
    couverture: "AakanOS, Endurreisen, L’Aube : les dates qui comptent.",
  },
];
export const rubrique = (id: IdRubrique) => RUBRIQUES.find((r) => r.id === id)!;

/* ---------------- « prêt » : quand Teodor est là, les textes entrent ---------------- */
const PretCtx = createContext(false);
export const usePret = () => useContext(PretCtx);

/** Fait regarder Teodor vers un élément (comme le bouton de la page Erreur). */
export function regarder(el: HTMLElement | null) {
  const r = el?.getBoundingClientRect();
  window.dispatchEvent(new CustomEvent("teodor-espoir", { detail: r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null }));
}
export const suiviRegard = {
  onPointerEnter: (e: { currentTarget: HTMLElement }) => regarder(e.currentTarget),
  onFocus: (e: { currentTarget: HTMLElement }) => regarder(e.currentTarget),
  onPointerLeave: () => regarder(null),
  onBlur: () => regarder(null),
};

/* ---------------- le terminal ---------------- */
export type Ligne = { t: string; genre?: "cmd" | "out" | "err" | "ok" | "dim"; href?: string; couleur?: string };

/** Le terminal de la page Erreur : il tape ses lignes, lettre par lettre, quand la page est prête. */
export function Terminal({ lignes, titre = "franckjhchristen.com", vivant, saisie }: { lignes: Ligne[]; titre?: string; vivant?: ReactNode; saisie?: (cmd: string) => Ligne[] | "effacer" }) {
  const pret = usePret();
  const [tape, setTape] = useState(0);
  const [hist, setHist] = useState<Ligne[]>([]);
  const [v, setV] = useState("");
  const total = lignes.reduce((n, l) => n + l.t.length, 0);
  const fins = useMemo(() => lignes.reduce<number[]>((a, l) => [...a, (a.at(-1) ?? 0) + l.t.length], []), [lignes]);
  useEffect(() => {
    if (!pret || tape >= total) return;
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calme) {
      const id = window.setTimeout(() => setTape(total), 0);
      return () => window.clearTimeout(id);
    }
    const k = fins.findIndex((f) => tape < f);
    const sortie = lignes[k]?.genre !== "cmd";
    const id = window.setTimeout(() => setTape((n) => (sortie ? fins[k]! : n + 1)), tape === 0 ? 250 : fins.includes(tape) ? 380 : sortie ? 120 : 34 + Math.random() * 30);
    return () => window.clearTimeout(id);
  }, [pret, tape, total, fins, lignes]);
  const vus = lignes.map((l, k) => l.t.slice(0, Math.max(0, Math.min(l.t.length, tape - (fins[k]! - l.t.length)))));
  const fini = tape >= total;
  const enCours = fini ? -1 : vus.findIndex((x, i) => x.length < lignes[i]!.t.length);
  const ligne = (l: Ligne, txt: string, k: number, curseur: boolean) => {
    const contenu =
      l.genre === "cmd" ? (
        <>
          <em className="invite">$</em>
          {txt.startsWith("$") ? txt.slice(1) : txt}
        </>
      ) : (
        txt
      );
    return (
      <p key={k} className={l.genre ?? "out"} translate={l.genre === "cmd" || l.href ? "no" : undefined} style={l.couleur ? ({ "--c": l.couleur } as CSSProperties) : undefined}>
        {l.href && txt.length === l.t.length ? (
          <Link href={l.href} {...suiviRegard}>
            {contenu}
          </Link>
        ) : (
          <span>{contenu}</span>
        )}
        {curseur ? <b className="o-curseur" /> : null}
      </p>
    );
  };
  return (
    <div className="o-acry o-terminal">
      <div className="o-fenetre" aria-hidden="true" translate="no">
        <i />
        <i />
        <i />
        <span>{titre}</span>
      </div>
      {lignes.map((l, k) => (vus[k] || k === enCours ? ligne(l, vus[k]!, k, k === enCours && pret) : null))}
      {fini ? vivant : null}
      {hist.map((l, k) => ligne(l, l.t, 1000 + k, false))}
      {fini && saisie ? (
        <form
          className="o-saisie"
          onSubmit={(e) => {
            e.preventDefault();
            if (!v.trim()) return;
            const r = saisie(v.trim());
            setHist((h) => (r === "effacer" ? [] : [...h, { t: `$ ${v.trim()}`, genre: "cmd" as const }, ...r].slice(-14)));
            setV("");
          }}
        >
          <em className="invite">$</em>
          <input value={v} onChange={(e) => setV(e.target.value)} aria-label="Commande" autoCapitalize="none" autoCorrect="off" spellCheck={false} placeholder="aide" />
        </form>
      ) : null}
      {fini && !saisie ? (
        <p className="out">
          <b className="o-curseur clignote" />
        </p>
      ) : null}
    </div>
  );
}

/* ---------------- Teodor, en héros ---------------- */
export function TeodorHeros({ r, humeur = "joie", ouverture = false, onPret }: { r: Rubrique; humeur?: Humeur; ouverture?: boolean; onPret?: () => void }) {
  return (
    <div className="o-teodor">
      <Teodor humeur={humeur} teinte={r.teinte} matiere={r.matiere} lave={false} ouverture={ouverture} onPret={onPret} />
    </div>
  );
}

/* ---------------- les textes de tête ---------------- */
export function Entete({ repere, titre, question, indice }: { repere: string; titre: ReactNode; question?: ReactNode; indice?: ReactNode }) {
  return (
    <div className="o-entete o-entre">
      <small className="o-repere">{repere}</small>
      <h1>{titre}</h1>
      {question ? <p className="o-question">{question}</p> : null}
      {indice ? <p className="o-indice">{indice}</p> : null}
    </div>
  );
}

/** Le bouton en pilule de la page Erreur. */
export function Pilule({ href, children, onClick, fleche = "→" }: { href?: string; children: ReactNode; onClick?: () => void; fleche?: string }) {
  const contenu = (
    <>
      {children} <em aria-hidden="true">{fleche}</em>
    </>
  );
  return href ? (
    <Link href={href} className="o-acry o-pilule" {...suiviRegard}>
      {contenu}
    </Link>
  ) : (
    <button type="button" className="o-acry o-pilule" onClick={onClick} {...suiviRegard}>
      {contenu}
    </button>
  );
}

/** Une section : petit repère mono, titre, puis le contenu ; elle apparaît en glissant. */
export function Section({ id, repere, titre, children }: { id?: string; repere: string; titre?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [vu, setVu] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setVu(true);
          io.disconnect();
        }
      },
      { threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section ref={ref} id={id} className={`o-section${vu ? " vu" : ""}`}>
      <small className="o-repere">{repere}</small>
      {titre ? <h2>{titre}</h2> : null}
      {children}
    </section>
  );
}

/* ---------------- la navigation ---------------- */
function Dock({ actif }: { actif: IdRubrique }) {
  return (
    <nav className="o-acry o-dock" aria-label="Navigation">
      {RUBRIQUES.map((r) => (
        <Link key={r.id} href={r.href} className={r.id === actif ? "on" : ""} style={{ "--c": r.couleur, "--rgb": r.rgb } as CSSProperties} aria-current={r.id === actif ? "page" : undefined}>
          <i />
          <span>{r.court}</span>
        </Link>
      ))}
    </nav>
  );
}

function Haut() {
  return (
    <header className="o-haut">
      <Link href={BASE} className="o-acry o-logo" aria-label="Accueil" {...suiviRegard}>
        <Logo />
      </Link>
      <div className="o-acry o-rond o-param">
        <Parametres />
      </div>
    </header>
  );
}

/** Le cadre de toutes les pages. */
export function Cadre({ actif, children, pretAuto = true }: { actif: IdRubrique; children: (setPret: () => void) => ReactNode; pretAuto?: boolean }) {
  const [pret, setPret] = useState(false);
  const r = rubrique(actif);
  const chemin = usePathname();
  useEffect(() => {
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    window.scrollTo({ top: 0 });
  }, [chemin]);
  useEffect(() => {
    if (!pretAuto) return;
    const id = window.setTimeout(() => setPret(true), 350);
    return () => window.clearTimeout(id);
  }, [pretAuto]);
  return (
    <LocaleProvider>
      <PretCtx.Provider value={pret}>
        <div className={`o${pret ? " pret" : ""}`} style={{ "--c": r.couleur, "--rgb": r.rgb } as CSSProperties}>
          <div className="o-lueur" aria-hidden="true" />
          <Haut />
          <main className="o-page">{children(() => setPret(true))}</main>
          <footer className="o-pied">
            <span className="o-point" />
            FRANCK J.H. CHRISTEN · ODYSSÉE
          </footer>
          <Dock actif={actif} />
        </div>
      </PretCtx.Provider>
    </LocaleProvider>
  );
}

/* ---------------- petits outils ---------------- */
export function useMaintenant(pas = 1000) {
  const [t, setT] = useState<number | null>(null);
  useEffect(() => {
    const maj = () => setT(Date.now());
    maj();
    const id = window.setInterval(maj, pas);
    return () => window.clearInterval(id);
  }, [pas]);
  return t;
}
export const deux = (n: number) => String(n).padStart(2, "0");

/** Une carte acrylique de rubrique (4e de couverture), lien vers la page. */
export function CarteRubrique({ r, k = 0 }: { r: Rubrique; k?: number }) {
  return (
    <Link href={r.href} className="o-acry o-carte-rub" style={{ "--c": r.couleur, "--rgb": r.rgb, "--k": k } as CSSProperties} {...suiviRegard}>
      <span className="etoile" />
      <b>{r.nom}</b>
      <q>{r.accroche}</q>
      <p>{r.couverture}</p>
      <em aria-hidden="true">→</em>
    </Link>
  );
}

/** Le routeur utilisé par le terminal de l'accueil. */
export function useAller() {
  const router = useRouter();
  return (href: string) => router.push(href);
}

export function useT() {
  return useTraduire();
}
