/**
 * Les vignettes du Pulpys Store : les icônes dessinées par Franck (Neon.tsx), posées sur une plaque de verre
 * dépoli. Le tube rouge brille doucement, les détails sont crème ; derrière, une lueur rouge éclaire le verre.
 */
import { DM_Sans } from "next/font/google";
import { IconeNeon } from "./Neon";

/** la police du Pulpys Store (le reste du site garde la sienne) */
export const policeBoutique = DM_Sans({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], variable: "--ps-police" });

/** `rond` : la pastille d'une rubrique ; `grand` : l'image de la fiche (l'icône s'y dessine) */
export function Vignette({ id, className, rond, grand }: { id: string; className?: string; rond?: boolean; grand?: boolean }) {
  return (
    <span className={["ps-vign", rond ? "rond" : "", grand ? "grand" : "", className].filter(Boolean).join(" ")}>
      <IconeNeon id={id} simple className="ps-vign-ic" trace={grand} />
    </span>
  );
}
