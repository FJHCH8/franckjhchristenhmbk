/**
 * La porte des lectures de l'API (GET) qui servent le contenu du site : /api/etoiles, /api/media/[id], les avis et le
 * suivi ancien des commandes. Comme les fichiers (lib/fichiers.ts), elles ne répondent qu'à une page du site :
 *  — même origine (Sec-Fetch-Site « same-origin », ou à défaut un Referer du même site) ;
 *  — l'accord des lois donné ;
 *  — pas depuis un ordinateur fermé (sauf ban levé par Franck ou laissez-passer de secours) ;
 *  — le mode édition (session valide) passe.
 * Le stockage n'est lu que pour un ordinateur qui présente un laissez-passer : rien pour un téléphone.
 * Refus : 404 « Not Found ». Limite : les en-têtes du navigateur se falsifient depuis un programme.
 */
import { NextResponse } from "next/server";
import { accordDans } from "@/lib/accord";
import { sessionValide } from "@/lib/edit/http";
import { demandeDeLaPage, ouvertParFranck } from "@/lib/fichiers";
import { COOKIE_TACTILE, estOrdinateur } from "@/lib/ordinateur";
import { connexionDe, estRobot } from "@/lib/sanctions";

const introuvable = () =>
  new NextResponse("Not Found", {
    status: 404,
    headers: { "content-type": "text/plain; charset=utf-8", "x-robots-tag": "noindex, nofollow, noai, noimageai", "cache-control": "no-store" },
  });

/** Rend une réponse 404 si la lecture n'est pas permise, sinon null. `destinations` : celles d'un fichier (image, son…) en plus de « empty ». */
export async function verrouLecture(req: Request, { fichier = false }: { fichier?: boolean } = {}): Promise<NextResponse | null> {
  const h = req.headers;
  const cookies = h.get("cookie") ?? "";
  const lire = (nom: string) => {
    for (const part of cookies.split(";")) {
      const i = part.indexOf("=");
      if (i > 0 && part.slice(0, i).trim() === nom) {
        try {
          return decodeURIComponent(part.slice(i + 1).trim());
        } catch {
          return undefined;
        }
      }
    }
    return undefined;
  };
  if (await sessionValide(h.get("cookie"), h.get("user-agent") ?? "").catch(() => false)) return null;
  if (estRobot(h.get("user-agent") ?? "")) return introuvable();
  const hote = h.get("x-forwarded-host") ?? h.get("host") ?? new URL(req.url).host;
  const site = h.get("sec-fetch-site");
  if (site !== null && fichier === false) {
    // une lecture de données : par la page (fetch), jamais en ouvrant l'adresse
    if (site !== "same-origin" || (h.get("sec-fetch-dest") ?? "") !== "empty") return introuvable();
  } else if (!demandeDeLaPage(h, hote)) return introuvable();
  if (!accordDans(req)) return introuvable();
  if (estOrdinateur(h, lire(COOKIE_TACTILE) === "1") && !(await ouvertParFranck(connexionDe(h), lire))) return introuvable();
  return null;
}
