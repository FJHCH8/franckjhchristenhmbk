"use client";

/**
 * « Accès limité » : la page qu'un compte temporaire (code de secours) voit à la place d'une page qui ne lui est pas
 * permise (proxy.ts). La page demandée reste fermée.
 *  — Première fois : averti. La carte rappelle les pages permises et prévient : « Si vous recommencez, cette session
 *    sera fermée et bannie. »
 *  — Fois suivante : la session est fermée et bannie (le serveur la ferme, le dossier ne peut plus entrer avec ce
 *    code ; Franck peut pardonner en mode édition). « Retour » mène à la page de ban.
 * Pas de rebond : la carte glisse, ses lignes arrivent l'une après l'autre, l'icône se trace ; en partant, tout
 * rejoue son entrée à l'envers.
 */
import { useEffect, useState, type CSSProperties } from "react";
import { LocaleProvider, useTraduire } from "@/components/Locale";
import { PhotoProfil } from "@/components/PhotoProfil";
import { nomDePage, seDeconnecter, type InfoSession } from "@/components/SessionTemporaire";
import { clic } from "@/lib/sons";
import "./acces-limite.css";

type Etat = "" | "averti" | "info" | "bannie";

function Carte() {
  const t = useTraduire();
  const [etat, setEtat] = useState<Etat>("");
  const [info, setInfo] = useState<InfoSession | null>(null);
  const [part, setPart] = useState(false);

  useEffect(() => {
    const chemin = location.pathname;
    fetch("/api/bannis/secours/session", {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "hors", chemin }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: ({ ok?: boolean; etat?: Etat } & InfoSession) | null) => {
        // plus de session : la page de ban
        if (!d?.ok || !d.etat) return location.replace("/");
        if (d.etat !== "bannie") setInfo(d);
        setEtat(d.etat);
      })
      .catch(() => setEtat("info"));
  }, []);

  /** partir : la carte rejoue son entrée à l'envers, puis la page s'ouvre */
  const aller = (chemin: string, remplacer = false) => {
    clic();
    setPart(true);
    window.setTimeout(() => (remplacer ? location.replace(chemin) : location.assign(chemin)), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 560);
  };
  const sortir = () => {
    clic();
    setPart(true);
    void seDeconnecter().then(() => window.setTimeout(() => location.replace("/"), 560));
  };

  const bannie = etat === "bannie";
  return (
    <main className={`al${etat ? ` al-${etat}` : ""}${part ? " part" : ""}`}>
      <div className="al-lueurs" aria-hidden="true">
        <i />
        <i />
      </div>
      {etat ? (
        <section className="al-carte" role={bannie ? "alert" : "dialog"} aria-labelledby="al-titre">
          <div className="al-icone" aria-hidden="true">
            <svg viewBox="0 0 64 64">
              <path className="al-bouclier" d="M32 6.5 51.5 13v16.2c0 13.1-8.3 23.6-19.5 28.3C20.8 52.8 12.5 42.3 12.5 29.2V13z" />
              {bannie ? <path className="al-signe" d="M24.5 24.5 39.5 39.5M39.5 24.5 24.5 39.5" /> : <path className="al-signe" d="M26 30.5v-3.6a6 6 0 0 1 12 0v3.6M23.5 30.5h17v11h-17zM32 34.6v2.8" />}
            </svg>
            {info && !bannie ? <PhotoProfil photo={info.photo} taille={34} className="al-pp" /> : null}
          </div>
          <h1 id="al-titre">{bannie ? t("Session fermée et bannie") : t("Accès limité")}</h1>
          {bannie ? (
            <p className="al-texte">{t("Vous avez de nouveau essayé d’ouvrir une page interdite. Votre session est fermée et ce code ne vous ouvre plus rien.")}</p>
          ) : (
            <>
              <p className="al-texte">
                {info?.nom ? (
                  <>
                    <b>{info.nom}</b> ·{" "}
                  </>
                ) : null}
                {t("Cette page ne fait pas partie de votre session. Vous avez seulement accès à :")}
              </p>
              <nav className="al-pages">
                {(info?.pages ?? []).map((p, i) => (
                  <button key={p} type="button" style={{ "--i": i } as CSSProperties} onClick={() => aller(p)} disabled={part}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M9 6l6 6-6 6" />
                    </svg>
                    {t(nomDePage(p))}
                  </button>
                ))}
              </nav>
              {etat === "averti" ? (
                <p className="al-avert" role="alert">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 4.2 21 19.5H3zM12 10v4.4M12 16.9v.1" />
                  </svg>
                  {t("Si vous recommencez, cette session sera fermée et bannie.")}
                </p>
              ) : null}
            </>
          )}
          {bannie ? (
            <button type="button" className="al-bouton" onClick={() => aller("/", true)} disabled={part}>
              {t("Retour")}
            </button>
          ) : (
            <button type="button" className="al-bouton al-sortir" onClick={sortir} disabled={part}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M14 4.5h3.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H14M10 8l-4 4 4 4M6 12h9.5" />
              </svg>
              {t("Se déconnecter")}
            </button>
          )}
        </section>
      ) : null}
    </main>
  );
}

/** La page porte sa langue, comme la page de ban (Banni.tsx). */
export function AccesLimite() {
  return (
    <LocaleProvider>
      <Carte />
    </LocaleProvider>
  );
}
