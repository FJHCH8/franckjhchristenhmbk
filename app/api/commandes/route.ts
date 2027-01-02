import { accordDans } from "@/lib/accord";
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { blocked, deviceHash, freshBucket, noteFail, plainText } from "@/lib/edit/securite";
import { clientIp, etatDeSession, origineOk, reponse, sessionDe, siPause, uneFois } from "@/lib/edit/http";
import { blocageConnu, readEtat, updateEtat, type CommandeRow, type Etat } from "@/lib/etoiles/etat";
import { auCentime, carteDe, CARTES, ligneCarte } from "@/lib/cartes";
import { enPaquets, FORMAT_CODE, FORMAT_MDP, saisieCarte, type CartePublique, type SuiviPublic } from "@/lib/commandes";
import { verrouLecture } from "@/lib/lecture";
import { connexionDe, marquerOmbre, statutRequete } from "@/lib/sanctions";

export const dynamic = "force-dynamic";

const APPAREIL = /^[A-Za-z0-9_-]{16,80}$/;
const MAX = 1000;

/** n chiffres tirés au sort */
const chiffres = (n: number) => Array.from({ length: n }, () => randomInt(10)).join("");
/** le mot de passe du suivi : 13 chiffres tirés au sort (« 7305-1948-26371 »), rendu une seule fois au client */
const tirerMdp = () => enPaquets(chiffres(13), [4, 4, 5]);
/** le code de suivi : le numéro du ticket puis huit chiffres au hasard (« 4821-5739-2046 ») */
const tirerCode = (numero: number) => enPaquets(`${numero}${chiffres(8)}`, [4, 4, 4]);
/** le serveur ne garde que l'empreinte (sel au hasard + sha256) */
const empreinte = (mdp: string, sel = randomBytes(12).toString("hex")) => `${sel}:${createHash("sha256").update(`${sel}|${mdp}`).digest("hex")}`;
const mdpOk = (c: CommandeRow, mdp: string) => {
  // une commande d'avant les mots de passe : le code suffit encore
  if (!c.mdp) return true;
  if (!FORMAT_MDP.test(mdp)) return false;
  const [sel = "", h = ""] = c.mdp.split(":");
  const a = Buffer.from(empreinte(mdp, sel).split(":")[1]!, "hex");
  const b = Buffer.from(h, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
};

const SUIVI_PAUSE = "Le stockage du site est en pause : le suivi reviendra à son retour.";

const publicDe = (c: CommandeRow): SuiviPublic => ({ code: c.code, numero: c.numero, articles: c.articles, total: c.total, etape: c.etape, annulee: c.annulee, journal: c.journal, ...(c.carte ? { carte: c.carte.montant } : {}) });

/**
 * Le suivi des commandes. En mode édition, GET ?tout=1 rend toutes les commandes, pour que Franck les fasse avancer.
 * Pour l'acheteur : POST { action: "suivre", suivis: [{ code, mdp }] } (le code et le mot de passe du ticket ; ils
 * passent dans le corps de la requête, jamais dans l'adresse, qui finit dans les journaux).
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  if (url.searchParams.get("tout") === "1") {
    const { payload } = sessionDe(req);
    if (!payload) return reponse({ erreur: "Requête refusée." }, 403);
    return etatDeSession(payload.sid)
      .then((s) => {
        if (!s) return reponse({ erreur: "Requête refusée." }, 403);
        // (ligneCarte range une ligne dans ce qu'on lui donne : pas dans la copie partagée)
        const etat = { ...s.etat, cartes: { ...s.etat.cartes } };
        const cartes: CartePublique[] = CARTES.map((c) => ({ id: c.id, valeur: c.valeur, ...ligneCarte(etat, c.id) }));
        return reponse({ edition: true, commandes: [...etat.commandes].sort((a, b) => b.t - a.t).map(publicDe), cartes });
      })
      .catch(siPause(SUIVI_PAUSE));
  }
  // l'ancien suivi par le seul code : seulement à une page du site (même origine, accord, pas un ordinateur fermé)
  const refus = await verrouLecture(req);
  if (refus) return refus;
  // seulement les commandes d'avant les mots de passe
  const codes = (url.searchParams.get("codes") ?? "")
    .split(",")
    .map((c) => c.trim().toUpperCase())
    .filter((c) => FORMAT_CODE.test(c))
    .slice(0, 12);
  if (!codes.length) return reponse({ commandes: [], inconnus: [] });
  return readEtat().then((etat) => {
    const trouvees = codes.map((c) => etat.commandes.find((x) => x.code === c && !x.mdp)).filter((c): c is CommandeRow => !!c);
    return reponse({ commandes: trouvees.map(publicDe), inconnus: absents(etat, codes) });
  }, siPause(SUIVI_PAUSE));
}

/** Pas une seule commande : c'est plus sûrement un stockage qui va mal (fichier dit absent) qu'une boutique vide. */
const absents = (etat: Etat, codes: string[]) => (etat.commandes.length ? codes.filter((code) => !etat.commandes.some((c) => c.code === code)) : []);

let relu = 0;
/**
 * Les codes vraiment inconnus. Le navigateur les efface de sa liste : il faut en être sûr. L'état est donc relu (la
 * commande vient peut-être d'arriver par un autre serveur), au plus une fois toutes les 2 s ; sinon, on n'en dit rien.
 */
async function vraimentInconnus(codes: string[]) {
  if (!codes.length || Date.now() - relu < 2_000) return [];
  relu = Date.now();
  const etat = await readEtat(0).catch(() => null);
  return etat ? absents(etat, codes) : [];
}

/** L'acheteur suit ses commandes : chaque code doit venir avec son mot de passe. Les essais ratés sont comptés. */
async function suivre(req: Request, body: Record<string, unknown>, ombre: boolean) {
  const demandes = (Array.isArray(body.suivis) ? body.suivis : [])
    .map((x) => (x && typeof x === "object" ? (x as Record<string, unknown>) : {}))
    .map((x) => ({ code: String(x.code ?? "").trim().toUpperCase(), mdp: String(x.mdp ?? "").trim().toUpperCase() }))
    .filter((x) => FORMAT_CODE.test(x.code))
    .slice(0, 12);
  if (!demandes.length) return reponse({ commandes: [], inconnus: [], refuses: [] });
  const cle = `suivi:${clientIp(req)}`;
  const trop = () => reponse({ erreur: "Trop d’essais. Réessayez dans un quart d’heure." }, 429);
  if (blocageConnu(cle)) return trop();
  return updateEtat((etat) => {
    const now = Date.now();
    if (blocked(etat.ip[cle] ?? freshBucket(), now)) return null;
    const commandes: SuiviPublic[] = [];
    const inconnus: string[] = [];
    const refuses: string[] = [];
    for (const d of demandes) {
      const c = etat.commandes.find((x) => x.code === d.code);
      if (!c) inconnus.push(d.code);
      // dans l'ombre, aucun mot de passe n'est jamais bon : la force brute ne mène à rien
      else if (ombre || !mdpOk(c, d.mdp)) refuses.push(d.code);
      else commandes.push(publicDe(c));
    }
    // un mauvais mot de passe compte comme un essai raté (au plus 10 par quart d'heure depuis une même adresse)
    if (refuses.length) noteFail((etat.ip[cle] ??= freshBucket()), now, 10);
    return { commandes, inconnus, refuses, force: (etat.ip[cle]?.level ?? 0) >= 3 };
  })
    .then(async (v) => {
      if (!v) return trop();
      // au troisième blocage d'affilée (30 mauvais mots de passe), la connexion passe dans l'ombre
      if (v.force && !ombre) void marquerOmbre(connexionDe(req.headers), "force-brute");
      return reponse({ commandes: v.commandes, inconnus: await vraimentInconnus(v.inconnus), refuses: v.refuses });
    })
    .catch(siPause(SUIVI_PAUSE));
}

/** Une commande vient d'être passée (le ticket est détaché) : elle reçoit son code de suivi, une fois enregistrée. */
export async function POST(req: Request) {
  if (!origineOk(req)) return reponse({ erreur: "Requête refusée." }, 403);
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return reponse({ erreur: "Requête refusée." }, 400);
  }
  const s = await statutRequete(req);
  if (s.ban) return reponse({ erreur: "Requête refusée." }, 403);
  // sans l'accord d'entrée (lois et cookies), rien ne s'envoie : on ne passe pas par-dessus l'écran d'entrée
  if (!accordDans(req)) return reponse({ erreur: "Requête refusée." }, 403);
  if (body.action === "suivre") return suivre(req, body, !!s.ombre);
  const numero = Math.round(Number(body.numero));
  const appareil = typeof body.appareil === "string" ? body.appareil : "";
  const articles = (Array.isArray(body.articles) ? body.articles : []).map((a) => plainText(a, 60)).filter(Boolean).slice(0, 20);
  const total = plainText(body.total, 48);
  // la carte cadeau (facultative) : son code, et ce qu'il y a à payer
  const codeCarte = typeof body.carte === "string" ? saisieCarte(body.carte.slice(0, 40)) : "";
  const aPayer = auCentime(Math.max(0, Math.min(100_000, Number(body.montant) || 0)));
  if (!(numero >= 1000 && numero <= 9999) || !APPAREIL.test(appareil) || !articles.length || !total) return reponse({ erreur: "Commande incomplète." }, 400);
  // dans l'ombre : un code et un mot de passe semblent donnés, mais la commande n'est pas gardée
  if (s.ombre) {
    if (codeCarte) return reponse({ erreur: "Ce code de carte n’est pas bon." }, 409);
    return reponse({ ok: true, code: tirerCode(numero), mdp: tirerMdp() });
  }
  const ip = clientIp(req);
  const auteur = deviceHash(appareil, "commande");
  const trop = () => reponse({ erreur: "Trop de commandes. Réessayez plus tard." }, 429);
  if (blocageConnu(`cmd:${ip}`)) return trop();
  const chercher = uneFois(() => carteDe(codeCarte));
  // (rejouée, la commande est tirée à neuf : le code rendu au client est toujours celui qui est enregistré)
  return updateEtat(async (etat) => {
    const now = Date.now();
    const bucket = (etat.ip[`cmd:${ip}`] ??= freshBucket());
    if (blocked(bucket, now)) return trop();
    // au plus 8 commandes par quart d'heure depuis une même adresse
    noteFail(bucket, now, 8);
    // le même ticket envoyé deux fois (double appui, rechargement) garde son code
    const deja = etat.commandes.find((c) => c.numero === numero && c.auteur === auteur && now - c.t < 24 * 3600 * 1000);
    // (le mot de passe n'étant gardé qu'en empreinte, il en reçoit un nouveau : seul le dernier ticket compte)
    if (deja) {
      const mdp = tirerMdp();
      deja.mdp = empreinte(mdp);
      return reponse({ ok: true, code: deja.code, mdp, ...(deja.carte ? { carte: deja.carte.montant } : {}) });
    }
    // la carte cadeau est débitée avec la commande, ou la commande n'est pas prise
    let carte: CommandeRow["carte"];
    if (codeCarte) {
      const essais = (etat.ip[`carte:${ip}`] ??= freshBucket());
      if (blocked(essais, now)) return reponse({ erreur: "Trop d’essais. Réessayez dans un quart d’heure." }, 429);
      const c = await chercher();
      const ligne = c ? ligneCarte(etat, c.id) : null;
      if (!c || !ligne || ligne.bloquee) {
        noteFail(essais, now, 6);
        return reponse({ erreur: "Ce code de carte n’est pas bon." }, 409);
      }
      const montant = auCentime(Math.min(ligne.reste, aPayer));
      if (montant <= 0) return reponse({ erreur: "Cette carte est déjà utilisée." }, 409);
      ligne.reste = auCentime(ligne.reste - montant);
      ligne.usages.push({ t: now, montant, numero });
      carte = { id: c.id, montant };
    }
    let code = "";
    do code = tirerCode(numero);
    while (etat.commandes.some((c) => c.code === code));
    const mdp = tirerMdp();
    etat.commandes.push({ code, numero, articles, total, etape: 0, annulee: false, journal: [now], auteur, t: now, mdp: empreinte(mdp), ...(carte ? { carte } : {}) });
    // on garde au plus 1000 commandes : partent d'abord les plus anciennes livrées ou annulées, puis les plus anciennes
    while (etat.commandes.length > MAX) {
      const k = etat.commandes.findIndex((c) => c.annulee || c.etape >= 5);
      etat.commandes.splice(k >= 0 ? k : 0, 1);
    }
    return reponse({ ok: true, code, mdp, ...(carte ? { carte: carte.montant } : {}) });
  }).catch(siPause("Le stockage du site est en pause : la commande n’a pas été enregistrée."));
}
