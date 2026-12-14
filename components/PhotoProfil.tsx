import "./photo-profil.css";

/**
 * La photo de profil d'un compte temporaire (code de secours) : celle que Franck a choisie en mode édition, sinon
 * une silhouette inconnue (une tête et des épaules au trait, sur un disque de verre).
 */
export function PhotoProfil({ photo, taille = 40, className = "" }: { photo?: string; taille?: number; className?: string }) {
  const style = { width: taille, height: taille };
  if (photo && photo.startsWith("data:image/"))
    // eslint-disable-next-line @next/next/no-img-element -- petite image encodée, gardée dans le code
    return <img className={`pp${className ? ` ${className}` : ""}`} src={photo} alt="" width={taille} height={taille} style={style} draggable={false} />;
  return (
    <span className={`pp pp-inconnue${className ? ` ${className}` : ""}`} style={style} aria-hidden="true">
      <svg viewBox="0 0 40 40">
        <circle cx="20" cy="15.5" r="6.5" />
        <path d="M7.5 34.5c1.6-6.6 6.6-10.2 12.5-10.2s10.9 3.6 12.5 10.2" />
        <text x="20" y="18.6" textAnchor="middle">?</text>
      </svg>
    </span>
  );
}

/** Réduit une image choisie à 160 × 160 (recadrée au centre) et la rend encodée (WebP, sinon JPEG). */
export async function reduirePhoto(fichier: File, cote = 160): Promise<string> {
  const bitmap = await createImageBitmap(fichier);
  const c = document.createElement("canvas");
  c.width = c.height = cote;
  const ctx = c.getContext("2d");
  if (!ctx) throw new Error("canvas");
  const s = Math.min(bitmap.width, bitmap.height);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, (bitmap.width - s) / 2, (bitmap.height - s) / 2, s, s, 0, 0, cote, cote);
  bitmap.close();
  const webp = c.toDataURL("image/webp", 0.84);
  return webp.startsWith("data:image/webp") ? webp : c.toDataURL("image/jpeg", 0.86);
}
