import "@/app/blason.css";
import { LogoFjhc } from "@/components/LogoFjhc";
import { PERSON_NAME } from "@/lib/site";

/**
 * La signature du bas des pages : le monogramme et le nom (FRANCK J.H. CHRISTEN H.M.B.K.).
 * Elle s'allume en dernier, par crans (app/blason.css) ; tant que `vu` est faux elle reste éteinte.
 */
export function Signature({ vu = true, className = "" }: { vu?: boolean; className?: string }) {
  return (
    <p className={`signature${vu ? " vu" : ""}${className ? ` ${className}` : ""}`} translate="no">
      <LogoFjhc className="signature-logo" trait={40} />
      <span>{PERSON_NAME.toUpperCase()}</span>
    </p>
  );
}
