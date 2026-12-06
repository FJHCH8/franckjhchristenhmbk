"use client";

/**
 * Page test 19 : « Le fil infini ».
 * La ligne du logo de Franck ne s'arrête pas : elle sort de la dernière étoile et descend
 * à travers tout le site. En faisant défiler, on la tire ; chaque étoile qu'elle atteint
 * s'allume et ouvre un chapitre. À la fin, le fil se referme et Teodor apparaît.
 */
import Lenis from "lenis";
import { Fragment, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/Logo";
import { LocaleProvider, useTraduire } from "@/components/Locale";
import { Teodor } from "@/components/teodor/Teodor";
import "@/components/teodor/teodor.css";
import "./fil.css";

const CHAPITRES = [
  { n: "I", domaine: "Histoire", question: "Pourquoi les empires tombent-ils ?", fait: "L’Empire romain d’Orient a survécu mille ans à celui d’Occident.", texte: "Rome, Byzance, les Mayas : aucun n’a disparu d’un coup. Ils se sont défaits, fil après fil.", cote: "droite" },
  { n: "II", domaine: "Philosophie", question: "Qu’est-ce qu’une vie bonne ?", fait: "Pour Épicure, il suffisait d’un jardin, d’amis et de pain.", texte: "Aristote répond le bonheur, Épicure le plaisir calme, Spinoza la joie. Trois réponses, un même fil.", cote: "gauche" },
  { n: "III", domaine: "Sociologie", question: "Pourquoi obéit-on ?", fait: "On obéit plus souvent à l’habitude qu’à la peur.", texte: "La force, la tradition, le charisme : Max Weber a trouvé trois raisons. Nous les vivons chaque jour.", cote: "droite" },
  { n: "IV", domaine: "Linguistique", question: "Les mots pensent-ils pour nous ?", fait: "Le guugu yimithirr n’a pas de « gauche » ni de « droite » : seulement les points cardinaux.", texte: "Chaque langue découpe le monde à sa façon. Changer de langue, c’est un peu changer de monde.", cote: "gauche" },
  { n: "V", domaine: "Et tout le reste", question: "Où mène le fil ?", fait: "Léonard de Vinci peignait, disséquait, inventait. Tout à la fois.", texte: "Des arts aux sciences, tout est lié. Le polymathe est celui qui tire le fil jusqu’au bout.", cote: "droite" },
];

export function Fil() {
  return (
    <LocaleProvider>
      <FilContenu />
    </LocaleProvider>
  );
}

function FilContenu() {
  const t = useTraduire();
  const racine = useRef<HTMLDivElement>(null);
  const trace = useRef<SVGPathElement>(null);
  const lueur = useRef<SVGPathElement>(null);
  const comete = useRef<SVGPathElement>(null);
  const tete = useRef<SVGGElement>(null);
  const [d, setD] = useState("");
  const [taille, setTaille] = useState({ w: 390, h: 4000 });
  const [allumes, setAllumes] = useState(0);
  const [fin, setFin] = useState(false);

  // 0. un défilement soyeux (Lenis), et rien d'autre ne bouge sur la page
  useEffect(() => {
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
    let f = 0;
    const boucle = (t: number) => {
      lenis.raf(t);
      f = requestAnimationFrame(boucle);
    };
    f = requestAnimationFrame(boucle);
    return () => {
      cancelAnimationFrame(f);
      lenis.destroy();
    };
  }, []);

  // 1. le chemin du fil passe par toutes les étoiles (les repères dans la page)
  useEffect(() => {
    const r = racine.current;
    if (!r) return;
    const calcule = () => {
      const base = r.getBoundingClientRect();
      const pts = [...r.querySelectorAll<HTMLElement>("[data-noeud]")].map((el) => {
        const b = el.getBoundingClientRect();
        return [b.left + b.width / 2 - base.left, b.top + b.height / 2 - base.top] as [number, number];
      });
      if (pts.length < 2) return;
      let chemin = `M${pts[0]![0].toFixed(1)} ${pts[0]![1].toFixed(1)}`;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1]!;
        const [x1, y1] = pts[i]!;
        const dy = y1 - y0;
        chemin += ` C${x0.toFixed(1)} ${(y0 + dy * 0.55).toFixed(1)} ${x1.toFixed(1)} ${(y1 - dy * 0.55).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      }
      setTaille({ w: r.clientWidth, h: r.scrollHeight });
      setD(chemin);
    };
    calcule();
    const ro = new ResizeObserver(calcule);
    ro.observe(r);
    document.fonts?.ready.then(calcule).catch(() => {});
    return () => ro.disconnect();
  }, []);

  // 2. en défilant, on tire le fil : il se dessine jusqu'à 60 % de l'écran, avec une tête lumineuse
  useEffect(() => {
    const r = racine.current;
    const p = trace.current;
    if (!r || !p || !d) return;
    const total = p.getTotalLength();
    // une table longueur → hauteur, pour trouver vite où en est le fil
    const N = 600;
    const table: number[] = [];
    for (let i = 0; i <= N; i++) table.push(p.getPointAtLength((total * i) / N).y);
    const noeuds = [...r.querySelectorAll<HTMLElement>("[data-noeud]")].map((el) => el.getBoundingClientRect().top + window.scrollY - (r.getBoundingClientRect().top + window.scrollY) + el.offsetHeight / 2);
    let cible = 0;
    let actuel = 0;
    let frame = 0;
    let avant = performance.now();
    const pas = (now: number) => {
      const dt = Math.min(0.05, (now - avant) / 1000);
      avant = now;
      const y = window.scrollY + window.innerHeight * 0.6 - (r.getBoundingClientRect().top + window.scrollY);
      let lo = 0;
      let hi = N;
      while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (table[m]! < y) lo = m + 1;
        else hi = m;
      }
      cible = lo / N;
      // le fil suit la main avec un peu d'inertie : il glisse, il ne saute pas
      actuel += (cible - actuel) * (1 - Math.exp(-dt * 7));
      const L = actuel * total;
      p.style.strokeDashoffset = String(1 - actuel);
      if (lueur.current) lueur.current.style.strokeDashoffset = String(1 - actuel);
      // la comète : un éclat de lumière qui ne vit que juste derrière la tête
      if (comete.current) comete.current.style.strokeDashoffset = String(-(actuel - 0.05));
      r.style.setProperty("--defile", String(window.scrollY));
      // les grands chiffres glissent plus lentement que la page (profondeur)
      r.querySelectorAll<HTMLElement>(".fil-chiffre").forEach((el) => {
        const b = el.parentElement!.getBoundingClientRect();
        el.style.transform = `translate3d(0, ${((b.top + b.height / 2 - window.innerHeight / 2) * -0.25).toFixed(1)}px, 0)`;
      });
      const pt = p.getPointAtLength(L);
      if (tete.current) tete.current.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      const n = noeuds.filter((ny) => ny <= pt.y + 2).length;
      setAllumes((a) => (a === n ? a : n));
      setFin((f) => f || actuel > 0.995);
      frame = requestAnimationFrame(pas);
    };
    frame = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(frame);
  }, [d]);

  const total = CHAPITRES.length;
  const vus = Math.max(0, Math.min(total, allumes - 1));
  return (
    <main className="fil" ref={racine}>
      <nav className={`fil-carte${allumes > 1 ? " on" : ""}`} aria-label={t("Progression")}>
        {CHAPITRES.map((c, i) => (
          <i key={c.n} className={i < vus ? "on" : undefined} title={t(c.domaine)} />
        ))}
        <span>
          {fin ? "✦" : `${String(vus).padStart(2, "0")} / ${String(total).padStart(2, "0")}`}
        </span>
      </nav>
      <div className="fil-ciel fil-ciel-a" aria-hidden="true" />
      <div className="fil-ciel fil-ciel-b" aria-hidden="true" />
      <svg className="fil-svg" width={taille.w} height={taille.h} viewBox={`0 0 ${taille.w} ${taille.h}`} aria-hidden="true">
        <defs>
          <radialGradient id="fil-tete">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".35" stopColor="#cfd8ff" stopOpacity=".6" />
            <stop offset="1" stopColor="#3550ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={d} className="fil-guide" />
        <path ref={lueur} d={d} pathLength={1} className="fil-lueur" />
        <path ref={trace} d={d} pathLength={1} className="fil-trait" />
        <path ref={comete} d={d} pathLength={1} className="fil-comete" />
        <g ref={tete} className={fin ? "fil-tete fini" : "fil-tete"}>
          <circle r="26" fill="url(#fil-tete)" />
          <circle r="3.2" fill="#fff" />
        </g>
      </svg>

      <header className="fil-ouverture">
        <div className="fil-logo">
          <Logo anime />
          <i data-noeud className="fil-repere" style={{ left: "84%", top: "88%" }} />
        </div>
        <p className="fil-sur">TTHPITDAH · POLYMATHE</p>
        <h1>{t("Le fil")}</h1>
        <p className="fil-chapo">{t("Tout ce qui se sait tient à un seul fil. Tire-le.")}</p>
        <p className="fil-indice">↓</p>
      </header>

      {CHAPITRES.map((c, i) => (
        <section key={c.n} className={`fil-chap ${c.cote}${allumes > i + 1 ? " vu" : ""}`}>
          <i data-noeud className={`fil-etoile${allumes > i + 1 ? " on" : ""}`}>
            <b />
          </i>
          <span className="fil-chiffre" aria-hidden="true">
            {c.n}
          </span>
          <div className="fil-texte">
            <small>{t(c.domaine).toUpperCase()}</small>
            <h2>
              {t(c.question).split(" ").map((m, k) => (
                <Fragment key={k}>
                  {k ? " " : null}
                  <span className="fil-mot" style={{ ["--k" as string]: k }}>
                    {m}
                  </span>
                </Fragment>
              ))}
            </h2>
            <p>{t(c.texte)}</p>
            <p className="fil-fait">
              <span>✦ {t("Le savais-tu ?").toUpperCase()}</span>
              {t(c.fait)}
            </p>
          </div>
        </section>
      ))}

      <section className={`fil-final${fin ? " vu" : ""}`}>
        <i data-noeud className="fil-repere fil-repere-fin" />
        <div className="fil-teodor">{fin ? <Teodor humeur="joie" ouverture={false} /> : null}</div>
        <h2>{t("Le fil mène à Teodor.")}</h2>
        <p>{t(`Tu as allumé les ${total} étoiles. Il t’accompagnera partout dans le site.`)}</p>
        <button type="button" className="fil-encore" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          {t("Retirer le fil ↑")}
        </button>
      </section>
    </main>
  );
}
