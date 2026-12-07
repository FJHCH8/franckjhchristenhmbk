import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { CAUSES, CAUSES_SIGNALEES, COOKIE_BAN, COOKIE_CAUSE, FORMAT_NUMERO, estCause, nouveauNumero, noterVisite } from "@/lib/bannis";

export const dynamic = "force-dynamic";

/**
 * Le navigateur signale un comportement à bannir (components/Bannissement.tsx) : trop d'actions interdites
 * (« suspect ») ou trop de double-clics (« clics »). Le site donne alors un n° de dossier (ou garde le sien),
 * pose le ban pour sa durée et le note dans le registre.
 */
export async function POST(req: Request) {
  let cause: unknown;
  try {
    cause = ((await req.json()) as { cause?: unknown }).cause;
  } catch {
    return NextResponse.json({ erreur: "Requête refusée." }, { status: 400 });
  }
  if (!estCause(cause) || !CAUSES_SIGNALEES.includes(cause)) return NextResponse.json({ erreur: "Requête refusée." }, { status: 400 });
  const jar = await cookies();
  const ancien = jar.get(COOKIE_BAN)?.value ?? "";
  // déjà banni pour une cause qui dure (Android, IP) : on ne la remplace pas
  const avant = jar.get(COOKIE_CAUSE)?.value?.split(".")[0];
  if (FORMAT_NUMERO.test(ancien) && (avant === "android" || avant === "ip")) return NextResponse.json({ numero: ancien });
  const numero = FORMAT_NUMERO.test(ancien) ? ancien : nouveauNumero();
  const fin = Date.now() + (CAUSES[cause] ?? 0);
  await noterVisite(numero, false, cause, false).catch(() => null);
  const res = NextResponse.json({ numero, cause, fin });
  const options = { path: "/", expires: new Date(fin), sameSite: "lax" as const, secure: new URL(req.url).protocol === "https:" };
  res.cookies.set(COOKIE_BAN, numero, options);
  res.cookies.set(COOKIE_CAUSE, `${cause}.${fin}`, options);
  res.headers.set("cache-control", "no-store");
  return res;
}
