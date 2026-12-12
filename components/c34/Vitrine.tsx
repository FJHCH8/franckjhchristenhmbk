"use client";

/**
 * La vitrine du Pulpys Store, en deux temps :
 *  1. l'accueil : le logo aux 8 arches qui se trace au néon, une phrase et « Découvrir » ;
 *  2. au clic sur « Découvrir », le logo s'efface (les arches se dé-tracent, du cœur vers l'extérieur) et le terminal
 *     s'allume : PULPYS-OS démarre, liste les rubriques, et attend une commande. On clique sur les lignes, ou on tape :
 *     un numéro de rubrique (1 à 4), le numéro d'un article (01, 02…), un mot à chercher, « tout », « aide »…
 *     En bas, les touches F1 Avis, F2 Suivi, F3 Conditions, F4 Panier.
 * Aucun avis, compteur ou offre inventés : seulement les vrais articles et leurs vrais prix.
 * Pas de rebond ni de grossissement : des tracés, des lignes qui s'affichent une à une, comme sur un vieil écran.
 */
import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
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
  /** le dernier article ouvert (marqué « vu » dans les listes) */
  vu: string | null;
};

const calme = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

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

/** ce que le terminal a affiché : une commande tapée, ou une réponse */
type Bloc =
  | { k: "cmd"; t: string }
  | { k: "rubs" }
  | { k: "liste"; titre: string; ids: string[]; mots?: string[] }
  | { k: "txt"; t: string }
  | { k: "aide" }
  | { k: "lois" };

/** le nom, avec les mots cherchés en vidéo inverse */
function Souligne({ texte, mots }: { texte: string; mots: string[] }) {
  if (!mots.length) return <>{texte}</>;
  const plat = sansAccent(texte);
  const marques = new Array<boolean>(texte.length).fill(false);
  for (const m of mots) {
    let i = plat.indexOf(m);
    while (m && i >= 0) {
      for (let k = i; k < i + m.length; k++) marques[k] = true;
      i = plat.indexOf(m, i + m.length);
    }
  }
  const morceaux: ReactNode[] = [];
  let debut = 0;
  for (let i = 1; i <= texte.length; i++) {
    if (i === texte.length || marques[i] !== marques[debut]) {
      const bout = texte.slice(debut, i);
      morceaux.push(marques[debut] ? <mark key={debut}>{bout}</mark> : bout);
      debut = i;
    }
  }
  return <>{morceaux}</>;
}

/** les guillemets ne restent jamais seuls en bout de ligne : espaces insécables à l’intérieur */
const insec = (s: string) => s.replace(/« /g, "«\u00a0").replace(/ »/g, "\u00a0»");

const AIDE: [string, string][] = [
  ["1 … 4", "ouvrir une rubrique"],
  ["01, 02 …", "ouvrir un article"],
  ["mot", "chercher un article"],
  ["tout", "tous les articles"],
  ["avis · suivi · lois", "les services"],
  ["effacer", "vider l’écran"],
  ["accueil", "revenir au logo"],
];

function Terminal({ articles, conditions, ouvrir, voirAvis, voirSuivi, voirPanier, nb, vu, quitter }: Props & { quitter: () => void }) {
  const t = useTraduire();
  const [blocs, setBlocs] = useState<Bloc[]>([{ k: "rubs" }]);
  // la dernière liste affichée : « 01 », « 02 »… y ouvrent un article
  const [ctx, setCtx] = useState<string[]>([]);
  const [cmd, setCmd] = useState("");
  const [n, setN] = useState(0);
  const champ = useRef<HTMLInputElement>(null);
  const bas = useRef<HTMLFormElement>(null);
  const parId = useMemo(() => new Map(articles.map((a) => [a.id, a])), [articles]);
  const rubDe = useMemo(() => new Map(RUBRIQUES.flatMap((r) => r.ids.map((id) => [id, r] as const))), []);
  // ce qu'on cherche dans un article : son nom, son prix, sa description et sa rubrique (traduits et en français)
  const fouille = useMemo(
    () => new Map(articles.map((a) => { const r = rubDe.get(a.id); return [a.id, sansAccent([t(a.nom), a.nom, t(a.prix), t(a.detail), r ? `${t(r.nom)} ${r.nom}` : ""].join(" "))]; })),
    [articles, rubDe, t],
  );

  const lancer = (brut: string) => {
    const c = brut.trim();
    if (!c) return;
    const m = sansAccent(c);
    const ajoute = (...b: Bloc[]) => (setBlocs((x) => [...x, { k: "cmd", t: c } as Bloc, ...b].slice(-40)), setN((k) => k + 1));
    const ouverture = (nom: string) => ajoute({ k: "txt", t: `${t("ouverture")} : ${nom} …` });
    // 1 à 4 : une rubrique
    if (/^[1-9]$/.test(m)) {
      const r = RUBRIQUES[Number(m) - 1];
      if (r) {
        const ids = vu && r.ids.includes(vu) ? [vu, ...r.ids.filter((x) => x !== vu)] : r.ids;
        setCtx(ids);
        return ajoute({ k: "liste", titre: `${t(r.nom).toUpperCase()} — ${t(r.aide)}`, ids });
      }
    }
    // 01, 02… : un article de la dernière liste
    if (/^0\d{1,2}$/.test(m)) {
      const id = ctx[Number(m) - 1];
      if (id) {
        ouverture(t(parId.get(id)!.nom));
        window.setTimeout(() => ouvrir(id), calme() ? 0 : 280);
        return;
      }
    }
    if (["tout", "tous", "all", "ls", "*"].includes(m)) {
      const ids = RUBRIQUES.flatMap((r) => r.ids);
      setCtx(ids);
      return ajoute({ k: "liste", titre: t("Tout").toUpperCase(), ids });
    }
    if (["aide", "help", "?", "h"].includes(m)) return ajoute({ k: "aide" });
    if (["menu", "rubriques", "sommaire"].includes(m)) return ajoute({ k: "rubs" });
    if (["lois", "conditions", "cgv"].includes(m)) return ajoute({ k: "lois" });
    if (m === "avis") return (ouverture(t("Avis")), voirAvis());
    if (["suivi", "commande", "commandes"].includes(m)) return (ouverture(t("Suivi de commande")), voirSuivi());
    if (["panier", "caddie"].includes(m)) return (ouverture(t("Panier")), voirPanier());
    if (["effacer", "clear", "cls"].includes(m)) {
      setCtx([]);
      setBlocs([{ k: "rubs" }]);
      return setN((k) => k + 1);
    }
    if (["accueil", "exit", "quitter", "logo"].includes(m)) return quitter();
    // sinon : une recherche (d'abord les articles dont le nom contient tout ce qu'on cherche)
    const mots = m.split(/\s+/).filter(Boolean);
    const dansNom = (a: Article) => mots.every((x) => sansAccent(`${t(a.nom)} ${a.nom}`).includes(x));
    const ids = articles.filter((a) => mots.every((x) => fouille.get(a.id)!.includes(x))).sort((x, y) => Number(dansNom(y)) - Number(dansNom(x))).map((a) => a.id);
    if (!ids.length) return ajoute({ k: "txt", t: insec(`${t("Aucun article ne correspond.")} ${t("Tapez « aide ».")}`) });
    setCtx(ids);
    ajoute({ k: "liste", titre: `${t("Résultats")} « ${c} » : ${String(ids.length).padStart(2, "0")}`, ids, mots });
  };
  const lancerRef = useRef(lancer);
  useEffect(() => {
    lancerRef.current = lancer;
  });

  // au clavier (écran avec souris) : le curseur attend dans la ligne de commande ; « / » y revient, F1 à F4 marchent
  useEffect(() => {
    if (window.matchMedia("(hover: hover)").matches) champ.current?.focus({ preventScroll: true });
    const touche = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^F[1-4]$/.test(e.key)) {
        e.preventDefault();
        [voirAvis, voirSuivi, () => lancerRef.current("lois"), voirPanier][Number(e.key[1]) - 1]!();
        return;
      }
      if (e.key !== "/" || (e.target as Element | null)?.closest?.("input, textarea, select, [contenteditable]")) return;
      e.preventDefault();
      champ.current?.focus();
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [voirAvis, voirSuivi, voirPanier]);

  // chaque réponse : on descend jusqu'à la ligne de commande
  useEffect(() => {
    if (n) bas.current?.scrollIntoView({ block: "end", behavior: calme() ? "auto" : "smooth" });
  }, [n]);

  const ligneArticle = (id: string, i: number, mots: string[] = []) => {
    const a = parId.get(id);
    if (!a) return null;
    return (
      <button key={id} type="button" className={id === vu ? "tm-art vu" : "tm-art"} title={id === vu ? t("vu") : undefined} style={{ "--i": i + 1 } as CSSProperties} onClick={() => lancer(String(i + 1).padStart(2, "0"))}>
        <span className="tm-n">{String(i + 1).padStart(2, "0")}</span>
        <span className="tm-nom">
          <Souligne texte={t(a.nom)} mots={mots} />
          {id === vu ? <em className="tm-cache">{` «\u00a0${t("vu")}\u00a0»`}</em> : null}
        </span>
        <i aria-hidden="true" />
        <b>{t(a.prix)}</b>
      </button>
    );
  };

  const rendre = (b: Bloc, k: number) => {
    switch (b.k) {
      case "cmd":
        return (
          <p key={k} className="tm-l">
            <span className="tm-d">&gt;</span> {b.t}
          </p>
        );
      case "rubs":
        return (
          <div key={k} className="tm-bloc">
            {RUBRIQUES.map((r, i) => (
              <button key={r.id} type="button" className="tm-rub" style={{ "--i": i } as CSSProperties} onClick={() => lancer(String(i + 1))}>
                <span className="tm-n">[{i + 1}]</span>
                <span className="tm-nom">{t(r.nom).toUpperCase()}</span>
                <i aria-hidden="true" />
                <b>{String(r.ids.length).padStart(2, "0")}</b>
              </button>
            ))}
          </div>
        );
      case "liste":
        return (
          <div key={k} className="tm-bloc">
            <p className="tm-titre">{b.titre}</p>
            {b.ids.map((id, i) => ligneArticle(id, i, b.mots))}
          </div>
        );
      case "txt":
        return (
          <p key={k} className="tm-l tm-d">
            {b.t}
          </p>
        );
      case "aide":
        return (
          <div key={k} className="tm-bloc tm-aide">
            {AIDE.map(([c, d], i) => (
              <p key={c} style={{ "--i": i } as CSSProperties}>
                <span className="tm-c">{c}</span>
                <span className="tm-d">{t(d)}</span>
              </p>
            ))}
          </div>
        );
      case "lois":
        return (
          <div key={k} className="tm-bloc tm-lois">
            {conditions}
          </div>
        );
    }
  };

  const touches: [string, string, () => void][] = [
    ["F1", t("Avis"), voirAvis],
    ["F2", t("Suivi"), voirSuivi],
    ["F3", t("Conditions"), () => lancer("lois")],
    ["F4", nb ? `${t("Panier")} ${nb}` : t("Panier"), voirPanier],
  ];

  return (
    <section className="tm" id="vt-boutique" aria-label={t("La boutique")}>
      <div className="tm-ecran">
        <header className="tm-tete">
          <LogoArches className="nn-pose tm-logo" mot={false} />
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
        <div className="tm-journal" aria-live="polite">
          {blocs.map(rendre)}
        </div>
        <p className="tm-l tm-d tm-indice">{insec(t("Tapez un numéro, un mot à chercher, ou « aide »."))}</p>
        <form
          ref={bas}
          className="tm-invite"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            lancer(cmd);
            setCmd("");
          }}
        >
          <label htmlFor="tm-champ" className="tm-d">
            &gt;
          </label>
          <span className="tm-saisie">
            <input
              id="tm-champ"
              ref={champ}
              value={cmd}
              onChange={(e) => setCmd(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && setCmd("")}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="go"
              aria-label={t("Tapez un numéro, un mot à chercher, ou « aide ».")}
            />
            {/* le curseur plein, juste après le texte tapé */}
            <span className="tm-ombre" aria-hidden="true">
              {cmd}
              <span className="tm-curseur" />
            </span>
          </span>
        </form>
      </div>
      <nav className="tm-touches" aria-label={t("Services")}>
        {touches.map(([f, nom, faire]) => (
          <button key={f} type="button" onClick={faire}>
            <b>{f}</b>
            {nom}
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
