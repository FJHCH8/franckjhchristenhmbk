/**
 * Le registre des bannis. Chaque visiteur banni reçoit un numéro de dossier (FJ-LLLL-N), gardé :
 *  — dans un cookie (fjhc-ban), posé par proxy.ts : tant qu'il existe, le visiteur reste banni, même s'il
 *    change de navigateur déguisé (mode ordinateur, autre user-agent) ;
 *  — dans le stockage du navigateur (localStorage) : s'il efface seulement ses cookies, le site remet le
 *    cookie et le renvoie sur la page de ban (components/Bannissement.tsx) ;
 *  — dans ce registre, sur le site (Vercel Blob en ligne, .data/bannis.json en local) : date de la première
 *    visite, de la dernière, nombre de tentatives, et si la dernière venait d'un appareil déguisé.
 * Rien d'autre n'est gardé (pas d'adresse IP).
 * Un ban levé (pharmacie de la page de ban, ou mode édition) ne supprime pas le dossier : il est marqué levé et
 * gardé. Seul Franck supprime un dossier, en mode édition (page « Bans »), où il choisit aussi la sanction : motif,
 * durée, message personnalisé, levée.
 *
 * Une copie du registre reste en mémoire (lib/registre.ts). Une décision de Franck (lever, rebannir, changer le motif,
 * la durée ou le message) vaut tout de suite sur le serveur qui l'écrit, et 60 secondes après au plus tard sur les
 * autres, dont le garde (proxy.ts) ; le mode édition, lui, relit toujours. La levée avec le code (pharmacie) n'attend
 * pas : son cookie est signé. Stockage en panne : la dernière copie connue sert, et rien n'est écrit.
 */
import { Registre } from "@/lib/registre";

export const COOKIE_BAN = "fjhc-ban";
/** La cause du ban et, pour un ban à durée, sa fin : « android », « ip », « suspect.1796… », « clics.1796… ». */
export const COOKIE_CAUSE = "fjhc-ban-cause";

/**
 * Les causes de ban, et combien de temps chacune dure (null : tant que la cause est là, ou définitif).
 *  — android : le téléphone est un Android (proxy.ts) ;
 *  — ordinateur : le site est fermé aux ordinateurs (Spirit Security, lib/ordinateur.ts, proxy.ts) : la page de ban
 *               devient la page Spirit Security, où l'on demande un accès et où l'on se connecte ;
 *  — ip      : l'adresse IP est dans la liste BAN_IPS (variable d'environnement sur Vercel, séparée par des virgules) ;
 *  — suspect : trop d'actions interdites coup sur coup (clic droit, copie, enregistrer, code source, outils de développement…) ;
 *  — clics   : trop de double-clics (ou double-tapes) coup sur coup ;
 *  — avis    : un avis client abusif (sanctionné par Franck en mode édition) : 7 jours ;
 *  — regles  : « connerie humaine » : le visiteur a refusé les lois du site (message de Teodor à l'entrée) ;
 *  — copie   : 5 tentatives de copier du texte ;
 *  — capture : une capture d'écran (photo ou vidéo) repérée par le navigateur (touche Impr. écran, raccourcis de capture) ;
 *  — espion  : trois pages introuvables (404) en 24 h : le visiteur fouille le site ;
 *  — piratage : une tentative de forcer le site (codes faux en série, cookie de session fabriqué, adresse
 *               d'administration sondée) : posé par le serveur seul (lib/edit/condamner.ts, proxy.ts).
 * Tous les bans sont définitifs (seul Franck les lève, avec la pharmacie de la page de ban).
 * Les deux dernières sont repérées dans le navigateur (components/Bannissement.tsx) et posées par /api/bannis/signaler.
 */
export const CAUSES = { android: null, ordinateur: null, ip: null, suspect: null, clics: null, regles: null, copie: null, capture: null, avis: null, espion: null, piratage: null } as const;
export type Cause = keyof typeof CAUSES;
export const estCause = (c: unknown): c is Cause => typeof c === "string" && c in CAUSES;
/** Les causes que le navigateur peut signaler lui-même. */
export const CAUSES_SIGNALEES: Cause[] = ["android", "suspect", "clics", "regles", "copie", "capture", "avis", "espion"];
export const COOKIE_TENTATIVES = "fjhc-ban-n";
export const CLE_BAN = "fjhc-ban";

/**
 * Le format d'un numéro de dossier : FJ-LLLL-N, quatre lettres (sans I ni O) puis un nombre de 1 à 99
 * (les anciens numéros, jusqu'à 999, restent valables).
 * La page l'écrit en Tavissiv : les lettres dans l'écriture Tavissiv, le nombre avec les chiffres de Franck.
 */
export const FORMAT_NUMERO = /^FJ-[A-HJ-NP-Z]{4}-[1-9][0-9]{0,2}$/;
const LETTRES = "ABCDEFGHJKLMNPQRSTUVWXYZ";

export function nouveauNumero() {
  const o = crypto.getRandomValues(new Uint16Array(5));
  const l = Array.from(o.slice(0, 4), (x) => LETTRES[x % LETTRES.length]).join("");
  // de 1 à 99 : au plus deux signes avec les chiffres de Franck (au-delà, les centaines s'alignent et débordent)
  return `FJ-${l}-${(o[4]! % 99) + 1}`;
}

/** Ce qui est arrivé au dossier : ouvert, levé (pharmacie, édition, fin de la durée), modifié, rebanni. */
export type Evenement = { t: number; a: "ouvert" | "pharmacie" | "edition" | "modifie" | "rebanni" | "piratage" | "secours" | "intrusion" };
/**
 * Un dossier. Il n'est jamais effacé par une levée : seul Franck le supprime, en mode édition.
 *  — statut : « actif » (par défaut) ou « leve » ;
 *  — fin : la fin du ban (0 ou absent : définitif) ; passée, le ban est levé de lui-même ;
 *  — motif : la cause choisie par Franck (sinon, celle du ban) ; message : son mot, montré sur la page de ban ;
 *  — rebanni : quand Franck a rebanni un dossier levé (le visiteur porte encore son n° dans fjhc-gracie).
 */
export type Dossier = {
  premier: number;
  dernier: number;
  tentatives: number;
  deguise: boolean;
  cause?: Cause;
  statut?: "actif" | "leve";
  leveLe?: number;
  levePar?: "pharmacie" | "edition";
  fin?: number;
  motif?: Cause;
  message?: string;
  rebanni?: number;
  histoire?: Evenement[];
  /** les tentatives de forcer la pharmacie (codes de secours faux en série) */
  piratage?: number;
};
type Dossiers = Record<string, Dossier>;

/** Le cookie lisible posé à la levée : le n° du dossier levé. Le garde du navigateur efface alors sa copie du ban. */
export const COOKIE_GRACIE = "fjhc-gracie";
export const MESSAGE_MAX = 280;

/** Vrai si le ban de ce dossier ne tient plus : levé, ou sa durée est passée. */
export const estLeve = (d: Dossier | null | undefined, maintenant = Date.now()) => !!d && (d.statut === "leve" || (!!d.fin && d.fin <= maintenant));
const noter = (d: Dossier, a: Evenement["a"], t = Date.now()) => {
  d.histoire = [...(d.histoire ?? []), { t, a }].slice(-12);
};

/** Le registre ne grossit pas sans fin. */
const MAX = 50000;
/** L'âge accepté d'une copie : pour le garde et la page de ban ; avant de décider d'un nouveau ban. */
const AGE = 60_000;
const AGE_DECISION = 5_000;
/** La page de ban rechargée : une seule écriture par demi-heure et par dossier, les autres visites sont comptées ici. */
const CALME = 30 * 60_000;

type Compte = { n: number; t: number };
type Memoire = { registre: Registre<Dossiers>; visites: Map<string, Compte>; ouverts: Map<string, Compte>; tous?: Compte };
// globalThis : chaque route a sa copie du module, la mémoire doit être la même pour toutes
const M: Memoire = ((globalThis as { __fjhcBannis?: Memoire }).__fjhcBannis ??= {
  registre: new Registre<Dossiers>("bannis.json", () => ({})),
  visites: new Map(),
  ouverts: new Map(),
});

/** Une table en mémoire ne grossit pas sans fin non plus : la plus vieille ligne part. */
function poser<T>(ou: Map<string, T>, k: string, v: T) {
  if (!ou.has(k) && ou.size >= 5_000) ou.delete(ou.keys().next().value!);
  ou.set(k, v);
}

/** Change le registre ; les visites comptées en mémoire partent avec. */
async function modifier<T>(fn: (r: Dossiers, maintenant: number) => T): Promise<T> {
  let partis: [string, Compte][] = [];
  const sortie = await M.registre.modifier((r, maintenant) => {
    partis = [...M.visites];
    for (const [numero, { n, t }] of partis) {
      const d = r[numero];
      if (!d) continue;
      d.tentatives += n;
      d.dernier = Math.max(d.dernier, t);
    }
    return fn(r, maintenant);
  });
  for (const [numero, x] of partis) {
    const reste = (M.visites.get(numero)?.n ?? 0) - x.n;
    if (reste > 0) M.visites.get(numero)!.n = reste;
    else M.visites.delete(numero);
  }
  return sortie;
}

/**
 * Un dossier, dans la copie en mémoire (proxy.ts, à chaque page d'un banni ou d'un visiteur levé). frais : avant de
 * décider d'un nouveau ban, une copie de 5 secondes au plus (un script qui insiste ne fait pas une lecture par appel).
 * Stockage en panne : la dernière copie, ou une erreur s'il n'y en a pas.
 */
export async function lireDossier(numero: string, frais = false): Promise<Dossier | null> {
  if (!FORMAT_NUMERO.test(numero)) return null;
  const d = (await M.registre.lire(frais ? AGE_DECISION : AGE))[numero];
  return d ? { ...d, tentatives: d.tentatives + (M.visites.get(numero)?.n ?? 0) } : null;
}

/** Tous les dossiers, du plus récent au plus ancien (mode édition : toujours relus). */
export async function tousLesDossiers(): Promise<(Dossier & { numero: string })[]> {
  return Object.entries(await M.registre.lire(0))
    .map(([numero, d]) => ({ numero, ...d, tentatives: d.tentatives + (M.visites.get(numero)?.n ?? 0) }))
    .sort((a, b) => b.dernier - a.dernier);
}

/**
 * Vrai si ce réseau a déjà ouvert douze dossiers en une heure, ou tous les réseaux ensemble soixante (sur ce serveur) :
 * un script, qui ferait deux écritures par appel. Son ban tient alors par ses cookies, son sceau et sa marque (envoyée
 * avec les autres, lib/sanctions.ts), sans que le registre des dossiers soit touché.
 */
export function tropDeDossiers(reseau: string, maintenant = Date.now()) {
  const un = (x?: Compte): Compte => (x && maintenant - x.t < 3_600_000 ? { n: x.n + 1, t: x.t } : { n: 1, t: maintenant });
  const lui = un(M.ouverts.get(reseau));
  poser(M.ouverts, reseau, lui);
  if (lui.n > 12) return true;
  M.tous = un(M.tous);
  return M.tous.n > 60;
}

/** La levée : le dossier reste, marqué levé (par la pharmacie ou en édition). */
export function leverDossier(numero: string, par: "pharmacie" | "edition"): Promise<Dossier | null> {
  if (!FORMAT_NUMERO.test(numero)) return Promise.resolve(null);
  return modifier((r, now) => {
    const d = r[numero];
    if (!d) return null;
    d.statut = "leve";
    d.leveLe = now;
    d.levePar = par;
    delete d.rebanni;
    noter(d, par, now);
    return d;
  });
}

/**
 * Franck change la sanction : motif, durée (en ms à partir de maintenant ; 0 : définitive ; undefined : inchangée),
 * message. Un dossier levé redevient actif (rebanni).
 */
export function sanctionner(numero: string, choix: { motif?: Cause; duree?: number; message?: string }): Promise<Dossier | null> {
  if (!FORMAT_NUMERO.test(numero)) return Promise.resolve(null);
  return modifier((r, now) => {
    const d = r[numero];
    if (!d) return null;
    if (choix.motif) d.motif = choix.motif;
    if (choix.duree !== undefined) d.fin = choix.duree > 0 ? now + choix.duree : 0;
    if (choix.message !== undefined) d.message = choix.message.slice(0, MESSAGE_MAX) || undefined;
    if (estLeve(d, now)) {
      d.statut = "actif";
      d.rebanni = now;
      delete d.leveLe;
      delete d.levePar;
      // une durée déjà passée : le ban repart définitif
      if (d.fin && d.fin <= now) d.fin = 0;
      noter(d, "rebanni", now);
    } else noter(d, "modifie", now);
    return d;
  });
}

/**
 * Note un événement dans le dossier : une tentative de piratage, une entrée avec un code de secours, une session
 * de secours bannie (page interdite, deux fois).
 */
export function noterEvenement(numero: string, a: "piratage" | "secours" | "intrusion"): Promise<Dossier | null> {
  if (!FORMAT_NUMERO.test(numero)) return Promise.resolve(null);
  return modifier((r, now) => {
    const d = r[numero];
    if (!d) return null;
    if (a === "piratage") d.piratage = (d.piratage ?? 0) + 1;
    noter(d, a, now);
    return d;
  });
}

/** Seul Franck supprime un dossier (mode édition). */
export function supprimerDossier(numero: string): Promise<boolean> {
  return modifier((r) => {
    if (!r[numero]) return false;
    delete r[numero];
    return true;
  });
}

/**
 * Note une visite (compter = false : on ouvre seulement le dossier, la visite de la page de ban suivra). Un dossier déjà
 * à jour n'est pas réécrit : la visite est comptée en mémoire et part avec l'écriture suivante.
 */
export async function noterVisite(numero: string, deguise: boolean, cause: Cause = "android", compter = true): Promise<Dossier | null> {
  const vu = await lireDossier(numero).catch(() => null);
  // (la première visite, elle, s'écrit toujours)
  const aJour = !!vu && Date.now() - vu.dernier < CALME && (vu.deguise || !deguise) && (!!vu.motif || vu.cause === cause);
  if (aJour && !compter) return vu;
  if (aJour && vu.tentatives > 0) {
    poser(M.visites, numero, { n: (M.visites.get(numero)?.n ?? 0) + 1, t: Date.now() });
    return { ...vu, tentatives: vu.tentatives + 1 };
  }
  return modifier((r, maintenant) => {
    let d = r[numero];
    if (!d) {
      if (Object.keys(r).length >= MAX) return null;
      d = r[numero] = { premier: maintenant, dernier: maintenant, tentatives: 0, deguise: false, statut: "actif" };
      noter(d, "ouvert", maintenant);
    }
    if (compter) d.tentatives += 1;
    d.dernier = maintenant;
    d.deguise = d.deguise || deguise;
    // la cause choisie par Franck ne bouge plus
    if (!d.motif) d.cause = cause;
    return d;
  });
}
