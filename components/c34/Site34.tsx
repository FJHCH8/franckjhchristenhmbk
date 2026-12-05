"use client";

/**
 * Odyssée — interface des pages /test.
 * Esprit « mission spatiale » : grandes images plein écran qui s'assombrissent vers le noir,
 * titres capitales grasses, dates en police mono, boutons fantômes, menu plein écran.
 */
import { Barlow, Geist_Mono } from "next/font/google";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icone, type NomIcone } from "@/components/Icone";
import { LocaleProvider, useLocale, useTraduire } from "@/components/Locale";
import { LIGNE, Logo, RONDS } from "@/components/Logo";
import { Parametres } from "@/components/Parametres";
import { Teodor } from "@/components/teodor/Teodor";
import { PAGES_PLUS, type Resultat, type RubriquePlus, type VuePlus } from "@/components/nouveau/Plus";
import { EVENEMENTS } from "@/lib/paris";
import { HanckTerrain } from "@/components/nouveau/HanckTerrain";
import { TRANSCRIPTIONS, type LangueTranscription } from "@/lib/transcriptions";
import "@/components/teodor/teodor.css";
import "./c34.css";
import "./c34-parametres.css";
import "./c35.css";

const geist = Barlow({ subsets: ["latin", "latin-ext"], weight: ["300", "400", "500", "600", "700"], variable: "--c-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--c-mono" });

type Vue = VuePlus;
type Media = { id: string; kind: "photo" | "video" | "audio" | "fichier"; nom: string };
type Etoile = { id: string; titre: string; texte: string; auteur: string; date: string; genre?: "citation" | "projet"; medias: Media[]; coeurs?: number };

const ETOILES: [number, number][] = RONDS.map(([x, y]) => [(x - 27.2) / 140.9, (y - 17.6) / 158.9]);
const NOMS: Record<Vue, string> = { accueil: "Étoiles", bienvenue: "Bienvenue", qui: "Qui suis-je", projets: "Projets" };
const ONGLETS: { id: Vue; icone: NomIcone }[] = [
  { id: "accueil", icone: "star" },
  { id: "bienvenue", icone: "home" },
  { id: "qui", icone: "person" },
  { id: "projets", icone: "folder" },
];
const RAPPORT = [
  "Bonjour, je m’appelle Franck J. H. Christen H. M. B. K.",
  "Je suis né en 2007 en France.",
  "Je suis né différent : TTHPI, profondément et exceptionnellement surdoué, et TDAH.",
  "Depuis toujours, je me suis intéressé à ce que personne ne voulait ou ne pouvait regarder.",
  "Depuis toujours, je vis, je vois, je mange, je fais, je parle, je pense et je rêve différemment — je fais tout différemment.",
  "Ce site, il sert à quoi ?",
  "À publier ce que je fais, à montrer à des gens qui veulent comprendre ce que je fais en tant que polymath au quotidien.",
];
const PARTIES = [
  { nom: "Bonjour", lignes: [0, 1] },
  { nom: "Différent", lignes: [2] },
  { nom: "Curieux", lignes: [3, 4] },
  { nom: "Ce site", lignes: [5, 6] },
];
const ECOUTES = [
  { id: "polymathie" as const, titre: "La polymathie", texte: "Chercher partout, relier ce qui semble séparé.", image: "/explorer/polymathie.webp", audio: "/explorer/polymathie.mp3", legende: "Benjamin Franklin, par David Martin (1767)" },
  { id: "autoromantisme" as const, titre: "L’autoromantisme", texte: "Die Autoromantik nach Franck Christen. Avec Freya.", image: "/explorer/autoromantisme.webp", audio: "/explorer/autoromantisme.mp3", legende: "Titessis, par Franck J.H. Christen" },
];

const deux = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, "0");
const minutes = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${deux(s % 60)}` : "0:00");
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const chemins = (base: string): Record<Vue, string> => ({ accueil: base || "/", bienvenue: `${base}/bienvenue`, qui: `${base}/qui-suis-je`, projets: `${base}/projets` });
const pageDe = (v: Vue) => PAGES_PLUS.find((p) => p.id === v)!;

function useMaintenant(pas = 1000) {
  const [t, setT] = useState<number | null>(null);
  useEffect(() => {
    const maj = () => setT(Date.now());
    const raf = requestAnimationFrame(maj);
    const id = window.setInterval(maj, pas);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(id);
    };
  }, [pas]);
  return t;
}

/** Teodor, qui n'apparaît qu'une fois monté (il mesure sa place). */
/** Grande image (ou vidéo) plein écran qui s'assombrit vers le noir, date en mono, titre, bouton fantôme. */
function Hero({ img, video, date, titre, bouton, onBouton, haut = false, children }: { img: string; video?: string; date: string; titre: ReactNode; bouton?: string; onBouton?: () => void; haut?: boolean; children?: ReactNode }) {
  return (
    <section className={`x-hero${haut ? " x-hero-haut" : ""}`}>
      <div className="x-hero-fond" aria-hidden="true">
        {video ? (
          <video src={video} poster={img} autoPlay muted loop playsInline preload="metadata" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt="" />
        )}
      </div>
      <div className="x-hero-t">
        <p className="x-date">{date}</p>
        <h1 className="x-titre">{titre}</h1>
        {bouton ? (
          <button type="button" className="x-bouton" onClick={onBouton}>
            <span>{bouton}</span>
            <Icone nom="arrow_forward" />
          </button>
        ) : null}
        {children}
      </div>
    </section>
  );
}

const versAncre = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

function Teo({ v, className = "" }: { v: Vue; className?: string }) {
  const [la, setLa] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setLa(true), 200);
    return () => window.clearTimeout(id);
  }, []);
  const [saut, setSaut] = useState(0);
  useEffect(() => {
    if (!saut) return;
    const id = window.setTimeout(() => setSaut(0), 700);
    return () => window.clearTimeout(id);
  }, [saut]);
  return (
    <span className={`c-teo ${className}${saut ? " saut" : ""}`} onClick={(e) => (e.stopPropagation(), setSaut((x) => x + 1))}>
      {la ? <Teodor humeur={saut ? "surpris" : v === "qui" ? "curieux" : "joie"} ouverture={false} /> : null}
    </span>
  );
}

export function Site34({ vue = "accueil", base = "/test" }: { vue?: Vue; base?: string }) {
  return (
    <LocaleProvider>
      <Site depart={vue} base={base} />
    </LocaleProvider>
  );
}

function Site({ depart, base }: { depart: Vue; base: string }) {
  const t = useTraduire();
  const CHEMIN = useMemo(() => chemins(base), [base]);
  const [vue, setVue] = useState<Vue>(depart);
  const [etoiles, setEtoiles] = useState<Etoile[] | null>(null);
  const racine = useRef<HTMLDivElement>(null);
  const [cherche, setCherche] = useState(false);
  const [menu, setMenuBrut] = useState(false);
  const [menuFerme, setMenuFerme] = useState(false);
  const [rechFerme, setRechFerme] = useState(false);
  const setMenu = useCallback((v: boolean | ((m: boolean) => boolean)) => {
    setMenuBrut((m) => {
      const suivant = typeof v === "function" ? v(m) : v;
      if (m && !suivant) {
        setMenuFerme(true);
        window.setTimeout(() => setMenuFerme(false), 260);
      }
      return suivant;
    });
  }, []);
  const fermerRecherche = useCallback((ensuite?: () => void) => {
    setRechFerme(true);
    window.setTimeout(() => {
      setCherche(false);
      setRechFerme(false);
      ensuite?.();
    }, 230);
  }, []);

  const [rubrique, setRubrique] = useState<RubriquePlus | null>(null);

  useEffect(() => {
    let vivant = true;
    fetch("/api/etoiles")
      .then((r) => r.json())
      .then((d: { etoiles?: Etoile[] }) => vivant && setEtoiles(d.etoiles ?? []))
      .catch(() => vivant && setEtoiles([]));
    const p = () => {
      const v = (Object.keys(CHEMIN) as Vue[]).find((k) => CHEMIN[k] === window.location.pathname);
      if (v) setVue(v);
    };
    window.addEventListener("popstate", p);
    return () => {
      vivant = false;
      window.removeEventListener("popstate", p);
    };
  }, [CHEMIN]);

  const aller = useCallback(
    (v: Vue, r: RubriquePlus | null = null, ancre?: string) => {
      setMenu(false);
      if (v === vue) {
        if (r) setRubrique(r);
        if (ancre) document.getElementById(ancre)?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      if (window.location.pathname !== CHEMIN[v]) window.history.pushState(null, "", CHEMIN[v]);
      setVue(v);
      setRubrique(r);
      window.scrollTo({ top: 0 });
      if (ancre) window.setTimeout(() => document.getElementById(ancre)?.scrollIntoView({ behavior: "smooth", block: "center" }), 250);
    },
    [CHEMIN, vue, setMenu],
  );

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCherche((o) => !o);
      }
      if (e.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [setMenu]);

  // les Paramètres (ouverts hors de la page) prennent aussi le style et les polices
  useEffect(() => {
    const h = document.documentElement;
    const cl = ["c34-actif", geist.variable, geistMono.variable];
    h.classList.add(...cl);
    return () => h.classList.remove(...cl);
  }, []);

  // une lueur bleue suit le doigt (ou la souris) sur les cases, et certaines s'inclinent en 3D
  useEffect(() => {
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let penche: HTMLElement | null = null;
    const repos = (el: HTMLElement | null) => {
      if (!el) return;
      el.classList.add("repos");
      el.style.setProperty("--rx", "0deg");
      el.style.setProperty("--ry", "0deg");
    };
    const bouge = (e: PointerEvent) => {
      const cible = e.target instanceof Element ? e.target : null;
      const el = cible?.closest(".c-tile, .c-pt") as HTMLElement | null;
      if (el) {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      const t = cible?.closest(".c-tilt") as HTMLElement | null;
      if (t !== penche) {
        repos(penche);
        penche = t;
      }
      if (t && !calme && !t.classList.contains("grand")) {
        const r = t.getBoundingClientRect();
        t.classList.remove("repos");
        t.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`);
        t.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -9}deg`);
      }
    };
    const sort = () => {
      repos(penche);
      penche = null;
    };
    window.addEventListener("pointermove", bouge, { passive: true });
    window.addEventListener("pointerup", sort, { passive: true });
    document.addEventListener("pointerleave", sort);
    return () => {
      window.removeEventListener("pointermove", bouge);
      window.removeEventListener("pointerup", sort);
      document.removeEventListener("pointerleave", sort);
    };
  }, []);

  // une onde bleue part du doigt sur tout ce qu'on touche
  useEffect(() => {
    const el0 = racine.current;
    if (!el0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const touche = (e: PointerEvent) => {
      const cible = e.target instanceof Element ? (e.target.closest(".c-bt, .c-tile, .c-nv button, .c-tabs button, .c-l, .c-menu-liste > *, .c-rech-liste > button, .c-x, .c-play, .c-pt-btn, .c-sl p, .c-sec-bt") as HTMLElement | null) : null;
      if (!cible) return;
      const r = cible.getBoundingClientRect();
      if (getComputedStyle(cible).position === "static") cible.style.position = "relative";
      cible.style.overflow = "hidden";
      const o = document.createElement("span");
      const d = Math.max(r.width, r.height) * 2.2;
      o.className = "c-onde-clic";
      o.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${d}px;height:${d}px`;
      cible.appendChild(o);
      window.setTimeout(() => o.remove(), 700);
    };
    el0.addEventListener("pointerdown", touche, { passive: true });
    const menuPortes = document.body;
    menuPortes.addEventListener("pointerdown", touche, { passive: true });
    return () => {
      el0.removeEventListener("pointerdown", touche);
      menuPortes.removeEventListener("pointerdown", touche);
    };
  }, []);

  // au défilement : la barre du haut se densifie, la photo de Bienvenue glisse plus lentement
  useEffect(() => {
    let raf = 0;
    const maj = () => {
      raf = 0;
      const y = Math.min(window.scrollY, 600);
      racine.current?.style.setProperty("--sy", String(Math.round(y)));
      racine.current?.classList.toggle("defile", window.scrollY > 8);
    };
    const defile = () => {
      if (!raf) raf = requestAnimationFrame(maj);
    };
    maj();
    window.addEventListener("scroll", defile, { passive: true });
    return () => {
      window.removeEventListener("scroll", defile);
      cancelAnimationFrame(raf);
    };
  }, [vue]);

  // apparition douce de ce qui est sous l'écran, au défilement (pas d'animation entre les pages)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>(".c-main .c-tile, .c-main .c-partie, .c-main .c-table, .c-main .c-titre-sec"));
    const io = new IntersectionObserver(
      (l) =>
        l.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("vu");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px" },
    );
    els.forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add("c-rev");
        io.observe(el);
      }
    });
    return () => io.disconnect();
  }, [vue]);

  const citations = useMemo(() => (etoiles ?? []).filter((e) => e.genre !== "projet" && e.texte?.trim()), [etoiles]);
  const projets = useMemo(() => (etoiles ?? []).filter((e) => e.genre === "projet"), [etoiles]);
  const index = useMemo<Resultat[]>(
    () => [
      { titre: "Étoiles", ou: "Page", vue: "accueil", icone: "star" },
      { titre: "Bienvenue", ou: "Page", vue: "bienvenue", icone: "home" },
      { titre: "Qui suis-je", ou: "Page", vue: "qui", icone: "person" },
      { titre: "Projets", ou: "Page", vue: "projets", icone: "folder" },
      { titre: "La polymathie", ou: "Bienvenue", vue: "bienvenue", ancre: "c-ecoutes", icone: "folder" },
      { titre: "L’autoromantisme", ou: "Bienvenue", vue: "bienvenue", ancre: "c-ecoutes", icone: "folder" },
      { titre: "Le blason des Christen", ou: "Bienvenue", vue: "bienvenue", ancre: "c-blason", icone: "folder" },
      { titre: "Album", ou: "Qui suis-je", vue: "qui", ancre: "c-album", icone: "photo_camera" },
      { titre: "Rapport", ou: "Qui suis-je", vue: "qui", ancre: "c-rapport", icone: "folder" },
      { titre: "Information", ou: "Qui suis-je", vue: "qui", ancre: "c-info", icone: "info" },
      { titre: "Instagram", ou: "Qui suis-je", vue: "qui", ancre: "c-info", icone: "photo_camera" },
      ...RAPPORT.map((l, k) => ({ titre: l, ou: "Qui suis-je · rapport", vue: "qui" as Vue, ancre: `c-ligne-${k}`, icone: "format_quote" as NomIcone })),
      { titre: "Endurreisen", ou: "Projets", vue: "projets", rubrique: "evenements", icone: "calendar_today" },
      { titre: "L’aube", ou: "Projets", vue: "projets", rubrique: "evenements", icone: "calendar_today" },
      { titre: "AakanOS", ou: "Projets · événement", vue: "projets", rubrique: "evenements", icone: "phone_iphone" },
      { titre: "Projets", ou: "Projets", vue: "projets", rubrique: "projets", icone: "star" },
      { titre: "Citations", ou: "Projets", vue: "projets", rubrique: "citations", icone: "format_quote" },
      { titre: "Événements", ou: "Projets", vue: "projets", rubrique: "evenements", icone: "calendar_today" },
      ...(etoiles ?? []).map((e) => ({ titre: (e.titre || e.texte).slice(0, 90), ou: e.genre === "projet" ? "Projets · projet" : "Projets · citation", vue: "projets" as Vue, rubrique: (e.genre === "projet" ? "projets" : "citations") as RubriquePlus, icone: (e.genre === "projet" ? "star" : "format_quote") as NomIcone })),
    ],
    [etoiles],
  );

  return (
    <div ref={racine} className={`c34 ${geist.variable} ${geistMono.variable}`}>
      <header className={`c-sh${cherche && !rechFerme ? " cherche" : ""}${menu ? " menu-ouvert" : ""}`}>
        <button type="button" className="c-sh-nom" onClick={() => aller("accueil")} aria-label="Franck J.H. Christen">
          <Logo className="c-sh-logo" />
          <span className="x-marque">Christen</span>
        </button>
        <Recherche ouvert={cherche} fermant={rechFerme} ouvrir={() => (setMenu(false), setCherche(true))} fermer={() => fermerRecherche()} index={index} choisir={(r) => fermerRecherche(() => aller(r.vue, r.rubrique ?? null, r.ancre))} />
        <span className="c-sh-param">
          <Parametres />
        </span>
        <button type="button" className={`c-sh-ic c-burger${menu ? " ouvert" : ""}`} aria-label={t("Menu")} aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
          <span aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </button>
      </header>

      {menu || menuFerme ? (
        <div className={`c-menu${menuFerme && !menu ? " ferme" : ""}`} onClick={() => setMenu(false)}>
          <nav className="c-menu-liste" onClick={(e) => e.stopPropagation()} aria-label={t("Menu")}>
            {ONGLETS.map((o) => (
              <button key={o.id} type="button" className={vue === o.id ? "on" : ""} onClick={() => aller(o.id)}>
                <span>{t(NOMS[o.id])}</span>
                <Icone nom="chevron_right" />
              </button>
            ))}
            <a href="/test/labo">
              <span>Labo</span>
              <Icone nom="chevron_right" />
            </a>
          </nav>
          <div className="x-avenir" onClick={(e) => e.stopPropagation()}>
            <p className="x-avenir-h">{t("Événements")}</p>
            {[...EVENEMENTS].reverse().map((ev, k) => (
              <button key={ev.id} type="button" className="x-ev" style={{ "--k": k } as CSSProperties} onClick={() => aller("projets", "evenements")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={ev.id === "aube" ? "/explorer/autoromantisme.webp" : "/explorer/polymathie.webp"} alt="" />
                <span>
                  <b>{ev.nom}</b>
                  <small>
                    {new Date(ev.debut).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" })} → {new Date(ev.fin).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" })}
                  </small>
                </span>
                <Icone nom="arrow_forward" />
              </button>
            ))}
            <div className="x-menu-teo">
              <Teo v={vue} />
            </div>
          </div>
        </div>
      ) : null}

      <main className="c-main">
        {vue === "accueil" ? <Accueil aller={aller} chercher={() => setCherche(true)} /> : null}
        {vue === "bienvenue" ? <Bienvenue /> : null}
        {vue === "qui" ? <Qui /> : null}
        {vue === "projets" ? <Projets citations={citations} projets={projets} charge={etoiles === null} rubrique={rubrique} setRubrique={setRubrique} /> : null}
        <footer className="c-pied">
          <span>Franck J.H. Christen © 2026</span>
          <a href="/test/labo">Labo</a>
          <span>Odyssée 0.5</span>
        </footer>
      </main>


    </div>
  );
}

/* ============================== RECHERCHE QUI S'ÉTIRE ============================== */

/** La loupe du haut s'étire en barre ; les résultats tombent dessous, un à un. */
function Recherche({ ouvert, fermant, ouvrir, fermer, index, choisir }: { ouvert: boolean; fermant: boolean; ouvrir: () => void; fermer: () => void; index: Resultat[]; choisir: (r: Resultat) => void }) {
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
    const id = window.setTimeout(() => ref.current?.focus(), 220);
    return () => window.clearTimeout(id);
  }, [ouvert]);
  const fini = () => {
    fermer();
    window.setTimeout(() => (setQ(""), setSel(0)), 260);
  };
  const etat = ouvert ? (fermant ? " ferme" : " on") : "";
  return (
    <>
      <div className={`c-rech${etat}`}>
        <button type="button" className="c-rech-loupe" aria-label={t("Rechercher")} onClick={() => (ouvert ? ref.current?.focus() : ouvrir())}>
          <Icone nom="search" />
        </button>
        <input
          ref={ref}
          value={q}
          tabIndex={ouvert ? 0 : -1}
          aria-hidden={!ouvert}
          onChange={(e) => (setQ(e.target.value), setSel(0))}
          placeholder={t("Une page, un mot, une citation…")}
          onKeyDown={(e) => {
            if (e.key === "Escape") fini();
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
        {q ? (
          <button type="button" className="c-rech-eff" onClick={() => (setQ(""), ref.current?.focus())} aria-label={t("Effacer")}>
            <Icone nom="backspace" />
          </button>
        ) : null}
        <button type="button" className="c-rech-x" tabIndex={ouvert ? 0 : -1} onClick={fini} aria-label={t("Fermer")}>
          <Icone nom="close" />
        </button>
      </div>
      {ouvert ? (
        <div className={`c-rech-fond${fermant ? " ferme" : ""}`} onClick={fini}>
          <div className="c-rech-res" onClick={(e) => e.stopPropagation()}>
            <i className="c-trait" aria-hidden="true" />
            <div className="c-rech-teo" aria-hidden="true">
              <Teodor humeur={!q.trim() ? "joie" : res.length ? "curieux" : "non"} ouverture={false} />
            </div>
            <small className="c-lab">{q.trim() ? `${res.length} ${t("résultat(s)")}` : t("Suggestions")}</small>
            <div className="c-rech-liste" key={q.trim() ? "r" : "s"}>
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
            </div>
            {q.trim() && res.length === 0 ? <p className="c-rien">{t("Teodor n’a rien trouvé.")}</p> : null}
          </div>
        </div>
      ) : null}
    </>
  );
}

/* ============================== ÉTOILES (accueil) ============================== */

function Accueil({ aller, chercher }: { aller: (v: Vue) => void; chercher: () => void }) {
  const t = useTraduire();
  const [ouvert, setOuvert] = useState<Vue | null>(null);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOuvert(null);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  const p = ouvert ? pageDe(ouvert) : null;
  const numero = p ? PAGES_PLUS.indexOf(p) : 0;
  return (
    <section className={`c-accueil${ouvert ? " ouvert" : ""}`}>
      <Hero
        video="/media/franck.mp4"
        img="/media/franck-poster.jpg"
        date={`${t("Né en 2007")} — ${t("Polymathe")}`}
        titre={
          <>
            <span className="c-mot" style={{ "--m": 0 } as CSSProperties}>Franck J.H.</span> <span className="c-mot" style={{ "--m": 1 } as CSSProperties}>Christen</span>
          </>
        }
        bouton={t("Entrer")}
        onBouton={() => aller("bienvenue")}
      />
      <Hero img="/media/franck-enfant-1500.webp" date={`01 — ${t("Franck J.H. Christen, en un regard.")}`} titre={t("Bienvenue")} bouton={t("Découvrir")} onBouton={() => aller("bienvenue")} />
      <Hero img="/media/franck.jpg" date={`02 — « ${t("Je suis né différent.")} »`} titre={t("Qui suis-je")} bouton={t("Lire")} onBouton={() => aller("qui")} />
      <Hero img="/explorer/autoromantisme.webp" date="3 déc. 2026 — 3 juin 2027" titre={t("Projets")} bouton={t("Voir")} onBouton={() => aller("projets")} />

      <div className="x-section c-pad">
        <p className="x-date">04 — {t("La constellation")}</p>
        <div className="x-section-h">
          <h2 className="x-titre x-titre-s">{t("Constellation")}</h2>
          <Teo v="accueil" className="c-ti-teo" />
        </div>
      </div>
      <div className="c-ciel-carte" onClick={() => setOuvert(null)}>
        <span className="c-fig">FIG. 01 — {t("Constellation").toUpperCase()}</span>
        <span className="c-coord">RA 17h42 · DEC −23°</span>
        <div className="c-ciel">
          <svg className="c-ciel-traits" viewBox="27.2 17.6 140.9 158.9" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="c-ciel-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#fff" />
                <stop offset="1" stopColor="#5b9bff" />
              </linearGradient>
            </defs>
            <path className="fond" d={LIGNE} pathLength={1} />
            <path className="lueur" d={LIGNE} pathLength={1} />
          </svg>
          {ETOILES.map(([x, y], k) => {
            const pg = PAGES_PLUS.find((z) => z.etoile === k);
            const style = { left: `${x * 100}%`, top: `${y * 100}%`, "--k": k } as CSSProperties;
            if (pg)
              return (
                <button
                  key={k}
                  type="button"
                  className={`c-et nav k${k}${ouvert === pg.id ? " ici" : ""}${ouvert && ouvert !== pg.id ? " eteint" : ""}`}
                  style={style}
                  onClick={(e) => {
                    e.stopPropagation();
                    setOuvert(ouvert === pg.id ? null : pg.id);
                  }}
                  aria-label={t(pg.nom)}
                >
                  <i />
                  <em>{t(pg.nom)}</em>
                </button>
              );
            if (k === 3)
              return (
                <button
                  key={k}
                  type="button"
                  className={`c-et nav k3${ouvert ? " eteint" : ""}`}
                  style={style}
                  onClick={(e) => {
                    e.stopPropagation();
                    chercher();
                  }}
                  aria-label={t("Rechercher")}
                >
                  <i />
                  <em>{t("Rechercher")}</em>
                </button>
              );
            return (
              <span key={k} className={`c-et deco${ouvert ? " eteint" : ""}`} style={style} aria-hidden="true">
                <i />
              </span>
            );
          })}
        </div>
        {!ouvert ? <p className="c-indice">{t("Touche une étoile")}</p> : null}
      </div>
      <p className="c-legende c-pad">{t("Chaque étoile est une page. Touche-la pour voir ce qu’elle contient, puis entre.")}</p>

      {p ? (
        <div className="c-ap" key={p.id} role="dialog" aria-label={t(p.nom)}>
          <i className="c-trait" aria-hidden="true" />
          <div className="c-ap-h">
            <Teo v={p.id} className="c-ap-teo" />
            <div>
              <small>
                0{numero} · {t("Page")}
              </small>
              <b>{t(p.nom)}</b>
            </div>
            <button type="button" className="c-x" onClick={() => setOuvert(null)} aria-label={t("Fermer")}>
              <Icone nom="close" />
            </button>
          </div>
          <q className="c-q">{t(p.accroche).replace(/^[«“„”]\s*|\s*[»”“]$/g, "")}</q>
          <p className="c-lab">{t("Dans cette page")}</p>
          <div className="c-sl">
            {p.contenu.map((c, k) => (
              <p key={c}>
                <i>0{k + 1}</i>
                <span>{t(c)}</span>
              </p>
            ))}
          </div>
          <button type="button" className="c-bt c-pri" onClick={() => aller(p.id)}>
            <span>{t("Entrer")}</span>
            <Icone nom="arrow_forward" />
          </button>
        </div>
      ) : null}
    </section>
  );
}

/* ============================== BIENVENUE ============================== */

function Bienvenue() {
  const t = useTraduire();
  const [blason, setBlason] = useState(false);
  const [note, setNote] = useState(true);
  return (
    <section className="c-page">
      <Hero img="/media/franck-enfant-1500.webp" date={`01 — ${t("Franck J.H. Christen, en un regard.")}`} titre={t("Bienvenue")} bouton={t("À écouter")} onBouton={() => versAncre("c-ecoutes")} haut />
      <div className="c-pad">
        <div className="c-tags">
          <span className="c-tag o">{t("Polymathe")}</span>
          <span className="c-tag">{t("Autoromantique")}</span>
          <span className="c-tag">TTHPI</span>
          <span className="c-tag">{t("Né en 2007")}</span>
        </div>
        <div className="c-grid2" id="c-blason">
          <button type="button" className="c-tile c-t2 c-tilt" onClick={() => setBlason(true)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/blason-christen.jpg" alt={t("Blason des Christen")} />
            <p className="c-lab">{t("Le blason")}</p>
            <b>Christen</b>
          </button>
          <div className="c-tile c-t2 c-tilt">
            <span className="c-mini-ciel">
              <Logo anime />
            </span>
            <p className="c-lab">{t("La constellation")}</p>
            <b>9 {t("étoiles")}</b>
          </div>
        </div>
        <p className="c-lab c-titre-sec" id="c-ecoutes">
          02 — {t("À écouter")}
        </p>
        {ECOUTES.map((e) => (
          <Ecoute key={e.id} e={e} />
        ))}
        {note ? (
          <div className="c-note">
            <Teo v="bienvenue" className="c-note-teo" />
            <div>
              <b>Teodor</b>
              <p>{t("Touche le blason pour l’agrandir.")}</p>
            </div>
            <button type="button" className="c-x c-x-nu" onClick={() => setNote(false)} aria-label={t("Fermer")}>
              <Icone nom="close" />
            </button>
          </div>
        ) : null}
      </div>
      {blason ? (
        <div className="c-voir" onClick={() => setBlason(false)} role="dialog" aria-label={t("Blason des Christen")}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/blason-christen.jpg" alt={t("Blason des Christen")} />
          <p className="c-lab">{t("Le blason des Christen")}</p>
        </div>
      ) : null}
    </section>
  );
}

/** Une écoute : image, lecture / pause, barre que l'on touche, temps, transcription. */
function Ecoute({ e }: { e: (typeof ECOUTES)[number] }) {
  const t = useTraduire();
  const { locale } = useLocale();
  const langue: LangueTranscription = locale === "de" || locale === "sv" || locale === "br" ? locale : "fr";
  const ref = useRef<HTMLAudioElement>(null);
  const [lit, setLit] = useState(false);
  const [pos, setPos] = useState(0);
  const [duree, setDuree] = useState(0);
  const [texte, setTexte] = useState(false);
  const basculer = () => {
    const a = ref.current;
    if (!a) return;
    if (a.paused) {
      document.querySelectorAll<HTMLAudioElement>("audio.c-son").forEach((x) => x !== a && x.pause());
      void a.play().catch(() => {});
    } else a.pause();
  };
  return (
    <div className={`c-tile c-audio${lit ? " lit" : ""}`}>
      <audio
        ref={ref}
        className="c-son"
        src={e.audio}
        preload="metadata"
        onPlay={() => setLit(true)}
        onPause={() => setLit(false)}
        onEnded={() => setLit(false)}
        onTimeUpdate={(x) => setPos(x.currentTarget.currentTime)}
        onLoadedMetadata={(x) => setDuree(x.currentTarget.duration)}
      />
      <div className="c-audio-l">
        <button type="button" className="c-play" onClick={basculer} aria-label={lit ? t("Pause") : t("Lecture")}>
          <Icone nom={lit ? "pause" : "play_arrow"} />
        </button>
        <div className="c-audio-txt">
          <p className="c-lab">
            {t("À écouter")} · {minutes(lit || pos ? pos : duree)}
          </p>
          <b>{t(e.titre)}</b>
          <div
            className="c-pb"
            role="slider"
            aria-label={t("Position")}
            aria-valuemin={0}
            aria-valuemax={Math.round(duree)}
            aria-valuenow={Math.round(pos)}
            tabIndex={0}
            onClick={(x) => {
              const r = x.currentTarget.getBoundingClientRect();
              const a = ref.current;
              if (a && duree) a.currentTime = ((x.clientX - r.left) / r.width) * duree;
            }}
          >
            <i style={{ width: `${duree ? (pos / duree) * 100 : 0}%` }} />
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="c-audio-img" src={e.image} alt="" />
      </div>
      <p className="c-audio-desc">{t(e.texte)}</p>
      <div className="c-audio-bas">
        <small>{e.legende}</small>
        <button type="button" className="c-lien" onClick={() => setTexte((x) => !x)}>
          {t("Transcription")}
          <Icone nom={texte ? "expand_less" : "expand_more"} />
        </button>
      </div>
      {texte ? (
        <div className="c-transcription" lang={langue} translate="no">
          {TRANSCRIPTIONS[e.id][langue].map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ============================== QUI SUIS-JE ============================== */

type Filtre = "tout" | "texte" | "medias" | "infos";

function Surligne({ texte, q }: { texte: string; q: string }) {
  const m = norm(q.trim());
  if (!m) return <>{texte}</>;
  const i = norm(texte).indexOf(m);
  if (i < 0) return <>{texte}</>;
  return (
    <>
      {texte.slice(0, i)}
      <mark>{texte.slice(i, i + m.length)}</mark>
      {texte.slice(i + m.length)}
    </>
  );
}

function Qui() {
  const t = useTraduire();
  const [filtre, setFiltre] = useState<Filtre>("tout");
  const [q, setQ] = useState("");
  const [partie, setPartie] = useState(0);
  const refs = useRef<(HTMLElement | null)[]>([]);
  const m = norm(q.trim());
  const visible = (l: string) => !m || norm(t(l)).includes(m) || norm(l).includes(m);
  const montre = (f: Filtre) => filtre === "tout" || filtre === f;
  useEffect(() => {
    const io = new IntersectionObserver((l) => l.forEach((e) => e.isIntersecting && setPartie(Number((e.target as HTMLElement).dataset.p))), { rootMargin: "-35% 0px -55% 0px" });
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, [filtre, q]);
  const filtres: [Filtre, string][] = [
    ["tout", "Tout"],
    ["texte", "Texte"],
    ["medias", "Médias"],
    ["infos", "Infos"],
  ];
  const nb = RAPPORT.filter(visible).length;
  return (
    <section className="c-page">
      <Hero img="/media/franck.jpg" date={`02 — « ${t("Je suis né différent.")} »`} titre={t("Qui suis-je")} bouton={t("Lire")} onBouton={() => versAncre("c-lire")} haut>
        <Teo v="qui" className="x-hero-teo" />
      </Hero>
      <div className="c-outils" id="c-lire">
        <div className="c-tabs" role="tablist" style={{ "--i": filtres.findIndex((f) => f[0] === filtre) } as CSSProperties}>
          <i className="c-tabs-barre" aria-hidden="true" />
          {filtres.map(([f, n]) => (
            <button key={f} type="button" role="tab" aria-selected={filtre === f} className={filtre === f ? "on" : ""} onClick={() => setFiltre(f)}>
              {t(n)}
            </button>
          ))}
        </div>
        <label className="c-champ">
          <Icone nom="search" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Chercher dans la page")} />
          {q ? (
            <button type="button" onClick={() => setQ("")} aria-label={t("Effacer")}>
              <Icone nom="close" />
            </button>
          ) : (
            <kbd>⌘K</kbd>
          )}
        </label>
        {montre("texte") ? (
          <nav className="c-prog" aria-label={t("Sommaire")}>
            {PARTIES.map((pt, k) => (
              <button key={pt.nom} type="button" className={k < partie ? "on" : k === partie ? "cur" : ""} onClick={() => document.getElementById(`c-partie-${k}`)?.scrollIntoView({ behavior: "smooth", block: "center" })}>
                <i>{k < partie ? <Icone nom="check" /> : null}</i>
                <span>{t(pt.nom)}</span>
              </button>
            ))}
          </nav>
        ) : null}
      </div>

      <div className="c-pad">
        {montre("medias") && !m ? <Album /> : null}

        {montre("texte") ? (
          <div id="c-rapport" className="c-rapport">
            {PARTIES.map((pt, k) => {
              const lignes = pt.lignes.filter((i) => visible(RAPPORT[i]!));
              if (!lignes.length) return null;
              return (
                <div key={pt.nom} id={`c-partie-${k}`} data-p={k} ref={(el) => void (refs.current[k] = el)} className="c-partie">
                  <p className="c-sec">
                    <i>0{k + 1}</i>
                    {t(pt.nom)}
                  </p>
                  {lignes.map((i) => (
                    <p key={i} id={`c-ligne-${i}`} className={`c-txt${i === 5 ? " q" : ""}`}>
                      <Surligne texte={t(RAPPORT[i]!)} q={q} />
                    </p>
                  ))}
                </div>
              );
            })}
            {nb === 0 ? <p className="c-rien">{t("Aucune phrase ne correspond.")}</p> : null}
          </div>
        ) : null}

        {montre("infos") && (!m || norm(t("Information Instagram")).includes(m)) ? (
          <div id="c-info" className="c-tile c-info">
            <p className="c-lab">{t("Information")}</p>
            <p className="c-txt">{t("Ici, des vocaux, vidéos, photos, textes et fichiers seront partagés sur cette page. Suivez le compte Instagram de Franck et peut-être serez-vous averti des nouveautés.")}</p>
            <a className="c-bt c-sec-bt" href="https://www.instagram.com/fjhchristenhmbk/" target="_blank" rel="noopener noreferrer">
              <span>
                <Icone nom="photo_camera" /> @fjhchristenhmbk
              </span>
              <Icone nom="arrow_forward" />
            </a>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** La vidéo et la photo de Qui suis-je. */
function Album() {
  const t = useTraduire();
  const [k, setK] = useState(0);
  const [lit, setLit] = useState(true);
  const [muet, setMuet] = useState(true);
  const [duree, setDuree] = useState(0);
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    if (lit) void el.play().catch(() => setLit(false));
    else el.pause();
  }, [lit, k]);
  return (
    <div className="c-vid" id="c-album">
      {k === 0 ? (
        <video ref={v} src="/media/franck.mp4" poster="/media/franck-poster.jpg" autoPlay loop playsInline muted={muet} onLoadedMetadata={(e) => setDuree(e.currentTarget.duration)} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/media/franck.jpg" alt="Franck J.H. Christen" />
      )}
      <div className="c-vid-seg" style={{ "--i": k } as CSSProperties}>
        <button type="button" className={k === 0 ? "on" : ""} onClick={() => setK(0)}>
          {t("Vidéo")}
        </button>
        <button type="button" className={k === 1 ? "on" : ""} onClick={() => setK(1)}>
          {t("Photo")}
        </button>
      </div>
      {k === 0 ? (
        <>
          <button type="button" className="c-play" onClick={() => setLit((x) => !x)} aria-label={lit ? t("Pause") : t("Lecture")}>
            <Icone nom={lit ? "pause" : "play_arrow"} />
          </button>
          <button type="button" className="c-son-bt" onClick={() => setMuet((x) => !x)} aria-label={muet ? t("Activer le son") : t("Couper le son")}>
            <Icone nom={muet ? "volume_off" : "volume_up"} />
          </button>
          <span className="c-dur">{duree ? `00:${deux(duree)}` : "--:--"}</span>
        </>
      ) : null}
    </div>
  );
}

/* ============================== PROJETS ============================== */

/** Un texte qui se « décode » : des signes aléatoires qui se fixent un à un. */
const SIGNES = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#/%&";
function Decode({ texte, duree = 600 }: { texte: string; duree?: number }) {
  const [vu, setVu] = useState(texte);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const debut = performance.now();
    const pas = (n: number) => {
      const p = Math.min(1, (n - debut) / duree);
      const fixe = Math.floor(p * texte.length);
      setVu(texte.slice(0, fixe) + texte.slice(fixe).replace(/[^\s]/g, () => SIGNES[Math.floor(Math.random() * SIGNES.length)]!));
      if (p < 1) raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [texte, duree]);
  return <>{vu}</>;
}

/** Un nombre qui compte jusqu'à sa valeur. */
function Compteur({ valeur, delai = 0 }: { valeur: number; delai?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0;
    const id = window.setTimeout(() => {
      const debut = performance.now();
      const pas = (x: number) => {
        const p = Math.min(1, (x - debut) / 900);
        setN(Math.round(valeur * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(pas);
      };
      raf = requestAnimationFrame(pas);
    }, delai);
    return () => {
      window.clearTimeout(id);
      cancelAnimationFrame(raf);
    };
  }, [valeur, delai]);
  return <>{deux(n)}</>;
}

const OUVERTURE = EVENEMENTS[0].fin;
const AUBE = EVENEMENTS[1];
function decompte(t: number | null, cible: number) {
  const r = Math.max(0, t == null ? 0 : cible - t) / 1000;
  return { j: r / 86400, h: (r % 86400) / 3600, m: (r % 3600) / 60, s: r % 60, fini: t != null && t >= cible };
}
const compteTexte = (t: number | null, cible: number) => {
  const c = decompte(t, cible);
  return c.fini ? "Terminé" : `${deux(c.j)}j ${deux(c.h)}h ${deux(c.m)}m ${deux(c.s)}s`;
};

function Projets({ citations, projets, charge, rubrique, setRubrique }: { citations: Etoile[]; projets: Etoile[]; charge: boolean; rubrique: RubriquePlus | null; setRubrique: (r: RubriquePlus | null) => void }) {
  const t = useTraduire();
  const maintenant = useMaintenant();
  const n = maintenant ?? EVENEMENTS[0].debut;
  const actif = EVENEMENTS.find((e) => n < e.fin) ?? null;
  const reste = actif ? Math.max(0, (n < actif.debut ? actif.debut : actif.fin) - n) / 1000 : 0;
  const avance = actif ? Math.min(1, Math.max(0, (n - actif.debut) / (actif.fin - actif.debut))) : 1;
  const jour = (ms: number) => new Date(ms).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Paris" });
  return (
    <section className="c-page">
      <Hero img="/explorer/autoromantisme.webp" date={`03 — « ${t("Ce qui se construit.")} »`} titre={t("Projets")} bouton={t("Voir")} onBouton={() => versAncre("c-suite")} haut>
        <Teo v="projets" className="x-hero-teo" />
      </Hero>

      <div className="c-pad" id="c-suite">
        {actif ? (
          <div className="c-tile c-cpt">
            <i className="c-trait" aria-hidden="true" />
            <div className="c-cpt-h">
              <p className="c-lab">
                {t(n < actif.debut ? "Bientôt" : "En cours")} · {actif.nom}
              </p>
              <span className="c-tag o">{t(n < actif.debut ? "À venir" : "Actif")}</span>
            </div>
            <div className="c-chif">
              {[
                [reste / 86400, "jours"],
                [(reste % 86400) / 3600, "heures"],
                [(reste % 3600) / 60, "min"],
                [reste % 60, "sec"],
              ].map(([v, l]) => (
                <div key={l as string}>
                  <b key={maintenant ? deux(v as number) : "-"}>{maintenant ? deux(v as number) : "--"}</b>
                  <small>{t(l as string)}</small>
                </div>
              ))}
            </div>
            <div className="c-pb">
              <i style={{ width: `${Math.max(1.5, avance * 100)}%` }} />
            </div>
            <p className="c-mini">
              {jour(actif.debut)} → {jour(actif.fin)} · {Math.round(avance * 100)} %
            </p>
          </div>
        ) : null}

        <Tuiles t={maintenant} citations={citations} projets={projets} charge={charge} sel={rubrique} setSel={setRubrique} />
      </div>
    </section>
  );
}

/** Les trois tuiles : elles se retournent toutes seules ; touchée, une tuile s'agrandit et s'ouvre. */
function Tuiles({ t, citations, projets, charge, sel, setSel }: { t: number | null; citations: Etoile[]; projets: Etoile[]; charge: boolean; sel: RubriquePlus | null; setSel: (r: RubriquePlus | null) => void }) {
  const tr = useTraduire();
  const [face, setFace] = useState(0);
  const boite = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const id = window.setInterval(() => setFace((f) => f + 1), 5000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    if (sel) window.setTimeout(() => boite.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  }, [sel]);
  const finis = t == null ? 0 : EVENEMENTS.filter((e) => t >= e.fin).length + 1;
  const etat = (r: RubriquePlus) => (sel === r ? " grand" : sel ? " reduit" : "");
  const dedans = (r: RubriquePlus) => (
    <div className="c-pt-dedans">
      <button type="button" className="c-x c-pt-fermer" aria-label={tr("Revenir aux tuiles")} onClick={() => setSel(null)}>
        <Icone nom="close" />
      </button>
      <Interieur t={t} rubrique={r} citations={citations} projets={projets} />
    </div>
  );
  const tuile = (r: RubriquePlus, k: number, contenu: ReactNode, aire: string) => (
    <div className={`c-pt c-tilt c-pt-${r}${etat(r)}${face % 3 === k + 1 && !sel && r !== "evenements" ? " retourne" : ""}`} style={{ gridArea: aire, "--k": k } as CSSProperties}>
      <i className="c-pt-fond" aria-hidden="true" />
      {sel === r ? (
        dedans(r)
      ) : (
        <button type="button" className="c-pt-btn" onClick={() => setSel(r)} aria-label={tr(r === "citations" ? "Citations" : r === "projets" ? "Projets" : "Événements")}>
          {contenu}
        </button>
      )}
    </div>
  );
  return (
    <div className="c-tuiles" ref={boite}>
      <p className="c-lab c-titre-sec">{"// "}{tr("Sélection de mission")}</p>
      {charge ? <div className="c-chargement" aria-label={tr("Chargement…")} /> : null}
      <div className={`c-pts sel-${sel ?? "aucun"}`}>
        {tuile(
          "citations",
          0,
          <div className="c-pt-int">
            <div className="c-pt-face">
              <small>{"// "}{tr("Interceptions")}</small>
              <span className="c-pt-n">
                <Compteur valeur={citations.length} delai={200} />
              </span>
              <b>{tr("Citations")}</b>
            </div>
            <div className="c-pt-face dos">
              <small>{"// "}{tr("Dernière")}</small>
              <q>{citations[0]?.texte ?? "—"}</q>
            </div>
          </div>,
          "a",
        )}
        {tuile(
          "projets",
          1,
          <div className="c-pt-int">
            <div className="c-pt-face">
              <small>{"// "}{tr("Missions")}</small>
              <span className="c-pt-n">
                <Compteur valeur={projets.length} delai={300} />
              </span>
              <b>{tr("Projets")}</b>
            </div>
            <div className="c-pt-face dos">
              <small>{"// "}{tr("Dernier")}</small>
              <q>{projets[0] ? projets[0].titre || projets[0].texte : "—"}</q>
            </div>
          </div>,
          "b",
        )}
        {tuile(
          "evenements",
          2,
          <>
            <small>{"// "}{tr("Opérations")}</small>
            <span className="c-pt-ligne">
              <span className="c-pt-n">
                <Compteur valeur={finis} delai={400} />
              </span>
              <b>{tr("Événements")}</b>
            </span>
            <em>
              {AUBE.nom} · {compteTexte(t, t != null && t >= AUBE.debut ? AUBE.fin : AUBE.debut)}
            </em>
          </>,
          "c",
        )}
      </div>
    </div>
  );
}

type Element = { id: string; titre: string; texte: string; date?: string; auteur?: string; medias?: Media[]; coeurs?: number; compte?: { cible: number; avant: string }; hanck?: boolean; dossiers?: string[] };

function Interieur({ t, rubrique, citations, projets }: { t: number | null; rubrique: RubriquePlus; citations: Etoile[]; projets: Etoile[] }) {
  const tr = useTraduire();
  const [sel, setSel] = useState(0);
  const [ouvert, setOuvert] = useState<number | null>(null);
  const elements: Element[] =
    rubrique === "citations"
      ? citations.map((c) => ({ id: c.id, titre: c.texte, texte: c.texte, date: c.date, auteur: c.auteur, medias: c.medias, coeurs: c.coeurs }))
      : rubrique === "projets"
        ? projets.map((p) => ({ id: p.id, titre: p.titre || p.texte, texte: p.texte, date: p.date, medias: p.medias, coeurs: p.coeurs }))
        : [
            { id: "endu", titre: "Endurreisen", texte: "Le compte à rebours de l’ouverture des projets.", date: "01.12.2026", compte: { cible: OUVERTURE, avant: "Ouverture dans" } },
            {
              id: "aube",
              titre: "L’Aube",
              texte: "Six mois, du 3 décembre 2026 au 3 juin 2027.",
              date: "03.12.2026 → 03.06.2027",
              compte: t != null && t >= AUBE.debut ? { cible: AUBE.fin, avant: "Fin dans" } : { cible: AUBE.debut, avant: "Début dans" },
            },
            {
              id: "aakanos",
              titre: "AakanOS",
              texte:
                "Du 24 au 28 novembre 2026, un téléphone entier a vécu caché dans ce site. Il avait son propre système, son réseau, ses habitants, ses secrets… et un code pour l’allumer, dissimulé quelque part sous vos yeux. Ceux qui l’ont trouvé savent ce qu’il y avait dedans. Les autres ne le sauront jamais : il a été effacé, et il ne reviendra pas.",
              date: "24.11 → 28.11.2026",
              hanck: true,
              dossiers: ["Mises à jour", "Version du site · Odyssée 0.2", "Easter egg"],
            },
          ];
  const titre = rubrique === "citations" ? "Citations" : rubrique === "projets" ? "Projets" : "Événements";
  const icone: NomIcone = rubrique === "citations" ? "format_quote" : rubrique === "projets" ? "star" : "schedule";
  const actif = ouvert ?? sel;
  const e = elements[actif];
  return (
    <div className="c-int-page">
      <small className="c-lab">{`// ${deux(elements.length)} ${tr(rubrique === "citations" ? "Interceptions" : rubrique === "projets" ? "Missions" : "Opérations")}`}</small>
      <h2 className="c-int-titre">
        <Decode texte={tr(titre)} duree={500} />
      </h2>
      <div className="c-int-liste">
        {elements.length === 0 ? <p className="c-rien">{tr("Aucun élément pour l’instant.")}</p> : null}
        {elements.map((x, k) => (
          <button
            key={x.id}
            type="button"
            className={`c-l${actif === k ? " sel" : ""}${ouvert !== null && ouvert !== k ? " estompe" : ""}`}
            style={{ "--k": k } as CSSProperties}
            onMouseEnter={() => ouvert === null && setSel(k)}
            onClick={(ev) => {
              setSel(k);
              setOuvert(ouvert === k ? null : k);
              ev.currentTarget.closest(".c-pt-dedans")?.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <i>{deux(k + 1)}</i>
            <span className="c-l-ic">
              <Icone nom={icone} />
            </span>
            <span className="c-l-nom">{x.titre.length > 60 ? `${x.titre.slice(0, 58)}…` : tr(x.titre)}</span>
            {x.date ? <em>{x.date.slice(0, 10)}</em> : null}
          </button>
        ))}
      </div>
      {e ? (
        <div className="c-detail" key={`${e.id}-${ouvert === null ? "a" : "o"}`}>
          <i className="c-trait" aria-hidden="true" />
          <small className="c-lab">{`// ${deux(actif + 1)} · ${tr(titre)}`}</small>
          {rubrique === "citations" ? (
            <blockquote className="c-cit">« {e.texte} »</blockquote>
          ) : (
            <h3>
              <Decode texte={tr(e.titre)} duree={500} />
            </h3>
          )}
          {e.dossiers ? (
            <div className="c-dossiers">
              {e.dossiers.map((d) => (
                <span key={d}>
                  <Icone nom="folder" /> {tr(d)}
                </span>
              ))}
            </div>
          ) : null}
          {e.hanck ? (
            <div className="c-hanck">
              <HanckTerrain />
            </div>
          ) : null}
          {e.medias?.length ? (
            <div className="c-medias">
              {e.medias.slice(0, 4).map((m) =>
                m.kind === "photo" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={m.id} src={`/api/media/${m.id}`} alt="" />
                ) : m.kind === "video" ? (
                  <video key={m.id} src={`/api/media/${m.id}`} controls playsInline />
                ) : m.kind === "audio" ? (
                  <audio key={m.id} src={`/api/media/${m.id}`} controls />
                ) : (
                  <a key={m.id} href={`/api/media/${m.id}`} className="c-fichier">
                    <Icone nom="edit" /> {m.nom}
                  </a>
                ),
              )}
            </div>
          ) : null}
          {rubrique !== "citations" && e.texte && e.texte !== e.titre ? <p className="c-txt">{tr(e.texte)}</p> : null}
          {e.compte ? (
            <p className="c-compte">
              {tr(e.compte.avant)} <b>{compteTexte(t, e.compte.cible)}</b>
            </p>
          ) : null}
          <div className="c-meta">
            {e.auteur ? (
              <span>
                <small>{tr("Auteur")}</small>
                {e.auteur}
              </span>
            ) : null}
            {e.date ? (
              <span>
                <small>{tr("Date")}</small>
                {e.date}
              </span>
            ) : null}
            {e.medias?.length ? (
              <span>
                <small>{tr("Médias")}</small>
                {e.medias.length}
              </span>
            ) : null}
            {typeof e.coeurs === "number" ? (
              <span>
                <small>♥</small>
                {e.coeurs}
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
