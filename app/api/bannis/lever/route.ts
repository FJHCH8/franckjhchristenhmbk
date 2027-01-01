import { BlobServiceRateLimited } from "@vercel/blob";
import { NextResponse } from "next/server";
import { clientIp, origineOk, secrets } from "@/lib/edit/http";
import { codeEnPanne, pasConnu, retenir } from "@/lib/edit/panne";
import { blocked, freshBucket, noteFail, noteOk, plainText, verifyTotp, type Bucket } from "@/lib/edit/securite";
import { updateEtat } from "@/lib/etoiles/etat";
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
  let pas = 0;
  let bloque = false;
  let suite: [number, Bucket, Bucket] | null = null;
  const ok = await updateEtat((etat) => {
    pas = etat.totpStep;
    const now = Date.now();
    const mine = etat.ip[ip] ?? freshBucket();
    const globe = etat.global;
    const verdict = verifyTotp(totp, code, Math.max(etat.totpStep, pasConnu()), now);
    const locked = blocked(mine, now) || blocked(globe, now);
    bloque = locked;
    suite = [etat.totpStep, mine, globe];
    if (locked || !verdict.ok) {
      if (!locked) {
        etat.ip[ip] = mine;
        noteFail(mine, now, 5);
        noteFail(globe, now, 20);
      }
      return locked || blocked(mine, now) || blocked(globe, now) ? 429 : 401;
    }
    etat.totpStep = verdict.step;
    suite = [verdict.step, mine, globe];
    noteOk(mine);
    noteOk(globe);
    return 200;
  }).then(
    (s) => {
      if (suite) retenir(ip, ...suite);
      return s;
    },
    // trop de demandes à la fois n'est pas une panne : n'importe qui peut le provoquer, le secours ne s'ouvre pas
    (e: unknown) => (bloque ? 429 : e instanceof BlobServiceRateLimited || /: 429\b/.test(String(e)) ? 503 : codeEnPanne(totp, code, ip, pas)),
  );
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
