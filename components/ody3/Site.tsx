"use client";

/**
 * Odyssée 0.3 (site test) : la coque commune à toutes les pages.
 * Démarrage + bienvenue, barre du haut qui se cache, barre du bas en verre liquide, menu plein écran,
 * recherche (loupe qui s'étire + palette + surlignage), réglages en tiroir, annonces de Teodor,
 * transitions de page, barre de chargement, retour en haut, pied de page.
 */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icone, type NomIcone } from "@/components/Icone";
import { LocaleProvider, useLocale, useTraduire, type LocaleName } from "@/components/Locale";
import { Logo } from "@/components/Logo";
import { LogoOdyssee } from "@/components/LogoOdyssee";
import { PanneauMentions, Parametres } from "@/components/Parametres";
import { GrandPied, LangueQuiTourne } from "@/components/labo/Labo6";
import "@/components/teodor/teodor.css";
import "@/components/labo/labo.css";
import "./ody3site.css";

export const BASE = "/test";

/* ---------------- les pages ---------------- */
export type IdPage = "start" | "wer" | "projekte" | "himmel" | "system";
export const PAGES: { id: IdPage; nom: string; href: string; icone: NomIcone }[] = [
  { id: "start", nom: "Start", href: BASE, icone: "home" },
  { id: "wer", nom: "Wer bin ich", href: `${BASE}/qui-suis-je`, icone: "person" },
  { id: "projekte", nom: "Projekte", href: `${BASE}/projets`, icone: "star" },
  { id: "himmel", nom: "Himmel", href: `${BASE}/himmel`, icone: "lightbulb" },
  { id: "system", nom: "System", href: `${BASE}/system`, icone: "settings" },
];

/* ---------------- préférences (gardées sur l'appareil) ---------------- */
export type Prefs = { intro: boolean; annonces: boolean; decembre: boolean; calme: boolean; ordre: IdPage[] };
const PREFS_DEF: Prefs = { intro: true, annonces: true, decembre: true, calme: false, ordre: PAGES.map((p) => p.id) };
const CLE_PREFS = "o3-prefs";

type Annonce = { id: number; titre: string; texte: string; icone: NomIcone };
type Ctx = {
  prefs: Prefs;
  majPrefs: (p: Partial<Prefs>) => void;
  annoncer: (a: Omit<Annonce, "id">) => void;
  ouvrirReglages: () => void;
  ouvrirMentions: () => void;
};
const SiteCtx = createContext<Ctx | null>(null);
export const useSite = () => useContext(SiteCtx)!;

function lirePrefs(): Prefs {
  try {
    const v = JSON.parse(window.localStorage.getItem(CLE_PREFS) ?? "{}") as Partial<Prefs>;
    const ordre = Array.isArray(v.ordre) && v.ordre.length === PAGES.length && PAGES.every((p) => v.ordre!.includes(p.id)) ? v.ordre : PREFS_DEF.ordre;
    return { ...PREFS_DEF, ...v, ordre };
  } catch {
    return PREFS_DEF;
  }
}

/* ---------------- apparitions (113, 114, 116, 117, 118) ---------------- */
export function Apparait({ type = "fondu", children, className = "" }: { type?: "fondu" | "zoom" | "cascade" | "rot3d"; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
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
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`o3-app ${type}${vu ? " vu" : ""} ${className}`}>
      {children}
    </div>
  );
}

/** Titre de section : petit repère, puis un titre dont les lettres se déplient (118). */
export function Titre({ repere, children }: { repere: string; children: string }) {
  const t = useTraduire();
  const texte = t(children);
  return (
    <Apparait className="o3-titre">
      <small>{repere}</small>
      <h2 aria-label={texte} translate="no">
        {[...texte].map((c, k) => (
          <span key={k} aria-hidden="true" style={{ "--k": k } as CSSProperties}>
            {c === " " ? " " : c}
          </span>
        ))}
      </h2>
    </Apparait>
  );
}

/** Bouton « Suivant » qui se remplit de bleu (47). */
export function Suivant({ vers }: { vers: IdPage }) {
  const p = PAGES.find((x) => x.id === vers)!;
  return (
    <Apparait className="o3-sec">
      <Link href={p.href} className="o3-suivant lb-remplit">
        <small>{"// WEITER"}</small>
        <b>{p.nom}</b>
        <Icone nom="chevron_right" />
      </Link>
    </Apparait>
  );
}

/* ---------------- démarrage + bienvenue (181, 220) ---------------- */
const BOOT = ["ODYSSÉE 0.3 · DÉMARRAGE", "› vérification des étoiles ........ OK", "› chargement de Teodor ............ OK", "› verre liquide ................... OK", "› bienvenue, Franck."];
function Intro({ fin }: { fin: () => void }) {
  const [n, setN] = useState(0);
  const [phase, setPhase] = useState<"boot" | "nom" | "part">("boot");
  useEffect(() => {
    const ids: number[] = [];
    BOOT.forEach((_, k) => ids.push(window.setTimeout(() => setN(k + 1), 180 + k * 260)));
    ids.push(window.setTimeout(() => setPhase("nom"), 180 + BOOT.length * 260 + 250));
    ids.push(window.setTimeout(() => setPhase("part"), 180 + BOOT.length * 260 + 2600));
    ids.push(window.setTimeout(fin, 180 + BOOT.length * 260 + 3300));
    return () => ids.forEach((i) => window.clearTimeout(i));
  }, [fin]);
  return (
    <div className={`o3-intro ${phase}`} onClick={fin}>
      {phase === "boot" ? (
        <div className="lb-boot o3-boot">
          {BOOT.slice(0, n).map((l, k) => (
            <p key={k} className={k === BOOT.length - 1 ? "fin" : ""}>
              {l}
            </p>
          ))}
          <i />
        </div>
      ) : (
        <div className="lb-bienvenue o3-bienvenue">
          <span className="logo-b">
            <Logo anime />
          </span>
          <b>Franck J.H. Christen</b>
          <small>ODYSSÉE 0.3</small>
        </div>
      )}
    </div>
  );
}

/* ---------------- recherche (60, 16, 196) ---------------- */
type Resultat = { titre: string; ou: string; href: string };
const INDEX: Resultat[] = [
  ...PAGES.map((p) => ({ titre: p.nom, ou: "Page", href: p.href })),
  { titre: "Polymathie", ou: "Start", href: BASE + "#polymathie" },
  { titre: "Autoromantik", ou: "Start", href: BASE + "#polymathie" },
  { titre: "Teodor", ou: "Start", href: BASE + "#teodor" },
  { titre: "Citation du jour", ou: "Start", href: BASE + "#citation" },
  { titre: "Rapport", ou: "Wer bin ich", href: `${BASE}/qui-suis-je#rapport` },
  { titre: "Chronologie", ou: "Wer bin ich", href: `${BASE}/qui-suis-je#chronologie` },
  { titre: "TTHPI", ou: "Wer bin ich", href: `${BASE}/qui-suis-je#questions` },
  { titre: "Album", ou: "Wer bin ich", href: `${BASE}/qui-suis-je#album` },
  { titre: "Instagram", ou: "Wer bin ich", href: `${BASE}/qui-suis-je#instagram` },
  { titre: "Endurreisen", ou: "Projekte", href: `${BASE}/projets#endurreisen` },
  { titre: "L’Aube", ou: "Projekte", href: `${BASE}/projets#aube` },
  { titre: "Calendrier", ou: "Projekte", href: `${BASE}/projets#calendrier` },
  { titre: "Zitate", ou: "Projekte", href: `${BASE}/projets#zitate` },
  { titre: "Ereignisse", ou: "Projekte", href: `${BASE}/projets#ereignisse` },
  { titre: "Planétarium", ou: "Himmel", href: `${BASE}/himmel#planetarium` },
  { titre: "Galaxie", ou: "Himmel", href: `${BASE}/himmel#galaxie` },
  { titre: "Trou noir", ou: "Himmel", href: `${BASE}/himmel#trou-noir` },
  { titre: "Supernova", ou: "Himmel", href: `${BASE}/himmel#supernova` },
  { titre: "Terminal", ou: "System", href: `${BASE}/system#terminal` },
  { titre: "Radar", ou: "System", href: `${BASE}/system#radar` },
  { titre: "Statistiques", ou: "System", href: `${BASE}/system#stats` },
  { titre: "Le coffre", ou: "System", href: `${BASE}/system#coffre` },
  { titre: "Mentions légales", ou: "Réglages", href: "#mentions" },
];

function Recherche({ ouvert, setOuvert }: { ouvert: boolean; setOuvert: (o: boolean) => void }) {
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { ouvrirMentions } = useSite();
  const r = q.trim() ? INDEX.filter((x) => x.titre.toLowerCase().includes(q.trim().toLowerCase()) || x.ou.toLowerCase().includes(q.trim().toLowerCase())) : INDEX.slice(0, 7);
  useEffect(() => {
    if (ouvert) window.setTimeout(() => ref.current?.focus(), 60);
    else setTimeout(() => setQ(""), 0);
  }, [ouvert]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOuvert(!ouvert);
      }
      if (e.key === "Escape") setOuvert(false);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [ouvert, setOuvert]);
  const aller = (x: Resultat) => {
    setOuvert(false);
    if (x.href === "#mentions") ouvrirMentions();
    else router.push(x.href);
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
    <>
      <div className={`lb-recherche o3-loupe${ouvert ? " on" : ""}`}>
        <input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Chercher…" onKeyDown={(e) => e.key === "Enter" && r[0] && aller(r[0])} />
        <button type="button" onClick={() => setOuvert(!ouvert)} aria-label={ouvert ? "Fermer la recherche" : "Rechercher"}>
          <Icone nom={ouvert ? "close" : "search"} />
        </button>
      </div>
      {ouvert ? (
        <div className="o3-palette-fond" onClick={() => setOuvert(false)}>
          <div className="lb-palette o3-palette" onClick={(e) => e.stopPropagation()}>
            {r.map((x) => (
              <button key={x.titre + x.ou} type="button" className="o3-res" onClick={() => aller(x)}>
                <span>{surligne(x.titre)}</span>
                <small>{x.ou}</small>
                <Icone nom="chevron_right" />
              </button>
            ))}
            {r.length === 0 ? <p>Rien trouvé.</p> : null}
            <em className="o3-kbd">⌘K</em>
          </div>
        </div>
      ) : null}
    </>
  );
}

/* ---------------- réglages en tiroir (88, 111, 12, 55, 87) ---------------- */
const LANGUES: { code: LocaleName; nom: string }[] = [
  { code: "de", nom: "Deutsch" },
  { code: "fr", nom: "Français" },
  { code: "sv", nom: "Svenska" },
  { code: "br", nom: "Brezhoneg" },
  { code: "tavissiv", nom: "Tavissiv" },
];

function InterVerre({ on, basculer, nom }: { on: boolean; basculer: () => void; nom: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={nom} className={`lg-inter${on ? " on" : ""}`} onClick={basculer}>
      <i className="lg" />
    </button>
  );
}

function Reglages({ ouvert, fermer }: { ouvert: boolean; fermer: () => void }) {
  const { prefs, majPrefs, ouvrirMentions } = useSite();
  const { locale, setLocale } = useLocale();
  const [dy, setDy] = useState(0);
  const [tenu, setTenu] = useState(false);
  const dep = useRef<number | null>(null);
  if (!ouvert) return null;
  const cases: [keyof Prefs, string][] = [
    ["intro", "Le démarrage à l’arrivée"],
    ["annonces", "Les annonces de Teodor"],
    ["decembre", "Les effets de décembre"],
  ];
  return (
    <div className="lb-tiroir-fond o3-tiroir-fond" onClick={fermer}>
      <div
        className="lb-tiroir o3-tiroir"
        style={{ transform: `translateY(${dy}px)`, transition: tenu ? "none" : undefined }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="o3-poignee-zone"
          onPointerDown={(e) => {
            dep.current = e.clientY;
            setTenu(true);
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => dep.current !== null && setDy(Math.max(0, e.clientY - dep.current))}
          onPointerUp={() => {
            dep.current = null;
            setTenu(false);
            if (dy > 90) fermer();
            setDy(0);
          }}
        >
          <i className="poignee" />
        </div>
        <b>Réglages</b>
        <h4>Langue</h4>
        <div className="o3-langues">
          {LANGUES.map((l) => (
            <button key={l.code} type="button" className={l.code === locale ? "on" : ""} onClick={() => setLocale(l.code)} translate="no">
              {l.nom}
            </button>
          ))}
        </div>
        <h4>Affichage</h4>
        <div className="o3-ligne-reglage">
          <span>Moins d’animations</span>
          <InterVerre on={prefs.calme} basculer={() => majPrefs({ calme: !prefs.calme })} nom="Moins d’animations" />
        </div>
        <div className="lb-cases o3-cases">
          {cases.map(([k, n]) => (
            <button key={k} type="button" className={prefs[k] ? "on" : ""} onClick={() => majPrefs({ [k]: !prefs[k] } as Partial<Prefs>)}>
              <svg viewBox="0 0 24 24">
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
              {n}
            </button>
          ))}
        </div>
        <h4>Plus</h4>
        <button type="button" className="lb-tiroir-ligne" onClick={() => (fermer(), ouvrirMentions())}>
          Mentions légales
          <Icone nom="chevron_right" />
        </button>
        <div className="lb-tiroir-ligne o3-avances">
          Paramètres avancés
          <Parametres />
        </div>
      </div>
    </div>
  );
}

function Mentions({ fermer }: { fermer: () => void }) {
  return (
    <div className="lb-modale-fond" onClick={fermer}>
      <div className="lb-modale o3-mentions ptac" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="o3-fermer" onClick={fermer} aria-label="Fermer">
          <Icone nom="close" />
        </button>
        <PanneauMentions />
      </div>
    </div>
  );
}

/* ---------------- la coque ---------------- */
function Coque({ children }: { children: ReactNode }) {
  const chemin = usePathname();
  const page: IdPage = PAGES.find((p) => p.href === chemin)?.id ?? "start";
  const [prefs, setPrefs] = useState<Prefs>(PREFS_DEF);
  const [intro, setIntro] = useState(false);
  const [annonces, setAnnonces] = useState<Annonce[]>([]);
  const [reglages, setReglages] = useState(false);
  const [mentions, setMentions] = useState(false);
  const [menu, setMenu] = useState(false);
  const [cherche, setCherche] = useState(false);
  const [cache, setCache] = useState(false);
  const [defile, setDefile] = useState(0);
  const [charge, setCharge] = useState(false);
  const n = useRef(0);

  const annoncer = useCallback((a: Omit<Annonce, "id">) => {
    const id = ++n.current;
    setAnnonces((l) => [...l.slice(-2), { id, ...a }]);
    window.setTimeout(() => setAnnonces((l) => l.filter((x) => x.id !== id)), 5200);
  }, []);
  const majPrefs = useCallback((p: Partial<Prefs>) => {
    setPrefs((v) => {
      const s = { ...v, ...p };
      try {
        window.localStorage.setItem(CLE_PREFS, JSON.stringify(s));
      } catch {}
      return s;
    });
  }, []);

  // préférences, démarrage, première annonce
  useEffect(() => {
    const p = lirePrefs();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- les préférences n'existent que dans le navigateur
    setPrefs(p);
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    let deja = false;
    try {
      deja = window.sessionStorage.getItem("o3-vu") === "1";
      window.sessionStorage.setItem("o3-vu", "1");
    } catch {}
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!deja && p.intro && !calme) setIntro(true);
    if (!deja && p.annonces) {
      const j = Math.ceil((new Date("2026-12-01T00:00:00+01:00").getTime() - Date.now()) / 864e5);
      const ids = [
        window.setTimeout(() => annoncer({ titre: "Teodor", texte: "Bienvenue dans Odyssée 0.3 !", icone: "egg_alt" }), deja || !p.intro || calme ? 800 : 4600),
        j > 0 ? window.setTimeout(() => annoncer({ titre: "Endurreisen", texte: j === 1 ? "Ouverture demain." : `Ouverture dans ${j} jours.`, icone: "calendar_today" }), deja || !p.intro || calme ? 2200 : 6000) : 0,
      ];
      return () => ids.forEach((i) => window.clearTimeout(i));
    }
  }, [annoncer]);

  useEffect(() => {
    document.documentElement.classList.toggle("o3-calme", prefs.calme);
  }, [prefs.calme]);

  // la barre du haut se cache en descendant (134), la page se lit (132)
  useEffect(() => {
    let der = window.scrollY;
    let raf = 0;
    const maj = () => {
      raf = 0;
      const y = window.scrollY;
      setCache(y > der + 4 && y > 120 ? true : y < der - 4 ? false : (c) => c);
      der = y;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setDefile(h > 0 ? y / h : 0);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(maj);
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // nouvelle page : fin du chargement, retour en haut, fermeture des panneaux
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la page vient de changer
    setCharge(false);
    setMenu(false);
    setCherche(false);
    if (!window.location.hash) window.scrollTo({ top: 0 });
  }, [chemin]);

  // onde au toucher sur tous les boutons (44) ; barre de chargement sur les liens internes (82)
  useEffect(() => {
    const f = (e: PointerEvent) => {
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>(".o3 button, .o3 a");
      if (!t || t.closest(".o3-sans-onde")) return;
      const r = t.getBoundingClientRect();
      const o = document.createElement("i");
      o.className = "o3-onde";
      o.style.left = `${e.clientX - r.left}px`;
      o.style.top = `${e.clientY - r.top}px`;
      if (getComputedStyle(t).position === "static") t.style.position = "relative";
      t.style.overflow = t.style.overflow || "hidden";
      t.appendChild(o);
      window.setTimeout(() => o.remove(), 650);
    };
    const c = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest<HTMLAnchorElement>("a[href^='/test']");
      if (a && a.pathname !== window.location.pathname) setCharge(true);
    };
    document.addEventListener("pointerdown", f);
    document.addEventListener("click", c);
    return () => {
      document.removeEventListener("pointerdown", f);
      document.removeEventListener("click", c);
    };
  }, []);

  const ctx = useMemo<Ctx>(() => ({ prefs, majPrefs, annoncer, ouvrirReglages: () => setReglages(true), ouvrirMentions: () => setMentions(true) }), [prefs, majPrefs, annoncer]);
  const onglets = prefs.ordre.map((id) => PAGES.find((p) => p.id === id)!);
  const actif = onglets.findIndex((p) => p.id === page);
  const C = 2 * Math.PI * 20;

  return (
    <SiteCtx.Provider value={ctx}>
      <div className={`o3 lb${prefs.calme ? " calme" : ""}`}>
        {intro ? <Intro fin={() => setIntro(false)} /> : null}
        {charge ? (
          <div className="lb-rayee o3-charge">
            <div>
              <i />
            </div>
          </div>
        ) : null}

        <header className={`o3-tete${cache && !cherche && !menu ? " cache" : ""}`}>
          <Link href={BASE} className="lg o3-logos" aria-label="Odyssée 0.3">
            <Logo />
            <i />
            <LogoOdyssee />
          </Link>
          <div className="o3-outils">
            <Recherche ouvert={cherche} setOuvert={setCherche} />
            <button type="button" className="lg lg-rond o3-rond" onClick={() => setReglages(true)} aria-label="Réglages">
              <Icone nom="settings" />
            </button>
            <button type="button" className={`lg lg-rond o3-rond o3-burger${menu ? " on" : ""}`} onClick={() => setMenu((m) => !m)} aria-label="Menu">
              <span className={`lb-hamb${menu ? " on" : ""}`}>
                <i />
                <i />
                <i />
              </span>
            </button>
          </div>
        </header>

        <div className={`lb-plein o3-menu${menu ? " on" : ""}`} aria-hidden={!menu}>
          <nav>
            {onglets.map((p, k) => (
              <Link key={p.id} href={p.href} style={{ "--k": k } as CSSProperties} tabIndex={menu ? 0 : -1} className={p.id === page ? "on" : ""}>
                <small>0{k + 1}</small>
                {p.nom}
              </Link>
            ))}
            <button type="button" style={{ "--k": onglets.length } as CSSProperties} tabIndex={menu ? 0 : -1} onClick={() => (setMenu(false), setReglages(true))}>
              <small>0{onglets.length + 1}</small>
              Réglages
            </button>
          </nav>
        </div>

        <div className="lb-toasts o3-annonces">
          {annonces.map((a, k) => (
            <div key={a.id} className="lg lg-notif o3-annonce" style={{ "--k": annonces.length - 1 - k } as CSSProperties}>
              <span className="ic">
                <Icone nom={a.icone} />
              </span>
              <span>
                <b>{a.titre}</b>
                <small>{a.texte}</small>
              </span>
              <em>maintenant</em>
            </div>
          ))}
        </div>

        <main className="o3-page" key={chemin}>
          {children}
        </main>

        <footer className="o3-pied">
          <LangueQuiTourne />
          <GrandPied />
          <p>© FRANCK J.H. CHRISTEN H.M.B.K. · ODYSSÉE 0.3</p>
        </footer>

        <button type="button" className={`lb-rh-btn o3-haut${defile > 0.08 ? " on" : ""}`} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Remonter">
          <svg viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="20" className="f" />
            <circle cx="24" cy="24" r="20" className="p" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - defile) }} />
          </svg>
          <span>↑</span>
        </button>

        <nav className="lg lg-onglets o3-onglets" style={{ "--i": actif, "--n": onglets.length } as CSSProperties} aria-label="Navigation">
          <i className="lg-goutte" />
          {onglets.map((p) => (
            <Link key={p.id} href={p.href} className={p.id === page ? "on" : ""} aria-current={p.id === page ? "page" : undefined}>
              <Icone nom={p.icone} />
              <span>{p.nom === "Wer bin ich" ? "Wer" : p.nom}</span>
            </Link>
          ))}
        </nav>

        <Reglages ouvert={reglages} fermer={() => setReglages(false)} />
        {mentions ? <Mentions fermer={() => setMentions(false)} /> : null}
      </div>
    </SiteCtx.Provider>
  );
}

export function SiteO3({ children }: { children: ReactNode }) {
  return (
    <LocaleProvider>
      <Coque>{children}</Coque>
    </LocaleProvider>
  );
}
