/**
 * Les vignettes du Pulpys Store : la plaque de l'article (Plaque.tsx), son sigle ou son logo unicolore,
 * posée dans un cadre carré noir avec ses quatre coins de visée, comme une référence de catalogue.
 */
import { Plaque, type AnimPlaque, type ModePlaque } from "./Plaque";

/** la boutique prend les polices du site (pixel pour les titres, mono pour le texte) : ce n'est plus qu'une classe */
export const policeBoutique = { variable: "ps-police" };

/** ce que montre la boutique : le sigle de l'article, qui apparaît en se traçant (les essais : /test/plaques) */
export const PLAQUE: { mode: ModePlaque; anim: AnimPlaque } = { mode: "sigle", anim: "trace" };

/** `grand` : la plaque de la fiche, sans cadre */
export function Vignette({ id, sigle, className, grand }: { id: string; sigle: string; className?: string; grand?: boolean }) {
  return (
    <span className={["ps-vign", grand ? "grand" : "", className].filter(Boolean).join(" ")} aria-hidden="true">
      <Plaque sigle={sigle} logo={id} mode={PLAQUE.mode} anim={PLAQUE.anim} serre={grand} />
    </span>
  );
}
