"use client";

/**
 * Odyssée — interface des pages /test.
 * Sérieuse et luxueuse : noir pur, grandes images qui plongent dans le noir, titres en Cormorant Garamond,
 * repères en petites capitales espacées (Inter), filets d'or, boutons fantômes. Teodor n'apparaît pas ici :
 * il est réservé à la maintenance, à la page 404 et aux pages d'erreur.
 */
import { pageChangee } from "@/components/ChargementPS2";
import { createPortal } from "react-dom";
import { Cascadia_Mono, Cormorant_Garamond, DM_Sans, Inter, VT323 } from "next/font/google";
import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icone, type NomIcone } from "@/components/Icone";
import { LocaleProvider, estEtrangere, useLocale, useTraduire } from "@/components/Locale";
import { LIGNE, RONDS } from "@/components/Logo";
import { MONOGRAMME } from "@/components/LogoFjhc";
import { CoeurLiquide } from "@/components/gestes/Gestes";
import { Signature } from "@/components/Signature";
import "@/components/teodor/teodor.css";
import { Parametres } from "@/components/Parametres";
import { useSeul, useLecteursNatifs } from "@/lib/seul";
import { PAGES_PLUS, type Resultat, type RubriquePlus, type VuePlus } from "@/components/nouveau/Plus";
import { EVENEMENTS } from "@/lib/paris";
import { HanckTerrain } from "@/components/nouveau/HanckTerrain";
import { accelere, useSequence } from "@/components/c34/sequence";
import { entree80 } from "@/components/c34/ident80";
import "./ident80.css";
import { Defile } from "@/components/c34/Defile";
import { Parallaxe } from "@/components/c34/Parallaxe";
import { Lumiere } from "@/components/c34/Lumiere";
import { Pensee } from "@/components/c34/Pensee";
import { Reseau } from "@/components/c34/Reseau";
import { VeilleCommandes } from "@/components/c34/VeilleCommandes";
import { Volet } from "@/components/c34/Volet";
import { Lecteur, LecteurFichier } from "@/components/c34/Lecteur";
import { Outils } from "@/components/c34/Outils";
import { JEUX, JeuxTuiles, Pochette, nomCourt } from "@/components/c34/Jeux";
import { CielVivant, useFete } from "@/components/c34/CielVivant";
import { ARTICLES, Boutique } from "@/components/c34/Boutique";
import { RadioPanneau, RadioRacine, RadioTemoin } from "@/components/c34/Radio";
import { QuiStyle } from "@/components/c34/QuiStyles";
import { TRANSCRIPTIONS, type LangueTranscription } from "@/lib/transcriptions";
import { ENVELOPPES } from "@/lib/enveloppes";
import "./c34.css";
import "./c34-parametres.css";
import "./qui-styles.css";

/** Le monogramme (à gauche) et la constellation (à droite), même hauteur, dessinés en un seul masque. */
const MASQUE_LOGO = `url("data:image/svg+xml,${encodeURIComponent(
  // dessiné à 10× sa taille d'affichage : le navigateur rend le masque net (sinon il l'agrandit et les traits se bosselent)
  `<svg xmlns="http://www.w3.org/2000/svg" width="680" height="260" viewBox="0 0 68 26" overflow="visible">` +
    `<svg x="0" y="1" width="31.4" height="24" viewBox="66 66 848 648" overflow="visible"><path d="${MONOGRAMME}" fill="none" stroke="#000" stroke-width="33" stroke-linecap="round" stroke-linejoin="round"/></svg>` +
    `<svg x="40" y="0" width="28" height="26" viewBox="15 5 166 184" overflow="visible"><path d="${LIGNE}" fill="none" stroke="#000" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` +
    RONDS.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8.5"/>`).join("") +
    `</svg></svg>`,
)}")`;

const geist = Inter({ subsets: ["latin", "latin-ext"], weight: ["300", "400", "500", "600", "700"], variable: "--c-sans" });
// le style « moderne » : DM Sans partout
const sansModerne = DM_Sans({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], variable: "--c-moderne" });
// les écritures du terminal : titres en VT323 (police d'écran, en pixels), textes et repères en Cascadia Mono
const policeTitre = VT323({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--c-pixel", adjustFontFallback: false });
const policeTexte = Cascadia_Mono({ subsets: ["latin", "latin-ext", "greek", "cyrillic"], weight: ["300", "400", "500", "600", "700"], variable: "--c-syne" });
const policeSous = Cascadia_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], variable: "--c-term" });
const geistMono = Cormorant_Garamond({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--c-serif" });

type Vue = VuePlus;
type Media = { id: string; kind: "photo" | "video" | "audio" | "fichier"; nom: string };
type Etoile = { id: string; titre: string; texte: string; auteur: string; date: string; genre?: "citation" | "projet"; medias: Media[]; coeurs?: number; titreAffiche?: string };

const ETOILES: [number, number][] = RONDS.map(([x, y]) => [(x - 27.2) / 140.9, (y - 17.6) / 158.9]);
/** Où se trouve chaque étoile le long du tracé (0 = début, 1 = fin) : le trait les allume quand il passe. */
const LE_LONG: number[] = (() => {
  const pts = [...LIGNE.matchAll(/(-?[\d.]+)\s+(-?[\d.]+)/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
  const cumul = [0];
  for (let i = 1; i < pts.length; i++) cumul.push(cumul[i - 1]! + Math.hypot(pts[i]![0] - pts[i - 1]![0], pts[i]![1] - pts[i - 1]![1]));
  const total = cumul.at(-1) || 1;
  return RONDS.map(([x, y]) => {
    let best = -1;
    let d = Infinity;
    pts.forEach(([px, py], i) => {
      const e = Math.hypot(px - x, py - y);
      if (e < d) [d, best] = [e, i];
    });
    return d < 4 && best >= 0 ? cumul[best]! / total : 1;
  });
})();
const NOMS: Record<Vue, string> = { accueil: "Étoiles", bienvenue: "Bienvenue", qui: "Qui suis-je", projets: "Projets", outils: "Outils", boutique: "Boutique" };
const ONGLETS: { id: Vue; icone: NomIcone }[] = [
  { id: "bienvenue", icone: "home" },
  { id: "accueil", icone: "star" },
  { id: "qui", icone: "person" },
  { id: "projets", icone: "folder" },
  { id: "outils", icone: "build" },
  { id: "boutique", icone: "panier" },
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
  { id: "polymathie" as const, titre: "La polymathie", texte: "Chercher partout, relier ce qui semble séparé.", audio: "/explorer/polymathie.mp3" },
  { id: "autoromantisme" as const, titre: "L’autoromantisme", texte: "Die Autoromantik nach Franck Christen. Avec Freya.", audio: "/explorer/autoromantisme.mp3" },
  { id: "tthpi" as const, titre: "TTHPI et TDAH", texte: "Doppelte Außergewöhnlichkeit. Avec Addal Ditella.", audio: "/explorer/tthpi-tdah.mp3" },
];

const deux = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, "0");
const minutes = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${deux(s % 60)}` : "0:00");
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
// on atterrit sur Bienvenue (l'adresse de base) ; la constellation a sa propre adresse
const chemins = (base: string): Record<Vue, string> => ({ bienvenue: base || "/", accueil: `${base}/etoiles`, qui: `${base}/qui-suis-je`, projets: `${base}/projets`, outils: `${base}/outils`, boutique: `${base}/pulpys` });
const pageDe = (v: Vue) => PAGES_PLUS.find((p) => p.id === v)!;

/**
 * Un ressort (masse, raideur, amortissement) qui pousse une variable CSS vers sa cible, image par image.
 * Rien ne passe par React pendant le mouvement : la valeur est écrite directement sur l'élément.
 */
function useRessort(ref: React.RefObject<HTMLElement | null>, cible: number, nom: string, { k = 210, z: zDemande = 1, auPas }: { k?: number; z?: number; auPas?: (x: number) => void } = {}) {
  // tous les mouvements se posent sans rebondir : amortissement critique au minimum
  const z = Math.max(1, zDemande);
  const etat = useRef({ x: cible, v: 0, raf: 0, t: 0 });
  const pas = useRef(auPas);
  pas.current = auPas;
  useEffect(() => {
    const el = ref.current;
    const e = etat.current;
    if (!el) return;
    const ecris = () => {
      el.style.setProperty(nom, e.x.toFixed(4));
      pas.current?.(e.x);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      e.x = cible;
      e.v = 0;
      ecris();
      return;
    }
    const c = 2 * Math.sqrt(k) * z;
    const boucle = (t: number) => {
      const dt = Math.min(1 / 30, e.t ? (t - e.t) / 1000 : 1 / 60);
      e.t = t;
      // intégration en sous-pas : stable même si une image saute
      for (let i = 0; i < 4; i++) {
        const a = -k * (e.x - cible) - c * e.v;
        e.v += (a * dt) / 4;
        e.x += (e.v * dt) / 4;
      }
      if (Math.abs(e.x - cible) < 0.0005 && Math.abs(e.v) < 0.001) {
        e.x = cible;
        e.v = 0;
        e.raf = 0;
        e.t = 0;
        ecris();
        return;
      }
      ecris();
      e.raf = requestAnimationFrame(boucle);
    };
    ecris();
    cancelAnimationFrame(e.raf);
    e.t = 0;
    e.raf = requestAnimationFrame(boucle);
    return () => cancelAnimationFrame(e.raf);
  }, [cible, k, z, nom, ref]);
}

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

/** Grande image (ou vidéo) plein écran qui s'assombrit vers le noir, date en mono, titre, bouton fantôme. */
/**
 * Le surtitre, mis en page comme l'en-tête des rubriques des Paramètres :
 * le numéro dans un carré blanc, le texte en capitales de terminal, puis un filet jusqu'au bord.
 */
function Surtitre({ texte }: { texte: string }) {
  const m = texte.match(/^(\d{1,2})\s*[—-]\s*(.*)$/);
  return (
    <p className="x-date x-sur" data-pas="1" style={{ "--n": (m ? m[2]! : texte).length } as CSSProperties}>
      {m ? <b>{m[1]!.padStart(2, "0")}</b> : <i aria-hidden="true" />}
      <span>{m ? m[2] : texte}</span>
    </p>
  );
}

/** Un titre tapé au clavier, lettre par lettre, avec son curseur (la police est à chasse fixe : 1 ch = 1 lettre). */
function Tape({ texte }: { texte: string }) {
  // une fois tapé, le titre peut revenir à la ligne (« Добро пожаловать », « Degemer mat » sur un téléphone)
  const [fini, setFini] = useState<string | null>(null);
  return (
    <span className={`tape${fini === texte ? " fini" : ""}`} style={{ "--n": [...texte].length } as CSSProperties}>
      <span onAnimationEnd={(e) => e.animationName === "p-tape" && setFini(texte)}>{texte}</span>
    </span>
  );
}


/** Les mots qui tournent après « Je suis » (le dernier reste un peu plus longtemps). */
const JE_SUIS = ["TTHPI", "TDAH", "Autoromantique", "De droite", "Polymathe", "◇symbole", "Et tellement plus…"];

/**
 * Le symbole de Franck (d'après son croquis, redressé) : un cadre et sa colonne, la crête de trois pointes,
 * la diagonale à 45° et la flèche qui s'y pose. Pentes égales, angles droits, tout sur une grille de 20.
 */
const SYMBOLE = "M0 240V0H300V560H200V60H80V560H0V320M0 240H300M420 240H560M300 240L420 0V560M300 240L420 480M300 240L560 0V560M560 560H740L420 240M560 240L680 0V500M640 460L680 500L720 460";

/**
 * « Je suis » et un mot qui tourne : le mot monte et laisse sa place au suivant. Tous les mots sont empilés
 * dans la même case, à la largeur du plus long : rien ne bouge autour pendant qu'ils tournent.
 */
function JeSuis() {
  const t = useTraduire();
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = window.setTimeout(() => setN((k) => (k + 1) % JE_SUIS.length), n === JE_SUIS.length - 1 ? 3400 : JE_SUIS[n] === "◇symbole" ? 2800 : 2000);
    return () => window.clearTimeout(id);
  }, [n]);
  const avant = (n + JE_SUIS.length - 1) % JE_SUIS.length;
  return (
    <p className="c-js" data-pas="1.5">
      <span>{t("Je suis")}</span>
      <span className="c-js-roue" aria-live="off">
        {JE_SUIS.map((m, k) => (
          <span key={m} className={k === n ? "ici" : k === avant ? "parti" : ""} aria-hidden={k !== n}>
            {m === "◇symbole" ? (
              <svg className="c-js-sym" viewBox="-20 -20 780 600" preserveAspectRatio="none" role="img" aria-label="Franck">
                <path d={SYMBOLE} fill="none" stroke="currentColor" strokeWidth={3} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              t(m)
            )}
          </span>
        ))}
      </span>
    </p>
  );
}

/** Les en-têtes numérotés (numéro dans un carré, nom, filet) de tout le site (.ps-sur : le Pulpys Store, en rouge). */
const ENTETES = ".x-sur, .q-entete, .c-pt-sur, .ps-sur";

/**
 * Le système bleu, partout : quand on arrive sur une partie, son numéro et son nom passent en bleu (foncé à
 * gauche, clair à droite), comme les parties de Bienvenue. Une partie est « là » quand son en-tête est dans
 * le haut de l'écran ; les en-têtes ajoutés plus tard (dossier ouvert, changement de page) sont suivis aussi.
 */
function BleuIci() {
  useEffect(() => {
    const vus = new WeakSet<HTMLElement>();
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("bleu", e.isIntersecting)), { rootMargin: "0px 0px -30% 0px", threshold: 1 });
    const suivre = () =>
      document.querySelectorAll<HTMLElement>(ENTETES).forEach((e) => {
        if (vus.has(e)) return;
        vus.add(e);
        io.observe(e);
      });
    suivre();
    let attente = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(attente);
      attente = requestAnimationFrame(suivre);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(attente);
      mo.disconnect();
      io.disconnect();
    };
  }, []);
  return null;
}

function Hero({ img, video, date, titre, bouton, onBouton, haut = false, children }: { img: string; video?: string; date: string; titre: ReactNode; bouton?: string; onBouton?: () => void; haut?: boolean; children?: ReactNode }) {
  return (
    <section className={`x-hero${haut ? " x-hero-haut" : ""}`}>
      <div className="x-hero-fond" aria-hidden="true" data-pas="0.5">
        {video ? (
          <video src={video} poster={img} autoPlay muted loop playsInline preload="metadata" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt="" />
        )}
      </div>
      <div className="x-hero-t">
        <Surtitre texte={date} />
        <h1 className="x-titre" data-pas="2">{typeof titre === "string" ? <Tape texte={titre} /> : titre}</h1>
        {bouton ? (
          <button type="button" className="x-bouton" data-pas="3" onClick={onBouton}>
            <span>{bouton}</span>
            <Icone nom="arrow_forward" />
          </button>
        ) : null}
      </div>
      <button
        type="button"
        className="x-suite"
        data-pas="4"
        aria-label="Descendre"
        onClick={(e) => {
          const h = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
          window.scrollTo({ top: window.scrollY + h.bottom - 60, behavior: "smooth" });
        }}
      >
        <Icone nom="expand_more" />
      </button>
      {children}
    </section>
  );
}

const versAncre = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

/** Vrai pendant une session de compte temporaire (témoin posé par le serveur avec la session). */
const sessionTemporaire = () => document.cookie.split("; ").some((c) => c === "fjhc-session=1");

export function Site34({ vue = "bienvenue", base = "/test" }: { vue?: Vue; base?: string }) {
  return (
    <LocaleProvider>
      <Site depart={vue} base={base} />
    </LocaleProvider>
  );
}

function Site({ depart, base }: { depart: Vue; base: string }) {
  const t = useTraduire();
  const maintenant = useMaintenant();
  const CHEMIN = useMemo(() => chemins(base), [base]);
  const [vue, setVue] = useState<Vue>(depart);
  const [etoiles, setEtoiles] = useState<Etoile[] | null>(null);
  const racine = useRef<HTMLDivElement>(null);
  useSequence(racine, vue);
  useSerre(racine, vue);
  const [cherche, setCherche] = useState(false);
  const [menu, setMenuBrut] = useState(false);
  const [menuFerme, setMenuFerme] = useState(false);
  const [rechFerme, setRechFerme] = useState(false);
  // la barre du haut, en passant d'une page à l'autre : elle reste noire puis s'efface lentement (DUREE_BARRE)
  const [barreFond, setBarreFond] = useState(0);
  const fondreBarre = useCallback(() => {
    setBarreFond((n) => n + 1);
    window.setTimeout(() => setBarreFond((n) => Math.max(0, n - 1)), DUREE_BARRE);
  }, []);
  const setMenu = useCallback((v: boolean | ((m: boolean) => boolean)) => {
    setMenuBrut((m) => {
      const suivant = typeof v === "function" ? v(m) : v;
      if (m && !suivant) {
        setMenuFerme(true);
        window.setTimeout(() => setMenuFerme(false), 440);
        fondreBarre();
      }
      return suivant;
    });
  }, [fondreBarre]);
  const fermerRecherche = useCallback((ensuite?: () => void) => {
    setRechFerme(true);
    window.setTimeout(() => {
      setCherche(false);
      setRechFerme(false);
      ensuite?.();
    }, 780);
  }, []);

  const [rubrique, setRubrique] = useState<RubriquePlus | null>(null);

  useEffect(() => {
    let vivant = true;
    fetch("/api/etoiles")
      .then((r) => r.json())
      .then((d: { etoiles?: Etoile[] }) => vivant && setEtoiles(d.etoiles ?? []))
      .catch(() => vivant && setEtoiles([]));
    const p = () => {
      // compte temporaire : le serveur décide de chaque page (retour arrière compris)
      if (sessionTemporaire()) return window.location.reload();
      const v = (Object.keys(CHEMIN) as Vue[]).find((k) => CHEMIN[k] === window.location.pathname);
      if (v) {
        setVue(v);
        pageChangee();
      }
    };
    window.addEventListener("popstate", p);
    return () => {
      vivant = false;
      window.removeEventListener("popstate", p);
    };
  }, [CHEMIN]);

  const aller = useCallback(
    (v: Vue, r: RubriquePlus | null = null, ancre?: string) => {
      if (v === vue) {
        setMenu(false);
        if (r) setRubrique(r);
        if (ancre) document.getElementById(ancre)?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      // compte temporaire (code de secours) : la page est demandée au serveur, qui ouvre les pages permises et met
      // « Accès limité » à la place des autres. Sans ça, le changement de page sur place passerait à côté du blocage.
      if (sessionTemporaire()) {
        setMenu(false);
        window.location.assign(CHEMIN[v]);
        return;
      }
      if (window.location.pathname !== CHEMIN[v]) window.history.pushState(null, "", CHEMIN[v]);
      // la page change d'un coup : pas de transition
      const change = () => {
        setVue(v);
        setRubrique(r);
        window.scrollTo({ top: 0 });
        if (ancre) window.setTimeout(() => document.getElementById(ancre)?.scrollIntoView({ behavior: "smooth", block: "center" }), 300);
        // le chargement PS2 regarde si la nouvelle page a fini de charger
        pageChangee();
      };
      // depuis le menu : la nouvelle page se pose derrière lui et il se replie dans la même image, sur elle
      // (rien de la page, ni la barre du haut, ne change avant que le menu commence à se refermer)
      change();
      if (menu) setMenu(false);
      else fondreBarre();
    },
    [CHEMIN, vue, setMenu, menu, fondreBarre],
  );

  // une seule chose ouverte à la fois : menu, recherche, paramètres, audio, vidéo
  useSeul("menu", menu, () => setMenu(false));
  useSeul("recherche", cherche && !rechFerme, () => fermerRecherche());
  useLecteursNatifs();

  // « Retourner au menu » (page 404) : le site s'ouvre directement sur son menu
  useEffect(() => {
    try {
      if (sessionStorage.getItem("fjhc-ouvrir-menu")) {
        sessionStorage.removeItem("fjhc-ouvrir-menu");
        const id = window.setTimeout(() => setMenu(true), 400);
        return () => window.clearTimeout(id);
      }
    } catch {}
  }, [setMenu]);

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
    const cl = ["c34-actif", "st-moderne", geist.variable, geistMono.variable, sansModerne.variable, policeTitre.variable, policeTexte.variable, policeSous.variable];
    h.classList.add(...cl);
    return () => h.classList.remove(...cl);
  }, []);

  // l'écran Projets se lit sur <html> par une classe (pas de :has() sur <html>, qui recalculerait toute la page)
  useEffect(() => {
    document.documentElement.classList.toggle("vue-projets", vue === "projets");
    return () => document.documentElement.classList.remove("vue-projets");
  }, [vue]);

  // au défilement : la barre du haut devient noire
  useEffect(() => {
    let raf = 0;
    const maj = () => {
      raf = 0;
      const y = window.scrollY;
      const el = racine.current;
      if (!el) return;
      el.style.setProperty("--sy", String(Math.round(Math.min(y, 900))));
      // la distance jusqu’au bas de la page : le flou du bas s’efface quand on y arrive (le pied reste net)
      el.style.setProperty("--sb", String(Math.round(Math.min(900, Math.max(0, document.documentElement.scrollHeight - window.innerHeight - y)))));
      el.classList.toggle("defile", y > 8);
    };
    const defile = () => {
      if (!raf) raf = requestAnimationFrame(maj);
    };
    maj();
    window.addEventListener("scroll", defile, { passive: true });
    window.addEventListener("resize", defile);
    // la page change de hauteur (images, dépliages) : on recalcule la distance au bas
    const ro = new ResizeObserver(defile);
    ro.observe(document.body);
    if (racine.current) ro.observe(racine.current);
    const main = racine.current?.querySelector(".c-main");
    if (main) ro.observe(main);
    return () => {
      window.removeEventListener("scroll", defile);
      window.removeEventListener("resize", defile);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [vue]);

  // apparition douce de ce qui est sous l'écran, au défilement (pas d'animation entre les pages)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>(".c-main .x-hero-t, .c-main .c-tile, .c-main .c-partie, .c-main .c-titre-sec, .c-main .x-section, .c-main .c-ciel-carte, .c-main .c-tags, .c-main .c-pts"));
    const io = new IntersectionObserver(
      (l) =>
        l.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("vu");
            entree80(e.target);
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -4% 0px" },
    );
    els.forEach((el) => {
      if (el.getBoundingClientRect().top > window.innerHeight) {
        el.classList.add("c-rev");
        io.observe(el);
      }
    });
    // un saut (lien, recherche) peut passer par-dessus des blocs : ceux déjà dépassés apparaissent aussi
    let raf = 0;
    const rattrape = () => {
      raf = 0;
      els.forEach((el) => {
        if (el.classList.contains("c-rev") && !el.classList.contains("vu") && el.getBoundingClientRect().top < window.innerHeight * 0.96) {
          el.classList.add("vu");
          entree80(el);
          io.unobserve(el);
        }
      });
    };
    const surDefile = () => {
      if (!raf) raf = requestAnimationFrame(rattrape);
    };
    window.addEventListener("scroll", surDefile, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", surDefile);
      cancelAnimationFrame(raf);
    };
  }, [vue]);

  const citations = useMemo(() => (etoiles ?? []).filter((e) => e.genre !== "projet" && e.texte?.trim()), [etoiles]);
  const projets = useMemo(() => (etoiles ?? []).filter((e) => e.genre === "projet"), [etoiles]);
  const index = useMemo<Resultat[]>(
    () => [
      { titre: "Étoiles", ou: "Page", vue: "accueil", icone: "star" },
      { titre: "Bienvenue", ou: "Page", vue: "bienvenue", icone: "home" },
      { titre: "Qui suis-je", ou: "Page", vue: "qui", icone: "person" },
      { titre: "Projets", ou: "Page", vue: "projets", icone: "folder" },
      { titre: "Outils", ou: "Page", vue: "outils", icone: "build" },
      { titre: "Boutique · Pulpys Shop", ou: "Page", vue: "boutique", icone: "panier" },
      ...JEUX.map((j) => ({ titre: j.nom, ou: "Jeu", vue: "outils" as Vue, lien: j.lien, icone: "star" as NomIcone, mots: "jeu jeux jouer game " + (j.id === "choisir" ? "hasard choisir décider hésiter cadran roue tirage лагўар " : "quiz ") + j.texte })),
      { titre: "Quiz du jour", ou: "Smevaydessi", vue: "outils", lien: "/smevaydessi?jour", icone: "star", mots: "jeu jeux jouer question" },
      ...ARTICLES.map((a) => ({ titre: a.nom, ou: "Boutique", vue: "boutique" as Vue, icone: "panier" as NomIcone })),
      { titre: "La polymathie", ou: "Bienvenue", vue: "bienvenue", ancre: "c-ecoutes", icone: "folder" },
      { titre: "L’autoromantisme", ou: "Bienvenue", vue: "bienvenue", ancre: "c-ecoutes", icone: "folder" },
      { titre: "TTHPI et TDAH", ou: "Bienvenue", vue: "bienvenue", ancre: "c-ecoutes", icone: "folder" },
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

  // les pensées que l'on découvre en tirant l'accueil : les citations de Franck (modifiables en mode édition)
  // et les phrases de son rapport
  const pensees = useMemo(
    () => [...(etoiles ?? []).filter((e) => e.genre !== "projet" && e.texte.trim()).map((e) => e.texte.trim()), ...[3, 4, 2].map((i) => t(RAPPORT[i]!))],
    [etoiles, t],
  );

  return (
    <div ref={racine} className={`c34 st-moderne vue-${vue}${menu ? " menu-on" : ""} ${geist.variable} ${geistMono.variable} ${sansModerne.variable} ${policeTitre.variable} ${policeTexte.variable} ${policeSous.variable}`}>
      <RadioRacine>
      <Defile cle={vue} />
      <Parallaxe />
      <Lumiere />
      <Reseau />
      <VeilleCommandes />
      <BleuIci />
      {/* les bords de l'écran : ce qui défile s'amincit et se floute en haut et en bas */}
      <div className="c-bord haut" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="c-bord bas" aria-hidden="true"><i /><i /><i /><i /></div>
      <header className={`c-sh${cherche && !rechFerme ? " cherche" : ""}${menu ? " menu-ouvert" : menuFerme || barreFond ? " menu-ferme" : ""}`}>
        <button type="button" className="c-sh-nom" onClick={() => aller("bienvenue")} aria-label="Franck J.H. Christen">
          {/* la place des deux logos ; on les peint juste après l'en-tête (voir .x-logo-inv) */}
          <span className="x-marque x-logo-place" role="img" aria-label="FJHC" />
        </button>
        <RadioTemoin />
        <Recherche ouvert={cherche} fermant={rechFerme} ouvrir={() => (setMenu(false), setCherche(true))} fermer={() => fermerRecherche()} index={index} choisir={(r) => fermerRecherche(() => (r.lien ? window.location.assign(r.lien) : aller(r.vue, r.rubrique ?? null, r.ancre)))} />
        <span className="c-sh-param">
          <Parametres />
        </span>
        <button type="button" className={`c-sh-ic c-burger${menu ? " ouvert" : ""}`} aria-label={t("Menu")} aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
          <Icone nom="menu" ph="plus" className="c-burger-plus" />
          <Icone nom="close" className="c-burger-x" />
        </button>
      </header>
      {/* Les deux logos côte à côte : leurs traits inversent les couleurs de ce qui passe derrière, sans fond.
          Hors de l'en-tête, qui a une transition de vue et ne laisserait pas voir la page derrière lui. */}
      <span className={`x-logo-inv${cherche && !rechFerme ? " cache" : ""}`} aria-hidden="true" style={{ "--masque": MASQUE_LOGO } as CSSProperties} />

      {menu || menuFerme ? (
        <div className={`c-menu${menuFerme && !menu ? " ferme" : ""}`} onClick={() => setMenu(false)}>
          <nav className="c-menu-liste" onClick={(e) => e.stopPropagation()} aria-label={t("Menu")}>
            {ONGLETS.map((o, n) => (
              <button key={o.id} type="button" className={vue === o.id ? "on" : ""} onClick={() => aller(o.id)} style={{ "--n": n } as CSSProperties}>
                <b className="c-menu-n">{String(n + 1).padStart(2, "0")}</b>
                <span>{t(NOMS[o.id])}</span>
                <Icone nom="chevron_right" />
              </button>
            ))}
          </nav>
          <div className="x-avenir" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="x-h x-actu" onClick={() => aller("projets", "evenements")}>
              <span>{t("Actualité")}</span>
              <small>{t("Tout voir")}</small>
              <Icone nom="arrow_forward" />
            </button>
            {[...EVENEMENTS]
              .filter((ev) => {
                const n = maintenant ?? EVENEMENTS[1].debut;
                return n >= ev.debut && n < ev.fin;
              })
              .reverse()
              .map((ev, k) => (
                <button key={ev.id} type="button" className="x-ev" style={{ "--k": k } as CSSProperties} onClick={() => aller("projets", "evenements")}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={ev.id === "aube" ? "/explorer/autoromantisme.webp" : "/explorer/endurreisen.webp"} alt="" />
                  <span>
                    <b>{ev.nom}</b>
                    <small>
                      {new Date(ev.debut).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" })} → {new Date(ev.fin).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Paris" })}
                    </small>
                  </span>
                  <Icone nom="arrow_forward" />
                </button>
              ))}
          </div>
          <RadioPanneau />
        </div>
      ) : null}

      <main className="c-main">
        {vue === "accueil" ? <Accueil aller={aller} chercher={() => setCherche(true)} /> : null}
        {vue === "bienvenue" ? <Bienvenue /> : null}
        {vue === "bienvenue" ? <Pensee textes={pensees} /> : null}
        {vue === "qui" ? <Qui /> : null}
        {vue === "outils" ? <Outils base={base} /> : null}
        {vue === "boutique" ? <Boutique /> : null}
        {vue === "projets" ? <Projets citations={citations} projets={projets} charge={etoiles === null} rubrique={rubrique} setRubrique={setRubrique} /> : null}
        {/* le pied du site : la signature, qui s'allume en dernier */}
        <footer className="c-pied c-pied-signature" key={vue}>
          <Signature />
        </footer>
      </main>
      </RadioRacine>
    </div>
  );
}

/** Le fondu de la barre du haut entre deux pages (ms), le même que c-sh-ferme dans c34.css. */
const DUREE_BARRE = 900;

/* ============================== PAGES SERRÉES ============================== */

/**
 * Une page qui dépasse à peine l'écran se resserre pour tenir entière : on retire ses grands espaces
 * (marge du pied de page, vide du bas…) au lieu de la faire défiler pour quelques lignes. Une page
 * vraiment longue garde ses espaces et défile. La mesure se fait sans le resserrage, dans la même image
 * (rien ne clignote), à l'ouverture de la page, quand l'écran change de taille et quand le contenu bouge.
 */
function useSerre(racine: React.RefObject<HTMLDivElement | null>, vue: string) {
  useEffect(() => {
    const r = racine.current;
    const main = r?.querySelector(".c-main");
    if (!r || !main) return;
    const mesure = () => {
      r.classList.remove("serre");
      const depasse = document.documentElement.scrollHeight - window.innerHeight;
      // ce que le resserrage peut gagner : environ 180 px (pied de page, vides)
      r.classList.toggle("serre", depasse > 0 && depasse <= 200);
    };
    let id = 0;
    const plusTard = () => {
      window.cancelAnimationFrame(id);
      id = window.requestAnimationFrame(mesure);
    };
    const ro = new ResizeObserver(plusTard);
    ro.observe(main);
    window.addEventListener("resize", plusTard);
    const t = window.setTimeout(plusTard, 900);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", plusTard);
      window.clearTimeout(t);
      window.cancelAnimationFrame(id);
      r.classList.remove("serre");
    };
  }, [racine, vue]);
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
    // sans rien taper : toutes les pages, puis les jeux et le quiz du jour (aucun n'est coupé quand un jeu s'ajoute)
    if (!m) return index.filter((r) => r.ou === "Page" || r.lien);
    return index.filter((r) => norm(`${t(r.titre)} ${r.titre} ${t(r.ou)} ${r.mots ?? ""}`).includes(m)).slice(0, 14);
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
  // La loupe, d'après le croquis : deux gestes, rien de plus.
  // 1. elle pivote autour de son verre : le manche remonte jusqu'à l'horizontale ;
  // 2. la lunette s'étire en pilule, le manche reste accroché au bout droit, et devient la barre.
  const barre = useRef<HTMLDivElement>(null);
  const fond = useRef<HTMLDivElement>(null);
  const geo = useRef({ hx: 0, hy: 0, mil: 0, W: 0, cx: 0, cy: 0 });
  const toile = useRef<HTMLCanvasElement>(null);
  const mesure = useCallback(() => {
    const b = barre.current?.querySelector(".c-rech-loupe")?.getBoundingClientRect();
    const sh = barre.current?.closest(".c-sh")?.getBoundingClientRect();
    const logo = barre.current?.closest(".c-sh")?.querySelector(".x-logo-place")?.getBoundingClientRect();
    if (!b || !sh) return;
    const cx = b.left + b.width / 2 - sh.left;
    const cy = b.top + b.height / 2 - sh.top;
    // sur un téléphone, le logo et les boutons s'effacent pendant la recherche : la barre prend toute la largeur
    const marge = sh.width < 700 ? 16 : (logo ? logo.right - sh.left : 50) + 16;
    const W = Math.max(180, Math.min(560, sh.width - 2 * marge));
    const mil = sh.width / 2;
    geo.current = { hx: cx + 2.4, hy: cy, mil, W, cx, cy };
    const f = fond.current;
    if (f) {
      f.style.setProperty("--rl", `${sh.left + mil - W / 2}px`);
      f.style.setProperty("--rw", `${W}px`);
      f.style.setProperty("--rb", `${sh.top + cy + 20}px`);
    }
    const c = barre.current;
    if (c) {
      c.style.setProperty("--g", `${mil - W / 2}px`);
      c.style.setProperty("--hx", `${mil + W / 2}px`);
      c.style.setProperty("--hy", `${cy}px`);
    }
  }, []);
  // Un seul tracé, continu, du repos à la barre (aucune image de remplacement, donc aucun saut) :
  // 1. (0 → 0,4) le manche pivote autour du verre, de 45° jusqu'à l'horizontale, et rentre dans le verre ;
  // 2. (0,25 → 1) le verre s'étire en barre des deux côtés à la fois, s'aplatit, ses coins se resserrent,
  //    et son intérieur s'assombrit peu à peu. Peint à la pleine finesse de l'écran, sans crénelage.
  const dessine = useCallback((p: number) => {
    const { cx, cy, mil, W } = geo.current;
    if (!cx) return;
    const cv = toile.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const CW = Math.max(1, Math.round(cv.clientWidth * dpr)), CH = Math.max(1, Math.round(cv.clientHeight * dpr));
    if (cv.width !== CW || cv.height !== CH) {
      cv.width = CW;
      cv.height = CH;
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, CW, CH);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cl = (x: number) => Math.min(1, Math.max(0, x));
    const doux = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const sort = (x: number) => 1 - Math.pow(1 - x, 4);
    const R = 6.5;
    // le verre au repos : un peu en haut à gauche du centre, pour que verre + manche soient centrés
    const gx = cx - 1.6, gy = cy - 1.6;
    const tour = doux(cl(p / 0.4));
    const et = sort(cl((p - 0.25) / 0.75));
    const ht = sort(cl((p - 0.4) / 0.6));
    // la barre : ses deux bords rejoignent leur place, le centre glisse du verre au milieu de l'en-tête
    const g = gx - R + (mil - W / 2 - (gx - R)) * et;
    const d = gx + R + (mil + W / 2 - (gx + R)) * et;
    const h = 2 * R + (40 - 2 * R) * ht;
    const y = gy + (cy - gy) * et;
    const w = Math.max(h, d - g);
    const x0 = (g + d) / 2 - w / 2;
    // nouvel UI : la barre finit en verre arrondi (même geste, autre habit)
    const verre = document.documentElement.classList.contains("ui-verre");
    const rayon = Math.min(h / 2, w / 2) * (1 - ht) + (verre ? Math.min(16, h / 2) : 1) * ht;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.roundRect(x0, y - h / 2, w, h, rayon);
    if (et > 0) {
      ctx.fillStyle = verre ? `rgba(14,20,40,${(0.82 * cl(et * 1.6)).toFixed(3)})` : `rgba(13,14,17,${(0.92 * cl(et * 1.6)).toFixed(3)})`;
      ctx.fill();
    }
    ctx.strokeStyle = verre ? `rgba(255,255,255,${(1 - 0.62 * ht).toFixed(3)})` : "#fff";
    ctx.lineWidth = 1.8 - 0.3 * ht;
    ctx.stroke();
    // le manche : il part du bord du verre, pivote, puis rentre dans la barre qui s'étire
    const ang = (45 * (1 - tour) * Math.PI) / 180;
    const long = 5.6 * (1 - cl(et * 1.8));
    if (long > 0.15) {
      const ax = gx + R * Math.cos(ang), ay = gy + R * Math.sin(ang);
      const sx = ax + (x0 + w - ax) * et, sy = ay + (y - ay) * et;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + long * Math.cos(ang), sy + long * Math.sin(ang));
      ctx.lineWidth = 2.2;
      ctx.stroke();
    }
  }, []);
  const boite = barre;
  // une ligne de temps : 0,85 s pour ouvrir, 0,55 s pour refermer (les mêmes gestes à l'envers)
  const temps = useRef({ t: 0, raf: 0, last: 0 });
  useEffect(() => {
    const cible = ouvert && !fermant ? 1 : 0;
    const duree = cible ? 850 : 550;
    const st = temps.current;
    const pose = () => {
      boite.current?.style.setProperty("--p", st.t.toFixed(4));
      dessine(st.t);
    };
    cancelAnimationFrame(st.raf);
    st.last = 0;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      st.t = cible;
      pose();
      return;
    }
    const pas = (now: number) => {
      const dt = st.last ? Math.min(50, now - st.last) : 16;
      st.last = now;
      st.t = cible > st.t ? Math.min(cible, st.t + dt / duree) : Math.max(cible, st.t - dt / duree);
      pose();
      st.raf = st.t !== cible ? requestAnimationFrame(pas) : 0;
    };
    // à la fermeture, les résultats remontent d'abord dans la barre ; la barre ne redevient loupe qu'après
    const attente = !cible && fermant ? 220 : 0;
    const id = window.setTimeout(() => (st.raf = requestAnimationFrame(pas)), attente);
    return () => (window.clearTimeout(id), cancelAnimationFrame(st.raf));
  }, [ouvert, fermant, dessine, boite]);
  useEffect(() => {
    mesure();
    dessine(ouvert && !fermant ? 1 : 0);
    const r = () => (mesure(), dessine(parseFloat(barre.current?.style.getPropertyValue("--p") || "0")));
    window.addEventListener("resize", r);
    return () => window.removeEventListener("resize", r);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ouvert]);
  return (
    <>
      <div className={`c-rech${etat}`} ref={barre}>
        <canvas ref={toile} className="c-loupe" aria-hidden="true" />
        <button type="button" className="c-rech-loupe" aria-label={t("Rechercher")} onClick={() => (ouvert ? ref.current?.focus() : ouvrir())} />
        <div className="c-rech-champ">
        <input
          ref={ref}
          value={q}
          tabIndex={ouvert ? 0 : -1}
          aria-hidden={!ouvert}
          onChange={(e) => (setQ(e.target.value), setSel(0))}
          placeholder={t("Rechercher…")}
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
      </div>
      {ouvert ? (
        <div className={`c-rech-fond${fermant ? " ferme" : ""}`} onClick={fini} ref={fond}>
          <div className="c-rech-res" onClick={(e) => e.stopPropagation()}>
            <div className="c-rech-liste" key={q.trim() ? "r" : "s"}>
              {res.map((r, k) => (
                <button
                  key={`${r.titre}-${r.ou}-${k}`}
                  type="button"
                  className={`${k === sel ? "sel" : ""}${r.lien ? " entier" : ""}`}
                  onPointerEnter={() => setSel(k)}
                  onClick={() => choisir(r)}
                  style={{ "--k": k } as CSSProperties}
                >
                  <span className="c-rech-n">{k + 1}</span>
                  <span className="txt">
                    <b>
                      <Surligne texte={t(r.titre)} q={q} />
                    </b>
                    <small>{t(r.ou)}</small>
                  </span>
                  <Icone nom="arrow_forward" />
                </button>
              ))}
            </div>
            {q.trim() && res.length === 0 ? <p className="c-rien">{t("Rien trouvé.")}</p> : null}
          </div>
          <p className="c-rech-compte" onClick={(e) => e.stopPropagation()}>
            {q.trim() ? `${res.length} ${t(res.length > 1 ? "résultats" : "résultat")}` : t("Suggestions")}
            <span className="c-rech-touches" aria-hidden="true">
              <kbd>↑</kbd><kbd>↓</kbd> {t("naviguer")} <kbd>↵</kbd> {t("ouvrir")} <kbd>esc</kbd> {t("fermer")}
            </span>
          </p>
        </div>
      ) : null}
    </>
  );
}

/* ============================== ÉTOILES (accueil) ============================== */

function Accueil({ aller, chercher }: { aller: (v: Vue) => void; chercher: () => void }) {
  const t = useTraduire();
  const [ouvert, setOuvert] = useState<Vue | (typeof JEUX)[number]["id"] | null>(null);
  const fete = useFete();
  // la fermeture rejoue l'ouverture à l'envers (le panneau se replie, le viseur s'efface), puis tout se retire
  const [sortie, setSortie] = useState(false);
  const minuterie = useRef(0);
  const fermer = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setOuvert(null);
    setSortie(true);
    requestAnimationFrame(() => accelere(document.querySelector(".c-accueil")));
    window.clearTimeout(minuterie.current);
    minuterie.current = window.setTimeout(() => {
      setOuvert(null);
      setSortie(false);
    }, 280);
  }, []);
  const choisir = (v: NonNullable<typeof ouvert>) => {
    window.clearTimeout(minuterie.current);
    setSortie(false);
    if (ouvert === v) fermer();
    else setOuvert(v);
  };
  useEffect(() => () => window.clearTimeout(minuterie.current), []);
  // le viseur et le panneau se jouent à la même vitesse que le reste du site
  useEffect(() => {
    if (!ouvert) return;
    const id = requestAnimationFrame(() => {
      accelere(document.querySelector(".c-accueil .c-ap"));
      accelere(document.querySelector(".c-accueil .c-et.ici"));
    });
    return () => cancelAnimationFrame(id);
  }, [ouvert]);
  useSeul("accueil-carte", ouvert !== null, () => fermer());
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && fermer();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [fermer]);
  const jeu = JEUX.find((j) => j.id === ouvert) ?? null;
  const p = ouvert && !jeu ? pageDe(ouvert as Vue) : null;
  const numero = p ? PAGES_PLUS.indexOf(p) : 0;
  // propositions d'accueil : /test?accueil=1 à 4
  const [style, setStyle] = useState(1);
  useEffect(() => {
    const n = Number(new URLSearchParams(window.location.search).get("accueil"));
    if (n >= 1 && n <= 4) setStyle(n);
  }, []);
  return (
    <section className={`c-accueil a${style}${ouvert ? " ouvert" : ""}${sortie ? " sortie" : ""}`}>
      <div className="x-section c-pad">
        <Surtitre texte={style === 3 ? t("Franck J. H. Christen") : t("La constellation")} />
        <h1 className="x-titre x-titre-s" data-pas="2">{style === 3 ? (<>Franck<br /><em className="c-mot">Christen</em></>) : <Tape texte={t("Constellation")} />}</h1>
      </div>
      <div className="c-ciel-carte" data-pas="3" onClick={() => ouvert && fermer()}>
        <div className="c-ciel-fond" aria-hidden="true" />
        <CielVivant fete={fete !== null} />
        <span className="c-fig">FIG. 01 — {t("Constellation").toUpperCase()}</span>
        <span className={`c-coord${fete ? " fete" : ""}`}>{fete ? `${t(fete.texte)}${fete.an ? ` ${fete.an}` : ""}` : "RA 17h42 · DEC −23°"}</span>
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
            const pg = PAGES_PLUS.find((z) => z.etoile === k) ?? JEUX.find((z) => z.etoile === k);
            const style = { left: `${x * 100}%`, top: `${y * 100}%`, "--k": k, "--t": LE_LONG[k] ?? 1 } as CSSProperties;
            if (pg)
              return (
                <button
                  key={k}
                  type="button"
                  className={`c-et nav k${k}${ouvert === pg.id ? " ici" : ""}${ouvert && ouvert !== pg.id ? " eteint" : ""}`}
                  style={style}
                  onClick={(e) => {
                    e.stopPropagation();
                    choisir(pg.id);
                  }}
                  aria-label={t(pg.nom)}
                >
                  <b className="c-viseur" aria-hidden="true" />
                  <i />
                  <em>{"lien" in pg ? nomCourt(pg.nom) : t(pg.nom)}</em>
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
      <p className="c-legende c-pad" data-pas="4">{t("Chaque étoile est une page. Touche-la pour voir ce qu’elle contient, puis entre.")}</p>

      {p ? (
        <div className="c-ap pas-on" key={p.id} role="dialog" aria-label={t(p.nom)}>
                    <div className="c-ap-h">
            <span className="c-ap-num">0{numero}</span>
            <div>
              <small>
                0{numero} · {t("Page")}
              </small>
              <b>
                <Tape texte={t(p.nom)} />
              </b>
            </div>
            <button type="button" className="c-x" onClick={fermer} aria-label={t("Fermer")}>
              <Icone nom="close" />
            </button>
          </div>
          <q className="c-q">{t(p.accroche).replace(/^[«“„”]\s*|\s*[»”“]$/g, "")}</q>
          <p className="c-lab">{t("Dans cette page")}</p>
          <div className="c-sl">
            {p.contenu.map((c, k) => (
              <p key={c} style={{ "--k": k } as CSSProperties}>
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
      {/* les jeux ont leur étoile : la fiche montre la pochette, « Jouer » ouvre le jeu */}
      {jeu ? (
        <div className="c-ap pas-on" key={jeu.id} role="dialog" aria-label={jeu.nom}>
          <div className="c-ap-h">
            <span className="c-ap-num">0{PAGES_PLUS.length + JEUX.indexOf(jeu)}</span>
            <div>
              <small>
                0{PAGES_PLUS.length + JEUX.indexOf(jeu)} · {t("Jeu")}
              </small>
              <b>
                <Tape texte={jeu.nom} />
              </b>
            </div>
            <button type="button" className="c-x" onClick={fermer} aria-label={t("Fermer")}>
              <Icone nom="close" />
            </button>
          </div>
          <button type="button" className="c-ap-pochette" onClick={() => window.location.assign(jeu.lien)} aria-label={`${t("Jouer")} · ${jeu.nom}`}>
            <Pochette jeu={jeu} />
          </button>
          <p className="c-ap-texte">{t(jeu.texte)}</p>
          <div className="c-ap-deux">
            {jeu.autre ? (
              <button type="button" className="c-bt" onClick={() => window.location.assign(jeu.autre.lien)}>
                <span>{t(jeu.autre.nom)}</span>
              </button>
            ) : null}
            <button type="button" className="c-bt c-pri" onClick={() => window.location.assign(jeu.lien)}>
              <span>{t("Jouer")}</span>
              <Icone nom="arrow_forward" />
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

/* ============================== BIENVENUE ============================== */

function Bienvenue() {
  const t = useTraduire();
  const corps = useRef<HTMLDivElement>(null);
  const [partie, setPartie] = useState(-1);
  // la partie que l'on lit : son titre passe sur fond de nuages ; le rail de gauche se remplit
  useEffect(() => {
    let raf = 0;
    const maj = () => {
      raf = 0;
      const el = corps.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      el.style.setProperty("--rail", Math.min(1, Math.max(0, (vh * 0.6 - r.top) / Math.max(1, r.height))).toFixed(3));
      let cur = -1;
      el.querySelectorAll<HTMLElement>(".c-bv-partie").forEach((p, k) => {
        if (p.getBoundingClientRect().top < vh * 0.42) cur = k;
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = el.querySelectorAll(".c-bv-partie").length - 1;
      setPartie(cur);
    };
    const f = () => void (raf ||= requestAnimationFrame(maj));
    maj();
    window.addEventListener("scroll", f, { passive: true });
    window.addEventListener("resize", f);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", f);
      window.removeEventListener("resize", f);
    };
  }, []);
  const parties = [
    {
      titre: "Bienvenue",
      contenu: (
        <div className="c-bv-texte">
          <p>{t("Bonjour, je m’appelle Franck J. H. Christen H. M. B. K.")}</p>
          <p>{t("Ici, je publie ce que je fais : mes projets, mes idées, mes recherches, ma voix.")}</p>
          <p>{t("Polymathe et autoromantique, je relie ce qui semble séparé.")}</p>
          <p>{t("Prends ton temps.")}</p>
        </div>
      ),
    },
    {
      titre: "Découvrir",
      contenu: (
        <div className="c-bv-ecoutes">
          {ECOUTES.map((e) => (
            <Ecoute key={e.id} e={e} />
          ))}
        </div>
      ),
    },
    { titre: "Jouer", contenu: <JeuxTuiles /> },
  ];
  return (
    <section className="c-page c-bv c-bv-ecran">
      <header className="c-bv-hero">
        <div className="x-hero-fond" aria-hidden="true" data-pas="0.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/franck-enfant-1500.webp" alt="" />
        </div>
        <div className="c-bv-hero-t">
          <h1 className="c-bv-titre" data-pas="1">
            <Tape texte={t("Bienvenue")} />
          </h1>
          <JeSuis />
          <button type="button" className="c-bv-descendre" data-pas="2" aria-label={t("Descendre")} onClick={() => corps.current?.scrollIntoView({ behavior: "smooth", block: "start" })}>
            <Icone nom="expand_more" />
          </button>
        </div>
      </header>
      <div className="c-bv-corps" ref={corps}>
        <i className="c-bv-rail" aria-hidden="true" />
        {parties.map((p, k) => (
          <section key={p.titre} className={`c-bv-partie${partie === k ? " ici" : ""}${partie > k ? " lue" : ""}`}>
            <h2 className="c-bv-h">
              <span className="c-bv-nom">
                <video className="c-nuages" src="/media/nuages.mp4" poster="/media/nuages.jpg" autoPlay muted loop playsInline preload="auto" aria-hidden="true" />
                <span>{t(p.titre)}</span>
              </span>
              <i className="c-bv-trait" aria-hidden="true" />
              <b>{String(k + 1).padStart(2, "0")}</b>
            </h2>
            {p.contenu}
          </section>
        ))}
      </div>
    </section>
  );
}

/** Une écoute : le lecteur du site (le même que la radio), puis le texte et la transcription. */
function Ecoute({ e }: { e: (typeof ECOUTES)[number] }) {
  const t = useTraduire();
  const { locale } = useLocale();
  const langue: LangueTranscription = estEtrangere(locale) ? locale : "fr";
  const ref = useRef<HTMLAudioElement>(null);
  const [lit, setLit] = useState(false);
  const [pos, setPos] = useState(0);
  const [duree, setDuree] = useState(0);
  // le son a pu lire sa durée avant que la page ne soit prête : on la reprend au montage
  useEffect(() => {
    const d = ref.current?.duration;
    if (d && Number.isFinite(d)) setDuree(d);
  }, []);
  const [texte, setTexte] = useState(false);
  const basculer = () => {
    const a = ref.current;
    if (!a) return;
    if (a.paused) void a.play().catch(() => {});
    else a.pause();
  };
  const ouvert = lit || pos > 0;
  // un autre audio, une vidéo ou un menu s'ouvre : l'écoute se met en pause
  useSeul(`ecoute-${e.audio}`, lit, () => ref.current?.pause());
  return (
    <div className={`c-ec${ouvert ? " ouvert" : ""}${lit ? " lit" : ""}`}>
      <audio
        ref={ref}
        className="c-son"
        src={e.audio}
        preload="metadata"
        onPlay={() => setLit(true)}
        onPause={() => setLit(false)}
        onEnded={(x) => {
          setLit(false);
          x.currentTarget.currentTime = 0;
          setPos(0);
        }}
        onTimeUpdate={(x) => setPos(x.currentTarget.currentTime)}
        onLoadedMetadata={(x) => setDuree(x.currentTarget.duration)} onDurationChange={(x) => Number.isFinite(x.currentTarget.duration) && setDuree(x.currentTarget.duration)}
      />
      <Lecteur
        titre={t(e.titre).replace(/^L’/, "")}
        joue={lit}
        t={pos}
        duree={duree}
        onde={ENVELOPPES[e.audio]}
        basculer={basculer}
        aller={(x) => {
          const a = ref.current;
          if (a && duree) a.currentTime = Math.min(1, Math.max(0, x)) * duree;
        }}
      />
      {ouvert ? (
        <div className="c-ec-plus">
          <p>{t(e.texte)}</p>
          <button type="button" className="c-lien" onClick={() => setTexte((x) => !x)}>
            {t("Transcription")}
            <Icone nom={texte ? "expand_less" : "expand_more"} />
          </button>
        </div>
      ) : null}
      {texte && ouvert ? (
        <Transcription
          paragraphes={TRANSCRIPTIONS[e.id][langue]}
          langue={langue}
          part={duree ? pos / duree : 0}
          aller={(x) => {
            const a = ref.current;
            if (a && duree) a.currentTime = x * duree;
          }}
        />
      ) : null}
    </div>
  );
}

/** La transcription : des paragraphes numérotés ; celui qu'on entend s'éclaire, on touche un paragraphe pour l'écouter. */
/** Le temps qu'on laisse à qui fait défiler la transcription lui-même, avant d'y revenir. */
const TR_LIBRE = 5000;

/**
 * La transcription suit l'écoute mot à mot : le mot entendu s'éclaire, ceux déjà dits s'atténuent, et le
 * texte défile tout seul ligne après ligne. On peut défiler soi-même : une petite barre se vide en cinq
 * secondes (un compte à rebours à côté), et sans nouveau geste on revient là où l'on en est.
 * Toucher un mot y emmène le son.
 */
function Transcription({ paragraphes, langue, part, aller }: { paragraphes: string[]; langue: string; part: number; aller: (x: number) => void }) {
  const t = useTraduire();
  const boite = useRef<HTMLDivElement>(null);
  // chaque mot reçoit son début dans le temps, au prorata du nombre de lettres qui le précèdent
  const { mots, debuts, premiers } = useMemo(() => {
    const total = paragraphes.reduce((n, p) => n + p.length, 0) || 1;
    const debuts: number[] = [];
    const premiers: number[] = [];
    const mots: ({ m: string; k: number } | null)[][] = [];
    let cumul = 0;
    for (const p of paragraphes) {
      premiers.push(debuts.length);
      const l: ({ m: string; k: number } | null)[] = [];
      for (const m of p.split(/(\s+)/)) {
        if (m.trim()) {
          debuts.push(cumul / total);
          l.push({ m, k: debuts.length - 1 });
        } else if (m) l.push(null);
        cumul += m.length;
      }
      mots.push(l);
    }
    return { mots, debuts, premiers };
  }, [paragraphes]);
  // le mot entendu (recherche par dichotomie)
  let bas = 0;
  let haut = debuts.length - 1;
  while (bas < haut) {
    const m = (bas + haut + 1) >> 1;
    if ((debuts[m] ?? 0) <= part) bas = m;
    else haut = m - 1;
  }
  const mot = bas;
  let ici = 0;
  premiers.forEach((k, i) => {
    if (mot >= k) ici = i;
  });
  const enCours = part > 0;

  // défilement à la main : on suspend le suivi, et on y revient après cinq secondes sans geste
  const [libre, setLibre] = useState(0); // 0 : le texte suit ; sinon, un numéro qui relance la barre
  const minuteur = useRef(0);
  const ligne = useRef(-1);
  const [reste, setReste] = useState(5);
  useEffect(() => {
    const b = boite.current;
    if (!b) return;
    const geste = () => {
      setLibre((n) => n + 1);
      setReste(5);
      window.clearTimeout(minuteur.current);
      minuteur.current = window.setTimeout(() => {
        setLibre(0);
        ligne.current = -1;
      }, TR_LIBRE);
    };
    // les vrais gestes (molette, doigt, clavier, barre du cadre), pas le défilement automatique
    const evts = ["wheel", "touchmove", "keydown"] as const;
    evts.forEach((e) => b.addEventListener(e, geste, { passive: true }));
    const presse = (e: PointerEvent) => {
      if (e.offsetX > b.clientWidth) geste(); // la barre de défilement du cadre
    };
    b.addEventListener("pointerdown", presse);
    return () => {
      evts.forEach((e) => b.removeEventListener(e, geste));
      b.removeEventListener("pointerdown", presse);
      window.clearTimeout(minuteur.current);
    };
  }, []);
  // le compte à rebours affiché à côté de la barre
  useEffect(() => {
    if (!libre) return;
    const depart = performance.now();
    const id = window.setInterval(() => setReste(Math.max(1, Math.ceil((TR_LIBRE - (performance.now() - depart)) / 1000))), 200);
    return () => window.clearInterval(id);
  }, [libre]);
  const revenir = () => {
    window.clearTimeout(minuteur.current);
    setLibre(0);
    ligne.current = -1;
  };
  // le suivi : quand le mot entendu change de ligne, la ligne remonte au tiers du cadre
  useEffect(() => {
    const b = boite.current;
    const w = b?.querySelector<HTMLElement>(`[data-w="${mot}"]`);
    if (!b || !w || !enCours || libre) return;
    // la position du mot dans le texte (mesurée à l'écran : son parent positionné n'est pas le cadre)
    const haut = w.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop;
    if (Math.abs(haut - ligne.current) < 4) return;
    ligne.current = haut;
    b.scrollTo({ top: haut - b.clientHeight / 3, behavior: "smooth" });
  }, [mot, enCours, libre]);

  return (
    <div className={`c-transcription${libre ? " libre" : ""}`} lang={langue} translate="no">
      <p className="c-tr-tete" translate="yes">
        <span>{t("Transcription")}</span>
        {libre && enCours ? (
          <button type="button" className="c-tr-retour" onClick={revenir} aria-label={t("Transcription")}>
            <i key={libre} />
            <b>{reste}</b>
          </button>
        ) : (
          <i />
        )}
        <small>
          {String(ici + 1).padStart(2, "0")} / {String(paragraphes.length).padStart(2, "0")}
        </small>
      </p>
      <div
        ref={boite}
        className="c-tr-texte"
        onClick={(e) => {
          const w = (e.target as HTMLElement).closest<HTMLElement>("[data-w]");
          if (w) {
            aller(debuts[Number(w.dataset.w)] ?? 0);
            revenir();
          }
        }}
      >
        {mots.map((l, i) => (
          <div key={i} data-i={i} className={`c-tr-p${enCours && i === ici ? " ici" : ""}${enCours && i < ici ? " lu" : ""}`}>
            <b>{String(i + 1).padStart(2, "0")}</b>
            <span>
              {l.map((w, j) =>
                w ? (
                  <em key={j} data-w={w.k} className={enCours ? (w.k < mot ? "dit" : w.k === mot ? "dit-ici" : undefined) : undefined}>
                    {w.m}
                  </em>
                ) : (
                  " "
                ),
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================== LA BOUSSOLE DE LECTURE ============================== */

const CAD = { w: 390, h: 160, cx: 195, cy: 330, rOut: 300, rIn: 274, a0: 230, a1: 310, depart: 218 };
const CAD_NOMS = ["Début", "Important", "À retenir", "Fin"];
const CAD_NB = 81;
const pt = (r: number, a: number) => {
  const t = (a * Math.PI) / 180;
  return [CAD.cx + r * Math.cos(t), CAD.cy + r * Math.sin(t)] as const;
};
const f2 = (n: number) => n.toFixed(2);
const arc = (r: number, a: number, b: number) => {
  const [x0, y0] = pt(r, a);
  const [x1, y1] = pt(r, b);
  return `M${f2(x0)} ${f2(y0)}A${r} ${r} 0 0 1 ${f2(x1)} ${f2(y1)}`;
};
const secteur = (a: number, b: number, rIn: number = CAD.rIn, rOut: number = CAD.rOut) => {
  const [x0, y0] = pt(rIn, a);
  const [x1, y1] = pt(rOut, a);
  const [x2, y2] = pt(rOut, b);
  const [x3, y3] = pt(rIn, b);
  return `M${f2(x0)} ${f2(y0)}L${f2(x1)} ${f2(y1)}A${rOut} ${rOut} 0 0 1 ${f2(x2)} ${f2(y2)}L${f2(x3)} ${f2(y3)}A${rIn} ${rIn} 0 0 0 ${f2(x0)} ${f2(y0)}Z`;
};

/**
 * La boussole : un instrument de précision posé en bas de l'écran, sur fond flou.
 * L'anneau se remplit avec la lecture (ressort, pas de saut). Les noms des parties sont gravés dans l'anneau :
 * sous le bleu ils passent en encre sombre (copie découpée par le remplissage). Les graduations grossissent
 * à l'approche de l'index, comme sous une loupe, et une lueur suit l'index.
 */
function Cadran({ vu, partie, pousse, q, setQ, nb, aller }: { vu: boolean; partie: number; pousse: React.MutableRefObject<((p: number) => void) | null>; q: string; setQ: (s: string) => void; nb: number; aller: (k: number) => void }) {
  const t = useTraduire();
  const plein = useRef<SVGPathElement>(null);
  const lueur = useRef<SVGPathElement>(null);
  const sillage = useRef<SVGPathElement>(null);
  const coupe = useRef<SVGPathElement>(null);
  const index = useRef<SVGLineElement>(null);
  const point = useRef<SVGCircleElement>(null);
  const halo = useRef<SVGCircleElement>(null);
  const reflet = useRef<SVGPathElement>(null);
  const degrade = useRef<SVGLinearGradientElement>(null);
  const graduations = useRef<SVGGElement>(null);
  const pourcent = useRef<HTMLElement>(null);
  const boite = useRef<HTMLDivElement>(null);
  const champ = useRef<HTMLInputElement>(null);
  const [cherche, setCherche] = useState(false);
  useRessort(boite, vu ? 1 : 0, "--v", { k: 150, z: 0.82 });
  useRessort(boite, cherche ? 1 : 0, "--c", { k: 210, z: 0.78 });
  const pas = CAD.a1 - CAD.a0;
  const ticks = useMemo(() => Array.from({ length: CAD_NB }, (_, i) => CAD.a0 + (pas * i) / (CAD_NB - 1)), [pas]);
  useEffect(() => {
    const e = { x: 0, v: 0, cible: 0, raf: 0, t: 0 };
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lignes = graduations.current ? Array.from(graduations.current.querySelectorAll("line")) : [];
    const dessine = () => {
      const x = Math.min(1, Math.max(0, e.x));
      const a = CAD.a0 + pas * x;
      const vide = x < 0.002;
      const d = vide ? "" : secteur(CAD.depart, a);
      plein.current?.setAttribute("d", d);
      lueur.current?.setAttribute("d", d);
      coupe.current?.setAttribute("d", vide ? "M0 0Z" : secteur(CAD.depart, a, CAD.rIn - 2, CAD.rOut + 2));
      sillage.current?.setAttribute("d", vide ? "" : secteur(CAD.depart, a, 196, CAD.rIn));
      reflet.current?.setAttribute("d", vide ? "" : arc(CAD.rOut - 1.2, CAD.depart, a));
      // le dégradé suit l'index : sombre loin derrière, clair au bord qui avance
      const [gx] = pt(CAD.rOut, a);
      degrade.current?.setAttribute("x1", f2(Math.min(gx - 60, gx * 0.15)));
      degrade.current?.setAttribute("x2", f2(gx));
      const [ix0, iy0] = pt(CAD.rIn - 6, a);
      const [ix1, iy1] = pt(CAD.rOut + 4, a);
      index.current?.setAttribute("x1", f2(ix0));
      index.current?.setAttribute("y1", f2(iy0));
      index.current?.setAttribute("x2", f2(ix1));
      index.current?.setAttribute("y2", f2(iy1));
      const [px, py] = pt(CAD.rOut, a);
      point.current?.setAttribute("cx", f2(px));
      point.current?.setAttribute("cy", f2(py));
      const [hx, hy] = pt(CAD.rIn + 13, a);
      halo.current?.setAttribute("cx", f2(hx));
      halo.current?.setAttribute("cy", f2(hy));
      boite.current?.style.setProperty("--x", vide ? "0" : "1");
      lignes.forEach((l, i) => {
        const ta = ticks[i]!;
        const ecart = (ta - a) / 2.2;
        const loupe = Math.exp(-ecart * ecart);
        const maj = i % 20 === 0;
        const long = (maj ? 9 : i % 5 === 0 ? 6 : 4) + loupe * 7;
        const [x1, y1] = pt(CAD.rOut + 4 + long, ta);
        l.setAttribute("x2", f2(x1));
        l.setAttribute("y2", f2(y1));
        l.style.opacity = String(Math.min(1, (ta <= a ? 0.85 : maj ? 0.5 : 0.24) + loupe * 0.6));
        l.classList.toggle("on", ta <= a && !vide);
      });
      if (pourcent.current) pourcent.current.textContent = String(Math.round(x * 100));
    };
    const boucle = (tm: number) => {
      const dt = Math.min(1 / 30, e.t ? (tm - e.t) / 1000 : 1 / 60);
      e.t = tm;
      const k = 90;
      const c = 2 * Math.sqrt(k) * 0.9;
      for (let i = 0; i < 4; i++) {
        const acc = -k * (e.x - e.cible) - c * e.v;
        e.v += (acc * dt) / 4;
        e.x += (e.v * dt) / 4;
      }
      if (Math.abs(e.x - e.cible) < 0.0004 && Math.abs(e.v) < 0.001) {
        e.x = e.cible;
        e.raf = 0;
        e.t = 0;
        dessine();
        return;
      }
      dessine();
      e.raf = requestAnimationFrame(boucle);
    };
    pousse.current = (p) => {
      e.cible = p;
      if (calme) {
        e.x = p;
        dessine();
        return;
      }
      if (!e.raf) {
        e.t = 0;
        e.raf = requestAnimationFrame(boucle);
      }
    };
    dessine();
    return () => {
      cancelAnimationFrame(e.raf);
      pousse.current = null;
    };
  }, [pousse, pas, ticks]);
  const quart = (k: number) => [CAD.a0 + (pas * k) / 4, CAD.a0 + (pas * (k + 1)) / 4] as const;
  const bornes = [1, 2, 3].map((k) => CAD.a0 + (pas * k) / 4);
  const rTexte = (CAD.rIn + CAD.rOut) / 2;
  const noms = (classe: string) => (
    <g className={classe}>
      {CAD_NOMS.map((nom, k) => (
        <text key={nom} className={`${k === partie ? "ici" : ""}${k < partie ? " lu" : ""}`} dy="3.1" style={{ "--k": k } as CSSProperties}>
          <textPath href={`#c-cad-voie-${k}`} startOffset="50%" textAnchor="middle">
            {t(nom).toUpperCase()}
          </textPath>
        </text>
      ))}
    </g>
  );
  return (
    <div className={`c-cad${vu ? " vu" : ""}${cherche ? " cherche" : ""}`} ref={boite} aria-label={t("Progression de la lecture")}>
      <svg className="c-cad-svg" viewBox={`0 0 ${CAD.w} ${CAD.h}`} aria-hidden="false">
        <defs>
          <linearGradient ref={degrade} id="c-cad-bleu" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={CAD.w} y2="0">
            <stop offset="0" stopColor="#1a3590" />
            <stop offset=".7" stopColor="#4a7bf2" />
            <stop offset=".94" stopColor="#8fb2ff" />
            <stop offset="1" stopColor="#c4d7ff" />
          </linearGradient>
          <radialGradient id="c-cad-fond" gradientUnits="userSpaceOnUse" cx={CAD.cx} cy={CAD.cy} r={CAD.rIn}>
            <stop offset=".72" stopColor="#000" />
            <stop offset="1" stopColor="#fff" />
          </radialGradient>
          <mask id="c-cad-fondu" maskUnits="userSpaceOnUse" x="0" y="0" width={CAD.w} height={CAD.h}>
            <rect width={CAD.w} height={CAD.h} fill="url(#c-cad-fond)" />
          </mask>
          <radialGradient id="c-cad-halo">
            <stop offset="0" stopColor="#8fb2ff" stopOpacity=".55" />
            <stop offset="1" stopColor="#8fb2ff" stopOpacity="0" />
          </radialGradient>
          <filter id="c-cad-flou" x="-20%" y="-60%" width="140%" height="220%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
          <clipPath id="c-cad-coupe">
            <path ref={coupe} d="M0 0Z" />
          </clipPath>
          {CAD_NOMS.map((nom, k) => {
            const [a, b] = quart(k);
            return <path key={nom} id={`c-cad-voie-${k}`} d={arc(rTexte, a, b)} />;
          })}
        </defs>
        {/* sous l'anneau : arcs concentriques et rayons qui s'effacent vers le centre, sillage bleu */}
        <g mask="url(#c-cad-fondu)">
          <path ref={sillage} className="c-cad-sillage" />
          <path className="c-cad-arc f" d={arc(CAD.rIn - 14, 200, 340)} pathLength={1} />
          <path className="c-cad-arc f2" d={arc(CAD.rIn - 30, 200, 340)} pathLength={1} />
          {bornes.map((a, k) => {
            const [x0, y0] = pt(CAD.rIn, a);
            const [x1, y1] = pt(CAD.rIn - 70, a);
            return <line key={a} className="c-cad-rayon" x1={x0} y1={y0} x2={x1} y2={y1} pathLength={1} style={{ "--k": k } as CSSProperties} />;
          })}
        </g>
        <circle ref={halo} className="c-cad-halo" r="58" fill="url(#c-cad-halo)" />
        {/* l'anneau */}
        <path className="c-cad-piste" d={secteur(200, 340)} />
        <path ref={lueur} className="c-cad-lueur" filter="url(#c-cad-flou)" />
        <path ref={plein} className="c-cad-plein" />
        <path ref={reflet} className="c-cad-reflet" />
        {noms("c-cad-noms")}
        <g clipPath="url(#c-cad-coupe)">{noms("c-cad-noms encre")}</g>
        {bornes.map((a, k) => {
          const [x0, y0] = pt(CAD.rIn, a);
          const [x1, y1] = pt(CAD.rOut, a);
          return <line key={a} className="c-cad-borne" x1={x0} y1={y0} x2={x1} y2={y1} style={{ "--k": k } as CSSProperties} />;
        })}
        <path className="c-cad-arc o" d={arc(CAD.rOut, 200, 340)} pathLength={1} />
        <path className="c-cad-arc i" d={arc(CAD.rIn, 200, 340)} pathLength={1} />
        <g ref={graduations} className="c-cad-grad">
          {ticks.map((a, i) => {
            const [x0, y0] = pt(CAD.rOut + 4, a);
            return <line key={i} x1={f2(x0)} y1={f2(y0)} x2={f2(x0)} y2={f2(y0)} style={{ "--i": i / CAD_NB } as CSSProperties} />;
          })}
        </g>
        <line ref={index} className="c-cad-index" />
        <circle ref={point} className="c-cad-point" r="3.2" />
        {CAD_NOMS.map((nom, k) => {
          const [a, b] = quart(k);
          return (
            <path
              key={nom}
              className="c-cad-zone"
              d={secteur(a, b, CAD.rIn - 8, CAD.rOut + 18)}
              role="button"
              tabIndex={vu ? 0 : -1}
              aria-label={t(nom)}
              onClick={() => aller(k)}
              onKeyDown={(ev) => {
                if (ev.key === "Enter" || ev.key === " ") {
                  ev.preventDefault();
                  aller(k);
                }
              }}
            />
          );
        })}
      </svg>
      <div className="c-cad-lec" aria-live="off">
        <span className="c-cad-pc">
          <b ref={pourcent}>0</b>
          <i>%</i>
        </span>
        <span className="c-cad-ou" key={partie}>
          <em>{String(partie + 1).padStart(2, "0")}</em> {t(CAD_NOMS[partie] ?? "")}
        </span>
      </div>
      <div className="c-cad-rech">
        <button
          type="button"
          className="c-cad-loupe"
          aria-label={t(cherche ? "Fermer" : "Chercher dans la page")}
          onClick={() => {
            setCherche((c) => {
              if (c) setQ("");
              else window.setTimeout(() => champ.current?.focus(), 200);
              return !c;
            });
          }}
        >
          <Icone nom={cherche ? "close" : "search"} />
        </button>
        <input ref={champ} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Chercher dans la page")} tabIndex={cherche ? 0 : -1} aria-hidden={!cherche} />
        {cherche && q ? <span className="c-cad-nb">{nb}</span> : null}
      </div>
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
  // suivi de lecture : la boussole du bas se remplit au fil de la lecture (chaque partie = un quart du cadran)
  const pousse = useRef<((p: number) => void) | null>(null);
  const [vu, setVu] = useState(false);
  useEffect(() => {
    let raf = 0;
    const maj = () => {
      raf = 0;
      const ligne = window.innerHeight * 0.55;
      let cur = 0;
      let somme = 0;
      refs.current.forEach((el, k) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        somme += Math.min(1, Math.max(0, (ligne - r.top) / Math.max(1, r.height)));
        if (r.top < ligne) cur = k;
      });
      const n = PARTIES.length;
      pousse.current?.(somme / n);
      setPartie(cur);
      const rap = document.getElementById("c-rapport")?.getBoundingClientRect();
      setVu(!!rap && rap.top < window.innerHeight * 0.8 && rap.bottom > window.innerHeight * 0.3);
    };
    const f = () => void (raf ||= requestAnimationFrame(maj));
    maj();
    window.addEventListener("scroll", f, { passive: true });
    window.addEventListener("resize", f);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", f);
      window.removeEventListener("resize", f);
    };
  }, [filtre, q]);
  const filtres: [Filtre, string][] = [
    ["tout", "Tout"],
    ["texte", "Texte"],
    ["medias", "Médias"],
    ["infos", "Infos"],
  ];
  const nb = RAPPORT.filter(visible).length;
  // la page : le mélange fiche + passeport + ciel (5). Pour comparer : ?style=1 … 4, ou ?style=0 pour l'ancienne page
  const [style, setStyle] = useState(5);
  useEffect(() => {
    const v = new URLSearchParams(window.location.search).get("style");
    const n = Number(v);
    if (v !== null && n >= 0 && n <= 5) setStyle(n);
  }, []);
  const info = (
    <div className="c-tile c-info">
      <p className="c-lab">{t("Information")}</p>
      <p className="c-txt">{t("Ici, des vocaux, vidéos, photos, textes et fichiers seront partagés sur cette page. Suivez le compte Instagram de Franck et peut-être serez-vous averti des nouveautés.")}</p>
      <a className="c-bt c-sec-bt" href="https://www.instagram.com/fjhchristenhmbk/" target="_blank" rel="noopener noreferrer">
        <span>
          <Icone nom="photo_camera" /> @fjhchristenhmbk
        </span>
        <Icone nom="arrow_forward" />
      </a>
    </div>
  );
  if (style)
    return (
      <section className={`c-page q-style q-s${style}`}>
        <Hero img="/media/franck.jpg" date={`02 — « ${t("Je suis né différent.")} »`} titre={t("Qui suis-je")} bouton={t("Lire")} onBouton={() => versAncre("c-lire")} haut />
        <div id="c-lire">
          <QuiStyle n={style} t={t} rapport={RAPPORT} parties={PARTIES} album={<Album />} info={info} />
        </div>
      </section>
    );
  return (
    <section className="c-page">
      <Hero img="/media/franck.jpg" date={`02 — « ${t("Je suis né différent.")} »`} titre={t("Qui suis-je")} bouton={t("Lire")} onBouton={() => versAncre("c-lire")} haut />
      <div className="c-outils" id="c-lire">
        <div className="c-tabs" role="tablist" style={{ "--i": filtres.findIndex((f) => f[0] === filtre) } as CSSProperties}>
          <i className="c-tabs-barre" aria-hidden="true" />
          {filtres.map(([f, n]) => (
            <button key={f} type="button" role="tab" aria-selected={filtre === f} className={filtre === f ? "on" : ""} onClick={() => setFiltre(f)}>
              {t(n)}
            </button>
          ))}
        </div>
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
        {montre("texte") ? (
          <Cadran
            vu={vu}
            partie={partie}
            pousse={pousse}
            q={q}
            setQ={setQ}
            nb={nb}
            aller={(k) => document.getElementById(`c-partie-${k}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
          />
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
  // le son a pu lire sa durée avant que la page ne soit prête : on la reprend au montage
  useEffect(() => {
    const d = v.current?.duration;
    if (d && Number.isFinite(d)) setDuree(d);
  }, []);
  // la vidéo compte comme « ouverte » dès qu'elle joue avec le son ; muette, elle reste un simple décor
  useSeul("album", lit && !muet && k === 0, () => setLit(false));
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    if (lit) void el.play().catch(() => setLit(false));
    else el.pause();
  }, [lit, k]);
  return (
    <div className="c-vid" id="c-album">
      {k === 0 ? (
        <video ref={v} src="/media/franck.mp4" poster="/media/franck-poster.jpg" autoPlay loop playsInline muted={muet} onLoadedMetadata={(e) => setDuree(e.currentTarget.duration)} onDurationChange={(e) => Number.isFinite(e.currentTarget.duration) && setDuree(e.currentTarget.duration)} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/media/franck-selfie.webp" alt="Franck J.H. Christen" />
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
  const morceaux = [reste / 86400, (reste % 86400) / 3600, (reste % 3600) / 60, reste % 60];
  const noms = ["jours", "heures", "min", "sec"];
  return (
    // tout tient dans un seul écran : image, titre, compte à rebours, progression, puis les trois dossiers ; rien à faire défiler
    <section className="c-page c-proj c-proj-ecran">
      <div className="c-proj-corps">
        <div className="c-proj-t">
          <Surtitre texte={`03 — « ${t("Ce qui se construit.")} »`} />
          <h1 className="x-titre" data-pas="2">
            <Tape texte={t("Projets")} />
          </h1>
        </div>
        {actif ? (
          <div className="c-proj-cpt">
            <p className="c-lab c-tape-l" data-pas="3" style={{ "--n": `${t(n < actif.debut ? "Bientôt" : "En cours")} · ${actif.nom}`.length } as CSSProperties}>
              {t(n < actif.debut ? "Bientôt" : "En cours")} · {actif.nom}
            </p>
            <div className="c-proj-chif" data-pas="4" role="timer" aria-label={compteTexte(maintenant, n < actif.debut ? actif.debut : actif.fin)}>
              {morceaux.map((v, k) => (
                <span key={noms[k]} style={{ "--v": k } as CSSProperties}>
                  {k ? <i aria-hidden="true">:</i> : null}
                  <span>
                    <b>
                      {[...(maintenant ? deux(v) : "--")].map((ch, j) => (
                        <Volet key={j} c={ch} />
                      ))}
                    </b>
                    <small>{t(noms[k]!)}</small>
                  </span>
                </span>
              ))}
            </div>
            <div className="c-proj-pilule" data-pas="5">
              <i style={{ "--a": Math.max(0.02, avance) } as CSSProperties} />
              <span className="long">
                {jour(actif.debut)} → {jour(actif.fin)}
              </span>
              <b>{Math.round(avance * 100)} %</b>
            </div>
          </div>
        ) : null}
        <Tuiles t={maintenant} citations={citations} projets={projets} charge={charge} sel={rubrique} setSel={setRubrique} />
      </div>
    </section>
  );
}

/** Les trois tuiles : touchée, une tuile s'ouvre en plein écran (elle grandit depuis sa place). */
function Tuiles({ t, citations, projets, charge, sel, setSel }: { t: number | null; citations: Etoile[]; projets: Etoile[]; charge: boolean; sel: RubriquePlus | null; setSel: (r: RubriquePlus | null) => void }) {
  const tr = useTraduire();
  const boite = useRef<HTMLDivElement>(null);
  const finis = t == null ? 0 : EVENEMENTS.filter((e) => t >= e.fin).length + 1;
  const etat = (r: RubriquePlus) => (sel === r ? " source" : "");
  const tuile = (r: RubriquePlus, k: number, contenu: ReactNode, aire: string) => (
    <div className={`c-pt c-pt-${r}${etat(r)}`} data-r={r} style={{ gridArea: aire, "--k": k } as CSSProperties}>
      <i className="c-pt-fond" aria-hidden="true" />
      <button type="button" className="c-pt-btn" onClick={() => setSel(r)} aria-label={tr(r === "citations" ? "Citations" : r === "projets" ? "Projets" : "Événements")}>
        {contenu}
      </button>
    </div>
  );
  return (
    <div className="c-tuiles" ref={boite}>
      <p className="x-h c-titre-sec">{tr("Sélection de mission")}</p>
      {charge ? <div className="c-chargement" aria-label={tr("Chargement…")} /> : null}
      {sel ? <Dossier r={sel} fermer={() => setSel(null)} t={t} citations={citations} projets={projets} /> : null}
      <div className="c-pts sel-aucun" data-pas="6">
        {tuile(
          "citations",
          0,
          <div className="c-pt-int">
            <div className="c-pt-face">
              <small className="c-pt-sur">
                <span className="c-pt-n">{deux(citations.length)}</span>
                <span>{tr("Interceptions")}</span>
              </small>
              <span className="c-pt-bas">
                <b>{tr("Citations")}</b>
                <i className="c-pt-fl" aria-hidden="true">
                  <Icone nom="arrow_forward" />
                </i>
              </span>
            </div>
            <div className="c-pt-face dos">
              <small>{tr("Dernière")}</small>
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
              <small className="c-pt-sur">
                <span className="c-pt-n">{deux(projets.length)}</span>
                <span>{tr("Missions")}</span>
              </small>
              <span className="c-pt-bas">
                <b>{tr("Projets")}</b>
                <i className="c-pt-fl" aria-hidden="true">
                  <Icone nom="arrow_forward" />
                </i>
              </span>
            </div>
            <div className="c-pt-face dos">
              <small>{tr("Dernier")}</small>
              <q>{projets[0] ? projets[0].titre || projets[0].texte : "—"}</q>
            </div>
          </div>,
          "b",
        )}
        {tuile(
          "evenements",
          2,
          <>
            <small className="c-pt-sur">
              <span className="c-pt-n">{deux(finis)}</span>
              <span>{tr("Opérations")}</span>
            </small>
            <span className="c-pt-bas">
              <span>
                <b>{tr("Événements")}</b>
                {/* l'état de l'événement, sans répéter le compte à rebours du haut */}
                <em>
                  {AUBE.nom} · {tr(t != null && t >= AUBE.fin ? "Terminé" : t != null && t >= AUBE.debut ? "En cours" : "Bientôt")}
                </em>
              </span>
              <i className="c-pt-fl" aria-hidden="true">
                <Icone nom="arrow_forward" />
              </i>
            </span>
          </>,
          "c",
        )}
      </div>
    </div>
  );
}

/** Le dossier ouvert : plein écran sous la barre du haut. L'image de la tuile glisse hors de son cadre pour l'ouvrir, et y revient par le même côté quand il se ferme. */
function Dossier({ r, fermer, t, citations, projets }: { r: RubriquePlus; fermer: () => void; t: number | null; citations: Etoile[]; projets: Etoile[] }) {
  const tr = useTraduire();
  const el = useRef<HTMLDivElement>(null);
  const [cible, setCible] = useState<HTMLElement | null>(null);
  const [part, setPart] = useState(false);
  // le contenu n'est construit qu'une fois la tuile agrandie : rien ne fige l'image pendant qu'elle grandit
  const [pret, setPret] = useState(false);
  useEffect(() => setCible(document.querySelector<HTMLElement>(".c34")), []);
  // le contenu entre pas à pas, une fois la tuile agrandie
  useSequence(el, `${r}-${cible ? 1 : 0}-${pret ? 1 : 0}`);
  const calme = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => {
    if (!cible) return;
    const lenis = (window as Window & { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    const avant = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    // ouverture : l'image de la tuile glisse hors de son cadre (Événements vers le bas, Citations vers la gauche,
    // Projets vers la droite) et laisse du noir ; le dossier apparaît alors sur ce noir et joue son entrée
    const s = calme() ? null : document.querySelector<HTMLElement>(`.c-pt[data-r="${r}"]`);
    const sens = r === "evenements" ? "bas" : r === "citations" ? "gauche" : "droite";
    let attente = 0;
    let retour = 0;
    if (s) {
      s.classList.add(`glisse-${sens}`);
      el.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, delay: 380, easing: "ease-out", fill: "backwards" });
      attente = window.setTimeout(() => setPret(true), 520);
      // la tuile reprend sa place sous le dossier (prête pour la fermeture)
      retour = window.setTimeout(() => s.classList.remove(`glisse-${sens}`), 760);
    } else setPret(true);
    return () => {
      window.clearTimeout(attente);
      window.clearTimeout(retour);
      s?.classList.remove(`glisse-${sens}`);
      document.documentElement.style.overflow = avant;
      lenis?.start();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cible]);
  const parti = useRef(false);
  const sortir = () => {
    if (part || parti.current) return;
    parti.current = true;
    const s = calme() ? null : document.querySelector<HTMLElement>(`.c-pt[data-r="${r}"]`);
    if (!s) return fermer();
    // fermeture : le miroir de l'ouverture. Le dossier s'efface et laisse du noir, puis l'image de la tuile
    // revient dans son cadre par le côté où elle était partie (Événements par le bas, Citations par la gauche,
    // Projets par la droite).
    // (animé en direct et non par une classe : la tuile est redessinée par React à la fermeture, une classe posée
    // à la main serait effacée)
    const depart = r === "evenements" ? "0, 102%" : r === "citations" ? "-102%, 0" : "102%, 0";
    const cibles: [HTMLElement, string | undefined][] = [[s, "::before"], [s, "::after"], ...[...s.children].map((e): [HTMLElement, undefined] => [e as HTMLElement, undefined])];
    for (const [e, pseudoElement] of cibles)
      e.animate([{ transform: `translate3d(${depart}, 0)` }, { transform: "translate3d(0, 0, 0)" }], { duration: 420, delay: 240, easing: "cubic-bezier(.25, .8, .45, 1)", fill: "backwards", pseudoElement });
    el.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: "ease-in", fill: "forwards" });
    requestAnimationFrame(() => setPart(true));
    // le dossier est effacé : on le retire, l'image de la tuile finit de revenir
    window.setTimeout(fermer, 260);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && sortir();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
  // l'état du dossier se lit sur la racine du site par une classe (un :has() là-haut ferait recalculer toute la page à chaque animation)
  useEffect(() => {
    const racine = document.querySelector(".c34");
    if (!racine || !cible) return;
    racine.classList.add("dos-la");
    racine.classList.toggle("dos-on", !part);
    return () => racine.classList.remove("dos-la", "dos-on");
  }, [cible, part]);
  if (!cible) return null;
  return createPortal(
    <>
      <div ref={el} data-seq="" className={`c-dos c-pt-${r}${part ? " part" : ""}`} role="dialog" aria-modal="true" aria-label={tr(r === "citations" ? "Citations" : r === "projets" ? "Projets" : "Événements")} data-lenis-prevent="">
      <div className="c-dos-barre">
        <button type="button" className="c-dos-retour" onClick={sortir}>
          <Icone nom="expand_more" />
          <span>{tr("Fermer")}</span>
        </button>
      </div>
      <div className="c-dos-corps">
        {pret ? <Interieur t={t} rubrique={r} citations={citations} projets={projets} /> : null}
      </div>
      </div>
      {/* la barre de défilement du site, la même que pour la page, pour le dossier */}
      {pret && !part ? <Defile cle={r} zone={el} /> : null}
    </>,
    cible,
  );
}

type Element = { id: string; titre: string; texte: string; titreAffiche?: string; date?: string; auteur?: string; medias?: Media[]; coeurs?: number; compte?: { cible: number; avant: string }; hanck?: boolean; dossiers?: string[]; image?: string };

/** Les vers d'un poème : chaque retour à la ligne simple reste un retour à la ligne. */
function Lignes({ texte }: { texte: string }) {
  const lignes = texte.split("\n");
  if (lignes.length < 2) return <>{texte}</>;
  return (
    <>
      {lignes.map((ligne, k) => (
        <Fragment key={k}>
          {k ? <br /> : null}
          {ligne}
        </Fragment>
      ))}
    </>
  );
}

/** Une citation en plusieurs paragraphes garde ses sauts de ligne (une ligne vide entre deux paragraphes, un retour simple entre deux vers). */
function Paragraphes({ texte }: { texte: string }) {
  const paragraphes = texte.split(/\n\s*\n/);
  if (paragraphes.length < 2) return <Lignes texte={texte} />;
  return (
    <>
      {paragraphes.map((paragraphe, k) => (
        <Fragment key={k}>
          {k ? (
            <>
              <br />
              <br />
            </>
          ) : null}
          <Lignes texte={paragraphe} />
        </Fragment>
      ))}
    </>
  );
}

/* ============================== LE LIVRE DES CITATIONS ============================== */

/**
 * Les citations se lisent comme un livre : une page à la fois. On tourne la page en touchant son coin corné
 * (en bas à droite : la suivante ; en bas à gauche : la précédente), en glissant le doigt, ou avec les flèches.
 * La page se soulève autour de la reliure, montre son verso en passant et se pose de l'autre côté ; la tranche
 * du livre s'amincit à mesure qu'on avance.
 */
const TOUR_MS = 780;
function PageLivre({ p, k, n }: { p: Element; k: number; n: number }) {
  const tr = useTraduire();
  const l = p.texte.length;
  // un poème compte aussi par ses vers : plus il a de lignes, plus la police se resserre pour tenir sur la page
  const vers = p.texte.split("\n").length;
  const taille = vers > 13 ? " tres-long poeme" : l > 900 ? " tres-long" : l > 380 || vers > 7 ? " long" : "";
  return (
    <div className="lv-page">
      <div className="lv-tete">
        <span>{tr("Citations")}</span>
        <span>
          {deux(k + 1)} / {deux(n)}
        </span>
      </div>
      <div className="lv-corps" data-lenis-prevent="">
        {p.titreAffiche ? <h3 className="lv-titre">{p.titreAffiche}</h3> : null}
        <blockquote className={`lv-cit${taille}`}>
          « <Paragraphes texte={p.texte} /> »
        </blockquote>
      </div>
      <div className="lv-pied">
        <span>{p.auteur ? `— ${p.auteur}` : ""}</span>
        <span>{p.date ?? ""}</span>
      </div>
      <span className="lv-folio">{k + 1}</span>
    </div>
  );
}

function Livre({ pages }: { pages: Element[] }) {
  const tr = useTraduire();
  const n = pages.length;
  const [i, setI] = useState(0);
  // la feuille qui tourne : son sens (1 : vers la suivante, -1 : vers la précédente), tenue au doigt ou non
  const [tour, setTour] = useState<{ sens: 1 | -1; main: boolean } | null>(null);
  const livre = useRef<HTMLDivElement>(null);
  const feuille = useRef<HTMLDivElement>(null);
  const geste = useRef<{ x: number; y: number; t: number; vx: number; lx: number; lt: number; parti: boolean; coin: 1 | -1 | 0 } | null>(null);
  const calme = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // l'avancée de la feuille, de 0 (à plat à droite) à 1 (posée à gauche) : tout le reste en découle (c34.css)
  const poser = (p: number, duree = 0) => {
    const l = livre.current;
    if (!l) return;
    l.style.setProperty("--lvd", `${duree}ms`);
    l.style.setProperty("--lvp", p.toFixed(4));
  };
  const finir = useRef<(fait: boolean) => void>(() => {});
  finir.current = (fait: boolean) => {
    if (!tour) return;
    if (fait) setI((x) => x + tour.sens);
    setTour(null);
  };
  // lâchée : la feuille file jusqu'au bout (ou revient), à la vitesse qu'il lui reste à parcourir
  const lacher = (vers: 0 | 1, depuis: number) => {
    const reste = Math.abs(vers - depuis);
    const d = Math.round(Math.max(180, TOUR_MS * Math.sqrt(reste)));
    poser(vers, d);
    window.setTimeout(() => finir.current(tour?.sens === 1 ? vers === 1 : vers === 0), d + 20);
  };
  const tourner = useCallback(
    (sens: 1 | -1) => {
      if (tour) return;
      const j = i + sens;
      if (j < 0 || j >= n) return;
      if (calme()) return setI(j);
      setTour({ sens, main: false });
    },
    [i, n, tour],
  );
  // une feuille vient d'apparaître : elle part de son côté, puis (sans le doigt) tourne d'elle-même
  useLayoutEffect(() => {
    if (!tour) return;
    poser(tour.sens === 1 ? 0 : 1, 0);
    if (tour.main) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => lacher(tour.sens === 1 ? 1 : 0, tour.sens === 1 ? 0 : 1)));
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tour]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") tourner(1);
      if (e.key === "ArrowLeft") tourner(-1);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [tourner]);
  const dessous = tour?.sens === 1 ? i + 1 : i;
  const tourne = tour?.sens === 1 ? i : tour?.sens === -1 ? i - 1 : -1;
  const reste = n - 1 - dessous;
  const avancee = (dx: number, sens: 1 | -1) => {
    const w = livre.current?.offsetWidth ?? 360;
    const q = Math.min(1, Math.max(0, (sens === 1 ? -dx : dx) / (w * 1.15)));
    return sens === 1 ? q : 1 - q;
  };
  return (
    <div
      ref={livre}
      className={`lv${tour ? " tourne" : ""}`}
      data-pas="3"
      style={{ "--ep": Math.min(7, Math.max(0, reste)), "--lu": Math.min(7, Math.max(0, tour?.sens === -1 ? i - 1 : i)) } as CSSProperties}
      onPointerDown={(e) => {
        if (tour) return;
        const coin = (e.target as HTMLElement).closest(".lv-coin");
        geste.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, vx: 0, lx: e.clientX, lt: e.timeStamp, parti: false, coin: coin ? (coin.classList.contains("suivant") ? 1 : -1) : 0 };
      }}
      onPointerMove={(e) => {
        const g = geste.current;
        if (!g || calme()) return;
        const dx = e.clientX - g.x;
        const dt = Math.max(1, e.timeStamp - g.lt);
        g.vx = (e.clientX - g.lx) / dt;
        g.lx = e.clientX;
        g.lt = e.timeStamp;
        if (!g.parti) {
          // un geste de côté (pas un défilement du texte) attrape la feuille
          if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(e.clientY - g.y) * 1.2) return;
          const sens: 1 | -1 = dx < 0 ? 1 : -1;
          if ((sens === 1 && i >= n - 1) || (sens === -1 && i <= 0)) return (geste.current = null);
          g.parti = true;
          g.coin = sens;
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
          setTour({ sens, main: true });
          return;
        }
        poser(avancee(dx, g.coin as 1 | -1), 0);
      }}
      onPointerUp={(e) => {
        const g = geste.current;
        geste.current = null;
        if (!g) return;
        if (!g.parti) {
          // un simple toucher sur un coin : la page tourne toute seule
          if (g.coin) tourner(g.coin);
          return;
        }
        const sens = g.coin as 1 | -1;
        const p = avancee(e.clientX - g.x, sens);
        const elan = sens === 1 ? -g.vx : g.vx; // > 0 : vers la fin du geste
        const fait = sens === 1 ? p > 0.38 || elan > 0.45 : p < 0.62 || elan > 0.45;
        lacher(fait === (sens === 1) ? 1 : 0, p);
      }}
      onPointerCancel={() => {
        const g = geste.current;
        geste.current = null;
        if (g?.parti && tour) lacher(tour.sens === 1 ? 0 : 1, parseFloat(livre.current?.style.getPropertyValue("--lvp") || "0"));
      }}
    >
      <div className="lv-couv" aria-hidden="true" />
      <div className="lv-pile" aria-live="polite">
        {pages[dessous] ? <PageLivre p={pages[dessous]} k={dessous} n={n} /> : null}
      </div>
      {tourne >= 0 && pages[tourne] ? (
        <div ref={feuille} className="lv-feuille" aria-hidden="true">
          <div className="lv-recto">
            <PageLivre p={pages[tourne]} k={tourne} n={n} />
          </div>
          <div className="lv-verso">
            <div className="lv-page lv-dos">
              <span className="lv-folio">{tourne + 1}</span>
            </div>
          </div>
        </div>
      ) : null}
      {/* la couverture : elle s'ouvre quand le livre arrive */}
      <div className="lv-couverture" aria-hidden="true">
        <div className="lv-couverture-face">
          <span>{tr("Citations")}</span>
          <b>F. J. H. C.</b>
        </div>
        <div className="lv-couverture-dos" />
      </div>
      <button type="button" className={`lv-coin suivant${i >= n - 1 || tour ? " off" : ""}`} aria-label={tr("Page suivante")} onClick={(e) => e.detail === 0 && tourner(1)} />
      <button type="button" className={`lv-coin precedent${i <= 0 || tour ? " off" : ""}`} aria-label={tr("Page précédente")} onClick={(e) => e.detail === 0 && tourner(-1)} />
    </div>
  );
}

function Interieur({ t, rubrique, citations, projets }: { t: number | null; rubrique: RubriquePlus; citations: Etoile[]; projets: Etoile[] }) {
  const tr = useTraduire();
  const [sel, setSel] = useState(0);
  const [ouvert, setOuvert] = useState<number | null>(null);
  const elements: Element[] =
    rubrique === "citations"
      ? citations.map((c) => ({ id: c.id, titre: c.titreAffiche || c.texte, texte: c.texte, titreAffiche: c.titreAffiche, date: c.date, auteur: c.auteur, medias: c.medias, coeurs: c.coeurs }))
      : rubrique === "projets"
        ? projets.map((p) => ({ id: p.id, titre: p.titre || p.texte, texte: p.texte, date: p.date, medias: p.medias, coeurs: p.coeurs }))
        : [
            { id: "endu", titre: "Endurreisen", texte: "Le compte à rebours de l’ouverture des projets.", date: "23.07.2026 → 03.12.2026", image: "/explorer/endurreisen.webp", compte: { cible: OUVERTURE, avant: "Ouverture dans" } },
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
  if (rubrique === "citations")
    return (
      <div className="c-int-page">
        <Surtitre texte={`${deux(elements.length)} — ${tr("Interceptions")}`} />
        <h2 className="c-int-titre" data-pas="2">
          <Tape texte={tr(titre)} />
        </h2>
        {elements.length === 0 ? <p className="c-rien">{tr("Aucun élément pour l’instant.")}</p> : <Livre pages={elements} />}
      </div>
    );
  return (
    <div className="c-int-page">
      <Surtitre texte={`${deux(elements.length)} — ${tr(rubrique === "projets" ? "Missions" : "Opérations")}`} />
      <h2 className="c-int-titre" data-pas="2">
        <Tape texte={tr(titre)} />
      </h2>
      <div className="c-int-liste">
        {elements.length === 0 ? <p className="c-rien">{tr("Aucun élément pour l’instant.")}</p> : null}
        {elements.map((x, k) => (
          <button
            key={x.id}
            type="button"
            className={`c-l${actif === k ? " sel" : ""}${ouvert !== null && ouvert !== k ? " estompe" : ""}`}
            data-pas="4"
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
        <div className="c-detail" data-pas="3" key={`${e.id}-${ouvert === null ? "a" : "o"}`}>
                    <small className="c-lab">{`${deux(actif + 1)} — ${tr(titre)}`}</small>
          <h3>{tr(e.titre)}</h3>
          {e.dossiers ? (
            <div className="c-dossiers">
              {e.dossiers.map((d) => (
                <span key={d}>
                  <Icone nom="folder" /> {tr(d)}
                </span>
              ))}
            </div>
          ) : null}
          {e.image ? (
            <div className="c-ev-image">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={e.image} alt="" />
            </div>
          ) : null}
          {e.hanck ? (
            <div className="c-hanck">
              <HanckTerrain />
            </div>
          ) : null}
          {e.medias?.length ? (
            <div className="c-medias">
              {[...e.medias.filter((m) => m.kind === "photo").slice(0, 1), ...e.medias.filter((m) => m.kind !== "photo").slice(0, 3)].map((m) =>
                m.kind === "photo" ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={m.id} src={`/api/media/${m.id}`} alt="" />
                ) : m.kind === "video" ? (
                  <video key={m.id} src={`/api/media/${m.id}`} controls playsInline />
                ) : m.kind === "audio" ? (
                  <LecteurFichier key={m.id} src={`/api/media/${m.id}`} titre={m.nom || tr("Son")} />
                ) : (
                  <a key={m.id} href={`/api/media/${m.id}`} className="c-fichier">
                    <Icone nom="edit" /> {m.nom}
                  </a>
                ),
              )}
            </div>
          ) : null}
          {e.texte && e.texte !== e.titre ? <p className="c-txt">{tr(e.texte)}</p> : null}
          {e.compte ? (
            <p className="c-compte">
              {t != null && t >= e.compte.cible ? (
                <b>{tr("Ouvert")}</b>
              ) : (
                <>
                  {tr(e.compte.avant)} <b>{compteTexte(t, e.compte.cible)}</b>
                </>
              )}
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
              <span className="c-coeur">
                <CoeurLiquide id={e.id} n={e.coeurs} etiquette={tr("J’aime")} />
              </span>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
