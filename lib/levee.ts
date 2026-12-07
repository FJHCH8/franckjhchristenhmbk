/**
 * La levée du ban (bouton « pharmacie » de la page de ban) : Franck tape le code de Google Authenticator,
 * /api/bannis/lever le vérifie et pose ce cookie signé. Tant qu'il est valable, proxy.ts ne rebannit pas
 * l'appareil pour une cause qui dure (Android, adresse IP, essai iPhone). Un nouveau ban à durée (comportement
 * suspect, double-clics) s'applique quand même.
 * Signé (HMAC SHA-256) avec EDIT_SESSION_SECRET, en Web Crypto : il se lit aussi bien dans proxy.ts que dans l'API.
 */
export const COOKIE_LEVE = "fjhc-ban-leve";
/** 400 jours, le plus long permis pour un cookie. */
export const DUREE_LEVEE = 400 * 24 * 3600 * 1000;

const enc = new TextEncoder();

function b64url(buf: ArrayBuffer) {
  let s = "";
  for (const b of new Uint8Array(buf)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function signer(texte: string, secret: string) {
  const cle = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", cle, enc.encode(`leve.${texte}`)));
}

export async function jetonLevee(fin: number, secret: string) {
  return `${fin}.${await signer(String(fin), secret)}`;
}

/** Vrai si le cookie de levée est signé par le site et pas encore expiré. */
export async function leveeValide(valeur: string | undefined, secret: string | undefined, maintenant = Date.now()) {
  if (!valeur || !secret) return false;
  const [fin, mac] = valeur.split(".");
  const n = Number(fin);
  if (!fin || !mac || !Number.isFinite(n) || n <= maintenant || n - maintenant > DUREE_LEVEE + 60_000) return false;
  const attendu = await signer(fin, secret);
  if (attendu.length !== mac.length) return false;
  let diff = 0;
  for (let i = 0; i < mac.length; i++) diff |= mac.charCodeAt(i) ^ attendu.charCodeAt(i);
  return diff === 0;
}
