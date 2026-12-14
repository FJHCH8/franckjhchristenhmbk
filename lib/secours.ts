/**
 * Les codes de secours. Franck les crée en mode édition (page « Codes de secours ») et les donne à qui il veut :
 * un identifiant et un mot de passe, choisis par lui ou tirés au hasard, valables un temps choisi, qui ouvrent à un
 * banni une ou plusieurs pages du site (les autres restent fermées, les règles restent les mêmes).
 *
 * Sécurité :
 *  — le mot de passe n'est jamais gardé : seulement son empreinte scrypt, avec un sel à lui ;
 *  — la vérification prend le même temps qu'un identifiant existe ou non (une empreinte factice est calculée) ;
 *  — l'entrée pose un laissez-passer signé (HMAC SHA-256, EDIT_SESSION_SECRET), httpOnly, lié au n° de dossier du
 *    banni et à la version du mot de passe : changer le mot de passe, désactiver ou supprimer le code, ou le laisser
 *    expirer ferme aussitôt l'accès (proxy.ts relit le registre au plus toutes les 5 secondes) ;
 *  — les essais sont comptés par adresse et par identifiant (app/api/bannis/secours) ; les séries de faux sont
 *    condamnées.
 * En ligne : Vercel Blob (secours.json) ; en local : .data/secours.json.
 */
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, put } from "@vercel/blob";
import { estPageSecours } from "@/lib/pagesSecours";

export const COOKIE_PASSE = "fjhc-passe";
/** Un laissez-passer sans fin de validité dure 30 jours : il suffit d'entrer à nouveau. */
const PASSE_MAX = 30 * 24 * 3600_000;

export type Code = {
  id: string;
  identifiant: string;
  nom: string;
  hash: string;
  sel: string;
  pages: string[];
  creeLe: number;
  /** 0 : sans limite */
  expire: number;
  actif: boolean;
  utilisations: number;
  dernier: number;
  echecs: number;
};
type Registre = Record<string, Code>;

const FICHIER = path.join(process.cwd(), ".data", "secours.json");
const BLOB = "secours.json";
const MAX = 500;
const enLigne = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const secret = () => process.env.EDIT_SESSION_SECRET?.trim() || "";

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

let copie: { t: number; r: Registre } | null = null;
let file: Promise<unknown> = Promise.resolve();
function modifier<T>(fn: (r: Registre, now: number) => T): Promise<T> {
  const tache = file.then(async () => {
    const r = await lire();
    const sortie = fn(r, Date.now());
    await ecrire(r);
    copie = { t: Date.now(), r };
    return sortie;
  });
  file = tache.catch(() => undefined);
  return tache;
}
async function registre(frais = false) {
  const now = Date.now();
  if (frais || !copie || now - copie.t > 5_000) copie = { t: now, r: await lire() };
  return copie.r;
}

/* ---------------- les mots de passe ---------------- */

const empreinte = (motdepasse: string, sel: string) => scryptSync(motdepasse.normalize("NFC"), Buffer.from(sel, "base64url"), 32, { N: 16384, r: 8, p: 1 }).toString("base64url");
const FACTICE = { sel: randomBytes(16).toString("base64url"), hash: "" };

/** Sans I, O, 0, 1, l : rien à confondre quand on recopie. */
const SIGNES = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
const LETTRES = "abcdefghjkmnpqrstuvwxyz";
function tirer(alphabet: string, n: number) {
  const o = randomBytes(n * 2);
  let s = "";
  for (let i = 0; i < n; i++) s += alphabet[o.readUInt16BE(i * 2) % alphabet.length];
  return s;
}
/** Un mot de passe tiré au hasard : 3 groupes de 4 signes (environ 69 bits). */
export const motDePasseAuHasard = () => `${tirer(SIGNES, 4)}-${tirer(SIGNES, 4)}-${tirer(SIGNES, 4)}`;
/** Un identifiant tiré au hasard : « secours- » et 5 lettres. */
export const identifiantAuHasard = () => `secours-${tirer(LETTRES, 5)}`;

/** Un identifiant : 3 à 32 signes, lettres, chiffres, point, tiret, tiret bas ; sans majuscules ni accents. */
export function normaliserIdentifiant(v: unknown) {
  if (typeof v !== "string") return "";
  const s = v.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLowerCase();
  return /^[a-z0-9._-]{3,32}$/.test(s) ? s : "";
}
/** Un mot de passe choisi : 8 à 64 signes visibles. */
export function motDePasseValide(v: unknown): v is string {
  return typeof v === "string" && v.length >= 8 && v.length <= 64 && !/[\u0000-\u001f\u007f]/.test(v);
}

/* ---------------- le registre ---------------- */

export type CodePublic = Omit<Code, "hash" | "sel">;
const publier = (c: Code): CodePublic => {
  const { hash, sel, ...reste } = c;
  void hash;
  void sel;
  return reste;
};

export async function listeCodes(): Promise<CodePublic[]> {
  return Object.values(await registre(true))
    .sort((a, b) => b.creeLe - a.creeLe)
    .map(publier);
}

const nettoyerPages = (pages: unknown) => (Array.isArray(pages) ? [...new Set(pages.filter(estPageSecours))] : []);

export type Creation = { identifiant: string; motdepasse: string; nom: string; pages: unknown; duree: number };
/** Crée un code. Rend le code et le mot de passe en clair (montré une seule fois à Franck), ou une erreur. */
export function creerCode(c: Creation): Promise<{ code: CodePublic; motdepasse: string } | { erreur: string }> {
  const pages = nettoyerPages(c.pages);
  if (!pages.length) return Promise.resolve({ erreur: "Choisissez au moins une page." });
  return modifier((r, now) => {
    if (Object.keys(r).length >= MAX) return { erreur: "Trop de codes." };
    if (Object.values(r).some((x) => x.identifiant === c.identifiant)) return { erreur: "Cet identifiant existe déjà." };
    const sel = randomBytes(16).toString("base64url");
    const id = randomBytes(9).toString("base64url");
    const code: Code = {
      id,
      identifiant: c.identifiant,
      nom: c.nom.slice(0, 40),
      sel,
      hash: empreinte(c.motdepasse, sel),
      pages,
      creeLe: now,
      expire: c.duree > 0 ? now + c.duree : 0,
      actif: true,
      utilisations: 0,
      dernier: 0,
      echecs: 0,
    };
    r[id] = code;
    return { code: publier(code), motdepasse: c.motdepasse };
  });
}

export type Changement = { pages?: unknown; duree?: number; actif?: boolean; nom?: string; motdepasse?: string };
/** Change un code : pages, nouvelle durée (comptée de maintenant), activé ou non, nom, mot de passe. */
export function changerCode(id: string, ch: Changement): Promise<CodePublic | { erreur: string } | null> {
  return modifier((r, now) => {
    const c = r[id];
    if (!c) return null;
    if (ch.pages !== undefined) {
      const pages = nettoyerPages(ch.pages);
      if (!pages.length) return { erreur: "Choisissez au moins une page." };
      c.pages = pages;
    }
    if (ch.duree !== undefined) c.expire = ch.duree > 0 ? now + ch.duree : 0;
    if (ch.actif !== undefined) c.actif = ch.actif;
    if (ch.nom !== undefined) c.nom = ch.nom.slice(0, 40);
    if (ch.motdepasse !== undefined) {
      // un nouveau mot de passe ferme les laissez-passer déjà donnés (ils portent la version de l'ancien)
      c.sel = randomBytes(16).toString("base64url");
      c.hash = empreinte(ch.motdepasse, c.sel);
      c.echecs = 0;
    }
    return publier(c);
  });
}

export function supprimerCode(id: string): Promise<boolean> {
  return modifier((r) => {
    if (!r[id]) return false;
    delete r[id];
    return true;
  });
}

export const codeValide = (c: Code | undefined | null, now = Date.now()): c is Code => !!c && c.actif && (c.expire === 0 || c.expire > now);

/**
 * Vérifie un identifiant et un mot de passe. Toujours une empreinte calculée (même temps de réponse), comparée en
 * temps constant. Rend le code s'il est bon, actif et pas expiré.
 */
export async function verifierCode(identifiant: string, motdepasse: string): Promise<Code | null> {
  const r = await registre(true);
  const c = Object.values(r).find((x) => x.identifiant === identifiant);
  const sel = c?.sel ?? FACTICE.sel;
  const calcule = Buffer.from(empreinte(motdepasse, sel));
  const attendu = Buffer.from(c?.hash ?? (FACTICE.hash ||= empreinte(randomBytes(12).toString("hex"), FACTICE.sel)));
  const bon = calcule.length === attendu.length && timingSafeEqual(calcule, attendu);
  return bon && codeValide(c) ? c! : null;
}

/** Après une entrée (bonne ou fausse) : le nombre d'utilisations, la dernière, les échecs. */
export function noterEntree(identifiant: string, bonne: boolean) {
  return modifier((r, now) => {
    const c = Object.values(r).find((x) => x.identifiant === identifiant);
    if (!c) return;
    if (bonne) {
      c.utilisations += 1;
      c.dernier = now;
      c.echecs = 0;
    } else c.echecs += 1;
  }).catch(() => undefined);
}

/* ---------------- le laissez-passer ---------------- */

const version = (c: Code) => c.hash.slice(0, 10);
const signer = (texte: string) => createHmac("sha256", secret()).update(`passe|${texte}`).digest("base64url").slice(0, 32);

/** Le laissez-passer d'un code pour un dossier de ban, et sa fin. */
export function jetonPasse(c: Code, numero: string, now = Date.now()) {
  const fin = c.expire > 0 ? Math.min(c.expire, now + PASSE_MAX) : now + PASSE_MAX;
  return { valeur: `${c.id}.${numero}.${fin}.${signer(`${c.id}|${numero}|${fin}|${version(c)}`)}`, fin };
}

/** Le code que porte un laissez-passer, s'il est signé, pour ce dossier, pas fini, et que le code vaut encore. */
export async function lirePasse(valeur: string | undefined, numero: string, now = Date.now()): Promise<Code | null> {
  if (!valeur || !secret()) return null;
  const [id = "", n = "", f = "", mac = ""] = valeur.split(".");
  const fin = Number(f);
  if (!id || n !== numero || !Number.isFinite(fin) || fin <= now || mac.length !== 32) return null;
  const c = (await registre().catch(() => ({}) as Registre))[id];
  if (!codeValide(c, now)) return null;
  const a = Buffer.from(mac);
  const b = Buffer.from(signer(`${id}|${n}|${fin}|${version(c)}`));
  return a.length === b.length && timingSafeEqual(a, b) ? c : null;
}
