"use client";

/**
 * CORBEILLE — l'ancienne page des cookies (avant le style de la page de connexion), gardée telle quelle pour la
 * corbeille du mode édition (/corbeille). En démonstration : ni accord envoyé, ni ban ; elle se recharge à la fin.
 */
/**
 * L'écran d'entrée. Tant que le visiteur n'a pas accepté les lois et les cookies, le site ne s'ouvre pas :
 * proxy.ts sert cet écran à la place de n'importe quelle page (lib/accord.ts). Chaque étape naît de la précédente :
 *  1. L'ouverture, façon générique des années 80 (useIdent.ts) : le monogramme arrive en tranches, neuf ronds
 *     en font le tour, leur chemin s'arrondit en cercle, puis ils se posent dans la constellation.
 *  2. Le logo rejoint sa place en haut et s'allume en néon ; trois lignes vertes glissent et se fondent en un trait…
 *  3. …c'est le trait du haut du tableau, qui se déploie vers le bas.
 *  4. Les lois arrivent une par une : le carré prend la taille de chaque loi, le numéro se trace (Chiffres.tsx),
 *     le titre se découpe, le texte s'écrit. Les deux choix restent gris tant que toutes ne sont pas lues.
 *  5. Un choix se confirme : son bouton s'étend et recouvre l'autre (une croix pour revenir).
 *  — J'accepte : accord posé (cookie signé, 6 mois) ; tout se rejoue à l'envers jusqu'aux ronds sur le cercle, puis la page s'ouvre.
 *  — Je refuse : alerte rouge, puis ban définitif. Un Android nouveau voit lui aussi l'écran, puis il est banni.
 * Tout bouge par crans ou en glissant, sans rebond ; les fermetures rejouent les ouvertures à l'envers.
 */
import { Cascadia_Mono, VT323 } from "next/font/google";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type Ref } from "react";
import { LIGNE, RONDS } from "@/components/Logo";
import { MONOGRAMME } from "@/components/LogoFjhc";
import { EcranDanger } from "@/components/PanneauDanger";
import { LocaleProvider, useLocale, useTraduire, type LocaleName } from "@/components/Locale";
import { LOIS_SITE } from "@/lib/lois";
import { Chiffres } from "@/components/teodor/Chiffres";
import { useIdent } from "@/components/teodor/useIdent";
import "./entree-ancienne.css";

const DEMO: boolean = true;

const pixel = VT323({ subsets: ["latin", "latin-ext"], weight: "400", variable: "--en-pixel" });
const mono = Cascadia_Mono({ subsets: ["latin", "latin-ext", "greek", "cyrillic"], weight: ["400", "600"], variable: "--en-mono" });

const LANGUES: [LocaleName, string][] = [
  ["fr", "Français"],
  ["de", "Deutsch"],
  ["en", "English"],
  ["br", "Brezhoneg"],
  ["da", "Dansk"],
  ["ga", "Gaeilge"],
  ["is", "Íslenska"],
  ["la", "Latina"],
  ["lb", "Lëtzebuergesch"],
  ["no", "Norsk"],
  ["pl", "Polski"],
  ["fi", "Suomi"],
  ["sv", "Svenska"],
  ["el", "Ελληνικά"],
  ["ru", "Русский"],
];
const NB = LOIS_SITE.length;

/**
 * Le menu des langues : le reste s'efface, le bouton vient au milieu, ses traits s'étirent et la liste se déroule
 * comme un ruban ; une fois la langue choisie, le ruban s'enroule, les traits reprennent la taille du bouton,
 * il revient à sa place, puis le reste réapparaît.
 */
type EtatLangue = "part" | "centre" | "ouvert" | "roule" | "retour" | "fin";
type MenuLangue = { etat: EtatLangue; x: number; y: number; w: number; h: number };
const LG_EFFACE = 240;
const LG_VA = 480;
const LG_ROULE = 420;

/** charge (l'ouverture se joue) → tableau ; puis replie → delie (accord) ou refus */
type Phase = "charge" | "tableau" | "replie" | "delie" | "refus";
/** une loi : l'ancienne s'efface, le carré prend la taille de la nouvelle, puis elle s'écrit */
type EtatLoi = "cache" | "efface" | "taille" | "ecrit";
const LOI_EFFACE = 150;
const LOI_TAILLE = 400;
/** la confirmation d'un choix : le bouton s'étend sur l'autre */
type Confirmation = { choix: "accepte" | "refuse"; etat: "ouvre" | "ouvert" | "ferme" };
const CONF_MS = 420;

/**
 * Le logo des marges du site : le monogramme à gauche, la constellation à droite (même dessin que Site34).
 * L'ouverture (useIdent.ts) le pose à cette place, puis il s'allume en néon des années 80, comme l'enseigne du
 * Pulpys Store : un tube, son creux noir et le fil du milieu ; le monogramme en rouge, la constellation en crème,
 * ses étoiles en ampoules. Il grésille de temps en temps, et s'éteint quand tout se rejoue à l'envers.
 */
function LogoMarges({ refLogo }: { refLogo: Ref<HTMLDivElement> }) {
  const tube = (d: string) => (
    <g className="en-neon" aria-hidden="true">
      <path className="nw" d={d} />
      <path className="ng" d={d} />
      <path className="nf" d={d} />
    </g>
  );
  return (
    <div className="en-logo" ref={refLogo} aria-hidden="true">
      <span className="en-mono">
        <svg viewBox="66 66 848 648" overflow="visible">
          {tube(MONOGRAMME)}
        </svg>
      </span>
      <svg className="en-const" viewBox="15 5 166 184" overflow="visible">
        {tube(LIGNE)}
        {RONDS.map(([x, y, t], i) => (
          <circle key={i} cx={x} cy={y} r={8.5} style={{ "--t": t, transformOrigin: `${x}px ${y}px` } as CSSProperties} />
        ))}
      </svg>
    </div>
  );
}

/** De petits bips carrés, façon console : chaque geste répond. Créés au premier geste (jamais avant). */
function useBip() {
  const ctx = useRef<AudioContext | null>(null);
  return useCallback((notes: number[], duree = 0.05, volume = 0.03) => {
    try {
      const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!C) return;
      const a = (ctx.current ??= new C());
      if (a.state === "suspended") void a.resume();
      notes.forEach((f, i) => {
        const o = a.createOscillator();
        const g = a.createGain();
        const t0 = a.currentTime + i * (duree + 0.015);
        o.type = "square";
        o.frequency.value = f;
        g.gain.setValueAtTime(volume, t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + duree);
        o.connect(g).connect(a.destination);
        o.start(t0);
        o.stop(t0 + duree + 0.02);
      });
    } catch {}
  }, []);
}

/** Le contenu d'une loi : numéro dans son carré rouge, titre dans sa bande rouge, texte (écrit jusqu'à `tape`). */
function ContenuLoi({ i, tape, mesure = false, android = false }: { i: number; tape: number; mesure?: boolean; android?: boolean }) {
  const t = useTraduire();
  const [titre, texte] = LOIS_SITE[i]!;
  const tr = t(texte);
  const nb = Math.round(tr.length * tape);
  return (
    <div className={`en-loi-in${mesure ? " mesure" : ""}`} aria-hidden={mesure || undefined}>
      <div className="en-loi-tete">
        <span className="en-num">
          <Chiffres valeur={i + 1} trace={!mesure} />
        </span>
        <b className={`en-loi-titre${android && i === 0 ? " vous" : ""}`}>{t(titre)}</b>
      </div>
      <p className="en-loi-texte">
        {mesure ? (
          tr
        ) : (
          <>
            <span className="en-cache">{tr}</span>
            <span aria-hidden="true">
              {tr.slice(0, nb)}
              {tape < 1 ? <i className="en-curs" /> : null}
              <span className="en-reste">{tr.slice(nb)}</span>
            </span>
          </>
        )}
      </p>
    </div>
  );
}

function Ecran({ android }: { android: boolean }) {
  const t = useTraduire();
  const { locale, setLocale } = useLocale();
  const bip = useBip();
  const [phase, setPhase] = useState<Phase>("charge");
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  const racine = useRef<HTMLElement>(null);
  // l'ouverture : la toile, le logo du haut (sa place finale) et le cadre dont le trait du haut est l'arrivée
  const [logoPose, setLogoPose] = useState(false);
  const ouvrir = useCallback(() => setPhase("tableau"), []);
  const { toile, logo: placeLogo, ligne: cadre, liberer, accelerer, retour } = useIdent(setLogoPose, ouvrir);

  // les lois, une par une
  const [n, setN] = useState(0);
  const [vu, setVu] = useState(0);
  const [affiche, setAffiche] = useState(0);
  const [mesure, setMesure] = useState(0);
  const [etatLoi, setEtatLoi] = useState<EtatLoi>("cache");
  const [tape, setTape] = useState(0);
  const [taille, setTaille] = useState<{ w: number; h: number } | null>(null);
  const [lu, setLu] = useState(false);
  const mesureur = useRef<HTMLDivElement>(null);
  const minuteurs = useRef<number[]>([]);
  const plusTard = (ms: number, f: () => void) => minuteurs.current.push(window.setTimeout(f, ms));
  useEffect(() => () => minuteurs.current.forEach((id) => window.clearTimeout(id)), []);

  // la confirmation d'un choix
  const [conf, setConf] = useState<Confirmation | null>(null);

  // le menu des langues
  const [lg, setLg] = useState<MenuLangue | null>(null);
  const lgBt = useRef<HTMLButtonElement>(null);
  const lgListe = useRef<HTMLUListElement>(null);
  const lgEtat = (etat: EtatLangue, bouton = false) =>
    setLg((v) => {
      if (!v) return v;
      const r = bouton ? lgBt.current?.getBoundingClientRect() : null;
      return r ? { etat, x: r.left, y: r.top, w: r.width, h: r.height } : { ...v, etat };
    });
  const langueActive = locale === "tavissiv" ? "fr" : locale;

  // l'ouverture du site (anneau PS2) n'a pas lieu ici : cet écran joue la sienne
  useEffect(() => {
    document.documentElement.classList.remove("intro-joue");
    document.documentElement.classList.add("intro-vue");
    document.querySelector(".intro")?.remove();
  }, []);

  // 1. le chargement : l'ouverture se joue ; ses ronds tournent sur le cercle tant que la page n'est pas chargée (8 s au plus)
  useEffect(() => {
    if (document.readyState === "complete") return liberer();
    window.addEventListener("load", liberer, { once: true });
    const id = window.setTimeout(liberer, 8000);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("load", liberer);
    };
  }, [liberer]);
  // une touche pendant l'ouverture : elle file vers la fin (comme un appui)
  useEffect(() => {
    if (phase !== "charge") return;
    window.addEventListener("keydown", accelerer);
    return () => window.removeEventListener("keydown", accelerer);
  }, [phase, accelerer]);

  // le carré de la loi suit la taille de la loi mesurée (même mise en page, hors de vue)
  useLayoutEffect(() => {
    const m = mesureur.current;
    if (!m) return;
    // arrondi au-dessus, plus un pixel : une fraction en moins suffit à renvoyer le dernier mot à la ligne
    const lire = () => {
      const r = m.getBoundingClientRect();
      setTaille({ w: Math.ceil(r.width) + 1, h: Math.ceil(r.height) });
    };
    lire();
    const ro = new ResizeObserver(lire);
    ro.observe(m);
    return () => ro.disconnect();
  }, [mesure, locale]);

  // 4. le tableau ouvert : la première loi naît du trait, sous l'en-tête
  const premiere = useRef(false);
  useEffect(() => {
    if (phase !== "tableau" || premiere.current) return;
    premiere.current = true;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = window.setTimeout(() => setEtatLoi("taille"), calme ? 0 : 900);
    const b = window.setTimeout(() => setEtatLoi("ecrit"), calme ? 0 : 900 + LOI_TAILLE);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [phase]);

  // le texte s'écrit (vite : moins d'une seconde, quelle que soit sa longueur)
  useEffect(() => {
    if (etatLoi !== "ecrit") return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duree = calme ? 0 : Math.min(900, 250 + t(LOIS_SITE[affiche]![1]).length * 4);
    const t0 = performance.now();
    let raf = 0;
    const pas = (now: number) => {
      const k = duree ? Math.min(1, (now - t0) / duree) : 1;
      setTape(k);
      if (k < 1) raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
    // la langue change le texte, pas la loi : on ne réécrit pas
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [etatLoi, affiche]);

  // la dernière loi écrite : tout est lu, les choix s'allument
  useEffect(() => {
    if (lu || etatLoi !== "ecrit" || tape < 1 || affiche !== NB - 1) return;
    const id = window.setTimeout(() => {
      setLu(true);
      bip([523, 659, 784, 1047], 0.06);
    }, 200);
    return () => window.clearTimeout(id);
  }, [lu, etatLoi, tape, affiche, bip]);

  const aller = useCallback(
    (k: number) => {
      if (k < 0 || k >= NB || k === n || etatLoi !== "ecrit" || conf || lg) return;
      bip([k > n ? 660 : 440], 0.04);
      setN(k);
      setVu((v) => Math.max(v, k));
      const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (calme) {
        setMesure(k);
        setAffiche(k);
        setTape(1);
        return;
      }
      setEtatLoi("efface");
      plusTard(LOI_EFFACE, () => {
        setMesure(k);
        setEtatLoi("taille");
      });
      plusTard(LOI_EFFACE + LOI_TAILLE, () => {
        setAffiche(k);
        setTape(0);
        setEtatLoi("ecrit");
      });
    },
    [n, etatLoi, conf, lg, bip],
  );

  // le doigt : glisser vers la gauche, loi suivante ; vers la droite, loi précédente
  const glisse = useRef<{ x: number; y: number } | null>(null);
  const toucheLoi = (e: PointerEvent) => (glisse.current = { x: e.clientX, y: e.clientY });
  const lacheLoi = (e: PointerEvent) => {
    const g = glisse.current;
    glisse.current = null;
    if (!g) return;
    const dx = e.clientX - g.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - g.y)) aller(dx < 0 ? n + 1 : n - 1);
  };

  // la lumière suit le pointeur sur la grille du fond
  const lumiere = useRef(0);
  const bouge = (e: PointerEvent) => {
    const x = e.clientX;
    const y = e.clientY;
    cancelAnimationFrame(lumiere.current);
    lumiere.current = requestAnimationFrame(() => {
      racine.current?.style.setProperty("--mx", `${x}px`);
      racine.current?.style.setProperty("--my", `${y}px`);
    });
  };

  // 5. la confirmation : le bouton s'étend sur l'autre ; la croix le ramène
  const ouvrirConf = (choix: Confirmation["choix"]) => {
    if (!lu || envoi || conf || phase !== "tableau") return;
    bip(choix === "accepte" ? [587, 880] : [330, 220], 0.05);
    setConf({ choix, etat: "ouvre" });
    requestAnimationFrame(() => requestAnimationFrame(() => setConf((c) => c && { ...c, etat: "ouvert" })));
  };
  const fermerConf = () => {
    if (conf?.etat !== "ouvert" || envoi) return;
    bip([440, 330], 0.04);
    setConf((c) => c && { ...c, etat: "ferme" });
    plusTard(CONF_MS, () => setConf(null));
  };

  // le clavier : ← → pour les lois, Échap pour revenir d'une confirmation
  useEffect(() => {
    if (phase !== "tableau") return;
    const touche = (e: globalThis.KeyboardEvent) => {
      if (lg) return;
      if (e.key === "ArrowRight") aller(n + 1);
      else if (e.key === "ArrowLeft") aller(n - 1);
      else if (e.key === "Escape" && conf?.etat === "ouvert") fermerConf();
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  });

  const bannir = (cause: "regles" | "android") => {
    setEnvoi(true);
    setPhase("refus");
    bip([220, 165, 110], 0.12, 0.04);
    const partir = () => location.replace("/banni");
    // corbeille : on regarde seulement, personne n'est banni
    if (DEMO) return void window.setTimeout(() => location.reload(), 1800);
    fetch("/api/bannis/signaler", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ cause }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { numero?: string } | null) => {
        if (d?.numero) {
          try {
            localStorage.setItem("fjhc-ban", JSON.stringify({ n: d.numero, c: cause, f: 0 }));
          } catch {}
        }
        window.setTimeout(partir, 1300);
      })
      .catch(partir);
  };

  const oui = async () => {
    if (envoi || !lu) return;
    // le site est fermé aux Android : leur accord ne leur ouvre que le ban
    if (android) return bannir("android");
    setEnvoi(true);
    setErreur("");
    if (!DEMO) try {
      const r = await fetch("/api/accord", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ choix: "accepte" }) });
      if (!r.ok) throw new Error();
      if (!navigator.cookieEnabled) {
        setErreur(t("Les cookies sont bloqués par votre navigateur : le site ne peut pas s’ouvrir."));
        setEnvoi(false);
        return;
      }
    } catch {
      setErreur(t("Requête refusée."));
      setEnvoi(false);
      return;
    }
    bip([784, 1047, 1568], 0.07);
    if (!DEMO)
      try {
        sessionStorage.setItem("fjhc-sans-intro", "1");
      } catch {}
    // tout se rejoue à l'envers : le tableau se replie en trait, le trait se défait en points, les points
    // redeviennent l'anneau… et la page demandée s'ouvre
    setPhase("replie");
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calme) return location.reload();
    plusTard(950, () => {
      setPhase("delie");
      retour(() => plusTard(380, () => location.reload()));
    });
  };

  const non = () => {
    if (envoi || !lu) return;
    bannir("regles");
  };

  // le menu des langues
  const ouvrirLangue = () => {
    const r = lgBt.current?.getBoundingClientRect();
    if (lg || conf || phase !== "tableau" || !r) return;
    bip([523], 0.04);
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setLg({ etat: calme ? "ouvert" : "part", x: r.left, y: r.top, w: r.width, h: r.height });
    if (calme) return;
    plusTard(LG_EFFACE, () => lgEtat("centre"));
    plusTard(LG_EFFACE + LG_VA, () => lgEtat("ouvert"));
  };
  const fermerLangue = (id?: LocaleName) => {
    if (lg?.etat !== "ouvert") return;
    bip(id ? [659, 880] : [440], 0.04);
    if (id && id !== langueActive) setLocale(id);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLg(null);
      lgBt.current?.focus({ preventScroll: true });
      return;
    }
    lgEtat("roule");
    // le bouton a pu changer de largeur avec la nouvelle langue : on le remesure avant d'y revenir
    plusTard(LG_ROULE, () => lgEtat("retour", true));
    plusTard(LG_ROULE + LG_VA, () => lgEtat("fin"));
    plusTard(LG_ROULE + LG_VA + LG_EFFACE + 40, () => {
      setLg(null);
      lgBt.current?.focus({ preventScroll: true });
    });
  };
  useEffect(() => {
    if (lg?.etat !== "ouvert") return;
    const id = window.setTimeout(() => lgListe.current?.querySelector<HTMLButtonElement>("[aria-selected='true']")?.focus({ preventScroll: true }), 120);
    return () => window.clearTimeout(id);
  }, [lg?.etat]);
  const clavierLangue = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      fermerLangue();
      return;
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const bts = [...(lgListe.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
    const k = bts.indexOf(document.activeElement as HTMLButtonElement);
    bts[(k + (e.key === "ArrowDown" ? 1 : bts.length - 1)) % bts.length]?.focus();
  };

  const ouvert = phase === "tableau" || phase === "refus";
  const nomLangue = LANGUES.find(([id]) => id === langueActive)?.[1];
  const refusTitre = android ? t("Le site est fermé aux téléphones et tablettes Android.") : t("Connerie humaine. Ban définitif.");
  const styleLoi = taille && etatLoi !== "cache" ? ({ width: taille.w, height: taille.h } as CSSProperties) : taille ? ({ width: taille.w, height: 0 } as CSSProperties) : undefined;
  return (
    <main
      ref={racine}
      className={`en p-${phase}${logoPose ? " logo-pose" : ""}${lg && lg.etat !== "fin" ? " lg" : ""}${lu ? " tout-lu" : ""} ${pixel.variable} ${mono.variable}`}
      onPointerMove={bouge}
      onPointerDown={phase === "charge" ? accelerer : undefined}
    >
      <div className="en-fond" aria-hidden="true" />
      <canvas ref={toile} className="en-toile" aria-hidden="true" />

      <div className="en-haut">
        <LogoMarges refLogo={placeLogo} />
        <p className="en-cache" role="status">
          {phase === "charge" ? t("Chargement…") : ""}
        </p>
      </div>

      <section ref={cadre} className="en-cadre" role="dialog" aria-modal="true" aria-labelledby="en-titre" aria-hidden={!ouvert && phase !== "replie"}>
        <div className="en-dedans">
          <header className="en-tete" style={{ "--o": 0 } as CSSProperties}>
            <div className="en-pan" aria-hidden="true">
              {ouvert || phase === "replie" ? <EcranDanger /> : null}
            </div>
            <div className="en-titres">
              <p className="en-prompt">{phase === "refus" ? "> BAN.EXE" : "> LOIS.TXT"}</p>
              <h1 id="en-titre">{phase === "refus" ? refusTitre : t("Les lois du site")}</h1>
            </div>
            <button
              ref={lgBt}
              type="button"
              className="en-lg-bt"
              onClick={ouvrirLangue}
              disabled={phase !== "tableau"}
              aria-haspopup="listbox"
              aria-expanded={!!lg}
              aria-label={`Langue · Language : ${nomLangue ?? ""}`}
              translate="no"
              lang={langueActive}
            >
              {nomLangue}
            </button>
          </header>
          <p className="en-intro" style={{ "--o": 1 } as CSSProperties}>
            {t("Le site s’ouvre quand vous acceptez ses lois. Les accepter, c’est aussi accepter ses cookies.")}
          </p>

          {/* la progression : un carré par loi, et le compte */}
          <div className="en-nav" style={{ "--o": 2 } as CSSProperties}>
            <div className="en-pas">
              {LOIS_SITE.map(([titre], i) => (
                <button
                  key={titre}
                  type="button"
                  className={i === n ? "ici" : i <= vu ? "vu" : ""}
                  style={{ "--i": i } as CSSProperties}
                  onClick={() => aller(i)}
                  disabled={i > vu || phase !== "tableau"}
                  aria-label={`${i + 1} / ${NB} — ${t(titre)}`}
                  aria-current={i === n ? "step" : undefined}
                />
              ))}
            </div>
            <div className="en-fleches">
              <button type="button" className="en-fl" onClick={() => aller(n - 1)} disabled={n === 0 || phase !== "tableau"} aria-label={t("Précédent")}>
                <svg viewBox="0 0 10 16" aria-hidden="true">
                  <path d="M8 1L2 8l6 7" />
                </svg>
              </button>
              <span className="en-compte" aria-hidden="true">
                <Chiffres valeur={n + 1} />
                <i>/</i>
                <Chiffres valeur={NB} />
              </span>
              <button type="button" className={`en-fl en-suiv${n < NB - 1 && etatLoi === "ecrit" && tape >= 1 ? " appel" : ""}`} onClick={() => aller(n + 1)} disabled={n === NB - 1 || phase !== "tableau"}>
                <span>{t("Suivant")}</span>
                <svg viewBox="0 0 10 16" aria-hidden="true">
                  <path d="M2 1l6 7-6 7" />
                </svg>
              </button>
            </div>
          </div>

          {/* la loi : le carré prend sa taille, puis elle s'écrit */}
          <div className="en-loi-zone" style={{ "--o": 3 } as CSSProperties} onPointerDown={toucheLoi} onPointerUp={lacheLoi} onPointerCancel={() => (glisse.current = null)}>
            <div ref={mesureur} className="en-loi-mesureur" aria-hidden="true">
              <ContenuLoi i={mesure} tape={1} mesure android={android} />
            </div>
            <div className={`en-loi l-${etatLoi}`} style={styleLoi} aria-live="polite">
              {etatLoi === "ecrit" || etatLoi === "efface" ? <ContenuLoi key={`${affiche}`} i={affiche} tape={etatLoi === "efface" ? 1 : tape} android={android} /> : null}
            </div>
          </div>

          {erreur ? <p className="en-erreur">{erreur}</p> : null}
          <p className={`en-lecture${lu ? " lu" : ""}`} style={{ "--o": 4 } as CSSProperties} aria-live="polite">
            {lu ? t("Tout est lu : à vous de choisir.") : t("Lisez les lois une par une pour pouvoir choisir.")}
          </p>
          <div className={`en-choix${lu ? "" : " verrou"}`} style={{ "--o": 5 } as CSSProperties}>
            <button type="button" className="en-bt" onClick={() => ouvrirConf("refuse")} disabled={phase !== "tableau" || envoi || !lu || !!conf}>
              {t("Je refuse")}
            </button>
            <button type="button" className="en-bt plein" onClick={() => ouvrirConf("accepte")} disabled={phase !== "tableau" || envoi || !lu || !!conf}>
              {t("J’accepte")}
            </button>
            {conf ? (
              <div className={`en-conf c-${conf.choix} e-${conf.etat}`}>
                <button type="button" className="en-conf-x" onClick={fermerConf} aria-label={t("Retour")} disabled={conf.etat !== "ouvert" || envoi}>
                  <svg viewBox="0 0 10 10" aria-hidden="true">
                    <path d="M1 1l8 8M9 1L1 9" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="en-conf-ok"
                  onClick={() => (conf.choix === "accepte" ? void oui() : non())}
                  disabled={conf.etat !== "ouvert" || envoi}
                  ref={(b) => {
                    if (b && conf.etat === "ouvert") b.focus({ preventScroll: true });
                  }}
                >
                  <small>{t("Confirmer")}</small>
                  <span>{conf.choix === "accepte" ? t("J’accepte") : t("Je refuse")}</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {lg ? (
        <div className={`en-lg e-${lg.etat}`} onClick={() => fermerLangue()} onKeyDown={clavierLangue}>
          <div className="en-lg-boite" style={{ "--x": `${lg.x}px`, "--y": `${lg.y}px`, "--w": `${lg.w}px`, "--h": `${lg.h}px` } as CSSProperties} onClick={(e) => e.stopPropagation()} translate="no">
            <button type="button" className="en-lg-tete" onClick={() => fermerLangue()} aria-label="Langue · Language" tabIndex={-1} lang={langueActive}>
              {nomLangue}
            </button>
            <div className="en-lg-liste">
              <div>
                <p className="en-lg-titre">&gt; LANGUE · LANGUAGE</p>
                <ul ref={lgListe} role="listbox" aria-label="Langue · Language">
                  {LANGUES.map(([id, nom], i) => (
                    <li key={id} style={{ "--i": i } as CSSProperties}>
                      <button type="button" role="option" aria-selected={id === langueActive} lang={id} onClick={() => fermerLangue(id)}>
                        <span>{nom}</span>
                        <b>{id.toUpperCase()}</b>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

export function EntreeAncienne({ android = false }: { android?: boolean }) {
  return (
    <LocaleProvider>
      <Ecran android={android} />
    </LocaleProvider>
  );
}
