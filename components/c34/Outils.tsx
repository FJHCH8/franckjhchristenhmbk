"use client";

/**
 * La page Outils : la grue en 8 bits dans son écran cathodique, puis les deux jeux sortis, Obaytar et Smevaydessi
 * (pochette vivante, « Jouer »), et le panneau d'avertissement FJHC à côté du titre de la page.
 * Les autres outils arrivent ensuite (la barre de chargement).
 * La version de /test (base = "/test") est celle qu'on personnalisera en premier ; elle montre la même chose tant qu'elle n'a pas son contenu.
 */
import { EcranGrue } from "@/components/Grue";
import { PanneauDanger } from "@/components/PanneauDanger";
import { useTraduire } from "@/components/Locale";
import "./outils.css";

/** la version du jeu publiée (app/obaytar/jeu.html) */
const VERSION_OBAYTAR = "6.5";

/** les jeux sortis : la pochette et le bouton ouvrent chacun en plein écran */
const JEUX = [
  {
    nom: "Obaytar",
    note: `v${VERSION_OBAYTAR}`,
    lien: "/obaytar",
    image: "/obaytar-pochette.webp",
    description: "Pochette du jeu Obaytar : Gayel et Zhepsi sous la pluie",
    texte: "Un jeu de guerre en 8 bits, sur ordinateur comme sur téléphone.",
    ciel: "pluie",
    autre: null,
  },
  {
    nom: "Smevaydessi",
    note: "Quiz",
    lien: "/smevaydessi",
    image: "/smevaydessi-pochette.webp",
    description: "Pochette de Smevaydessi : Pibo devant le château du roi",
    texte: "Onze collections de quiz et un quiz du jour, au château du roi.",
    ciel: "etoiles",
    autre: { nom: "Quiz du jour", lien: "/smevaydessi?jour" },
  },
] as const;

/** la place des étincelles de la pochette de Smevaydessi : sur les drapeaux, les flèches et la fontaine */
const ETINCELLES: [number, number][] = [[14, 5], [32, 4], [42, 14], [57, 14], [71, 24], [48, 18], [47, 37], [8, 84], [27, 76], [80, 52]];

export function Outils({ base }: { base: string }) {
  const t = useTraduire();
  return (
    <section className={`c-page c-outils-page${base === "/test" ? " essai" : ""}`}>
      {/* la grue en 8 bits, dans son écran cathodique */}
      <EcranGrue className="c-ou-ecran" />
      {JEUX.map((jeu) => (
        <figure key={jeu.lien} className={`c-ou-bientot c-ou-sorti c-ou-${jeu.ciel}`}>
          <figcaption>
            <b>{t("Disponible")}&nbsp;:</b>
            <span>{jeu.nom}</span>
            <em>{jeu.note}</em>
          </figcaption>
          <a className="c-ou-pochette" href={jeu.lien} aria-label={`${t("Jouer")} · ${jeu.nom}`}>
            <span className="c-ou-cadre">
              <img src={jeu.image} width={1280} height={720} alt={t(jeu.description)} loading="lazy" decoding="async" draggable={false} />
            </span>
            {jeu.ciel === "etoiles"
              ? ETINCELLES.map(([x, y], i) => <i key={i} aria-hidden="true" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i * 0.73) % 4.2}s` }} />)
              : null}
          </a>
          <p className="c-ou-dit">{t(jeu.texte)}</p>
          <div className="c-ou-boutons">
            <a className="c-ou-jouer" href={jeu.lien}>
              <span aria-hidden="true">▶</span>
              {t("Jouer")}
            </a>
            {jeu.autre ? (
              <a className="c-ou-jouer c-ou-jour" href={jeu.autre.lien}>
                {t(jeu.autre.nom)}
              </a>
            ) : null}
          </div>
        </figure>
      ))}
      <div className="c-ou-texte">
        <p className="c-ou-sur">
          <b>05</b>
          <span>{t("Outils")}</span>
          {/* le panneau d'avertissement FJHC, à côté du titre */}
          <PanneauDanger className="c-ou-signe" />
        </p>
        <h1>{t("Deux jeux sont sortis")}</h1>
        <p className="c-ou-p">{t("Les autres outils arrivent bientôt.")}</p>
        <p className="c-ou-barre" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${i * 90}ms` }} />
          ))}
        </p>
      </div>
    </section>
  );
}
