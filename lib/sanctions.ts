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
 * En ligne, le registre est un fichier privé de Vercel Blob (sanctions.json) ; en local, .data/sanctions.json
 * (lib/registre.ts). Chaque requête au stockage est comptée par l'hébergeur, alors :
 *  — Lire : une copie reste en mémoire, vieille de 5 minutes au plus pour une page et de 30 pour un fichier du site.
 *    Une marque, une ombre ou son effacement valent tout de suite sur le serveur qui les pose ; sur les autres, une fois
 *    envoyés, au plus tard après ce délai. Le sceau et le cookie de levée, signés, n'attendent rien : ils ne lisent rien.
 *    Qui a tout effacé doit redonner son accord : app/api/accord cherche alors sa marque dans une copie de 15 secondes.
 *  — Écrire : ce qui change attend en mémoire (où il compte déjà) et part en un seul envoi. Les routes de l'API
 *    envoient tout de suite. Le garde (proxy.ts) envoie un ban ou un scanner juste après la réponse, 3 fois par heure
 *    pour une même adresse et 20 fois en tout ; au-delà (un script qui insiste), pas plus d'une fois par 10 minutes pour
 *    les bans et par demi-heure pour les scanners. Les robots déclarés : une fois par heure, quel que soit leur nombre.
 *    Une marque déjà là et encore longue n'est pas réécrite.
 *  — Stockage en panne : la dernière copie sert ; sans copie, le site s'ouvre comme pour un visiteur sans marque (les
 *    bans par cookie signé, Android, adresse IP et ordinateur n'ont pas besoin du registre). Rien n'est écrit ; ce
 *    qui attend repart au retour du stockage, si le serveur tourne encore.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { after } from "next/server";
import { cookiesDe } from "@/lib/cookies";
import { leveeValide, COOKIE_LEVE, DUREE_LEVEE } from "@/lib/levee";
import { Registre } from "@/lib/registre";

export const COOKIE_SCEAU = "fjhc-ban-sceau";
const JOUR = 24 * 3600 * 1000;
export const DUREE_MARQUE = 30 * JOUR;
export const DUREE_OMBRE = 30 * JOUR;

export type MotifOmbre = "robot" | "scanner" | "piege" | "pot-de-miel" | "force-brute" | "trop-vite";
type Ban = { n: string; c: string; fin: number };
type Ombre = { m: MotifOmbre; fin: number; t: number };
type Marques = { bans: Record<string, Ban>; ombres: Record<string, Ombre> };

const MAX = 20000;
/** L'âge accepté d'une copie : pour une page (ou une route), et pour un fichier (sa page vient d'être vérifiée). */
const AGE_PAGE = 5 * 60_000;
export const AGE_FICHIER = 30 * 60_000;
/**
 * Le temps entre deux envois groupés du garde, selon ce qui attend (tout part ensemble). Un robot déclaré attend
 * toujours : il est déjà dans l'ombre par son nom (statut).
 */
const ENTRE_BANS = 10 * 60_000;
const ENTRE_OMBRES = 30 * 60_000;
const ENTRE_ROBOTS = 60 * 60_000;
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

const vide = (): Marques => ({ bans: {}, ombres: {} });
/** Un changement pas encore écrit : la marque posée (null : effacée), et quand. */
type Attente<T> = { v: T | null; t: number };
type Memoire = {
  registre: Registre<Marques>;
  bans: Map<string, Attente<Ban>>;
  ombres: Map<string, Attente<Ombre>>;
  /** le dernier envoi ; le plus vieux changement en attente ; le temps entre deux envois que demande ce qui attend */
  envoi: number;
  depuis: number;
  entre: number;
};
// globalThis : chaque route a sa copie du module, la mémoire doit être la même pour toutes
const M: Memoire = ((globalThis as { __fjhcSanctions?: Memoire }).__fjhcSanctions ??= {
  registre: new Registre<Marques>("sanctions.json", vide, (brut) => {
    const v = brut as Partial<Marques> | null;
    return { bans: v?.bans ?? {}, ombres: v?.ombres ?? {} };
  }),
  bans: new Map(),
  ombres: new Map(),
  envoi: 0,
  depuis: 0,
  entre: ENTRE_ROBOTS,
});

/** Ce que ce serveur sait d'un visiteur : les changements en attente passent avant la copie du registre. */
const banDe = (r: Marques, k: string, now: number) => {
  const b = M.bans.has(k) ? M.bans.get(k)!.v : r.bans[k];
  return b && b.fin > now ? b : null;
};
const ombreDe = (r: Marques, k: string, now: number) => {
  const o = M.ombres.has(k) ? M.ombres.get(k)!.v : r.ombres[k];
  return o && o.fin > now ? o : null;
};
/** La même marque, et encore longue : inutile de la réécrire. */
const suffit = (b: Ban | null | undefined, n: string, c: string, now: number) => !!b && b.n === n && b.c === c && b.fin > now + DUREE_MARQUE / 2;

function retenir<T>(ou: Map<string, Attente<T>>, k: string, v: T | null, entre: number) {
  if (!M.bans.size && !M.ombres.size) M.depuis = Date.now();
  // la mémoire ne grossit pas sans fin : le plus vieux changement part
  if (!ou.has(k) && ou.size >= MAX / 4) ou.delete(ou.keys().next().value!);
  ou.set(k, { v, t: Date.now() });
  M.entre = Math.min(M.entre, entre);
}

/** Envoie en une fois tout ce qui attend. Ne lève jamais d'erreur : ce qui n'a pas pu partir reste en attente. */
function envoyer(): Promise<void> {
  M.envoi = Date.now();
  let bans: [string, Attente<Ban>][] = [];
  let ombres: [string, Attente<Ombre>][] = [];
  return M.registre
    .modifier((r, now) => {
      bans = [...M.bans];
      ombres = [...M.ombres];
      let change = false;
      for (const [k, { v, t }] of bans) {
        const la = r.bans[k];
        // rien à effacer, déjà marqué, ou une marque posée ailleurs depuis : on ne touche à rien
        if (la ? la.fin - DUREE_MARQUE > t || (v && suffit(la, v.n, v.c, now)) : !v) continue;
        if (v) r.bans[k] = v;
        else delete r.bans[k];
        change = true;
      }
      for (const [k, { v, t }] of ombres) {
        const la = r.ombres[k];
        if (v ? la && la.fin > now : !la || la.t > t) continue;
        if (v) r.ombres[k] = v;
        else delete r.ombres[k];
        change = true;
      }
      if (!change) return;
      // les marques finies partent
      for (const [k, v] of Object.entries(r.bans)) if (v.fin <= now) delete r.bans[k];
      for (const [k, v] of Object.entries(r.ombres)) if (v.fin <= now) delete r.ombres[k];
      // le registre ne grossit pas sans fin : les plus vieilles ombres partent d'abord
      const vieilles = Object.entries(r.ombres).sort((a, b) => a[1].t - b[1].t);
      while (vieilles.length + Object.keys(r.bans).length > MAX && vieilles.length) delete r.ombres[vieilles.shift()![0]];
    })
    .then(
      () => {
        for (const [k, x] of bans) if (M.bans.get(k) === x) M.bans.delete(k);
        for (const [k, x] of ombres) if (M.ombres.get(k) === x) M.ombres.delete(k);
        M.depuis = Date.now();
        if (!M.bans.size && !M.ombres.size) M.entre = ENTRE_ROBOTS;
      },
      () => undefined,
    );
}

/** Après la réponse : le visiteur n'attend pas, et l'hébergeur garde le serveur éveillé jusqu'au bout. */
export function apresReponse(f: () => Promise<unknown>) {
  try {
    after(f);
  } catch {
    // hors d'une requête (essais)
    void f();
  }
}

/** L'envoi groupé, quand son heure est venue. */
function envoyerSiTemps() {
  const now = Date.now();
  if ((!M.bans.size && !M.ombres.size) || now - M.envoi < M.entre) return;
  if (M.entre === ENTRE_ROBOTS && now - M.depuis < ENTRE_ROBOTS) return;
  // (tout de suite : deux requêtes en même temps ne font qu'un envoi)
  M.envoi = now;
  apresReponse(envoyer);
}

/**
 * Un ban ou un scanner vu par le garde part tout de suite après la réponse : 3 fois par heure pour une même adresse et 20
 * fois en tout (par serveur). Au-delà, c'est un script : envoi groupé.
 */
const H = { heure: 0, tout: 0, par: new Map<string, number>() };
function peutPartir(k: string, now = Date.now()) {
  const heure = Math.floor(now / 3_600_000);
  if (H.heure !== heure) Object.assign(H, { heure, tout: 0, par: new Map() });
  const n = (H.par.get(k) ?? 0) + 1;
  H.par.set(k, n);
  return n <= 3 && ++H.tout <= 20;
}

/** fond (proxy.ts) : avec la copie telle qu'elle est, sans lecture, envoyé après la réponse. Sinon : envoyé tout de suite. */
async function changer(fond: boolean, fn: (r: Marques, now: number) => boolean, presse = "") {
  const r = (fond ? M.registre.enMemoire() : await M.registre.lire(AGE_PAGE).catch(() => null)) ?? vide();
  if (!fn(r, Date.now())) return;
  if (!fond) await envoyer();
  else if (presse && peutPartir(presse)) apresReponse(envoyer);
  else envoyerSiTemps();
}
/** Un appel que la route n'attend pas va quand même au bout. */
const suivre = (p: Promise<void>, fond: boolean) => {
  if (!fond) apresReponse(() => p);
  return p;
};

/** Marque l'appareil banni (le n° de dossier et la cause le suivront s'il efface tout). */
export function marquerBan(c: Connexion, numero: string, cause: string, fond = false) {
  const { appareil } = empreintes(c);
  if (!appareil) return Promise.resolve();
  const p = changer(fond, (r, now) => {
    if (suffit(banDe(r, appareil, now), numero, cause, now)) return false;
    retenir(M.bans, appareil, { n: numero, c: cause, fin: now + DUREE_MARQUE }, ENTRE_BANS);
    return true;
  }, empreintes(c).reseau);
  return suivre(p, fond);
}

/** Met la connexion dans l'ombre (shadowban). Rien à faire si elle y est déjà. */
export function marquerOmbre(c: Connexion, motif: MotifOmbre, fond = false) {
  const { reseau: k } = empreintes(c);
  if (!k) return Promise.resolve();
  const p = changer(fond, (r, now) => {
    if (ombreDe(r, k, now)) return false;
    retenir(M.ombres, k, { m: motif, fin: now + DUREE_OMBRE, t: now }, !fond ? ENTRE_BANS : motif === "robot" ? ENTRE_ROBOTS : ENTRE_OMBRES);
    return true;
  }, motif === "robot" ? "" : k);
  return suivre(p, fond);
}

/** La levée par Franck (pharmacie, édition) : la marque et l'ombre de cette connexion s'effacent. */
export function effacer(c: Connexion, fond = false): Promise<void> {
  const { appareil, reseau: k } = empreintes(c);
  if (!appareil) return Promise.resolve();
  const r = M.registre.enMemoire();
  if (fond && r && !r.bans[appareil] && !r.ombres[k]) {
    // rien au registre : ce qui attendait encore n'est pas envoyé
    M.bans.delete(appareil);
    M.ombres.delete(k);
    return Promise.resolve();
  }
  retenir(M.bans, appareil, null, ENTRE_BANS);
  retenir(M.ombres, k, null, ENTRE_BANS);
  if (!fond) return suivre(envoyer(), false);
  apresReponse(envoyer);
  return Promise.resolve();
}

export type Statut = { leve: boolean; ban: { n: string; c: string } | null; ombre: MotifOmbre | null };

/** Vrai si Franck a levé le ban de cet appareil (cookie signé : rien n'est lu dans le stockage). */
export const leveSignee = (cookie: (nom: string) => string | undefined) => leveeValide(cookie(COOKIE_LEVE), process.env.EDIT_SESSION_SECRET?.trim());

/**
 * Où en est ce visiteur ? `cookie(nom)` lit ses cookies ; `max` : l'âge accepté de la copie du registre.
 * banSeul (proxy.ts, qui ne se sert pas de l'ombre) : un sceau répond à lui seul, sans lecture.
 */
export async function statut(c: Connexion, cookie: (nom: string) => string | undefined, max = AGE_PAGE, banSeul = false): Promise<Statut> {
  envoyerSiTemps();
  const sce = lireSceau(cookie(COOKIE_SCEAU));
  // un appareil dont Franck a levé le ban échappe à la marque et à l'ombre ; un nouveau ban (sceau) le reprend
  if (await leveSignee(cookie)) {
    // ce que ce serveur gardait encore contre lui d'avant la levée ne part plus
    const le = Number(cookie(COOKIE_LEVE)?.split(".")[0]) - DUREE_LEVEE;
    const e = empreintes(c);
    const b = M.bans.get(e.appareil), o = M.ombres.get(e.reseau);
    if (b?.v && b.t <= le) M.bans.delete(e.appareil);
    if (o?.v && o.t <= le) M.ombres.delete(e.reseau);
    return { leve: true, ban: sce, ombre: null };
  }
  const r = (sce && banSeul ? M.registre.enMemoire() : await M.registre.lire(max).catch(() => null)) ?? vide();
  const { appareil, reseau: k } = empreintes(c);
  const now = Date.now();
  const marque = appareil ? banDe(r, appareil, now) : null;
  return {
    leve: false,
    ban: sce ?? (marque && { n: marque.n, c: marque.c }),
    ombre: (k ? ombreDe(r, k, now)?.m : null) ?? (estRobot(c.ua) ? "robot" : null),
  };
}

const ACCORDS = { heure: 0, n: 0 };
/**
 * Le ban de ce visiteur, d'après une copie de 15 secondes au plus (app/api/accord). Au-delà de 60 accords par heure (un
 * script), la copie ordinaire : chaque lecture est comptée.
 */
export function marqueFraiche(req: Request, now = Date.now()) {
  const heure = Math.floor(now / 3_600_000);
  if (ACCORDS.heure !== heure) Object.assign(ACCORDS, { heure, n: 0 });
  return statutRequete(req, ++ACCORDS.n <= 60 ? 15_000 : AGE_PAGE).then((s) => s.ban);
}

/** Le même, pour une route d'API (cookies lus dans l'en-tête). */
export function statutRequete(req: Request, max = AGE_PAGE) {
  const jar = cookiesDe(req.headers.get("cookie"));
  return statut(connexionDe(req.headers), (n) => jar.get(n), max);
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
