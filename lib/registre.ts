/**
 * Un fichier JSON du stockage privé (Vercel Blob), lu avec mesure et jamais écrasé par erreur.
 *
 *  — Lecture : une copie reste en mémoire ; chaque appel dit l'âge maximal qu'il accepte. Vingt demandes en même temps
 *    ne font qu'une lecture. Un appel qui accepte 2 minutes ou plus passe par le cache de Vercel : rien n'est compté
 *    quand le fichier y est déjà, mais il peut avoir 60 s de retard ; la copie est donc datée de 60 s plus tôt. Tout le
 *    reste (lireSur, modifier, petits âges) lit l'original. « Fichier absent » ne se croit que de l'original, et une
 *    minute au plus : c'est peut-être une panne.
 *  — Panne : un fichier ABSENT (404) et un stockage qui REFUSE (pause, réseau) ne sont pas la même chose. Sur un refus,
 *    lire() rend la dernière copie connue ; sans copie, il lève StockageIndisponible : à l'appelant de choisir son repli.
 *    Il ne rend jamais un registre vide à la place. Après un refus, on ne retente pas tout de suite (5 s, 20 s, 80 s,
 *    puis 5 minutes) ; une écriture ou une lecture sûre n'attend jamais plus de 20 s : au retour du stockage, tout
 *    remarche vite.
 *  — Écriture : toujours à partir d'une lecture réussie, et seulement si personne n'a changé le fichier entre-temps
 *    (ifMatch), jamais par-dessus. Sinon on relit et on recommence : la fonction passée à modifier() peut donc être
 *    appelée plusieurs fois, elle ne doit rien faire d'autre que changer la valeur reçue. Rien de changé : rien d'écrit.
 *
 * En local (sans jeton), le fichier est .data/<nom>, relu à chaque fois.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, head, put, BlobNotFoundError, BlobPreconditionFailedError } from "@vercel/blob";

// Le kit réessaie jusqu'à dix fois une écriture en panne : chaque essai est une vraie requête, deux suffisent.
process.env.VERCEL_BLOB_RETRIES ??= "2";

/** cause : l'erreur d'origine (une limite de débit, 429, n'est pas une pause : app/api/bannis/lever fait la différence). */
export class StockageIndisponible extends Error {
  constructor(cause?: unknown) {
    super("Le stockage du site ne répond pas.", { cause });
    this.name = "StockageIndisponible";
  }
}

const DELAI_LECTURE = 6_000;
const DELAI_ECRITURE = 15_000;
const REPOS = [5_000, 20_000, 80_000, 300_000];
/** Le plus long repos pour une écriture ou une lecture sûre. */
const REPOS_SUR = 20_000;
/** Un vrai « abort » : sur un simple délai dépassé (AbortSignal.timeout), le kit recommencerait. */
const delai = (ms: number) => {
  const arret = new AbortController();
  setTimeout(() => arret.abort(), ms).unref?.();
  return arret.signal;
};
const ESSAIS = 6;
/** Après un conflit, chacun attend un temps au hasard, plus long à chaque fois que la même étiquette revient. */
const ecarter = (n = 0) => new Promise((f) => setTimeout(f, (50 + Math.random() * 200) * (1 + n)));
/** Avant d'écrire, une copie aussi jeune évite une relecture (ifMatch protège si elle est déjà dépassée). */
const TOUTE_FRAICHE = 2_000;
/** Le retard possible du cache de Vercel après une écriture, et l'âge à partir duquel on l'accepte. */
const RETARD_CACHE = 60_000;
const PAR_CACHE = 2 * RETARD_CACHE;
const AGE_ABSENT = 60_000;

/** etag : null, le fichier n'existe pas ; « », il existe mais la lecture n'a pas donné son étiquette. ecrit : sa date ; octets : sa taille. */
type Lu<T> = { t: number; valeur: T; etag: string | null; ecrit?: number; octets?: number };
/** Une lecture plus vieille que cela par rapport à ce que dit l'API est en retard (les dates sont à la seconde). */
const EN_RETARD = 2_000;

export const stockageEnLigne = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

const conflit = (e: unknown) =>
  e instanceof BlobPreconditionFailedError || (e instanceof Error && /already exists|precondition/i.test(e.message));

export class Registre<T> {
  private readonly nom: string;
  private readonly forme: (brut: unknown) => T;
  private readonly vide: () => T;
  private copie: Lu<T> | null = null;
  private enCours: Promise<Lu<T>> | null = null;
  private enCoursCache: Promise<Lu<T>> | null = null;
  private file: Promise<unknown> = Promise.resolve();
  private ecritures = 0;
  private refus = 0;
  private reposJusqua = 0;
  private reposSur = 0;
  private dernierRefus: unknown;
  /** l'étiquette rendue par une lecture ne se compare pas à celle de l'écriture : on la demande à l'API */
  private parTete = false;
  /** une écriture a été acceptée avec l'étiquette d'une lecture : elles se comparent, un refus est un vrai conflit */
  private comparable = false;

  /** nom : le fichier ; vide : sa valeur quand il n'existe pas encore ; forme : remet d'aplomb ce qui est lu. */
  constructor(nom: string, vide: () => T, forme: (brut: unknown) => T = (brut) => brut as T) {
    this.nom = nom;
    this.vide = vide;
    this.forme = forme;
  }

  /** La valeur, vieille d'au plus `max` millisecondes ; une copie plus ancienne si le stockage refuse. Ne pas la modifier. */
  async lire(max: number): Promise<T> {
    if (!stockageEnLigne()) return (await this.local()).valeur;
    if (this.copie && Date.now() - this.copie.t < this.age(max)) return this.copie.valeur;
    try {
      return (await this.distant(max >= PAR_CACHE, false)).valeur;
    } catch (e) {
      if (this.copie) return this.copie.valeur;
      throw e;
    }
  }

  /** Pareil, mais lève StockageIndisponible plutôt que de rendre une copie plus vieille que `max` (sessions, codes). */
  async lireSur(max: number): Promise<T> {
    if (!stockageEnLigne()) return (await this.local()).valeur;
    if (this.copie && Date.now() - this.copie.t < this.age(max)) return this.copie.valeur;
    return (await this.distant()).valeur;
  }

  private age(max: number) {
    return this.copie?.etag === null ? Math.min(max, AGE_ABSENT) : max;
  }

  /** Ce qu'on a déjà en mémoire, sans jamais toucher au stockage (null : rien encore). */
  enMemoire(): T | null {
    return this.copie?.valeur ?? null;
  }

  /** Change la valeur puis l'écrit, à la suite des autres changements. fn peut être rejouée : pas d'autre effet dedans. */
  modifier<R>(fn: (valeur: T, maintenant: number) => R | Promise<R>): Promise<R> {
    const tache = this.file.then(() => this.changer(fn));
    this.file = tache.catch(() => undefined);
    return tache;
  }

  private async changer<R>(fn: (valeur: T, maintenant: number) => R | Promise<R>): Promise<R> {
    let refusee: string | null = null;
    let memes = 0;
    for (let essai = 0; ; essai += 1) {
      let lu = await this.pourEcrire(essai > 0);
      // pas d'étiquette, ou la même encore relue après trois refus et une longue pause : ce n'est pas une lecture en
      // retard, c'est une étiquette qui ne se compare pas
      memes = lu.etag && lu.etag === refusee ? memes + 1 : 0;
      if (!this.parTete && !this.comparable && (lu.etag === "" || memes >= 3)) {
        if (lu.etag) {
          await new Promise((f) => setTimeout(f, EN_RETARD));
          lu = await this.pourEcrire(true);
        }
        if (!lu.etag || lu.etag === refusee) {
          this.parTete = true;
          lu = await this.pourEcrire(true);
        }
        essai = memes = 0;
      }
      const avant = JSON.stringify(lu.valeur);
      const valeur = JSON.parse(avant) as T;
      const sortie = await fn(valeur, Date.now());
      const apres = JSON.stringify(valeur);
      if (apres === avant) return sortie;
      try {
        const etag = await this.ecrire(apres, lu.etag);
        this.ecritures += 1;
        if (lu.ecrit && !this.parTete) this.comparable = true;
        this.refus = this.reposJusqua = this.reposSur = 0;
        if (stockageEnLigne()) this.copie = { t: Date.now(), valeur, etag };
        return sortie;
      } catch (e) {
        if (conflit(e) && essai + 1 < ESSAIS) {
          refusee = lu.etag;
          await ecarter(memes);
          continue;
        }
        if (!conflit(e)) this.noterRefus(e);
        throw new StockageIndisponible(e);
      }
    }
  }

  private async pourEcrire(relire: boolean): Promise<Lu<T>> {
    if (!stockageEnLigne()) return this.local();
    this.auRepos(this.reposSur);
    if (!relire && this.copie && this.copie.etag !== "" && Date.now() - this.copie.t < TOUTE_FRAICHE) return this.copie;
    if (!relire && !this.parTete) return this.distant();
    for (let essai = 0; ; essai += 1) {
      // l'étiquette de l'API se demande d'abord : si le fichier change ensuite, l'écriture sera refusée, jamais forcée
      const tete = this.parTete ? await this.tete() : null;
      // une lecture déjà en cours est peut-être partie avant l'écriture de l'autre serveur : il en faut une neuve
      await this.enCours?.catch(() => undefined);
      const lu = await this.distant();
      if (!tete?.etag || lu.etag === null) return lu;
      // l'ancien contenu sous la nouvelle étiquette effacerait l'écriture d'un autre : on relit
      const autre = lu.octets !== tete.octets;
      if (!autre && !(lu.ecrit && tete.ecrit - lu.ecrit >= EN_RETARD)) return { ...lu, etag: tete.etag };
      if (essai < 4) await ecarter(essai + 1);
      else if (autre) throw new StockageIndisponible(new Error("lecture en retard"));
      else return { ...lu, etag: tete.etag };
    }
  }

  private async tete(): Promise<{ etag: string; ecrit: number; octets: number } | null> {
    try {
      const h = await head(this.nom, { abortSignal: delai(DELAI_LECTURE) });
      return { etag: h.etag || "", ecrit: h.uploadedAt.getTime(), octets: h.size };
    } catch (e) {
      if (e instanceof BlobNotFoundError) return null;
      this.noterRefus(e);
      throw new StockageIndisponible(e);
    }
  }

  private auRepos(jusqua: number) {
    if (Date.now() < jusqua) throw new StockageIndisponible(this.dernierRefus);
  }

  /**
   * cache : par le cache de Vercel (une lecture de l'original déjà partie convient aussi, jamais l'inverse).
   * sur : une écriture ou une lecture sûre, au repos plus court.
   */
  private async distant(cache = false, sur = true): Promise<Lu<T>> {
    const deja = this.enCours ?? (cache ? this.enCoursCache : null);
    if (deja) return deja;
    this.auRepos(sur ? this.reposSur : this.reposJusqua);
    const lecture = this.chercher(cache).finally(() => {
      if (cache) this.enCoursCache = null;
      else this.enCours = null;
    });
    if (cache) this.enCoursCache = lecture;
    else this.enCours = lecture;
    return lecture;
  }

  private async chercher(cache: boolean): Promise<Lu<T>> {
    const ecritures = this.ecritures;
    const t = () => Date.now() - (cache ? RETARD_CACHE : 0);
    let lu: Lu<T>;
    try {
      let r = await get(this.nom, { access: "private", useCache: cache, abortSignal: delai(DELAI_LECTURE) });
      // le cache dit « absent » : l'original le confirme
      if (!r && cache) {
        cache = false;
        r = await get(this.nom, { access: "private", useCache: false, abortSignal: delai(DELAI_LECTURE) });
      }
      if (!r) {
        // déjà lu une fois, puis introuvable : c'est le stockage qui va mal, pas le fichier qui a disparu
        if (this.copie && this.copie.etag !== null) throw new Error("introuvable");
        lu = { t: t(), valeur: this.vide(), etag: null };
      } else {
        if (r.statusCode !== 200 || !r.stream) throw new Error(`réponse ${r.statusCode}`);
        const texte = await new Response(r.stream).text();
        const brut: unknown = JSON.parse(texte);
        lu = {
          t: t(),
          valeur: this.forme(brut),
          etag: r.blob.etag.replace(/^W\//, ""),
          ecrit: r.blob.uploadedAt?.getTime(),
          octets: Buffer.byteLength(texte),
        };
      }
    } catch (e) {
      this.noterRefus(e);
      throw new StockageIndisponible(e);
    }
    this.refus = this.reposJusqua = 0;
    // une écriture (ou une lecture de l'original) est passée entre-temps : la copie qu'elle a laissée est plus récente
    if (ecritures === this.ecritures && !(this.copie && this.copie.t > lu.t)) this.copie = lu;
    return lu;
  }

  private noterRefus(cause: unknown) {
    this.dernierRefus = cause;
    const repos = REPOS[Math.min(this.refus, REPOS.length - 1)];
    this.reposJusqua = Date.now() + repos;
    this.reposSur = Date.now() + Math.min(repos, REPOS_SUR);
    this.refus += 1;
  }

  private async ecrire(texte: string, etag: string | null): Promise<string | null> {
    if (!stockageEnLigne()) {
      const fichier = this.chemin();
      await mkdir(path.dirname(fichier), { recursive: true });
      await writeFile(fichier, texte);
      return null;
    }
    if (etag === "") throw new Error("sans étiquette");
    const r = await put(this.nom, texte, {
      access: "private",
      addRandomSuffix: false,
      // jamais lu : on ne fait que créer ; s'il existe en réalité, l'écriture est refusée et rien n'est perdu
      allowOverwrite: etag !== null,
      ifMatch: etag ?? undefined,
      contentType: "application/json",
      abortSignal: delai(DELAI_ECRITURE),
    });
    return r.etag || "";
  }

  private chemin() {
    return path.join(process.cwd(), ".data", this.nom);
  }

  private async local(): Promise<Lu<T>> {
    try {
      return { t: Date.now(), valeur: this.forme(JSON.parse(await readFile(this.chemin(), "utf8"))), etag: null };
    } catch {
      return { t: Date.now(), valeur: this.vide(), etag: null };
    }
  }
}
