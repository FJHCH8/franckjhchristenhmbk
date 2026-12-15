import { cookies, headers } from "next/headers";
import { sessionValide } from "@/lib/edit/http";
import { COOKIE_CORBEILLE, ticketValide } from "@/lib/corbeille";

/** Vrai si la visite porte une session d'édition vivante ET le ticket de la corbeille (posé après la connexion). */
export async function corbeilleOuverte() {
  const [h, c] = await Promise.all([headers(), cookies()]);
  const ticket = await ticketValide(c.get(COOKIE_CORBEILLE)?.value, process.env.EDIT_SESSION_SECRET?.trim());
  if (!ticket) return false;
  return sessionValide(h.get("cookie"), h.get("user-agent") ?? undefined);
}
