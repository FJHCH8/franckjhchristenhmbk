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
 * Les sessions : chaque entrée ouvre une session (gardée dans le code, sur le serveur) que porte le laissez-passer.
 * Le visiteur la ferme lui-même (« Se déconnecter »). S'il essaie d'ouvrir une page qui ne lui est pas permise, la page
 * est bloquée et il est averti ; s'il recommence, la session est fermée et bannie : ce dossier ne peut plus entrer
 * avec ce code (Franck peut le pardonner en mode édition).
 * La photo de profil : choisie par Franck en mode édition (petite image gardée dans le code), sinon une silhouette.
 * En ligne : Vercel Blob (secours.json) ; en local : .data/secours.json.
 */
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, put } from "@vercel/blob";
import { estPageSecours } from "@/lib/pagesSecours";

export const COOKIE_PASSE = "fjhc-passe";
/** Un simple témoin lisible par la page (sans rien de secret) : une session est ouverte, le badge peut la montrer. */
export const COOKIE_SESSION = "fjhc-session";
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
  /** la photo de profil (data:image, 160 px au plus), choisie par Franck */
  photo?: string;
  /** les sessions ouvertes avec ce code (clé : n° de session) */
  sessions?: Record<string, SessionSecours>;
  /** les dossiers de ban dont la session a été bannie : ils ne peuvent plus entrer avec ce code */
  refuses?: string[];
};
export type SessionSecours = {
  /** le n° du dossier de ban */
  n: string;
  debut: number;
  /** avertissements (page interdite) */
  avert: number;
  /** le dernier avertissement */
  vu?: number;
  /** fermée : quand, et pourquoi */
  fin?: number;
  motif?: "sortie" | "bannie";
};
type Registre = Record<string, Code>;

const FICHIER = path.join(process.cwd(), ".data", "secours.json");
const BLOB = "secours.json";
const MAX = 500;
const enLigne = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
const secret = () => process.env.EDIT_SESSION_SECRET?.trim() || "";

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

let copie: { t: number; r: Registre } | null = null;
let file: Promise<unknown> = Promise.resolve();
function modifier<T>(fn: (r: Registre, now: number) => T): Promise<T> {
  const tache = file.then(async () => {
    const r = await charger();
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

export type CodePublic = Omit<Code, "hash" | "sel" | "sessions"> & { ouvertes: number; fermees: number };
const publier = (c: Code): CodePublic => {
  const { hash, sel, sessions, ...reste } = c;
  void hash;
  void sel;
  const liste = Object.values(sessions ?? {});
  return { ...reste, ouvertes: liste.filter((x) => !x.fin).length, fermees: liste.filter((x) => x.fin).length };
};

/** Une photo de profil : une petite image encodée (JPEG, WebP ou PNG), 60 000 signes au plus. */
export const photoValide = (v: unknown): v is string =>
  typeof v === "string" && v.length <= 60_000 && /^data:image\/(?:jpeg|webp|png);base64,[A-Za-z0-9+/]+=*$/.test(v);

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

export type Changement = { pages?: unknown; duree?: number; actif?: boolean; nom?: string; motdepasse?: string; photo?: string; pardonner?: boolean; fermer?: boolean };
/**
 * Change un code : pages, nouvelle durée (comptée de maintenant), activé ou non, nom, mot de passe, photo (« » : la
 * retirer), pardonner les sessions bannies, fermer les sessions ouvertes.
 */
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
    if (ch.photo !== undefined) {
      if (ch.photo) c.photo = ch.photo;
      else delete c.photo;
    }
    if (ch.pardonner) delete c.refuses;
    // un nouveau mot de passe ou « fermer » : les sessions ouvertes se terminent
    if (ch.fermer || ch.motdepasse !== undefined)
      for (const x of Object.values(c.sessions ?? {}))
        if (!x.fin) {
          x.fin = now;
          x.motif = "sortie";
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

/** Vrai si ce dossier a vu sa session bannie avec ce code. */
export const dossierRefuse = (c: Code, numero: string) => !!c.refuses?.includes(numero);

export const codeValide = (c: Code | undefined | null, now = Date.now()): c is Code => !!c && c.actif && (c.expire === 0 || c.expire > now);

/**
 * Vérifie un identifiant et un mot de passe. Toujours une empreinte calculée (même temps de réponse), comparée en
 * temps constant. Rend le code s'il est bon, actif et pas expiré.
 */
export async function verifierCode(identifiant: string, motdepasse: string): Promise<Code | null> {
  // stockage en panne : une erreur, jamais « faux » (ni une faute comptée)
  const r = await charger();
  copie = { t: Date.now(), r };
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

/* ---------------- les sessions et le laissez-passer ---------------- */

const version = (c: Code) => c.hash.slice(0, 10);
const signer = (texte: string) => createHmac("sha256", secret()).update(`passe|${texte}`).digest("base64url").slice(0, 32);
const SESSIONS_MAX = 40;
const GARDE_FERMEES = 30 * 24 * 3600_000;

/**
 * Ouvre une session pour un dossier de ban et rend son laissez-passer et sa fin (null : code plus valable, ou
 * session de ce dossier bannie). Les sessions fermées depuis plus de 30 jours sont oubliées.
 */
export function ouvrirSession(id: string, numero: string): Promise<{ valeur: string; fin: number } | null> {
  return modifier((r, now) => {
    const c = r[id];
    if (!codeValide(c, now) || dossierRefuse(c, numero)) return null;
    const sessions = (c.sessions ??= {});
    for (const [k, x] of Object.entries(sessions)) if (x.fin && now - x.fin > GARDE_FERMEES) delete sessions[k];
    // trop de sessions : les plus anciennes s'en vont
    const cles = Object.keys(sessions).sort((a, b) => sessions[a]!.debut - sessions[b]!.debut);
    while (cles.length >= SESSIONS_MAX) delete sessions[cles.shift()!];
    const sid = randomBytes(9).toString("base64url");
    sessions[sid] = { n: numero, debut: now, avert: 0 };
    const fin = c.expire > 0 ? Math.min(c.expire, now + PASSE_MAX) : now + PASSE_MAX;
    return { valeur: `${c.id}.${numero}.${fin}.${sid}.${signer(`${c.id}|${numero}|${fin}|${sid}|${version(c)}`)}`, fin };
  });
}

export type Passe = { code: Code; sid: string; session: SessionSecours };

/**
 * La session que porte un laissez-passer : signé, pour ce dossier, pas fini, session ouverte, et le code vaut
 * encore. frais : relire le registre (sinon une copie de 5 s au plus).
 */
export async function lirePasse(valeur: string | undefined, numero: string, now = Date.now(), frais = false): Promise<Passe | null> {
  if (!valeur || !secret()) return null;
  const [id = "", n = "", f = "", sid = "", mac = ""] = valeur.split(".");
  const fin = Number(f);
  if (!id || !sid || n !== numero || !Number.isFinite(fin) || fin <= now || mac.length !== 32) return null;
  const c = (await registre(frais).catch(() => ({}) as Registre))[id];
  if (!codeValide(c, now)) return null;
  const a = Buffer.from(mac);
  const b = Buffer.from(signer(`${id}|${n}|${fin}|${sid}|${version(c)}`));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const session = c.sessions?.[sid];
  return session && !session.fin && session.n === numero ? { code: c, sid, session } : null;
}

/** Le visiteur se déconnecte : sa session se ferme. */
export function fermerSession(id: string, sid: string) {
  return modifier((r, now) => {
    const x = r[id]?.sessions?.[sid];
    if (x && !x.fin) {
      x.fin = now;
      x.motif = "sortie";
    }
  });
}

/**
 * Une page interdite. La première fois : la page est bloquée et le visiteur averti (« averti »). La fois suivante :
 * la session est fermée et bannie, et le dossier ne peut plus entrer avec ce code (« bannie »). Deux appels à moins
 * de 4 s (la même page) ne comptent qu'une fois.
 */
export function pageInterdite(id: string, sid: string): Promise<"averti" | "bannie" | null> {
  return modifier((r, now) => {
    const c = r[id];
    const x = c?.sessions?.[sid];
    if (!c || !x || x.fin) return null;
    if (x.avert > 0 && x.vu && now - x.vu < 4_000) return "averti";
    x.avert += 1;
    x.vu = now;
    if (x.avert < 2) return "averti";
    x.fin = now;
    x.motif = "bannie";
    c.refuses = [...new Set([...(c.refuses ?? []), x.n])].slice(-200);
    return "bannie";
  });
}
