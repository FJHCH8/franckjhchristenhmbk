/**
 * Les moteurs de recherche passent l'écran d'entrée (ils ne savent pas cliquer, et Google indexerait l'écran à la
 * place du site). Mais un user-agent se falsifie : on vérifie donc l'adresse comme le demandent Google, Bing et
 * Apple : DNS inverse (l'adresse appartient bien à googlebot.com, search.msn.com…), puis DNS direct (le nom renvoie
 * bien à la même adresse). Un faux « Googlebot » reste devant l'écran. Les réponses sont gardées en mémoire 6 h.
 */
import { promises as dns } from "node:dns";

const MOTEURS: [RegExp, RegExp][] = [
  [/googlebot|google-inspectiontool|googleother|adsbot-google|mediapartners-google/i, /\.(?:googlebot|google)\.com$/i],
  [/bingbot|msnbot|bingpreview/i, /\.search\.msn\.com$/i],
  [/applebot/i, /\.applebot\.apple\.com$/i],
  [/yandex/i, /\.yandex\.(?:ru|net|com)$/i],
  [/baiduspider/i, /\.(?:baidu\.com|baidu\.jp)$/i],
];

const memoire = new Map<string, { ok: boolean; t: number }>();
const DUREE = 6 * 3600 * 1000;

const avant = <T,>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<never>((_, non) => setTimeout(() => non(new Error("délai")), ms))]);

export async function moteurVerifie(ip: string, ua: string) {
  const regle = MOTEURS.find(([u]) => u.test(ua));
  if (!regle || !ip) return false;
  const cle = `${ip}|${regle[1].source}`;
  const vu = memoire.get(cle);
  if (vu && Date.now() - vu.t < DUREE) return vu.ok;
  let ok = false;
  try {
    const noms = await avant(dns.reverse(ip), 2500);
    for (const nom of noms) {
      if (!regle[1].test(nom)) continue;
      const adresses = await avant(dns.lookup(nom, { all: true }), 2500);
      if (adresses.some((a) => a.address === ip)) {
        ok = true;
        break;
      }
    }
  } catch {}
  if (memoire.size > 5000) memoire.clear();
  memoire.set(cle, { ok, t: Date.now() });
  return ok;
}
