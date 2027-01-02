import { BlobPreconditionFailedError, BlobServiceRateLimited } from "@vercel/blob";
import { NextResponse } from "next/server";
import { clientIp, origineOk, secrets } from "@/lib/edit/http";
import { codeEnPanne, pasConnu } from "@/lib/edit/panne";
import { blocked, freshBucket, noteFail, noteOk, plainText, randomId, verifyTotp } from "@/lib/edit/securite";
import { blocageConnu, updateEtat } from "@/lib/etoiles/etat";
import { cookies } from "next/headers";
import { COOKIE_BAN, COOKIE_CAUSE, COOKIE_GRACIE, FORMAT_NUMERO, leverDossier, noterEvenement } from "@/lib/bannis";
import { COOKIE_LEVE, DUREE_LEVEE, jetonLevee } from "@/lib/levee";
import { COOKIE_SCEAU, connexionDe, effacer, lireSceau, marquerOmbre } from "@/lib/sanctions";

export const dynamic = "force-dynamic";

function json(body: unknown, status = 200) {
  const res = NextResponse.json(body, { status });
  res.headers.set("cache-control", "no-store");
  res.headers.set("x-robots-tag", "noindex, nofollow");
  return res;
}

/**
 * Trop de demandes à la fois (429 du stockage, ou écritures qui se bousculent) : pas une panne, n'importe qui peut le
 * provoquer. Le secours reste fermé.
 */
const tropDeDemandes = (e: unknown) =>
  [e, (e as { cause?: unknown } | null)?.cause].some((x) => x instanceof BlobServiceRateLimited || x instanceof BlobPreconditionFailedError || /: 429\b/.test(String(x)));

/**
 * Lever un ban avec le code de Google Authenticator (le même que l'espace d'édition, avec les mêmes limites :
 * 5 essais ratés par adresse, 20 en tout, puis blocage qui double à chaque fois ; un code ne sert qu'une fois).
 * Réussi : le ban est levé pour de bon (jamais une ombre à la place). Les cookies du ban (et le sceau) sont effacés,
 * la marque de l'appareil et l'ombre aussi, un cookie signé (lib/levee.ts) empêche proxy.ts de rebannir, et le
 * dossier est marqué levé dans le registre (gardé : seul Franck le supprime, en mode édition). Le cookie
 * fjhc-gracie garde le n° levé : le garde du navigateur efface sa copie du ban au lieu de la remettre.
 * Si le stockage ne répond pas, le code est vérifié sans lui (lib/edit/panne.ts) : Franck n'est jamais enfermé dehors.
 */
export async function POST(req: Request) {
  if (!origineOk(req)) return json({ erreur: "Requête refusée." }, 403);
  let code = "";
  try {
    code = plainText(((await req.json()) as { code?: unknown }).code, 12);
  } catch {
    return json({ erreur: "Requête refusée." }, 400);
  }
  const { totp, session } = secrets();
  if (!totp || !session) return json({ erreur: "Pharmacie fermée." }, 503);
  const ip = clientIp(req);
  // tiré une seule fois : si l'écriture est rejouée, elle reconnaît son propre code
  const moi = randomId();
  // déjà bloqué avant cet essai (connu de ce serveur : le stockage n'est même pas lu)
  let bloque = blocageConnu(ip, true);
  const ok = bloque
    ? 429
    : await updateEtat((etat) => {
        const now = Date.now();
        // notre écriture était passée, seule sa réponse s'était perdue
        if (etat.totpPar === moi) return 200;
        const mine = etat.ip[ip] ?? freshBucket();
        const globe = etat.global;
        const verdict = verifyTotp(totp, code, Math.max(etat.totpStep, pasConnu()), now);
        bloque = blocked(mine, now) || blocked(globe, now);
        if (bloque) return 429;
        if (!verdict.ok) {
          etat.ip[ip] = mine;
          noteFail(mine, now, 5);
          noteFail(globe, now, 20);
          return blocked(mine, now) || blocked(globe, now) ? 429 : 401;
        }
        etat.totpStep = verdict.step;
        etat.totpPar = moi;
        noteOk(mine);
        noteOk(globe);
        return 200;
      }).catch((e: unknown) => (tropDeDemandes(e) ? 503 : codeEnPanne(totp, code, ip)));
  const jar = await cookies();
  const lu = lireSceau(jar.get(COOKIE_SCEAU)?.value)?.n ?? jar.get(COOKIE_BAN)?.value ?? "";
  const numero = FORMAT_NUMERO.test(lu) ? lu : "";
  if (ok === 429) {
    // une série de codes faux : tentative de piratage, notée dans le dossier ; la connexion passe dans l'ombre
    await Promise.all([numero && !bloque ? noterEvenement(numero, "piratage").catch(() => null) : null, marquerOmbre(connexionDe(req.headers), "force-brute")]);
    return json({ erreur: "Trop de tentatives. Accès condamné.", condamne: true }, 429);
  }
  if (ok === 503) return json({ erreur: "Trop de demandes à la fois : réessayez dans une minute." }, 503);
  if (ok !== 200) return json({ erreur: "Ce code n’est pas accepté." }, 401);
  const fin = Date.now() + DUREE_LEVEE;
  const secure = new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  const res = json({ ok: true, numero });
  await Promise.all([effacer(connexionDe(req.headers)), numero ? leverDossier(numero, "pharmacie").catch(() => null) : null]);
  if (numero) res.cookies.set(COOKIE_GRACIE, numero, { path: "/", maxAge: 400 * 24 * 3600, sameSite: "lax", secure });
  for (const nom of [COOKIE_BAN, COOKIE_CAUSE, COOKIE_SCEAU]) res.cookies.set(nom, "", { path: "/", maxAge: 0, sameSite: "lax", secure });
  res.cookies.set(COOKIE_LEVE, await jetonLevee(fin, session), { path: "/", expires: new Date(fin), httpOnly: true, sameSite: "lax", secure });
  return res;
}
