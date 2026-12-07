/**
 * Le filtre de transmission analogique, sur tout le site (le même que sur la 404) :
 * lignes de balayage, bords à peine assombris, léger scintillement. Il ne capte aucun clic.
 */
import "./filtre-vhs.css";

export function FiltreVhs() {
  return <span className="filtre-vhs" aria-hidden="true" />;
}
