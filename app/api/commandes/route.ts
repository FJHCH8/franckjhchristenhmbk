import { randomInt } from "node:crypto";
import { blocked, deviceHash, freshBucket, noteFail, plainText } from "@/lib/edit/securite";
import { clientIp, origineOk, reponse, sessionValide } from "@/lib/edit/http";
import { readEtat, updateEtat, type CommandeRow } from "@/lib/etoiles/etat";
import { FORMAT_CODE, LETTRES_CODE, type SuiviPublic } from "@/lib/commandes";

export const dynamic = "force-dynamic";

const APPAREIL = /^[A-Za-z0-9_-]{16,80}$/;
const MAX = 1000;

const publicDe = (c: CommandeRow): SuiviPublic => ({ code: c.code, numero: c.numero, articles: c.articles, total: c.total, etape: c.etape, annulee: c.annulee, journal: c.journal });

/**
 * Le suivi des commandes. GET ?codes=4821-K7QX,… : l'état de ces commandes (le code suffit, sans compte).
 * En mode édition, GET ?tout=1 rend toutes les commandes, pour que Franck les fasse avancer.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const etat = await readEtat();
  if (url.searchParams.get("tout") === "1") {
    if (!(await sessionValide(req.headers.get("cookie")))) return reponse({ erreur: "Requête refusée." }, 403);
    return reponse({ edition: true, commandes: [...etat.commandes].sort((a, b) => b.t - a.t).map(publicDe) });
  }
  const codes = (url.searchParams.get("codes") ?? "")
    .split(",")
    .map((c) => c.trim().toUpperCase())
    .filter((c) => FORMAT_CODE.test(c))
    .slice(0, 12);
  const trouvees = codes.map((c) => etat.commandes.find((x) => x.code === c)).filter((c): c is CommandeRow => !!c);
  return reponse({ commandes: trouvees.map(publicDe), inconnus: codes.filter((c) => !trouvees.some((x) => x.code === c)) });
}

/** Une commande vient d'être passée (le ticket est détaché) : elle reçoit son code de suivi. */
export async function POST(req: Request) {
  if (!origineOk(req)) return reponse({ erreur: "Requête refusée." }, 403);
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return reponse({ erreur: "Requête refusée." }, 400);
  }
  const numero = Math.round(Number(body.numero));
  const appareil = typeof body.appareil === "string" ? body.appareil : "";
  const articles = (Array.isArray(body.articles) ? body.articles : []).map((a) => plainText(a, 60)).filter(Boolean).slice(0, 20);
  const total = plainText(body.total, 48);
  if (!(numero >= 1000 && numero <= 9999) || !APPAREIL.test(appareil) || !articles.length || !total) return reponse({ erreur: "Commande incomplète." }, 400);
  const ip = clientIp(req);
  const auteur = deviceHash(appareil, "commande");
  return updateEtat((etat) => {
    const now = Date.now();
    etat.ip[`cmd:${ip}`] ??= freshBucket();
    const bucket = etat.ip[`cmd:${ip}`]!;
    if (blocked(bucket, now)) return reponse({ erreur: "Trop de commandes. Réessayez plus tard." }, 429);
    // au plus 8 commandes par quart d'heure depuis une même adresse
    noteFail(bucket, now, 8);
    // le même ticket envoyé deux fois (double appui, rechargement) garde son code
    const deja = etat.commandes.find((c) => c.numero === numero && c.auteur === auteur && now - c.t < 24 * 3600 * 1000);
    if (deja) return reponse({ ok: true, code: deja.code });
    let code = "";
    do code = `${numero}-${Array.from({ length: 4 }, () => LETTRES_CODE[randomInt(LETTRES_CODE.length)]).join("")}`;
    while (etat.commandes.some((c) => c.code === code));
    etat.commandes.push({ code, numero, articles, total, etape: 0, annulee: false, journal: [now], auteur, t: now });
    // on garde au plus 1000 commandes : partent d'abord les plus anciennes livrées ou annulées, puis les plus anciennes
    while (etat.commandes.length > MAX) {
      const k = etat.commandes.findIndex((c) => c.annulee || c.etape >= 5);
      etat.commandes.splice(k >= 0 ? k : 0, 1);
    }
    return reponse({ ok: true, code });
  });
}
