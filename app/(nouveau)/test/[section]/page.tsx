import { notFound } from "next/navigation";
import { Comprendre, Evenements, Projets, QuiSuisJe } from "@/components/odyssee/Pages";

export default async function Page({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (section === "qui-suis-je") return <QuiSuisJe />;
  if (section === "projets") return <Projets />;
  if (section === "comprendre") return <Comprendre />;
  if (section === "evenements") return <Evenements />;
  notFound();
}
