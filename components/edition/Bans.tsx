"use client";

/**
 * Mode édition · la page « Bans » : tous les dossiers de ban (lib/bannis.ts), actifs et levés.
 * Pour chaque dossier, Franck choisit la sanction : le motif, la durée (1 h, 24 h, 7 jours, 30 jours ou définitive),
 * un message montré sur la page de ban ; ou il lève le ban. Un dossier levé est gardé (il peut le rebannir) ;
 * seul Franck le supprime, ici. Chaque écriture passe par la session d'édition et son jeton (/api/edition/bans).
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useLocale, useTraduire } from "@/components/Locale";
import { Icone } from "@/components/Icone";
import { clic } from "@/lib/sons";
import "./bans.css";

type Cause = "android" | "ordinateur" | "ip" | "suspect" | "clics" | "regles" | "copie" | "capture" | "avis" | "espion" | "piratage";
type Evenement = { t: number; a: string };
export type DossierBan = {
  numero: string;
  premier: number;
  dernier: number;
  tentatives: number;
  deguise: boolean;
  cause: Cause;
  fin: number;
  message: string;
  leve: boolean;
  leveLe: number;
  levePar: "pharmacie" | "edition" | "fin" | "";
  histoire?: Evenement[];
  /** les tentatives de piratage (faux codes en série, adresses d'administration) */
  piratage?: number;
};

/** les causes, dans les mots de la page de ban */
const CAUSES: [Cause, string][] = [
  ["suspect", "Comportement suspect"],
  ["clics", "Trop de double-clics"],
  ["copie", "Tentative de copier du texte (5 fois)"],
  ["capture", "Capture d’écran (photo ou vidéo)"],
  ["espion", "Espionnage"],
  ["piratage", "Tentative de piratage"],
  ["regles", "Connerie humaine"],
  ["avis", "Avis client abusif"],
  ["android", "Téléphone Android"],
  ["ordinateur", "Ordinateur"],
  ["ip", "Adresse IP bannie"],
];
const LIBELLE = Object.fromEntries(CAUSES) as Record<Cause, string>;
const DUREES: [string, string][] = [
  ["1h", "1 heure"],
  ["24h", "24 heures"],
  ["7j", "7 jours"],
  ["30j", "30 jours"],
  ["def", "Définitive"],
];
const EVENEMENTS: Record<string, string> = {
  ouvert: "Ouvert",
  pharmacie: "Levé par la pharmacie",
  edition: "Levé en édition",
  modifie: "Modifié",
  rebanni: "Rebanni",
  piratage: "Tentative de piratage",
  secours: "Entrée avec un code de secours",
  intrusion: "Session de secours bannie (page interdite)",
};
const MESSAGE_MAX = 280;
type Filtre = "tous" | "actifs" | "leves";
type Brouillon = { motif: Cause; duree: string; message: string };

export function PageBans({ jeton, majJeton, fermer }: { jeton: string; majJeton: (j: string) => void; fermer: () => void }) {
  const t = useTraduire();
  const { locale } = useLocale();
  const [liste, setListe] = useState<DossierBan[] | null>(null);
  const [erreur, setErreur] = useState("");
  const [filtre, setFiltre] = useState<Filtre>("tous");
  const [ouvert, setOuvert] = useState("");
  const [repli, setRepli] = useState(false);
  const [brouillon, setBrouillon] = useState<Brouillon>({ motif: "suspect", duree: "", message: "" });
  const [occupe, setOccupe] = useState(false);
  const [avis, setAvis] = useState("");
  const [confirmer, setConfirmer] = useState("");
  const [part, setPart] = useState("");
  const [fermant, setFermant] = useState(false);
  const jetonActuel = useRef(jeton);
  const retour = useRef<HTMLButtonElement>(null);
  // la page ne s'ouvre qu'au toucher (jamais rendue côté serveur) : le document est là
  const hote = typeof document === "undefined" ? null : document.body;

  const charger = useCallback(
    () =>
      fetch("/api/edition/bans", { credentials: "same-origin" })
        .then(async (r) => ({ ok: r.ok, d: (await r.json().catch(() => ({}))) as { dossiers?: DossierBan[] } }))
        .then(({ ok, d }) => {
          if (!ok || !d.dossiers) return setErreur("Session absente.");
          setListe(d.dossiers);
        })
        .catch(() => setErreur("Pas de réseau.")),
    [],
  );
  useEffect(() => {
    void charger();
    retour.current?.focus({ preventScroll: true });
  }, [charger]);

  const partir = useCallback(() => {
    clic();
    setFermant(true);
    window.setTimeout(fermer, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280);
  }, [fermer]);
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        partir();
      }
    };
    window.addEventListener("keydown", touche, true);
    return () => window.removeEventListener("keydown", touche, true);
  }, [partir]);

  const date = (ms: number, heure = false) => {
    const o: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: "numeric", ...(heure ? { hour: "2-digit", minute: "2-digit" } : {}) };
    try {
      return new Intl.DateTimeFormat(locale, o).format(ms);
    } catch {
      return new Intl.DateTimeFormat("fr", o).format(ms);
    }
  };
  const etat = (d: DossierBan) => {
    if (d.leve) {
      const quand = d.leveLe ? ` · ${date(d.leveLe)}` : "";
      if (d.levePar === "pharmacie") return `${t("Levé par la pharmacie")}${quand}`;
      if (d.levePar === "edition") return `${t("Levé en édition")}${quand}`;
      return `${t("Ban arrivé à son terme")}${quand}`;
    }
    return d.fin ? `${t("Jusqu’au")} ${date(d.fin, true)}` : t("Définitive");
  };

  /** ouvrir un dossier (un seul à la fois) ; le refermer rejoue son ouverture à l'envers */
  const basculer = (d: DossierBan) => {
    clic();
    setAvis("");
    setConfirmer("");
    if (ouvert === d.numero) {
      setRepli(true);
      window.setTimeout(() => {
        setOuvert("");
        setRepli(false);
      }, 220);
      return;
    }
    setRepli(false);
    setOuvert(d.numero);
    setBrouillon({ motif: d.cause, duree: "", message: d.message });
  };

  const ecrire = async (corps: Record<string, unknown>, reussi: string) => {
    setOccupe(true);
    setAvis("");
    try {
      const r = await fetch("/api/edition/bans", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json", "x-edition-jeton": jetonActuel.current },
        body: JSON.stringify(corps),
      });
      const d = (await r.json().catch(() => ({}))) as { jeton?: string; erreur?: string };
      if (d.jeton) {
        jetonActuel.current = d.jeton;
        majJeton(d.jeton);
      }
      if (!r.ok) {
        setAvis(t(d.erreur ?? "Requête refusée."));
        return false;
      }
      setAvis(t(reussi));
      return true;
    } catch {
      setAvis(t("Pas de réseau."));
      return false;
    } finally {
      setOccupe(false);
    }
  };

  const appliquer = async (d: DossierBan) => {
    clic();
    const corps: Record<string, unknown> = { numero: d.numero, action: "sanctionner", motif: brouillon.motif, message: brouillon.message };
    if (brouillon.duree) corps.duree = brouillon.duree;
    if (await ecrire(corps, "Enregistré.")) {
      setBrouillon((b) => ({ ...b, duree: "" }));
      await charger();
    }
  };
  const lever = async (d: DossierBan) => {
    clic();
    if (await ecrire({ numero: d.numero, action: "lever" }, "Ban levé.")) await charger();
  };
  const supprimer = async (d: DossierBan) => {
    clic();
    if (confirmer !== d.numero) return setConfirmer(d.numero);
    setConfirmer("");
    if (!(await ecrire({ numero: d.numero, action: "supprimer" }, "Dossier supprimé."))) return;
    // la ligne se replie, puis la liste se relit
    setPart(d.numero);
    window.setTimeout(() => {
      setOuvert("");
      setPart("");
      void charger();
    }, 300);
  };

  const actifs = liste?.filter((d) => !d.leve).length ?? 0;
  const leves = (liste?.length ?? 0) - actifs;
  const vus = (liste ?? []).filter((d) => (filtre === "tous" ? true : filtre === "actifs" ? !d.leve : d.leve));

  if (!hote) return null;
  return createPortal(
    <div className={`bans${fermant ? " ferme" : ""}`} role="dialog" aria-modal="true" aria-label={t("Bans")}>
      <header className="bans-haut">
        <button type="button" ref={retour} className="bans-retour" onClick={partir}>
          <Icone nom="arrow_back" /> {t("Retour")}
        </button>
        <h2>{t("Bans")}</h2>
        <p className="bans-compte">
          {actifs} {t("actifs")} · {leves} {t("levés")}
        </p>
        <div className="bans-filtres" role="tablist">
          {(
            [
              ["tous", "Tous"],
              ["actifs", "actifs"],
              ["leves", "levés"],
            ] as [Filtre, string][]
          ).map(([f, nom]) => (
            <button key={f} type="button" role="tab" aria-selected={filtre === f} className={filtre === f ? "on" : ""} onClick={() => (clic(), setFiltre(f))}>
              {t(nom)}
            </button>
          ))}
        </div>
      </header>
      <div className="bans-corps">
        {erreur ? <p className="bans-vide">{t(erreur)}</p> : null}
        {!erreur && liste === null ? <p className="bans-vide">…</p> : null}
        {liste && !vus.length ? <p className="bans-vide">{t("Aucun dossier.")}</p> : null}
        <ul className="bans-liste" key={filtre}>
          {vus.map((d, k) => {
            const ici = ouvert === d.numero;
            return (
              <li key={d.numero} className={`${d.leve ? "leve" : ""}${ici ? " ouvert" : ""}${part === d.numero ? " part" : ""}`} style={{ "--k": Math.min(k, 14) } as CSSProperties}>
                <button type="button" className="bans-tete" aria-expanded={ici} onClick={() => basculer(d)}>
                  <span className="bans-ligne1">
                    <b className="bans-n">{d.numero}</b>
                    <i className="bans-statut">{d.leve ? t("Levé") : t("Actif")}</i>
                  </span>
                  <strong>{t(LIBELLE[d.cause] ?? "Comportement suspect")}</strong>
                  <small>
                    {date(d.premier)} · {t("Tentatives")} {d.tentatives}
                    {d.piratage ? ` · ${t("Piratage")} ${d.piratage}` : ""} · {etat(d)}
                  </small>
                </button>
                {ici ? (
                  <div className={`bans-edit${repli ? " repli" : ""}`}>
                    <fieldset>
                      <legend>{t("Motif")}</legend>
                      <div className="bans-motifs" role="radiogroup">
                        {CAUSES.map(([c, nom]) => (
                          <button key={c} type="button" role="radio" aria-checked={brouillon.motif === c} className={brouillon.motif === c ? "on" : ""} onClick={() => (clic(), setBrouillon((b) => ({ ...b, motif: c })))}>
                            <i aria-hidden="true" />
                            {t(nom)}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend>
                        {t("Durée")}
                        <span>
                          {t("Actuellement")} : {etat(d)}
                        </span>
                      </legend>
                      <div className="bans-durees" role="radiogroup">
                        {DUREES.map(([v, nom]) => (
                          <button
                            key={v}
                            type="button"
                            role="radio"
                            aria-checked={brouillon.duree === v}
                            className={brouillon.duree === v ? "on" : ""}
                            // toucher la durée choisie la retire : la durée reste alors inchangée
                            onClick={() => (clic(), setBrouillon((b) => ({ ...b, duree: b.duree === v ? "" : v })))}
                          >
                            {t(nom)}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend>
                        {t("Message")} <span>{brouillon.message.length}/{MESSAGE_MAX}</span>
                      </legend>
                      <textarea
                        value={brouillon.message}
                        maxLength={MESSAGE_MAX}
                        rows={3}
                        placeholder={t("Un mot pour le banni, montré sur sa page (facultatif)")}
                        onChange={(e) => setBrouillon((b) => ({ ...b, message: e.target.value }))}
                      />
                    </fieldset>
                    <div className="bans-actions">
                      <button type="button" className="bans-appliquer" disabled={occupe} onClick={() => void appliquer(d)}>
                        {d.leve ? t("Bannir à nouveau") : t("Appliquer")}
                      </button>
                      {!d.leve ? (
                        <button type="button" className="bans-lever" disabled={occupe} onClick={() => void lever(d)}>
                          {t("Lever le ban")}
                        </button>
                      ) : null}
                      <button type="button" className={`bans-suppr${confirmer === d.numero ? " sur" : ""}`} disabled={occupe} onClick={() => void supprimer(d)}>
                        {confirmer === d.numero ? t("Toucher encore pour supprimer") : t("Supprimer le dossier")}
                      </button>
                    </div>
                    <p className="bans-avis" aria-live="polite">
                      {avis}
                    </p>
                    <dl className="bans-histoire">
                      <div>
                        <dt>{t("Première visite")}</dt>
                        <dd>{date(d.premier, true)}</dd>
                      </div>
                      <div>
                        <dt>{t("Dernière visite")}</dt>
                        <dd>{date(d.dernier, true)}</dd>
                      </div>
                      {(d.histoire ?? []).map((e, i) => (
                        <div key={i}>
                          <dt>{t(EVENEMENTS[e.a] ?? e.a)}</dt>
                          <dd>{date(e.t, true)}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </div>,
    hote,
  );
}
