/**
 * Le registre des sanctions, côté serveur : ce qui garde un banni banni quand il efface tout, et le mode « ombre ».
 *
 *  — Le sceau : un cookie httpOnly signé (HMAC SHA-256 avec EDIT_SESSION_SECRET) qui porte le n° de dossier et la
 *    cause. La page ne peut pas le lire ni le modifier ; tant qu'il est là, proxy.ts remet les cookies du ban.
 *  — La marque : une empreinte de la connexion (adresse IP + navigateur exact + langue, passés dans un HMAC : ni
 *    l'adresse ni le navigateur ne sont gardés en clair). Un banni qui efface cookies et stockage revient avec la
 *    même empreinte et retombe sur la page de ban. Le navigateur fait partie de l'empreinte pour ne pas bannir les
 *    inconnus qui partagent la même adresse (réseau mobile, wifi public). La marque dure 30 jours : les adresses
 *    changent de main.
 *  — L'ombre (shadowban) : pour les robots, scanners et attaques. Le visiteur voit le site normalement, mais rien
 *    de ce qu'il envoie n'est gardé : ses avis restent « en attente » pour toujours, ses cœurs et ses commandes ne
 *    comptent pas, le suivi refuse tous ses mots de passe. Il n'en sait rien. Elle dure 30 jours.
 *
 * En ligne, le registre est un fichier privé de Vercel Blob (sanctions.json) ; en local, .data/sanctions.json.
 * proxy.ts le relit au plus toutes les 15 secondes (une copie reste en mémoire).
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, put } from "@vercel/blob";
import { leveeValide, COOKIE_LEVE } from "@/lib/levee";

export const COOKIE_SCEAU = "fjhc-ban-sceau";
const JOUR = 24 * 3600 * 1000;
export const DUREE_MARQUE = 30 * JOUR;
export const DUREE_OMBRE = 30 * JOUR;

export type MotifOmbre = "robot" | "scanner" | "piege" | "pot-de-miel" | "force-brute" | "trop-vite";
type Ban = { n: string; c: string; fin: number };
type Ombre = { m: MotifOmbre; fin: number; t: number };
type Registre = { bans: Record<string, Ban>; ombres: Record<string, Ombre> };

const MAX = 20000;
const FICHIER = path.join(process.cwd(), ".data", "sanctions.json");
const BLOB = "sanctions.json";
const enLigne = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
/** sans secret (en local), une clé fixe : les empreintes restent illisibles, mais ne valent rien ailleurs */
const secret = () => process.env.EDIT_SESSION_SECRET?.trim() || "fjhc-local-sans-secret";
const hmac = (texte: string) => createHmac("sha256", secret()).update(texte).digest("base64url");

/* ---------------- l'empreinte de la connexion ---------------- */

/** IPv6 : le préfixe /64 (un appareil en change le reste à volonté) ; IPv4 : l'adresse entière. */
function reseau(ip: string) {
  const x = ip.trim().toLowerCase();
  if (!x.includes(":")) return x;
  const g = x.split("::")[0]!.split(":");
  while (g.length < 4) g.push("0");
  return g.slice(0, 4).join(":");
}

export type Connexion = { ip: string; ua: string; langue: string };

export function connexionDe(headers: Headers): Connexion {
  return {
    ip: (headers.get("x-forwarded-for") ?? "").split(",")[0]!.trim() || headers.get("x-real-ip") || "",
    ua: headers.get("user-agent") ?? "",
    langue: (headers.get("accept-language") ?? "").split(",")[0]!.trim().toLowerCase(),
  };
}

/** L'empreinte d'un appareil sur une connexion (pour le ban), et celle de la connexion seule (pour l'ombre). */
export function empreintes(c: Connexion) {
  if (!c.ip) return { appareil: "", reseau: "" };
  const r = reseau(c.ip);
  return { appareil: hmac(`app|${r}|${c.ua}|${c.langue}`).slice(0, 22), reseau: hmac(`res|${r}`).slice(0, 22) };
}

/* ---------------- le sceau ---------------- */

export function sceau(numero: string, cause: string) {
  return `${numero}.${cause}.${hmac(`sceau|${numero}|${cause}`).slice(0, 32)}`;
}

export function lireSceau(valeur: string | undefined): { n: string; c: string } | null {
  if (!valeur) return null;
  const [n = "", c = "", mac = ""] = valeur.split(".");
  if (!n || !c || mac.length !== 32) return null;
  const a = Buffer.from(mac);
  const b = Buffer.from(hmac(`sceau|${n}|${c}`).slice(0, 32));
  return a.length === b.length && timingSafeEqual(a, b) ? { n, c } : null;
}

/* ---------------- le registre ---------------- */

const vide = (): Registre => ({ bans: {}, ombres: {} });
let copie: { t: number; r: Registre } | null = null;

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
  let texte: string;
  if (enLigne()) {
    const r = await get(BLOB, { access: "private", useCache: false, abortSignal: delai(6_000) });
    if (!r) return neuf(vide());
    if (r.statusCode !== 200 || !r.stream) throw new Error("registre illisible");
    texte = await new Response(r.stream).text();
  } else {
    const lu = await readFile(FICHIER, "utf8").catch(() => null);
    if (lu === null) return vide();
    texte = lu;
  }
  const v = JSON.parse(texte) as Partial<Registre>;
  return { bans: v.bans ?? {}, ombres: v.ombres ?? {} };
}
/** Stockage en panne : la dernière copie connue (un banni le reste), sinon rien. */
const lire = () => charger().catch(() => copie?.r ?? vide());

async function ecrire(r: Registre) {
  const texte = JSON.stringify(r);
  if (enLigne()) {
    await put(BLOB, texte, { access: "private", allowOverwrite: !neufs.has(r), addRandomSuffix: false, contentType: "application/json", abortSignal: delai(15_000) });
    neufs.delete(r);
    return;
  }
  await mkdir(path.dirname(FICHIER), { recursive: true });
  await writeFile(FICHIER, texte);
}

/** Le registre, relu au plus toutes les 15 secondes. */
async function registre(frais = false) {
  const now = Date.now();
  if (!frais && copie && now - copie.t < 15_000) return copie.r;
  const r = await lire();
  copie = { t: now, r };
  return r;
}

let file: Promise<unknown> = Promise.resolve();
function modifier(fn: (r: Registre, now: number) => boolean | void) {
  const tache = file.then(async () => {
    const r = await charger().catch((e) => {
      // stockage en panne : la sanction (ou la levée) vaut au moins sur ce serveur ; rien n'est écrit
      fn((copie ??= { t: 0, r: vide() }).r, Date.now());
      throw e;
    });
    const now = Date.now();
    // les marques finies partent
    for (const [k, v] of Object.entries(r.bans)) if (v.fin <= now) delete r.bans[k];
    for (const [k, v] of Object.entries(r.ombres)) if (v.fin <= now) delete r.ombres[k];
    if (fn(r, now) === false) return;
    // le registre ne grossit pas sans fin : les plus vieilles ombres partent d'abord
    const ombres = Object.entries(r.ombres).sort((a, b) => a[1].t - b[1].t);
    while (ombres.length + Object.keys(r.bans).length > MAX && ombres.length) delete r.ombres[ombres.shift()![0]];
    await ecrire(r);
    copie = { t: Date.now(), r };
  });
  file = tache.catch(() => undefined);
  return tache.catch(() => undefined);
}

/** Marque l'appareil banni (le n° de dossier et la cause le suivront s'il efface tout). */
export function marquerBan(c: Connexion, numero: string, cause: string) {
  const { appareil } = empreintes(c);
  if (!appareil) return Promise.resolve();
  return modifier((r, now) => {
    r.bans[appareil] = { n: numero, c: cause, fin: now + DUREE_MARQUE };
  });
}

/** Met la connexion dans l'ombre (shadowban). Ne réécrit pas le registre si elle y est déjà. */
export async function marquerOmbre(c: Connexion, motif: MotifOmbre) {
  const { reseau: k } = empreintes(c);
  if (!k) return;
  const r = await registre();
  if (r.ombres[k] && r.ombres[k].fin > Date.now()) return;
  await modifier((reg, now) => {
    if (reg.ombres[k] && reg.ombres[k].fin > now) return false;
    reg.ombres[k] = { m: motif, fin: now + DUREE_OMBRE, t: now };
  });
}

/** La levée par Franck (pharmacie) : la marque et l'ombre de cette connexion s'effacent. */
export function effacer(c: Connexion) {
  const { appareil, reseau: k } = empreintes(c);
  return modifier((r) => {
    if (!r.bans[appareil] && !r.ombres[k]) return false;
    delete r.bans[appareil];
    delete r.ombres[k];
  });
}

export type Statut = { leve: boolean; ban: { n: string; c: string } | null; ombre: MotifOmbre | null };

/**
 * Où en est ce visiteur ? `cookie(nom)` lit ses cookies.
 */
export async function statut(c: Connexion, cookie: (nom: string) => string | undefined): Promise<Statut> {
  const sce = lireSceau(cookie(COOKIE_SCEAU));
  // un appareil dont Franck a levé le ban échappe à la marque et à l'ombre ; un nouveau ban (sceau) le reprend
  if (await leveeValide(cookie(COOKIE_LEVE), process.env.EDIT_SESSION_SECRET?.trim())) return { leve: true, ban: sce, ombre: null };
  const r = await registre().catch(vide);
  const { appareil, reseau: k } = empreintes(c);
  const now = Date.now();
  const marque = appareil ? r.bans[appareil] : undefined;
  const ombre = k ? r.ombres[k] : undefined;
  return {
    leve: false,
    ban: sce ?? (marque && marque.fin > now ? { n: marque.n, c: marque.c } : null),
    ombre: ombre && ombre.fin > now ? ombre.m : null,
  };
}

/** Le même, pour une route d'API (cookies lus dans l'en-tête). */
export function statutRequete(req: Request) {
  const jar = new Map<string, string>();
  for (const part of (req.headers.get("cookie") ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) jar.set(part.slice(0, i).trim(), decodeURIComponent(part.slice(i + 1).trim()));
  }
  return statut(connexionDe(req.headers), (n) => jar.get(n));
}

/* ---------------- ce qui trahit un robot ou un scanner ---------------- */

/** Les moteurs de recherche et les aperçus de liens : jamais dans l'ombre. */
export const ROBOT_POLI = /googlebot|google-inspectiontool|bingbot|applebot|duckduckbot|yandex|baiduspider|qwantify|ecosia|facebookexternalhit|twitterbot|slackbot|discordbot|whatsapp|telegrambot|linkedinbot|embedly|skypeuripreview|pinterest|redditbot|vercel/i;
/** Les outils d'aspiration, les navigateurs pilotés et les robots des intelligences artificielles (les mêmes que dans app/robots.ts). */
export const ROBOT = /headlesschrome|phantomjs|puppeteer|playwright|selenium|webdriver|curl\/|wget\/|python-requests|python-urllib|aiohttp|httpx|go-http-client|scrapy|node-fetch|axios\/|okhttp|libwww-perl|java\/|httpclient|masscan|zgrab|nikto|sqlmap|nuclei|nmap|libcurl|httrack|webcopier|sitesucker|offline explorer|teleport pro|gptbot|chatgpt-user|oai-searchbot|claudebot|claude-web|claude-user|claude-searchbot|anthropic-ai|ccbot|perplexitybot|perplexity-user|bytespider|amazonbot|meta-externalagent|meta-externalfetcher|cohere-ai|cohere-training-data-crawler|diffbot|imagesiftbot|omgilibot|webzio|youbot|timpibot|ai2bot|friendlycrawler|img2dataset|mistralai-user|duckassistbot|petalbot|kangaroo bot/i;
export const estRobot = (ua: string) => !ROBOT_POLI.test(ua) && (ROBOT.test(ua) || ua.trim().length < 12);

/** Les adresses que seuls les scanners de failles visitent. */
export const SCANNER = /^\/(?:\.env|\.git|\.aws|\.ssh|\.htaccess|\.ds_store|wp-admin|wp-login|wp-content|wp-includes|wp-config|xmlrpc|phpmyadmin|pma|cgi-bin|vendor\/phpunit|actuator|server-status|boaform|owa\/|autodiscover|.*\.(?:php\d?|asp|aspx|jsp|cgi|sql|bak|env)$)/i;
/** Le piège : un lien invisible, interdit aux robots par robots.txt ; seul un robot qui ignore les règles le suit. */
export const PIEGE = "/acces-reserve";
