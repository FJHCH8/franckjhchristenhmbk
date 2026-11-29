import type { ReactNode } from "react";
import { SiteO3 } from "@/components/ody3/Site";

/** Odyssée 0.3 : la coque reste en place d'une page à l'autre (navigation, transitions, réglages). */
export default function LayoutO3({ children }: { children: ReactNode }) {
  return <SiteO3>{children}</SiteO3>;
}
