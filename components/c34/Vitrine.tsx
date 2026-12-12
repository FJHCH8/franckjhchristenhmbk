"use client";

/**
 * La vitrine du Pulpys Shop : une seule page qui se déroule.
 *  1. le héros : Pulpy en voxels (des cubes en 3D), qui arrive, tourne avec la souris et repart au défilement ;
 *  2. la boutique : une recherche, les rubriques (Personnalisé, Échanger, Savoirs, Créer, et les favoris gardés
 *     dans le navigateur), et chaque rubrique avec ses articles ;
 *  3. le pied : les rubriques de service (avis, suivi de commande, conditions) et PULPYS en grand.
 * Aucun avis, compteur ou offre inventés : seulement les vrais articles et leurs vrais prix.
 * Pas de rebond ni de grossissement : des masques, des glissés, des fondus. Ce qui sort repart par où il est venu.
 */
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useTraduire } from "@/components/Locale";
import type { Article } from "./Boutique";
import { Voxels3D } from "./Voxels3D";
import "./vitrine.css";

/** une icône en voxels : ses pixels (x, y sur la grille), leur couleur, et ceux qui avancent un peu (« o ») */
export type Forme = { id: string; w: number; h: number; c: string; vox: { x: number; y: number; c: string; o?: boolean }[] };

type Props = {
  articles: Article[];
  /** Pulpy en voxels */
  forme: Forme;
  icone: (a: Article) => ReactNode;
  conditions: ReactNode;
  ouvrir: (id: string) => void;
  voirSuivi: () => void;
  voirAvis: () => void;
  pause: boolean;
  /** le dernier article ouvert (marqué « Vu récemment » et placé en tête de sa rubrique) */
  vu: string | null;
};

const borne = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const calme = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** les rubriques de la boutique : chaque article est dans une seule */
type Rub = { id: string; nom: string; aide: string; ids: string[] };
const RUBRIQUES: Rub[] = [
  { id: "perso", nom: "Personnalisé", aide: "Écrit, dit ou filmé pour vous.", ids: ["lettre", "audio", "video", "autographe"] },
  { id: "echanger", nom: "Échanger", aide: "Parler, apprendre, avancer ensemble.", ids: ["discussion", "coaching"] },
  { id: "savoirs", nom: "Savoirs", aide: "Des connaissances faites sur mesure.", ids: ["document", "conlang"] },
  { id: "creer", nom: "Créations", aide: "Votre site, vos images, votre nom.", ids: ["site", "montage", "dlc"] },
];

/* ---------------- le défilement ----------------
   Chaque bloc [data-sc] a une progression p (0 → 1), lissée. Elle ne passe pas par une variable CSS (qui ferait
   recalculer tous les styles du bloc à chaque image) : la boucle écrit directement le transform des quelques
   éléments marqués [data-fx]. Les positions des blocs sont mesurées au redimensionnement, pas à chaque image :
   pendant le défilement, la boucle ne lit que window.scrollY. */

type Fx = { e: HTMLElement; fx: string; i: number };
type Bloc = { e: HTMLElement; mode: string; haut: number; h: number; v: number; fx: Fx[] };

function appliquer(b: Bloc, p: number) {
  for (const f of b.fx) {
    // les lettres de PULPYS sortent du bas de leur masque, à la suite
    if (f.fx === "lettre") f.e.style.transform = `translate3d(0,${((1 - borne(p * 1.8 - 0.35 - f.i * 0.08)) * 105).toFixed(2)}%,0)`;
  }
}

function useDefilement(racine: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const reduit = calme();
    const blocs: Bloc[] = [...el.querySelectorAll<HTMLElement>("[data-sc]")].map((e) => ({
      e,
      mode: e.dataset.sc ?? "vue",
      haut: 0,
      h: 1,
      v: -1,
      fx: [...e.querySelectorAll<HTMLElement>("[data-fx]")].map((f) => ({ e: f, fx: f.dataset.fx!, i: Number(f.dataset.i ?? 0) })),
    }));
    let vh = window.innerHeight;
    let raf = 0;
    let avant = 0;
    const cible = (b: Bloc, y: number) =>
      b.mode === "pin" ? borne((y - b.haut) / Math.max(1, b.h - vh)) : b.mode === "bas" ? borne((y + vh - b.haut) / Math.max(1, b.h)) : borne((y + vh - b.haut) / (vh + b.h));
    const pas = (now: number) => {
      raf = 0;
      const dt = avant ? Math.min(0.05, (now - avant) / 1000) : 1 / 60;
      avant = now;
      const k = 1 - Math.exp(-dt * 14);
      const y = window.scrollY;
      let encore = false;
      for (const b of blocs) {
        const c = cible(b, y);
        let v = b.v < 0 || reduit ? c : b.v + (c - b.v) * k;
        if (Math.abs(c - v) < 0.0005) v = c;
        else encore = true;
        if (v !== b.v) {
          b.v = v;
          appliquer(b, v);
        }
      }
      if (encore) raf = requestAnimationFrame(pas);
      else avant = 0;
    };
    const reveil = () => {
      if (!raf) raf = requestAnimationFrame(pas);
    };
    // les mesures : au chargement et quand une taille change (jamais pendant la boucle)
    const mesurer = () => {
      vh = window.innerHeight;
      const y = window.scrollY;
      for (const b of blocs) {
        const r = b.e.getBoundingClientRect();
        b.haut = r.top + y;
        b.h = b.e.offsetHeight;
        b.v = -1;
      }
      reveil();
    };
    const ro = new ResizeObserver(mesurer);
    ro.observe(el);
    window.addEventListener("scroll", reveil, { passive: true });
    window.addEventListener("resize", mesurer);
    mesurer();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", reveil);
      window.removeEventListener("resize", mesurer);
    };
  }, [racine]);
}

/** Appelle « vu » quand le haut de l'élément passe sous 88 % de l'écran (ou s'il est déjà plus haut).
 *  Mesuré au défilement, pas avec IntersectionObserver : les blocs masqués (clip-path) n'ont pas de surface visible. */
function quandArrive(el: () => Element[], vu: (e: Element) => void) {
  let raf = 0;
  const voir = () => {
    raf = 0;
    const lim = window.innerHeight * 0.88;
    for (const e of el()) if (e.getBoundingClientRect().top < lim) vu(e);
  };
  const reveil = () => {
    if (!raf) raf = requestAnimationFrame(voir);
  };
  window.addEventListener("scroll", reveil, { passive: true });
  window.addEventListener("resize", reveil);
  reveil();
  return {
    reveil,
    fin: () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", reveil);
      window.removeEventListener("resize", reveil);
    },
  };
}

/** les blocs [data-vu] reçoivent .vu en arrivant à l'écran, une fois (ceux qui apparaissent plus tard aussi) */
function useApparition(racine: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = racine.current;
    if (!el) return;
    const q = quandArrive(() => [...el.querySelectorAll("[data-vu]:not(.vu)")], (e) => e.classList.add("vu"));
    const mo = new MutationObserver(q.reveil);
    mo.observe(el, { childList: true, subtree: true });
    return () => {
      q.fin();
      mo.disconnect();
    };
  }, [racine]);
}

/** un texte qui monte mot à mot, chaque mot sorti de son masque (et qui y redescend quand il part) */
function Mots({ texte, debut = 0, pas = 38 }: { texte: string; debut?: number; pas?: number }) {
  return (
    <>
      {texte.split(/\s+/).filter(Boolean).map((m, i) => (
        <Fragment key={i}>
          <span className="vt-m">
            <span style={{ "--d": `${debut + i * pas}ms` } as CSSProperties}>{m}</span>
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}

/* ---------------- 1. le héros : Pulpy ---------------- */

function Heros({ forme, pause, descendre }: { forme: Forme; pause: boolean; descendre: () => void }) {
  const t = useTraduire();
  const sec = useRef<HTMLElement>(null);
  const [parti, setParti] = useState(false);
  const formes = useMemo(() => [forme], [forme]);
  const chapitre = useCallback((_: number, sortie: number) => setParti(sortie > 0.5), []);
  return (
    <section ref={sec} className="vt-heros" style={{ "--n": 1 } as CSSProperties}>
      <div className="vt-colle">
        <Voxels3D formes={formes} section={sec} pause={pause} chapitre={chapitre} />
        <div className="vt-chaps">
          <div className={`vt-chap vt-chap-0${parti ? "" : " on"}`} aria-hidden={parti}>
            <p className="vt-sur">
              <Mots texte="Pulpys Shop" />
            </p>
            <h1 className="vt-titre">
              <Mots texte={t("Des cadeaux qu’on ne trouve nulle part ailleurs.")} debut={120} />
            </h1>
            <p className="vt-sous">
              <Mots texte={t("Faits pour vous, un par un.")} debut={420} pas={24} />
            </p>
            <div className="vt-actions">
              <button type="button" className="vt-bt vt-bt-plein" tabIndex={parti ? -1 : 0} onClick={descendre}>
                {t("Découvrir")}
              </button>
            </div>
          </div>
        </div>
        <p className={`vt-defiler${parti ? " parti" : ""}`} aria-hidden="true">
          <span>{t("Faites défiler")}</span>
          <i />
        </p>
      </div>
    </section>
  );
}

/* ---------------- 2. la boutique : recherche + rubriques ---------------- */

const CLE_FAV = "pulpys-favoris";

/** le nom, avec les mots cherchés soulignés */
function Souligne({ texte, mots }: { texte: string; mots: string[] }) {
  if (!mots.length) return <>{texte}</>;
  const plat = sansAccent(texte);
  const marques = new Array<boolean>(texte.length).fill(false);
  for (const m of mots) {
    let i = plat.indexOf(m);
    while (m && i >= 0) {
      for (let k = i; k < i + m.length; k++) marques[k] = true;
      i = plat.indexOf(m, i + m.length);
    }
  }
  const morceaux: ReactNode[] = [];
  let debut = 0;
  for (let i = 1; i <= texte.length; i++) {
    if (i === texte.length || marques[i] !== marques[debut]) {
      const bout = texte.slice(debut, i);
      morceaux.push(marques[debut] ? <mark key={debut}>{bout}</mark> : bout);
      debut = i;
    }
  }
  return <>{morceaux}</>;
}

function Case({ a, i, icone, ouvrir, fav, basculer, mots, recent }: { a: Article; i: number; icone: (a: Article) => ReactNode; ouvrir: (id: string) => void; fav: boolean; basculer: () => void; mots: string[]; recent: boolean }) {
  const t = useTraduire();
  return (
    <article className="vt-case" data-vu="" style={{ "--i": i % 2, "--c": a.c } as CSSProperties}>
      <button type="button" className="vt-case-img" onClick={() => ouvrir(a.id)} aria-label={t(a.nom)}>
        {icone(a)}
      </button>
      {recent ? <span className="vt-recent">{t("Vu récemment")}</span> : null}
      <button type="button" className={`vt-coeur${fav ? " on" : ""}`} aria-pressed={fav} aria-label={t("Favoris")} onClick={basculer}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path className="vt-coeur-trait" d="M12 20.3 4.6 13a4.7 4.7 0 0 1 6.7-6.7l.7.7.7-.7a4.7 4.7 0 0 1 6.7 6.7Z" />
          <path className="vt-coeur-plein" d="M12 20.3 4.6 13a4.7 4.7 0 0 1 6.7-6.7l.7.7.7-.7a4.7 4.7 0 0 1 6.7 6.7Z" />
        </svg>
      </button>
      <button type="button" className="vt-case-txt" onClick={() => ouvrir(a.id)}>
        <span>
          <Souligne texte={t(a.nom)} mots={mots} />
        </span>
        <b>{t(a.prix)}</b>
      </button>
    </article>
  );
}

function Magasin({ articles, icone, ouvrir, vu }: Pick<Props, "articles" | "icone" | "ouvrir" | "vu">) {
  const t = useTraduire();
  const [fav, setFav] = useState<string[]>([]);
  const [rub, setRub] = useState("tout");
  const [q, setQ] = useState("");
  const champ = useRef<HTMLInputElement>(null);
  useEffect(() => {
    // lus après le premier rendu (la page est d'abord rendue sur le serveur, sans favoris)
    const id = requestAnimationFrame(() => {
      try {
        const f = JSON.parse(localStorage.getItem(CLE_FAV) ?? "[]");
        if (Array.isArray(f)) setFav(f.filter((x) => typeof x === "string"));
      } catch {}
    });
    // « / » : aller à la recherche (au clavier)
    const touche = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if ((e.target as Element | null)?.closest?.("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      champ.current?.focus();
    };
    window.addEventListener("keydown", touche);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("keydown", touche);
    };
  }, []);
  const basculer = (id: string) =>
    setFav((f) => {
      const n = f.includes(id) ? f.filter((x) => x !== id) : [...f, id];
      try {
        localStorage.setItem(CLE_FAV, JSON.stringify(n));
      } catch {}
      return n;
    });
  const parId = useMemo(() => new Map(articles.map((a) => [a.id, a])), [articles]);
  const rubDe = useMemo(() => new Map(RUBRIQUES.flatMap((r) => r.ids.map((id) => [id, r] as const))), []);
  // ce qu'on cherche dans un article : son nom, son prix, sa description et sa rubrique (traduits et en français)
  const fouille = useMemo(
    () => new Map(articles.map((a) => { const r = rubDe.get(a.id); return [a.id, sansAccent([t(a.nom), a.nom, t(a.prix), t(a.detail), r ? `${t(r.nom)} ${r.nom}` : ""].join(" "))]; })),
    [articles, rubDe, t],
  );
  const mots = sansAccent(q).split(/\s+/).filter(Boolean);
  // d'abord les articles dont le nom contient tout ce qu'on cherche, puis ceux où on le trouve dans la description
  const dansNom = (a: Article) => mots.every((m) => sansAccent(`${t(a.nom)} ${a.nom}`).includes(m));
  const trouves = mots.length ? articles.filter((a) => mots.every((m) => fouille.get(a.id)!.includes(m))).sort((x, y) => Number(dansNom(y)) - Number(dansNom(x))) : [];
  const enTete = (ids: string[]) => (vu && ids.includes(vu) ? [vu, ...ids.filter((x) => x !== vu)] : ids);
  const blocs: { id: string; nom: string; aide: string; liste: Article[] }[] = mots.length
    ? [{ id: "res", nom: t("Résultats"), aide: "", liste: trouves }]
    : rub === "favoris"
      ? [{ id: "favoris", nom: t("Favoris"), aide: "", liste: fav.map((id) => parId.get(id)).filter((a): a is Article => !!a) }]
      : RUBRIQUES.filter((r) => rub === "tout" || r.id === rub).map((r) => ({
          id: r.id,
          nom: t(r.nom),
          aide: t(r.aide),
          liste: enTete(r.ids).map((id) => parId.get(id)).filter((a): a is Article => !!a),
        }));
  const onglets: [string, string, number][] = [
    ["tout", t("Tout"), articles.length],
    ...RUBRIQUES.map((r) => [r.id, t(r.nom), r.ids.length] as [string, string, number]),
    ["favoris", t("Favoris"), fav.length],
  ];
  return (
    <section className="vt-boutique" id="vt-boutique" aria-label={t("La boutique")}>
      <header className="vt-tete" data-vu="">
        <p className="vt-sur">
          <Mots texte="Pulpys Shop" />
        </p>
        <h2 className="vt-h2">
          <Mots texte={t("La boutique")} debut={80} />
        </h2>
      </header>
      <div className={`vt-cherche${q ? " plein" : ""}`} data-vu="" role="search">
        <svg viewBox="0 0 24 24" aria-hidden="true" className="vt-loupe">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
        <input
          ref={champ}
          type="search"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          spellCheck={false}
          value={q}
          placeholder={t("Rechercher un article…")}
          aria-label={t("Rechercher un article…")}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setQ("");
            if (e.key === "Enter" && trouves.length === 1) ouvrir(trouves[0]!.id);
          }}
        />
        <span className="vt-cherche-n" aria-live="polite">
          {mots.length ? String(trouves.length).padStart(2, "0") : <kbd>/</kbd>}
        </span>
        <button type="button" className="vt-cherche-x" aria-label={t("Effacer")} tabIndex={q ? 0 : -1} onClick={() => (setQ(""), champ.current?.focus())}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      <div className={`vt-rubs${mots.length ? " eteint" : ""}`} role="tablist" data-vu="">
        {onglets.map(([id, nom, n]) => (
          <button key={id} type="button" role="tab" aria-selected={rub === id} className={rub === id ? "on" : ""} onClick={() => (setRub(id), setQ(""))}>
            <span>{nom}</span>
            <small>{n}</small>
          </button>
        ))}
      </div>
      <div className="vt-rayons" key={mots.length ? "q" : rub}>
        {blocs.map((b, k) => (
          <div key={b.id} className="vt-rayon">
            <header className="vt-rayon-tete" data-vu="">
              <span className="vt-rayon-n">{String(k + 1).padStart(2, "0")}</span>
              <h3>{b.nom}</h3>
              {b.aide ? <p>{b.aide}</p> : null}
              <small>{String(b.liste.length).padStart(2, "0")}</small>
            </header>
            {b.liste.length === 0 ? (
              <p className="vt-vide" data-vu="">
                {b.id === "favoris" ? t("Touchez ♡ sur un article pour le garder ici.") : t("Aucun article ne correspond.")}
              </p>
            ) : (
              <div className="vt-grille">
                {b.liste.map((a, i) => (
                  <Case key={a.id} a={a} i={i} icone={icone} ouvrir={ouvrir} fav={fav.includes(a.id)} basculer={() => basculer(a.id)} mots={mots} recent={a.id === vu && !mots.length && b.id !== "favoris"} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- 3. le pied : les rubriques de service ---------------- */

function Fleche() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h13M13 6l6 6-6 6" />
    </svg>
  );
}

function Pied({ conditions, voirAvis, voirSuivi }: Pick<Props, "conditions" | "voirAvis" | "voirSuivi">) {
  const t = useTraduire();
  const [lois, setLois] = useState(false);
  const lignes: { id: string; nom: string; aide: string; faire: () => void; ouvre?: boolean }[] = [
    { id: "avis", nom: t("Avis"), aide: t("Ce que disent ceux qui ont commandé."), faire: voirAvis },
    { id: "suivi", nom: t("Suivi de commande"), aide: t("Votre numéro et votre mot de passe."), faire: voirSuivi },
    { id: "lois", nom: t("Conditions"), aide: t("Remboursement, paiement, accès."), faire: () => setLois((l) => !l), ouvre: lois },
  ];
  return (
    <footer className="vt-pied" data-sc="bas">
      <nav className="vt-services" aria-label={t("Services")}>
        {lignes.map((l, i) => (
          <Fragment key={l.id}>
            <button type="button" className={`vt-service${l.ouvre ? " ouvert" : ""}`} data-vu="" style={{ "--i": i } as CSSProperties} aria-expanded={l.ouvre} onClick={l.faire}>
              <span className="vt-service-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="vt-service-t">
                <b>{l.nom}</b>
                <small>{l.aide}</small>
              </span>
              <span className="vt-service-f">{l.id === "lois" ? <i className="vt-plus" /> : <Fleche />}</span>
            </button>
            {l.id === "lois" && lois ? <div className="vt-pied-lois">{conditions}</div> : null}
          </Fragment>
        ))}
      </nav>
      <p className="vt-marque-geante" aria-label="Pulpys">
        {[..."PULPYS"].map((l, i) => (
          <span key={i} data-fx="lettre" data-i={i} aria-hidden="true">
            {l}
          </span>
        ))}
      </p>
    </footer>
  );
}

/* ---------------- la vitrine ---------------- */

export function Vitrine(props: Props) {
  const racine = useRef<HTMLDivElement>(null);
  useDefilement(racine);
  useApparition(racine);
  const versBoutique = useCallback(() => {
    document.getElementById("vt-boutique")?.scrollIntoView({ behavior: calme() ? "auto" : "smooth", block: "start" });
  }, []);
  return (
    <div ref={racine} className="vt" data-sans-lueur="">
      <Heros forme={props.forme} pause={props.pause} descendre={versBoutique} />
      <Magasin articles={props.articles} icone={props.icone} ouvrir={props.ouvrir} vu={props.vu} />
      <Pied conditions={props.conditions} voirAvis={props.voirAvis} voirSuivi={props.voirSuivi} />
    </div>
  );
}
