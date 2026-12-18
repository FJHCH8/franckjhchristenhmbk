"use client";

/**
 * L'écran d'entrée. Tant que le visiteur n'a pas accepté les lois et les cookies, le site ne s'ouvre pas :
 * proxy.ts sert cet écran à la place de n'importe quelle page (lib/accord.ts). Il a le style de la page de
 * connexion (components/edition/Connexion.tsx) : les tableaux en fond, qui passent en fondu, avec leur crédit ; du
 * verre dépoli ; des icônes au trait ; tout glisse et passe en fondu, sans rebond. Chaque étape naît de la précédente :
 *  1. L'ouverture du site (components/Intro.tsx) : le logo, les étoiles qui tournent autour, la constellation ;
 *  2. le noir s'efface sur les tableaux ; le logo se trace en haut, la carte de verre monte et s'écrit ligne à ligne ;
 *  3. les lois arrivent une par une : la plaque prend la taille de chaque loi, le texte se dévoile de haut en bas.
 *     Les deux choix restent gris tant que toutes ne sont pas lues ;
 *  4. un choix se confirme : son bouton s'étend et recouvre l'autre (une croix pour revenir).
 *  — J'accepte : accord posé (cookie signé, 6 mois) ; la carte redescend, tout s'efface, et la page demandée s'ouvre
 *    (avec son ouverture) ;
 *  — Je refuse : la carte passe au rouge, puis ban définitif. Un Android nouveau voit lui aussi l'écran, puis il est banni.
 * Les fermetures rejouent les ouvertures à l'envers.
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { LocaleProvider, useLocale, useTraduire, type LocaleName } from "@/components/Locale";
import { Fonds, Ic, LogoTrace, lumiere } from "@/components/edition/Connexion";
import { apresIntro } from "@/components/Intro";
import { LOIS_SITE } from "@/lib/lois";
import "./entree.css";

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

/** De petits sons doux (une onde sinusoïdale) : chaque geste répond. Créés au premier geste (jamais avant). */
function useBip() {
  const ctx = useRef<AudioContext | null>(null);
  return useCallback((notes: number[], duree = 0.05, volume = 0.05) => {
    try {
      const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!C) return;
      const a = (ctx.current ??= new C());
      if (a.state === "suspended") void a.resume();
      notes.forEach((f, i) => {
        const o = a.createOscillator();
        const g = a.createGain();
        const t0 = a.currentTime + i * (duree + 0.015);
        o.type = "sine";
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

/**
 * Le contenu d'une loi : son numéro dans une pastille de verre, son titre, puis son texte, qui se dévoile de haut en
 * bas en glissant (jusqu'à `tape`, de 0 à 1).
 */
function ContenuLoi({ i, tape, mesure = false, android = false }: { i: number; tape: number; mesure?: boolean; android?: boolean }) {
  const t = useTraduire();
  const [titre, texte] = LOIS_SITE[i]!;
  return (
    <div className={`en-loi-in${mesure ? " mesure" : ""}`} aria-hidden={mesure || undefined}>
      <div className="en-loi-tete">
        <span className="en-num">{i + 1}</span>
        <b className={`en-loi-titre${android && i === 0 ? " vous" : ""}`}>{t(titre)}</b>
      </div>
      <p className="en-loi-texte" style={mesure ? undefined : ({ "--k": tape } as CSSProperties)}>
        {t(texte)}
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

  // 1. l'ouverture du site (le logo, les étoiles, la constellation) se joue d'abord ; quand elle s'efface, l'écran s'ouvre
  useEffect(() => {
    let id = 0;
    const fin = apresIntro(() => {
      id = window.setTimeout(() => setPhase((p) => (p === "charge" ? "tableau" : p)), 60);
    });
    return () => {
      fin();
      window.clearTimeout(id);
    };
  }, []);

  // le carré de la loi suit la taille de la loi mesurée (même mise en page, hors de vue) : toute la largeur de la carte,
  // la hauteur de la loi ; on remesure quand les polices sont prêtes (une police tardive change les retours à la ligne)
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
    let vivant = true;
    void document.fonts?.ready.then(() => vivant && lire());
    return () => {
      vivant = false;
      ro.disconnect();
    };
  }, [mesure, locale]);

  // 2. la carte ouverte : la première loi arrive sous l'en-tête
  const premiere = useRef(false);
  useEffect(() => {
    if (phase !== "tableau" || premiere.current) return;
    premiere.current = true;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = window.setTimeout(() => setEtatLoi("taille"), calme ? 0 : 1300);
    const b = window.setTimeout(() => setEtatLoi("ecrit"), calme ? 0 : 1300 + LOI_TAILLE);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [phase]);

  // le texte s'écrit (vite : moins d'une seconde, quelle que soit sa longueur)
  useEffect(() => {
    if (etatLoi !== "ecrit") return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duree = calme ? 0 : Math.min(1100, 350 + t(LOIS_SITE[affiche]![1]).length * 4);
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
  // pendant le glissé, la plaque suit un peu le doigt et penche selon sa vitesse (puis se redresse quand il s'arrête)
  const glisse = useRef<{ x: number; y: number } | null>(null);
  const plaque = useRef<HTMLDivElement>(null);
  const suivi = useRef({ x: 0, t: 0, v: 0, repos: 0 });
  const toucheLoi = (e: PointerEvent) => {
    glisse.current = { x: e.clientX, y: e.clientY };
    suivi.current = { x: e.clientX, t: performance.now(), v: 0, repos: 0 };
    plaque.current?.classList.add("tient");
  };
  const redresser = () => {
    const p = plaque.current;
    p?.classList.remove("tient");
    p?.style.removeProperty("--ge-dx");
    p?.style.removeProperty("--ge-vt");
  };
  const bougeLoi = (e: PointerEvent) => {
    const g = glisse.current;
    const p = plaque.current;
    if (!g || !p || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const s = suivi.current;
    const t = performance.now();
    s.v = s.v * 0.6 + ((e.clientX - s.x) / Math.max(8, t - s.t)) * 0.4;
    s.x = e.clientX;
    s.t = t;
    const dx = e.clientX - g.x;
    p.style.setProperty("--ge-dx", `${(Math.sign(dx) * Math.min(60, Math.abs(dx) * 0.28)).toFixed(1)}px`);
    p.style.setProperty("--ge-vt", Math.max(-1, Math.min(1, s.v / 2.2)).toFixed(3));
    window.clearTimeout(s.repos);
    s.repos = window.setTimeout(() => plaque.current?.style.setProperty("--ge-vt", "0"), 70);
  };
  const lacheLoi = (e: PointerEvent) => {
    const g = glisse.current;
    glisse.current = null;
    window.clearTimeout(suivi.current.repos);
    redresser();
    if (!g) return;
    const dx = e.clientX - g.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - g.y)) aller(dx < 0 ? n + 1 : n - 1);
  };

  // 4. la confirmation : le bouton s'étend sur l'autre ; la croix le ramène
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
    try {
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
    // tout se rejoue à l'envers : les lignes s'effacent, la carte redescend, le logo et les tableaux s'éteignent…
    // et la page demandée s'ouvre (avec l'ouverture du site)
    setPhase("replie");
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (calme) return location.reload();
    plusTard(1150, () => {
      setPhase("delie");
      plusTard(200, () => location.reload());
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
      className={`en p-${phase}${lg && lg.etat !== "fin" ? " lg" : ""}${lu ? " tout-lu" : ""}`}
      onPointerMove={lumiere}
      onPointerDown={lumiere}
    >
      <Fonds />

      {/* 1. le logo, en haut : il se trace quand l'écran s'ouvre */}
      <div className="en-haut">
        {phase !== "charge" ? <LogoTrace className="en-logo" /> : null}
        <p className="en-cache" role="status">
          {phase === "charge" ? t("Chargement…") : ""}
        </p>
      </div>

      {/* 2. la carte de verre */}
      <section className="en-cadre" role="dialog" aria-modal="true" aria-labelledby="en-titre" aria-hidden={!ouvert && phase !== "replie"}>
        <div className="en-dedans">
          <header className="en-tete" style={{ "--o": 0 } as CSSProperties}>
            <span className="en-pan" aria-hidden="true">
              <Ic nom={phase === "refus" ? "alerte" : "loi"} />
            </span>
            <div className="en-titres">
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
              <Ic nom="globe" />
              <span>{nomLangue}</span>
              <Ic nom="bas" />
            </button>
          </header>
          <p className="en-intro" style={{ "--o": 1 } as CSSProperties}>
            {t("Le site s’ouvre quand vous acceptez ses lois. Les accepter, c’est aussi accepter ses cookies.")}
          </p>

          {/* 3. la progression : une barre par loi, et le compte */}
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
                <Ic nom="retour" />
              </button>
              <span className="en-compte" aria-hidden="true">
                {n + 1} <i>/</i> {NB}
              </span>
              <button type="button" className={`en-fl en-suiv${n < NB - 1 && etatLoi === "ecrit" && tape >= 1 ? " appel" : ""}`} onClick={() => aller(n + 1)} disabled={n === NB - 1 || phase !== "tableau"}>
                <span>{t("Suivant")}</span>
                <Ic nom="suite" />
              </button>
            </div>
          </div>

          {/* la loi : la plaque prend sa taille, puis le texte se dévoile */}
          <div className="en-loi-zone" style={{ "--o": 3 } as CSSProperties} onPointerDown={toucheLoi} onPointerMove={bougeLoi} onPointerUp={lacheLoi} onPointerCancel={() => ((glisse.current = null), redresser())}>
            <div ref={mesureur} className="en-loi-mesureur" aria-hidden="true">
              <ContenuLoi i={mesure} tape={1} mesure android={android} />
            </div>
            <div ref={plaque} className={`en-loi l-${etatLoi}`} style={styleLoi} aria-live="polite">
              {etatLoi === "ecrit" || etatLoi === "efface" ? <ContenuLoi key={`${affiche}`} i={affiche} tape={etatLoi === "efface" ? 1 : tape} android={android} /> : null}
            </div>
          </div>

          {erreur ? (
            <p className="en-erreur">
              <Ic nom="alerte" />
              <span>{erreur}</span>
            </p>
          ) : null}
          <p className={`en-lecture${lu ? " lu" : ""}`} style={{ "--o": 4 } as CSSProperties} aria-live="polite">
            <Ic nom={lu ? "coche" : "suite"} />
            <span>{lu ? t("Tout est lu : à vous de choisir.") : t("Lisez les lois une par une pour pouvoir choisir.")}</span>
          </p>
          {/* 4. les choix, et leur confirmation */}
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
                  <Ic nom="fermer" />
                </button>
                <button
                  type="button"
                  className={`en-conf-ok ge-progres${envoi ? " en-cours" : ""}`}
                  aria-busy={envoi}
                  onClick={() => (conf.choix === "accepte" ? void oui() : non())}
                  disabled={conf.etat !== "ouvert" || envoi}
                  ref={(b) => {
                    if (b && conf.etat === "ouvert") b.focus({ preventScroll: true });
                  }}
                >
                  <small>{t("Confirmer")}</small>
                  <span>
                    {conf.choix === "accepte" ? t("J’accepte") : t("Je refuse")}
                    <Ic nom={conf.choix === "accepte" ? "coche" : "fermer"} />
                  </span>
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
              <Ic nom="globe" />
              <span>{nomLangue}</span>
              <Ic nom="bas" />
            </button>
            <div className="en-lg-liste">
              <div>
                <p className="en-lg-titre">Langue · Language</p>
                <ul ref={lgListe} role="listbox" aria-label="Langue · Language">
                  {LANGUES.map(([id, nom], i) => (
                    <li key={id} style={{ "--i": i } as CSSProperties}>
                      <button type="button" role="option" aria-selected={id === langueActive} lang={id} onClick={() => fermerLangue(id)}>
                        <span>{nom}</span>
                        {id === langueActive ? <Ic nom="coche" /> : <b>{id.toUpperCase()}</b>}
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

export function Entree({ android = false }: { android?: boolean }) {
  return (
    <LocaleProvider>
      <Ecran android={android} />
    </LocaleProvider>
  );
}
