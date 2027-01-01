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
import { readEtat, updateEtat, type Etat } from "@/lib/etoiles/etat";
import { condamner } from "@/lib/edit/condamner";
import { pasConnu, retenir } from "@/lib/edit/panne";

/**
 * L'inactivité : après 5 minutes sans geste, le site demande « Je suis toujours là » et laisse 1 minute
 * (components/VeilleEdition.tsx) ; le navigateur ferme alors la session. Le serveur, lui, refuse toute session
 * restée sans signe de vie plus de 7 minutes (une minute de marge pour le dernier signe envoyé), quoi que fasse
 * le navigateur.
 */
export const VEILLE_MS = 5 * 60_000;
export const SURSIS_MS = 60_000;
export const INACTIF_MS = VEILLE_MS + SURSIS_MS + 60_000;

/** Vrai si la session existe, n'a pas expiré et a donné signe de vie depuis moins de INACTIF_MS. */
export function vivante(row: { exp: number; iat: number; vu?: number } | undefined, now = Date.now()): row is { exp: number; iat: number; jeton: string; vu?: number } {
  return !!row && row.exp > now && now - (row.vu ?? row.iat) < INACTIF_MS;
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
  const verdict = await updateEtat((etat) => {
    const now = Date.now();
    prune(etat, now);
    etat.ip[ip] ??= freshBucket();
    const mine = etat.ip[ip];
    const globe = etat.global;
    const v = verifyTotp(totp, code, Math.max(etat.totpStep, pasConnu()), now);
    const locked = blocked(mine, now) || blocked(globe, now);
    if (locked || !v.ok) {
      if (!locked) {
        noteFail(mine, now, ESSAIS);
        noteFail(globe, now, 20);
      }
      // bloqué (ou déjà bloqué et il insiste) : c'est une tentative de forcer l'entrée
      const bloque = locked || blocked(mine, now) || blocked(globe, now);
      return { ok: false as const, bloque, reste: bloque ? 0 : Math.max(1, ESSAIS - mine.fails), suite: [etat.totpStep, mine, globe] as const };
    }
    etat.totpStep = v.step;
    noteOk(mine);
    noteOk(globe);
    const sid = randomId();
    const jeton = randomId();
    etat.sessions[sid] = { exp: now + SESSION_MS, iat: now, jeton, vu: now };
    // la session est signée avec l'empreinte du secret et celle du navigateur
    const token = signSession({ sid, iat: now, exp: now + SESSION_MS, k: kidDe(session), u: empreinteUa(ua, session) }, session);
    return { ok: true as const, jeton, token, suite: [v.step, mine, globe] as const };
  }).catch(() => null);
  // les sessions vivent dans le stockage : sans lui, l'édition reste fermée, que le code soit bon ou non
  if (!verdict) return reponse({ erreur: "Le stockage du site est en pause : l’édition rouvrira à son retour." }, 503);
  retenir(ip, ...verdict.suite);
  if (verdict.ok) return reponse({ ok: true, jeton: verdict.jeton }, 200, sessionCookie(verdict.token));
  if (verdict.bloque) return condamner(req, reponse({ erreur: "Trop de tentatives. Accès condamné.", condamne: true }, 429));
  return reponse({ erreur: "Ce code n’est pas accepté.", reste: verdict.reste }, 401);
}

export async function avecEcriture(
  req: Request,
  fn: (etat: Etat, sid: string) => Promise<{ body: unknown; status?: number } | { body: unknown; status?: number }> | { body: unknown; status?: number },
) {
  if (!origineOk(req)) return reponse({ erreur: "Requête refusée." }, 403);
  const { session } = secrets();
  if (!session) return reponse({ erreur: "Édition indisponible." }, 503);
  const { payload, forge } = sessionDe(req);
  if (forge) return refusForge(req);
  if (!payload) return reponse({ erreur: "Session absente." }, 401);
  const presented = req.headers.get("x-edition-jeton") || "";
  return updateEtat((etat) => {
    const row = etat.sessions[payload.sid];
    if (!vivante(row) || !presented || presented !== row.jeton) {
      return reponse({ erreur: "Requête refusée." }, 403);
    }
    return Promise.resolve(fn(etat, payload.sid)).then((result) => {
      const status = result.status ?? 200;
      if (status >= 400) return reponse(result.body, status);
      delete etat.sessions[payload.sid];
      const sid = randomId();
      const jeton = randomId();
      etat.sessions[sid] = { exp: row.exp, iat: row.iat, jeton, vu: Date.now() };
      const token = signSession({ sid, iat: row.iat, exp: row.exp, k: kidDe(session), u: empreinteUa(req.headers.get("user-agent") ?? "", session) }, session);
      const maxAge = Math.max(1, Math.floor((row.exp - Date.now()) / 1000));
      return reponse({ ...(result.body as object), jeton }, status, sessionCookie(token, maxAge));
    });
  });
}

export async function lireSession(req: Request) {
  const { session } = secrets();
  if (!session) return reponse({ ok: false });
  const { payload, forge } = sessionDe(req);
  if (forge) return refusForge(req);
  if (!payload) return reponse({ ok: false });
  const etat = await readEtat();
  const row = etat.sessions[payload.sid];
  if (!vivante(row)) return reponse({ ok: false });
  return reponse({ ok: true, jeton: row.jeton, vu: row.vu ?? row.iat });
}

export async function fermerSession(req: Request) {
  if (!origineOk(req)) return reponse({ erreur: "Requête refusée." }, 403);
  const { session } = secrets();
  const payload = session ? sessionDe(req).payload : null;
  const jeton = req.headers.get("x-edition-jeton") || "";
  if (payload) {
    await updateEtat((etat) => {
      const row = etat.sessions[payload.sid];
      if (row && jeton === row.jeton) delete etat.sessions[payload.sid];
    });
  }
  return reponse({ ok: true }, 200, clearCookie());
}

/** Vrai si l'en-tête « cookie » porte une session d'édition valide (pour protéger une page côté serveur) ; ua : le navigateur, s'il est connu. */
export async function sessionValide(cookieHeader: string | null, ua?: string) {
  const { session } = secrets();
  if (!session) return false;
  const payload = readSessionToken(readCookie(cookieHeader), session, Date.now(), ua);
  if (!payload) return false;
  const etat = await readEtat();
  const row = etat.sessions[payload.sid];
  return vivante(row);
}

/**
 * Un signe de vie : Franck est là (un geste dans le site, ou « Je suis toujours là »). La session (cookie signé,
 * lié au navigateur) et la même origine sont exigées ; rien n'est écrit d'autre que l'heure, le jeton ne change pas.
 */
export async function signeDeVie(req: Request) {
  if (!origineOk(req)) return reponse({ erreur: "Requête refusée." }, 403);
  const { session } = secrets();
  if (!session) return reponse({ ok: false }, 503);
  const { payload, forge } = sessionDe(req);
  if (forge) return refusForge(req);
  if (!payload) return reponse({ ok: false }, 401);
  return updateEtat((etat) => {
    const row = etat.sessions[payload.sid];
    if (!vivante(row)) return reponse({ ok: false }, 401);
    row.vu = Date.now();
    return reponse({ ok: true, vu: row.vu });
  });
}
