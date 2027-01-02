import { CielProjets } from "@/components/CielProjets";
import { PhotoField } from "@/components/PhotoField";
import { QuiBlend } from "@/components/QuiBlend";
import { ScrollTitle } from "@/components/ScrollTitle";
import { SmileyMark } from "@/components/TitleMarks";
import { copieEtat, vuePublique } from "@/lib/etoiles/etat";
import { semence } from "@/lib/etoiles/semence";
import { pageMetadata } from "@/lib/site";

// Pré-construite et rafraîchie toutes les 5 minutes : la page s'ouvre instantanément ; les citations et projets
// récents sont rechargés par la page elle-même une fois affichée.
export const revalidate = 300;

export const metadata = { ...pageMetadata("Édition", "Édition des citations et projets.", "/edition"), robots: { index: false, follow: false } };

export default async function ProjectsPage() {
  // stockage en panne : pendant la publication du site, la page se construit avec les étoiles du code ; ensuite, la
  // dernière page construite reste en place jusqu'à son retour
  const etoiles = await copieEtat().then(vuePublique, (e) => {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw e;
    return semence();
  });
  return (
    <main id="contenu" className="projets photo-page">
      <PhotoField name="rose" width={1500} height={2291} focus="46% 34%" />
      <QuiBlend />
      <CielProjets initial={etoiles} titre={<ScrollTitle id="titre-projets" text="Projets" tone="sea" icon={<SmileyMark />} max={5.2} />} />
    </main>
  );
}
