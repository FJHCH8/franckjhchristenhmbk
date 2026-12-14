import { signeDeVie } from "@/lib/edit/http";

export const dynamic = "force-dynamic";

/** Un signe de vie de Franck en mode édition (voir components/VeilleEdition.tsx). */
export async function POST(req: Request) {
  return signeDeVie(req);
}
