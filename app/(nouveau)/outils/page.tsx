import { Suspense } from "react";
import { Site34 } from "@/components/c34/Site34";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Outils", "Obaytar, le jeu de guerre en 8 bits, Smevaydessi, les quiz du château, et Лагўар ебелатисган де?, le jeu qui aide à choisir. Les autres outils arrivent bientôt.", "/outils");

export default function Page() {
  return (
    <Suspense>
      <Site34 vue="outils" base="" />
    </Suspense>
  );
}
