import { connection } from "next/server";
import { Suspense } from "react";
import { Site34 } from "@/components/c34/Site34";
import { Maintenance } from "@/components/teodor/Maintenance";
import { enMaintenance } from "@/lib/maintenance";
import { HOME_DESCRIPTION, pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(null, HOME_DESCRIPTION, "/");

/** L'accueil : Teodor jusqu'à l'ouverture (6 décembre 2026, 18 h à Paris), puis Bienvenue. L'heure est lue à chaque visite. */
export default async function Accueil() {
  await connection();
  if (enMaintenance()) return <Maintenance />;
  return (
    <Suspense>
      <Site34 vue="bienvenue" base="" />
    </Suspense>
  );
}
