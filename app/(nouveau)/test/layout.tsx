import type { Metadata } from "next";
import type { ReactNode } from "react";
import { headers } from "next/headers";
import { CodeTest } from "@/components/fil/CodeTest";
import { SiteYakari } from "@/components/yakari/Site";
import { sessionValide } from "@/lib/edit/http";

export const metadata: Metadata = { title: { absolute: "Yakari · Test" }, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

/** Toutes les pages /test sont protégées par le code Google Authenticator (le même que l'espace d'édition). */
export default async function LayoutTest({ children }: { children: ReactNode }) {
  const ok = await sessionValide((await headers()).get("cookie"));
  return ok ? <SiteYakari>{children}</SiteYakari> : <CodeTest />;
}
