import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { COOKIE_BAN, FORMAT_NUMERO, estLeve, lireDossier, noterEvenement } from "@/lib/bannis";
import { ESSAIS, clientIp, origineOk } from "@/lib/edit/http";
import { blocked, freshBucket, noteFail, noteOk } from "@/lib/edit/securite";
import { updateEtat } from "@/lib/etoiles/etat";
import { COOKIE_SCEAU, connexionDe, lireSceau, marquerOmbre } from "@/lib/sanctions";
import { COOKIE_PASSE, COOKIE_SESSION, dossierRefuse, normaliserIdentifiant, noterEntree, ouvrirSession, verifierCode } from "@/lib/secours";

export const dynamic = "force-dynamic";

function json(body: unknown, status = 200) {
  const res = NextResponse.json(body, { status });
  res.headers.set("cache-control", "no-store");
  res.headers.set("x-robots-tag", "noindex, nofollow");
  return res;
}
const REFUS = "Identifiant ou mot de passe incorrect.";
/** Le stockage ne répond pas : ni oui ni non, quel que soit le code. */
const PAUSE = "Le stockage du site est en pause : ce code ne peut pas être vérifié pour l’instant.";

/**
 * L'entrée avec un code de secours (pharmacie de la page de ban). Le banni donne l'identifiant et le mot de passe
 * que Franck lui a confiés ; s'ils sont bons, un laissez-passer signé lui ouvre les pages permises (proxy.ts).
 * Limites : 5 essais faux par adresse, 10 par identifiant, puis blocage qui double à chaque fois. Une série
 * bloquée est une tentative de piratage : elle est notée dans le dossier, et la connexion passe dans l'ombre.
 * La réponse ne dit jamais si c'est l'identifiant ou le mot de passe qui est faux.
 */
export async function POST(req: Request) {
  try {
    return await entrer(req);
  } catch {
    return json({ erreur: PAUSE }, 503);
  }
}

async function entrer(req: Request) {
  if (!origineOk(req)) return json({ erreur: "Requête refusée." }, 403);
  let corps: { identifiant?: unknown; motdepasse?: unknown };
  try {
    corps = (await req.json()) as typeof corps;
  } catch {
    return json({ erreur: "Requête refusée." }, 400);
  }
  const jar = await cookies();
  const lu = lireSceau(jar.get(COOKIE_SCEAU)?.value)?.n ?? jar.get(COOKIE_BAN)?.value ?? "";
  // seul un banni (dossier actif) passe par ici
  if (!FORMAT_NUMERO.test(lu) || estLeve(await lireDossier(lu, true).catch(() => null))) return json({ erreur: "Requête refusée." }, 400);
  const identifiant = normaliserIdentifiant(corps.identifiant);
  const motdepasse = typeof corps.motdepasse === "string" ? corps.motdepasse.slice(0, 64) : "";
  const ip = `secours|${clientIp(req)}`;
  const cle = `secours-id|${identifiant || "?"}`;
  // déjà bloqué ?
  const bloque = await updateEtat((etat) => {
    const now = Date.now();
    return blocked((etat.ip[ip] ??= freshBucket()), now) || blocked((etat.ip[cle] ??= freshBucket()), now);
  });
  if (bloque) return json({ erreur: "Trop de tentatives. Réessayez plus tard." }, 429);
  const code = identifiant && motdepasse ? await verifierCode(identifiant, motdepasse) : null;
  const verdict = await updateEtat((etat) => {
    const now = Date.now();
    const a = (etat.ip[ip] ??= freshBucket());
    const b = (etat.ip[cle] ??= freshBucket());
    if (code) {
      noteOk(a);
      noteOk(b);
      return { bloque: false, reste: ESSAIS };
    }
    noteFail(a, now, ESSAIS);
    noteFail(b, now, ESSAIS * 2);
    return { bloque: blocked(a, now) || blocked(b, now), reste: Math.max(1, ESSAIS - a.fails) };
  });
  if (identifiant) void noterEntree(identifiant, !!code);
  if (!code) {
    if (verdict.bloque) {
      // une série de faux : tentative de piratage, notée dans le dossier ; la connexion passe dans l'ombre
      await Promise.all([noterEvenement(lu, "piratage").catch(() => null), marquerOmbre(connexionDe(req.headers), "force-brute")]);
      return json({ erreur: "Trop de tentatives. Accès condamné.", condamne: true }, 429);
    }
    return json({ erreur: REFUS, reste: verdict.reste }, 401);
  }
  // une session de ce dossier a été bannie (page interdite, deux fois) : ce code ne lui ouvre plus rien
  if (dossierRefuse(code, lu)) return json({ erreur: "Votre session a été bannie : ce code ne vous ouvre plus rien.", bannie: true }, 403);
  const passe = await ouvrirSession(code.id, lu);
  if (!passe) return json({ erreur: REFUS }, 401);
  await noterEvenement(lu, "secours").catch(() => null);
  const res = json({ ok: true, nom: code.nom, pages: code.pages, fin: code.expire, photo: code.photo ?? "" });
  const secure = new URL(req.url).protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  res.cookies.set(COOKIE_PASSE, passe.valeur, { path: "/", expires: new Date(passe.fin), httpOnly: true, sameSite: "lax", secure });
  res.cookies.set(COOKIE_SESSION, "1", { path: "/", expires: new Date(passe.fin), sameSite: "lax", secure });
  return res;
}

