/**
 * Le suivi des commandes de Pulpys Shop (partagé par le navigateur et le serveur, sans rien de Node).
 *
 * Quand on commande, le ticket reçoit un code de suivi (« 4821-K7QX ») : le numéro du ticket et quatre lettres au
 * hasard, pour que personne ne devine la commande d'un autre. Avec ce code, n'importe qui suit sa commande, sans
 * compte. Franck fait avancer chaque commande depuis le mode édition ; à chaque étape, l'acheteur est prévenu par
 * une alerte la prochaine fois qu'il vient sur le site.
 */
export const ETAPES = ["En attente", "Reçue", "Payée", "En cours", "Prête", "Livrée"] as const;
export const ETAPES_AIDE = [
  "Le bon est prêt : il reste à envoyer l’e-mail « Commande ».",
  "Franck a reçu la commande. Les coordonnées du virement arrivent par e-mail.",
  "Le paiement est arrivé. Merci !",
  "Franck y travaille.",
  "C’est prêt : l’envoi part très bientôt.",
  "Livrée. Bonne découverte !",
] as const;
export const DERNIERE = ETAPES.length - 1;

/** ce que tout le monde voit d'une commande (avec son code) */
export type SuiviPublic = {
  code: string;
  numero: number;
  articles: string[];
  total: string;
  etape: number;
  annulee: boolean;
  /** l'heure de chaque étape franchie (journal[k] : l'étape k) */
  journal: number[];
};

/** « 4821-K7QX » (lettres et chiffres sans ceux qui se confondent : 0/O, 1/I/L) */
export const FORMAT_CODE = /^[0-9]{4}-[A-HJKMNP-Z2-9]{4}$/;
export const LETTRES_CODE = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function normaliserCode(v: string) {
  const s = v.toUpperCase().replace(/[^0-9A-Z]/g, "");
  return s.length === 8 ? `${s.slice(0, 4)}-${s.slice(4)}` : v.toUpperCase().trim();
}

/** les commandes de cet appareil, gardées dans le navigateur (le code et la dernière étape vue) */
export const CLE_SUIVIS = "pulpys-suivis";
export type SuiviLocal = { code: string; vu: number; annulee?: boolean };

export function lireSuivis(): SuiviLocal[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLE_SUIVIS) || "[]") as SuiviLocal[];
    return Array.isArray(v) ? v.filter((s) => s && typeof s.code === "string" && FORMAT_CODE.test(s.code)).slice(0, 12) : [];
  } catch {
    return [];
  }
}

export function ecrireSuivis(l: SuiviLocal[]) {
  try {
    localStorage.setItem(CLE_SUIVIS, JSON.stringify(l.slice(0, 12)));
  } catch {
    /* navigation privée */
  }
}

export function ajouterSuivi(code: string, vu = 0) {
  const l = lireSuivis().filter((s) => s.code !== code);
  ecrireSuivis([{ code, vu }, ...l]);
}
