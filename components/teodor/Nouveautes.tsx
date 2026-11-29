"use client";

/**
 * Les nouveautés d'Endurreisen, en cartes à faire glisser.
 * Un seul Teodor vivant au-dessus : à chaque carte, il prend la couleur et l'expression
 * de la nouveauté. Un grand numéro fin en haut, le texte en bas, une ligne de progression.
 */
import { Fragment, useEffect, useRef, useState } from "react";
import { useLocale, useTraduire, type LocaleName } from "@/components/Locale";
import { Teodor, type Humeur } from "./Teodor";

const NOUVEAUTES: { tag: string; titre: string; texte: string; couleur: number[]; humeur: Humeur }[] = [
  { tag: "Interface", titre: "Une interface plus belle.", texte: "Tout le site, repensé avec soin.", couleur: [53, 80, 255], humeur: "joie" },
  { tag: "Langues", titre: "De nouvelles langues.", texte: "Pour que de nouvelles personnes comprennent mon Tout.", couleur: [122, 60, 255], humeur: "surpris" },
  { tag: "Easter egg", titre: "Un nouvel Easter egg.", texte: "Pour plus de fun. Cherche bien.", couleur: [255, 106, 61], humeur: "curieux" },
  { tag: "Radio", titre: "Une radio.", texte: "Des chefs-d’œuvre musicaux, choisis par Franck.", couleur: [19, 179, 143], humeur: "surpris" },
  { tag: "Et plus", titre: "Et d’autres choses.", texte: "On garde un peu de surprise.", couleur: [224, 177, 0], humeur: "joie" },
];

const rgb = (c: number[], a = 1) => `rgba(${c.join(",")},${a})`;

/** Les langues dans lesquelles on peut lire les explications. */
const LANGUES: { code: LocaleName; nom: string }[] = [
  { code: "de", nom: "DE" },
  { code: "fr", nom: "FR" },
  { code: "sv", nom: "SV" },
  { code: "br", nom: "BR" },
];

export function Nouveautes({ ouvert, fermer, origine }: { ouvert: boolean; fermer: () => void; origine?: { x: number; y: number } }) {
  const t = useTraduire();
  const { locale, setLocale } = useLocale();
  const [i, setI] = useState(0);
  const piste = useRef<HTMLDivElement>(null);
  const n = NOUVEAUTES[i]!;

  // la carte visible = celle qui est au centre de la piste
  const dernier = useRef({ x: 0, t: 0 });
  const surDefile = () => {
    const p = piste.current;
    if (!p) return;
    // la vitesse du glissement donne de l'élan à Teodor (il se penche, puis revient)
    const n0 = performance.now();
    const v = (p.scrollLeft - dernier.current.x) / Math.max(8, n0 - dernier.current.t);
    dernier.current = { x: p.scrollLeft, t: n0 };
    window.dispatchEvent(new CustomEvent("teodor-elan", { detail: Math.max(-1, Math.min(1, v / 2.5)) }));
    const k = Math.round(p.scrollLeft / p.clientWidth);
    if (k !== i && k >= 0 && k < NOUVEAUTES.length) setI(k);
  };
  const aller = (k: number) => {
    const p = piste.current;
    if (p) p.scrollTo({ left: k * p.clientWidth, behavior: "smooth" });
  };
  // à la première ouverture : la piste glisse un peu et revient, pour montrer qu'on peut faire défiler
  const montre = useRef(false);
  useEffect(() => {
    if (!ouvert || montre.current) return;
    montre.current = true;
    const p = piste.current;
    if (!p || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = window.setTimeout(() => p.scrollTo({ left: 70, behavior: "smooth" }), 1300);
    const b = window.setTimeout(() => p.scrollTo({ left: 0, behavior: "smooth" }), 1750);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
    };
  }, [ouvert]);
  useEffect(() => {
    if (!ouvert) return;
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") fermer();
      if (e.key === "ArrowRight") aller(Math.min(NOUVEAUTES.length - 1, i + 1));
      if (e.key === "ArrowLeft") aller(Math.max(0, i - 1));
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [ouvert, i, fermer]);

  return (
    <div
      className={`nv${ouvert ? " est-ouvert" : ""}`}
      aria-hidden={!ouvert}
      role="dialog"
      aria-label={t("Nouveautés")}
      style={{ ["--c" as string]: rgb(n.couleur), ["--ox" as string]: `${origine?.x ?? 50}px`, ["--oy" as string]: `${origine?.y ?? 600}px` }}
    >
      <div className="nv-fond" style={{ background: `radial-gradient(70% 42% at 50% 40%, ${rgb(n.couleur, 0.28)}, transparent 70%)` }} />
      <header className="nv-haut">
        <div className="nv-numero" key={i}>
          {String(i + 1).padStart(2, "0")}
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
      <i className="nv-trait" />
      <div className="nv-teodor">{ouvert ? <Teodor humeur={n.humeur} teinte={n.couleur} ouverture={false} /> : null}</div>
      <div className="nv-piste" ref={piste} onScroll={surDefile}>
        {NOUVEAUTES.map((x, k) => (
          <section key={k} className={`nv-carte${k === i ? " on" : ""}`}>
            <small>{t(x.tag).toUpperCase()}</small>
            <h2>
              {t(x.titre)
                .split(" ")
                .map((m, j) => (
                  <Fragment key={j}>
                    {j ? " " : null}
                    <span className="nv-mot" style={{ ["--j" as string]: j }}>
                      {m}
                    </span>
                  </Fragment>
                ))}
            </h2>
            <p>{t(x.texte)}</p>
          </section>
        ))}
      </div>
      <div className="nv-bas">
        <div className="nv-ligne">
          <span style={{ width: `${((i + 1) / NOUVEAUTES.length) * 100}%` }} />
        </div>
        <div className="nv-nav">
          <button type="button" onClick={() => aller(Math.max(0, i - 1))} disabled={i === 0} aria-label={t("Précédent")}>
            ←
          </button>
          <span>
            {String(i + 1).padStart(2, "0")} — 05
          </span>
          <button type="button" onClick={() => aller(Math.min(NOUVEAUTES.length - 1, i + 1))} disabled={i === NOUVEAUTES.length - 1} aria-label={t("Suivant")}>
            →
          </button>
        </div>
      </div>
    </div>
  );
}
