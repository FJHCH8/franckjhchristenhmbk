"use client";

/**
 * Mode édition · la page « Codes de secours » (lib/secours.ts). Franck crée des codes qu'il donne à qui il veut :
 * un identifiant et un mot de passe (choisis, ou tirés au hasard), un nom, une durée de validité, et les pages
 * qu'ils ouvrent à un banni (dans la pharmacie de la page de ban : « J'ai un code de secours »). Le ban reste, les
 * règles aussi : seules ces pages s'ouvrent.
 * Le mot de passe n'est montré qu'une fois, à la création ou au changement : le serveur n'en garde que l'empreinte.
 * Chaque écriture passe par la session d'édition et son jeton (/api/edition/secours). Même coque que la page « Bans ».
 */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { useLocale, useTraduire } from "@/components/Locale";
import { Icone } from "@/components/Icone";
import { clic } from "@/lib/sons";
import { Bascule, Maintenir } from "@/components/gestes/Gestes";
import { DUREES_SECOURS, PAGES_SECOURS } from "@/lib/pagesSecours";
import { PhotoProfil, reduirePhoto } from "@/components/PhotoProfil";
import "./bans.css";
import "./secours.css";

export type CodeSecours = {
  id: string;
  identifiant: string;
  nom: string;
  pages: string[];
  creeLe: number;
  expire: number;
  actif: boolean;
  utilisations: number;
  dernier: number;
  echecs: number;
  photo?: string;
  /** sessions ouvertes en ce moment, et fermées (30 derniers jours) */
  ouvertes: number;
  fermees: number;
  /** les dossiers dont la session a été bannie (page interdite, deux fois) */
  refuses?: string[];
};
type Nouveau = { nom: string; identifiant: string; motdepasse: string; duree: string; pages: string[] };
type Brouillon = { nom: string; pages: string[]; duree: string; motdepasse: string };
type Montre = { identifiant: string; motdepasse: string; nom: string };

/* Les mêmes alphabets que le serveur (lib/secours.ts) : sans I, O, 0, 1, l, rien à confondre quand on recopie. */
const SIGNES = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
const LETTRES = "abcdefghjkmnpqrstuvwxyz";
function tirer(alphabet: string, n: number) {
  const o = crypto.getRandomValues(new Uint16Array(n));
  return Array.from(o, (v) => alphabet[v % alphabet.length]).join("");
}
const motDePasse = () => `${tirer(SIGNES, 4)}-${tirer(SIGNES, 4)}-${tirer(SIGNES, 4)}`;
const identifiant = () => `secours-${tirer(LETTRES, 5)}`;
const VIDE: Nouveau = { nom: "", identifiant: "", motdepasse: "", duree: "24h", pages: ["/"] };
const NOM_PAGE = Object.fromEntries(PAGES_SECOURS.map((p) => [p.chemin, p.nom])) as Record<string, string>;

export function PageSecours({ jeton, majJeton, fermer }: { jeton: string; majJeton: (j: string) => void; fermer: () => void }) {
  const t = useTraduire();
  const { locale } = useLocale();
  const [liste, setListe] = useState<CodeSecours[] | null>(null);
  const [erreur, setErreur] = useState("");
  // « + » : le formulaire de création ; sinon l'id du code ouvert
  const [ouvert, setOuvert] = useState("");
  const [repli, setRepli] = useState(false);
  const [nouveau, setNouveau] = useState<Nouveau>(VIDE);
  const [brouillon, setBrouillon] = useState<Brouillon>({ nom: "", pages: [], duree: "", motdepasse: "" });
  const [montre, setMontre] = useState<Montre | null>(null);
  const [copie, setCopie] = useState(false);
  const [occupe, setOccupe] = useState(false);
  const [avis, setAvis] = useState("");
  const [part, setPart] = useState("");
  const [fermant, setFermant] = useState(false);
  const [maintenant, setMaintenant] = useState(() => Date.now());
  const jetonActuel = useRef(jeton);
  const retour = useRef<HTMLButtonElement>(null);
  const hote = typeof document === "undefined" ? null : document.body;

  const charger = useCallback(
    () =>
      fetch("/api/edition/secours", { credentials: "same-origin" })
        .then(async (r) => ({ statut: r.status, d: (await r.json().catch(() => ({}))) as { codes?: CodeSecours[]; erreur?: string } }))
        .then(({ statut, d }) => {
          // stockage en pause : la session est peut-être toujours là, la liste reviendra
          if (statut !== 200 || !d.codes) return setErreur(statut >= 500 && d.erreur ? d.erreur : "Session absente.");
          setErreur("");
          setListe(d.codes);
          setMaintenant(Date.now());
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

  const date = (ms: number) => {
    const o: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" };
    try {
      return new Intl.DateTimeFormat(locale, o).format(ms);
    } catch {
      return new Intl.DateTimeFormat("fr", o).format(ms);
    }
  };
  const statut = (c: CodeSecours): ["actif" | "expire" | "off", string] =>
    !c.actif ? ["off", t("Désactivé")] : c.expire && c.expire <= maintenant ? ["expire", t("Expiré")] : ["actif", t("Actif")];
  const validite = (c: CodeSecours) => (c.expire ? `${t("Jusqu’au")} ${date(c.expire)}` : t("Sans limite"));

  /** ouvrir une ligne (une seule à la fois) ; la refermer rejoue son ouverture à l'envers */
  const basculer = (id: string, apres?: () => void) => {
    clic();
    setAvis("");
    if (ouvert === id) {
      setRepli(true);
      window.setTimeout(() => {
        setOuvert("");
        setRepli(false);
        setMontre(null);
      }, 220);
      return;
    }
    setRepli(false);
    setMontre(null);
    setOuvert(id);
    apres?.();
  };

  const ecrire = async (corps: Record<string, unknown>) => {
    setOccupe(true);
    setAvis("");
    try {
      const r = await fetch("/api/edition/secours", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json", "x-edition-jeton": jetonActuel.current },
        body: JSON.stringify(corps),
      });
      const d = (await r.json().catch(() => ({}))) as { jeton?: string; erreur?: string; motdepasse?: string; code?: CodeSecours };
      if (d.jeton) {
        jetonActuel.current = d.jeton;
        majJeton(d.jeton);
      }
      if (!r.ok) {
        setAvis(t(d.erreur ?? "Requête refusée."));
        return null;
      }
      return d;
    } catch {
      setAvis(t("Pas de réseau."));
      return null;
    } finally {
      setOccupe(false);
    }
  };

  const creer = async () => {
    clic();
    if (!nouveau.pages.length) return setAvis(t("Choisissez au moins une page."));
    const d = await ecrire({ action: "creer", ...nouveau });
    if (!d?.code || !d.motdepasse) return;
    setMontre({ identifiant: d.code.identifiant, motdepasse: d.motdepasse, nom: d.code.nom });
    setCopie(false);
    setNouveau(VIDE);
    await charger();
  };
  const enregistrer = async (c: CodeSecours) => {
    clic();
    if (!brouillon.pages.length) return setAvis(t("Choisissez au moins une page."));
    const corps: Record<string, unknown> = { action: "changer", id: c.id, nom: brouillon.nom, pages: brouillon.pages };
    if (brouillon.duree) corps.duree = brouillon.duree;
    if (await ecrire(corps)) {
      setAvis(t("Enregistré."));
      setBrouillon((b) => ({ ...b, duree: "" }));
      await charger();
    }
  };
  const activer = async (c: CodeSecours) => {
    clic();
    if (await ecrire({ action: "changer", id: c.id, actif: !c.actif })) {
      setAvis(t("Enregistré."));
      await charger();
    }
  };
  /** un nouveau mot de passe : celui tapé, ou un tiré au hasard ; il ferme les accès déjà donnés */
  const changerMotDePasse = async (c: CodeSecours) => {
    clic();
    const d = await ecrire({ action: "changer", id: c.id, motdepasse: brouillon.motdepasse || "hasard" });
    if (!d?.motdepasse) return;
    setMontre({ identifiant: c.identifiant, motdepasse: d.motdepasse, nom: c.nom });
    setCopie(false);
    setBrouillon((b) => ({ ...b, motdepasse: "" }));
    await charger();
  };
  /** la photo de profil : choisie (réduite à 160 px dans le navigateur), ou retirée (silhouette) */
  const choisirPhoto = async (c: CodeSecours, fichier: File | undefined) => {
    if (!fichier) return;
    let photo = "";
    try {
      photo = await reduirePhoto(fichier);
    } catch {
      return setAvis(t("Photo trop lourde ou illisible."));
    }
    if (await ecrire({ action: "changer", id: c.id, photo })) {
      setAvis(t("Enregistré."));
      await charger();
    }
  };
  const retirerPhoto = async (c: CodeSecours) => {
    clic();
    if (await ecrire({ action: "changer", id: c.id, photo: "" })) await charger();
  };
  /** fermer les sessions ouvertes, ou pardonner les sessions bannies */
  const sessions = async (c: CodeSecours, quoi: "fermer" | "pardonner") => {
    clic();
    if (await ecrire({ action: "changer", id: c.id, [quoi]: true })) {
      setAvis(t("Enregistré."));
      await charger();
    }
  };
  const supprimer = async (c: CodeSecours) => {
    clic();
    if (!(await ecrire({ action: "supprimer", id: c.id }))) return;
    setPart(c.id);
    window.setTimeout(() => {
      setOuvert("");
      setPart("");
      void charger();
    }, 300);
  };
  const copier = (m: Montre) => {
    clic();
    const texte = `${t("Identifiant")} : ${m.identifiant}\n${t("Mot de passe")} : ${m.motdepasse}`;
    void navigator.clipboard
      ?.writeText(texte)
      .then(() => setCopie(true))
      .catch(() => setAvis(t("Requête refusée.")));
  };

  /** les cases des pages permises (plusieurs au choix) */
  const pages = (choisies: string[], changer: (p: string[]) => void) => (
    <div className="bans-motifs sec-pages" role="group">
      {PAGES_SECOURS.map((p) => {
        const on = choisies.includes(p.chemin);
        return (
          <button
            key={p.chemin}
            type="button"
            role="switch"
            aria-checked={on}
            className={on ? "on" : ""}
            onClick={() => (clic(), changer(on ? choisies.filter((x) => x !== p.chemin) : [...choisies, p.chemin]))}
          >
            <Bascule on={on} />
            {t(p.nom)}
            <small>{p.chemin}</small>
          </button>
        );
      })}
    </div>
  );
  /** les durées : une seule ; toucher la durée choisie la retire (en changement : la validité reste alors la même) */
  const durees = (choisie: string, changer: (d: string) => void, retirable: boolean) => (
    <div className="bans-durees" role="radiogroup">
      {DUREES_SECOURS.map(([v, nom]) => (
        <button key={v} type="button" role="radio" aria-checked={choisie === v} className={choisie === v ? "on" : ""} onClick={() => (clic(), changer(retirable && choisie === v ? "" : v))}>
          {t(nom)}
        </button>
      ))}
    </div>
  );
  /** l'identifiant et le mot de passe en clair, une seule fois */
  const carte = (m: Montre) => (
    <div className="sec-carte" role="status">
      <p className="sec-carte-titre">{m.nom || t("Code de secours")}</p>
      <dl>
        <div>
          <dt>{t("Identifiant")}</dt>
          <dd translate="no">{m.identifiant}</dd>
        </div>
        <div>
          <dt>{t("Mot de passe")}</dt>
          <dd translate="no">{m.motdepasse}</dd>
        </div>
      </dl>
      <button type="button" className={`sec-copier${copie ? " fait" : ""}`} onClick={() => copier(m)}>
        {copie ? t("Copié.") : t("Copier")}
      </button>
      <p className="sec-carte-note">{t("Le mot de passe ne sera plus affiché.")}</p>
    </div>
  );

  const actifs = liste?.filter((c) => statut(c)[0] === "actif").length ?? 0;
  if (!hote) return null;
  return createPortal(
    <div className={`bans sec${fermant ? " ferme" : ""}`} role="dialog" aria-modal="true" aria-label={t("Codes de secours")}>
      <header className="bans-haut">
        <button type="button" ref={retour} className="bans-retour" onClick={partir}>
          <Icone nom="arrow_back" /> {t("Retour")}
        </button>
        <h2>{t("Codes de secours")}</h2>
        <p className="bans-compte">
          {actifs} {t("actifs")} · {liste?.length ?? 0} {t("au total")}
        </p>
        <p className="sec-regle">{t("Un code ouvre à un banni les pages choisies ; le ban et les règles restent.")}</p>
      </header>
      <div className="bans-corps">
        <ul className="bans-liste">
          {/* la création : une ligne qui se déplie */}
          <li className={`sec-nouveau${ouvert === "+" ? " ouvert" : ""}`} style={{ "--k": 0 } as CSSProperties}>
            <button type="button" className="bans-tete" aria-expanded={ouvert === "+"} onClick={() => basculer("+", () => setNouveau(VIDE))}>
              <span className="bans-ligne1">
                <b className="bans-n">+ {t("Nouveau code")}</b>
              </span>
              <small>{t("Identifiant et mot de passe : choisis ou générés")}</small>
            </button>
            {ouvert === "+" ? (
              <div className={`bans-edit${repli ? " repli" : ""}`}>
                {montre ? (
                  carte(montre)
                ) : (
                  <>
                    <fieldset>
                      <legend>
                        {t("Nom")} <span>{t("facultatif")}</span>
                      </legend>
                      <input className="sec-champ" value={nouveau.nom} maxLength={40} onChange={(e) => setNouveau((n) => ({ ...n, nom: e.target.value }))} />
                    </fieldset>
                    <fieldset>
                      <legend>{t("Identifiant")}</legend>
                      <div className="sec-ligne">
                        <input
                          className="sec-champ"
                          value={nouveau.identifiant}
                          maxLength={32}
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          placeholder={t("Vide : généré")}
                          onChange={(e) => setNouveau((n) => ({ ...n, identifiant: e.target.value.toLowerCase() }))}
                        />
                        <button type="button" className="sec-generer" onClick={() => (clic(), setNouveau((n) => ({ ...n, identifiant: identifiant() })))}>
                          {t("Générer")}
                        </button>
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend>{t("Mot de passe")}</legend>
                      <div className="sec-ligne">
                        <input
                          className="sec-champ"
                          value={nouveau.motdepasse}
                          maxLength={64}
                          autoCapitalize="none"
                          autoCorrect="off"
                          autoComplete="off"
                          spellCheck={false}
                          placeholder={t("Vide : généré")}
                          onChange={(e) => setNouveau((n) => ({ ...n, motdepasse: e.target.value }))}
                        />
                        <button type="button" className="sec-generer" onClick={() => (clic(), setNouveau((n) => ({ ...n, motdepasse: motDePasse() })))}>
                          {t("Générer")}
                        </button>
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend>{t("Durée de validité")}</legend>
                      {durees(nouveau.duree, (d) => setNouveau((n) => ({ ...n, duree: d })), false)}
                    </fieldset>
                    <fieldset>
                      <legend>
                        {t("Pages autorisées")} <span>{nouveau.pages.length}</span>
                      </legend>
                      {pages(nouveau.pages, (p) => setNouveau((n) => ({ ...n, pages: p })))}
                    </fieldset>
                    <div className="bans-actions">
                      <button type="button" className="bans-appliquer" disabled={occupe} onClick={() => void creer()}>
                        {t("Créer le code")}
                      </button>
                    </div>
                  </>
                )}
                <p className="bans-avis" aria-live="polite">
                  {avis}
                </p>
              </div>
            ) : null}
          </li>

          {erreur ? <li className="bans-vide">{t(erreur)}</li> : null}
          {!erreur && liste === null ? <li className="bans-vide">…</li> : null}
          {(liste ?? []).map((c, k) => {
            const ici = ouvert === c.id;
            const [s, libelle] = statut(c);
            return (
              <li key={c.id} className={`sec-${s}${ici ? " ouvert" : ""}${part === c.id ? " part" : ""}`} style={{ "--k": Math.min(k + 1, 14) } as CSSProperties}>
                <button
                  type="button"
                  className="bans-tete"
                  aria-expanded={ici}
                  onClick={() => basculer(c.id, () => setBrouillon({ nom: c.nom, pages: c.pages, duree: "", motdepasse: "" }))}
                >
                  <span className="bans-ligne1">
                    <PhotoProfil photo={c.photo} taille={26} className="sec-pp" />
                    <b className="bans-n" translate="no">
                      {c.identifiant}
                    </b>
                    <i className="bans-statut">{libelle}</i>
                  </span>
                  {c.nom ? <strong>{c.nom}</strong> : null}
                  <small>
                    {c.pages.map((p) => t(NOM_PAGE[p] ?? p)).join(" · ")}
                    <br />
                    {validite(c)} · {t("Utilisations")} {c.utilisations}
                    {c.ouvertes ? ` · ${t("Sessions ouvertes")} ${c.ouvertes}` : ""}
                    {c.refuses?.length ? ` · ${t("Sessions bannies")} ${c.refuses.length}` : ""}
                  </small>
                </button>
                {ici ? (
                  <div className={`bans-edit${repli ? " repli" : ""}`}>
                    {montre ? carte(montre) : null}
                    <fieldset>
                      <legend>
                        {t("Photo de profil")} <span>{c.photo ? "" : t("Inconnue")}</span>
                      </legend>
                      <div className="sec-photo">
                        <PhotoProfil photo={c.photo} taille={64} />
                        <label className={`sec-generer${occupe ? " occupe" : ""}`}>
                          {t("Choisir une photo")}
                          <input
                            type="file"
                            accept="image/*"
                            disabled={occupe}
                            onChange={(e) => {
                              clic();
                              void choisirPhoto(c, e.target.files?.[0]);
                              e.target.value = "";
                            }}
                          />
                        </label>
                        {c.photo ? (
                          <button type="button" className="sec-generer" disabled={occupe} onClick={() => void retirerPhoto(c)}>
                            {t("Retirer")}
                          </button>
                        ) : null}
                      </div>
                    </fieldset>
                    <fieldset>
                      <legend>{t("Nom")}</legend>
                      <input className="sec-champ" value={brouillon.nom} maxLength={40} onChange={(e) => setBrouillon((b) => ({ ...b, nom: e.target.value }))} />
                    </fieldset>
                    <fieldset>
                      <legend>
                        {t("Pages autorisées")} <span>{brouillon.pages.length}</span>
                      </legend>
                      {pages(brouillon.pages, (p) => setBrouillon((b) => ({ ...b, pages: p })))}
                    </fieldset>
                    <fieldset>
                      <legend>
                        {t("Durée de validité")}
                        <span>{validite(c)}</span>
                      </legend>
                      {durees(brouillon.duree, (d) => setBrouillon((b) => ({ ...b, duree: d })), true)}
                    </fieldset>
                    <div className="bans-actions">
                      <button type="button" className="bans-appliquer" disabled={occupe} onClick={() => void enregistrer(c)}>
                        {t("Enregistrer")}
                      </button>
                      <button type="button" className="bans-lever" disabled={occupe} onClick={() => void activer(c)}>
                        {c.actif ? t("Désactiver") : t("Activer")}
                      </button>
                    </div>
                    <fieldset className="sec-nouveau-mdp">
                      <legend>
                        {t("Nouveau mot de passe")} <span>{t("Vide : généré")}</span>
                      </legend>
                      <div className="sec-ligne">
                        <input
                          className="sec-champ"
                          value={brouillon.motdepasse}
                          maxLength={64}
                          autoCapitalize="none"
                          autoCorrect="off"
                          autoComplete="off"
                          spellCheck={false}
                          onChange={(e) => setBrouillon((b) => ({ ...b, motdepasse: e.target.value }))}
                        />
                        <button type="button" className="sec-generer" disabled={occupe} onClick={() => void changerMotDePasse(c)}>
                          {t("Changer")}
                        </button>
                      </div>
                    </fieldset>
                    {c.ouvertes || c.refuses?.length ? (
                      <div className="bans-actions">
                        {c.ouvertes ? (
                          <button type="button" className="bans-lever" disabled={occupe} onClick={() => void sessions(c, "fermer")}>
                            {t("Fermer les sessions")} ({c.ouvertes})
                          </button>
                        ) : null}
                        {c.refuses?.length ? (
                          <button type="button" className="bans-lever" disabled={occupe} onClick={() => void sessions(c, "pardonner")}>
                            {t("Pardonner les sessions bannies")} ({c.refuses.length})
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                    <div className="bans-actions">
                      <Maintenir className="bans-suppr" disabled={occupe} onFin={() => void supprimer(c)} aide={t("Maintenir pour supprimer")}>
                        {t("Maintenir pour supprimer")}
                      </Maintenir>
                    </div>
                    <p className="bans-avis" aria-live="polite">
                      {avis}
                    </p>
                    <dl className="bans-histoire">
                      <div>
                        <dt>{t("Créé le")}</dt>
                        <dd>{date(c.creeLe)}</dd>
                      </div>
                      <div>
                        <dt>{t("Dernière utilisation")}</dt>
                        <dd>{c.dernier ? date(c.dernier) : "—"}</dd>
                      </div>
                      <div>
                        <dt>{t("Utilisations")}</dt>
                        <dd>{c.utilisations}</dd>
                      </div>
                      <div>
                        <dt>{t("Mots de passe faux")}</dt>
                        <dd>{c.echecs}</dd>
                      </div>
                      <div>
                        <dt>{t("Sessions ouvertes")}</dt>
                        <dd>{c.ouvertes}</dd>
                      </div>
                      <div>
                        <dt>{t("Sessions bannies")}</dt>
                        <dd>{c.refuses?.length ?? 0}</dd>
                      </div>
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
