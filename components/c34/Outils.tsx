"use client";

/**
 * La page Outils. Pour l'instant : « Bientôt disponible », avec une clé à molette en pixels qui
 * se dessine puis serre un écrou. La version de /test (base = "/test") est celle qu'on personnalisera
 * en premier ; elle montre la même chose tant qu'elle n'a pas son contenu.
 */
import { useTraduire } from "@/components/Locale";
import "./outils.css";

/** la clé (grille de 12 × 12, chaque X est un carré de 2 × 2) */
const CLE = [".XX.........", "..XX........", "X..XX.......", "XX.XX.......", ".XXXXX......", "..XXXXX.....", "......XX....", ".......XX...", "........XX..", ".........XX.", "..........XX", "...........X"];
const CARRES = CLE.flatMap((l, r) => [...l].map((c, k) => (c === "X" ? [k, r] : null)).filter((x): x is [number, number] => !!x));

export function Outils({ base }: { base: string }) {
  const t = useTraduire();
  return (
    <section className={`c-page c-outils-page${base === "/test" ? " essai" : ""}`}>
      <div className="c-ou-scene">
        <svg className="c-ou-cle" viewBox="-2 -2 28 28" shapeRendering="crispEdges" aria-hidden="true">
          <g className="c-ou-ecrou">
            <path d="M18 18h6v2h-6zM18 22h6v2h-6zM16 20h2v2h-2zM24 20h2v2h-2z" />
          </g>
          <g className="c-ou-tourne">
            {CARRES.map(([x, y], i) => (
              <rect key={i} x={x * 2} y={y * 2} width="2" height="2" style={{ animationDelay: `${(x + y) * 28}ms` }} />
            ))}
          </g>
        </svg>
      </div>
      <div className="c-ou-texte">
        <p className="c-ou-sur">
          <b>05</b>
          <span>{t("Outils")}</span>
        </p>
        <h1>{t("Bientôt disponible")}</h1>
        <p className="c-ou-p">{t("Des outils pour faire, apprendre et comprendre arrivent ici.")}</p>
        <p className="c-ou-barre" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ animationDelay: `${i * 90}ms` }} />
          ))}
        </p>
      </div>
    </section>
  );
}
