import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, put } from "@vercel/blob";
import type { Bucket } from "@/lib/edit/securite";
import { freshBucket } from "@/lib/edit/securite";
import { semence, SIGNATURE, CITATIONS_AJOUTEES } from "@/lib/etoiles/semence";
import type { Etoile, MediaKind, PublicEtoile } from "@/lib/etoiles/types";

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
  ip: Record<string, Bucket>;
  global: Bucket;
  medias: Record<string, MediaRow>;
  avis: Avis[];
  commandes: CommandeRow[];
  cartes: Record<string, CarteRow>;
};

const FILE = path.join(process.cwd(), ".data", "etat.json");
const MEDIA = path.join(process.cwd(), ".data", "media");
const BLOB_ETAT = "etat.json";

function empty(): Etat {
  return { etoiles: semence(), coeurs: {}, sessions: {}, totpStep: 0, ip: {}, global: freshBucket(), medias: {}, avis: [], commandes: [], cartes: {} };
}

function normalize(value: Etat): Etat {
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
    ip: value.ip ?? {},
    global: value.global ?? freshBucket(),
    medias: value.medias ?? {},
    avis: Array.isArray(value.avis) ? value.avis : [],
    commandes: Array.isArray(value.commandes) ? value.commandes : [],
    cartes: value.cartes ?? {},
  };
}

/** Les états partis de rien (aucun fichier trouvé) : leur écriture crée le fichier, elle n'en remplace jamais un. */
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

/** L'état enregistré ; null s'il n'existe pas ; une erreur si le stockage refuse (jamais pris pour un état vide). */
async function loadBlob(): Promise<Etat | null> {
  const found = await get(BLOB_ETAT, { access: "private", useCache: false, abortSignal: delai(6_000) });
  if (!found) return null;
  if (found.statusCode !== 200 || !found.stream) throw new Error("état illisible");
  const text = await new Response(found.stream).text();
  return JSON.parse(text) as Etat;
}

async function saveBlob(etat: Etat) {
  await put(BLOB_ETAT, JSON.stringify(etat), {
    access: "private",
    allowOverwrite: !neufs.has(etat),
    addRandomSuffix: false,
    contentType: "application/json",
    abortSignal: delai(15_000),
  });
  neufs.delete(etat);
}

async function loadFile(): Promise<Etat> {
  try {
    return normalize(JSON.parse(await readFile(FILE, "utf8")) as Etat);
  } catch {
    return empty();
  }
}

async function saveFile(etat: Etat) {
  await mkdir(path.dirname(FILE), { recursive: true });
  await writeFile(FILE, JSON.stringify(etat));
}

const remote = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

function doitEnregistrer(value: Etat) {
  const stars = value.etoiles ?? [];
  return (
    stars.some(
      (etoile) =>
        (etoile.id === "citation-2026-05-26" && (etoile.ra !== 349 || etoile.dec !== 26)) ||
        (etoile.id === "endurreisen" && etoile.titre !== "Endurreisen"),
    ) ||
    !stars.some((etoile) => etoile.id === "creation-langue-davissiv") ||
    Boolean(value.coeurs?.endurreisen) ||
    !stars.some((etoile) => etoile.id === "citation-2026-11-05" && etoile.titre === "Ex Nihilo Nihil" && etoile.titreAffiche === "Ex Nihilo Nihil")
  );
}

export async function readEtat(): Promise<Etat> {
  if (remote()) {
    const loaded = await loadBlob();
    if (!loaded) return neuf(empty());
    const next = normalize(loaded);
    if (doitEnregistrer(loaded)) await saveBlob(next);
    return next;
  }
  const file = await loadFile();
  return file;
}

let queue: Promise<unknown> = Promise.resolve();

export function updateEtat<T>(fn: (etat: Etat) => Promise<T> | T): Promise<T> {
  const run = queue.then(async () => {
    const etat = await readEtat();
    const avant = JSON.stringify(etat);
    const result = await fn(etat);
    // rien de changé (un bloqué qui insiste) : rien d'écrit
    if (JSON.stringify(etat) === avant) return result;
    if (remote()) await saveBlob(etat);
    else await saveFile(etat);
    return result;
  });
  queue = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
}

export function vuePublique(etat: Etat): PublicEtoile[] {
  return etat.etoiles.map((etoile) => (etoile.id === "endurreisen" ? { ...etoile } : { ...etoile, coeurs: etat.coeurs[etoile.id]?.n ?? 0 }));
}

export async function writeMedia(id: string, bytes: Buffer) {
  if (remote()) {
    await put(`media/${id}`, bytes, { access: "private", addRandomSuffix: false, allowOverwrite: true });
    return;
  }
  await mkdir(MEDIA, { recursive: true });
  await writeFile(path.join(MEDIA, id), bytes);
}

export async function readMedia(id: string) {
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(id)) return null;
  if (remote()) {
    const found = await get(`media/${id}`, { access: "private", useCache: false });
    if (!found || found.statusCode !== 200 || !found.stream) return null;
    return Buffer.from(await new Response(found.stream).arrayBuffer());
  }
  try {
    return await readFile(path.join(MEDIA, id));
  } catch {
    return null;
  }
}
