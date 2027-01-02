"use client";

/**
 * Le badge d'un compte temporaire (code de secours), en bas à gauche de toutes les pages tant que la session est
 * ouverte : la photo de profil (choisie par Franck, sinon une silhouette inconnue) et le nom. Le toucher déplie une
 * carte de verre : nom, identifiant, pages permises, fin de validité, et « Se déconnecter » (la session se ferme sur
 * le serveur ; la page de ban revient). Replier rejoue le dépli à l'envers.
 * Le badge ne se montre que si le témoin fjhc-session est posé (rien n'est demandé au serveur sinon). Il est relu à
 * chaque page et au retour sur la fenêtre, une fois par deux minutes au plus.
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useLangueSeule } from "@/components/Locale";
import { PhotoProfil } from "@/components/PhotoProfil";
import { PAGES_SECOURS } from "@/lib/pagesSecours";
import { clic } from "@/lib/sons";
import "./session-temporaire.css";

export type InfoSession = { nom: string; identifiant: string; photo: string; pages: string[]; fin: number; debut: number };

/** La session en cours (null : aucune). */
export function lireSession(): Promise<InfoSession | null> {
  return fetch("/api/bannis/secours/session", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "lire" }) })
    .then((r) => (r.ok ? r.json() : null))
    .then((d: ({ ok?: boolean } & InfoSession) | null) => (d?.ok ? d : null))
    .catch(() => null);
}
/** Se déconnecter : la session se ferme, puis la page de ban revient. */
export function seDeconnecter() {
  return fetch("/api/bannis/secours/session", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "sortie" }) }).catch(() => null);
}
export const nomDePage = (chemin: string) => PAGES_SECOURS.find((p) => p.chemin === chemin)?.nom ?? chemin;
/** Entre deux demandes au serveur, au retour sur la fenêtre. */
const RELIRE = 120_000;
const aTemoin = () => document.cookie.split("; ").some((c) => c === "fjhc-session=1");

export function SessionTemporaire() {
  const { locale, t } = useLangueSeule();
  const [info, setInfo] = useState<InfoSession | null>(null);
  const [ouvert, setOuvert] = useState(false);
  const [repli, setRepli] = useState(false);
  const [sortie, setSortie] = useState(false);
  const carte = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let lu = 0;
    const voir = () => {
      if (!aTemoin()) {
        lu = 0;
        return setInfo(null);
      }
      if (Date.now() - lu < RELIRE) return;
      lu = Date.now();
      // sans réponse (réseau, stockage en pause), le badge reste : le serveur retire le témoin d'une session finie
      void lireSession().then((i) => setInfo((avant) => i ?? (aTemoin() ? avant : null)));
    };
    voir();
    window.addEventListener("focus", voir);
    return () => window.removeEventListener("focus", voir);
  }, []);

  const replier = useCallback(() => {
    setRepli(true);
    window.setTimeout(() => {
      setOuvert(false);
      setRepli(false);
    }, 260);
  }, []);
  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: PointerEvent) => {
      if (!carte.current?.contains(e.target as Node)) replier();
    };
    const touche = (e: KeyboardEvent) => e.key === "Escape" && replier();
    window.addEventListener("pointerdown", dehors, true);
    window.addEventListener("keydown", touche);
    return () => {
      window.removeEventListener("pointerdown", dehors, true);
      window.removeEventListener("keydown", touche);
    };
  }, [ouvert, replier]);

  if (!info) return null;
  const date = (ms: number) => {
    const o: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" };
    try {
      return new Intl.DateTimeFormat(locale, o).format(ms);
    } catch {
      return new Intl.DateTimeFormat("fr", o).format(ms);
    }
  };
  const nom = info.nom || info.identifiant;
  const partir = () => {
    clic();
    setSortie(true);
    void seDeconnecter().then(() => window.setTimeout(() => location.replace("/"), 700));
  };

  return (
    <div className={`st${ouvert ? " ouvert" : ""}${repli ? " repli" : ""}${sortie ? " sortie" : ""}`} ref={carte}>
      {ouvert ? (
        <div className="st-carte" role="dialog" aria-label={t("Session temporaire")}>
          <div className="st-tete">
            <PhotoProfil photo={info.photo} taille={56} />
            <div>
              <b>{nom}</b>
              <small translate="no">{info.identifiant}</small>
            </div>
          </div>
          <p className="st-titre">{t("Vous avez seulement accès à :")}</p>
          <nav className="st-pages">
            {info.pages.map((p, i) => (
              <a key={p} href={p} style={{ "--i": i } as CSSProperties} onClick={() => clic()}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M9 6l6 6-6 6" />
                </svg>
                {t(nomDePage(p))}
              </a>
            ))}
          </nav>
          <dl className="st-fin">
            <div>
              <dt>{t("Connecté le")}</dt>
              <dd>{date(info.debut)}</dd>
            </div>
            <div>
              <dt>{t("Fin de validité")}</dt>
              <dd>{info.fin ? date(info.fin) : t("Sans limite")}</dd>
            </div>
          </dl>
          <button type="button" className="st-sortir" onClick={partir} disabled={sortie}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M14 4.5h3.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H14M10 8l-4 4 4 4M6 12h9.5" />
            </svg>
            {sortie ? t("Déconnexion…") : t("Se déconnecter")}
          </button>
        </div>
      ) : null}
      <button
        type="button"
        className="st-badge"
        aria-expanded={ouvert}
        aria-label={`${t("Session temporaire")} · ${nom}`}
        onClick={() => {
          clic();
          if (ouvert) replier();
          else setOuvert(true);
        }}
      >
        <PhotoProfil photo={info.photo} taille={30} />
        <span>
          <b>{nom}</b>
          <small>{t("Session temporaire")}</small>
        </span>
      </button>
    </div>
  );
}

