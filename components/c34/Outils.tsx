"use client";

/**
 * La page Outils : la grue en 8 bits dans son écran cathodique, puis Obaytar, sorti (pochette, « Jouer »),
 * et le panneau d'avertissement FJHC à côté du titre de la page. Les autres outils arrivent ensuite (la barre de chargement).
 * La version de /test (base = "/test") est celle qu'on personnalisera en premier ; elle montre la même chose tant qu'elle n'a pas son contenu.
 */
import { EcranGrue } from "@/components/Grue";
import { PanneauDanger } from "@/components/PanneauDanger";
import { useTraduire } from "@/components/Locale";
import "./outils.css";

/** la version du jeu publiée (app/obaytar/jeu.html) */
const VERSION_OBAYTAR = "4.0";

export function Outils({ base }: { base: string }) {
  const t = useTraduire();
  return (
    <section className={`c-page c-outils-page${base === "/test" ? " essai" : ""}`}>
      {/* la grue en 8 bits, dans son écran cathodique */}
      <EcranGrue className="c-ou-ecran" />
      {/* juste sous la grue : le jeu, sorti ; la pochette et le bouton ouvrent le jeu en plein écran */}
      <figure className="c-ou-bientot c-ou-sorti">
        <figcaption>
          <b>{t("Disponible")}&nbsp;:</b>
          <span>Obaytar</span>
          <em>v{VERSION_OBAYTAR}</em>
        </figcaption>
        <a className="c-ou-pochette" href="/obaytar" aria-label={t("Jouer")}>
          <img src="/obaytar-pochette.webp" width={1280} height={720} alt={t("Pochette du jeu Obaytar : Gayel et Dzibsi sous la pluie")} loading="lazy" decoding="async" draggable={false} />
        </a>
        <a className="c-ou-jouer" href="/obaytar">
          <span aria-hidden="true">▶</span>
          {t("Jouer")}
        </a>
      </figure>
      <div className="c-ou-texte">
        <p className="c-ou-sur">
          <b>05</b>
          <span>{t("Outils")}</span>
          {/* le panneau d'avertissement FJHC, à côté du titre */}
          <PanneauDanger className="c-ou-signe" />
        </p>
        <h1>{t("Obaytar est sorti")}</h1>
        <p className="c-ou-p">{t("Un jeu de guerre en 8 bits, sur ordinateur comme sur téléphone. Les autres outils arrivent bientôt.")}</p>
        <p className="c-ou-barre" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${i * 90}ms` }} />
          ))}
        </p>
      </div>
    </section>
  );
}
