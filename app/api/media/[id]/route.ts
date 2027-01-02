import { siPause } from "@/lib/edit/http";
import { lireEtatPublic, readMedia, type Etat } from "@/lib/etoiles/etat";
import { verrouLecture } from "@/lib/lecture";

export const dynamic = "force-dynamic";

const introuvable = () => new Response(null, { status: 404, headers: { "x-content-type-options": "nosniff", "x-robots-tag": "noindex", "cache-control": "no-store" } });

/** Le média, s'il est posé sur une étoile publiée. */
function publie(etat: Etat, id: string) {
  return etat.etoiles.some((etoile) => etoile.medias.some((media) => media.id === id)) ? etat.medias[id] : undefined;
}

/** « bytes=0-1023 » : le début et la fin demandés (les lecteurs vidéo et son d'iPhone l'exigent) ; null : tout le fichier. */
function tranche(entete: string | null, taille: number): [number, number] | null | "dehors" {
  const m = /^bytes=(\d*)-(\d*)$/.exec(entete ?? "");
  if (!m || (!m[1] && !m[2])) return null;
  const debut = m[1] ? Number(m[1]) : Math.max(0, taille - Number(m[2]));
  const fin = m[1] && m[2] ? Math.min(Number(m[2]), taille - 1) : taille - 1;
  return debut > fin || debut >= taille ? "dehors" : [debut, fin];
}

/** Le nom du fichier pour l'en-tête : en lettres simples, puis le vrai (accents, autres écritures). */
function disposition(genre: string, brut: string) {
  const nom = brut.replace(/["\\\r\n]/g, "").toWellFormed();
  const vrai = encodeURIComponent(nom).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`);
  return `${genre === "fichier" ? "attachment" : "inline"}; filename="${nom.replace(/[^\x20-\x7e]/g, "_")}"; filename*=UTF-8''${vrai}`;
}

/**
 * Un fichier d'une étoile publiée. La liste des médias vient de la copie publique de l'état, le fichier de la mémoire
 * s'il vient de servir (lib/etoiles/etat.ts) : d'ordinaire, aucune lecture du stockage.
 * Le navigateur le garde un an (un identifiant ne change jamais de contenu), lui seul : « private ». Un cache partagé
 * (le CDN) le servirait sans passer par verrouLecture, à n'importe qui. Un média retiré d'une étoile n'est plus servi
 * au plus tard 5 minutes après ; ceux qui l'ont déjà vu le gardent dans leur navigateur.
 */
export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
  const refus = await verrouLecture(req, { fichier: true });
  if (refus) return refus;
  const { id } = await context.params;
  if (!/^[A-Za-z0-9_-]{8,80}$/.test(id)) return introuvable();
  // pas dans la copie : l'étoile vient peut-être d'être publiée par un autre serveur, on accepte une copie d'une minute
  const meta = publie(await lireEtatPublic(), id) ?? publie(await lireEtatPublic(60_000), id);
  if (!meta) return introuvable();
  const headers = new Headers({
    "content-type": meta.type,
    "x-content-type-options": "nosniff",
    "cache-control": "private, max-age=31536000, immutable",
    "content-disposition": disposition(meta.kind, meta.nom),
    "accept-ranges": "bytes",
    etag: `"${id}"`,
  });
  if (req.headers.get("if-none-match")?.includes(`"${id}"`)) return new Response(null, { status: 304, headers });
  const bytes = await readMedia(id).catch(siPause());
  if (!bytes) return introuvable();
  if (bytes instanceof Response) return bytes;
  const reprise = req.headers.get("if-range");
  const t = !reprise || reprise === `"${id}"` ? tranche(req.headers.get("range"), bytes.length) : null;
  if (!t) return new Response(bytes, { headers });
  if (t === "dehors") return new Response(null, { status: 416, headers: { "content-range": `bytes */${bytes.length}`, "cache-control": "no-store" } });
  headers.set("content-range", `bytes ${t[0]}-${t[1]}/${bytes.length}`);
  return new Response(bytes.subarray(t[0], t[1] + 1), { status: 206, headers });
}
