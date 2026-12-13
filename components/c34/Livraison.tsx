"use client";

/**
 * L'accueil du Pulpys Store, dans la langue du reste du site (noir, carrés, filets, polices de terminal) :
 *  - en haut, le logo aux arches (toujours le même) et le suivi de commande ; puis l'en-tête « 06 Pulpys Store »
 *    et la ligne d'état du terminal (articles, virement, délai de réponse) ;
 *  - la recherche, une invite « > », qui filtre vraiment les articles (nom et description, dans la langue du visiteur) ;
 *  - quatre rubriques carrées : les toucher fait glisser la page jusqu'à leur section ; quand elles sortent de l'écran,
 *    une barre d'onglets prend le relais en haut et suit la lecture ;
 *  - chaque article : son nom, deux lignes de description, son prix, sa vignette et un « + ». Le « + » ajoute tout de
 *    suite un article simple ; s'il y a un choix à faire (durée, formule), il ouvre la fiche. Une fois dans le panier,
 *    le « + » devient le nombre ;
 *  - les services (avis, suivi, conditions) ;
 *  - en bas, dès qu'il y a quelque chose dans le panier, la barre rouge « Voir le panier » monte, avec le total.
 * Rien d'inventé : les vrais articles, les vrais prix ; pas de note, pas de « populaire ».
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useTraduire } from "@/components/Locale";
import type { Article } from "./Boutique";
import { policeBoutique, Vignette } from "./Vignette";
import { IconeNeon, LogoArches } from "./Neon";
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

/** 1 → « 01 » */
const deux = (n: number) => String(n).padStart(2, "0");
/** le numéro d'un article dans le catalogue (N° 01, 02…, dans l'ordre des rubriques), le même partout */
export const numeroArticle = (id: string) => deux(RUBRIQUES.flatMap((r) => r.ids).indexOf(id) + 1);
const calme = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** pour chercher sans se soucier des accents ni des majuscules */
const plat = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
/** la barre rouge et les onglets sont posés à la racine .c34 : rien ne les déplace pendant les passages entre pages */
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
  const racine = useRef<HTMLDivElement>(null);
  const barre = useRef<HTMLDivElement>(null);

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
  // l'onglet actif : la pastille blanche glisse sous lui, et il reste visible dans la barre (elle défile d'elle-même)
  useEffect(() => {
    const b = bandeau.current;
    const o = b?.querySelector<HTMLElement>(`[data-r="${actif}"]`);
    const ind = b?.querySelector<HTMLElement>(".ps-ind");
    if (!b || !o || !ind) return;
    ind.style.width = `${o.offsetWidth}px`;
    ind.style.transform = `translate3d(${o.offsetLeft}px, 0, 0)`;
    b.scrollTo({ left: o.offsetLeft - (b.clientWidth - o.offsetWidth) / 2, behavior: calme() ? "auto" : "smooth" });
  }, [actif, onglets, t]);
  // les articles et les titres se révèlent quand ils entrent dans l'écran : ils montent un peu en s'allumant,
  // l'un après l'autre ; une fois révélés, ils restent
  useEffect(() => {
    const r = racine.current;
    if (!r) return;
    const tous = r.querySelectorAll<HTMLElement>(".ps-revele:not(.vu)");
    if (calme()) return void tous.forEach((e) => e.classList.add("vu"));
    const io = new IntersectionObserver(
      (es) => {
        let k = 0;
        for (const e of es) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          el.style.setProperty("--d", `${Math.min(k++, 6) * 70}ms`);
          el.classList.add("vu");
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px -4% 0px" },
    );
    tous.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [cherche]);

  /** le « + » d'un article simple : l'icône de l'article s'envole en arc jusqu'au panier, et le panier la reçoit.
   *  (Panier vide : la barre monte pendant le vol, l'icône s'y pose quand elle arrive.) */
  const voler = (de: HTMLElement, id: string) => {
    const bt = barre.current?.querySelector("button");
    const ic = de.closest("li")?.querySelector(".ps-img svg");
    if (calme() || !bt || !ic || !barre.current) return ajouter(id);
    const vide = !nb;
    if (vide) ajouter(id);
    const r0 = de.getBoundingClientRect();
    const rb = bt.getBoundingClientRect();
    const decale = new DOMMatrix(getComputedStyle(barre.current).transform).m42;
    const x0 = r0.left + r0.width / 2,
      y0 = r0.top + r0.height / 2;
    const x1 = rb.left + 12 + 17,
      y1 = rb.top - decale + rb.height / 2;
    const vol = document.createElement("div");
    vol.className = `ps-vol ${policeBoutique.variable}`;
    vol.style.left = `${x0 - 17}px`;
    vol.style.top = `${y0 - 17}px`;
    const objet = document.createElement("i");
    objet.appendChild(ic.cloneNode(true));
    vol.appendChild(objet);
    (document.querySelector(".c34") ?? document.body).appendChild(vol);
    const d = 640;
    // l'horizontale part et arrive en douceur, la verticale tombe en accélérant : le chemin est une courbe
    vol.animate([{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(${x1 - x0}px,0,0)` }], { duration: d, easing: "cubic-bezier(.4, 0, .4, 1)", fill: "forwards" });
    objet.animate([{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(0,${y1 - y0}px,0)` }], { duration: d, easing: "cubic-bezier(.6, -0.02, .9, .55)", fill: "forwards" });
    const fin = objet.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.82 }, { opacity: 0 }], { duration: d, fill: "forwards" });
    fin.onfinish = () => {
      vol.remove();
      if (!vide) ajouter(id);
    };
  };

  const aller = (id: string) => {
    const el = document.getElementById(`ps-${id}`);
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - haut() - 56, behavior: calme() ? "auto" : "smooth" });
  };

  const statut = `${articles.length} ${t("articles")} · ${t("Paiement par virement")} · ${t("Réponse sous 12 h")}`;

  return (
    <div ref={racine} data-sans-lueur="" className={`ps ${policeBoutique.variable}${nb ? " ps-avec-barre" : ""}`}>
      <header className="ps-tete">
        <span className="ps-tete-cote" aria-hidden="true" />
        <LogoArches className="ps-logo" />
        <button type="button" className="ps-carre" onClick={voirSuivi} aria-label={t("Suivi de commande")} title={t("Suivi de commande")}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.8 20.5 7.4v9.2L12 21.2 3.5 16.6V7.4z M3.8 7.6 12 12l8.2-4.4 M12 12v9 M7.7 5.1l8.4 4.6" />
          </svg>
        </button>
      </header>

      {/* l'en-tête de la page, comme sur tout le site : le numéro dans son carré, le nom tapé, le filet */}
      <p className="ps-sur ps-sur-page" style={{ "--n": 12 } as CSSProperties}>
        <b>06</b>
        <span>Pulpys Store</span>
      </p>
      {/* la ligne d'état du terminal : ce qu'il faut savoir avant tout, tapé puis le curseur clignote */}
      <p className="ps-statut" style={{ "--n": [...statut].length } as CSSProperties}>
        <span aria-hidden="true">&gt;</span>
        <span className="ps-statut-txt">{statut}</span>
      </p>

      <label className="ps-cherche">
        <span className="ps-invite" aria-hidden="true">
          &gt;
        </span>
        {!q ? <i className="ps-curseur" aria-hidden="true" /> : null}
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
              <Vignette id={r.image} className="ps-puce-img" />
              <span className="ps-puce-n" aria-hidden="true">
                {deux(i + 1)}
              </span>
              <span className="ps-puce-nom">{t(r.nom)}</span>
            </button>
          ))}
        </div>
      ) : null}

      <Racine>
        <div ref={bandeau} data-sans-lueur="" className={`ps-onglets ${policeBoutique.variable}${onglets && !cherche && !ouvert ? " vu" : ""}`} aria-hidden={!onglets || !!cherche}>
          <span className="ps-ind" aria-hidden="true" />
          {RUBRIQUES.map((r, i) => (
            <button key={r.id} type="button" data-r={r.id} tabIndex={onglets ? 0 : -1} className={actif === r.id ? "on" : ""} onClick={() => aller(r.id)}>
              <b>{deux(i + 1)}</b>
              {t(r.nom)}
            </button>
          ))}
        </div>
      </Racine>

      {rien ? (
        <p className="ps-rien">
          <span aria-hidden="true">&gt; </span>
          {t("Aucun article ne correspond.")}
        </p>
      ) : null}

      {sections.map((s, k) =>
        s.liste.length ? (
          <section key={s.id} id={`ps-${s.id}`} className="ps-section" aria-labelledby={`ps-t-${s.id}`}>
            <h2 id={`ps-t-${s.id}`} className="ps-sur ps-revele" style={{ "--n": [...t(s.nom)].length } as CSSProperties}>
              <b>{deux(RUBRIQUES.findIndex((r) => r.id === s.id) + 1 || k + 1)}</b>
              <span>{t(s.nom)}</span>
              <em>{deux(s.liste.length)}</em>
            </h2>
            <p className="ps-aide ps-revele">{t(s.aide)}</p>
            <ul className="ps-liste">
              {s.liste.map((a, i) => {
                const n = quantites[a.id] ?? 0;
                const choix = !!(a.duree || a.formules);
                return (
                  <li key={a.id} className={`ps-revele${n ? " plein" : ""}`} style={{ "--i": i } as CSSProperties}>
                    <button type="button" className="ps-article" onClick={() => ouvrir(a.id)}>
                      <span className="ps-texte">
                        <small className="ps-ref">N° {numeroArticle(a.id)}</small>
                        <strong>{t(a.nom)}</strong>
                        <span className="ps-desc">{t(a.detail)}</span>
                        <span className="ps-prix">{t(a.prix)}</span>
                      </span>
                      <Vignette id={a.id} className="ps-img" />
                    </button>
                    <button
                      type="button"
                      className={`ps-plus${n ? " plein" : ""}`}
                      onClick={(e) => (choix || n ? ouvrir(a.id) : voler(e.currentTarget, a.id))}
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
          <h2 id="ps-t-services" className="ps-sur ps-revele" style={{ "--n": [...t("Services")].length } as CSSProperties}>
            <b>05</b>
            <span>{t("Services")}</span>
          </h2>
          <p className="ps-aide ps-revele">{t("Avis, suivi, conditions et panier.")}</p>
          <div className="ps-carte ps-revele">
            <button type="button" className="ps-ligne" onClick={voirAvis}>
              <i className="ps-pic">
                <IconeNeon id="coaching" simple />
              </i>
              <span>{t("Avis clients")}</span>
              <Chevron />
            </button>
            <button type="button" className="ps-ligne" onClick={voirSuivi}>
              <i className="ps-pic">
                <svg viewBox="0 0 24 24" aria-hidden="true" className="ps-trait">
                  <path d="M12 2.8 20.5 7.4v9.2L12 21.2 3.5 16.6V7.4z M3.8 7.6 12 12l8.2-4.4 M12 12v9" />
                </svg>
              </i>
              <span>{t("Suivi de commande")}</span>
              <Chevron />
            </button>
            <button type="button" className={`ps-ligne${lois ? " ouvert" : ""}`} onClick={() => setLois((v) => !v)} aria-expanded={lois}>
              <i className="ps-pic">
                <IconeNeon id="document" simple />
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
        <div ref={barre} data-sans-lueur="" className={`ps-barre ${policeBoutique.variable}${nb && !ouvert ? " vu" : ""}`} aria-hidden={!nb}>
          {noel ? (
            <p className="ps-noel">
              {t("Plus que")} {noel} {t("pour −10 % (Noël)")}
            </p>
          ) : null}
          <button type="button" onClick={voirPanier} tabIndex={nb ? 0 : -1}>
            {/* à chaque arrivée dans le panier, un reflet traverse la barre */}
            <i className="ps-reflet" key={`r${nb}`} aria-hidden="true" />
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
