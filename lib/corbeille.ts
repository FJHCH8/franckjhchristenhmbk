/**
 * La corbeille du mode édition : l'ancien UI du site, gardé en stock. Elle ne s'ouvre que depuis le menu du mode
 * édition, après la page de connexion administrateur (clé temporaire) : /api/edition/corbeille pose alors ce ticket
 * signé (HMAC SHA-256 avec EDIT_SESSION_SECRET, Web Crypto : lu par proxy.ts et par la page), valable 20 minutes.
 * Sans ticket (ou sans session d'édition), /corbeille et l'affichage de l'ancien UI (?ui=ancien) sont refusés.
 */
export const COOKIE_CORBEILLE = "fjhc-corbeille";
export const DUREE_CORBEILLE = 20 * 60_000;
/** Le paramètre d'adresse qui montre une page avec l'ancien UI (seulement avec le ticket). */
export const UI_ANCIEN = "ancien";

const enc = new TextEncoder();

function b64url(buf: ArrayBuffer) {
  let s = "";
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function signer(texte: string, secret: string) {
  const cle = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", cle, enc.encode(`corbeille.${texte}`)));
}

export async function ticketCorbeille(fin: number, secret: string) {
  return `${fin}.${await signer(String(fin), secret)}`;
}

/** Vrai si le ticket est signé par le site et pas encore expiré. */
export async function ticketValide(valeur: string | undefined, secret: string | undefined, maintenant = Date.now()) {
  if (!valeur || !secret) return false;
  const [fin, mac] = valeur.split(".");
  const n = Number(fin);
  if (!fin || !mac || !Number.isFinite(n) || n <= maintenant || n - maintenant > DUREE_CORBEILLE + 60_000) return false;
  const attendu = await signer(fin, secret);
  if (attendu.length !== mac.length) return false;
  let diff = 0;
  for (let i = 0; i < mac.length; i++) diff |= mac.charCodeAt(i) ^ attendu.charCodeAt(i);
  return diff === 0;
}
