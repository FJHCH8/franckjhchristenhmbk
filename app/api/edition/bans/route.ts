import { avecEcriture, etatDeSession, refusForge, reponse, sessionDe, siPause, uneFois } from "@/lib/edit/http";
import { FORMAT_NUMERO, MESSAGE_MAX, estCause, estLeve, leverDossier, sanctionner, supprimerDossier, tousLesDossiers } from "@/lib/bannis";

export const dynamic = "force-dynamic";

const HEURE = 3600 * 1000;
/** Les durées que Franck peut choisir (0 : définitive). */
const DUREES: Record<string, number> = { "1h": HEURE, "24h": 24 * HEURE, "7j": 7 * 24 * HEURE, "30j": 30 * 24 * HEURE, def: 0 };

/** Mode édition : la liste des dossiers de ban (session de Franck seulement). */
export async function GET(req: Request) {
  const { payload, forge } = sessionDe(req);
  if (forge) return refusForge(req);
  if (!payload) return reponse({ ok: false }, 401);
  return etatDeSession(payload.sid)
    .then(async (s) => (s ? reponse({ ok: true, dossiers: await dossiersPublics() }) : reponse({ ok: false }, 401)))
    .catch(siPause("Le stockage du site est en pause : la liste reviendra à son retour."));
}

async function dossiersPublics() {
  const now = Date.now();
  return (await tousLesDossiers()).slice(0, 400).map((d) => ({
    numero: d.numero,
    premier: d.premier,
    dernier: d.dernier,
    tentatives: d.tentatives,
    deguise: d.deguise,
    cause: d.motif ?? d.cause ?? "android",
    fin: d.fin ?? 0,
    message: d.message ?? "",
    leve: estLeve(d, now),
    leveLe: d.leveLe ?? (d.fin && d.fin <= now ? d.fin : 0),
    levePar: d.levePar ?? (d.fin && d.fin <= now ? "fin" : ""),
    histoire: d.histoire ?? [],
    piratage: d.piratage ?? 0,
  }));
}

/**
 * Mode édition : changer la sanction d'un dossier (motif, durée, message ; un dossier levé est rebanni), le lever,
 * ou le supprimer. Seul Franck peut le faire : session d'édition + jeton (qui change à chaque écriture).
 */
export async function POST(req: Request) {
  let body: { numero?: unknown; action?: unknown; motif?: unknown; duree?: unknown; message?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return reponse({ erreur: "Requête refusée." }, 400);
  }
  const numero = typeof body.numero === "string" ? body.numero : "";
  const action = body.action;
  if (!FORMAT_NUMERO.test(numero) || (action !== "sanctionner" && action !== "lever" && action !== "supprimer")) return reponse({ erreur: "Requête refusée." }, 400);
  if (action === "sanctionner") {
    if (body.motif !== undefined && !estCause(body.motif)) return reponse({ erreur: "Requête refusée." }, 400);
    if (body.duree !== undefined && !(typeof body.duree === "string" && body.duree in DUREES)) return reponse({ erreur: "Requête refusée." }, 400);
    if (body.message !== undefined && typeof body.message !== "string") return reponse({ erreur: "Requête refusée." }, 400);
  }
  const agir = uneFois(async () => {
    if (action === "supprimer") return (await supprimerDossier(numero)) ? { body: { ok: true } } : { body: { erreur: "Introuvable." }, status: 404 };
    if (action === "lever") return (await leverDossier(numero, "edition")) ? { body: { ok: true } } : { body: { erreur: "Introuvable." }, status: 404 };
    const message = typeof body.message === "string" ? body.message.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, "").trim().slice(0, MESSAGE_MAX) : undefined;
    const d = await sanctionner(numero, {
      motif: estCause(body.motif) ? body.motif : undefined,
      duree: typeof body.duree === "string" ? DUREES[body.duree] : undefined,
      message,
    });
    return d ? { body: { ok: true } } : { body: { erreur: "Introuvable." }, status: 404 };
  });
  return avecEcriture(req, agir, true);
}
