/**
 * L'état du site (etat.json, lib/registre.ts) : étoiles, cœurs, avis, commandes, cartes cadeaux, sessions d'édition,
 * essais ratés, et la liste des médias. Une seule copie en mémoire par serveur, partagée par toutes les routes :
 *  — lireEtatPublic() : ce que voit un visiteur (étoiles, cœurs, avis). La copie a 5 minutes au plus. Le serveur qui
 *    vient d'écrire montre le nouveau tout de suite ; les autres, au plus tard 5 minutes après. Stockage en panne : la
 *    dernière copie connue, sinon les étoiles du code (semence).
 *  — readEtat() : du frais (2 secondes au plus) pour les sessions, les commandes et les cartes ; une erreur en cas de
 *    panne, jamais une vieille copie.
 *  — updateEtat() : change l'état puis l'écrit. La fonction peut être rejouée (un autre serveur a écrit entre-temps) :
 *    ce qui part ailleurs, ou un identifiant rendu à quelqu'un, se prépare en dehors.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { BlobError, get, put } from "@vercel/blob";
import type { Bucket } from "@/lib/edit/securite";
import { blocked, freshBucket } from "@/lib/edit/securite";
import { semence, SIGNATURE, CITATIONS_AJOUTEES } from "@/lib/etoiles/semence";
import type { Etoile, MediaKind, PublicEtoile } from "@/lib/etoiles/types";
import { Registre, stockageEnLigne, StockageIndisponible } from "@/lib/registre";

/** vu : le dernier signe de vie de Franck (écriture, geste) ; sans lui depuis INACTIF_MS, la session est close. */
export type SessionRow = { exp: number; iat: number; jeton: string; vu?: number };
export type MediaRow = { kind: MediaKind; type: string; nom: string };

/** Un avis client de Pulpys Shop : publié seulement après validation de Franck (mode édition). */
export type Avis = {
  id: string;
  nom: string;
  note: number;
  texte: string;
  date: string;
  /** « ombre » : écrit depuis une connexion dans l'ombre (lib/sanctions.ts) : jamais montré, ni publié */
  etat: "attente" | "publie" | "sanctionne" | "ombre";
  /** l'empreinte de l'appareil qui l'a écrit (pour limiter et, en cas d'abus, sanctionner) */
  auteur: string;
  t: number;
};

/** Une commande de Pulpys Shop, pour son suivi (voir lib/commandes.ts). Aucune donnée personnelle : ni nom, ni e-mail. */
export type CommandeRow = {
  code: string;
  numero: number;
  articles: string[];
  total: string;
  etape: number;
  annulee: boolean;
  journal: number[];
  /** l'empreinte de l'appareil qui l'a passée (pour limiter les abus) */
  auteur: string;
  t: number;
  /** l'empreinte du mot de passe du suivi (« sel:sha256 ») ; le mot de passe lui-même n'est jamais gardé */
  mdp?: string;
  /** la carte cadeau qui a payé (une partie de) la commande : son numéro et le montant, en euros */
  carte?: { id: string; montant: number };
};

/** Une carte cadeau de Pulpys Store : ce qu'il reste dessus, et ses usages (voir lib/cartes.ts ; jamais son code). */
export type CarteRow = { reste: number; bloquee: boolean; usages: { t: number; montant: number; numero: number }[] };

export type Etat = {
  etoiles: Etoile[];
  coeurs: Record<string, { n: number; ids: string[] }>;
  sessions: Record<string, SessionRow>;
  totpStep: number;
  /** la demande qui a utilisé ce dernier code (tirée au sort) : elle se reconnaît si la réponse de son écriture s'est perdue */
  totpPar?: string;
  ip: Record<string, Bucket>;
  global: Bucket;
  medias: Record<string, MediaRow>;
  avis: Avis[];
  commandes: CommandeRow[];
  cartes: Record<string, CarteRow>;
};

const MEDIA = path.join(process.cwd(), ".data", "media");

function empty(): Etat {
  return { etoiles: semence(), coeurs: {}, sessions: {}, totpStep: 0, ip: {}, global: freshBucket(), medias: {}, avis: [], commandes: [], cartes: {} };
}

/** Remet l'état d'aplomb à chaque lecture ; la correction est enregistrée avec la prochaine vraie écriture. */
function normalize(value: Etat): Etat {
  // autre chose qu'un état : illisible, donc jamais réécrit par-dessus
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("état illisible");
  const mapped = Array.isArray(value.etoiles)
    ? value.etoiles.map((etoile) => {
        const base = { ...etoile, auteur: SIGNATURE };
        if (base.id === "citation-2026-05-26") return { ...base, ra: 349, dec: 26, genre: "citation" as const };
        if (base.id === "endurreisen") return { ...base, titre: "Endurreisen" };
        if (base.id === "creation-langue-davissiv") return { ...base, genre: "projet" as const, titre: "Création de la langue Tavissiv", date: "2026-11-16", texte: "" };
        return base;
      })
    : semence();
  const projet = semence().find((etoile) => etoile.id === "creation-langue-davissiv");
  const avecProjet = projet && !mapped.some((etoile) => etoile.id === projet.id) ? [...mapped, projet] : mapped;
  // Les citations ajoutées se placent devant la première citation existante (la plus récente en tête).
  const ajoutees = CITATIONS_AJOUTEES.filter((c) => !avecProjet.some((etoile) => etoile.id === c.id));
  // « Ex Nihilo Nihil » : le titre corrigé, même si la citation est déjà enregistrée.
  const titreExNihilo = CITATIONS_AJOUTEES.find((c) => c.id === "citation-2026-11-05")!;
  const avecTitre = avecProjet.map((etoile) =>
    etoile.id === "citation-2026-11-05" ? { ...etoile, titre: titreExNihilo.titre, titreAffiche: titreExNihilo.titreAffiche } : etoile,
  );
  const premiere = avecTitre.findIndex((etoile) => etoile.genre === "citation");
  const etoiles = ajoutees.length ? [...avecTitre.slice(0, Math.max(premiere, 0)), ...ajoutees, ...avecTitre.slice(Math.max(premiere, 0))] : avecTitre;
  const coeurs = { ...(value.coeurs ?? {}) };
  delete coeurs.endurreisen;
  return {
    etoiles,
    coeurs,
    sessions: value.sessions ?? {},
    totpStep: value.totpStep ?? 0,
    ...(value.totpPar ? { totpPar: value.totpPar } : {}),
    ip: value.ip ?? {},
    global: value.global ?? freshBucket(),
    medias: value.medias ?? {},
    avis: Array.isArray(value.avis) ? value.avis : [],
    commandes: Array.isArray(value.commandes) ? value.commandes : [],
    cartes: value.cartes ?? {},
  };
}

// globalThis : une route peut avoir sa propre copie du module, l'état en mémoire doit être le même pour toutes
const G = globalThis as { __fjhcEtat?: Registre<Etat>; __fjhcMedias?: Medias };
const REGISTRE = (G.__fjhcEtat ??= new Registre<Etat>("etat.json", empty, (brut) => normalize(brut as Etat)));

const FRAIS = 2_000;
export const COPIE_PUBLIQUE = 5 * 60_000;

/** L'état frais (2 s au plus). Ne pas le modifier. Lève StockageIndisponible si le stockage refuse. */
export const readEtat = (max = FRAIS): Promise<Etat> => REGISTRE.lireSur(max);

/** La dernière copie connue, relue si elle a plus de `max` ; une erreur si le stockage n'a jamais répondu ici. */
export const copieEtat = (max = COPIE_PUBLIQUE): Promise<Etat> => REGISTRE.lire(max);

/** Pour les visiteurs (étoiles, cœurs, avis, médias) : n'échoue jamais, au pire les étoiles du code. */
export const lireEtatPublic = (max = COPIE_PUBLIQUE): Promise<Etat> => copieEtat(max).catch(() => empty());

/** Ce que ce serveur sait déjà, sans toucher au stockage. */
export const etatConnu = () => REGISTRE.enMemoire();

/** Vrai si l'erreur vient du stockage (pause, panne, réseau). Par le nom : la classe peut exister en deux copies. */
export const enPause = (e: unknown) => e instanceof BlobError || (e instanceof Error && e.name === "StockageIndisponible");

/**
 * Cette adresse est-elle bloquée, d'après ce que ce serveur sait déjà ? Un blocage ne se lève jamais avant son heure :
 * inutile de relire le stockage pour quelqu'un qui insiste. tous : compte aussi le blocage général (codes d'édition).
 */
export function blocageConnu(cle: string, tous = false, now = Date.now()) {
  const connu = etatConnu();
  return !!connu && (blocked(connu.ip[cle] ?? freshBucket(), now) || (tous && blocked(connu.global, now)));
}

const JOUR = 24 * 3600_000;
/** Une case d'essais qui ne sert plus : pas bloquée, rien depuis plus d'un jour, et plus de blocage depuis 7 jours. */
const perimee = (b: Bucket, now: number) => b.until <= now && now - b.window > JOUR + 15 * 60_000 && (!b.level || now - b.until > 7 * JOUR);

/** Change l'état, puis l'écrit si quelque chose a changé. fn peut être rejouée : rien d'autre que l'état dedans. */
export function updateEtat<T>(fn: (etat: Etat) => Promise<T> | T): Promise<T> {
  return REGISTRE.modifier(async (etat, now) => {
    // le ménage des vieilles cases accompagne une vraie écriture, il n'en provoque jamais une
    const vieilles = Object.keys(etat.ip).filter((k) => perimee(etat.ip[k]!, now));
    const avant = vieilles.length ? JSON.stringify(etat) : "";
    const sortie = await fn(etat);
    Object.assign(etat, normalize(etat));
    if (vieilles.length && JSON.stringify(etat) !== avant) {
      for (const k of vieilles) if (etat.ip[k] && perimee(etat.ip[k], now)) delete etat.ip[k];
    }
    return sortie;
  });
}

export function vuePublique(etat: Etat): PublicEtoile[] {
  return etat.etoiles.map((etoile) => (etoile.id === "endurreisen" ? { ...etoile } : { ...etoile, coeurs: etat.coeurs[etoile.id]?.n ?? 0 }));
}

/**
 * Les derniers fichiers servis restent en mémoire, 32 Mo en tout (les moins demandés sortent). Sans durée : un
 * identifiant est tiré au hasard à chaque envoi et son fichier n'est jamais réécrit (app/api/edition/fichier).
 */
type Octets = Buffer<ArrayBuffer>;
type Medias = { fichiers: Map<string, Octets>; octets: number; enCours: Map<string, Promise<Octets | null>>; repos: number };
const OCTETS_MAX = 32_000_000;
const MEMOIRE: Medias = (G.__fjhcMedias ??= { fichiers: new Map(), octets: 0, enCours: new Map(), repos: 0 });

function garderMedia(id: string, bytes: Octets) {
  MEMOIRE.octets += bytes.length - (MEMOIRE.fichiers.get(id)?.length ?? 0);
  MEMOIRE.fichiers.delete(id);
  MEMOIRE.fichiers.set(id, bytes);
  for (const [k, vieux] of MEMOIRE.fichiers) {
    if (MEMOIRE.octets <= OCTETS_MAX) break;
    MEMOIRE.fichiers.delete(k);
    MEMOIRE.octets -= vieux.length;
  }
}

const delai = (ms: number) => {
  const arret = new AbortController();
  setTimeout(() => arret.abort(), ms).unref?.();
  return arret.signal;
};

export async function writeMedia(id: string, bytes: Octets) {
  if (stockageEnLigne()) {
    await put(`media/${id}`, bytes, { access: "private", addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 365 * 24 * 3600, abortSignal: delai(40_000) });
  } else {
    await mkdir(MEDIA, { recursive: true });
    await writeFile(path.join(MEDIA, id), bytes);
  }
  garderMedia(id, bytes);
}

async function chercherMedia(id: string): Promise<Octets | null> {
  if (!stockageEnLigne()) return readFile(path.join(MEDIA, id)).catch(() => null);
  if (Date.now() < MEMOIRE.repos) throw new StockageIndisponible();
  try {
    const found = await get(`media/${id}`, { access: "private", abortSignal: delai(25_000) });
    if (!found) return null;
    if (found.statusCode !== 200 || !found.stream) throw new Error(`réponse ${found.statusCode}`);
    return Buffer.from(await new Response(found.stream).arrayBuffer());
  } catch {
    // le stockage refuse : on ne retente pas à chaque image
    MEMOIRE.repos = Date.now() + 20_000;
    throw new StockageIndisponible();
  }
}

/** Le fichier d'un média ; null s'il n'existe pas ; StockageIndisponible si le stockage refuse. */
export async function readMedia(id: string): Promise<Octets | null> {
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(id)) return null;
  const garde = MEMOIRE.fichiers.get(id);
  if (garde) {
    garderMedia(id, garde);
    return garde;
  }
  let lecture = MEMOIRE.enCours.get(id);
  if (!lecture) {
    lecture = chercherMedia(id)
      .then((bytes) => {
        if (bytes) garderMedia(id, bytes);
        return bytes;
      })
      .finally(() => MEMOIRE.enCours.delete(id));
    MEMOIRE.enCours.set(id, lecture);
  }
  return lecture;
}
