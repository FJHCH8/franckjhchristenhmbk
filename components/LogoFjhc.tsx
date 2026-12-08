import { Blason } from "@/components/Blason";
import { PERSON_NAME } from "@/lib/site";

/** Le monogramme du site, tracé au trait (couleur : currentColor). C'est aussi l'icône du site. */
export const MONOGRAMME =
  "M230 100H100V680H230V100H490V680M360 100V680M620 100V680M100 390H620M360 100L230 245L360 390L490 245M360 100L620 390M230 390L360 680M490 680L620 390M620 390L880 100H750V390L880 680V608";

export function LogoFjhc({ className, trait = 33 }: { className?: string; trait?: number }) {
  return (
    <svg className={className} viewBox="66 66 848 648" role="img" aria-label="FJHC">
      <path d={MONOGRAMME} pathLength={1} fill="none" stroke="currentColor" strokeWidth={trait} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Le pied des pages à part : le blason des Christen (maintenance, erreur) ou, avec `signature`, le monogramme
 * et le nom (ban, 404). Dans les deux cas il apparaît en dernier.
 */
export function PiedLogo({ vu = true, signature = false }: { vu?: boolean; signature?: boolean }) {
  if (signature)
    return (
      <p className={`teo-marque teo-signature${vu ? " vu" : ""}`} translate="no">
        <LogoFjhc className="logo-fjhc" trait={40} />
        <span>{PERSON_NAME.toUpperCase()}</span>
      </p>
    );
  return (
    <p className="teo-marque teo-blason" translate="no">
      <Blason vu={vu} />
    </p>
  );
}
