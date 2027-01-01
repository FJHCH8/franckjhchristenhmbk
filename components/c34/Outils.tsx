"use client";

/**
 * La page Outils : la grue en 8 bits dans son écran cathodique, puis les jeux sortis, Obaytar, Smevaydessi et
 * « Лагўар ебелатисган де? » (pochette vivante, « Jouer »), et le panneau d'avertissement FJHC à côté du titre de la page.
 * Les autres outils arrivent ensuite (la barre de chargement).
 * La version de /test (base = "/test") est celle qu'on personnalisera en premier ; elle montre la même chose tant qu'elle n'a pas son contenu.
 */
import { EcranGrue } from "@/components/Grue";
import { PanneauDanger } from "@/components/PanneauDanger";
import { useTraduire } from "@/components/Locale";
import { JEUX, Pochette } from "@/components/c34/Jeux";
import "./outils.css";

export function Outils({ base }: { base: string }) {
  const t = useTraduire();
  return (
    <section className={`c-page c-outils-page${base === "/test" ? " essai" : ""}`}>
      {/* la grue en 8 bits, dans son écran cathodique */}
      <EcranGrue className="c-ou-ecran" />
      {JEUX.map((jeu) => (
        <figure key={jeu.lien} className="c-ou-bientot c-ou-sorti">
          <figcaption>
            <b>{t("Disponible")}&nbsp;:</b>
            <span>{jeu.nom}</span>
            <em>{jeu.note}</em>
          </figcaption>
          <a className="c-ou-lien" href={jeu.lien} aria-label={`${t("Jouer")} · ${jeu.nom}`}>
            <Pochette jeu={jeu} />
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
        <h1>{t("Trois jeux sont sortis")}</h1>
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
