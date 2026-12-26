/**
 * Les cartes cadeaux du Pulpys Store (côté serveur seulement : ce fichier n'est jamais importé par une page).
 *
 * Le code d'une carte n'est écrit nulle part, ni ici, ni dans l'état du site, ni dans les journaux : le site ne
 * garde que son empreinte (scrypt, avec un sel tiré au sort), dont on ne peut pas remonter au code. Un code a
 * 16 signes tirés au sort parmi 26 (75 bits) : le deviner est hors de portée, et les essais ratés sont comptés
 * par la route (app/api/cartes, app/api/commandes).
 * Ce qui reste sur chaque carte et ses usages sont dans l'état privé du site (etat.cartes, lib/etoiles/etat.ts).
 */
import { scrypt, timingSafeEqual } from "node:crypto";
import { FORMAT_CARTE } from "@/lib/commandes";
import type { CarteRow, Etat } from "@/lib/etoiles/etat";

type Carte = { id: string; valeur: number; sel: string; empreinte: string };

export const CARTES: Carte[] = [
  {
    id: "01",
    valeur: 50,
    sel: "cd4216e4ea59e053bce0e3c09e27b9fa",
    empreinte: "6802a0050d25b87e8282f93952ac0478987ccec7a2a37affc33e7c67e6cd82e0",
  },
];

const calculer = (code: string, sel: string) =>
  new Promise<Buffer>((ok, non) => scrypt(code, sel, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 }, (err, cle) => (err ? non(err) : ok(cle))));

/** La carte qui a ce code, sinon null. Toutes les cartes sont comparées, en temps constant. */
export async function carteDe(code: string): Promise<Carte | null> {
  if (!FORMAT_CARTE.test(code)) return null;
  const nu = code.replace(/-/g, "");
  let trouvee: Carte | null = null;
  for (const c of CARTES) {
    const a = await calculer(nu, c.sel);
    const b = Buffer.from(c.empreinte, "hex");
    if (a.length === b.length && timingSafeEqual(a, b)) trouvee = c;
  }
  return trouvee;
}

/** des euros, au centime */
export const auCentime = (n: number) => Math.round(n * 100) / 100;

/** ce qui reste sur la carte (une carte jamais utilisée a toute sa valeur) */
export function ligneCarte(etat: Etat, id: string): CarteRow {
  const carte = CARTES.find((c) => c.id === id);
  etat.cartes[id] ??= { reste: carte?.valeur ?? 0, bloquee: false, usages: [] };
  return etat.cartes[id]!;
}
