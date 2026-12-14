import type { Metadata } from "next";
import { AccesLimite } from "@/components/AccesLimite";

export const metadata: Metadata = { title: { absolute: "Accès limité" }, robots: { index: false, follow: false } };

/** Ouverte par proxy.ts à la place d'une page interdite à un compte temporaire (code de secours). */
export default function PageAccesLimite() {
  return <AccesLimite />;
}
