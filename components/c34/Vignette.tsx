/**
 * Les plaques du Pulpys Store : plus d'icône, le numéro de l'article, dans la police du logo (Michroma),
 * posé dans un cadre carré noir avec ses quatre coins de visée, comme une référence de catalogue.
 * À l'apparition, chaque chiffre monte dans sa fente par crans, rouge, puis refroidit en blanc.
 */
import type { CSSProperties } from "react";
import { police80 } from "./Neon";

/** la boutique prend les polices du site (pixel pour les titres, mono pour le texte) : ce n'est plus qu'une classe */
export const policeBoutique = { variable: "ps-police" };

/** `num` : le numéro à deux chiffres ; `grand` : le numéro de la fiche, sans cadre, précédé de « N° » */
export function Vignette({ num, className, grand }: { num: string; className?: string; grand?: boolean }) {
  return (
    <span className={["ps-vign", grand ? "grand" : "", police80.variable, className].filter(Boolean).join(" ")} aria-hidden="true">
      <b className="ps-num">
        {grand ? <small>N°</small> : null}
        {[...num].map((c, k) => (
          <span key={k} style={{ "--k": k } as CSSProperties}>
            <i>{c}</i>
          </span>
        ))}
      </b>
    </span>
  );
}
