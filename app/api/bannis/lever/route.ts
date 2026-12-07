import { NextResponse } from "next/server";
import { clientIp, origineOk, secrets } from "@/lib/edit/http";
import { blocked, freshBucket, noteFail, noteOk, plainText, verifyTotp } from "@/lib/edit/securite";
import { updateEtat } from "@/lib/etoiles/etat";
import { COOKIE_BAN, COOKIE_CAUSE } from "@/lib/bannis";
import { COOKIE_LEVE, DUREE_LEVEE, jetonLevee } from "@/lib/levee";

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
 * Réussi : les cookies du ban sont effacés, et un cookie signé (lib/levee.ts) empêche proxy.ts de rebannir.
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
  const ok = await updateEtat((etat) => {
    const now = Date.now();
    etat.ip[ip] ??= freshBucket();
    const mine = etat.ip[ip];
    const globe = etat.global;
    const verdict = verifyTotp(totp, code, etat.totpStep, now);
    const locked = blocked(mine, now) || blocked(globe, now);
    if (locked || !verdict.ok) {
      if (!locked) {
        noteFail(mine, now, 5);
        noteFail(globe, now, 20);
      }
      return locked || blocked(mine, now) || blocked(globe, now) ? 429 : 401;
    }
    etat.totpStep = verdict.step;
    noteOk(mine);
    noteOk(globe);
    return 200;
  });
  if (ok === 429) return json({ erreur: "Trop de tentatives. Réessayez plus tard." }, 429);
  if (ok !== 200) return json({ erreur: "Ce code n’est pas accepté." }, 401);
  const fin = Date.now() + DUREE_LEVEE;
  const secure = new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  const res = json({ ok: true });
  for (const nom of [COOKIE_BAN, COOKIE_CAUSE]) res.cookies.set(nom, "", { path: "/", maxAge: 0, sameSite: "lax", secure });
  // l'essai iPhone est noté comme fini (sinon proxy.ts en recommencerait un)
  res.cookies.set("fjhc-ban-essai", "1", { path: "/", maxAge: 400 * 24 * 3600, sameSite: "lax", secure });
  res.cookies.set(COOKIE_LEVE, await jetonLevee(fin, session), { path: "/", expires: new Date(fin), httpOnly: true, sameSite: "lax", secure });
  return res;
}
