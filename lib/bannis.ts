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
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, put } from "@vercel/blob";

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
type Registre = Record<string, Dossier>;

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
const FICHIER = path.join(process.cwd(), ".data", "bannis.json");
const BLOB = "bannis.json";
const enLigne = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

/** Les registres partis de rien (aucun fichier trouvé) : leur écriture crée le fichier, elle n'en remplace jamais un. */
const neufs = new WeakSet<object>();
const neuf = <T extends object>(r: T) => (neufs.add(r), r);
// deux reprises au plus, et un délai : un stockage en panne ne fait pas attendre la page
process.env.VERCEL_BLOB_RETRIES ??= "2";
// (un vrai « abort » : sur un simple délai dépassé, le kit recommencerait)
const delai = (ms: number) => {
  const arret = new AbortController();
  setTimeout(() => arret.abort(), ms).unref?.();
  return arret.signal;
};

/** Le registre, ou une erreur si le stockage refuse : avant d'écrire, une panne ne doit pas passer pour un registre vide. */
async function charger(): Promise<Registre> {
  if (enLigne()) {
    const r = await get(BLOB, { access: "private", useCache: false, abortSignal: delai(6_000) });
    if (!r) return neuf({});
    if (r.statusCode !== 200 || !r.stream) throw new Error("registre illisible");
    return JSON.parse(await new Response(r.stream).text()) as Registre;
  }
  const lu = await readFile(FICHIER, "utf8").catch(() => null);
  return lu === null ? {} : (JSON.parse(lu) as Registre);
}
/** Stockage en panne : la dernière copie connue, sinon rien. */
const lire = () => charger().catch((): Registre => copie?.r ?? {});

async function ecrire(r: Registre) {
  if (enLigne()) {
    await put(BLOB, JSON.stringify(r), { access: "private", allowOverwrite: !neufs.has(r), addRandomSuffix: false, contentType: "application/json", abortSignal: delai(15_000) });
    neufs.delete(r);
    return;
  }
  await mkdir(path.dirname(FICHIER), { recursive: true });
  await writeFile(FICHIER, JSON.stringify(r));
}

let file: Promise<unknown> = Promise.resolve();
/** une copie en mémoire, pour proxy.ts (relue au plus toutes les 15 secondes, tenue à jour après chaque écriture) */
let copie: { t: number; r: Registre } | null = null;

function modifier<T>(fn: (r: Registre, maintenant: number) => T | Promise<T>): Promise<T> {
  const tache = file.then(async () => {
    const r = await charger();
    const sortie = await fn(r, Date.now());
    await ecrire(r);
    copie = { t: Date.now(), r };
    return sortie;
  });
  file = tache.catch(() => undefined);
  return tache;
}

/**
 * Un dossier (pour proxy.ts). frais : relu dans le registre (un banni : une levée en édition vaut tout de suite) ;
 * sinon la copie en mémoire, relue au plus toutes les 5 secondes (un visiteur levé, à chaque page).
 * proxy.ts a sa propre copie du module : ce que les routes d'API écrivent ne la met pas à jour.
 */
export async function lireDossier(numero: string, frais = false): Promise<Dossier | null> {
  if (!FORMAT_NUMERO.test(numero)) return null;
  const now = Date.now();
  if (frais || !copie || now - copie.t > 5_000) copie = { t: now, r: await lire() };
  return copie.r[numero] ?? null;
}

/** Tous les dossiers, du plus récent au plus ancien (mode édition). */
export async function tousLesDossiers(): Promise<(Dossier & { numero: string })[]> {
  const r = await lire();
  copie = { t: Date.now(), r };
  return Object.entries(r)
    .map(([numero, d]) => ({ numero, ...d }))
    .sort((a, b) => b.dernier - a.dernier);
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

/** Note une visite (compter = false : on ouvre seulement le dossier, la visite de la page de ban suivra). */
export function noterVisite(numero: string, deguise: boolean, cause: Cause = "android", compter = true): Promise<Dossier | null> {
  const tache = file.then(async () => {
    const r = await charger();
    const maintenant = Date.now();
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
    await ecrire(r);
    copie = { t: Date.now(), r };
    return d;
  });
  file = tache.catch(() => undefined);
  return tache;
}
