/**
 * Les pages qu'un code de secours peut ouvrir à un banni (mode édition, page « Codes de secours »).
 * Partagé par le serveur (proxy.ts, API) et les pages (pharmacie, mode édition).
 */
export const PAGES_SECOURS: { chemin: string; nom: string }[] = [
  { chemin: "/", nom: "Accueil" },
  { chemin: "/qui-suis-je", nom: "Qui suis-je" },
  { chemin: "/projets", nom: "Projets" },
  { chemin: "/pulpys", nom: "Pulpys Shop" },
  { chemin: "/etoiles", nom: "Étoiles" },
  { chemin: "/outils", nom: "Outils" },
  { chemin: "/bienvenue", nom: "Bienvenue" },
];
const CHEMINS = new Set(PAGES_SECOURS.map((p) => p.chemin));
export const estPageSecours = (c: unknown): c is string => typeof c === "string" && CHEMINS.has(c);

/** Vrai si l'adresse demandée fait partie des pages permises (« / » : l'accueil seul ; sinon la page et ses sous-pages). */
export function pageAutorisee(pages: string[], chemin: string) {
  return pages.some((p) => (p === "/" ? chemin === "/" : chemin === p || chemin.startsWith(`${p}/`)));
}

/** Les durées de validité d'un code de secours (0 : sans limite). */
export const DUREES_SECOURS: [string, string, number][] = [
  ["1h", "1 heure", 3600_000],
  ["24h", "24 heures", 24 * 3600_000],
  ["7j", "7 jours", 7 * 24 * 3600_000],
  ["30j", "30 jours", 30 * 24 * 3600_000],
  ["90j", "90 jours", 90 * 24 * 3600_000],
  ["sans", "Sans limite", 0],
];
