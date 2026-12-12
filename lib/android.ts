/**
 * Un téléphone ou une tablette Android ? (le navigateur le dit dans son « user-agent » et ses indices)
 * Les robots des moteurs de recherche se font passer pour un Android : on les laisse passer,
 * sinon Google indexerait la page de ban à la place du site.
 */
export function estAndroid(h: Headers) {
  const ua = h.get("user-agent") ?? "";
  const plateforme = h.get("sec-ch-ua-platform") ?? "";
  if (/bot|crawler|spider|google|bing|yandex|duckduck|facebookexternalhit|embedly|preview/i.test(ua)) return false;
  return /android/i.test(ua) || /android/i.test(plateforme);
}
