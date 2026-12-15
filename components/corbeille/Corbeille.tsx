"use client";

/**
 * La corbeille du mode édition : l'ancien UI du site, gardé en stock (lecture seule, rien n'y est envoyé).
 * Même page que la connexion : un tableau en fond, une carte de verre. Chaque pièce s'ouvre dans une visionneuse
 * plein écran (un cadre qui charge la page avec ?ui=ancien : l'ancien style, sans l'intro du logo).
 * On n'y arrive que depuis le menu du mode édition, après la connexion administrateur (lib/corbeille.ts).
 */
import { useEffect, useState, type CSSProperties } from "react";
import { LocaleProvider, useTraduire } from "@/components/Locale";
import { CarteVerre, FONDS, Fonds, Ic, LogoTrace, lumiere, type NomIc } from "@/components/edition/Connexion";
import { PAGES_SECOURS } from "@/lib/pagesSecours";
import { clic } from "@/lib/sons";
import "@/components/edition/connexion.css";
import "./corbeille.css";

type Piece = { id: string; ic: NomIc; titre: string; detail: string; pages: { nom: string; adresse: string }[] };
const PIECES: Piece[] = [
  { id: "site", ic: "globe", titre: "Le site avec l’ancien UI", detail: "Ancien UI", pages: PAGES_SECOURS.map((p) => ({ nom: p.nom, adresse: `${p.chemin}?ui=ancien` })) },
  { id: "entree", ic: "loi", titre: "Ancienne page des cookies", detail: "Ancien UI", pages: [{ nom: "Ancienne page des cookies", adresse: "/corbeille/vue/entree?ui=ancien" }] },
  { id: "404", ic: "alerte", titre: "Ancienne page 404", detail: "Ancien UI", pages: [{ nom: "Ancienne page 404", adresse: "/corbeille/vue/404?ui=ancien" }] },
];

/** La visionneuse : la page dans un cadre plein écran ; pour le site, un onglet par page. Fermer rejoue l'ouverture à l'envers. */
function Visionneuse({ piece, fermer }: { piece: Piece; fermer: () => void }) {
  const t = useTraduire();
  const [ici, setIci] = useState(0);
  const [part, setPart] = useState(false);
  const partir = () => {
    if (part) return;
    clic();
    setPart(true);
    window.setTimeout(fermer, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420);
  };
  useEffect(() => {
    const touche = (e: KeyboardEvent) => e.key === "Escape" && partir();
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  });
  const page = piece.pages[ici]!;
  return (
    <div className={`cb-vue${part ? " part" : ""}`} role="dialog" aria-modal="true" aria-label={t(piece.titre)}>
      <div className="cb-barre">
        <button type="button" className="cb-fermer" onClick={partir} aria-label={t("Fermer")}>
          <Ic nom="fermer" />
        </button>
        {piece.pages.length > 1 ? (
          <nav className="cb-onglets">
            {piece.pages.map((p, i) => (
              <button key={p.adresse} type="button" className={i === ici ? "on" : ""} onClick={() => (clic(), setIci(i))}>
                {t(p.nom)}
              </button>
            ))}
          </nav>
        ) : (
          <b className="cb-titre">{t(piece.titre)}</b>
        )}
      </div>
      <iframe key={page.adresse} className="cb-cadre" src={page.adresse} title={t(page.nom)} />
    </div>
  );
}

function Contenu() {
  const t = useTraduire();
  const [depart] = useState(() => Math.floor(Math.random() * FONDS.length));
  const [ouverte, setOuverte] = useState<Piece | null>(null);
  return (
    <div className="cx cx-corbeille" onPointerMove={lumiere} onPointerDown={lumiere}>
      <Fonds depart={depart} />
      <button type="button" className="cx-retour" onClick={() => (clic(), location.assign("/"))}>
        <Ic nom="retour" />
        <span>{t("Retour au site")}</span>
      </button>
      <CarteVerre>
        <LogoTrace />
        <h2 className="cb-h">
          <Ic nom="corbeille" />
          {t("Corbeille")}
        </h2>
        <p className="cb-sous">{t("L’ancien UI du site, gardé en stock. Rien n’y est envoyé.")}</p>
        <div className="cx-voies">
          {PIECES.map((p, i) => (
            <button key={p.id} type="button" className="cx-voie" style={{ "--i": i } as CSSProperties} onClick={() => (clic(), setOuverte(p))}>
              <span className="cx-voie-ic">
                <Ic nom={p.ic} />
              </span>
              <span className="cx-voie-txt">
                <b>{t(p.titre)}</b>
                <small>{p.pages.length > 1 ? p.pages.map((x) => t(x.nom)).join(" · ") : t(p.detail)}</small>
              </span>
              <Ic nom="suite" />
            </button>
          ))}
        </div>
      </CarteVerre>
      {ouverte ? <Visionneuse piece={ouverte} fermer={() => setOuverte(null)} /> : null}
    </div>
  );
}

export function Corbeille() {
  return (
    <LocaleProvider>
      <Contenu />
    </LocaleProvider>
  );
}
