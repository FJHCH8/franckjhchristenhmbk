"use client";

/**
 * L'accueil du Pulpys Store, dans la langue du reste du site (noir, carrés, filets, polices de terminal) :
 *  - en haut, le logo aux arches, seul au milieu (toujours le même), et le suivi de commande ; quand on descend, le
 *    logo rapetisse en suivant la page et va se poser dans la marge noire du haut, à gauche des onglets des rubriques
 *    (le toucher fait remonter tout en haut, et il reprend sa place en grandissant) ; puis l'en-tête
 *    « 06 Pulpys Store » et la ligne d'état du terminal (articles, virement, délai de réponse) ;
 *  - la recherche, une invite « > », qui filtre vraiment les articles (nom et description, dans la langue du visiteur) ;
 *  - la marge du haut : noire jusqu'à la barre du site, ses onglets suivent la lecture ; sous elle, le flou ;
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
import { Pixel, policeBoutique, Vignette } from "./Vignette";
import { LogoArches } from "./Neon";
import { Compteur } from "./Compteur";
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
export const ORDRE_ARTICLES = RUBRIQUES.flatMap((r) => r.ids);
export const numeroArticle = (id: string) => deux(ORDRE_ARTICLES.indexOf(id) + 1);
const calme = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// Les pictogrammes gardent la géométrie des arches Pulpys.
const SIGNES = [
  "M4 20l5-1 12-12-4-4L5 15z M14 6l4 4 M4 8V2 M1 5h6",
  "M3 4h15v11H9l-5 4v-4H3z M8 8h6 M8 11h3 M21 9v11h-7",
  "M12 6Q8 3 2 4v14q6-1 10 2 4-3 10-2V4q-6-1-10 2v14",
  "M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z M19 2v5 M16.5 4.5h5",
];
/** pour chercher sans se soucier des accents ni des majuscules */
const plat = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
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
/** la marge noire du haut : sa bande (sous la barre du site) et la taille du logo qui s'y pose */
const MARGE = 48;
const LOGO_PETIT = 30;

export function Livraison({ articles, quantites, nb, total, devis, noel, ouvrir, ajouter, voirPanier, voirSuivi, voirAvis, conditions, ouvert }: Props) {
  const t = useTraduire();
  const [q, setQ] = useState("");
  const [actif, setActif] = useState(RUBRIQUES[0]!.id);
  const [onglets, setOnglets] = useState(false);
  const [lois, setLois] = useState(false);
  const colle = useRef<HTMLDivElement>(null);
  const bandeau = useRef<HTMLDivElement>(null);
  const racine = useRef<HTMLDivElement>(null);
  const recherche = useRef<HTMLInputElement>(null);
  const barre = useRef<HTMLDivElement>(null);

  const parId = useMemo(() => Object.fromEntries(articles.map((a) => [a.id, a])), [articles]);
  const cherche = plat(q.trim());
  const mots = cherche.split(" ");
  const sections = RUBRIQUES.map((r) => ({
    ...r,
    liste: r.ids.map((id) => parId[id]).filter((a): a is Article => {
      if (!a || !cherche) return !!a;
      const texte = plat([t(r.nom), r.nom, t(a.nom), a.nom, t(a.detail), t(a.prix), ...(a.formules ?? []).map(f => t(f.nom))].join(" "));
      return mots.every(mot => texte.includes(mot));
    }),
  }));
  const nombre = sections.reduce((n, s) => n + s.liste.length, 0);
  const effacer = () => {
    setQ("");
    recherche.current?.focus({ preventScroll: true });
  };

  // Le logo qui se range. Il est collé en haut de la page par le navigateur lui-même (position: sticky : il ne
  // tremble jamais, même quand le doigt lance la page) ; en descendant, la page le pousse par en dessous : il
  // rapetisse d'autant (son pied suit le texte qui monte, rien ne le chevauche) et glisse vers la gauche. À la taille
  // de la marge, il s'y pose, et la marge noire apparaît autour de lui, avec ses onglets. Ici, on ne fait que
  // mesurer le trajet et poser, à chaque image, la réduction et la glissade.
  useEffect(() => {
    const el = colle.current;
    const ps = racine.current;
    if (!el || !ps) return;
    const x = el.firstElementChild as HTMLElement | null;
    const logo = x?.firstElementChild as HTMLElement | null;
    const suivi = ps.querySelector<HTMLElement>(".ps-tete > .ps-carre");
    if (!x || !logo) return;
    let D = 1, dx = 0, s = 1, raf = 0, avant = -1;
    const doux = (p: number) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
    const pose = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY) / D);
      if (p === avant) return;
      avant = p;
      setOnglets(p >= 1);
      x.style.transform = `translate3d(${(dx * doux(p)).toFixed(2)}px, 0, 0)`;
      logo.style.transform = `scale(${(1 + (s - 1) * p).toFixed(4)})`;
      el.style.setProperty("--p", p.toFixed(3));
      if (suivi) suivi.style.opacity = String(Math.max(0, 1 - p * 1.6));
    };
    const mesure = () => {
      // tout se mesure sans les transformations en cours : la taille et la place au repos
      const r = ps.getBoundingClientRect();
      const w0 = logo.offsetWidth;
      if (!w0) return;
      const h0 = (w0 * 124) / 140; // les arches (viewBox 140 × 124) ; le mot « pulpys » pend dessous
      const y0 = r.top + window.scrollY;
      const colleA = haut() + (MARGE - LOGO_PETIT) / 2;
      D = Math.max(1, y0 - colleA + h0 - LOGO_PETIT);
      s = LOGO_PETIT / h0;
      dx = -(r.width - w0) / 2;
      avant = -1;
      pose();
    };
    const defile = () => {
      if (!raf) raf = requestAnimationFrame(pose);
    };
    mesure();
    const ro = new ResizeObserver(mesure);
    ro.observe(ps);
    window.addEventListener("scroll", defile, { passive: true });
    void document.fonts?.ready.then(mesure);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", defile);
    };
  }, []);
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
          const d = cherche ? 0 : Math.min(k++, 4) * 38;
          el.style.setProperty("--d", `${d}ms`);
          el.classList.add("vu");
          io.unobserve(el);
        }
      },
      { rootMargin: "0px 0px 80px 0px" },
    );
    tous.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [cherche]);

  /** le « + » d'un article simple : une copie de son icône s'envole en arc jusqu'au panier, qui la reçoit.
   *  (Panier vide : la barre monte pendant le vol, l'icône s'y pose quand elle arrive.) */
  const voler = (de: HTMLElement, id: string) => {
    const bt = barre.current?.querySelector("button");
    const ic = de.closest("li")?.querySelector(".ps-img .px");
    ajouter(id);
    if (calme() || !bt || !ic || !barre.current) return;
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
    const d = 460;
    // l'horizontale part et arrive en douceur, la verticale tombe en accélérant : le chemin est une courbe
    vol.animate([{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(${x1 - x0}px,0,0)` }], { duration: d, easing: "cubic-bezier(.4, 0, .4, 1)", fill: "forwards" });
    objet.animate([{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(0,${y1 - y0}px,0)` }], { duration: d, easing: "cubic-bezier(.6, -0.02, .9, .55)", fill: "forwards" });
    const fin = objet.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.82 }, { opacity: 0 }], { duration: d, fill: "forwards" });
    fin.onfinish = fin.oncancel = () => vol.remove();
  };

  const aller = (id: string) => {
    const el = document.getElementById(`ps-${id}`);
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - haut() - 56, behavior: calme() ? "auto" : "smooth" });
  };

  const statut = `${articles.length} ${t("articles")} · ${t("Paiement par virement")} · ${t("Réponse sous 12 h")}`;

  return (
    <div ref={racine} data-sans-lueur="" className={`ps ${policeBoutique.variable}${nb ? " ps-avec-barre" : ""}`}>
      {/* la marge : noire depuis le haut de l'écran (la barre du site passe devant), les onglets à droite du logo */}
      <div data-sans-lueur="" className={`ps-marge${onglets ? " vu" : ""}`} aria-hidden={!onglets}>
        <div className="ps-marge-in">
          <div ref={bandeau} className={`ps-onglets${cherche ? " cache" : ""}`}>
            <span className="ps-ind" aria-hidden="true" />
            {RUBRIQUES.map((r, i) => (
              <button key={r.id} type="button" data-r={r.id} aria-current={actif === r.id ? "location" : undefined} tabIndex={onglets && !cherche ? 0 : -1} className={`ps-verre${actif === r.id ? " on" : ""}`} onClick={() => aller(r.id)} style={{ "--i": i } as CSSProperties}>
                <b>{deux(i + 1)}</b>
                {t(r.nom)}
              </button>
            ))}
          </div>
        </div>
      </div>
      {/* le logo, seul au milieu ; collé en haut, il rapetisse et va se poser dans la marge */}
      <div ref={colle} className="ps-colle">
        <div className="ps-colle-x">
          <button type="button" className="ps-colle-bt" onClick={() => window.scrollTo({ top: 0, behavior: calme() ? "auto" : "smooth" })} aria-label="Pulpys">
            <LogoArches className="ps-logo" />
          </button>
        </div>
      </div>
      <header className="ps-tete">
        <button type="button" className="ps-carre ps-verre" onClick={voirSuivi} aria-label={t("Suivi de commande")} title={t("Suivi de commande")}>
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
      {/* Les conditions restent visibles dès l’ouverture. */}
      <p className="ps-statut" style={{ "--n": [...statut].length } as CSSProperties}>
        <span aria-hidden="true">&gt;</span>
        <span className="ps-statut-txt">{statut}</span>
      </p>

      <div className="ps-cherche" role="search">
        <span className="ps-invite" aria-hidden="true">
          &gt;
        </span>
        {!q ? <i className="ps-curseur" aria-hidden="true" /> : null}
        <input ref={recherche} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Rechercher un article…")} aria-label={t("Rechercher un article…")} enterKeyHint="search" />
        {q ? (
          <button type="button" className="ps-efface" onClick={effacer} aria-label={t("Effacer")}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m7 7 10 10M17 7 7 17" />
            </svg>
          </button>
        ) : null}
      </div>
      {!cherche && (
        <nav className="ps-acces" aria-label="Pulpys Store">
          {RUBRIQUES.map((r, i) => (
            <button type="button" key={r.id} onClick={() => aller(r.id)} style={{ "--i": i, "--encre": parId[r.image]?.c } as CSSProperties}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={SIGNES[i]} /></svg>
              <span>{t(r.nom)}</span>
            </button>
          ))}
        </nav>
      )}
      <div role="status" aria-atomic="true" className="ps-resultat">
        {cherche && (nombre ? <span>{nombre} / {articles.length} · {t("articles")}</span> : (
          <><span>{t("Aucun article ne correspond.")}</span><button type="button" onClick={effacer}>{t("Effacer")}</button></>
        ))}
      </div>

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
                  // « plein » passe par un attribut : si React réécrivait la classe, il effacerait le « vu » posé par
                  // la révélation, et l'article ajouté au panier se replierait (il disparaissait de la liste)
                  <li key={a.id} className="ps-revele" data-plein={n ? "" : undefined} style={{ "--i": i, "--encre": a.c } as CSSProperties}>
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
                      className={`ps-plus ps-verre${n ? " plein" : ""}`}
                      onClick={(e) => (choix || n ? ouvrir(a.id) : voler(e.currentTarget, a.id))}
                      aria-label={n ? `${t(a.nom)} : ${n}` : choix ? t(a.nom) : `${t("Ajouter")} : ${t(a.nom)}`}
                    >
                      {n ? (
                        <Compteur v={n} entree />
                      ) : choix ? (
                        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h3m5 0h6M5 16h6m5 0h3"/><circle cx="10.5" cy="8" r="2.5"/><circle cx="13.5" cy="16" r="2.5"/></svg>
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
                <Pixel nom="avis" />
              </i>
              <span>{t("Avis clients")}</span>
              <Chevron />
            </button>
            <button type="button" className="ps-ligne" onClick={voirSuivi}>
              <i className="ps-pic">
                <Pixel nom="suivi" />
              </i>
              <span>{t("Suivi de commande")}</span>
              <Chevron />
            </button>
            <button type="button" className={`ps-ligne${lois ? " ouvert" : ""}`} onClick={() => setLois((v) => !v)} aria-expanded={lois}>
              <i className="ps-pic">
                <Pixel nom="conditions" />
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
        <div ref={barre} data-sans-lueur="" className={`ps-barre ${policeBoutique.variable}${nb && !ouvert ? " vu" : ""}`} aria-hidden={!nb || ouvert}>
          {noel ? (
            <p className="ps-noel">
              {t("Plus que")} {noel} {t("pour −10 % (Noël)")}
            </p>
          ) : null}
          <button type="button" onClick={voirPanier} tabIndex={nb && !ouvert ? 0 : -1}>
            {/* à chaque arrivée dans le panier, un reflet traverse la barre */}
            <i className="ps-reflet" key={`r${nb}`} aria-hidden="true" />
            <Compteur v={nb} />
            <span>{t("Voir le panier")}</span>
            <em key={total}>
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
