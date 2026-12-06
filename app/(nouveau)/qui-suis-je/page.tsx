import { Suspense } from "react";
import { Site34 } from "@/components/c34/Site34";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Qui suis-je", "Bonjour, je m’appelle Franck J. H. Christen H. M. B. K. Je suis né en 2007 en France.", "/qui-suis-je");

export default function Page() {
  return (
    <Suspense>
      <Site34 vue="qui" base="" />
    </Suspense>
  );
}
