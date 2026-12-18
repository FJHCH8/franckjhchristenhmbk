import { vuePublique, readEtat } from "@/lib/etoiles/etat";
import { reponse } from "@/lib/edit/http";
import { verrouLecture } from "@/lib/lecture";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const refus = await verrouLecture(req);
  if (refus) return refus;
  const etat = await readEtat();
  return reponse({ etoiles: vuePublique(etat) });
}
