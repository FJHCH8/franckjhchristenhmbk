/**
 * Les cookies d'une requête, lus dans son en-tête (routes de l'API). Un cookie mal codé (« x=% ») est ignoré, comme le
 * fait Next : il ne doit ni fermer la porte à un visiteur honnête, ni faire échouer la pose d'un ban.
 */
export function cookiesDe(entete: string | null | undefined): Map<string, string> {
  const jar = new Map<string, string>();
  for (const part of (entete ?? "").split(";")) {
    const i = part.indexOf("=");
    if (i <= 0) continue;
    try {
      jar.set(part.slice(0, i).trim(), decodeURIComponent(part.slice(i + 1).trim()));
    } catch {}
  }
  return jar;
}
