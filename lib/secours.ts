/**
 * Les codes de secours. Franck les crée en mode édition (page « Codes de secours ») et les donne à qui il veut :
 * un identifiant et un mot de passe, choisis par lui ou tirés au hasard, valables un temps choisi, qui ouvrent à un
 * banni une ou plusieurs pages du site (les autres restent fermées, les règles restent les mêmes).
 *
 * Sécurité :
 *  — le mot de passe n'est jamais gardé : seulement son empreinte scrypt, avec un sel à lui ;
 *  — la vérification prend le même temps qu'un identifiant existe ou non (une empreinte factice est calculée) ;
 *  — l'entrée pose un laissez-passer signé (HMAC SHA-256, EDIT_SESSION_SECRET), httpOnly, lié au n° de dossier du
 *    banni et à la version du mot de passe : changer le mot de passe, désactiver ou supprimer le code ferme l'accès,
 *    tout de suite sur le serveur qui l'écrit et 5 secondes après au plus tard sur les autres, dont le garde
 *    (proxy.ts garde une copie du registre) ; un code qui expire ferme à la seconde près ;
 *  — les essais sont comptés par adresse et par identifiant (app/api/bannis/secours) ; les séries de faux sont
 *    condamnées.
 * Les sessions : chaque entrée ouvre une session (gardée dans le code, sur le serveur) que porte le laissez-passer.
 * Le visiteur la ferme lui-même (« Se déconnecter »). S'il essaie d'ouvrir une page qui ne lui est pas permise, la page
 * est bloquée et il est averti ; s'il recommence, la session est fermée et bannie : ce dossier ne peut plus entrer
 * avec ce code (Franck peut le pardonner en mode édition).
 * La photo de profil : choisie par Franck en mode édition (petite image gardée dans le code), sinon une silhouette.
 * En ligne : Vercel Blob (secours.json) ; en local : .data/secours.json (lib/registre.ts). Un mot de passe est toujours
 * vérifié sur une lecture fraîche ; stockage en panne, il n'est ni bon ni faux : une erreur.
 */
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { estPageSecours } from "@/lib/pagesSecours";
import { Registre } from "@/lib/registre";
import { apresReponse } from "@/lib/sanctions";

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
const MAX = 500;
/** L'âge accepté d'une copie pour un laissez-passer : seuls ceux qui en portent un la font relire (un mot de passe, lui, relit toujours). */
const AGE = 5_000;
const secret = () => process.env.EDIT_SESSION_SECRET?.trim() || "";

type Codes = Record<string, Code>;
// globalThis : chaque route a sa copie du module, la mémoire doit être la même pour toutes
const registre: Registre<Codes> = ((globalThis as { __fjhcSecours?: Registre<Codes> }).__fjhcSecours ??= new Registre<Codes>("secours.json", () => ({})));
const modifier = <T,>(fn: (r: Codes, now: number) => T) => registre.modifier(fn);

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

/** Tous les codes (mode édition : toujours relus). */
export async function listeCodes(): Promise<CodePublic[]> {
  return Object.values(await registre.lire(0))
    .sort((a, b) => b.creeLe - a.creeLe)
    .map(publier);
}

const nettoyerPages = (pages: unknown) => (Array.isArray(pages) ? [...new Set(pages.filter(estPageSecours))] : []);

export type Creation = { identifiant: string; motdepasse: string; nom: string; pages: unknown; duree: number };
/** Crée un code. Rend le code et le mot de passe en clair (montré une seule fois à Franck), ou une erreur. */
export function creerCode(c: Creation): Promise<{ code: CodePublic; motdepasse: string } | { erreur: string }> {
  const pages = nettoyerPages(c.pages);
  if (!pages.length) return Promise.resolve({ erreur: "Choisissez au moins une page." });
  // tirés une seule fois : si l'écriture est rejouée, c'est le même code
  const sel = randomBytes(16).toString("base64url");
  const id = randomBytes(9).toString("base64url");
  return modifier((r, now) => {
    // l'écriture était passée, seule sa réponse s'était perdue
    if (r[id]) return { code: publier(r[id]), motdepasse: c.motdepasse };
    if (Object.keys(r).length >= MAX) return { erreur: "Trop de codes." };
    if (Object.values(r).some((x) => x.identifiant === c.identifiant)) return { erreur: "Cet identifiant existe déjà." };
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
  // stockage en panne : une erreur, jamais « faux » (ni une faute comptée), et jamais une vieille copie
  const r = await registre.lireSur(0);
  const c = Object.values(r).find((x) => x.identifiant === identifiant);
  const sel = c?.sel ?? FACTICE.sel;
  const calcule = Buffer.from(empreinte(motdepasse, sel));
  const attendu = Buffer.from(c?.hash ?? (FACTICE.hash ||= empreinte(randomBytes(12).toString("hex"), FACTICE.sel)));
  const bon = calcule.length === attendu.length && timingSafeEqual(calcule, attendu);
  return bon && codeValide(c) ? c! : null;
}

/** Après une entrée (bonne ou fausse) : le nombre d'utilisations, la dernière, les échecs. */
export function noterEntree(identifiant: string, bonne: boolean) {
  const p = modifier((r, now) => {
    const c = Object.values(r).find((x) => x.identifiant === identifiant);
    if (!c) return;
    if (bonne) {
      c.utilisations += 1;
      c.dernier = now;
      c.echecs = 0;
    } else c.echecs += 1;
  }).catch(() => undefined);
  // la route n'attend pas ce compte : il va quand même au bout
  apresReponse(() => p);
  return p;
}

/* ---------------- les sessions et le laissez-passer ---------------- */

const version = (c: Code) => c.hash.slice(0, 10);
const signer = (texte: string, genre = "passe") => createHmac("sha256", secret()).update(`${genre}|${texte}`).digest("base64url").slice(0, 32);
const memeSignature = (lue: string, attendue: string) => {
  const a = Buffer.from(lue);
  const b = Buffer.from(attendue);
  return a.length === b.length && timingSafeEqual(a, b);
};
const SESSIONS_MAX = 40;
const GARDE_FERMEES = 30 * 24 * 3600_000;

/**
 * Ouvre une session pour un dossier de ban et rend son laissez-passer et sa fin (null : code plus valable, mot de passe
 * changé depuis sa vérification (hash), ou session de ce dossier bannie). Les sessions fermées depuis plus de 30 jours sont oubliées.
 * Le laissez-passer finit par l'heure où il est donné, signée à part : elle dit quelles copies du registre sont trop
 * vieilles pour connaître sa session (lirePasse).
 */
export async function ouvrirSession(id: string, numero: string, hash?: string): Promise<{ valeur: string; fin: number } | null> {
  const passe = await modifier((r, now) => {
    const c = r[id];
    if (!codeValide(c, now) || (hash && c.hash !== hash) || dossierRefuse(c, numero)) return null;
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
  if (!passe) return null;
  const donne = `${passe.valeur}.${Date.now()}`;
  return { valeur: `${donne}.${signer(donne, "donne")}`, fin: passe.fin };
}

export type Passe = { code: Code; sid: string; session: SessionSecours };

/**
 * La session que porte un laissez-passer : signé, pour ce dossier, pas fini, session ouverte, et le code vaut encore.
 * La copie du registre a 5 secondes au plus. Une session qu'elle ne connaît pas, mais ouverte depuis moins longtemps,
 * est cherchée dans une copie plus jeune que le laissez-passer : donnée par un autre serveur, elle est reconnue dès sa
 * première page. Stockage en panne : la dernière copie si elle connaît la session, sinon une erreur (on ne sait pas :
 * ce n'est pas une session finie).
 */
export async function lirePasse(valeur: string | undefined, numero: string, now = Date.now()): Promise<Passe | null> {
  if (!valeur || !secret()) return null;
  const [id = "", n = "", f = "", sid = "", mac = "", donne, macDonne = ""] = valeur.split(".");
  const fin = Number(f);
  if (!id || !sid || n !== numero || !Number.isFinite(fin) || fin <= now || mac.length !== 32) return null;
  let depuis = Infinity;
  // (les laissez-passer d'avant n'ont pas cette heure)
  if (donne !== undefined) {
    if (!memeSignature(macDonne, signer([id, n, f, sid, mac, donne].join("."), "donne"))) return null;
    depuis = now - Number(donne);
  }
  const trouver = (r: Codes | null): Passe | null => {
    const c = r?.[id];
    if (!codeValide(c, now) || !memeSignature(mac, signer(`${id}|${n}|${fin}|${sid}|${version(c)}`))) return null;
    const session = c.sessions?.[sid];
    return session && !session.fin && session.n === numero ? { code: c, sid, session } : null;
  };
  try {
    // sans cette heure, n'importe qui peut en inventer un : une copie d'une minute doit déjà le reconnaître
    if (donne === undefined && !trouver(await registre.lireSur(60_000))) return null;
    const passe = trouver(await registre.lireSur(AGE));
    // inconnue : la copie est peut-être plus vieille que ce laissez-passer, donné par un autre serveur
    return passe ?? (depuis < AGE + 1_000 ? trouver(await registre.lireSur(Math.max(0, depuis - 1_000))) : null);
  } catch (e) {
    const connue = trouver(registre.enMemoire());
    if (connue) return connue;
    throw e;
  }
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
