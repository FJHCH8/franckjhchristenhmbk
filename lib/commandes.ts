/**
 * Le suivi des commandes de Pulpys Shop (partagé par le navigateur et le serveur, sans rien de Node).
 *
 * Quand on commande, le ticket reçoit un code de suivi de 12 chiffres (« 4821-5739-2046 ») : le numéro du ticket et
 * huit chiffres au hasard, et un mot de passe de 13 chiffres tiré au sort (« 7305-1948-26371 ») que le serveur ne
 * garde qu'en empreinte. (Les codes et mots de passe d'avant, en lettres, marchent toujours.) Il faut les deux
 * pour voir une commande : le code seul ne suffit plus (un code recopié ou deviné n'ouvre rien). Pas de compte.
 * Franck fait avancer chaque commande depuis le mode édition ; à chaque étape, l'acheteur est prévenu par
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
  /** ce qu'une carte cadeau a payé, en euros */
  carte?: number;
};

/** une carte cadeau, vue du mode édition (jamais son code : le site ne le connaît pas) */
export type CartePublique = { id: string; valeur: number; reste: number; bloquee: boolean; usages: { t: number; montant: number; numero: number }[] };

/** le code de suivi : « 4821-5739-2046 », 12 chiffres (le numéro du ticket, puis huit au hasard) ;
 *  ou l'ancien « 4821-K7QX » (lettres et chiffres sans ceux qui se confondent : 0/O, 1/I/L) */
export const FORMAT_CODE = /^(?:[0-9]{4}-[0-9]{4}-[0-9]{4}|[0-9]{4}-[A-HJKMNP-Z2-9]{4})$/;
export const LETTRES_CODE = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

/** le mot de passe du suivi : « 7305-1948-26371 », 13 chiffres ; ou l'ancien « R7M-4KQ » */
export const FORMAT_MDP = /^(?:[0-9]{4}-[0-9]{4}-[0-9]{5}|[A-HJKMNP-Z2-9]{3}-[A-HJKMNP-Z2-9]{3})$/;

/** le code d'une carte cadeau : « XXXX-XXXX-XXXX-XXXX », 16 signes sans ceux qui se confondent */
export const FORMAT_CARTE = /^[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/;
/** pendant la saisie (ou d'un collage) : en majuscules, un tiret tous les quatre signes */
export const saisieCarte = (v: string) => enPaquets(v.toUpperCase().replace(/[^0-9A-Z]/g, "").slice(0, 16), [4, 4, 4, 4]);

/** des chiffres en paquets (« 482157392046 » → « 4821-5739-2046 ») ; s'il en manque, le dernier paquet reste court */
export function enPaquets(chiffres: string, tailles: number[]) {
  const out: string[] = [];
  let k = 0;
  for (const n of tailles) {
    if (k >= chiffres.length) break;
    out.push(chiffres.slice(k, k + n));
    k += n;
  }
  return out.join("-");
}

export function normaliserMdp(v: string) {
  const s = v.toUpperCase().replace(/[^0-9A-Z]/g, "");
  if (/^[0-9]{13}$/.test(s)) return enPaquets(s, [4, 4, 5]);
  return s.length === 6 ? `${s.slice(0, 3)}-${s.slice(3)}` : v.toUpperCase().trim();
}

export function normaliserCode(v: string) {
  const s = v.toUpperCase().replace(/[^0-9A-Z]/g, "");
  if (/^[0-9]{12}$/.test(s)) return enPaquets(s, [4, 4, 4]);
  return s.length === 8 ? `${s.slice(0, 4)}-${s.slice(4)}` : v.toUpperCase().trim();
}

/** pendant la saisie : les tirets se posent d'eux-mêmes quand on ne tape que des chiffres */
export function saisieEnPaquets(v: string, tailles: number[]) {
  const s = v.toUpperCase().replace(/[^0-9A-Z]/g, "");
  if (!/^[0-9]*$/.test(s)) return v.toUpperCase();
  return enPaquets(s.slice(0, tailles.reduce((a, b) => a + b, 0)), tailles);
}

/** les commandes de cet appareil, gardées dans le navigateur (le code et la dernière étape vue) */
export const CLE_SUIVIS = "pulpys-suivis";
export type SuiviLocal = { code: string; vu: number; annulee?: boolean; mdp?: string };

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

export function ajouterSuivi(code: string, vu = 0, mdp?: string) {
  const avant = lireSuivis();
  const garde = mdp ?? avant.find((s) => s.code === code)?.mdp;
  const l = avant.filter((s) => s.code !== code);
  ecrireSuivis([{ code, vu, ...(garde ? { mdp: garde } : {}) }, ...l]);
}

export type ReponseSuivi = { commandes: SuiviPublic[]; inconnus: string[]; refuses: string[]; erreur?: string };

/** Demande l'état de ces commandes (code + mot de passe). Les deux voyagent dans le corps, jamais dans l'adresse. */
export async function demanderSuivis(l: { code: string; mdp?: string }[]): Promise<ReponseSuivi> {
  const r = await fetch("/api/commandes", {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action: "suivre", suivis: l.slice(0, 12).map((s) => ({ code: s.code, mdp: s.mdp ?? "" })) }),
  });
  const d = (await r.json().catch(() => ({}))) as Partial<ReponseSuivi>;
  return { commandes: d.commandes ?? [], inconnus: d.inconnus ?? [], refuses: d.refuses ?? [], erreur: r.ok ? undefined : d.erreur || "Requête refusée." };
}
