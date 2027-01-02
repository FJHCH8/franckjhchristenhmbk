"use client";

import { useEffect, useRef, useState } from "react";
import { CompteEndur, Countdown } from "@/components/Countdown";
import { EvenementsTuiles, ProjetsPanorama, useMaintenant } from "@/components/ProjetsPanorama";
import { EVENEMENTS } from "@/lib/paris";
import { Icone } from "@/components/Icone";
import { T } from "@/components/Locale";
import type { GenreEtoile, Media, Police, PublicEtoile, StyleTexte } from "@/lib/etoiles/types";
import { SIGNATURE } from "@/lib/etoiles/semence";

function FermerBouton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="etoile-fermer" onClick={onClick}>
      <Icone nom="close" />
      Fermer
    </button>
  );
}

/** Le fond animé de chaque case : verre holographique (projets), lumière de Windows 7 (citations), accueil Wii U (événements). */
const FOND: Record<string, string> = { projet: "holo", citation: "seven", evenement: "wiiu" };

/** La couleur de chaque case : citations en beige, projets en bleu, événements en vert. */
function couleurRubrique(cle: string) {
  return cle === "citation" ? "#b9a07a" : cle === "projet" ? "#1ba1e2" : cle === "evenement" ? "#339933" : "#f09609";
}

function dateFr(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(year!, month! - 1, day)),
  );
}

export function CielProjets({ initial, titre }: { initial: PublicEtoile[]; titre?: React.ReactNode }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [etoiles, setEtoiles] = useState(initial);
  const [active, setActive] = useState<string | null>(null);
  const [born, setBorn] = useState<string | null>(null);
  const [jeton, setJeton] = useState("");
  const [menu, setMenu] = useState(false);
  const [form, setForm] = useState({ id: "", titre: "", texte: "", date: "", police: "fraunces" as Police, style: "italic" as StyleTexte, seuil: 0.35, genre: "projet" as GenreEtoile, medias: [] as Media[] });
  const [section, setSection] = useState<string | null>(null);
  // ce qui n'a pas marché dans le menu d'édition (stockage en pause, réseau) ; la saisie, elle, reste
  const [mot, setMot] = useState("");

  useEffect(() => {
    const load = () => {
      void fetch("/api/etoiles")
        .then((res) => res.json())
        .then((data: { etoiles?: PublicEtoile[] }) => {
          if (data.etoiles) setEtoiles(data.etoiles);
        })
        .catch(() => undefined);
      void fetch("/api/edition/session")
        .then((res) => res.json())
        .then((data: { ok?: boolean; jeton?: string }) => {
          if (data.ok && data.jeton) {
            setJeton(data.jeton);
            // Le code vient d'être entré dans les paramètres, sur une autre page : on ouvre l'édition.
            try {
              if (sessionStorage.getItem("fjch-edition-ouvrir")) {
                sessionStorage.removeItem("fjch-edition-ouvrir");
                setMenu(true);
              }
            } catch {
              /* navigation privée */
            }
          }
        })
        .catch(() => undefined);
    };
    load();
    const onReady = (event: Event) => {
      setJeton((event as CustomEvent<string>).detail);
      setMenu(true);
      load();
    };
    window.addEventListener("fjch-edition-ok", onReady);
    return () => window.removeEventListener("fjch-edition-ok", onReady);
  }, []);

  function tenter(action: () => Promise<unknown>) {
    setMot("");
    action().catch((e: unknown) => setMot(e instanceof TypeError || e instanceof SyntaxError || !(e instanceof Error) ? "Pas de connexion. Réessayez." : e.message));
  }

  async function envoyer(path: string, init: RequestInit) {
    const response = await fetch(path, {
      ...init,
      credentials: "same-origin",
      headers: { ...(init.headers || {}), "x-edition-jeton": jeton },
    });
    const data = (await response.json()) as { jeton?: string; erreur?: string; etoile?: PublicEtoile; media?: Media };
    if (data.jeton) setJeton(data.jeton);
    if (!response.ok) throw new Error(data.erreur || "Requête refusée.");
    return data;
  }

  async function sauver() {
    const body = { ...form, ra: 341.6, dec: 19.5 };
    const data = await envoyer(form.id ? "/api/edition/etoiles" : "/api/edition/etoiles", {
      method: form.id ? "PATCH" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    // (rien à relire : la copie des visiteurs peut avoir quelques minutes de retard)
    const etoile = data.etoile;
    if (etoile) {
      setBorn(etoile.id);
      setEtoiles((l) => (l.some((x) => x.id === etoile.id) ? l.map((x) => (x.id === etoile.id ? { ...x, ...etoile } : x)) : [...l, etoile]));
    }
    setForm({ id: "", titre: "", texte: "", date: "", police: "fraunces", style: "italic", seuil: 0.35, genre: "projet", medias: [] });
  }

  const maintenant = useMaintenant();
  const evenementsFinis = maintenant == null ? 0 : EVENEMENTS.filter((e) => maintenant >= e.fin).length;
  const chosen = etoiles.find((item) => item.id === active) ?? null;

  const rang = (etoile: PublicEtoile) => etoile.genre || (etoile.texte && !etoile.titre ? "citation" : "projet");
  const groupes = new Map<string, PublicEtoile[]>();
  for (const etoile of etoiles) {
    if (etoile.id === "endurreisen") continue;
    const cle = rang(etoile);
    groupes.set(cle, [...(groupes.get(cle) ?? []), etoile]);
  }
  const ordre = ["citation", "projet", ...[...groupes.keys()].filter((cle) => cle !== "citation" && cle !== "projet").sort()];
  const nomSection = (cle: string) => (cle === "citation" ? "Citations" : cle === "projet" ? "Projets" : cle.charAt(0).toUpperCase() + cle.slice(1));

  return (
    <CompteEndur>
    <div className="sky-stage" ref={stageRef}>
      <ProjetsPanorama comptes={ordre.map((cle) => ({ nom: nomSection(cle).toLowerCase(), nombre: groupes.get(cle)?.length ?? 0, couleur: couleurRubrique(cle) }))} />
      <div className="projets-titre">{titre}</div>
      <div className="cases" data-ouvert={section ?? "aucune"}>
        {(["citation", "projet", "evenement"] as const).map((cle) => {
          const ouvert = section === cle;
          const etat = section == null ? "repos" : ouvert ? "grand" : "barre";
          const liste =
            cle === "evenement"
              ? []
              : [...(cle === "projet" ? ordre.filter((k) => k !== "citation").flatMap((k) => groupes.get(k) ?? []) : (groupes.get(cle) ?? []))].sort((a, b) =>
                  (b.date || "").localeCompare(a.date || ""),
                );
          const nombre = cle === "evenement" ? evenementsFinis : liste.length;
          const nom = cle === "evenement" ? "événements" : nomSection(cle).toLowerCase();
          return (
            <section
              key={cle}
              className={`pcase pcase-${cle} is-${etat}`}
              style={{ background: couleurRubrique(cle), ["--couleur" as string]: couleurRubrique(cle) } as React.CSSProperties}
            >
              {/* Au repos, un fond animé façon vieille interface ; dès qu'une case s'ouvre, il ne reste que la couleur. */}
              <div className={`pcase-fond pcase-fond-${FOND[cle]}`} aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <button
                type="button"
                className="pcase-tete"
                aria-expanded={ouvert}
                aria-label={`${nom} : ${nombre}`}
                onClick={() => {
                  setSection(ouvert ? null : cle);
                  setActive(null);
                }}
              >
                <strong>{nombre}</strong>
                <span>{nom}</span>
                {ouvert ? (
                  <i className="pcase-fermer" aria-hidden="true">
                    <Icone nom="close" />
                  </i>
                ) : null}
              </button>
              {ouvert ? (
                <div className="pcase-corps" data-lenis-prevent="">
                  {cle === "evenement" ? (
                    <EvenementsTuiles />
                  ) : liste.length ? (
                    <ul>
                      {liste.map((etoile, index) => {
                        const montre = active === etoile.id;
                        return (
                          <li key={etoile.id} style={{ ["--i" as string]: index }}>
                            <button type="button" aria-expanded={montre} onClick={() => setActive(montre ? null : etoile.id)}>
                              <span>
                                <strong>{etoile.titre || (etoile.texte ? `« ${etoile.texte.slice(0, 42)}${etoile.texte.length > 42 ? "…" : ""} »` : dateFr(etoile.date)) || "Sans titre"}</strong>
                                <small>{dateFr(etoile.date)}</small>
                              </span>
                              <Icone nom="chevron_right" className="pcase-chevron" />
                            </button>
                            {montre ? (
                              <div className="pcase-fiche">
                                {etoile.texte ? (
                                  <blockquote className="etoile-texte" data-police={etoile.police} data-style={etoile.style}>
                                    {etoile.texte}
                                  </blockquote>
                                ) : null}
                                <p className="etoile-signature">
                                  <span><T>{SIGNATURE}</T></span>
                                </p>
                                <FermerBouton onClick={() => setActive(null)} />
                              </div>
                            ) : null}
                          </li>
                        );
                      })}
                    </ul>
                  ) : (
                    <p className="pcase-vide">Rien pour l&apos;instant.</p>
                  )}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>
      {chosen?.id === "endurreisen" ? (
            <article className="etoile-bulle" role="dialog" aria-label={chosen.titre || "Étoile"}>
              {chosen.texte ? (
                <blockquote className="etoile-texte" data-police={chosen.police} data-style={chosen.style}>
                  {chosen.texte}
                </blockquote>
              ) : null}
              {chosen.id === "endurreisen" ? (
                <>
                  <p className="etoile-titre">Endurreisen</p>
                  <Countdown />
                </>
              ) : chosen.titre ? (
                <p className="etoile-titre">{chosen.titre}</p>
              ) : null}
              {chosen.medias.map((media) =>
                media.kind === "photo" ? (
                  // The file is served by our own checked route.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={media.id} src={`/api/media/${media.id}`} alt="" />
                ) : media.kind === "video" ? (
                  <video key={media.id} src={`/api/media/${media.id}`} controls />
                ) : media.kind === "audio" ? (
                  <audio key={media.id} src={`/api/media/${media.id}`} controls />
                ) : (
                  <a key={media.id} href={`/api/media/${media.id}`}>
                    {media.nom}
                  </a>
                ),
              )}
              <p className="etoile-signature">
                <span><T>{SIGNATURE}</T></span>
                {chosen.date ? <time dateTime={chosen.date}>{dateFr(chosen.date)}</time> : null}
              </p>
              <FermerBouton onClick={() => setActive(null)} />
            </article>
          ) : null}
        <ul className="ciel-index">
          {etoiles.filter((etoile) => etoile.id !== "endurreisen").map((etoile) => (
            <li key={etoile.id}>
              {etoile.texte ? <blockquote>{etoile.texte}</blockquote> : null}
              {etoile.titre ? <span>{etoile.titre}</span> : null}
              <span><T>{SIGNATURE}</T></span>
              {etoile.date ? <time dateTime={etoile.date}>{dateFr(etoile.date)}</time> : null}
            </li>
          ))}
        </ul>
        {jeton && menu ? (
          <form className="edition-menu" onSubmit={(event) => (event.preventDefault(), tenter(sauver))}>
            <p>Étoiles des projets</p>
            <blockquote className="etoile-texte edition-apercu" data-police={form.police} data-style={form.style}>
              {form.texte || form.titre || "Aperçu"}
            </blockquote>
            <p className="etoile-signature">
              <span><T>Franck J.H. Christen</T></span>
            </p>
            <div className="police-choix" role="group" aria-label="Police">
              {(["fraunces", "outfit", "georgia"] as Police[]).map((police) => (
                <button key={police} type="button" data-police={police} aria-pressed={form.police === police} onClick={() => setForm({ ...form, police })}>
                  {police === "fraunces" ? "Fraunces" : police === "outfit" ? "Outfit" : "Georgia"}
                </button>
              ))}
            </div>
            <label>
              Titre
              <input value={form.titre} onChange={(event) => setForm({ ...form, titre: event.target.value })} />
            </label>
            <label>
              Texte
              <textarea value={form.texte} onChange={(event) => setForm({ ...form, texte: event.target.value })} />
            </label>
            <label>
              Date
              <input value={form.date} placeholder="2026-05-26" onChange={(event) => setForm({ ...form, date: event.target.value })} />
            </label>
            <label>
              Style
              <select value={form.style} onChange={(event) => setForm({ ...form, style: event.target.value as StyleTexte })}>
                <option value="italic">Italique</option>
                <option value="normal">Droit</option>
              </select>
            </label>
            <label>
              Type
              <select value={form.genre} onChange={(event) => setForm({ ...form, genre: event.target.value as GenreEtoile })}>
                <option value="citation">Citation</option>
                <option value="projet">Projet</option>
              </select>
            </label>
            <label className="fichier-bouton">
              Ajouter un fichier
              <input
                type="file"
                accept="image/*,video/*,audio/*,application/pdf"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const data = new FormData();
                  data.set("fichier", file);
                  tenter(async () => {
                    const { media } = await envoyer("/api/edition/fichier", { method: "POST", body: data });
                    if (media) setForm((current) => ({ ...current, medias: [...current.medias, media] }));
                  });
                }}
              />
            </label>
            {mot ? (
              <p role="alert">
                <T>{mot}</T>
              </p>
            ) : null}
            <button type="submit">Enregistrer</button>
            {etoiles.filter((etoile) => etoile.id !== "endurreisen").map((etoile) => (
              <span key={etoile.id} className="edition-ligne">
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      id: etoile.id,
                      titre: etoile.titre,
                      texte: etoile.texte,
                      date: etoile.date,
                      police: etoile.police,
                      style: etoile.style,
                      seuil: etoile.seuil,
                      genre: etoile.genre ?? "projet",
                      medias: etoile.medias,
                    })
                  }
                >
                  {etoile.titre || "Étoile"}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    tenter(async () => {
                      await envoyer("/api/edition/etoiles", {
                        method: "DELETE",
                        headers: { "content-type": "application/json" },
                        body: JSON.stringify({ id: etoile.id }),
                      });
                      setEtoiles((l) => l.filter((x) => x.id !== etoile.id));
                    })
                  }
                >
                  Supprimer
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={() => {
                void fetch("/api/edition/sortie", { method: "POST", headers: { "x-edition-jeton": jeton } }).then(() => {
                  setJeton("");
                  setMenu(false);
                });
              }}
            >
              Fermer la session
            </button>
          </form>
        ) : null}
    </div>
    </CompteEndur>
  );
}
