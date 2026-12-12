"use client";

/**
 * L'écran d'entrée. Tant que le visiteur n'a pas accepté les lois et les cookies, le site ne s'ouvre pas :
 * proxy.ts sert cet écran à la place de n'importe quelle page (lib/accord.ts).
 *  1. La constellation se dessine, la barre de chargement se remplit.
 *  2. Peu à peu, le logo devient celui des marges du site : le monogramme se trace à côté de la constellation.
 *  3. Une ligne arrive du côté gauche…
 *  4. …et se déploie vers le bas en tableau : le panneau d'avertissement, les lois une par ligne, puis les deux choix.
 *     Les choix restent gris tant que le visiteur n'a pas lu toutes les lois, jusqu'en bas.
 *  — J'accepte : le site pose l'accord (cookie signé, 6 mois) ; le tableau se replie en ligne, la ligne repart sur
 *    le côté, et la page demandée s'ouvre (sans rejouer le chargement).
 *  — Je refuse : alerte rouge, puis ban définitif (cause « connerie humaine »).
 * Tout bouge par crans ou en glissant, sans rebond ; les fermetures rejouent les ouvertures à l'envers.
 */
import { Cascadia_Mono, VT323 } from "next/font/google";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { LIGNE, RONDS } from "@/components/Logo";
import { MONOGRAMME } from "@/components/LogoFjhc";
import { EcranDanger } from "@/components/PanneauDanger";
import { LocaleProvider, useLocale, useTraduire, type LocaleName } from "@/components/Locale";
import { LOIS_SITE } from "@/lib/lois";
import "./entree.css";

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

/** charge → logo → ligne → tableau ; puis replie (accord) ou refus */
type Phase = "charge" | "logo" | "ligne" | "tableau" | "replie" | "refus";
const CHARGE_MS = 2300;
/** le temps que la constellation devienne le logo des marges */
const LOGO_MS = 1500;
/** le temps que toutes les lignes du tableau s'écrivent */
const ECRIT_MS = 620 + LOIS_SITE.length * 110 + 350;

/** Le journal de démarrage, ligne par ligne pendant le chargement (noms de fichiers : pas de traduction). */
const JOURNAL: [number, string][] = [
  [0, "fjhc.sys"],
  [20, "constellation.svg"],
  [40, "monogramme.svg"],
  [60, "lois.txt"],
  [80, "cookies.dat"],
  [100, "accord.exe"],
];

/** Le logo des marges du site : le monogramme à gauche, la constellation à droite (même dessin que Site34). */
function LogoMarges() {
  return (
    <div className="en-logo" aria-hidden="true">
      <span className="en-mono">
        <svg viewBox="66 66 848 648" overflow="visible">
          <path d={MONOGRAMME} pathLength={1} />
        </svg>
      </span>
      <svg className="en-const" viewBox="15 5 166 184" overflow="visible">
        <path d={LIGNE} pathLength={1} />
        {RONDS.map(([x, y, t], i) => (
          <circle key={i} cx={x} cy={y} r={8.5} style={{ "--t": t, transformOrigin: `${x}px ${y}px` } as CSSProperties} />
        ))}
      </svg>
    </div>
  );
}

function Ecran() {
  const t = useTraduire();
  const { locale, setLocale } = useLocale();
  const [phase, setPhase] = useState<Phase>("charge");
  const [pc, setPc] = useState(0);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  // la lecture : les choix s'ouvrent une fois toutes les lois écrites et lues jusqu'en bas
  const [lecture, setLecture] = useState(0);
  const [lu, setLu] = useState(false);
  const ecrit = useRef(false);
  const defile = useRef<HTMLDivElement>(null);
  const accepter = useRef<HTMLButtonElement>(null);
  const [lg, setLg] = useState<MenuLangue | null>(null);
  const lgBt = useRef<HTMLButtonElement>(null);
  const lgListe = useRef<HTMLUListElement>(null);
  const lgMinuteurs = useRef<number[]>([]);
  const plusTard = (ms: number, f: () => void) => lgMinuteurs.current.push(window.setTimeout(f, ms));
  useEffect(() => () => lgMinuteurs.current.forEach((id) => window.clearTimeout(id)), []);
  const lgEtat = (etat: EtatLangue, bouton = false) =>
    setLg((v) => {
      if (!v) return v;
      const r = bouton ? lgBt.current?.getBoundingClientRect() : null;
      return r ? { etat, x: r.left, y: r.top, w: r.width, h: r.height } : { ...v, etat };
    });
  const langueActive = locale === "tavissiv" ? "fr" : locale;

  const ouvrirLangue = () => {
    const r = lgBt.current?.getBoundingClientRect();
    if (lg || phase !== "tableau" || !r) return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setLg({ etat: calme ? "ouvert" : "part", x: r.left, y: r.top, w: r.width, h: r.height });
    if (calme) return;
    plusTard(LG_EFFACE, () => lgEtat("centre"));
    plusTard(LG_EFFACE + LG_VA, () => lgEtat("ouvert"));
  };
  const fermerLangue = (id?: LocaleName) => {
    if (lg?.etat !== "ouvert") return;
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
  // le ruban déroulé : le clavier va sur la langue choisie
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

  const mesurer = useCallback(() => {
    const d = defile.current;
    if (!d || !ecrit.current) return;
    const reste = d.scrollHeight - d.clientHeight;
    const k = reste <= 4 ? 1 : Math.min(1, d.scrollTop / (reste - 4));
    setLecture((v) => Math.max(v, Math.round(k * 100)));
    if (k >= 1) setLu(true);
  }, []);

  // l'ouverture du site (anneau PS2) n'a pas lieu ici : cet écran a la sienne
  useEffect(() => {
    document.documentElement.classList.remove("intro-joue");
    document.documentElement.classList.add("intro-vue");
    document.querySelector(".intro")?.remove();
  }, []);

  // 1. le chargement : le logo se dessine, la barre se remplit (et attend la fin du chargement de la page)
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = window.setTimeout(() => {
        setPc(100);
        setPhase("tableau");
      }, 0);
      return () => window.clearTimeout(id);
    }
    let pret = document.readyState === "complete";
    const charge = () => (pret = true);
    if (!pret) window.addEventListener("load", charge, { once: true });
    const t0 = performance.now();
    let raf = 0;
    let suite = 0;
    const pas = (now: number) => {
      const k = Math.min(1, (now - t0) / CHARGE_MS);
      // par crans de 5 %, et jamais 100 % avant que la page soit chargée (8 s au plus)
      const v = Math.floor(k * 20) * 5;
      setPc(k >= 1 && !pret && now - t0 < 8000 ? 95 : v);
      if (k < 1 || (!pret && now - t0 < 8000)) {
        raf = requestAnimationFrame(pas);
        return;
      }
      setPc(100);
      suite = window.setTimeout(() => setPhase("logo"), 260);
    };
    raf = requestAnimationFrame(pas);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(suite);
      window.removeEventListener("load", charge);
    };
  }, []);

  // 2. le logo devient celui des marges, 3. la ligne arrive, 4. puis s'ouvre en tableau
  useEffect(() => {
    if (phase !== "logo" && phase !== "ligne") return;
    const id = window.setTimeout(() => setPhase(phase === "logo" ? "ligne" : "tableau"), phase === "logo" ? LOGO_MS : 620);
    return () => window.clearTimeout(id);
  }, [phase]);

  // le tableau ouvert : une fois les lignes écrites, le clavier va sur la liste (flèches pour la lire)
  useEffect(() => {
    if (phase !== "tableau" || ecrit.current) return;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const id = window.setTimeout(() => {
      ecrit.current = true;
      defile.current?.focus({ preventScroll: true });
      mesurer();
    }, calme ? 0 : ECRIT_MS);
    return () => window.clearTimeout(id);
  }, [phase, mesurer]);

  // une autre langue ou une autre taille d'écran change la longueur du texte : on remesure
  useEffect(() => {
    const id = requestAnimationFrame(mesurer);
    window.addEventListener("resize", mesurer);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", mesurer);
    };
  }, [locale, mesurer]);

  const oui = async () => {
    if (envoi || !lu) return;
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
    // la fermeture rejoue l'ouverture à l'envers ; puis la page demandée s'ouvre, sans rejouer le chargement
    setPhase("replie");
    try {
      sessionStorage.setItem("fjhc-sans-intro", "1");
    } catch {}
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => location.reload(), calme ? 0 : 1250);
  };

  const non = () => {
    if (envoi || !lu) return;
    setEnvoi(true);
    setPhase("refus");
    const partir = () => location.replace("/banni");
    fetch("/api/bannis/signaler", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ cause: "regles" }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { numero?: string; fin?: number } | null) => {
        if (d?.numero) {
          try {
            localStorage.setItem("fjhc-ban", JSON.stringify({ n: d.numero, c: "regles", f: d.fin ?? 0 }));
          } catch {}
        }
        window.setTimeout(partir, 1100);
      })
      .catch(partir);
  };

  const ouvert = phase === "tableau" || phase === "refus";
  return (
    <main className={`en p-${phase}${lg && lg.etat !== "fin" ? " lg" : ""} ${pixel.variable} ${mono.variable}`}>
      <div className="en-haut">
        <LogoMarges />
        <div className="en-barre" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pc} aria-label={t("Chargement…")}>
          <i style={{ "--p": pc / 100 } as CSSProperties} />
        </div>
        <p className="en-pc" aria-hidden="true">
          {t("Chargement…").replace(/…$/, "")} <b>{String(pc).padStart(3, " ")} %</b>
        </p>
        <ol className="en-journal" aria-hidden="true" translate="no">
          {JOURNAL.map(([seuil, nom]) => (
            <li key={nom} className={pc >= seuil ? "vu" : ""}>
              <b>{pc >= seuil + 15 || pc === 100 ? "[ OK ]" : "[ .. ]"}</b> {nom}
            </li>
          ))}
        </ol>
      </div>

      <section className="en-cadre" role="dialog" aria-modal="true" aria-labelledby="en-titre" aria-hidden={!ouvert && phase !== "replie"}>
        <div className="en-dedans">
        <header className="en-tete">
          <div className="en-pan" aria-hidden="true">
            {ouvert || phase === "replie" ? <EcranDanger /> : null}
          </div>
          <div className="en-titres">
            <p className="en-prompt">{phase === "refus" ? "> BAN.EXE" : "> LOIS.TXT"}</p>
            <h1 id="en-titre">{phase === "refus" ? t("Connerie humaine. Ban définitif.") : t("Les lois du site")}</h1>
          </div>
          <button
            ref={lgBt}
            type="button"
            className="en-lg-bt"
            onClick={ouvrirLangue}
            disabled={phase !== "tableau"}
            aria-haspopup="listbox"
            aria-expanded={!!lg}
            aria-label={`Langue · Language : ${LANGUES.find(([id]) => id === langueActive)?.[1] ?? ""}`}
            translate="no"
            lang={langueActive}
          >
            {LANGUES.find(([id]) => id === langueActive)?.[1]}
          </button>
        </header>
        <p className="en-intro">{t("Le site s’ouvre quand vous acceptez ses lois. Les accepter, c’est aussi accepter ses cookies.")}</p>
        <div className="en-defile" ref={defile} tabIndex={0} onScroll={mesurer} aria-label={t("Les lois du site")}>
        <table className="en-lois">
          <tbody>
            {LOIS_SITE.map(([titre, texte], i) => (
              <tr key={titre} style={{ "--i": i } as CSSProperties}>
                <th scope="row">
                  <i>{i + 1}</i>
                </th>
                <td>
                  <b>{t(titre)}</b>
                  <span>{t(texte)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        {erreur ? <p className="en-erreur">{erreur}</p> : null}
        <p className={`en-lecture${lu ? " lu" : ""}`} style={{ "--i": LOIS_SITE.length, "--l": lecture / 100 } as CSSProperties} aria-live="polite">
          <span>{lu ? t("Tout est lu : à vous de choisir.") : t("Lisez toutes les lois, jusqu’en bas, pour pouvoir choisir.")}</span>
          <b translate="no">
            [{"█".repeat(Math.round(lecture / 10))}
            {"░".repeat(10 - Math.round(lecture / 10))}] {String(lecture).padStart(3, "\u2007")} %
          </b>
        </p>
        <div className={`en-choix${lu ? "" : " verrou"}`} style={{ "--i": LOIS_SITE.length } as CSSProperties}>
          <button type="button" className="en-bt" onClick={non} disabled={phase !== "tableau" || envoi || !lu}>
            {t("Je refuse")}
          </button>
          <button ref={accepter} type="button" className="en-bt plein" onClick={() => void oui()} disabled={phase !== "tableau" || envoi || !lu}>
            {t("J’accepte")}
          </button>
        </div>
        </div>
      </section>

      {lg ? (
        <div className={`en-lg e-${lg.etat}`} onClick={() => fermerLangue()} onKeyDown={clavierLangue}>
          <div className="en-lg-boite" style={{ "--x": `${lg.x}px`, "--y": `${lg.y}px`, "--w": `${lg.w}px`, "--h": `${lg.h}px` } as CSSProperties} onClick={(e) => e.stopPropagation()} translate="no">
            <button type="button" className="en-lg-tete" onClick={() => fermerLangue()} aria-label="Langue · Language" tabIndex={-1} lang={langueActive}>
              {LANGUES.find(([id]) => id === langueActive)?.[1]}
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

export function Entree() {
  return (
    <LocaleProvider>
      <Ecran />
    </LocaleProvider>
  );
}
