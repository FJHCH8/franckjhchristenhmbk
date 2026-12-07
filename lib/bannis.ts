/**
 * Le registre des bannis. Chaque visiteur banni reçoit un numéro de dossier (FJ-XXXX-XXXX), gardé :
 *  — dans un cookie (fjhc-ban), posé par proxy.ts : tant qu'il existe, le visiteur reste banni, même s'il
 *    change de navigateur déguisé (mode ordinateur, autre user-agent) ;
 *  — dans le stockage du navigateur (localStorage) : s'il efface seulement ses cookies, le site remet le
 *    cookie et le renvoie sur la page de ban (components/Bannissement.tsx) ;
 *  — dans ce registre, sur le site (Vercel Blob en ligne, .data/bannis.json en local) : date de la première
 *    visite, de la dernière, nombre de tentatives, et si la dernière venait d'un appareil déguisé.
 * Rien d'autre n'est gardé (pas d'adresse IP).
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { get, put } from "@vercel/blob";

export const COOKIE_BAN = "fjhc-ban";
export const COOKIE_TENTATIVES = "fjhc-ban-n";
export const CLE_BAN = "fjhc-ban";

/** Le format d'un numéro de dossier : FJ-XXXX-XXXX (sans 0, O, 1, I pour qu'il se lise bien). */
export const FORMAT_NUMERO = /^FJ-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;
const LETTRES = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function nouveauNumero() {
  const o = crypto.getRandomValues(new Uint8Array(8));
  const s = Array.from(o, (x) => LETTRES[x % LETTRES.length]).join("");
  return `FJ-${s.slice(0, 4)}-${s.slice(4)}`;
}

export type Dossier = { premier: number; dernier: number; tentatives: number; deguise: boolean };
type Registre = Record<string, Dossier>;

/** Le registre ne grossit pas sans fin. */
const MAX = 50000;
const FICHIER = path.join(process.cwd(), ".data", "bannis.json");
const BLOB = "bannis.json";
const enLigne = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);

async function lire(): Promise<Registre> {
  try {
    if (enLigne()) {
      const r = await get(BLOB, { access: "private", useCache: false });
      if (!r || r.statusCode !== 200 || !r.stream) return {};
      return JSON.parse(await new Response(r.stream).text()) as Registre;
    }
    return JSON.parse(await readFile(FICHIER, "utf8")) as Registre;
  } catch {
    return {};
  }
}

async function ecrire(r: Registre) {
  if (enLigne()) {
    await put(BLOB, JSON.stringify(r), { access: "private", allowOverwrite: true, addRandomSuffix: false, contentType: "application/json" });
    return;
  }
  await mkdir(path.dirname(FICHIER), { recursive: true });
  await writeFile(FICHIER, JSON.stringify(r));
}

let file: Promise<unknown> = Promise.resolve();

/** Note une visite d'un banni et rend son dossier à jour. */
export function noterVisite(numero: string, deguise: boolean): Promise<Dossier | null> {
  const tache = file.then(async () => {
    const r = await lire();
    const maintenant = Date.now();
    let d = r[numero];
    if (!d) {
      if (Object.keys(r).length >= MAX) return null;
      d = r[numero] = { premier: maintenant, dernier: maintenant, tentatives: 0, deguise: false };
    }
    d.tentatives += 1;
    d.dernier = maintenant;
    d.deguise = d.deguise || deguise;
    await ecrire(r);
    return d;
  });
  file = tache.catch(() => undefined);
  return tache;
}
