"use client";

/**
 * L'écran d'entrée. Tant que le visiteur n'a pas accepté les lois et les cookies, le site ne s'ouvre pas :
 * proxy.ts sert cet écran à la place de n'importe quelle page (lib/accord.ts).
 *  1. Le logo se dessine, la barre de chargement se remplit.
 *  2. Une ligne arrive du côté gauche…
 *  3. …et se déploie vers le bas en tableau : Teodor, les lois une par ligne, puis les deux choix.
 *  — J'accepte : le site pose l'accord (cookie signé, 6 mois) ; le tableau se replie en ligne, la ligne repart sur
 *    le côté, et la page demandée s'ouvre (sans rejouer le chargement).
 *  — Je refuse : alerte rouge, puis ban définitif (cause « connerie humaine »).
 * Tout bouge par crans ou en glissant, sans rebond ; les fermetures rejouent les ouvertures à l'envers.
 */
import { Cascadia_Mono, VT323 } from "next/font/google";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Logo } from "@/components/Logo";
import { LocaleProvider, useLocale, useTraduire, type LocaleName } from "@/components/Locale";
import { LOIS_SITE } from "@/lib/lois";
import { Teodor } from "./Teodor";
import "./teodor.css";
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

/** charge → ligne → tableau ; puis replie (accord) ou refus */
type Phase = "charge" | "ligne" | "tableau" | "replie" | "refus";
const CHARGE_MS = 2300;

function Ecran() {
  const t = useTraduire();
  const { locale, setLocale } = useLocale();
  const [phase, setPhase] = useState<Phase>("charge");
  const [pc, setPc] = useState(0);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  const accepter = useRef<HTMLButtonElement>(null);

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
      suite = window.setTimeout(() => setPhase("ligne"), 260);
    };
    raf = requestAnimationFrame(pas);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(suite);
      window.removeEventListener("load", charge);
    };
  }, []);

  // 2. la ligne arrive, 3. puis s'ouvre en tableau
  useEffect(() => {
    if (phase !== "ligne") return;
    const id = window.setTimeout(() => setPhase("tableau"), 620);
    return () => window.clearTimeout(id);
  }, [phase]);

  // le tableau ouvert : le clavier va sur « J'accepte » une fois les lignes écrites
  useEffect(() => {
    if (phase !== "tableau") return;
    const id = window.setTimeout(() => accepter.current?.focus({ preventScroll: true }), 400 + LOIS_SITE.length * 110);
    return () => window.clearTimeout(id);
  }, [phase]);

  const oui = async () => {
    if (envoi) return;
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
    if (envoi) return;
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
    <main className={`en p-${phase} ${pixel.variable} ${mono.variable}`}>
      <div className="en-haut">
        <Logo className="en-logo" anime />
        <div className="en-barre" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pc} aria-label={t("Chargement…")}>
          <i style={{ "--p": pc / 100 } as CSSProperties} />
        </div>
        <p className="en-pc" aria-hidden="true">
          {t("Chargement…").replace(/…$/, "")} <b>{String(pc).padStart(3, " ")} %</b>
        </p>
      </div>

      <section className="en-cadre" role="dialog" aria-modal="true" aria-labelledby="en-titre" aria-hidden={!ouvert && phase !== "replie"}>
        <div className="en-dedans">
        <header className="en-tete">
          <div className="en-teo" aria-hidden="true">
            {ouvert || phase === "replie" ? <Teodor humeur={phase === "refus" ? "non" : "pensif"} ouverture={false} reflet={false} coins="etoiles" teinte={phase === "refus" ? [230, 40, 40] : undefined} /> : null}
          </div>
          <div className="en-titres">
            <p className="en-prompt">{phase === "refus" ? "> BAN.EXE" : "> TEODOR.MSG"}</p>
            <h1 id="en-titre">{phase === "refus" ? t("Connerie humaine. Ban définitif.") : t("Les lois du site")}</h1>
          </div>
          <label className="en-langue">
            <span className="en-cache">Langue · Language</span>
            <select value={locale === "tavissiv" ? "fr" : locale} onChange={(e) => setLocale(e.target.value as LocaleName)} translate="no" disabled={phase !== "tableau"}>
              {LANGUES.map(([id, nom]) => (
                <option key={id} value={id}>
                  {nom}
                </option>
              ))}
            </select>
          </label>
        </header>
        <p className="en-intro">{t("Le site s’ouvre quand vous acceptez ses lois. Les accepter, c’est aussi accepter ses cookies.")}</p>
        <div className="en-defile">
        <table className="en-lois">
          <tbody>
            {LOIS_SITE.map(([titre, texte], i) => (
              <tr key={titre} style={{ "--i": i } as CSSProperties}>
                <th scope="row">{String(i + 1).padStart(2, "0")}</th>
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
        <div className="en-choix" style={{ "--i": LOIS_SITE.length } as CSSProperties}>
          <button type="button" className="en-bt" onClick={non} disabled={phase !== "tableau" || envoi}>
            {t("Je refuse")}
          </button>
          <button ref={accepter} type="button" className="en-bt plein" onClick={() => void oui()} disabled={phase !== "tableau" || envoi}>
            {t("J’accepte")}
          </button>
        </div>
        </div>
      </section>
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
