/**
 * Icônes 3D au trait, façon constellation comme le logo (cerveau, loupe, plus, parchemin, info, globe) : une bande de 121 images
 * qui fait tourner l'objet sur lui-même. Affichées seulement sur la nouvelle interface (html.c34-actif).
 */
export type Nom3D = "cerveau" | "loupe" | "plus" | "parchemin" | "info" | "globe";

export function Icone3D({ nom, className = "" }: { nom: Nom3D; className?: string }) {
  return <span className={`ic3d ic3d-${nom} ${className}`} aria-hidden="true" />;
}
