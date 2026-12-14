"use client";

/**
 * La page des visiteurs bannis : téléphones Android, adresses IP bannies, comportement suspect, trop de
 * double-clics (voir lib/bannis.ts). La fiche dit la cause, la durée et le recours de chacun.
 *  1. Le chargement : le monogramme se trace dans un anneau gradué, le pourcentage compte (ni nom ni logo de marge) ;
 *  2. Teodor, rouge, joue son ouverture au milieu, s'efface et réapparaît en fondu en bas ;
 *  3. un disque de verre : son anneau se remplit (le chargement du doigt), puis la main monte dedans, doigt levé ;
 *  4. le disque monte à sa place ; la marge s'allume (logo en haut, nom en bas) ;
 *  5. la fiche, en verre façon Mac : n° de dossier (en Tavissiv), cause, durée, date, tentatives (aussi en pastilles
 *     sur l'anneau du disque), recours, et le message de Franck s'il en a écrit un ; puis la pharmacie.
 * Pas de bouton retour : il n'y a nulle part où aller… sauf la pharmacie (Pharmakeía), en haut à droite : avec la clé
 * temporaire, Franck lève le ban (/api/bannis/lever, lib/levee.ts) ; avec un code de secours, un banni ouvre ses pages.
 */
import { MONOGRAMME, PiedLogo } from "@/components/LogoFjhc";
import { LIGNE, RONDS } from "@/components/Logo";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { LocaleProvider, useLocale, useTraduire } from "@/components/Locale";
import { Main } from "@/components/Colis";
import { Chiffre } from "@/components/Chiffres";
import { oublierBan } from "@/components/Bannissement";
import { ChronoCode } from "@/components/ChronoCode";
import { PAGES_SECOURS } from "@/lib/pagesSecours";
import { PhotoProfil } from "@/components/PhotoProfil";
import { Teodor } from "./Teodor";
import "./teodor.css";
import "@/components/introuvable/introuvable.css";
import "./ban-moderne.css";

const ROUGE = [235, 52, 64];

/** Si l'ouverture de Teodor ne prévient pas (ms). */
const SECOURS = 5000;
/** Teodor s'efface au milieu en FONDU ms, puis réapparaît en bas en FONDU ms ; le colis arrive ensuite. */
const FONDU = 520;
const DESCENTE = FONDU + 900;

const FORMAT = /^FJ-([A-HJ-NP-Z]{4})-([1-9][0-9]{0,2})$/;

const cookie = (nom: string) => document.cookie.split("; ").find((x) => x.startsWith(`${nom}=`))?.slice(nom.length + 1) ?? "";

type Cause = "android" | "ip" | "suspect" | "clics" | "regles" | "copie" | "capture" | "avis" | "espion" | "piratage";
const CAUSES: Cause[] = ["android", "ip", "suspect", "clics", "regles", "copie", "capture", "avis", "espion", "piratage"];

/** La cause du ban (posée par proxy.ts ou /api/bannis/signaler) et, pour un ban à durée, sa fin. */
function lireCause(): { cause: Cause; fin: number } {
  const [c, f] = decodeURIComponent(cookie("fjhc-ban-cause")).split(".");
  return { cause: CAUSES.includes(c as Cause) ? (c as Cause) : "android", fin: Number(f) || 0 };
}

/** Le numéro de dossier posé par le site (cookie), gardé aussi dans le stockage du navigateur avec sa cause. */
function lireNumero() {
  const c = cookie("fjhc-ban");
  if (!FORMAT.test(c)) return "";
  const { cause, fin } = lireCause();
  try {
    localStorage.setItem("fjhc-ban", JSON.stringify({ n: c, c: cause, f: fin }));
  } catch {}
  return c;
}

/** Le numéro écrit en Tavissiv : les lettres dans l'écriture Tavissiv, le nombre avec les chiffres de Franck. */
function NumeroTavissiv({ numero }: { numero: string }): ReactNode {
  const m = FORMAT.exec(numero);
  if (!m) return "—";
  return (
    <span className="ban-num" aria-label={numero}>
      <span className="ban-tav" aria-hidden="true">fj</span>
      <i aria-hidden="true" />
      <span className="ban-tav" aria-hidden="true">{m[1]!.toLowerCase()}</span>
      <i aria-hidden="true" />
      <Chiffre n={Number(m[2])} className="ban-chif" />
    </span>
  );
}

/** La croix de pharmacie en 8 bits : le néon (o) clignote dans son tube (#), comme une vraie enseigne. */
const CROIX = Array.from({ length: 12 }, (_, y) =>
  Array.from({ length: 12 }, (_, x) => {
    const bras = (x >= 4 && x <= 7) || (y >= 4 && y <= 7);
    if (!bras) return ".";
    const neon = ((x === 5 || x === 6) && y >= 1 && y <= 10) || ((y === 5 || y === 6) && x >= 1 && x <= 10);
    return neon ? "o" : "#";
  }).join(""),
);

/** Chaque pixel connaît sa ligne (--y) : la croix se construit ligne par ligne, de haut en bas. */
function Croix({ className }: { className?: string }) {
  const cases = (c: string) =>
    CROIX.flatMap((ligne, y) =>
      [...ligne].map((v, x) => (v === c ? <rect key={`${x}.${y}`} x={x} y={y} width={1.02} height={1.02} style={{ "--y": y } as CSSProperties} /> : null)),
    );
  return (
    <svg className={`ban-croix${className ? ` ${className}` : ""}`} viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
      <g className="ban-croix-tube">{cases("#")}</g>
      <g className="ban-croix-neon">{cases("o")}</g>
    </svg>
  );
}

/** Un texte tapé caractère par caractère : chaque lettre arrive en bloc plein, puis devient la lettre. */
function Tape({ texte, debut = 0, pas = 0.032 }: { texte: string; debut?: number; pas?: number }) {
  return (
    <span className="ban-tape" aria-label={texte}>
      {[...texte].map((c, i) => (
        <span key={i} aria-hidden="true" style={{ "--t": `${(debut + i * pas).toFixed(3)}s` } as CSSProperties}>
          {c}
        </span>
      ))}
    </span>
  );
}

/** La touche « effacer », en pixels : une flèche vers la gauche. */
function FlecheEfface() {
  return (
    <svg className="ban-ph-efface" viewBox="0 0 9 7" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M2 3h7v1H2zM3 2h1v3H3zM1 3h1v1H1zM3 1h1v1H3zM3 5h1v1H3zM2 2h1v1H2zM2 4h1v1H2z" fill="currentColor" />
    </svg>
  );
}

type Etat = "ferme" | "ouvert" | "verif" | "erreur" | "gueri" | "passe" | "sortie";
/** Les deux accès de la pharmacie : un code de secours donné par Franck, ou le code de l'administrateur. */
type Voie = "" | "secours" | "admin";
const CHIFFRES = 6;
/** Le temps que les lignes s'effacent, l'une après l'autre, quand on ferme (ms). */
const SORTIE = 640;
/** Le passage d'un écran à l'autre : le choix s'allume, le reste s'efface, puis le nouvel écran s'écrit (ms). */
const BASCULE = 420;

/** Les icônes des deux choix, en pixels (12 × 12), construites ligne par ligne comme la croix. */
const ICONES: Record<"secours" | "admin", string[]> = {
  // une clé : l'anneau, la tige, les dents
  secours: [
    "............",
    "............",
    "............",
    ".####.......",
    "#....#......",
    "#.##.#######",
    "#.##.#######",
    "#....#..#.##",
    ".####...#.##",
    "............",
    "............",
    "............",
  ],
  // une couronne : le créateur et les administrateurs
  admin: [
    "............",
    "............",
    ".#...##...#.",
    ".##..##..##.",
    ".###.##.###.",
    ".##########.",
    ".##########.",
    ".##.####.##.",
    ".##########.",
    "............",
    ".##########.",
    "............",
  ],
};
function IconeVoie({ nom }: { nom: "secours" | "admin" }) {
  return (
    <svg className="ban-ph-voie-ic" viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
      {ICONES[nom].flatMap((ligne, y) =>
        [...ligne].map((v, x) => (v === "#" ? <rect key={`${x}.${y}`} x={x} y={y} width={1.02} height={1.02} style={{ "--y": y } as CSSProperties} /> : null)),
      )}
    </svg>
  );
}

type Acces = { nom: string; pages: string[]; photo: string };

/**
 * La pharmacie (Pharmakeía). Deux accès, au choix :
 *  — « J'ai un code de secours » : l'identifiant et le mot de passe que Franck a donnés (mode édition, page « Codes
 *    de secours ») ouvrent une ou plusieurs pages du site ; le ban reste, les règles aussi ;
 *  — « Je suis administrateur » : le code de Google Authenticator lève le ban (le chrono dit quand il change).
 * Les choix s'écrivent comme l'écran d'entrée : le cadre se trace, l'icône se construit ligne par ligne, le texte
 * se tape. Choisir : la carte s'allume, l'autre s'efface ligne par ligne, puis l'écran du choix s'écrit ; « retour »
 * rejoue tout à l'envers.
 */
function Pharmacie({ visible }: { visible: boolean }) {
  const t = useTraduire();
  const [etat, setEtat] = useState<Etat>("ferme");
  const [voie, setVoie] = useState<Voie>("");
  const [change, setChange] = useState<"" | "secours" | "admin" | "retour">("");
  // après la première ouverture, les écrans s'écrivent tout de suite (sans attendre la croix et le titre)
  const [deja, setDeja] = useState(false);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [identifiant, setIdentifiant] = useState("");
  const [motdepasse, setMotdepasse] = useState("");
  const [voir, setVoir] = useState(false);
  const [acces, setAcces] = useState<Acces | null>(null);
  const ouvert = etat !== "ferme";
  const fermer = useCallback(() => {
    setEtat((e) => (e === "verif" || e === "gueri" || e === "ferme" ? e : "sortie"));
  }, []);
  useEffect(() => {
    if (etat !== "sortie") return;
    const id = window.setTimeout(() => {
      setEtat("ferme");
      setVoie("");
      setChange("");
      setDeja(false);
      setCode("");
      setMessage("");
      setMotdepasse("");
      setVoir(false);
    }, SORTIE);
    return () => window.clearTimeout(id);
  }, [etat]);
  /** Aller vers un écran (ou revenir aux choix) : la bascule se joue, puis le nouvel écran s'écrit. */
  const aller = (v: Voie) => {
    if (change || etat === "verif" || etat === "gueri" || etat === "passe") return;
    setChange(v || "retour");
    setMessage("");
    window.setTimeout(
      () => {
        setVoie(v);
        setChange("");
        setDeja(true);
        setCode("");
        setEtat("ouvert");
      },
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : BASCULE,
    );
  };
  useEffect(() => {
    if (!ouvert) return;
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") return fermer();
      // le clavier de l'ordinateur marche aussi pour le code de l'administrateur (chiffres, effacer, coller)
      if (voie !== "admin") return;
      if (/^[0-9]$/.test(e.key)) appui.current(e.key);
      else if (e.key === "Backspace") {
        e.preventDefault();
        appui.current("⌫");
      }
    };
    const colle = (e: ClipboardEvent) => {
      if (voie !== "admin") return;
      const v = e.clipboardData?.getData("text").replace(/\D/g, "") ?? "";
      if (v) appui.current(v);
    };
    window.addEventListener("keydown", touche);
    window.addEventListener("paste", colle);
    return () => {
      window.removeEventListener("keydown", touche);
      window.removeEventListener("paste", colle);
    };
  }, [ouvert, fermer, voie]);
  /** Le refus : les cases (ou les champs) rougissent, la boîte dit non, puis on peut réessayer. */
  const refuser = (d: { erreur?: string; reste?: number }, apres: () => void) => {
    setEtat("erreur");
    const reste = d.reste && d.reste < CHIFFRES ? ` ${t(`Encore ${d.reste} essais.`)}` : "";
    setMessage(`${t(d.erreur ?? "Ce code n’est pas accepté.")}${reste}`);
    window.setTimeout(() => {
      apres();
      setEtat((e) => (e === "erreur" ? "ouvert" : e));
    }, 720);
  };
  const envoyer = (valeur: string) => {
    setEtat("verif");
    setMessage("");
    const depart = Date.now();
    fetch("/api/bannis/lever", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ code: valeur }) })
      .then(async (r) => ({ ok: r.ok, d: (await r.json().catch(() => ({}))) as { erreur?: string; reste?: number } }))
      .catch(() => ({ ok: false, d: { erreur: "Pas de réseau." } as { erreur?: string; reste?: number } }))
      .then(({ ok, d }) => {
        // la vérification se voit au moins un instant (le balayage des cases)
        window.setTimeout(() => {
          if (ok) {
            setEtat("gueri");
            // le ban part aussi du navigateur (localStorage, IndexedDB, fautes) : sinon sa copie le remettrait.
            // Tout s'efface en fondu au noir, puis le site reprend son cours (son ouverture repart du noir).
            const parti = oublierBan();
            window.setTimeout(() => void parti.finally(() => location.replace("/")), 3000);
            return;
          }
          refuser(d, () => setCode(""));
        }, Math.max(0, 900 - (Date.now() - depart)));
      });
  };
  /** Le code de secours : identifiant et mot de passe. */
  const entrer = () => {
    if (etat !== "ouvert" && etat !== "erreur") return;
    if (!identifiant.trim() || !motdepasse) {
      setMessage(t("Identifiant et mot de passe, s’il vous plaît."));
      return;
    }
    setEtat("verif");
    setMessage("");
    const depart = Date.now();
    fetch("/api/bannis/secours", {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ identifiant: identifiant.trim(), motdepasse }),
    })
      .then(async (r) => ({ ok: r.ok, d: (await r.json().catch(() => ({}))) as { erreur?: string; reste?: number; nom?: string; pages?: string[]; photo?: string } }))
      .catch(() => ({ ok: false, d: { erreur: "Pas de réseau." } as { erreur?: string; reste?: number; nom?: string; pages?: string[]; photo?: string } }))
      .then(({ ok, d }) => {
        window.setTimeout(() => {
          if (ok && d.pages?.length) {
            setMotdepasse("");
            setAcces({ nom: d.nom ?? "", pages: d.pages, photo: d.photo ?? "" });
            setEtat("passe");
            return;
          }
          refuser(d, () => setMotdepasse(""));
        }, Math.max(0, 900 - (Date.now() - depart)));
      });
  };
  /** Une page permise : tout s'efface en fondu au noir, puis la page s'ouvre. */
  const [part, setPart] = useState("");
  const ouvrirPage = (chemin: string) => {
    setPart(chemin);
    window.setTimeout(() => location.assign(chemin), 900);
  };
  /** Une touche du clavier du site (ou de l'ordinateur) : un chiffre, plusieurs (collés), ou effacer. */
  const taper = (k: string) => {
    if (etat !== "ouvert" && etat !== "erreur") return;
    const base = etat === "erreur" ? "" : code;
    const chiffres = (k === "⌫" ? base.slice(0, -1) : base + k.replace(/\D/g, "")).slice(0, CHIFFRES);
    setCode(chiffres);
    if (etat === "erreur") setEtat("ouvert");
    if (chiffres.length === CHIFFRES) envoyer(chiffres);
  };
  const appui = useRef(taper);
  appui.current = taper;
  const [presse, setPresse] = useState("");
  const ligne = (l: number) => ({ "--l": l }) as CSSProperties;
  const msg = etat === "verif" ? t("Vérification…") : message;
  const occupe = etat === "verif" || etat === "gueri" || etat === "passe" || etat === "sortie" || !!change;
  // sous le nom : ce que l'écran demande ; pour l'administrateur, le temps qu'il reste au code
  const sous =
    etat === "gueri" ? (
      <Tape texte={t("Ban levé. Bon retour.")} pas={0.022} />
    ) : etat === "passe" ? (
      <Tape texte={acces?.nom ? `${t("Accès accordé")} · ${acces.nom}` : t("Accès accordé")} pas={0.022} />
    ) : voie === "admin" ? (
      <ChronoCode />
    ) : voie === "secours" ? (
      <Tape key="s" texte={t("Code de secours")} pas={0.03} />
    ) : (
      <Tape key="c" texte={t("Choisissez votre accès")} debut={deja ? 0 : 1.3} pas={0.026} />
    );
  return (
    <>
      <button
        type="button"
        className={`ban-pharma${visible ? " vu" : ""}${ouvert ? " actif" : ""}`}
        aria-label="Pharmakeía"
        aria-haspopup="dialog"
        tabIndex={visible ? 0 : -1}
        onClick={() => setEtat("ouvert")}
      >
        <Croix />
      </button>
      {ouvert ? (
        <div
          className={`ban-ph ban-ph-${etat}${voie ? ` ban-ph-v-${voie}` : " ban-ph-v-choix"}${change ? ` ban-ph-va ban-ph-va-${change}` : ""}${part ? " ban-ph-part" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-label="Pharmakeía"
          onPointerDown={(e) => e.target === e.currentTarget && fermer()}
        >
          <div className={`ban-ph-boite${deja ? " deja" : ""}`}>
            {voie && etat !== "gueri" && etat !== "passe" ? (
              <button type="button" className="ban-ph-retour ban-ph-l" style={ligne(0)} onClick={() => aller("")} disabled={occupe}>
                <span aria-hidden="true">‹</span> {t("Retour")}
              </button>
            ) : null}
            <button type="button" className="ban-ph-x ban-ph-l" style={ligne(0)} aria-label={t("Fermer")} onClick={fermer}>
              <span aria-hidden="true">×</span>
            </button>
            <div className="ban-ph-l" style={ligne(0)}>
              <Croix className="ban-ph-croix" />
            </div>
            <h2 className="ban-ph-l" style={ligne(1)} translate="no">
              <Tape texte="Pharmakeía" debut={0.86} pas={0.05} />
            </h2>
            <p className="ban-ph-sous ban-ph-l" style={ligne(2)} key={`${voie}-${etat === "gueri" || etat === "passe" ? etat : ""}`}>
              {sous}
            </p>

            {voie === "" ? (
              <div className="ban-ph-voies ban-ph-l" style={ligne(3)} role="group" aria-label={t("Choisissez votre accès")}>
                {(
                  [
                    ["secours", "J’ai un code de secours", "Identifiant et mot de passe donnés par Franck"],
                    ["admin", "Je suis administrateur", "Clé temporaire"],
                  ] as const
                ).map(([v, titre, detail], i) => (
                  <button
                    type="button"
                    key={v}
                    className={`ban-ph-voie${change === v ? " choisi" : ""}`}
                    style={{ "--i": i } as CSSProperties}
                    onClick={() => aller(v)}
                    disabled={occupe}
                  >
                    <IconeVoie nom={v} />
                    <span className="ban-ph-voie-txt">
                      <b>
                        <Tape texte={t(titre)} debut={(deja ? 0.22 : 1.72) + i * 0.3} pas={0.018} />
                      </b>
                      <small>
                        <Tape texte={t(detail)} debut={(deja ? 0.4 : 1.9) + i * 0.3} pas={0.008} />
                      </small>
                    </span>
                    <i className="ban-ph-voie-fl" aria-hidden="true">
                      ›
                    </i>
                  </button>
                ))}
              </div>
            ) : null}

            {voie === "admin" ? (
              <>
                <p className="ban-ph-avert ban-ph-l" style={ligne(3)}>
                  <IconeVoie nom="admin" />
                  <Tape texte={t("Seuls le créateur et les administrateurs ont accès à cette partie du site.")} debut={0.15} pas={0.012} />
                </p>
                <div className="ban-ph-cases ban-ph-l" style={ligne(3)} aria-label={`${code.length} / ${CHIFFRES}`}>
                  {Array.from({ length: CHIFFRES }, (_, i) => (
                    <span
                      key={i}
                      className={`ban-ph-case${code[i] ? " plein" : ""}${i === code.length && (etat === "ouvert" || etat === "erreur") ? " ici" : ""}`}
                      style={{ "--i": i } as CSSProperties}
                      aria-hidden="true"
                    >
                      {code[i] ? <b key={code[i] + i}>{code[i]}</b> : null}
                    </span>
                  ))}
                </div>
                {/* le clavier du site : pas besoin du clavier du téléphone */}
                <div className="ban-ph-pave ban-ph-l" style={ligne(4)}>
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((k, i) =>
                    k ? (
                      <button
                        type="button"
                        key={k}
                        className={presse === k ? "presse" : undefined}
                        style={{ "--i": i } as CSSProperties}
                        aria-label={k === "⌫" ? t("Effacer") : k}
                        disabled={occupe}
                        onPointerDown={() => setPresse(k)}
                        onPointerUp={() => setPresse("")}
                        onPointerLeave={() => setPresse("")}
                        onClick={() => taper(k)}
                      >
                        {k === "⌫" ? <FlecheEfface /> : k}
                      </button>
                    ) : (
                      <span key={i} aria-hidden="true" />
                    ),
                  )}
                </div>
              </>
            ) : null}

            {voie === "secours" && etat !== "passe" ? (
              <form
                className="ban-ph-form ban-ph-l"
                style={ligne(3)}
                onSubmit={(e) => {
                  e.preventDefault();
                  entrer();
                }}
              >
                <label className="ban-ph-champ" style={{ "--i": 0 } as CSSProperties}>
                  <span>
                    <Tape texte={t("Identifiant et nom")} debut={0.12} pas={0.02} />
                  </span>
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
                </label>
                <label className="ban-ph-champ" style={{ "--i": 1 } as CSSProperties}>
                  <span>
                    <Tape texte={t("Mot de passe")} debut={0.3} pas={0.02} />
                  </span>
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
                  <button type="button" className="ban-ph-oeil" onClick={() => setVoir((v) => !v)} aria-label={voir ? t("Cacher") : t("Voir")} aria-pressed={voir}>
                    {voir ? t("Cacher") : t("Voir")}
                  </button>
                </label>
                <button type="submit" className="ban-ph-entrer" disabled={occupe}>
                  {t("Entrer")}
                </button>
              </form>
            ) : null}

            {etat === "passe" && acces ? (
              <div className="ban-ph-acces ban-ph-l" style={ligne(3)}>
                <p className="ban-ph-profil">
                  <PhotoProfil photo={acces.photo} taille={44} />
                  <span>
                    <b>{acces.nom || identifiant.trim()}</b>
                    <small>{t("Session temporaire")}</small>
                  </span>
                </p>
                <p>
                  <Tape texte={t("Les règles restent les mêmes pour vous : vous avez seulement accès à :")} debut={0.3} pas={0.012} />
                </p>
                {acces.pages.map((c, i) => (
                  <button type="button" key={c} className={`ban-ph-page${part === c ? " va" : ""}`} style={{ "--i": i } as CSSProperties} onClick={() => ouvrirPage(c)} disabled={!!part}>
                    <span aria-hidden="true">›</span> {t(PAGES_SECOURS.find((p) => p.chemin === c)?.nom ?? c)}
                  </button>
                ))}
              </div>
            ) : null}

            <p className="ban-ph-msg ban-ph-l" style={ligne(5)} role="status" aria-live="polite">
              {msg ? <Tape key={msg} texte={msg} pas={0.02} /> : null}
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}

type Dossier = {
  numero: string;
  premier?: number;
  tentatives?: number;
  deguise?: boolean;
  motif?: string;
  fin?: number;
  message?: string;
  /** un code de secours en cours : les pages qu'il ouvre */
  acces?: { nom: string; pages: string[]; fin: number } | null;
};

/* ---------------- la mise en scène ---------------- */

/** Le chargement avec le logo (ms), puis son départ en fondu. */
const CHARGE = 2300;
const CHARGE_SORT = 520;
/** Le disque du doigt : l'anneau se remplit (chargement), puis la main monte par crans. */
const DOIGT_CHARGE = 1400;
const DOIGT_MONTE = 6;
/** Après le doigt : il monte à sa place, la marge s'allume, puis la fiche, puis la pharmacie. */
const DOIGT = DOIGT_CHARGE + DOIGT_MONTE * 90 + 700;
const VERS_MARGE = 820;
const VERS_FICHE = 650;
const VERS_FIN = 1700;
/** Les graduations des anneaux (géométrie radiale). */
const GRADS = 60;
const ease = (k: number) => 1 - Math.pow(1 - k, 3);

/**
 * 1. Le chargement : le monogramme se trace au milieu d'un anneau de graduations qui s'allument une à une, le
 *    pourcentage compte. Ni le nom ni le logo de la marge ne sont encore là. Il part en fondu (son entrée à l'envers).
 */
function Chargeur({ sort }: { sort: boolean }) {
  const [pc, setPc] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    let raf = 0;
    const pas = (n: number) => {
      const k = Math.min(1, (n - t0) / (CHARGE - 250));
      setPc(Math.round(ease(k) * 100));
      if (k < 1) raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, []);
  const allumees = Math.round((pc / 100) * GRADS);
  return (
    <div className={`bm-charge${sort ? " sort" : ""}`} aria-hidden="true">
      <svg className="bm-anneau" viewBox="0 0 200 200">
        <circle className="bm-piste" cx="100" cy="100" r="80" />
        <circle className="bm-arc" cx="100" cy="100" r="80" pathLength={100} style={{ strokeDashoffset: 100 - pc }} />
        {Array.from({ length: GRADS }, (_, i) => (
          <line key={i} className={i < allumees ? "on" : ""} x1="100" y1="5" x2="100" y2={i % 5 === 0 ? 13 : 10} transform={`rotate(${i * (360 / GRADS)} 100 100)`} />
        ))}
      </svg>
      <svg className="bm-charge-logo" viewBox="66 66 848 648">
        <path d={MONOGRAMME} pathLength={1} />
      </svg>
      <span className="bm-pc">{pc}</span>
    </div>
  );
}

/**
 * 3. Le doigt : un disque de verre au milieu ; son anneau se remplit (le chargement), puis la main monte dedans par
 *    crans. Il garde ensuite son anneau : la durée du ban (plein : définitif) et une pastille par tentative.
 */
function Disque({ tentatives, fiche }: { tentatives: number; fiche: boolean }) {
  // le disque ne naît que dans le navigateur (après le chargement) : la préférence se lit tout de suite
  const [monte, setMonte] = useState(() => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? DOIGT_MONTE : 0));
  useEffect(() => {
    if (monte >= DOIGT_MONTE) return;
    let id = 0;
    const debut = window.setTimeout(() => {
      id = window.setInterval(() => setMonte((m) => (m >= DOIGT_MONTE ? (window.clearInterval(id), m) : m + 1)), 90);
    }, DOIGT_CHARGE);
    return () => {
      window.clearTimeout(debut);
      window.clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule montée, au premier rendu
  }, []);
  const n = Math.min(12, Math.max(1, tentatives));
  return (
    <div className={`bm-disque${monte >= DOIGT_MONTE ? " plein" : ""}${fiche ? " fiche" : ""}`}>
      <svg className="bm-anneau" viewBox="0 0 200 200" aria-hidden="true">
        <circle className="bm-piste" cx="100" cy="100" r="86" />
        <circle className="bm-arc" cx="100" cy="100" r="86" pathLength={100} />
        {Array.from({ length: GRADS }, (_, i) => (
          <line key={i} style={{ "--k": i } as CSSProperties} x1="100" y1="2" x2="100" y2={i % 5 === 0 ? 9 : 6} transform={`rotate(${i * (360 / GRADS)} 100 100)`} />
        ))}
        {/* une pastille par tentative, posées sur l'orbite comme des heures */}
        {Array.from({ length: n }, (_, i) => {
          const a = ((-90 + i * 30) * Math.PI) / 180;
          return <circle key={`t${i}`} className="bm-tentative" style={{ "--k": i } as CSSProperties} cx={100 + 86 * Math.cos(a)} cy={100 + 86 * Math.sin(a)} r="4.2" />;
        })}
      </svg>
      <div className="bm-verre">
        <Main monte={monte / DOIGT_MONTE} className="bm-main" />
      </div>
    </div>
  );
}

/** Les icônes au trait de la fiche : des formes simples (hexagone, triangle, cercle, carré, losange…). */
const ICONES_FICHE: Record<string, string> = {
  dossier: "M12 3.2l7.6 4.4v8.8L12 20.8l-7.6-4.4V7.6zM9 12h6",
  cause: "M12 4.2l8.6 15.1H3.4zM12 10v4M12 16.6v.2",
  duree: "M12 3.5a8.5 8.5 0 1 0 .01 0zM12 7.6V12l3 2",
  date: "M4.5 6.5h15v13h-15zM4.5 10.5h15M8.5 4v4M15.5 4v4",
  tentatives: "M12 4.6a2.1 2.1 0 1 1-.01 0zM6 15a2.1 2.1 0 1 1-.01 0zM18 15a2.1 2.1 0 1 1-.01 0zM11 8.4L7 13.4M13 8.4l4 5M8.3 17.1h7.4",
  recours: "M12 3.5l8.5 8.5-8.5 8.5L3.5 12zM8.6 15.4l6.8-6.8",
  message: "M4.5 5.5h15v10h-8.5l-4.5 3.5v-3.5h-2z",
  acces: "M12 3.5a8.5 8.5 0 1 0 .01 0zM10.3 8.4l3.6 3.6-3.6 3.6",
};
function IconeFiche({ nom }: { nom: string }) {
  return (
    <svg className="bm-ic" viewBox="0 0 24 24" aria-hidden="true">
      <path d={ICONES_FICHE[nom] ?? ICONES_FICHE.dossier} />
    </svg>
  );
}

/** 4. La marge du haut, comme sur le site : le monogramme et la constellation, qui se tracent. */
function MargeLogo({ vu }: { vu: boolean }) {
  return (
    <div className={`bm-marge${vu ? " vu" : ""}`} aria-hidden="true">
      <svg className="bm-marge-mono" viewBox="66 66 848 648">
        <path d={MONOGRAMME} pathLength={1} />
      </svg>
      <svg className="bm-marge-const" viewBox="15 5 166 184">
        <path d={LIGNE} pathLength={1} />
        {RONDS.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={9} style={{ "--k": i } as CSSProperties} />
        ))}
      </svg>
    </div>
  );
}

type Etape = "charge" | "teodor" | "doigt" | "monte" | "marge" | "fiche" | "fini";
const ORDRE: Etape[] = ["charge", "teodor", "doigt", "monte", "marge", "fiche", "fini"];

function Contenu() {
  const t = useTraduire();
  const { locale } = useLocale();
  const [etape, setEtape] = useState<Etape>("charge");
  const apres = (e: Etape) => ORDRE.indexOf(etape) >= ORDRE.indexOf(e);
  // le chargeur reste le temps de son départ en fondu
  const [chargeur, setChargeur] = useState(true);
  const [descendu, setDescendu] = useState(false);
  // Teodor ne glisse pas : il s'efface au milieu, puis réapparaît en fondu à sa place en bas
  const [pose, setPoseFaite] = useState(false);
  // le disque s'ouvre au milieu de l'écran : l'écart entre sa place (en haut) et le milieu
  const disquePlace = useRef<HTMLDivElement>(null);
  const disqueNe = etape === "doigt";
  const [centre, setCentre] = useState<CSSProperties>({});
  useEffect(() => {
    const mesurer = () => {
      const el = disquePlace.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const ty = new DOMMatrixReadOnly(getComputedStyle(el).transform).m42 || 0;
      setCentre({ "--cdy": `${Math.round(window.innerHeight / 2 - (r.top - ty + r.height / 2))}px` } as CSSProperties);
    };
    mesurer();
    window.addEventListener("resize", mesurer);
    return () => window.removeEventListener("resize", mesurer);
    // mesuré à nouveau quand le disque naît (la page a alors sa mise en place finale)
  }, [disqueNe]);
  const [dossier, setDossier] = useState<Dossier>({ numero: "" });
  const [motif, setMotif] = useState<{ cause: Cause; fin: number }>({ cause: "android", fin: 0 });
  // où Teodor se pose : la place libre sous la fiche (mesurée, pour qu'il ne tombe jamais dans le texte)
  const place = useRef<HTMLDivElement>(null);
  const sol = useRef<HTMLDivElement>(null);
  const [place2, setPose] = useState<CSSProperties>({});
  useEffect(() => {
    // la page a sa propre ouverture : on retire celle du site
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    const numero = lireNumero();
    setDossier({ numero });
    setMotif(lireCause());
    // la visite est notée dans le registre des bannis (lib/bannis.ts), qui rend la date de la première visite
    // et le nombre de tentatives
    if (numero)
      fetch("/api/bannis", { method: "POST", credentials: "same-origin" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: Dossier | null) => d && setDossier(d))
        .catch(() => undefined);
    // 1. le chargement avec le logo, puis Teodor
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const a = window.setTimeout(() => setEtape("teodor"), calme ? 0 : CHARGE);
    const b = window.setTimeout(() => setChargeur(false), calme ? 0 : CHARGE + CHARGE_SORT);
    // si l'ouverture de Teodor ne prévient pas
    const c = window.setTimeout(() => setDescendu(true), (calme ? 0 : CHARGE) + SECOURS);
    return () => {
      for (const x of [a, b, c]) window.clearTimeout(x);
    };
  }, []);
  // où Teodor se pose : au centre de la place libre sous la fiche, à la taille qui y tient
  useEffect(() => {
    if (!descendu) return;
    const mesurer = () => {
      const p = place.current;
      const z = sol.current;
      if (!p || !z) return;
      const cote = p.offsetHeight;
      const depart = window.innerHeight / 2;
      const b = z.getBoundingClientRect();
      // la forme de Teodor occupe environ les trois quarts de sa boîte
      const taille = Math.max(0.14, Math.min(0.36, (b.height * 0.92) / (cote * 0.78), (b.width * 0.9) / (cote * 0.78)));
      setPose({ "--dy": `${Math.round(b.top + b.height / 2 - depart)}px`, "--s": taille.toFixed(3) } as CSSProperties);
    };
    mesurer();
    window.addEventListener("resize", mesurer);
    return () => window.removeEventListener("resize", mesurer);
  }, [descendu]);
  // 2 → 5 : Teodor s'efface et se pose en bas ; le doigt (avec son chargement) ; il monte ; la marge ; la fiche
  useEffect(() => {
    if (!descendu) return;
    let t0 = DESCENTE;
    const suite: [number, () => void][] = [
      [FONDU, () => setPoseFaite(true)],
      [(t0 = DESCENTE), () => setEtape("doigt")],
      [(t0 += DOIGT), () => setEtape("monte")],
      [(t0 += VERS_MARGE), () => setEtape("marge")],
      [(t0 += VERS_FICHE), () => setEtape("fiche")],
      [(t0 += VERS_FIN), () => setEtape("fini")],
    ];
    const ids = suite.map(([ms, f]) => window.setTimeout(f, ms));
    return () => ids.forEach((x) => window.clearTimeout(x));
  }, [descendu]);
  const date = (ms: number, heure = false) => {
    const o: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: "numeric", ...(heure ? { hour: "2-digit", minute: "2-digit" } : {}) };
    const f = (l: string) => new Intl.DateTimeFormat(l, o).format(ms);
    try {
      return f(locale);
    } catch {
      return f("fr"); // le tavissiv n'a pas de format de date à lui
    }
  };
  const n = dossier.tentatives ?? 1;
  // le motif choisi par Franck (mode édition) passe avant celui du cookie
  const cause: Cause = CAUSES.includes(dossier.motif as Cause) ? (dossier.motif as Cause) : motif.cause;
  const fin = dossier.fin ?? 0;
  // ce que dit la fiche, selon la cause
  const texteCause = {
    android: dossier.deguise ? `${t("Téléphone Android")} · ${t("Retour déguisé")}` : t("Téléphone Android"),
    ip: t("Adresse IP bannie"),
    piratage: t("Tentative de piratage"),
    suspect: t("Comportement suspect"),
    clics: t("Trop de double-clics"),
    regles: t("Connerie humaine"),
    copie: t("Tentative de copier du texte (5 fois)"),
    capture: t("Capture d’écran (photo ou vidéo)"),
    avis: t("Avis client abusif"),
    espion: t("Espionnage"),
  }[cause];
  // définitive, sauf si Franck a fixé une durée (mode édition)
  const duree = fin > 0 ? `${t("Jusqu’au")} ${date(fin, true)}` : t("Définitive");
  const fiche: [string, string, ReactNode][] = [
    ["dossier", t("N° de dossier"), <NumeroTavissiv key="n" numero={dossier.numero} />],
    ["cause", t("Cause"), texteCause],
    ["duree", t("Durée"), duree],
    ["date", t("Date"), date(dossier.premier ?? Date.now())],
    ["tentatives", t("Tentatives"), n > 1 ? `${n} · ${t("Récidive")}` : String(n)],
    ["recours", t("Recours"), t("Aucun")],
    // le mot de Franck, tel qu'il l'a écrit (pas traduit)
    ...(dossier.message ? ([["message", t("Message"), <q key="m" className="ban-mot">{dossier.message}</q>]] as [string, string, ReactNode][]) : []),
    // un code de secours en cours : les pages qu'il ouvre (les autres mènent ici)
    ...(dossier.acces?.pages.length
      ? ([
          [
            "acces",
            t("Accès"),
            <span key="a" className="ban-acces">
              {dossier.acces.pages.map((c) => (
                <a key={c} href={c}>
                  {t(PAGES_SECOURS.find((p) => p.chemin === c)?.nom ?? c)}
                </a>
              ))}
            </span>,
          ],
        ] as [string, string, ReactNode][])
      : []),
  ];
  return (
    <main className={`teo-page ban bm bm-e-${etape}${descendu ? " part" : ""}${pose ? " descendu" : ""}`}>
      {chargeur ? <Chargeur sort={etape !== "charge"} /> : null}
      <MargeLogo vu={apres("marge")} />
      <div className="ban-teodor-place" ref={place} style={place2}>
        {etape !== "charge" ? <Teodor humeur="non" teinte={ROUGE} reflet={false} className="ban-teodor" onPret={() => setDescendu(true)} /> : null}
      </div>
      <div className={`bm-disque-place${apres("monte") ? " monte" : ""}`} ref={disquePlace} style={centre}>
        {apres("doigt") ? <Disque tentatives={n} fiche={apres("fiche")} /> : null}
      </div>
      <div className={`bm-texte${apres("fiche") ? " vu" : ""}`}>
        <h1>{t("Vous avez été banni.")}</h1>
        <p className="bm-sous">{texteCause}</p>
        <dl className="bm-fiche">
          {fiche.map(([ic, k, v], i) => (
            <div key={ic} style={{ "--i": i } as CSSProperties}>
              <dt>
                <IconeFiche nom={ic} />
                {k}
              </dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="ban-sol" ref={sol} aria-hidden="true" />
      <PiedLogo vu={apres("marge")} />
      <Pharmacie visible={apres("fini")} />
    </main>
  );
}

export function Banni() {
  return (
    <LocaleProvider>
      <Contenu />
    </LocaleProvider>
  );
}
