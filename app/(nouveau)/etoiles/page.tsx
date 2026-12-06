import { Suspense } from "react";
import { Site34 } from "@/components/c34/Site34";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Étoiles", "La constellation : chaque étoile est une page.", "/etoiles");

export default function Page() {
  return (
    <Suspense>
      <Site34 vue="accueil" base="" />
    </Suspense>
  );
}
