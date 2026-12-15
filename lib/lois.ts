/**
 * Les lois du site : l'écran d'entrée (components/teodor/Entree.tsx) les fait accepter avant d'ouvrir le site,
 * et la tête de mort des paramètres (components/Parametres.tsx) les montre à tout moment.
 */
export const LOIS_SITE: [string, string][] = [
  ["Pas d’Android", "Le site est fermé aux téléphones et tablettes Android."],
  ["Pas d’ordinateur", "Le site est fermé aux ordinateurs (Spirit Security). Un accès se demande par e-mail."],
  ["Pas de copie", "Clic droit, copier, glisser une image, enregistrer, code source, outils de développement : interdits."],
  ["Pas de spam", "Pas de double-clics à la chaîne."],
  ["Pulpys Shop", "Les commandes suivent les conditions écrites dans le panier."],
  ["Pas d’espionnage", "Trois pages introuvables en 24 heures : banni pour espionnage."],
  ["Les cookies", "Le site garde votre accord, votre langue, votre panier et, en cas de ban, votre dossier. Ni publicité, ni mesure d’audience."],
  ["Ces lois", "Les refuser, c’est être banni."],
  ["Les bans", "Tous les bans sont définitifs."],
];
