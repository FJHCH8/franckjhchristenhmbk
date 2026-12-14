/**
 * Les vignettes du Pulpys Store : les icônes dessinées par Franck (Neon.tsx), posées dans un cadre carré noir,
 * comme une figure du site, avec ses quatre coins de visée. Le tube rouge brille doucement, les détails sont crème.
 */
import { IconeNeon } from "./Neon";

/** la boutique prend les polices du site (pixel pour les titres, mono pour le texte) : ce n'est plus qu'une classe */
export const policeBoutique = { variable: "ps-police" };

/** `rond` : une pastille ; `grand` : l'image de la fiche. L'icône est posée, immobile : l'objet seul, net. */
export function Vignette({ id, className, rond, grand }: { id: string; className?: string; rond?: boolean; grand?: boolean }) {
  return (
    <span className={["ps-vign", rond ? "rond" : "", grand ? "grand" : "", className].filter(Boolean).join(" ")}>
      <IconeNeon id={id} simple vrai className="ps-vign-ic" echos={!rond} />
    </span>
  );
}
