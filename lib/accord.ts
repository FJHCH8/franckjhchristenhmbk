/**
 * L'accord d'entrée : les lois du site et les cookies (components/teodor/Entree.tsx).
 * Tant que le visiteur n'a pas accepté, proxy.ts lui sert l'écran d'entrée à la place de n'importe quelle page :
 * le site n'est pas envoyé du tout, il n'y a rien à contourner en effaçant l'écran.
 * L'accord est un cookie httpOnly signé (HMAC SHA-256 avec EDIT_SESSION_SECRET) : il ne se fabrique pas à la main.
 * Il dure 6 mois (la durée que recommande la CNIL avant de redemander), puis l'écran revient.
 * Changer VERSION (nouvelles lois) redemande l'accord à tout le monde.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE_ACCORD = "fjhc-accord";
const VERSION = "1";
export const DUREE_ACCORD = 182 * 24 * 3600 * 1000;

const secret = () => process.env.EDIT_SESSION_SECRET?.trim() || "fjhc-local-sans-secret";
const mac = (texte: string) => createHmac("sha256", secret()).update(`accord|${texte}`).digest("base64url").slice(0, 32);

export function jetonAccord(maintenant = Date.now()) {
  const corps = `${VERSION}.${maintenant + DUREE_ACCORD}`;
  return `${corps}.${mac(corps)}`;
}

/** Vrai si le cookie d'accord est signé par le site, de la version en cours, et pas expiré. */
export function accordValide(valeur: string | undefined, maintenant = Date.now()) {
  if (!valeur) return false;
  const [v = "", fin = "", m = ""] = valeur.split(".");
  const n = Number(fin);
  if (v !== VERSION || !Number.isFinite(n) || n <= maintenant || n - maintenant > DUREE_ACCORD + 60_000 || m.length !== 32) return false;
  const a = Buffer.from(m);
  const b = Buffer.from(mac(`${v}.${fin}`));
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Pour une route d'API : l'accord est-il dans l'en-tête « cookie » ? */
export function accordDans(req: Request) {
  for (const part of (req.headers.get("cookie") ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === COOKIE_ACCORD) return accordValide(decodeURIComponent(part.slice(i + 1).trim()));
  }
  return false;
}
