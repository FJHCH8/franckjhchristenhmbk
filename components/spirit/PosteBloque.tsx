"use client";

/**
 * Spirit Security : la page d'un ordinateur. Le site est fermé aux ordinateurs (lib/ordinateur.ts, proxy.ts) ;
 * à la place de la page de ban, l'ordinateur voit cette page, au nouvel UI (tableaux, musique, verre) :
 *  — le logo, ce qu'est Spirit Security, pourquoi l'ordinateur est fermé, et l'avertissement sur la copie ;
 *  — « Se connecter » : la page de connexion Spirit Security (identifiant et mot de passe reçus de Franck — un code
 *    de secours —, ou la clé temporaire de l'administrateur, qui ouvre l'ordinateur pour de bon) ;
 *  — « Demander un accès » : un e-mail tout prêt pour Franck ;
 *  — « Les règles du site », que Spirit Security fait respecter ; et Instagram, pour rester au courant.
 * Un iPad se présente comme un Mac : la page le reconnaît à son écran tactile, le signale (/api/bannis/tactile)
 * et recharge : il entre.
 * Pas de rebond : la carte glisse, ses lignes arrivent l'une après l'autre ; en partant, tout s'efface à l'envers.
 */
import { useEffect, useState, type CSSProperties } from "react";
import { LocaleProvider, useTraduire } from "@/components/Locale";
import {
  CarteVerre,
  ConnexionPharmacie,
  Fonds,
  Ic,
  lumiere,
} from "@/components/edition/Connexion";
import { LOIS_SITE } from "@/lib/lois";
import { INSTAGRAM_URL } from "@/lib/site";
import { clic } from "@/lib/sons";
import { LogoSpirit } from "./LogoSpirit";
import "@/components/edition/connexion.css";
import "./poste.css";

const EMAIL = "franckjhchristen@gmail.com";
/** la page s'efface avant que la connexion ne s'ouvre (ms ; poste.css) */
const PASSE = 520;

function Contenu() {
  const t = useTraduire();
  const [connexion, setConnexion] = useState<"" | "va" | "ouverte">("");
  const [regles, setRegles] = useState(false);
  useEffect(() => {
    // la page a sa propre ouverture : on retire celle du site
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    // un iPad (« Macintosh », mais tactile) n'est pas un ordinateur : il est signalé, puis la page se recharge
    if (
      /macintosh/i.test(navigator.userAgent) &&
      navigator.maxTouchPoints > 1
    ) {
      void fetch("/api/bannis/tactile", {
        method: "POST",
        credentials: "same-origin",
      })
        .then((r) => r.ok && location.reload())
        .catch(() => undefined);
      return;
    }
    // la visite est notée (le dossier sert aux connexions : code de secours, clé de l'administrateur)
    void fetch("/api/bannis", {
      method: "POST",
      credentials: "same-origin",
    }).catch(() => undefined);
  }, []);
  const ouvrir = () => {
    if (connexion) return;
    clic();
    setConnexion("va");
    window.setTimeout(
      () => setConnexion("ouverte"),
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : PASSE,
    );
  };
  const sujet = encodeURIComponent(t("Demande d’accès — Spirit Security"));
  const corps = encodeURIComponent(
    t("Bonjour, je voudrais un accès au site depuis mon ordinateur."),
  );
  return (
    <>
      {connexion === "ouverte" ? null : (
        <main
          className={`cx cx-pharmacie cx-poste${connexion ? " part" : ""}`}
          aria-labelledby="poste-titre"
          onPointerMove={lumiere}
          onPointerDown={lumiere}
        >
          <Fonds />
          <CarteVerre className="cx-poste-carte">
            <div className="cx-poste-g">
              <LogoSpirit className="cx-spirit" />
              <h1 id="poste-titre">{t("L’accès par ordinateur est bloqué")}</h1>
              <p className="cx-poste-intro">
                {t(
                  "Spirit Security est notre tout nouveau logiciel de sécurité. Il protège le site, vous donne accès à ses règles, vous permet de vous connecter et repère les fraudes. Avec Spirit Security, tout est parfait.",
                )}
              </p>
            </div>
            <div className="cx-poste-d">
              <div className="cx-poste-texte">
                <p>
                  <b>{t("Pourquoi ?")}</b>{" "}
                  {t(
                    "Pour éviter toute tentative de piratage ou de copie du site, nous avons préféré fermer l’accès depuis un ordinateur, jusqu’à ce que la sécurité soit renforcée.",
                  )}
                </p>
                <p>
                  {t(
                    "Vous pouvez demander un accès en envoyant un e-mail au chef de l’entreprise : vous recevrez un identifiant et un mot de passe pour vous connecter.",
                  )}
                </p>
                <p className="cx-avert">
                  <Ic nom="alerte" />
                  <span>
                    {t(
                      "Toute citation, tout texte, toute image, toute création de Franck J.H. Christen copiés sans son autorisation feront l’objet d’une plainte ; après enquête, l’appareil retrouvé sera banni définitivement du site.",
                    )}
                  </span>
                </p>
              </div>
              <div
                className="cx-voies"
                role="group"
                aria-label="Spirit Security"
              >
                <button
                  type="button"
                  className="cx-voie"
                  style={{ "--i": 0 } as CSSProperties}
                  onClick={ouvrir}
                  disabled={!!connexion}
                >
                  <span className="cx-voie-ic">
                    <Ic nom="personne" />
                  </span>
                  <span className="cx-voie-txt">
                    <b>{t("Se connecter")}</b>
                    <small>
                      {t(
                        "Identifiant et mot de passe, ou clé de l’administrateur",
                      )}
                    </small>
                  </span>
                  <Ic nom="suite" />
                </button>
                <a
                  className="cx-voie"
                  style={{ "--i": 1 } as CSSProperties}
                  href={`mailto:${EMAIL}?subject=${sujet}&body=${corps}`}
                  onClick={() => clic()}
                >
                  <span className="cx-voie-ic">
                    <Ic nom="cle" />
                  </span>
                  <span className="cx-voie-txt">
                    <b>{t("Demander un accès")}</b>
                    <small>{t("Par e-mail, au chef de l’entreprise")}</small>
                  </span>
                  <Ic nom="suite" />
                </a>
                <button
                  type="button"
                  className={`cx-voie${regles ? " choisi" : ""}`}
                  style={{ "--i": 2 } as CSSProperties}
                  onClick={() => (clic(), setRegles((r) => !r))}
                  aria-expanded={regles}
                  aria-controls="poste-regles"
                >
                  <span className="cx-voie-ic">
                    <Ic nom="loi" />
                  </span>
                  <span className="cx-voie-txt">
                    <b>{t("Les règles du site")}</b>
                    <small>{t("Ce que Spirit Security fait respecter")}</small>
                  </span>
                  <Ic nom="bas" />
                </button>
                {/* le pli : il s'ouvre puis les règles s'écrivent une à une ; il se referme à l'envers */}
                <div className={`cx-poste-pli${regles ? " ouvert" : ""}`} inert={!regles} style={{ "--n": LOIS_SITE.length } as CSSProperties}>
                  <ol id="poste-regles" className="cx-poste-regles">
                    {LOIS_SITE.map(([titre, texte], i) => (
                      <li key={titre} style={{ "--i": i } as CSSProperties}>
                        <b>{t(titre)}</b>
                        <span>{t(texte)}</span>
                      </li>
                    ))}
                  </ol>
                </div>
                <a
                  className="cx-voie"
                  style={{ "--i": 3 } as CSSProperties}
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => clic()}
                >
                  <span className="cx-voie-ic">
                    <Ic nom="globe" />
                  </span>
                  <span className="cx-voie-txt">
                    <b>{t("Rester au courant")}</b>
                    <small translate="no">Instagram · @fjhchristenhmbk</small>
                  </span>
                  <Ic nom="suite" />
                </a>
              </div>
            </div>
          </CarteVerre>
        </main>
      )}
      {connexion === "ouverte" ? (
        <ConnexionPharmacie onFermer={() => setConnexion("")} />
      ) : null}
    </>
  );
}

export function PosteBloque() {
  return (
    <LocaleProvider>
      <Contenu />
    </LocaleProvider>
  );
}
