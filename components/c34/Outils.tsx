"use client";

/**
 * La page Outils. Pour l'instant : la grue en 8 bits dans son écran cathodique, « Bientôt disponible »,
 * et le panneau d'avertissement FJHC à côté du titre de la page. La version de /test (base = "/test") est celle qu'on personnalisera
 * en premier ; elle montre la même chose tant qu'elle n'a pas son contenu.
 */
import { EcranGrue } from "@/components/Grue";
import { PanneauDanger } from "@/components/PanneauDanger";
import { useTraduire } from "@/components/Locale";
import "./outils.css";

export function Outils({ base }: { base: string }) {
  const t = useTraduire();
  return (
    <section className={`c-page c-outils-page${base === "/test" ? " essai" : ""}`}>
      {/* la grue en 8 bits, dans son écran cathodique */}
      <EcranGrue className="c-ou-ecran" />
      <div className="c-ou-texte">
        <p className="c-ou-sur">
          <b>05</b>
          <span>{t("Outils")}</span>
          {/* le panneau d'avertissement FJHC, à côté du titre */}
          <PanneauDanger className="c-ou-signe" />
        </p>
        <h1>{t("Bientôt disponible")}</h1>
        <p className="c-ou-p">{t("Des outils pour vous aider à apprendre, à décider, à tout. Et même des mini-jeux.")}</p>
        <p className="c-ou-barre" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${i * 90}ms` }} />
          ))}
        </p>
      </div>
    </section>
  );
}
