/**
 * Le registre des bannis. Chaque visiteur banni reçoit un numéro de dossier (FJ-LLLL-N), gardé :
 *  — dans un cookie (fjhc-ban), posé par proxy.ts : tant qu'il existe, le visiteur reste banni, même s'il
 *    change de navigateur déguisé (mode ordinateur, autre user-agent) ;
 *  — dans le stockage du navigateur (localStorage) : s'il efface seulement ses cookies, le site remet le
 *    cookie et le renvoie sur la page de ban (components/Bannissement.tsx) ;
 *  — dans ce registre, sur le site (Vercel Blob en ligne, .data/bannis.json en local) : date de la première
 *    visite, de la dernière, nombre de tentatives, et si la dernière venait d'un appareil déguisé.
 * Rien d'autre n'est gardé (pas d'adresse IP).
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
 *  — ip      : l'adresse IP est dans la liste BAN_IPS (variable d'environnement sur Vercel, séparée par des virgules) ;
 *  — suspect : trop d'actions interdites coup sur coup (clic droit, copie, enregistrer, code source, outils de développement…) ;
 *  — clics   : trop de double-clics (ou double-tapes) coup sur coup ;
 *  — avis    : un avis client abusif (sanctionné par Franck en mode édition) : 7 jours ;
 *  — regles  : « connerie humaine » : le visiteur a refusé les lois du site (message de Teodor à l'entrée) ;
 *  — copie   : 5 tentatives de copier du texte ;
 *  — capture : une capture d'écran (photo ou vidéo) repérée par le navigateur (touche Impr. écran, raccourcis de capture) ;
 *  — espion  : trois pages introuvables (404) en 24 h : le visiteur fouille le site.
 * Tous les bans sont définitifs (seul Franck les lève, avec la pharmacie de la page de ban).
 * Les deux dernières sont repérées dans le navigateur (components/Bannissement.tsx) et posées par /api/bannis/signaler.
 */
export const CAUSES = { android: null, ip: null, suspect: null, clics: null, regles: null, copie: null, capture: null, avis: null, espion: null } as const;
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

export type Dossier = { premier: number; dernier: number; tentatives: number; deguise: boolean; cause?: Cause };
type Registre = Record<string, Dossier>;

/** Le registre ne grossit pas sans fin. */
const MAX = 50000;
const FICHIER = path.join(process.cwd(), ".data", "bannis.json");
const BLOB = "bannis.json";
const enLigne = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

async function lire(): Promise<Registre> {
  try {
    if (enLigne()) {
      const r = await get(BLOB, { access: "private", useCache: false });
      if (!r || r.statusCode !== 200 || !r.stream) return {};
      return JSON.parse(await new Response(r.stream).text()) as Registre;
    }
    return JSON.parse(await readFile(FICHIER, "utf8")) as Registre;
  } catch {
    return {};
  }
}

async function ecrire(r: Registre) {
  if (enLigne()) {
    await put(BLOB, JSON.stringify(r), { access: "private", allowOverwrite: true, addRandomSuffix: false, contentType: "application/json" });
    return;
  }
  await mkdir(path.dirname(FICHIER), { recursive: true });
  await writeFile(FICHIER, JSON.stringify(r));
}

let file: Promise<unknown> = Promise.resolve();

/** Note une visite (compter = false : on ouvre seulement le dossier, la visite de la page de ban suivra). */
export function noterVisite(numero: string, deguise: boolean, cause: Cause = "android", compter = true): Promise<Dossier | null> {
  const tache = file.then(async () => {
    const r = await lire();
    const maintenant = Date.now();
    let d = r[numero];
    if (!d) {
      if (Object.keys(r).length >= MAX) return null;
      d = r[numero] = { premier: maintenant, dernier: maintenant, tentatives: 0, deguise: false };
    }
    if (compter) d.tentatives += 1;
    d.dernier = maintenant;
    d.deguise = d.deguise || deguise;
    d.cause = cause;
    await ecrire(r);
    return d;
  });
  file = tache.catch(() => undefined);
  return tache;
}
