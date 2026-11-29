import { notFound } from "next/navigation";
import { Bientot, type IdSection } from "@/components/accueil/Accueil";

const IDS: IdSection[] = ["qui-suis-je", "projets", "comprendre", "evenements"];

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!IDS.includes(section as IdSection)) notFound();
  return <Bientot id={section as IdSection} />;
}
