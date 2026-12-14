/**
 * Les vignettes du Pulpys Store : l'icône 8 bits de l'article, immobile, dans un cadre carré noir avec ses quatre
 * coins de visée. C'est la page qui s'anime (la rubrique qui se déplie, la fiche qui s'ouvre), jamais l'icône.
 *
 * Icônes : Pixelarticons (licence MIT, github.com/halfmage/pixelarticons), la bibliothèque pixel du site
 * (components/Icone.tsx). Grille de 24 × 24 : on les affiche à 24, 48, 96, 120 ou 144 px pour que chaque pixel
 * tombe juste.
 */

/** la boutique prend les polices du site (pixel pour les titres, mono pour le texte) : ce n'est plus qu'une classe */
export const policeBoutique = { variable: "ps-police" };

/** une icône par article, et une par service */
export const PIXELS: Record<string, string[]> = {
  // une lettre : l'enveloppe
  lettre: [
    "M6 8h2v2H6zm2 2h2v2H8zm10-2h-2v2h2zm-2 2h-2v2h2zm-6 2h4v2h-4zM2 6h2v12H2zm18 0h2v12h-2zM4 4h16v2H4zm0 14h16v2H4z",
  ],
  // un audio : le micro
  audio: [
    "M10 2h4v2h-4zM8 4h2v10H8zm2 10h4v2h-4zm4-10h2v10h-2zM4 10h2v6H4zm2 6h2v2H6zm2 2h8v2H8zm8-2h2v2h-2zm2-6h2v6h-2zm-7 10h2v2h-2z",
  ],
  // une vidéo : la caméra
  video: [
    "M20 17V7h2v10zm-2-2V9h2v6zM2 7h2v10H2zm14 0h2v10h-2zM4 5h12v2H4zm0 12h12v2H4z",
  ],
  // un autographe : la plume
  autographe: [
    "M2 20h2v2H2zm6-2h6v2H8zm-2-2h2v2H6zm-2 2h2v2H4zm4-4h2v2H8zm2-2h2v2h-2zm2-2h2v2h-2zm2-2h2v2h-2zm0 8h2v2h-2zm2-2h2v2h-2zm2-2h2v2h-2zm2-6h2v6h-2zm-2-2h2v2h-2zM4 10h2v6H4zm2-2h2v2H6zm2-2h2v2H8zm2-2h2v2h-2zm2-2h6v2h-6z",
  ],
  // une discussion : la bulle
  discussion: [
    "M20 2H4v2h16zm0 14H6v2h14zm2-12h-2v12h2zM4 4H2v18h2zm2 14H4v2h2zm0-6h4v2H6zm0-4h8v2H6z",
  ],
  // un coaching : le maître au tableau
  coaching: [
    "M3 2h4v4H3zM2 8h12v2H2zm7-4h11v2H9zm1 10h10v2H10z",
    "M2 9h6v7H2zm0 7h2v4H2zm4 0h2v4H6zM20 6h2v8h-2z",
  ],
  // un document : la feuille écrite
  document: [
    "M6 4H4v16h2zm10-2H6v2h10zm4 4h-2v14h2zm-2 14H6v2h12zM16 4h2v2h-2zm-4 0h2v6h-2z",
    "M12 8h6v2h-6zm-4 8h8v2H8zm0-4h8v2H8zm0-4h2v2H8z",
  ],
  // une langue construite : les deux écritures
  conlang: [
    "M7 2h4v2H7zM2 5h14v2H2zm9 2h2v2h-2zM9 9h2v2H9zm-2 2h2v2H7zM5 9h2v2H5zm4 4h2v2H9zm-4 0h2v2H5zm8 2h2v7h-2zm2-2h5v2h-5zm5 2h2v7h-2zm-5 2h5v2h-5z",
  ],
  // un site : l'écran
  site: [
    "M4 2h16v2H4zm0 14h16v2H4zM2 4h2v12H2zm18 0h2v12h-2zm-9 14h2v2h-2zm-3 2h8v2H8z",
  ],
  // un montage : le clap
  montage: [
    "M4 3h16v2H4zm0 6h16v2H4zM2 5h2v14H2zm18 0h2v14h-2zM4 19h16v2H4zM18 7h-2v2h2zm-8 0H8v2h2zm6-2h-2v2h2zM8 5H6v2h2z",
  ],
  // l'étiquette discrète : l'étiquette
  dlc: [
    "M16 22h-4v-2h4v2Zm-4-2h-2v-2h2v2Zm6 0h-2v-2h2v2Zm-8-2H8v-2h2v2Zm10 0h-2v-2h2v2ZM8 16H6v-2h2v2Zm14 0h-2v-4h2v4ZM6 14H4v-2h2v2Zm-2-2H2V4h2v8Zm16 0h-2v-2h2v2Zm-2-2h-2V8h2v2ZM8 8H6V6h2v2Zm8 0h-2V6h2v2Zm-2-2h-2V4h2v2Zm-2-2H4V2h8v2Z",
  ],
  // les services : l'étoile (les avis), le camion (le suivi), le parchemin (les conditions)
  avis: [
    "M5 20H8V22H3V16H5V20ZM21 22H16V20H19V16H21V22ZM10 20H8V18H10V20ZM16 20H14V18H16V20ZM14 18H10V16H14V18ZM7 16H5V13H7V16ZM19 16H17V13H19V16ZM5 13H3V11H5V13ZM21 13H19V11H21V13ZM9 9H3V11H1V7H9V9ZM23 11H21V9H15V7H23V11ZM11 7H9V3H11V7ZM15 7H13V3H15V7ZM13 3H11V1H13V3Z",
  ],
  suivi: [
    "M2 4h12v2H2zM0 16h4v2H0zm10 0h4v2h-4zm12-4h2v6h-2zm-8-6h2v12h-2zM0 6h2v10H0zm20 4h2v2h-2z",
    "M14 8h6v2h-6zM4 14h6v2H4zm10 0h6v2h-6zM4 16h2v2H4zm10 0h2v2h-2zM4 18h6v2H4zm10 0h6v2h-6zm-6-2h2v2H8zm10 0h4v2h-4z",
  ],
  conditions: [
    "M16 19h2v2H4v-2h10v-2h2v2ZM6 15h8v2H4v2H2v-4h2V5h2v10ZM20 5h2v6h-2v8h-2V5H6V3h14v2Z",
  ],
};

/** l'icône seule, nette (pas d'anticrénelage : un pixel reste un carré) */
export function Pixel({ nom, className }: { nom: string; className?: string }) {
  const d = PIXELS[nom];
  if (!d) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      className={["px", className].filter(Boolean).join(" ")}
      fill="currentColor"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      {d.map((p, i) => (
        <path key={i} d={p} />
      ))}
    </svg>
  );
}

/** `grand` : l'icône de la fiche, sans cadre */
export function Vignette({
  id,
  className,
  grand,
}: {
  id: string;
  className?: string;
  grand?: boolean;
}) {
  return (
    <span
      className={["ps-vign", grand ? "grand" : "", className]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      <Pixel nom={id} />
    </span>
  );
}
