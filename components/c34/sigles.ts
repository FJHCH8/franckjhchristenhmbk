/**
 * Les sigles des articles du Pulpys Store : les initiales des deux premiers mots qui comptent
 * (« Lettre personnalisée » → LP). Un sigle déjà en capitales est gardé (« DLC étiquette discrète » → DLC),
 * un nom d'un seul mot donne ses deux premières lettres (« Coaching » → CO).
 * Deux articles qui tombent sur le même sigle sont numérotés dans l'ordre du catalogue :
 * « Audio personnalisé » → AP1, « Autographe personnalisé » → AP2.
 * Les sigles viennent des noms français et ne changent pas avec la langue : ce sont des références.
 */
const PETITS = new Set(["de", "du", "des", "la", "le", "les", "d", "l", "et", "à", "au", "aux", "en", "un", "une"]);
const sansAccent = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

function sigleBrut(nom: string) {
  const mots = nom.split(/[\s'’-]+/).filter(Boolean);
  const acro = mots.find((m) => m.length > 1 && /^[A-Z]+$/.test(m));
  if (acro) return acro;
  const pleins = mots.filter((m) => !PETITS.has(m.toLowerCase()));
  const s = pleins.length > 1 ? pleins[0]![0]! + pleins[1]![0]! : (pleins[0] ?? nom).slice(0, 2);
  return sansAccent(s).toUpperCase();
}

/** [id, nom] dans l'ordre du catalogue → { id: sigle } */
export function faireSigles(liste: [string, string][]): Record<string, string> {
  const bruts = liste.map(([id, nom]) => [id, sigleBrut(nom)] as const);
  const total = new Map<string, number>();
  for (const [, s] of bruts) total.set(s, (total.get(s) ?? 0) + 1);
  const vus = new Map<string, number>();
  return Object.fromEntries(
    bruts.map(([id, s]) => {
      if (total.get(s)! < 2) return [id, s];
      const k = (vus.get(s) ?? 0) + 1;
      vus.set(s, k);
      return [id, `${s}${k}`];
    }),
  );
}
