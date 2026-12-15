import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LocaleProvider } from "@/components/Locale";
import { EntreeAncienne } from "@/components/corbeille/EntreeAncienne";
import { Page404 } from "@/components/introuvable/Page404";
import { corbeilleOuverte } from "@/lib/corbeilleServeur";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Corbeille" }, robots: { index: false, follow: false } };

/** Une pièce de la corbeille, montrée seule (dans la visionneuse de /corbeille) : l'ancienne page des cookies, l'ancienne 404. */
export default async function VueCorbeille({ params }: { params: Promise<{ id: string }> }) {
  if (!(await corbeilleOuverte())) redirect("/");
  const { id } = await params;
  if (id === "entree") return <EntreeAncienne />;
  if (id === "404")
    return (
      <LocaleProvider>
        <Page404 demo />
      </LocaleProvider>
    );
  redirect("/corbeille");
}
