import type { Metadata } from "next";
import { Labo } from "@/components/labo/Labo";

// page secrète : aucun lien ne mène ici et les moteurs ne l’indexent pas
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function Page() {
  return <Labo />;
}
