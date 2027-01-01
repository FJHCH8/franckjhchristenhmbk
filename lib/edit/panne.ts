/**
 * Le code de Google Authenticator quand le stockage du site ne répond pas (pause, panne). Il se vérifie avec le seul
 * secret du serveur ; les essais ratés et le dernier code utilisé, d'habitude gardés dans le stockage, sont comptés en
 * mémoire, avec les mêmes limites (5 par adresse, 20 en tout, blocage qui double, un code ne sert qu'une fois). Ces
 * comptes sont propres à ce serveur et oubliés quand il s'arrête : c'est pourquoi ce secours ne sert qu'à lever le ban
 * d'un appareil (app/api/bannis/lever), jamais à ouvrir l'édition.
 * La mémoire suit aussi ce qui passe par le stockage (retenir) : un code ou un blocage d'avant la panne y compte encore,
 * et un code utilisé pendant la panne ne sert plus après, ni à la levée ni à l'édition (pasConnu).
 */
import { blocked, freshBucket, noteFail, noteOk, verifyTotp, type Bucket } from "@/lib/edit/securite";

const ADRESSES_MAX = 5_000;
type Memoire = { adresses: Map<string, Bucket>; ensemble: Bucket; pas: number };
// globalThis : chaque route a sa copie du module, la mémoire doit être la même pour toutes
const M: Memoire = ((globalThis as { __fjhcPanne?: Memoire }).__fjhcPanne ??= { adresses: new Map(), ensemble: freshBucket(), pas: 0 });

function poser(ip: string, seau: Bucket) {
  if (!M.adresses.has(ip) && M.adresses.size >= ADRESSES_MAX) M.adresses.delete(M.adresses.keys().next().value!);
  M.adresses.set(ip, seau);
  return seau;
}

/** Le dernier code utilisé, connu de ce serveur. */
export const pasConnu = () => M.pas;

/** Le stockage a bien enregistré cet essai : la mémoire garde le dernier code utilisé et les blocages posés. */
export function retenir(ip: string, pas: number, mien: Bucket, tous: Bucket, now = Date.now()) {
  M.pas = Math.max(M.pas, pas);
  if (blocked(mien, now)) poser(ip, { ...mien });
  if (tous.until > M.ensemble.until) Object.assign(M.ensemble, tous);
}

/** 200 : bon code ; 401 : faux ; 429 : trop d'essais. pas : le dernier code utilisé, s'il a pu être lu. */
export function codeEnPanne(secret: string, code: string, ip: string, pas = 0, now = Date.now()): 200 | 401 | 429 {
  M.pas = Math.max(M.pas, pas);
  const mien = M.adresses.get(ip) ?? poser(ip, freshBucket());
  const verdict = verifyTotp(secret, code, M.pas, now);
  if (blocked(mien, now) || blocked(M.ensemble, now)) return 429;
  if (!verdict.ok) {
    noteFail(mien, now, 5);
    noteFail(M.ensemble, now, 20);
    return blocked(mien, now) || blocked(M.ensemble, now) ? 429 : 401;
  }
  M.pas = verdict.step;
  noteOk(mien);
  noteOk(M.ensemble);
  return 200;
}
