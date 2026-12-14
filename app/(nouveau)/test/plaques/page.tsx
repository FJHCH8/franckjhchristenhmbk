import type { Metadata } from "next";
import { PlaquesEssai } from "@/components/c34/PlaquesEssai";

// page d'essais : aucun lien ne mène ici et les moteurs ne l'indexent pas
export const metadata: Metadata = { title: { absolute: "Plaques · essais" }, robots: { index: false, follow: false } };

export default function Page() {
  return <PlaquesEssai />;
}
