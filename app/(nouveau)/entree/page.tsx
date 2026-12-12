import type { Metadata } from "next";
import { Entree } from "@/components/teodor/Entree";
import { HOME_DESCRIPTION, PERSON_NAME } from "@/lib/site";

/** L'écran d'entrée : proxy.ts le sert à la place de toute page tant que les lois et les cookies ne sont pas acceptés. */
export const metadata: Metadata = { title: { absolute: PERSON_NAME }, description: HOME_DESCRIPTION, robots: { index: false, follow: false } };

export default function PageEntree() {
  return <Entree />;
}
