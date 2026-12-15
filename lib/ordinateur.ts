/**
 * Spirit Security ferme le site aux ordinateurs (Windows, Mac, Linux, ChromeOS) : seuls les téléphones et les
 * tablettes entrent (les Android restent bannis à part : lib/android.ts). Un ordinateur arrive sur la page
 * Spirit Security (components/spirit/PosteBloque.tsx) : on y demande un accès à Franck par e-mail, et on se
 * connecte avec l'identifiant et le mot de passe reçus (code de secours) ou avec la clé de l'administrateur.
 *
 * L'iPad se présente comme un Mac (même « user-agent ») : la page le reconnaît à son écran tactile et pose le
 * témoin fjhc-tactile (app/api/bannis/tactile), qui le laisse passer. Ce témoin, comme le user-agent, peut être
 * imité : c'est une porte fermée, pas un coffre-fort.
 * Les robots des moteurs de recherche passent (sinon Google indexerait la page Spirit Security).
 */
export const COOKIE_TACTILE = "fjhc-tactile";

const ROBOT = /bot|crawler|spider|google|bing|yandex|duckduck|baidu|facebookexternalhit|embedly|preview|slurp|applebot/i;
const MOBILE = /iphone|ipad|ipod|android|mobile|silk|kindle|blackberry|bb10|opera mini|iemobile|windows phone/i;
const POSTE = /windows nt|macintosh|mac os x|x11|linux|cros/i;

/** Un Mac (ou un iPad qui se présente comme un Mac) ? */
export const estMac = (ua: string) => /macintosh|mac os x/i.test(ua) && !MOBILE.test(ua);

export function estOrdinateur(h: Headers, tactile: boolean) {
  const ua = h.get("user-agent") ?? "";
  if (!ua || ROBOT.test(ua)) return false;
  if (MOBILE.test(ua) || h.get("sec-ch-ua-mobile") === "?1") return false;
  // un iPad : « Macintosh », mais un écran tactile (témoin posé par la page)
  if (tactile && estMac(ua)) return false;
  return POSTE.test(ua);
}
