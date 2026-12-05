import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: { absolute: "Odyssée 0.3 · Test" }, robots: { index: false, follow: false } };

/** Les pages /test sont ouvertes, sans code de sécurité (non indexées par les moteurs de recherche). */
export default function LayoutTest({ children }: { children: ReactNode }) {
  return children;
}
