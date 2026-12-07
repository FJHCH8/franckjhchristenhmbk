import { Suspense } from "react";
import { Site34 } from "@/components/c34/Site34";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata("Pulpys Shop", "Pulpys Shop : création de site internet, conlang, documents, lettres, audios et vidéos personnalisés, montage vidéo.", "/pulpys");

export default function Page() {
  return (
    <Suspense>
      <Site34 vue="boutique" base="" />
    </Suspense>
  );
}
