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
 * La même page sert à la pharmacie de la page de ban (Pharmakeía) : on y choisit son accès — un code de secours
 * (identifiant et mot de passe donnés par Franck) ou la clé temporaire de l'administrateur, qui lève le ban.
 * Pas de rebond : tout glisse, se trace ou passe en fondu ; la fermeture rejoue l'ouverture à l'envers.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useTraduire } from "@/components/Locale";
import { oublierBan } from "@/components/Bannissement";
import { PhotoProfil } from "@/components/PhotoProfil";
import { PAGES_SECOURS } from "@/lib/pagesSecours";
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
/** Le passage d'un écran de la pharmacie à l'autre : l'écran s'efface, puis le suivant s'écrit (ms). */
const BASCULE = 300;
const resteCode = () => PERIODE - (Math.floor(Date.now() / 1000) % PERIODE);

/** Des icônes au trait, rondes et nettes (24 × 24). */
type NomIc = "bouclier" | "horloge" | "efface" | "retour" | "coche" | "cadenas" | "alerte" | "cle" | "couronne" | "suite" | "croix" | "oeil" | "oeil-ferme" | "personne";
function Ic({ nom }: { nom: NomIc }) {
  const d: Record<NomIc, string> = {
    bouclier: "M12 3l7 3v5.5c0 4.3-2.9 8.1-7 9.5-4.1-1.4-7-5.2-7-9.5V6zM9.5 12.5l2 2 3.5-4",
    horloge: "M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17zM12 7.5V12l3 2",
    efface: "M9 5h10.5A1.5 1.5 0 0 1 21 6.5v11a1.5 1.5 0 0 1-1.5 1.5H9l-6-7zM12.5 9.5l5 5M17.5 9.5l-5 5",
    retour: "M15 5l-7 7 7 7",
    coche: "M5 12.5l4.5 4.5L19 7.5",
    cadenas: "M6.5 10.5h11v9h-11zM8.8 10.5V8a3.2 3.2 0 0 1 6.4 0v2.5M12 14.2v2",
    alerte: "M12 4l9 16H3zM12 10v4.5M12 17.2v.1",
    cle: "M15.5 4.5a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM12.7 11.3L4 20M7.2 16.8l2.3 2.3M9.6 14.4l2 2M16.4 7.6v.1",
    couronne: "M4.5 16.5L3.5 7.5l4.8 3.7L12 5l3.7 6.2 4.8-3.7-1 9zM5 19.5h14",
    suite: "M9.5 5.5l6.5 6.5-6.5 6.5",
    croix: "M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z",
    oeil: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM12 9.3a2.7 2.7 0 1 1 0 5.4 2.7 2.7 0 0 1 0-5.4z",
    "oeil-ferme": "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12zM4.5 4.5l15 15",
    personne: "M12 4a3.8 3.8 0 1 1 0 7.6A3.8 3.8 0 0 1 12 4zM4.5 20c.8-3.8 3.8-6 7.5-6s6.7 2.2 7.5 6",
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
type Reponse = { ok?: boolean; jeton?: string; erreur?: string; reste?: number; condamne?: boolean; nom?: string; pages?: string[]; photo?: string };

const calme = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Envoie au serveur ; la vérification se voit au moins un instant (une lumière parcourt les cases). */
async function poster(url: string, corps: unknown): Promise<{ ok: boolean; d: Reponse }> {
  const depart = Date.now();
  let r: { ok: boolean; d: Reponse };
  try {
    const rep = await fetch(url, { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(corps) });
    r = { ok: rep.ok, d: (await rep.json().catch(() => ({}))) as Reponse };
  } catch {
    r = { ok: false, d: { erreur: "Pas de réseau." } };
  }
  await new Promise((f) => window.setTimeout(f, Math.max(0, 700 - (Date.now() - depart))));
  return r;
}

/** Les minuteurs d'une page : tous annulés quand elle se ferme. */
function useMinuteurs() {
  const ids = useRef<number[]>([]);
  useEffect(() => () => ids.current.forEach((id) => window.clearTimeout(id)), []);
  return useCallback((ms: number, f: () => void) => {
    ids.current.push(window.setTimeout(f, ms));
  }, []);
}

/** Les tableaux du fond : chacun reste 30 s ; celui qui part continue de s'approcher pendant le fondu. */
function Fonds() {
  const [fond, setFond] = useState(0);
  const [avant, setAvant] = useState(-1);
  useEffect(() => {
    const id = window.setTimeout(() => {
      setAvant(fond);
      setFond((fond + 1) % FONDS.length);
    }, DUREE_FOND);
    return () => window.clearTimeout(id);
  }, [fond]);
  return (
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
  );
}

/**
 * La page de connexion, commune au mode édition et à la pharmacie : plein écran, posée sur le site ; le fond, le
 * bouton retour, et la carte de verre où le logo du site se trace au-dessus du titre.
 */
function PageConnexion({ classe, titre, onRetour, children }: { classe: string; titre: ReactNode; onRetour: () => void; children: ReactNode }) {
  const t = useTraduire();
  const hote = typeof document === "undefined" ? null : document.body;
  // la page empêche le site de défiler dessous
  useEffect(() => {
    const avant = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = avant;
    };
  }, []);
  if (!hote) return null;
  return createPortal(
    <div className={`cx ${classe}`} role="dialog" aria-modal="true" aria-labelledby="cx-titre">
      <Fonds />
      <button type="button" className="cx-retour" onClick={() => (clic(), onRetour())} aria-label={t("Retour")}>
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
        <h2 id="cx-titre">{titre}</h2>
        {children}
      </div>
    </div>,
    hote,
  );
}

/** Les six cases (des pastilles de verre ; la case à remplir respire) et le pavé de touches rondes. */
function CodeSixChiffres({ code, etat, taper }: { code: string; etat: Etat; taper: (k: string) => void }) {
  const t = useTraduire();
  const [presse, setPresse] = useState("");
  const bloque = etat === "verif" || etat === "ok" || etat === "condamne";
  return (
    <>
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
              disabled={bloque}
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
    </>
  );
}

/** Le clavier de l'ordinateur : Échap ferme ; les chiffres, effacer et coller remplissent le code (si `chiffres`). */
function useClavier(taper: (k: string) => void, echap: () => void, chiffres: boolean) {
  const ref = useRef({ taper, echap, chiffres });
  useEffect(() => {
    ref.current = { taper, echap, chiffres };
  });
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        return ref.current.echap();
      }
      if (!ref.current.chiffres) return;
      if (/^[0-9]$/.test(e.key)) ref.current.taper(e.key);
      else if (e.key === "Backspace") {
        e.preventDefault();
        ref.current.taper("⌫");
      }
    };
    const colle = (e: ClipboardEvent) => {
      if (!ref.current.chiffres) return;
      const v = e.clipboardData?.getData("text").replace(/\D/g, "") ?? "";
      if (v) ref.current.taper(v);
    };
    window.addEventListener("keydown", touche, true);
    window.addEventListener("paste", colle);
    return () => {
      window.removeEventListener("keydown", touche, true);
      window.removeEventListener("paste", colle);
    };
  }, []);
}

/** La saisie d'un code à six chiffres : un chiffre, plusieurs (collés) ou effacer ; le sixième envoie. */
function saisir(k: string, code: string, etat: Etat, bloque: boolean, setCode: (c: string) => void, setEtat: (e: Etat) => void, envoyer: (c: string) => void) {
  if (etat === "verif" || etat === "ok" || etat === "condamne" || bloque) return;
  const base = etat === "erreur" ? "" : code;
  const suite = (k === "⌫" ? base.slice(0, -1) : base + k.replace(/\D/g, "")).slice(0, CHIFFRES);
  setCode(suite);
  if (etat === "erreur") setEtat("");
  if (suite.length === CHIFFRES) envoyer(suite);
}

export function ConnexionEdition({ onOk, onFermer }: { onOk: () => void; onFermer: () => void }) {
  const t = useTraduire();
  const [code, setCode] = useState("");
  const [etat, setEtat] = useState<Etat>("");
  const [message, setMessage] = useState("");
  const [part, setPart] = useState(false);
  const plusTard = useMinuteurs();

  const partir = (apres: () => void) => {
    setPart(true);
    window.setTimeout(apres, calme() ? 0 : SORTIE);
  };

  const verifier = async (c: string) => {
    setEtat("verif");
    setMessage("");
    const { ok, d } = await poster("/api/edition/session", { code: c });
    if (d.condamne) {
      setEtat("condamne");
      setMessage(t("Trop de tentatives. Accès condamné."));
      plusTard(1800, () => location.replace("/"));
      return;
    }
    if (!ok || !d.ok || !d.jeton) {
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

  const taper = (k: string) => saisir(k, code, etat, part, setCode, setEtat, (c) => void verifier(c));
  useClavier(taper, () => partir(onFermer), true);

  return (
    <PageConnexion classe={`${part ? "part " : ""}cx-${etat || "attente"}`} titre={t("Mode édition")} onRetour={() => partir(onFermer)}>
      <p className="cx-avert">
        <Ic nom="bouclier" />
        <span>{t("Seuls le créateur et les administrateurs ont accès à cette partie du site.")}</span>
      </p>
      <Anneau />
      <CodeSixChiffres code={code} etat={etat} taper={taper} />
      <p className="cx-msg" role="status" aria-live="polite">
        {etat === "verif" ? t("Vérification…") : message || t("Clé temporaire")}
      </p>
      <p className="cx-pied">
        <Ic nom="cadenas" />
        {t("Sans geste pendant 5 minutes, la session demande si vous êtes là ; 1 minute plus tard, elle se ferme.")}
      </p>
    </PageConnexion>
  );
}

/** Les deux accès de la pharmacie : un code de secours donné par Franck, ou la clé temporaire de l'administrateur. */
type Voie = "" | "secours" | "admin";
const VOIES = [
  ["secours", "cle", "J’ai un code de secours", "Identifiant et mot de passe donnés par Franck"],
  ["admin", "couronne", "Je suis administrateur", "Clé temporaire"],
] as const;

/**
 * La pharmacie (Pharmakeía), ouverte depuis la page de ban : la page de connexion, avec les deux choix.
 *  — « J'ai un code de secours » : l'identifiant et le mot de passe ouvrent une session temporaire sur une ou
 *    plusieurs pages (le ban reste, les règles aussi) ; la carte montre la photo, le nom et les pages permises ;
 *  — « Je suis administrateur » : la clé temporaire lève le ban, puis le site reprend son cours.
 * Choisir : la ligne choisie s'allume, l'écran s'efface ligne par ligne, puis le suivant s'écrit ; « Retour » revient
 * aux choix, puis à la page de ban (le bouton retour du navigateur aussi).
 */
export function ConnexionPharmacie({ onFermer }: { onFermer: () => void }) {
  const t = useTraduire();
  const [voie, setVoie] = useState<Voie>("");
  const [va, setVa] = useState<"" | Voie | "retour">("");
  const [deja, setDeja] = useState(false);
  const [code, setCode] = useState("");
  const [etat, setEtat] = useState<Etat>("");
  const [message, setMessage] = useState("");
  const [identifiant, setIdentifiant] = useState("");
  const [motdepasse, setMotdepasse] = useState("");
  const [voir, setVoir] = useState(false);
  const [acces, setAcces] = useState<{ nom: string; pages: string[]; photo: string } | null>(null);
  const [part, setPart] = useState("");
  const plusTard = useMinuteurs();

  const partir = (apres: () => void, vers = "x") => {
    setPart(vers);
    window.setTimeout(apres, calme() ? 0 : SORTIE);
  };
  // la pharmacie est une page : le bouton retour du navigateur la referme (et revient à la page de ban)
  const fermer = useRef(() => {});
  useEffect(() => {
    fermer.current = () => partir(onFermer);
  });
  const [marque] = useState(() => `${Date.now()}.${Math.random()}`);
  useEffect(() => {
    if (history.state?.pharmakeia !== marque) history.pushState({ ...history.state, pharmakeia: marque }, "");
    const pop = () => fermer.current();
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, [marque]);
  const quitter = () => (history.state?.pharmakeia === marque ? history.back() : fermer.current());

  const occupe = etat === "verif" || (etat === "ok" && !acces) || etat === "condamne" || !!va || !!part;
  /** Aller vers un écran (ou revenir aux choix) : l'écran s'efface, puis le nouveau s'écrit. */
  const aller = (v: Voie) => {
    if (occupe) return;
    setVa(v || "retour");
    setMessage("");
    plusTard(calme() ? 0 : BASCULE, () => {
      setVoie(v);
      setVa("");
      setDeja(true);
      setCode("");
      setEtat("");
      setVoir(false);
    });
  };
  const retour = () => {
    if (occupe) return;
    if (voie && !acces) aller("");
    else quitter();
  };

  const condamner = () => {
    setEtat("condamne");
    setMessage(t("Trop de tentatives. Accès condamné."));
    plusTard(1800, () => location.replace("/"));
  };
  /** Le refus : les cases (ou les champs) rougissent, la carte dit non, puis on peut réessayer. */
  const refuser = (d: Reponse, apres: () => void) => {
    setEtat("erreur");
    const reste = d.reste && d.reste < 5 ? ` ${t(`Encore ${d.reste} essais.`)}` : "";
    setMessage(`${t(d.erreur ?? "Ce code n’est pas accepté.")}${reste}`);
    plusTard(900, () => {
      apres();
      setEtat((e) => (e === "erreur" ? "" : e));
    });
  };

  /** La clé temporaire : le ban est levé, il part aussi du navigateur, puis le site reprend son cours. */
  const lever = async (c: string) => {
    setEtat("verif");
    setMessage("");
    const { ok, d } = await poster("/api/bannis/lever", { code: c });
    if (d.condamne) return condamner();
    if (!ok) return refuser(d, () => setCode(""));
    setEtat("ok");
    setMessage(t("Ban levé. Bon retour."));
    clic();
    // le ban part aussi du navigateur (stockage, fautes) : sinon sa copie le remettrait
    const parti = oublierBan();
    plusTard(calme() ? 0 : 1600, () => void parti.finally(() => partir(() => location.replace("/"))));
  };
  const taper = (k: string) => saisir(k, code, etat, !!va || !!part, setCode, setEtat, (c) => void lever(c));
  useClavier(taper, retour, voie === "admin");

  /** Le code de secours : identifiant et mot de passe ouvrent la session temporaire. */
  const entrer = async () => {
    if (occupe) return;
    if (!identifiant.trim() || !motdepasse) {
      setEtat("erreur");
      setMessage(t("Identifiant et mot de passe, s’il vous plaît."));
      plusTard(900, () => setEtat((e) => (e === "erreur" ? "" : e)));
      return;
    }
    setEtat("verif");
    setMessage("");
    const { ok, d } = await poster("/api/bannis/secours", { identifiant: identifiant.trim(), motdepasse });
    if (d.condamne) return condamner();
    if (!ok || !d.pages?.length) return refuser(d, () => setMotdepasse(""));
    setMotdepasse("");
    setVa("secours");
    plusTard(calme() ? 0 : BASCULE, () => {
      setAcces({ nom: d.nom ?? identifiant.trim(), pages: d.pages ?? [], photo: d.photo ?? "" });
      setVa("");
      setEtat("ok");
      clic();
    });
  };
  /** Une page permise : la pharmacie part en fondu, puis la page s'ouvre. */
  const ouvrirPage = (chemin: string) => {
    if (part) return;
    clic();
    partir(() => location.assign(chemin), chemin);
  };

  const ecran = acces ? "acces" : voie || "choix";
  const msg = etat === "verif" ? t("Vérification…") : message || (voie === "admin" && !acces ? t("Clé temporaire") : "");
  return (
    <PageConnexion
      classe={`cx-pharmacie${part ? " part" : ""} cx-${etat || "attente"}`}
      titre={
        <>
          <Ic nom="croix" />
          <span translate="no">Pharmakeía</span>
        </>
      }
      onRetour={retour}
    >
      <div key={ecran} className={`cx-ecran cx-ecran-${ecran}${deja ? " deja" : ""}${va ? " va" : ""}`}>
        {ecran === "choix" ? (
          <>
            <p className="cx-sous">{t("Choisissez votre accès")}</p>
            <div className="cx-voies" role="group" aria-label={t("Choisissez votre accès")}>
              {VOIES.map(([v, ic, titre, detail], i) => (
                <button type="button" key={v} className={`cx-voie${va === v ? " choisi" : ""}`} style={{ "--i": i } as CSSProperties} onClick={() => (clic(), aller(v))} disabled={occupe}>
                  <span className="cx-voie-ic">
                    <Ic nom={ic} />
                  </span>
                  <span className="cx-voie-txt">
                    <b>{t(titre)}</b>
                    <small>{t(detail)}</small>
                  </span>
                  <Ic nom="suite" />
                </button>
              ))}
            </div>
          </>
        ) : null}

        {ecran === "admin" ? (
          <>
            <p className="cx-avert">
              <Ic nom="bouclier" />
              <span>{t("Seuls le créateur et les administrateurs ont accès à cette partie du site.")}</span>
            </p>
            <Anneau />
            <CodeSixChiffres code={code} etat={etat} taper={taper} />
          </>
        ) : null}

        {ecran === "secours" ? (
          <>
            <p className="cx-sous">{t("Code de secours")}</p>
            <form
              className="cx-form"
              onSubmit={(e) => {
                e.preventDefault();
                void entrer();
              }}
            >
              <label className="cx-champ">
                <span>{t("Identifiant et nom")}</span>
                <span className="cx-saisie">
                  <Ic nom="personne" />
                  <input
                    value={identifiant}
                    onChange={(e) => setIdentifiant(e.target.value)}
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={32}
                    disabled={occupe}
                  />
                </span>
              </label>
              <label className="cx-champ">
                <span>{t("Mot de passe")}</span>
                <span className="cx-saisie">
                  <Ic nom="cadenas" />
                  <input
                    type={voir ? "text" : "password"}
                    value={motdepasse}
                    onChange={(e) => setMotdepasse(e.target.value)}
                    autoComplete="current-password"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={64}
                    disabled={occupe}
                  />
                  <button type="button" className="cx-oeil" onClick={() => setVoir((v) => !v)} aria-label={voir ? t("Cacher") : t("Voir")} aria-pressed={voir}>
                    <Ic nom={voir ? "oeil-ferme" : "oeil"} />
                  </button>
                </span>
              </label>
              <button type="submit" className="cx-entrer" disabled={occupe}>
                <span>{t("Entrer")}</span>
                <Ic nom="suite" />
              </button>
            </form>
          </>
        ) : null}

        {ecran === "acces" && acces ? (
          <>
            <p className="cx-profil">
              <PhotoProfil photo={acces.photo} taille={48} />
              <span>
                <b>{acces.nom}</b>
                <small>{t("Session temporaire")}</small>
              </span>
              <Ic nom="coche" />
            </p>
            <p className="cx-sous">{t("Les règles restent les mêmes pour vous : vous avez seulement accès à :")}</p>
            <div className="cx-voies cx-pages">
              {acces.pages.map((c, i) => (
                <button type="button" key={c} className={`cx-voie cx-page${part === c ? " choisi" : ""}`} style={{ "--i": i } as CSSProperties} onClick={() => ouvrirPage(c)} disabled={!!part}>
                  <span className="cx-voie-txt">
                    <b>{t(PAGES_SECOURS.find((p) => p.chemin === c)?.nom ?? c)}</b>
                  </span>
                  <Ic nom="suite" />
                </button>
              ))}
            </div>
          </>
        ) : null}

        <p className="cx-msg" role="status" aria-live="polite">
          {msg}
        </p>
      </div>
    </PageConnexion>
  );
}
