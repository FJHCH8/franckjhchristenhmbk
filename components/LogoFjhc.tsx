import { PERSON_NAME } from "@/lib/site";

/**
 * Le monogramme du site, tracé au trait (couleur : currentColor). C'est aussi l'icône du site.
 * Pour le tracer (stroke-dasharray), utiliser sa longueur réelle, MONOGRAMME_LONG, et jamais pathLength : Safari
 * calcule mal les pointillés d'un tracé en plusieurs morceaux avec pathLength (le logo apparaissait rayé).
 */
export const MONOGRAMME =
  "M230 100H100V680H230V100H490V680M360 100V680M620 100V680M100 390H620M360 100L230 245L360 390L490 245M360 100L620 390M230 390L360 680M490 680L620 390M620 390L880 100H750V390L880 680V608";

/** la longueur du monogramme, dans les unités de son dessin (getTotalLength, arrondie au-dessus) */
export const MONOGRAMME_LONG = 6750;

export function LogoFjhc({ className, trait = 33 }: { className?: string; trait?: number }) {
  return (
    <svg className={className} viewBox="66 66 848 648" role="img" aria-label="FJHC">
      <path d={MONOGRAMME} fill="none" stroke="currentColor" strokeWidth={trait} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Le pied des pages à part (ban, 404, maintenance, erreur) : la signature, qui apparaît en dernier. */
export function PiedLogo({ vu = true }: { vu?: boolean }) {
  return (
    <p className={`teo-marque teo-signature${vu ? " vu" : ""}`} translate="no">
      <LogoFjhc className="logo-fjhc" trait={40} />
      <span>{PERSON_NAME.toUpperCase()}</span>
    </p>
  );
}
