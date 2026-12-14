"use client";

/**
 * La page de connexion du mode édition : une page à part, plein écran, posée sur le site.
 *  — Le fond : les tableaux choisis par Franck (le viaduc dont les arches deviennent des voiles, le champ de blé
 *    sous l'orage). Chacun reste 30 s en s'approchant très lentement, puis passe au suivant en fondu ; le zoom
 *    continue pendant le fondu, sans à-coup.
 *  — Au milieu, une carte de verre : le logo du site se trace, puis le chrono du code (un anneau qui se vide en
 *    30 s, calé sur l'horloge comme la clé temporaire), le message réservé, les six cases et le pavé.
 *  — Bon code : la carte s'allume, une coche se trace, puis tout part en fondu (l'ouverture rejouée à l'envers).
 *    Code faux : les cases rougissent et le reste des essais s'affiche. Trop d'essais : la tentative est condamnée
 *    (ban « piratage », posé par le serveur) et la page de ban s'ouvre.
 * Pas de rebond : tout glisse, se trace ou passe en fondu ; la fermeture rejoue l'ouverture à l'envers.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useTraduire } from "@/components/Locale";
import { LIGNE, RONDS } from "@/components/Logo";
import { MONOGRAMME } from "@/components/LogoFjhc";
import { clic } from "@/lib/sons";
import { MARQUE_EDITION } from "./VeilleEdition";
import "./connexion.css";

const FONDS = ["voiles", "ble"] as const;
/** Chaque fond reste 30 s, puis passe au suivant en fondu (connexion.css : 2,4 s). */
const DUREE_FOND = 30_000;
const CHIFFRES = 6;
const PERIODE = 30;
const SORTIE = 620;
const resteCode = () => PERIODE - (Math.floor(Date.now() / 1000) % PERIODE);

/** Des icônes au trait, rondes et nettes (24 × 24). */
function Ic({ nom }: { nom: "bouclier" | "horloge" | "efface" | "retour" | "coche" | "cadenas" | "alerte" }) {
  const d: Record<typeof nom, string> = {
    bouclier: "M12 3l7 3v5.5c0 4.3-2.9 8.1-7 9.5-4.1-1.4-7-5.2-7-9.5V6zM9.5 12.5l2 2 3.5-4",
    horloge: "M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 7.5V12l3 2",
    efface: "M9 5h10.5A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5H9l-6-7zM12.5 9.5l5 5M17.5 9.5l-5 5",
    retour: "M15 5l-7 7 7 7",
    coche: "M5 12.5l4.5 4.5L19 7.5",
    cadenas: "M6.5 10.5h11v9h-11zM8.8 10.5V8a3.2 3.2 0 0 1 6.4 0v2.5M12 14.2v2",
    alerte: "M12 4l9 16H3zM12 10v4.5M12 17.2v.1",
  };
  return (
    <svg className={`cx-ic cx-ic-${nom}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d[nom]} />
    </svg>
  );
}

/** Le chrono du code : un anneau qui se vide en 30 s ; les 5 dernières secondes, il rougit. */
function Anneau() {
  const t = useTraduire();
  const [reste, setReste] = useState(resteCode);
  useEffect(() => {
    const id = window.setInterval(() => setReste(resteCode()), 250);
    return () => window.clearInterval(id);
  }, []);
  const tour = 2 * Math.PI * 21;
  return (
    <div className={`cx-anneau${reste <= 5 ? " bientot" : ""}`} role="timer" aria-label={`${t("Nouveau code dans")} ${reste} s`}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle className="cx-anneau-fond" cx="24" cy="24" r="21" />
        <circle className="cx-anneau-plein" cx="24" cy="24" r="21" style={{ strokeDasharray: tour, strokeDashoffset: tour * (1 - reste / PERIODE) } as CSSProperties} />
      </svg>
      <b aria-hidden="true">{reste}</b>
      <span>{t("Nouveau code dans")}</span>
    </div>
  );
}

type Etat = "" | "verif" | "erreur" | "ok" | "condamne";

export function ConnexionEdition({ onOk, onFermer }: { onOk: () => void; onFermer: () => void }) {
  const t = useTraduire();
  const [code, setCode] = useState("");
  const [etat, setEtat] = useState<Etat>("");
  const [message, setMessage] = useState("");
  const [fond, setFond] = useState(0);
  const [avant, setAvant] = useState(-1);
  const [part, setPart] = useState(false);
  const [presse, setPresse] = useState("");
  const minuteurs = useRef<number[]>([]);
  const plusTard = (ms: number, f: () => void) => minuteurs.current.push(window.setTimeout(f, ms));
  useEffect(() => () => minuteurs.current.forEach((id) => window.clearTimeout(id)), []);
  const hote = typeof document === "undefined" ? null : document.body;
  const calme = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // les fonds changent toutes les 30 s : celui qui part continue de s'approcher pendant le fondu
  useEffect(() => {
    const id = window.setTimeout(() => {
      setAvant(fond);
      setFond((fond + 1) % FONDS.length);
    }, DUREE_FOND);
    return () => window.clearTimeout(id);
  }, [fond]);

  // la page empêche le site de défiler dessous
  useEffect(() => {
    const avant = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = avant;
    };
  }, []);

  const partir = useCallback(
    (apres: () => void) => {
      setPart(true);
      window.setTimeout(apres, calme() ? 0 : SORTIE);
    },
    [],
  );

  const verifier = async (c: string) => {
    setEtat("verif");
    setMessage("");
    const depart = Date.now();
    let d: { ok?: boolean; jeton?: string; erreur?: string; reste?: number; condamne?: boolean } = {};
    let ok = false;
    try {
      const r = await fetch("/api/edition/session", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ code: c }) });
      d = (await r.json().catch(() => ({}))) as typeof d;
      ok = r.ok && !!d.ok && !!d.jeton;
    } catch {
      d = { erreur: "Pas de réseau." };
    }
    // la vérification se voit un instant (une lumière parcourt les cases)
    await new Promise((f) => window.setTimeout(f, Math.max(0, 700 - (Date.now() - depart))));
    if (d.condamne) {
      setEtat("condamne");
      setMessage(t("Trop de tentatives. Accès condamné."));
      plusTard(1800, () => location.replace("/"));
      return;
    }
    if (!ok) {
      setEtat("erreur");
      const reste = d.reste && d.reste < 5 ? ` ${t(`Encore ${d.reste} essais.`)}` : "";
      setMessage(`${t(d.erreur ?? "Ce code n’est pas accepté.")}${reste}`);
      plusTard(900, () => {
        setCode("");
        setEtat((e) => (e === "erreur" ? "" : e));
      });
      return;
    }
    setEtat("ok");
    setMessage(t("Accès autorisé"));
    clic();
    try {
      localStorage.setItem(MARQUE_EDITION, "1");
    } catch {}
    window.dispatchEvent(new CustomEvent("fjch-edition-ok", { detail: d.jeton }));
    plusTard(calme() ? 0 : 1100, () => partir(onOk));
  };

  const taper = (k: string) => {
    if (etat === "verif" || etat === "ok" || etat === "condamne" || part) return;
    const base = etat === "erreur" ? "" : code;
    const suite = (k === "⌫" ? base.slice(0, -1) : base + k.replace(/\D/g, "")).slice(0, CHIFFRES);
    setCode(suite);
    if (etat === "erreur") setEtat("");
    if (suite.length === CHIFFRES) void verifier(suite);
  };
  const appui = useRef(taper);
  useEffect(() => {
    appui.current = taper;
  });
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        return partir(onFermer);
      }
      if (/^[0-9]$/.test(e.key)) appui.current(e.key);
      else if (e.key === "Backspace") {
        e.preventDefault();
        appui.current("⌫");
      }
    };
    const colle = (e: ClipboardEvent) => {
      const v = e.clipboardData?.getData("text").replace(/\D/g, "") ?? "";
      if (v) appui.current(v);
    };
    window.addEventListener("keydown", touche, true);
    window.addEventListener("paste", colle);
    return () => {
      window.removeEventListener("keydown", touche, true);
      window.removeEventListener("paste", colle);
    };
  }, [partir, onFermer]);

  if (!hote) return null;
  return createPortal(
    <div className={`cx${part ? " part" : ""} cx-${etat || "attente"}`} role="dialog" aria-modal="true" aria-labelledby="cx-titre">
      <div className="cx-fonds" aria-hidden="true">
        {FONDS.map((f, i) => (
          <div key={f} className={`cx-fond cx-fond-${f}${i === fond ? " on" : i === avant ? " sort" : ""}`} />
        ))}
        <div className="cx-voile" />
        {/* la géométrie radiale : des orbites graduées, très fines, qui tournent lentement derrière la carte */}
        <svg className="cx-orbites" viewBox="0 0 1000 1000">
          <circle className="cx-orb cx-orb-1" cx="500" cy="500" r="300" />
          <circle className="cx-orb cx-orb-2" cx="500" cy="500" r="390" pathLength={360} />
          <g className="cx-orb-tourne">
            <circle className="cx-orb cx-orb-3" cx="500" cy="500" r="470" pathLength={240} />
            <circle className="cx-astre" cx="500" cy="30" r="5" />
          </g>
          <g className="cx-orb-tourne lent">
            <circle className="cx-astre" cx="890" cy="500" r="3.5" />
            <path className="cx-orb" d="M500 110l337.7 195v390L500 890 162.3 695V305z" />
          </g>
        </svg>
      </div>

      <button type="button" className="cx-retour" onClick={() => (clic(), partir(onFermer))} aria-label={t("Retour")}>
        <Ic nom="retour" />
        <span>{t("Retour")}</span>
      </button>

      <div className="cx-carte">
        <div className="cx-logo" aria-hidden="true">
          <svg className="cx-mono" viewBox="66 66 848 648">
            <path d={MONOGRAMME} />
          </svg>
          <svg className="cx-const" viewBox="15 5 166 184">
            <path d={LIGNE} />
            {RONDS.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={8} style={{ "--i": i } as CSSProperties} />
            ))}
          </svg>
        </div>
        <h2 id="cx-titre">{t("Mode édition")}</h2>
        <p className="cx-avert">
          <Ic nom="bouclier" />
          <span>{t("Seuls le créateur et les administrateurs ont accès à cette partie du site.")}</span>
        </p>

        <Anneau />

        <div className="cx-cases" aria-label={`${code.length} / ${CHIFFRES}`}>
          {Array.from({ length: CHIFFRES }, (_, i) => (
            <i key={i} className={`${i < code.length ? "plein" : ""}${i === code.length && !etat ? " ici" : ""}`} style={{ "--i": i } as CSSProperties} />
          ))}
          {etat === "ok" ? (
            <span className="cx-coche">
              <Ic nom="coche" />
            </span>
          ) : null}
        </div>

        <div className="cx-pave">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((k, i) =>
            k ? (
              <button
                type="button"
                key={k}
                className={presse === k ? "presse" : undefined}
                style={{ "--i": i } as CSSProperties}
                aria-label={k === "⌫" ? t("Effacer") : k}
                disabled={etat === "verif" || etat === "ok" || etat === "condamne"}
                onPointerDown={() => setPresse(k)}
                onPointerUp={() => setPresse("")}
                onPointerLeave={() => setPresse("")}
                onClick={() => taper(k)}
              >
                {k === "⌫" ? <Ic nom="efface" /> : k}
              </button>
            ) : (
              <span key={i} aria-hidden="true" />
            ),
          )}
        </div>

        <p className="cx-msg" role="status" aria-live="polite">
          {etat === "verif" ? t("Vérification…") : message || t("Clé temporaire")}
        </p>
        <p className="cx-pied">
          <Ic nom="cadenas" />
          {t("Sans geste pendant 5 minutes, la session demande si vous êtes là ; 1 minute plus tard, elle se ferme.")}
        </p>
      </div>

    </div>,
    hote,
  );
}
