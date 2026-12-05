"use client";

/**
 * Odyssée — interface « Géométrie × Carbone » (pages /test).
 * Noir pur, filets d'un pixel, police Geist (inspiré de Vercel Geist) ; barre du haut, grille,
 * numéros techniques, étapes et tableaux (inspiré d'IBM Carbon). Un seul accent : l'orange de Teodor.
 */
import { Geist, Geist_Mono } from "next/font/google";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Icone, type NomIcone } from "@/components/Icone";
import { LocaleProvider, useLocale, useTraduire } from "@/components/Locale";
import { Logo, RONDS } from "@/components/Logo";
import { Parametres } from "@/components/Parametres";
import { Teodor } from "@/components/teodor/Teodor";
import { PAGES_PLUS, RecherchePlus, type Resultat, type RubriquePlus, type VuePlus } from "@/components/nouveau/Plus";
import { EVENEMENTS } from "@/lib/paris";
import { TRANSCRIPTIONS, type LangueTranscription } from "@/lib/transcriptions";
import "@/components/teodor/teodor.css";
import "./c34.css";

const geist = Geist({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--c-sans" });
const geistMono = Geist_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--c-mono" });

type Vue = VuePlus;
type Media = { id: string; kind: "photo" | "video" | "audio" | "fichier"; nom: string };
type Etoile = { id: string; titre: string; texte: string; auteur: string; date: string; genre?: "citation" | "projet"; medias: Media[] };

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
function Teo({ v, className = "" }: { v: Vue; className?: string }) {
  const [la, setLa] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setLa(true), 200);
    return () => window.clearTimeout(id);
  }, []);
  return <span className={`c-teo ${className}`}>{la ? <Teodor humeur={v === "qui" ? "curieux" : "joie"} ouverture={false} /> : null}</span>;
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
  const [cherche, setCherche] = useState(false);
  const [menu, setMenu] = useState(false);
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
    [CHEMIN, vue],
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
  }, []);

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
      { titre: "Endurreisen", ou: "Projets", vue: "projets", ancre: "c-evenements", icone: "calendar_today" },
      { titre: "L’aube", ou: "Projets", vue: "projets", icone: "calendar_today" },
      { titre: "Citations", ou: "Projets", vue: "projets", rubrique: "citations", icone: "format_quote" },
      { titre: "Événements", ou: "Projets", vue: "projets", ancre: "c-evenements", icone: "calendar_today" },
      ...(etoiles ?? []).map((e) => ({ titre: (e.titre || e.texte).slice(0, 90), ou: e.genre === "projet" ? "Projets · projet" : "Projets · citation", vue: "projets" as Vue, rubrique: (e.genre === "projet" ? "projets" : "citations") as RubriquePlus, icone: (e.genre === "projet" ? "star" : "format_quote") as NomIcone })),
    ],
    [etoiles],
  );

  return (
    <div className={`c34 ${geist.variable} ${geistMono.variable}`}>
      <header className="c-sh">
        <button type="button" className="c-sh-ic" aria-label={t("Menu")} aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
          <Icone nom={menu ? "close" : "menu"} />
        </button>
        <button type="button" className="c-sh-nom" onClick={() => aller("accueil")}>
          <Logo className="c-sh-logo" />
          <span>Franck J.H.</span>
          <b>{vue === "accueil" ? "Christen" : t(NOMS[vue])}</b>
        </button>
        <button type="button" className="c-sh-ic" aria-label={t("Rechercher")} onClick={() => setCherche(true)}>
          <Icone nom="search" />
        </button>
        <span className="c-sh-param">
          <Parametres />
        </span>
      </header>

      {menu ? (
        <div className="c-menu" onClick={() => setMenu(false)}>
          <nav className="c-menu-liste" onClick={(e) => e.stopPropagation()} aria-label={t("Menu")}>
            {ONGLETS.map((o, k) => (
              <button key={o.id} type="button" className={vue === o.id ? "on" : ""} onClick={() => aller(o.id)}>
                <i>0{k + 1}</i>
                <span>{t(NOMS[o.id])}</span>
                <Icone nom="chevron_right" />
              </button>
            ))}
            <a href="/test/labo">
              <i>05</i>
              <span>Labo</span>
              <Icone nom="chevron_right" />
            </a>
          </nav>
        </div>
      ) : null}

      <main className="c-main">
        {vue === "accueil" ? <Accueil aller={aller} chercher={() => setCherche(true)} /> : null}
        {vue === "bienvenue" ? <Bienvenue /> : null}
        {vue === "qui" ? <Qui /> : null}
        {vue === "projets" ? <Projets citations={citations} projets={projets} charge={etoiles === null} rubrique={rubrique} setRubrique={setRubrique} /> : null}
        {vue !== "accueil" ? (
          <footer className="c-pied">
            <span>© Franck J.H. Christen</span>
            <span>Odyssée 0.4</span>
          </footer>
        ) : null}
      </main>

      <nav className="c-nv" aria-label={t("Navigation")} style={{ "--i": ONGLETS.findIndex((o) => o.id === vue) } as CSSProperties}>
        <i className="c-nv-pill" aria-hidden="true" />
        {ONGLETS.map((o) => (
          <button key={o.id} type="button" className={vue === o.id ? "on" : ""} aria-current={vue === o.id ? "page" : undefined} onClick={() => aller(o.id)}>
            <Icone nom={o.icone} />
            <span>{t(NOMS[o.id])}</span>
          </button>
        ))}
      </nav>

      <RecherchePlus
        ouvert={cherche}
        fermer={() => setCherche(false)}
        index={index}
        choisir={(r) => {
          setCherche(false);
          aller(r.vue, r.rubrique ?? null, r.ancre);
        }}
      />
    </div>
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
      <div className="c-pad">
        <p className="c-ov">01 — Odyssée</p>
        <h1 className="c-disp">
          Franck J.H.
          <br />
          Christen
        </h1>
      </div>
      <div className="c-ciel-carte" onClick={() => setOuvert(null)}>
        <span className="c-fig">FIG. 01 — {t("Constellation").toUpperCase()}</span>
        <span className="c-coord">RA 17h42 · DEC −23°</span>
        <div className="c-ciel">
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
      <div className="c-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/franck-enfant-900.webp" alt="" />
        <div className="c-voile" />
        <div className="c-hero-t">
          <p className="c-ov">01 — {t("Bienvenue")}</p>
          <h1 className="c-disp c-disp-s">Franck J.H. Christen</h1>
          <p className="c-sub">{t("Franck J.H. Christen, en un regard.")}</p>
        </div>
      </div>
      <div className="c-pad">
        <div className="c-tags">
          <span className="c-tag o">{t("Polymathe")}</span>
          <span className="c-tag">{t("Autoromantique")}</span>
          <span className="c-tag">TTHPI</span>
          <span className="c-tag">{t("Né en 2007")}</span>
        </div>
        <div className="c-grid2" id="c-blason">
          <button type="button" className="c-tile c-t2" onClick={() => setBlason(true)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/blason-christen.jpg" alt={t("Blason des Christen")} />
            <p className="c-lab">{t("Le blason")}</p>
            <b>Christen</b>
          </button>
          <div className="c-tile c-t2">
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
              <p>{t("Touche une étoile en bas à gauche pour revenir au ciel.")}</p>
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
    <section className="c-page c-haut">
      <div className="c-pad">
        <p className="c-bc">
          {t("Étoiles")} / <b>{t("Qui suis-je")}</b>
        </p>
        <div className="c-ti">
          <h1 className="c-h1">{t("Qui suis-je")}</h1>
          <Teo v="qui" className="c-ti-teo" />
        </div>
        <p className="c-sub">« {t("Je suis né différent.")} »</p>
      </div>
      <div className="c-outils">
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

function Projets({ citations, projets, charge, rubrique, setRubrique }: { citations: Etoile[]; projets: Etoile[]; charge: boolean; rubrique: RubriquePlus | null; setRubrique: (r: RubriquePlus | null) => void }) {
  const t = useTraduire();
  const maintenant = useMaintenant();
  const n = maintenant ?? EVENEMENTS[0].debut;
  const actif = EVENEMENTS.find((e) => n < e.fin) ?? null;
  const reste = actif ? Math.max(0, (n < actif.debut ? actif.debut : actif.fin) - n) / 1000 : 0;
  const avance = actif ? Math.min(1, Math.max(0, (n - actif.debut) / (actif.fin - actif.debut))) : 1;
  const jour = (ms: number, annee = true) => new Date(ms).toLocaleDateString("fr-FR", { day: "numeric", month: "short", ...(annee ? { year: "numeric" } : {}), timeZone: "Europe/Paris" });
  const statut = (e: (typeof EVENEMENTS)[number]) => (n >= e.fin ? ["Terminé", "v"] : n >= e.debut ? ["En cours", "o"] : ["À venir", ""]);
  const liste = rubrique === "citations" ? citations : rubrique === "projets" ? projets : [];
  useEffect(() => {
    if (rubrique && rubrique !== "evenements") window.setTimeout(() => document.getElementById("c-liste")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
    if (rubrique === "evenements") window.setTimeout(() => document.getElementById("c-evenements")?.scrollIntoView({ behavior: "smooth", block: "start" }), 120);
  }, [rubrique]);
  return (
    <section className="c-page c-haut">
      <div className="c-pad">
        <p className="c-bc">
          {t("Étoiles")} / <b>{t("Projets")}</b>
        </p>
        <div className="c-ti">
          <h1 className="c-h1">{t("Projets")}</h1>
          <Teo v="projets" className="c-ti-teo" />
        </div>
        <p className="c-sub">« {t("Ce qui se construit.")} »</p>
      </div>

      <div className="c-pad">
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
                  <b>{maintenant ? deux(v as number) : "--"}</b>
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

        <div className="c-grid3">
          {(
            [
              ["citations", citations.length, "Citations"],
              ["projets", projets.length, "Projets"],
              ["evenements", EVENEMENTS.length, "Événements"],
            ] as [RubriquePlus, number, string][]
          ).map(([r, nb, nom]) => (
            <button key={r} type="button" className={`c-tile c-t3${rubrique === r ? " on" : ""}`} onClick={() => setRubrique(rubrique === r ? null : r)}>
              <b>{charge && r !== "evenements" ? "–" : nb}</b>
              <span>{t(nom)}</span>
              <Icone nom="arrow_forward" />
            </button>
          ))}
        </div>

        {rubrique === "citations" || rubrique === "projets" ? (
          <div id="c-liste" className="c-liste">
            <p className="c-lab c-titre-sec">{t(rubrique === "citations" ? "Citations" : "Projets")}</p>
            {charge ? <p className="c-rien">{t("Chargement…")}</p> : null}
            {!charge && !liste.length ? <p className="c-rien">{t("Rien pour l’instant.")}</p> : null}
            {liste.map((e, k) => (
              <article key={e.id} className="c-tile c-item">
                <i>{deux(k + 1)}</i>
                <div>
                  {e.titre ? <b>{e.titre}</b> : null}
                  {e.texte ? <p>{rubrique === "citations" ? `« ${e.texte} »` : e.texte}</p> : null}
                  <small>
                    {e.auteur || "Franck J.H. Christen"}
                    {e.date ? ` · ${e.date}` : ""}
                  </small>
                </div>
              </article>
            ))}
          </div>
        ) : null}

        <p className="c-lab c-titre-sec" id="c-evenements">
          {t("Événements")}
        </p>
        <div className="c-table" role="table">
          <p className="th" role="row">
            <span>{t("Nom")}</span>
            <span>{t("Statut")}</span>
            <span>{t("Fin")}</span>
          </p>
          {EVENEMENTS.map((e) => {
            const [s, c] = statut(e);
            return (
              <p key={e.id} role="row">
                <span>{e.nom}</span>
                <span className={`c-tag ${c}`}>{t(s!)}</span>
                <span>{jour(e.fin, false)}</span>
              </p>
            );
          })}
        </div>
      </div>
    </section>
  );
}

