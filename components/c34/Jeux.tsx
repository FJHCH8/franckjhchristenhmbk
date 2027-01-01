"use client";

/**
 * Les jeux du site, Obaytar et Smevaydessi : une seule liste, une seule pochette vivante,
 * pour la page Outils, la page Bienvenue, la constellation et la recherche.
 */
import { Icone } from "@/components/Icone";
import { useTraduire } from "@/components/Locale";
import "./jeux.css";

/** la version du jeu publiée (app/obaytar/jeu.html) */
const VERSION_OBAYTAR = "6.5.1";

export const JEUX = [
  {
    id: "obaytar",
    nom: "Obaytar",
    note: `v${VERSION_OBAYTAR}`,
    lien: "/obaytar",
    image: "/obaytar-pochette.webp",
    description: "Pochette du jeu Obaytar : Gayel et Zhepsi sous la pluie",
    texte: "Un jeu de guerre en 8 bits, sur ordinateur comme sur téléphone.",
    ciel: "pluie",
    /** son étoile dans la constellation */
    etoile: 5,
    autre: null,
  },
  {
    id: "smevaydessi",
    nom: "Smevaydessi",
    note: "Quiz",
    lien: "/smevaydessi",
    image: "/smevaydessi-pochette.webp",
    description: "Pochette de Smevaydessi : Pibo devant le château du roi",
    texte: "Des quiz, des mini-jeux et un quiz du jour, au château du roi.",
    ciel: "etoiles",
    etoile: 7,
    autre: { nom: "Quiz du jour", lien: "/smevaydessi?jour" },
  },
] as const;
export type Jeu = (typeof JEUX)[number];

/** la place des étincelles de la pochette de Smevaydessi : sur les drapeaux, les flèches et la fontaine */
const ETINCELLES: [number, number][] = [[14, 5], [32, 4], [42, 14], [57, 14], [71, 24], [48, 18], [47, 37], [8, 84], [27, 76], [80, 52]];

/** La pochette : l'image glisse dans son cadre, la pluie tombe sur Obaytar, l'or brille sur le château. */
export function Pochette({ jeu }: { jeu: Jeu }) {
  const t = useTraduire();
  return (
    <span className={`c-pochette ${jeu.ciel}`}>
      <span className="c-pochette-cadre">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={jeu.image} width={1280} height={720} alt={t(jeu.description)} loading="lazy" decoding="async" draggable={false} />
      </span>
      {jeu.ciel === "etoiles"
        ? ETINCELLES.map(([x, y], i) => <i key={i} aria-hidden="true" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.73) % 4.2}s` }} />)
        : null}
    </span>
  );
}

/** Les deux jeux, l'un sous l'autre : la pochette entière est le bouton. */
export function JeuxTuiles() {
  const t = useTraduire();
  return (
    <div className="c-jx">
      {JEUX.map((jeu) => (
        <a key={jeu.id} className="c-jx-tuile" href={jeu.lien} aria-label={`${t("Jouer")} · ${jeu.nom}`}>
          <Pochette jeu={jeu} />
          <span className="c-jx-bas">
            <b>{jeu.nom}</b>
            <span className="c-jx-va">
              {t("Jouer")}
              <Icone nom="arrow_forward" />
            </span>
            <small>{t(jeu.texte)}</small>
          </span>
        </a>
      ))}
    </div>
  );
}
