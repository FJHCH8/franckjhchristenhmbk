import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Corbeille } from "@/components/corbeille/Corbeille";
import { corbeilleOuverte } from "@/lib/corbeilleServeur";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Corbeille" }, robots: { index: false, follow: false } };

/** La corbeille du mode édition : l'ancien UI, gardé en stock. Fermée sans session d'édition et sans ticket. */
export default async function PageCorbeille() {
  if (!(await corbeilleOuverte())) redirect("/");
  return <Corbeille />;
}
