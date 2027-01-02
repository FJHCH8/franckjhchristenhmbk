import { NextResponse } from "next/server";
import {
  clearCookie,
  freshBucket,
  noteFail,
  noteOk,
  originAllowed,
  randomId,
  readCookie,
  readSessionToken,
  examinerJeton,
  empreinteUa,
  kidDe,
  sameSiteFetch,
  sessionCookie,
  signSession,
  SESSION_MS,
  verifyTotp,
  blocked,
} from "@/lib/edit/securite";
import { blocageConnu, enPause, etatConnu, readEtat, updateEtat, type Etat, type SessionRow } from "@/lib/etoiles/etat";
import { condamner } from "@/lib/edit/condamner";
import { pasConnu } from "@/lib/edit/panne";

/**
 * L'inactivité : après 5 minutes sans geste, le site demande « Je suis toujours là » et laisse 1 minute
 * (components/edition/VeilleEdition.tsx) ; le navigateur ferme alors la session. Le serveur, lui, refuse toute
 * session restée sans signe de vie plus de 7 minutes (une minute de marge), quoi que fasse le navigateur. Un signe
 * envoyé après coup dit l'âge du geste : c'est l'heure du geste qui compte, jamais celle de l'envoi.
 */
export const VEILLE_MS = 5 * 60_000;
export const SURSIS_MS = 60_000;
export const INACTIF_MS = VEILLE_MS + SURSIS_MS + 60_000;
/** Un signe de vie qui avance de moins que ça ne vaut pas une écriture (la marge d'une minute le couvre). */
const SIGNE_MIN = 30_000;

/** Vrai si la session existe, n'a pas expiré et a donné signe de vie depuis moins de INACTIF_MS. */
export function vivante(row: { exp: number; iat: number; vu?: number } | undefined, now = Date.now()): row is SessionRow {
  return !!row && row.exp > now && now - (row.vu ?? row.iat) < INACTIF_MS;
}

/** Les sessions reconnues mortes (elles ne revivent pas) : pendant une minute, leur cookie ne fait plus rien relire. */
const MORTES = new Map<string, number>();

/**
 * La session d'édition et l'état, lus du frais (2 s au plus). Absente de la copie, elle vient peut-être de naître ou de
 * changer sur un autre serveur : on relit une fois avant de la dire morte. Lève StockageIndisponible.
 */
export async function etatDeSession(sid: string): Promise<{ etat: Etat; row: SessionRow } | null> {
  const notee = MORTES.get(sid);
  if (notee && notee > Date.now()) return null;
  let etat = await readEtat();
  if (!vivante(etat.sessions[sid])) etat = await readEtat(0);
  const row = etat.sessions[sid];
  if (vivante(row)) return { etat, row };
  if (MORTES.size >= 500) MORTES.clear();
  // éteinte, ou introuvable pour la deuxième fois : une minute ; introuvable pour la première : 5 s (la relecture
  // était peut-être déjà partie quand elle est née)
  MORTES.set(sid, Date.now() + (row || notee ? 60_000 : 5_000));
  return null;
}

/** Les essais d'un code (édition, pharmacie) avant le blocage, puis le ban pour tentative de piratage. */
export const ESSAIS = 5;

/**
 * La session d'édition de cette requête. Un cookie fabriqué ou modifié (forge) est une tentative de piratage :
 * l'appelant condamne (condamnerSiForge). Une session ouverte sur un autre navigateur ne vaut rien ici.
 */
export function sessionDe(req: Request) {
  const { session } = secrets();
  if (!session) return { payload: null, forge: false };
  return examinerJeton(readCookie(req.headers.get("cookie")), session, req.headers.get("user-agent") ?? "");
}

/** Refus d'une requête au cookie de session fabriqué : le visiteur est banni (cause « piratage »). */
export async function refusForge(req: Request) {
  return condamner(req, reponse({ erreur: "Requête refusée." }, 403, clearCookie()));
}

export function reponse(body: unknown, status = 200, cookie?: string) {
  const res = NextResponse.json(body, { status });
  res.headers.set("x-robots-tag", "noindex, nofollow");
  res.headers.set("cache-control", "no-store");
  res.headers.set("x-content-type-options", "nosniff");
  if (cookie) res.headers.set("set-cookie", cookie);
  return res;
}

/**
 * Le stockage est en pause : une réponse 503 claire, rien n'est annoncé comme fait. « updateEtat(…).catch(siPause()) ».
 * Toute autre erreur continue sa route.
 */
export const siPause =
  (erreur = "Le stockage du site est en pause : rien n’a été enregistré. Réessayez plus tard.") =>
  (e: unknown) => {
    if (!enPause(e)) throw e;
    return reponse({ ok: false, erreur }, 503);
  };

/** Une action qui écrit ailleurs que dans l'état : faite une seule fois, même si l'écriture de l'état est rejouée. */
export function uneFois<T>(fn: () => Promise<T>): () => Promise<T> {
  let fait: Promise<T> | undefined;
  return () => (fait ??= fn());
}

export function clientIp(req: Request) {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim().slice(0, 80) || "0";
  return "0";
}

export function secrets() {
  return {
    totp: process.env.EDIT_TOTP_SECRET?.trim() || "",
    session: process.env.EDIT_SESSION_SECRET?.trim() || "",
  };
}

export function origineOk(req: Request) {
  const forwarded = req.headers.get("x-forwarded-host");
  return originAllowed(req.headers.get("origin"), req.headers.get("host"), forwarded) && sameSiteFetch(req.headers.get("sec-fetch-site"));
}

function prune(etat: Etat, now: number) {
  for (const [sid, row] of Object.entries(etat.sessions)) {
    if (!vivante(row, now)) delete etat.sessions[sid];
  }
}

export async function ouvrirSession(req: Request, code: string) {
  if (!origineOk(req)) return reponse({ erreur: "Requête refusée." }, 403);
  const { totp, session } = secrets();
  if (!totp || !session) return reponse({ erreur: "Édition indisponible." }, 503);
  const ip = clientIp(req);
  const ua = req.headers.get("user-agent") ?? "";
  // tirés une seule fois : si l'écriture est rejouée, c'est la même session
  const sid = randomId();
  const jeton = randomId();
  const verdict = blocageConnu(ip, true)
    ? { ok: false as const, bloque: true, reste: 0 }
    : await updateEtat((etat) => {
        const now = Date.now();
        const globe = etat.global;
        let row = etat.sessions[sid];
        // (notre session est déjà là : l'écriture était passée, seule sa réponse s'était perdue)
        if (!row) {
          const v = verifyTotp(totp, code, Math.max(etat.totpStep, pasConnu()), now);
          // bloqué (ou déjà bloqué et il insiste) : c'est une tentative de forcer l'entrée
          if (blocked(etat.ip[ip] ?? freshBucket(), now) || blocked(globe, now)) return { ok: false as const, bloque: true, reste: 0 };
          prune(etat, now);
          const mine = (etat.ip[ip] ??= freshBucket());
          if (!v.ok) {
            noteFail(mine, now, ESSAIS);
            noteFail(globe, now, 20);
            const bloque = blocked(mine, now) || blocked(globe, now);
            return { ok: false as const, bloque, reste: bloque ? 0 : Math.max(1, ESSAIS - mine.fails) };
          }
          etat.totpStep = v.step;
          noteOk(mine);
          noteOk(globe);
          row = etat.sessions[sid] = { exp: now + SESSION_MS, iat: now, jeton, vu: now };
        }
        // la session est signée avec l'empreinte du secret et celle du navigateur
        return { ok: true as const, token: signSession({ sid, iat: row.iat, exp: row.exp, k: kidDe(session), u: empreinteUa(ua, session) }, session) };
      }).catch(() => null);
  // les sessions vivent dans le stockage : sans lui, l'édition reste fermée, que le code soit bon ou non
  if (!verdict) return reponse({ erreur: "Le stockage du site est en pause : l’édition rouvrira à son retour." }, 503);
  if (verdict.ok) return reponse({ ok: true, jeton }, 200, sessionCookie(verdict.token));
  if (verdict.bloque) return condamner(req, reponse({ erreur: "Trop de tentatives. Accès condamné.", condamne: true }, 429));
  return reponse({ erreur: "Ce code n’est pas accepté.", reste: verdict.reste }, 401);
}

type Resultat = { body: unknown; status?: number };

/**
 * Une écriture du mode édition : session vivante, bon jeton, puis fn ; la session et le jeton changent à chaque fois.
 * fn peut être rejouée : un identifiant se tire en dehors, une action qui écrit ailleurs passe par uneFois().
 * ailleurs : fn n'écrit que dans un autre fichier (bans, codes de secours). Si le stockage lâche juste après elle, ce
 * qui est fait est dit fait (un mot de passe tiré ne se montre qu'une fois) ; la session et le jeton restent ceux d'avant.
 */
export async function avecEcriture(req: Request, fn: (etat: Etat, sid: string) => Promise<Resultat> | Resultat, ailleurs = false) {
  if (!origineOk(req)) return reponse({ erreur: "Requête refusée." }, 403);
  const { session } = secrets();
  if (!session) return reponse({ erreur: "Édition indisponible." }, 503);
  const { payload, forge } = sessionDe(req);
  if (forge) return refusForge(req);
  if (!payload) return reponse({ erreur: "Session absente." }, 401);
  const presented = req.headers.get("x-edition-jeton") || "";
  const sid = randomId();
  const jeton = randomId();
  let fait = null as Resultat | null;
  const ecrire = () =>
    updateEtat(async (etat) => {
      // (la nouvelle session est déjà là : l'écriture était passée, seule sa réponse s'était perdue)
      if (!fait || !etat.sessions[sid]) {
        const row = etat.sessions[payload.sid];
        if (!vivante(row) || !presented || presented !== row.jeton) return reponse({ erreur: "Requête refusée." }, 403);
        const resultat = await fn(etat, payload.sid);
        if ((resultat.status ?? 200) >= 400) return reponse(resultat.body, resultat.status);
        fait = resultat;
        delete etat.sessions[payload.sid];
        etat.sessions[sid] = { exp: row.exp, iat: row.iat, jeton, vu: Date.now() };
      }
      const { iat, exp } = etat.sessions[sid]!;
      const token = signSession({ sid, iat, exp, k: kidDe(session), u: empreinteUa(req.headers.get("user-agent") ?? "", session) }, session);
      const maxAge = Math.max(1, Math.floor((exp - Date.now()) / 1000));
      return reponse({ ...(fait.body as object), jeton }, fait.status ?? 200, sessionCookie(token, maxAge));
    });
  // ce qui s'écrit ailleurs ne se rattrape pas : la session est relue dans l'original avant d'agir
  return (ailleurs ? readEtat(0) : Promise.resolve(null))
    .then(() => etatDeSession(payload.sid))
    .then((s) => (s ? ecrire() : reponse({ erreur: "Requête refusée." }, 403)))
    .catch((e: unknown) => (ailleurs && fait && enPause(e) ? reponse({ ...(fait.body as object), jeton: presented }, fait.status ?? 200) : siPause()(e)));
}

export async function lireSession(req: Request) {
  const { session } = secrets();
  if (!session) return reponse({ ok: false });
  const { payload, forge } = sessionDe(req);
  if (forge) return refusForge(req);
  if (!payload) return reponse({ ok: false });
  return etatDeSession(payload.sid).then((s) => {
    // session éteinte (7 minutes, ou 12 heures) : son cookie s'en va, les pages suivantes n'ont plus rien à vérifier.
    // Introuvable, elle vient peut-être de changer dans un autre onglet : on ne touche pas au cookie.
    if (!s) return reponse({ ok: false }, 200, etatConnu()?.sessions[payload.sid] ? clearCookie() : undefined);
    const vu = s.row.vu ?? s.row.iat;
    return reponse({ ok: true, jeton: s.row.jeton, vu, depuis: Math.max(0, Date.now() - vu) });
  }, siPause("Le stockage du site est en pause : l’édition rouvrira à son retour."));
}

export async function fermerSession(req: Request) {
  if (!origineOk(req)) return reponse({ erreur: "Requête refusée." }, 403);
  const { session } = secrets();
  const payload = session ? sessionDe(req).payload : null;
  const jeton = req.headers.get("x-edition-jeton") || "";
  try {
    if (payload && (await etatDeSession(payload.sid)))
      await updateEtat((etat) => {
        const row = etat.sessions[payload.sid];
        if (row && jeton === row.jeton) delete etat.sessions[payload.sid];
      });
  } catch (e) {
    // stockage en pause : le cookie part quand même de ce navigateur ; la session s'éteint seule en 7 minutes
    if (!enPause(e)) throw e;
    return reponse({ ok: false }, 503, clearCookie());
  }
  return reponse({ ok: true }, 200, clearCookie());
}

/**
 * Vrai si l'en-tête « cookie » porte une session d'édition valide (pour protéger une page côté serveur) ; ua : le
 * navigateur, s'il est connu. Stockage en pause : faux, dans le doute la porte reste fermée.
 */
export async function sessionValide(cookieHeader: string | null, ua?: string) {
  const { session } = secrets();
  if (!session) return false;
  const payload = readSessionToken(readCookie(cookieHeader), session, Date.now(), ua);
  if (!payload) return false;
  return etatDeSession(payload.sid).then(Boolean, (e) => {
    if (!enPause(e)) throw e;
    return false;
  });
}

/**
 * Un signe de vie : Franck est là (un geste dans le site, ou « Je suis toujours là »). La session (cookie signé,
 * lié au navigateur) et la même origine sont exigées ; rien n'est écrit d'autre que l'heure, le jeton ne change pas.
 * Le navigateur groupe ses gestes (un envoi toutes les 2 minutes au plus) et dit l'âge du dernier : { age } en
 * millisecondes. Un âge ne peut que reculer l'heure notée, jamais l'avancer.
 */
export async function signeDeVie(req: Request) {
  if (!origineOk(req)) return reponse({ erreur: "Requête refusée." }, 403);
  const { session } = secrets();
  if (!session) return reponse({ ok: false }, 503);
  const { payload, forge } = sessionDe(req);
  if (forge) return refusForge(req);
  if (!payload) return reponse({ ok: false }, 401);
  const corps = (await req.json().catch(() => null)) as { age?: unknown } | null;
  const age = Math.max(0, Number(corps?.age) || 0);
  const noter = () =>
    updateEtat((etat) => {
      const row = etat.sessions[payload.sid];
      if (!vivante(row)) return reponse({ ok: false }, 401);
      const avant = row.vu ?? row.iat;
      const vu = Date.now() - age;
      if (vu - avant >= SIGNE_MIN) row.vu = vu;
      return reponse({ ok: true, vu: row.vu ?? row.iat });
    });
  return etatDeSession(payload.sid)
    .then((s) => (s ? noter() : reponse({ ok: false }, 401)))
    .catch(siPause());
}
