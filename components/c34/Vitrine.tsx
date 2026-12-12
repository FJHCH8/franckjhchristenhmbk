"use client";

/**
 * La vitrine du Pulpys Store, en deux temps :
 *  1. l'accueil : le logo aux 8 arches qui se trace au néon, une phrase et « Découvrir » ;
 *  2. au clic sur « Découvrir », le logo s'efface (les arches se dé-tracent, du cœur vers l'extérieur) et le terminal
 *     s'allume : PULPYS-OS démarre et affiche tout, en arbre : rubriques, articles, services. Rien à taper, on touche.
 *     En bas, les touches F1 Avis, F2 Suivi, F3 Conditions, F4 Panier.
 * Aucun avis, compteur ou offre inventés : seulement les vrais articles et leurs vrais prix.
 * Pas de rebond ni de grossissement : des tracés, des lignes qui s'affichent une à une, comme sur un vieil écran.
 */
import { Fragment, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { useTraduire } from "@/components/Locale";
import type { Article } from "./Boutique";
import { LogoArches, police80 } from "./Neon";
import "./vitrine.css";

type Props = {
  articles: Article[];
  conditions: ReactNode;
  ouvrir: (id: string) => void;
  voirSuivi: () => void;
  voirAvis: () => void;
  voirPanier: () => void;
  /** le nombre d'articles dans le panier */
  nb: number;
  /** le dernier article ouvert (marqué dans l'arbre) */
  vu: string | null;
  /** une fiche ou un panneau est ouvert par-dessus */
  ouvert: boolean;
};

const calme = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** les rubriques de la boutique : chaque article est dans une seule */
type Rub = { id: string; nom: string; aide: string; ids: string[] };
const RUBRIQUES: Rub[] = [
  { id: "perso", nom: "Personnalisé", aide: "Écrit, dit ou filmé pour vous.", ids: ["lettre", "audio", "video", "autographe"] },
  { id: "echanger", nom: "Échanger", aide: "Parler, apprendre, avancer ensemble.", ids: ["discussion", "coaching"] },
  { id: "savoirs", nom: "Savoirs", aide: "Des connaissances faites sur mesure.", ids: ["document", "conlang"] },
  { id: "creer", nom: "Créations", aide: "Votre site, vos images, votre nom.", ids: ["site", "montage", "dlc"] },
];

/** un texte qui monte mot à mot, chaque mot sorti de son masque */
function Mots({ texte, debut = 0, pas = 38 }: { texte: string; debut?: number; pas?: number }) {
  return (
    <>
      {texte.split(/\s+/).filter(Boolean).map((m, i) => (
        <Fragment key={i}>
          <span className="vt-m">
            <span style={{ "--d": `${debut + i * pas}ms` } as CSSProperties}>{m}</span>
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}

/* ---------------- 1. l'accueil : le logo au néon ---------------- */

function Heros({ part, decouvrir }: { part: boolean; decouvrir: () => void }) {
  const t = useTraduire();
  return (
    <section className={`vt-heros${part ? " part" : ""}`}>
      <h1 className="vt-heros-logo">
        <LogoArches />
      </h1>
      <div className="vt-heros-txt on">
        <p className="vt-titre">
          <Mots texte={t("Des cadeaux qu’on ne trouve nulle part ailleurs.")} debut={1500} />
        </p>
        <p className="vt-sous">
          <Mots texte={t("Faits pour vous, un par un.")} debut={1850} pas={24} />
        </p>
        <div className="vt-actions">
          <button type="button" className="vt-bt" onClick={decouvrir} disabled={part}>
            {t("Découvrir")}
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------------- 2. le terminal ---------------- */

/**
 * Le terminal ne se tape pas : tout est affiché, en arbre. Les rubriques, sous chacune ses articles reliés par des branches,
 * puis les services. Chaque trait (branches, points de conduite, filets, cadres) se dessine à chaque affichage :
 * à l'ouverture, et de nouveau au retour d'une fiche ou d'un panneau.
 */
function Terminal({ articles, conditions, ouvrir, voirAvis, voirSuivi, voirPanier, nb, vu, ouvert, quitter }: Props & { quitter: () => void }) {
  const t = useTraduire();
  const parId = useMemo(() => new Map(articles.map((a) => [a.id, a])), [articles]);
  const [lois, setLois] = useState(false);
  // chaque retour d'une fiche ou d'un panneau redessine l'arbre (la clé change : les traits repartent de zéro)
  const [tour, setTour] = useState(0);
  const [avant, setAvant] = useState(ouvert);
  if (avant !== ouvert) {
    setAvant(ouvert);
    if (!ouvert) setTour((k) => k + 1);
  }
  // les conditions s'impriment sous l'arbre, et l'écran descend jusqu'à elles
  const [allerLois, setAllerLois] = useState(0);
  const voirLois = () => (setLois(true), setAllerLois((k) => k + 1));
  useEffect(() => {
    if (allerLois) document.getElementById("tm-lois")?.scrollIntoView({ block: "start", behavior: calme() ? "auto" : "smooth" });
  }, [allerLois]);

  // F1 à F4 au clavier
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || !/^F[1-4]$/.test(e.key)) return;
      e.preventDefault();
      [voirAvis, voirSuivi, () => (setLois(true), setAllerLois((k) => k + 1)), voirPanier][Number(e.key[1]) - 1]!();
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [voirAvis, voirSuivi, voirPanier]);

  // l'ordre d'apparition : rubriques et lignes s'affichent l'une après l'autre
  let rang = 0;
  let num = 0;
  const ligne = (cle: string, nom: ReactNode, droite: ReactNode, faire: () => void, plus = "") => {
    rang++;
    return (
      <li key={cle} style={{ "--i": rang } as CSSProperties}>
        <button type="button" className={`tm-art${plus}`} onClick={faire}>
          <span className="tm-nom">{nom}</span>
          <i aria-hidden="true" />
          <b>{droite}</b>
        </button>
      </li>
    );
  };

  const services: [string, string, string, () => void][] = [
    ["avis", t("Avis"), "F1", voirAvis],
    ["suivi", t("Suivi de commande"), "F2", voirSuivi],
    ["lois", t("Conditions"), "F3", () => (lois ? setLois(false) : voirLois())],
    ["panier", t("Panier"), nb ? `F4 · ${nb}` : "F4", voirPanier],
  ];
  const touches: [string, string, () => void][] = [
    ["F1", t("Avis"), voirAvis],
    ["F2", t("Suivi"), voirSuivi],
    ["F3", t("Conditions"), voirLois],
    ["F4", nb ? `${t("Panier")} ${nb}` : t("Panier"), voirPanier],
  ];

  const rubriques = RUBRIQUES.map((r, ri) => {
    const tete = ++rang;
    const lignes = r.ids.map((id) => {
      const a = parId.get(id);
      if (!a) return null;
      const n = String(++num).padStart(2, "0");
      return ligne(
        id,
        <>
          <span className="tm-n">{n}</span> {t(a.nom)}
          {id === vu ? <em className="tm-cache">{` « ${t("vu")} »`}</em> : null}
        </>,
        t(a.prix),
        () => ouvrir(id),
        id === vu ? " vu" : "",
      );
    });
    return (
      <section key={r.id} className="tm-rub" style={{ "--i": tete } as CSSProperties} aria-label={t(r.nom)}>
        <h2 className="tm-rub-tete">
          <span className="tm-c">[{ri + 1}]</span> {t(r.nom).toUpperCase()}
          <small>{t(r.aide)}</small>
        </h2>
        <ul>{lignes}</ul>
      </section>
    );
  });
  const teteServices = ++rang;
  const lignesServices = services.map(([cle, nom, f, faire]) => ligne(cle, nom, f, faire, cle === "lois" && lois ? " on" : ""));

  return (
    <section className="tm" id="vt-boutique" aria-label={t("La boutique")}>
      <div className="tm-ecran">
        <header className="tm-tete">
          <LogoArches className="tm-logo" mot={false} />
          <p>
            <span className="tm-c">PULPYS-OS 1.0</span>
            <br />
            <span className="tm-d">(c) Franck J.-H. Christen</span>
          </p>
          <button type="button" className="tm-sortie" onClick={quitter}>
            {t("accueil")}
          </button>
        </header>
        <div className="tm-boot" aria-hidden="true">
          <p className="tm-l">
            <span className="tm-d">&gt;</span> {t("ouvrir boutique")}
          </p>
          <p className="tm-l tm-d tm-charge">
            {t("chargement des rubriques")} <i /> OK
          </p>
        </div>
        <div key={tour} className={`tm-arbre${tour ? " encore" : ""}`}>
          {rubriques}
          <section className="tm-rub tm-services" style={{ "--i": teteServices } as CSSProperties} aria-label={t("Services")}>
            <h2 className="tm-rub-tete">
              <span className="tm-c">[{RUBRIQUES.length + 1}]</span> {t("Services").toUpperCase()}
            </h2>
            <ul>{lignesServices}</ul>
          </section>
          {lois ? (
            <div id="tm-lois" className="tm-lois">
              <p className="tm-titre">&gt; {t("Conditions").toUpperCase()}</p>
              {conditions}
            </div>
          ) : null}
          <p className="tm-fin" style={{ "--i": rang + 1 } as CSSProperties} aria-hidden="true">
            <span className="tm-d">&gt;</span> <span className="tm-curseur" />
          </p>
        </div>
      </div>
      <nav className="tm-touches" aria-label={t("Services")}>
        {touches.map(([f, nom, faire]) => (
          <button key={f} type="button" onClick={faire}>
            <b>{f}</b>
            <span>{nom}</span>
          </button>
        ))}
      </nav>
    </section>
  );
}

/* ---------------- la vitrine ---------------- */

export function Vitrine(props: Props) {
  // accueil → (le logo s'efface) → terminal
  const [vue, setVue] = useState<"accueil" | "part" | "terminal">("accueil");
  const decouvrir = () => {
    if (calme()) return setVue("terminal");
    setVue("part");
    window.setTimeout(() => setVue("terminal"), 900);
  };
  useEffect(() => {
    if (vue === "terminal") window.scrollTo({ top: 0, behavior: "auto" });
  }, [vue]);
  return (
    <div className={`vt vt-${vue} ${police80.variable}`} data-sans-lueur="">
      {vue === "terminal" ? <Terminal {...props} quitter={() => setVue("accueil")} /> : <Heros part={vue === "part"} decouvrir={decouvrir} />}
    </div>
  );
}
