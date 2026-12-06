import { Suspense } from "react";
import { Site34 } from "@/components/c34/Site34";

// la page Outils qu'on personnalise d'abord ici, avant de la publier sur /outils
export default function Page() {
  return (
    <Suspense>
      <Site34 vue="outils" base="/test" />
    </Suspense>
  );
}
