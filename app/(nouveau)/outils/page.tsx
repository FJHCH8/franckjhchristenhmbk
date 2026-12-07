import { Suspense } from "react";
import { Site34 } from "@/components/c34/Site34";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Outils", "Des outils pour vous aider à apprendre, à décider, à tout. Et même des mini-jeux : bientôt disponible.", "/outils");

export default function Page() {
  return (
    <Suspense>
      <Site34 vue="outils" base="" />
    </Suspense>
  );
}
