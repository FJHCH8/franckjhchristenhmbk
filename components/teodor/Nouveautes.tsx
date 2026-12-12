"use client";

/**
 * Les nouveautés d'Endurreisen, présentées comme le fil infini.
 * Teodor bleu en haut ; on tire le fil vers le bas ; à chaque étoile, une nouveauté s'ouvre
 * avec son Teodor, qui joue avec le titre ou son objet, puis te regarde. Quand on s'éloigne,
 * il se remet en place pour rejouer au retour. Au bout du fil : la date de sortie.
 */
import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import { useLocale, useTraduire, type LocaleName } from "@/components/Locale";
import { Cadeau, Livre, Pinceau, Radio, Sapin } from "./Objets";
import { Teodor, type Humeur } from "./Teodor";

type Jeu = "peint" | "lit" | "saute" | "radio" | "cadeau";
type Phase = "attente" | "joue" | "regarde";
type Nouveaute = { jeu: Jeu; tag: string; titre: string; texte: string; couleur: number[]; matiere: "auto" | "plasma" | "lucioles" | "paillettes"; lave?: boolean; cote: "g" | "d" };

const NOUVEAUTES: Nouveaute[] = [
  { jeu: "peint", tag: "Interface", titre: "Une interface plus belle.", texte: "Tout le site, repensé avec soin.", couleur: [53, 80, 255], matiere: "auto", cote: "d" },
  { jeu: "lit", tag: "Langues", titre: "De nouvelles langues.", texte: "Pour que de nouvelles personnes comprennent mon Tout.", couleur: [160, 64, 255], matiere: "plasma", cote: "g" },
  { jeu: "saute", tag: "Easter egg", titre: "Un nouvel Easter egg.", texte: "Pour plus de fun. Cherche bien.", couleur: [255, 90, 31], matiere: "auto", lave: true, cote: "d" },
  { jeu: "radio", tag: "Radio", titre: "Une radio.", texte: "Des chefs-d’œuvre musicaux, choisis par Franck.", couleur: [19, 168, 136], matiere: "lucioles", cote: "g" },
  { jeu: "cadeau", tag: "Et plus", titre: "Et d’autres choses.", texte: "On garde un peu de surprise.", couleur: [224, 177, 0], matiere: "paillettes", cote: "d" },
];

const LANGUES: { code: LocaleName; nom: string }[] = [
  { code: "de", nom: "DE" },
  { code: "fr", nom: "FR" },
  { code: "sv", nom: "SV" },
  { code: "br", nom: "BR" },
  { code: "en", nom: "EN" },
  { code: "pl", nom: "PL" },
  { code: "fi", nom: "FI" },
  { code: "lb", nom: "LB" },
  { code: "ga", nom: "GA" },
  { code: "la", nom: "LA" },
  { code: "el", nom: "EL" },
  { code: "da", nom: "DA" },
  { code: "is", nom: "IS" },
  { code: "no", nom: "NO" },
  { code: "ru", nom: "RU" },
  { code: "chr", nom: "CHR" },
];

const rgb = (c: number[], a = 1) => `rgba(${c.join(",")},${a})`;
/** durée du jeu avant qu'il te regarde */
const DUREE_JEU = 2600;

function Mots({ texte }: { texte: string }) {
  return (
    <>
      {texte.split(" ").map((m, j) => (
        <Fragment key={j}>
          {j ? " " : null}
          <span className="nv-mot" style={{ ["--j" as string]: j }}>
            {m}
          </span>
        </Fragment>
      ))}
    </>
  );
}

/** Une nouveauté sur le fil : son étoile, son titre, son Teodor qui joue. */
function Chapitre({ n, i, allume, racine }: { n: Nouveaute; i: number; allume: boolean; racine: HTMLElement | null }) {
  const t = useTraduire();
  const moi = useRef<HTMLElement>(null);
  const [vu, setVu] = useState(false);
  const [phase, setPhase] = useState<Phase>("attente");
  useEffect(() => {
    const el = moi.current;
    if (!el || !racine) return;
    const obs = new IntersectionObserver(([en]) => setVu(!!en?.isIntersecting && en.intersectionRatio > 0.35), { root: racine, threshold: [0, 0.35, 0.6] });
    obs.observe(el);
    return () => obs.disconnect();
  }, [racine]);
  // il joue un peu après ton arrivée, te regarde, et se remet en place quand tu pars
  useEffect(() => {
    if (!(vu && allume)) {
      const id = window.setTimeout(() => setPhase("attente"), 400);
      return () => window.clearTimeout(id);
    }
    const a = window.setTimeout(() => setPhase("joue"), 350);
    const b = window.setTimeout(() => setPhase("regarde"), 350 + DUREE_JEU);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [vu, allume]);

  const joue = phase === "joue";
  const regarde = phase === "regarde";
  const vers: Record<Jeu, [number, number]> = { peint: [1.4, 1.3], lit: [0, 1.5], saute: [-0.6, 1.2], radio: [1.5, 1.2], cadeau: [-1.3, 0.9] };
  const humeur: Humeur = joue && (n.jeu === "peint" || n.jeu === "radio" || n.jeu === "lit") ? "surpris" : "joie";
  const titre = t(n.titre);

  return (
    <section ref={moi} className={`nf-chap ${n.cote} jeu-${n.jeu} phase-${phase}${allume ? " on" : ""}`} style={{ "--c": rgb(n.couleur) } as CSSProperties}>
      <i data-noeud className="nf-etoile">
        <b />
      </i>
      <span className="nf-chiffre" aria-hidden="true">
        {String(i + 1).padStart(2, "0")}
      </span>
      <div className="nf-scene">
        <div className="nf-teo">
          <Teodor humeur={humeur} teinte={n.couleur} lave={n.lave} matiere={n.matiere} ouverture={false} regard={regarde ? [0, 0] : vers[n.jeu]} />
        </div>
        {n.jeu === "peint" ? <Pinceau className="nf-obj obj-pinceau" /> : null}
        {n.jeu === "lit" ? <Livre className="nf-obj obj-livre" /> : null}
        {n.jeu === "radio" ? <Radio className="nf-obj obj-radio" /> : null}
        {n.jeu === "cadeau" ? (
          <>
            <Cadeau className="nf-obj obj-cadeau" />
            <Sapin className="nf-obj obj-sapin" />
          </>
        ) : null}
        {n.jeu === "radio" ? (
          <span className="nf-lucioles" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        ) : null}
      </div>
      <div className="nf-texte">
        <small>{t(n.tag).toUpperCase()}</small>
        {n.jeu === "peint" ? (
          <h2 className="nf-peint">
            <span className="contour">{titre}</span>
            <span className="peinture" aria-hidden="true">
              {titre}
            </span>
          </h2>
        ) : (
          <h2>
            <Mots texte={titre} />
          </h2>
        )}
        <p>{t(n.texte)}</p>
      </div>
    </section>
  );
}

export function Nouveautes({ ouvert, fermer, origine }: { ouvert: boolean; fermer: () => void; origine?: { x: number; y: number } }) {
  const t = useTraduire();
  const { locale, setLocale } = useLocale();
  const defile = useRef<HTMLDivElement>(null);
  const contenu = useRef<HTMLDivElement>(null);
  const trace = useRef<SVGPathElement>(null);
  const lueur = useRef<SVGPathElement>(null);
  const tete = useRef<SVGGElement>(null);
  const [d, setD] = useState("");
  const [taille, setTaille] = useState({ w: 390, h: 3000 });
  const [allumes, setAllumes] = useState(0);
  const [racine, setRacine] = useState<HTMLDivElement | null>(null);
  const total = NOUVEAUTES.length;
  const vus = Math.max(0, Math.min(total, allumes - 1));
  const courante = NOUVEAUTES[Math.max(0, Math.min(total - 1, vus - 1))]!;

  useEffect(() => setRacine(defile.current), []);

  // le chemin du fil passe par toutes les étoiles
  useEffect(() => {
    const r = contenu.current;
    if (!r || !ouvert) return;
    const calcule = () => {
      const base = r.getBoundingClientRect();
      const pts = [...r.querySelectorAll<HTMLElement>("[data-noeud]")].map((el) => {
        const b = el.getBoundingClientRect();
        return [b.left + b.width / 2 - base.left, b.top + b.height / 2 - base.top] as [number, number];
      });
      if (pts.length < 2) return;
      let chemin = `M${pts[0]![0].toFixed(1)} ${pts[0]![1].toFixed(1)}`;
      for (let k = 1; k < pts.length; k++) {
        const [x0, y0] = pts[k - 1]!;
        const [x1, y1] = pts[k]!;
        const dy = y1 - y0;
        chemin += ` C${x0.toFixed(1)} ${(y0 + dy * 0.55).toFixed(1)} ${x1.toFixed(1)} ${(y1 - dy * 0.55).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      }
      setTaille({ w: r.clientWidth, h: r.scrollHeight });
      setD(chemin);
    };
    calcule();
    const ro = new ResizeObserver(calcule);
    ro.observe(r);
    return () => ro.disconnect();
  }, [ouvert]);

  // on tire le fil en descendant : il se dessine jusqu'à 62 % de l'écran, avec une tête lumineuse
  useEffect(() => {
    const sc = defile.current;
    const r = contenu.current;
    const p = trace.current;
    if (!sc || !r || !p || !d || !ouvert) return;
    const longueur = p.getTotalLength();
    const N = 500;
    const table: number[] = [];
    for (let k = 0; k <= N; k++) table.push(p.getPointAtLength((longueur * k) / N).y);
    const noeuds = [...r.querySelectorAll<HTMLElement>("[data-noeud]")].map((el) => el.offsetTop + (el.offsetParent as HTMLElement | null)!.offsetTop + el.offsetHeight / 2);
    let actuel = 0;
    let frame = 0;
    let avant = performance.now();
    const pas = (now: number) => {
      frame = requestAnimationFrame(pas);
      const dt = Math.min(0.05, (now - avant) / 1000);
      avant = now;
      const y = sc.scrollTop + sc.clientHeight * 0.62;
      let lo = 0;
      let hi = N;
      while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (table[m]! < y) lo = m + 1;
        else hi = m;
      }
      actuel += (lo / N - actuel) * (1 - Math.exp(-dt * 7));
      p.style.strokeDashoffset = String(1 - actuel);
      if (lueur.current) lueur.current.style.strokeDashoffset = String(1 - actuel);
      const pt = p.getPointAtLength(actuel * longueur);
      tete.current?.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      const n = noeuds.filter((ny) => ny <= pt.y + 4).length;
      setAllumes((a) => (a === n ? a : n));
    };
    frame = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(frame);
  }, [d, ouvert]);

  // à la fermeture, on revient en haut pour la prochaine fois
  useEffect(() => {
    if (ouvert) return;
    const id = window.setTimeout(() => defile.current?.scrollTo({ top: 0 }), 800);
    return () => window.clearTimeout(id);
  }, [ouvert]);

  useEffect(() => {
    if (!ouvert) return;
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") fermer();
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [ouvert, fermer]);

  return (
    <div
      className={`nv nf${ouvert ? " est-ouvert" : ""}`}
      aria-hidden={!ouvert}
      role="dialog"
      aria-label={t("Nouveautés")}
      style={{ ["--c" as string]: rgb(courante.couleur), ["--ox" as string]: `${origine?.x ?? 50}px`, ["--oy" as string]: `${origine?.y ?? 600}px` }}
    >
      <header className="nf-haut">
        <div className="nf-pastille" aria-hidden="true">
          {NOUVEAUTES.map((n, k) => (
            <i key={k} style={k < vus ? { background: rgb(n.couleur), boxShadow: `0 0 10px 2px ${rgb(n.couleur, 0.7)}` } : undefined} />
          ))}
          <span>{allumes > total ? "✦" : `${String(vus).padStart(2, "0")} / ${String(total).padStart(2, "0")}`}</span>
        </div>
        <div className="nv-langues" role="group" aria-label={t("Langue")} translate="no">
          {LANGUES.map((l) => (
            <button key={l.code} type="button" className={locale === l.code ? "on" : undefined} onClick={() => setLocale(l.code)} aria-pressed={locale === l.code}>
              {l.nom}
            </button>
          ))}
        </div>
        <button type="button" className="nv-fermer" onClick={fermer} aria-label={t("Fermer")}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M6 15l6-6 6 6" />
          </svg>
        </button>
      </header>
      <div className="nf-defile" ref={defile}>
        <div className="nf-contenu" ref={contenu}>
          <svg className="nf-svg" width={taille.w} height={taille.h} viewBox={`0 0 ${taille.w} ${taille.h}`} aria-hidden="true">
            <defs>
              <radialGradient id="nf-tete">
                <stop offset="0" stopColor="#fff" />
                <stop offset=".35" stopColor="#cfd8ff" stopOpacity=".6" />
                <stop offset="1" stopColor="#3550ff" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path d={d} className="nf-guide" />
            <path ref={lueur} d={d} pathLength={1} className="nf-lueur" />
            <path ref={trace} d={d} pathLength={1} className="nf-trait" />
            <g ref={tete}>
              <circle r="24" fill="url(#nf-tete)" />
              <circle r="3.2" fill="#fff" />
            </g>
          </svg>

          <section className="nf-ouverture">
            <div className="nf-grand-teo">{ouvert ? <Teodor humeur="joie" ouverture={false} /> : null}</div>
            <i data-noeud className="nf-repere" />
            <h1>{t("Nouveautés")}</h1>
            <p>{t("Tire le fil.")} ↓</p>
          </section>

          {NOUVEAUTES.map((n, k) => (
            <Chapitre key={k} n={n} i={k} allume={ouvert && allumes > k + 1} racine={racine} />
          ))}

          <section className={`nf-fin${allumes > total ? " on" : ""}`}>
            <i data-noeud className="nf-repere" />
            <h2>{t("La mise à jour sortira au plus tard le 5 décembre.")}</h2>
            <button type="button" className="nf-remonter" onClick={() => defile.current?.scrollTo({ top: 0, behavior: "smooth" })}>
              {t("Remonter le fil")} ↑
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
