import type { Metadata } from "next";
import { headers } from "next/headers";
import { Fil } from "@/components/fil/Fil";
import { CodeTest } from "@/components/fil/CodeTest";
import { sessionValide } from "@/lib/edit/http";

export const metadata: Metadata = { title: { absolute: "Test" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Page de test, protégée par le code Google Authenticator (le même que l'espace d'édition). */
export default async function PageTest() {
  const ok = await sessionValide((await headers()).get("cookie"));
  return ok ? <Fil /> : <CodeTest />;
}
