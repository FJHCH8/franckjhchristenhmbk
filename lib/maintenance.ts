/**
 * Maintenance du site. Jusqu'à l'ouverture, l'accueil montre Teodor et toutes les autres pages
 * (Projets, Qui suis-je, Étoiles, Édition, Tactique…) ramènent à l'accueil.
 * À l'heure d'ouverture, le site s'ouvre tout seul, sans nouvelle mise en ligne :
 * chaque visite regarde l'heure (côté serveur) et montre le nouveau site.
 */

/** L'ouverture : le 6 décembre 2026 à 18 h, heure de Paris (17 h UTC, heure d'hiver). */
export const OUVERTURE_SITE = Date.UTC(2026, 11, 6, 17, 0, 0);

/** Vrai tant que le site n'est pas encore ouvert. */
export function enMaintenance(maintenant = Date.now()) {
  return maintenant < OUVERTURE_SITE;
}
