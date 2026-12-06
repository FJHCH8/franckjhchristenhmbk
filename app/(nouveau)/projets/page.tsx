import { Suspense } from "react";
import { Site34 } from "@/components/c34/Site34";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Projets", "Citations et projets.", "/projets");

export default function Page() {
  return (
    <Suspense>
      <Site34 vue="projets" base="" />
    </Suspense>
  );
}
