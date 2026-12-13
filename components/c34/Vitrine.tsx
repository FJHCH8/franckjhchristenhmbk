"use client";

/**
 * La vitrine du Pulpys Store, sur une seule page.
 *  - en haut, le logo aux 8 arches qui se trace au néon ;
 *  - dessous, cinq numéros en pixels : 1 Personnaliser, 2 Échanger, 3 Apprendre, 4 Créer, 5 Services. Chacun naît
 *    d'un carré jaune qui se resserre et s'éteint pixel après pixel jusqu'à prendre la forme du chiffre ;
 *  - on touche un numéro : les autres lignes s'effacent et leurs chiffres s'étirent jusqu'à devenir des carrés ; le numéro choisi
 *    glisse à sa place, une branche part de lui et se fend en courbes vers ses articles (1.1, 1.2…) qui s'écrivent,
 *    pendant que les carrés glissent jusqu'en bas, se rangent côte à côte, s'étirent en une barre, et la barre
 *    s'efface sur « Retour » ;
 *  - « Retour » rejoue tout à l'envers : les articles se défont, la branche se replie, la barre recouvre le mot,
 *    se fend en carrés qui retournent chacun à leur place et y reprennent la forme de leur chiffre.
 * Toucher un article ouvre sa fiche (par-dessus, sur la même page). Rien d'inventé : les vrais articles, les vrais prix.
 * Tout glisse en continu (courbes douces, sans rebond ni grossissement) ; les temps sont ici et dans vitrine.css.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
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

/** les cinq branches : chaque article est dans une seule ; la cinquième, ce sont les services */
type Rub = { nom: string; aide: string; ids: string[] };
const RUBRIQUES: Rub[] = [
  { nom: "Personnaliser", aide: "Écrit, dit ou filmé pour vous.", ids: ["lettre", "audio", "video", "autographe"] },
  { nom: "Échanger", aide: "Parler, apprendre, avancer ensemble.", ids: ["discussion", "coaching"] },
  { nom: "Apprendre", aide: "Des connaissances faites sur mesure.", ids: ["document", "conlang"] },
  { nom: "Créer", aide: "Votre site, vos images, votre nom.", ids: ["site", "montage", "dlc"] },
  { nom: "Services", aide: "Avis, suivi, conditions et panier.", ids: ["@avis", "@suivi", "@lois", "@panier"] },
];

/* les temps (ms). Ouvrir : QUITTE (les lignes s'effacent, les numéros deviennent des carrés), puis GLISSE (le numéro
   et les carrés voyagent, un carré après l'autre tous les PAS), FOND (les carrés s'étirent en barre), EFFACE (la barre
   s'efface sur « Retour »). Revenir rejoue la même suite à l'envers. */
const T = { quitte: 300, glisse: 560, pas: 45, fond: 260, efface: 440 };
const AUTRES = RUBRIQUES.length - 1;
/** la barre est entière : elle remplace les carrés (vitrine.css, --t-barre) */
const BARRE = T.glisse + (AUTRES - 1) * T.pas + T.fond;
/** les courbes : un voyage part et arrive en douceur ; ce qui se pose ralentit longuement */
const VOYAGE = "cubic-bezier(.65, 0, .35, 1)";
const POSE = "cubic-bezier(.16, 1, .3, 1)";

type Boite = { x: number; y: number; w: number; h: number };
const boite = (el: Element | null, repere: Element): Boite | null => {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  const o = repere.getBoundingClientRect();
  return { x: r.left - o.left, y: r.top - o.top, w: r.width, h: r.height };
};
/** le carré d'un numéro : ses pixels étirés, aussi larges que hauts, centrés sur le chiffre */
const carreDe = (el: Element | null | undefined, repere: Element): Boite => {
  const b = boite(el?.querySelector(".ar-px") ?? el ?? null, repere) ?? { x: 0, y: 0, w: 0, h: 0 };
  const c = b.h;
  return { x: b.x + (b.w - c) / 2, y: b.y, w: c, h: c };
};
const pos = (b: Boite) => ({ transform: `translate(${b.x}px, ${b.y}px)`, width: `${b.w}px`, height: `${b.h}px` });
const glisse = (de: Boite, vers: Boite) => [{ transform: `translate(${de.x - vers.x}px, ${de.y - vers.y}px)` }, { transform: "none" }];

/* les chiffres, dessinés en pixels (5 × 7) : allumés, ils forment le chiffre ; tous allumés et étirés de 5 à 7
   colonnes, ils forment le carré. C'est ce qui permet au carré de prendre la forme du chiffre, et l'inverse. */
const GLYPHES = [
  ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  ["#####", "...#.", "..#..", "...#.", "....#", "#...#", ".###."],
  ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
];
const PIXEL = 8;
function Chiffre({ n }: { n: number }) {
  const g = GLYPHES[n - 1]!;
  return (
    <>
      <svg className="ar-px" viewBox={`0 0 ${5 * PIXEL} ${7 * PIXEL}`} width={5 * PIXEL} height={7 * PIXEL} shapeRendering="crispEdges" aria-hidden="true">
        {g.flatMap((ligne, y) =>
          [...ligne].map((c, x) => <rect key={`${x}.${y}`} className={c === "#" ? "on" : "off"} x={x * PIXEL} y={y * PIXEL} width={PIXEL + 0.6} height={PIXEL + 0.6} style={{ "--x": x } as CSSProperties} />),
        )}
      </svg>
      <span className="ar-cache">{n}</span>
    </>
  );
}

/** une ligne de texte qui s'écrit de gauche à droite, derrière un bord de lumière */
function Ecrit({ texte, d, className }: { texte: string; d: number; className?: string }) {
  return (
    <span className={["ar-ecrit", className].filter(Boolean).join(" ")} style={{ "--n": Math.min(40, Math.max(1, [...texte].length)), "--d": `${d}ms` } as CSSProperties}>
      {texte}
    </span>
  );
}

export function Vitrine({ articles, conditions, ouvrir, voirAvis, voirSuivi, voirPanier, nb, vu, ouvert }: Props) {
  const t = useTraduire();
  const parId = useMemo(() => new Map(articles.map((a) => [a.id, a])), [articles]);
  // la branche ouverte (0 à 4), et ce qui est en train de se jouer
  const [sel, setSel] = useState<number | null>(null);
  const [jeu, setJeu] = useState<"" | "quitte" | "ouvre" | "ferme" | "revient">("");
  // le numéro touché, pendant que les autres lignes s'effacent
  const [choisi, setChoisi] = useState<number | null>(null);
  const [lois, setLois] = useState(false);
  // la branche qu'on vient de refermer : son numéro revient à sa place, les autres attendent leur carré
  const [revientDe, setRevientDe] = useState<number | null>(null);
  // la première apparition (après le logo) ; ensuite, les numéros reviennent sans attendre
  const [premier, setPremier] = useState(true);

  const menu = useRef<HTMLDivElement>(null);
  const calque = useRef<HTMLDivElement>(null);
  const nums = useRef<(HTMLElement | null)[]>([]);
  const numOuvert = useRef<HTMLElement | null>(null);
  const retour = useRef<HTMLButtonElement>(null);
  const enfants = useRef<HTMLUListElement>(null);
  const avant = useRef<Boite[]>([]);
  const carres = useRef<HTMLElement[]>([]);
  const minuteurs = useRef<number[]>([]);
  const plus = (f: () => void, ms: number) => minuteurs.current.push(window.setTimeout(f, ms));
  useEffect(() => () => minuteurs.current.forEach(clearTimeout), []);
  useEffect(() => {
    const m = window.setTimeout(() => setPremier(false), 4000);
    return () => clearTimeout(m);
  }, []);

  // les centres des articles (pour que la branche se fende exactement vers chacun)
  const [centres, setCentres] = useState<{ h: number; y: number[] }>({ h: 0, y: [] });
  useLayoutEffect(() => {
    if (sel === null || !enfants.current) return;
    const ul = enfants.current;
    const mesure = () => {
      const h = ul.offsetHeight;
      const y = [...ul.children].map((li) => (li as HTMLElement).offsetTop + (li as HTMLElement).offsetHeight / 2);
      setCentres((c) => (c.h === h && c.y.join() === y.join() ? c : { h, y }));
    };
    mesure();
    const ro = new ResizeObserver(mesure);
    ro.observe(ul);
    return () => ro.disconnect();
  }, [sel, lois]);

  const viderCalque = () => {
    carres.current.forEach((c) => c.remove());
    carres.current = [];
  };
  const nouveauCarre = (b: Boite) => {
    const c = document.createElement("i");
    c.className = "ar-carre";
    Object.assign(c.style, pos(b));
    calque.current!.appendChild(c);
    carres.current.push(c);
    return c;
  };
  /** les places des carrés rangés dans le bouton « Retour », côte à côte */
  const places = (r: Boite, n: number): Boite[] => {
    const c = r.h;
    const gap = 8;
    const large = n * c + (n - 1) * gap;
    const x0 = r.x + Math.max(0, (r.w - large) / 2);
    return Array.from({ length: n }, (_, k) => ({ x: x0 + k * (c + gap), y: r.y, w: c, h: c }));
  };

  /* ---------- ouvrir une branche ---------- */
  const ouvrirBranche = useCallback(
    (i: number) => {
      if (jeu || sel !== null || !menu.current) return;
      if (calme()) return setSel(i);
      // 1. les autres lignes s'effacent, leurs numéros se couvrent de leur carré (vitrine.css, .quitte)
      setRevientDe(null);
      setChoisi(i);
      setJeu("quitte");
      plus(() => {
        const m = menu.current;
        if (!m) return;
        // 2. on note où sont le numéro choisi et les carrés des autres, puis on passe à la branche
        avant.current = nums.current.map((n, k) => (k === i ? (boite(n, m) ?? { x: 0, y: 0, w: 0, h: 0 }) : carreDe(n, m)));
        setChoisi(null);
        setSel(i);
        setJeu("ouvre");
      }, T.quitte);
    },
    [jeu, sel],
  );
  useLayoutEffect(() => {
    if (jeu !== "ouvre" || sel === null || !menu.current) return;
    const m = menu.current;
    // le numéro choisi voyage jusqu'au pied de la branche
    const apres = boite(numOuvert.current, m);
    const a = avant.current[sel];
    if (apres && a) numOuvert.current?.animate(glisse(a, apres), { duration: T.glisse, easing: VOYAGE });
    // les autres carrés voyagent jusqu'à « Retour », s'y rangent côte à côte, puis s'étirent en une seule barre
    const r = boite(retour.current, m);
    if (!r) return;
    const autres = avant.current.filter((_, k) => k !== sel);
    const p = places(r, autres.length);
    viderCalque();
    const tout = T.glisse + T.fond;
    autres.forEach((b, k) => {
      const c = nouveauCarre(b);
      c.animate(
        [
          { ...pos(b), offset: 0, easing: VOYAGE },
          { ...pos(p[k]!), offset: T.glisse / tout, easing: POSE },
          { ...pos(r), offset: 1 },
        ],
        { duration: tout, fill: "forwards", delay: k * T.pas },
      );
    });
    // la barre de « Retour » (son ::after) prend le relais des carrés, puis s'efface sur le mot
    plus(viderCalque, BARRE + 30);
    plus(() => setJeu(""), BARRE + 40);
  }, [jeu, sel]);

  /* ---------- revenir ---------- */
  const fermerBranche = useCallback(() => {
    if (jeu || sel === null || !menu.current) return;
    // on avait peut-être défilé jusqu'à « Retour » : la page remonte pendant que la branche se replie
    if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: calme() ? "auto" : "smooth" });
    if (calme()) return (setSel(null), setLois(false));
    setJeu("ferme");
  }, [jeu, sel]);
  // 1. les articles se défont, la branche se replie, la barre recouvre « Retour » (CSS, .ferme) ;
  // 2. la barre se fend en carrés rangés côte à côte ; on repasse aux cinq numéros, on les mesure,
  //    et chaque carré retourne au sien puis s'efface sur le chiffre
  useEffect(() => {
    if (jeu !== "ferme" || !menu.current || sel === null) return;
    const m = menu.current;
    const r = boite(retour.current, m);
    plus(() => {
      if (!r) return;
      viderCalque();
      retour.current?.classList.add("fendu");
      places(r, AUTRES).forEach((b, k) => {
        const c = nouveauCarre(r);
        c.animate([pos(r), pos(b)], { duration: T.fond, easing: POSE, fill: "forwards", delay: (AUTRES - 1 - k) * 20 });
      });
    }, T.efface);
    plus(() => {
      avant.current = [boite(numOuvert.current, m) ?? { x: 0, y: 0, w: 0, h: 0 }];
      setLois(false);
      setSel(null);
      setJeu("revient");
    }, T.efface + T.fond + 80);
  }, [jeu, sel]);
  if (jeu === "ferme" && sel !== null && revientDe !== sel) setRevientDe(sel);
  useLayoutEffect(() => {
    if (jeu !== "revient" || !menu.current || revientDe === null) return;
    const m = menu.current;
    // le numéro choisi voyage de la branche à sa ligne
    const de = avant.current[0];
    const vers = boite(nums.current[revientDe] ?? null, m);
    if (de && vers) nums.current[revientDe]?.animate(glisse(de, vers), { duration: T.glisse, easing: VOYAGE });
    // chaque carré retourne au numéro qu'il était ; posé, il devient ce numéro, encore carré, qui reprend sa forme
    // (vitrine.css, .forme). Tout ici, sur la même horloge que le voyage : rien ne double ni ne manque.
    const autres = nums.current.filter((_, k) => k !== revientDe);
    const cibles = autres.map((n) => carreDe(n, m));
    autres.forEach((n) => {
      if (!n) return;
      n.style.visibility = "hidden";
      n.classList.remove("forme");
    });
    const o = m.getBoundingClientRect();
    carres.current.forEach((c, k) => {
      const cible = cibles[k];
      if (!cible) return;
      const d = c.getBoundingClientRect();
      const ici = { x: d.left - o.left, y: d.top - o.top, w: d.width, h: d.height };
      c.getAnimations().forEach((a) => a.cancel());
      Object.assign(c.style, pos(ici));
      c.animate([pos(ici), pos(cible)], { duration: T.glisse, easing: VOYAGE, fill: "forwards", delay: k * T.pas });
      plus(() => {
        c.remove();
        const n = autres[k];
        if (!n) return;
        n.style.visibility = "";
        n.classList.add("forme");
      }, T.glisse + k * T.pas);
    });
    const arrive = T.glisse + (AUTRES - 1) * T.pas;
    plus(viderCalque, arrive + 20);
    // « attend » et « garde » restent posées jusqu'à la prochaine ouverture : les retirer relancerait les animations des numéros
    plus(() => setJeu(""), arrive + 560);
  }, [jeu, revientDe]);

  // au clavier : 1 à 5 ouvrent une branche, Échap ou ← reviennent (seulement sans fiche ouverte par-dessus)
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (ouvert || e.metaKey || e.ctrlKey || e.altKey) return;
      if (sel === null && /^[1-5]$/.test(e.key)) ouvrirBranche(Number(e.key) - 1);
      else if (sel !== null && (e.key === "Escape" || e.key === "Backspace" || e.key === "ArrowLeft")) fermerBranche();
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [ouvert, sel, ouvrirBranche, fermerBranche]);

  useEffect(() => {
    if (lois) document.getElementById("ar-lois")?.scrollIntoView({ block: "start", behavior: calme() ? "auto" : "smooth" });
  }, [lois]);

  /** une ligne d'article (ou de service) : son numéro 1.1, son nom, son prix */
  const ligne = (id: string, k: number, i: number) => {
    let nom: string;
    let prix: string;
    let faire: () => void;
    let actif = false;
    if (id === "@avis") [nom, prix, faire] = [t("Avis"), "", voirAvis];
    else if (id === "@suivi") [nom, prix, faire] = [t("Suivi de commande"), "", voirSuivi];
    else if (id === "@lois") [nom, prix, faire, actif] = [t("Conditions"), "", () => setLois((v) => !v), lois];
    else if (id === "@panier") [nom, prix, faire] = [t("Panier"), nb ? String(nb) : "", voirPanier];
    else {
      const a = parId.get(id);
      if (!a) return null;
      [nom, prix, faire] = [t(a.nom), t(a.prix), () => ouvrir(id)];
    }
    const n = `${i + 1}.${k + 1}`;
    const d = 620 + k * 90;
    return (
      <li key={id} style={{ "--k": k } as CSSProperties}>
        <button type="button" className={`ar-art${id === vu ? " vu" : ""}${actif ? " on" : ""}`} onClick={faire}>
          <span className="ar-n">
            <Ecrit texte={n} d={d} />
          </span>
          <span className="ar-nom">
            <Ecrit texte={nom} d={d + 60} />
            {id === vu ? <em className="ar-cache">{` « ${t("vu")} »`}</em> : null}
          </span>
          {prix ? <Ecrit className="ar-prix" texte={prix} d={d + 170} /> : null}
        </button>
      </li>
    );
  };

  const r = sel !== null ? RUBRIQUES[sel]! : null;
  const fourche = (() => {
    // la branche : un trait depuis le numéro jusqu'au point de fourche, puis une courbe douce vers chaque article
    if (!r || !centres.h) return null;
    const mid = centres.h / 2;
    const L = 60;
    const f = 16;
    const bout = L - 7;
    return (
      <svg className="ar-fourche" width={L} height={centres.h} viewBox={`0 0 ${L} ${centres.h}`} aria-hidden="true">
        <path className="ar-tige" d={`M0 ${mid} H${f}`} pathLength={1} />
        {centres.y.map((y, k) => (
          <g key={k} style={{ "--k": k } as CSSProperties}>
            <path className="ar-brin" d={`M${f} ${mid} C${f + (bout - f) * 0.55} ${mid} ${f + (bout - f) * 0.4} ${y} ${bout} ${y}`} pathLength={1} />
            <rect className="ar-noeud" x={bout} y={y - 2.5} width={5} height={5} />
          </g>
        ))}
      </svg>
    );
  })();

  const classeLigne = (i: number) => {
    if (jeu === "quitte" && choisi !== null) return i === choisi ? "choisi" : "part";
    if (revientDe === null) return "";
    return i === revientDe ? "garde" : "attend";
  };
  // les temps passés au CSS : il n'y a qu'un seul endroit où ils se règlent
  const temps = {
    "--t-quitte": `${T.quitte}ms`,
    "--t-glisse": `${T.glisse}ms`,
    "--t-barre": `${BARRE}ms`,
    "--t-efface": `${T.efface}ms`,
    "--t-arrive": `${T.glisse + (AUTRES - 1) * T.pas}ms`,
  } as CSSProperties;

  return (
    <div className={`vt ar ${police80.variable}${premier ? " premier" : ""}`} data-sans-lueur="">
      <header className="ar-tete">
        <LogoArches className="ar-logo" />
      </header>
      <div ref={menu} className={`ar-menu${jeu ? ` ${jeu}` : ""}`} style={temps}>
        {sel === null ? (
          <ol className="ar-liste" aria-label={t("La boutique")}>
            {RUBRIQUES.map((rb, i) => (
              <li key={rb.nom} style={{ "--i": i } as CSSProperties} className={classeLigne(i)}>
                <button type="button" className="ar-rub" onClick={() => ouvrirBranche(i)}>
                  <span ref={(el) => void (nums.current[i] = el)} className={`ar-num${jeu === "quitte" && choisi !== null && i !== choisi ? " etire" : ""}`}>
                    <Chiffre n={i + 1} />
                  </span>
                  {i === 4 && nb ? <b className="ar-pastille">{nb}</b> : null}
                  <span className="ar-txt">
                    <Ecrit className="ar-titre" texte={t(rb.nom)} d={0} />
                    <Ecrit className="ar-aide" texte={t(rb.aide)} d={140} />
                  </span>
                </button>
              </li>
            ))}
          </ol>
        ) : (
          <>
            <section className="ar-branche" aria-label={t(r!.nom)}>
              <div className="ar-pied">
                <span ref={(el) => void (numOuvert.current = el)} className="ar-num">
                  <Chiffre n={sel + 1} />
                </span>
                <Ecrit className="ar-titre" texte={t(r!.nom)} d={440} />
              </div>
              {fourche}
              <ul ref={enfants} className="ar-enfants">
                {r!.ids.map((id, k) => ligne(id, k, sel))}
              </ul>
            </section>
            {lois ? (
              <div id="ar-lois" className="ar-lois">
                {conditions}
              </div>
            ) : null}
            <button ref={retour} type="button" className="ar-retour" onClick={fermerBranche}>
              <span>◄ {t("Retour")}</span>
            </button>
          </>
        )}
        <div ref={calque} className="ar-calque" aria-hidden="true" />
      </div>
    </div>
  );
}
