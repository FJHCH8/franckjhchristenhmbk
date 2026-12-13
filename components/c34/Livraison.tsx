"use client";

/**
 * L'accueil du Pulpys Store, comme une application de commande : on parcourt, on touche, on ajoute, on commande.
 *  - en haut, le logo aux arches (toujours le même) et le suivi de commande ;
 *  - la recherche, qui filtre vraiment les articles (nom et description, dans la langue du visiteur) ;
 *  - quatre rubriques rondes : les toucher fait glisser la page jusqu'à leur section ; quand elles sortent de l'écran,
 *    une barre d'onglets prend le relais en haut et suit la lecture ;
 *  - chaque article : son nom, deux lignes de description, son prix, sa vignette et un « + ». Le « + » ajoute tout de
 *    suite un article simple ; s'il y a un choix à faire (durée, formule), il ouvre la fiche. Une fois dans le panier,
 *    le « + » devient le nombre ;
 *  - les services (avis, suivi, conditions) ;
 *  - en bas, dès qu'il y a quelque chose dans le panier, la barre verte « Voir le panier » monte, avec le total.
 * Rien d'inventé : les vrais articles, les vrais prix ; pas de note, pas de « populaire ».
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useTraduire } from "@/components/Locale";
import type { Article } from "./Boutique";
import { IconeDuo, policeBoutique, Vignette } from "./IconesDuo";
import { LogoArches } from "./Neon";
import "./livraison.css";

type Props = {
  articles: Article[];
  /** combien de lignes du panier pour chaque article */
  quantites: Record<string, number>;
  nb: number;
  /** le total chiffré du panier, et s'il contient aussi des articles sur devis */
  total: string;
  devis: boolean;
  /** Noël : ce qu'il manque pour la remise (déjà formaté), sinon null */
  noel: string | null;
  ouvrir: (id: string) => void;
  ajouter: (id: string) => void;
  voirPanier: () => void;
  voirSuivi: () => void;
  voirAvis: () => void;
  conditions: ReactNode;
  /** une fiche ou un panneau est ouvert par-dessus */
  ouvert: boolean;
};

type Rub = { id: string; nom: string; aide: string; image: string; ids: string[] };
const RUBRIQUES: Rub[] = [
  { id: "perso", nom: "Personnaliser", aide: "Écrit, dit ou filmé pour vous.", image: "lettre", ids: ["lettre", "audio", "video", "autographe"] },
  { id: "echanger", nom: "Échanger", aide: "Parler, apprendre, avancer ensemble.", image: "discussion", ids: ["discussion", "coaching"] },
  { id: "apprendre", nom: "Apprendre", aide: "Des connaissances faites sur mesure.", image: "document", ids: ["document", "conlang"] },
  { id: "creer", nom: "Créer", aide: "Votre site, vos images, votre nom.", image: "site", ids: ["site", "montage", "dlc"] },
];

const calme = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** pour chercher sans se soucier des accents ni des majuscules */
const plat = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/** la barre verte et les onglets sont posés à la racine .c34 : rien ne les déplace pendant les passages entre pages */
const sansAbonnement = () => () => {};
function Racine({ children }: { children: ReactNode }) {
  const ou = useSyncExternalStore(
    sansAbonnement,
    () => document.querySelector(".c34"),
    () => null,
  );
  return ou ? createPortal(children, ou) : null;
}
const haut = () => parseFloat(getComputedStyle(document.querySelector(".c34") ?? document.documentElement).getPropertyValue("--haut")) || 64;

export function Livraison({ articles, quantites, nb, total, devis, noel, ouvrir, ajouter, voirPanier, voirSuivi, voirAvis, conditions, ouvert }: Props) {
  const t = useTraduire();
  const [q, setQ] = useState("");
  const [actif, setActif] = useState(RUBRIQUES[0]!.id);
  const [onglets, setOnglets] = useState(false);
  const [lois, setLois] = useState(false);
  const puces = useRef<HTMLDivElement>(null);
  const bandeau = useRef<HTMLDivElement>(null);

  const parId = useMemo(() => Object.fromEntries(articles.map((a) => [a.id, a])), [articles]);
  const cherche = plat(q.trim());
  const garde = (a: Article) => !cherche || plat(`${t(a.nom)} ${t(a.detail)} ${a.nom}`).includes(cherche);
  const sections = RUBRIQUES.map((r) => ({ ...r, liste: r.ids.map((id) => parId[id]).filter((a): a is Article => !!a && garde(a)) }));
  const rien = sections.every((s) => !s.liste.length);

  // les onglets du haut : ils arrivent quand les rubriques rondes sortent de l'écran
  useEffect(() => {
    const p = puces.current;
    if (!p) return;
    const io = new IntersectionObserver(([e]) => setOnglets(!!e && !e.isIntersecting && e.boundingClientRect.top < 0 + haut()), { rootMargin: `-${Math.round(haut())}px 0px 0px 0px` });
    io.observe(p);
    return () => io.disconnect();
  }, [cherche]);
  // la rubrique en cours de lecture : la dernière dont le titre est passé sous les onglets
  useEffect(() => {
    let raf = 0;
    const lire = () => {
      raf = 0;
      const ligne = haut() + 64;
      let id = RUBRIQUES[0]!.id;
      for (const r of RUBRIQUES) {
        const el = document.getElementById(`ps-${r.id}`);
        if (el && el.getBoundingClientRect().top <= ligne) id = r.id;
      }
      setActif(id);
    };
    const defile = () => {
      if (!raf) raf = requestAnimationFrame(lire);
    };
    window.addEventListener("scroll", defile, { passive: true });
    lire();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", defile);
    };
  }, []);
  // l'onglet actif reste visible dans la barre (elle défile d'elle-même sur un petit écran)
  useEffect(() => {
    const b = bandeau.current;
    const o = b?.querySelector<HTMLElement>(`[data-r="${actif}"]`);
    if (!b || !o) return;
    b.scrollTo({ left: o.offsetLeft - (b.clientWidth - o.offsetWidth) / 2, behavior: calme() ? "auto" : "smooth" });
  }, [actif]);

  const aller = (id: string) => {
    const el = document.getElementById(`ps-${id}`);
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - haut() - 56, behavior: calme() ? "auto" : "smooth" });
  };

  return (
    <div className={`ps ${policeBoutique.variable}${nb ? " ps-avec-barre" : ""}`}>
      <header className="ps-tete">
        <span className="ps-tete-cote" aria-hidden="true" />
        <LogoArches className="ps-logo" />
        <button type="button" className="ps-rond" onClick={voirSuivi} aria-label={t("Suivi de commande")} title={t("Suivi de commande")}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.8 20.5 7.4v9.2L12 21.2 3.5 16.6V7.4z M3.8 7.6 12 12l8.2-4.4 M12 12v9 M7.7 5.1l8.4 4.6" />
          </svg>
        </button>
      </header>

      <label className="ps-cherche">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Rechercher un article…")} aria-label={t("Rechercher un article…")} enterKeyHint="search" />
        {q ? (
          <button type="button" className="ps-efface" onClick={() => setQ("")} aria-label={t("Effacer")}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m7 7 10 10M17 7 7 17" />
            </svg>
          </button>
        ) : null}
      </label>

      {!cherche ? (
        <div ref={puces} className="ps-puces" role="tablist" aria-label={t("Boutique")}>
          {RUBRIQUES.map((r, i) => (
            <button key={r.id} type="button" role="tab" aria-selected={actif === r.id} className={actif === r.id ? "on" : ""} onClick={() => aller(r.id)} style={{ "--i": i } as CSSProperties}>
              <Vignette id={r.image} mode="couleur" className="ps-puce-img" taille={56} />
              <span>{t(r.nom)}</span>
            </button>
          ))}
        </div>
      ) : null}

      <Racine>
        <div ref={bandeau} className={`ps-onglets ${policeBoutique.variable}${onglets && !cherche && !ouvert ? " vu" : ""}`} aria-hidden={!onglets || !!cherche}>
          {RUBRIQUES.map((r) => (
            <button key={r.id} type="button" data-r={r.id} tabIndex={onglets ? 0 : -1} className={actif === r.id ? "on" : ""} onClick={() => aller(r.id)}>
              {t(r.nom)}
            </button>
          ))}
        </div>
      </Racine>

      {rien ? <p className="ps-rien">{t("Aucun article ne correspond.")}</p> : null}

      {sections.map((s) =>
        s.liste.length ? (
          <section key={s.id} id={`ps-${s.id}`} className="ps-section" aria-labelledby={`ps-t-${s.id}`}>
            <div className="ps-section-tete">
              <h2 id={`ps-t-${s.id}`}>{t(s.nom)}</h2>
              <span>{s.liste.length}</span>
            </div>
            <p className="ps-aide">{t(s.aide)}</p>
            <ul className="ps-liste">
              {s.liste.map((a, i) => {
                const n = quantites[a.id] ?? 0;
                const choix = !!(a.duree || a.formules);
                return (
                  <li key={a.id} style={{ "--i": i } as CSSProperties}>
                    <button type="button" className="ps-article" onClick={() => ouvrir(a.id)}>
                      <span className="ps-texte">
                        <strong>{t(a.nom)}</strong>
                        <span className="ps-desc">{t(a.detail)}</span>
                        <span className="ps-prix">{t(a.prix)}</span>
                      </span>
                      <Vignette id={a.id} className="ps-img" />
                    </button>
                    <button
                      type="button"
                      className={`ps-plus${n ? " plein" : ""}`}
                      onClick={() => (choix || n ? ouvrir(a.id) : ajouter(a.id))}
                      aria-label={n ? `${t(a.nom)} : ${n}` : `${t("Ajouter")} : ${t(a.nom)}`}
                    >
                      {n ? (
                        <b key={n}>{n}</b>
                      ) : (
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null,
      )}

      {!cherche ? (
        <section className="ps-section ps-services" aria-labelledby="ps-t-services">
          <div className="ps-section-tete">
            <h2 id="ps-t-services">{t("Services")}</h2>
          </div>
          <p className="ps-aide">{t("Avis, suivi, conditions et panier.")}</p>
          <div className="ps-carte">
            <button type="button" className="ps-ligne" onClick={voirAvis}>
              <i className="ps-pic" style={{ "--c": "#ffd23f" } as CSSProperties}>
                <IconeDuo id="coaching" fond="#2a2410" />
              </i>
              <span>{t("Avis clients")}</span>
              <Chevron />
            </button>
            <button type="button" className="ps-ligne" onClick={voirSuivi}>
              <i className="ps-pic" style={{ "--c": "#9dbcff" } as CSSProperties}>
                <svg viewBox="0 0 24 24" aria-hidden="true" className="ps-trait">
                  <path d="M12 2.8 20.5 7.4v9.2L12 21.2 3.5 16.6V7.4z M3.8 7.6 12 12l8.2-4.4 M12 12v9" />
                </svg>
              </i>
              <span>{t("Suivi de commande")}</span>
              <Chevron />
            </button>
            <button type="button" className={`ps-ligne${lois ? " ouvert" : ""}`} onClick={() => setLois((v) => !v)} aria-expanded={lois}>
              <i className="ps-pic" style={{ "--c": "#f4f5f9" } as CSSProperties}>
                <IconeDuo id="document" fond="#1c1c1c" />
              </i>
              <span>{t("Conditions")}</span>
              <Chevron />
            </button>
            <div className={`ps-lois${lois ? " ouvert" : ""}`}>
              <div>{conditions}</div>
            </div>
          </div>
        </section>
      ) : null}

      <Racine>
        <div className={`ps-barre ${policeBoutique.variable}${nb && !ouvert ? " vu" : ""}`} aria-hidden={!nb}>
          {noel ? (
            <p className="ps-noel">
              {t("Plus que")} {noel} {t("pour −10 % (Noël)")}
            </p>
          ) : null}
          <button type="button" onClick={voirPanier} tabIndex={nb ? 0 : -1}>
            <b key={nb}>{nb}</b>
            <span>{t("Voir le panier")}</span>
            <em>
              {total}
              {devis ? <small> + {t("Devis")}</small> : null}
            </em>
          </button>
        </div>
      </Racine>
    </div>
  );
}

function Chevron() {
  return (
    <svg className="ps-chevron" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m9 6 6 6-6 6" />
    </svg>
  );
}
