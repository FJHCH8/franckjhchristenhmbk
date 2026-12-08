"use client";

/**
 * Les lois du site, à l'entrée : Teodor prévient dans un petit message, en bas de l'écran.
 *  « Des lois existent sur le site, merci de les respecter sinon vous serez banni. » + (voir les lois)
 *  — (voir les lois) : le message s'étire, cran par cran, et les lois s'écrivent ligne par ligne ;
 *  — J'accepte : le message se replie et ne revient plus (gardé dans le navigateur) ;
 *  — Je refuse : ban immédiat et définitif, cause « connerie humaine » (lib/bannis.ts).
 * La tête de mort de l'en-tête (Site34) les rouvre à tout moment (événement « fjhc-lois »).
 * Le message attend la fin du chargement PS2 ; il ne s'affiche ni dans l'édition ni sur la page de ban.
 */
import { useEffect, useState, type CSSProperties } from "react";
import { Teodor } from "@/components/teodor/Teodor";
import { useTraduire } from "@/components/Locale";
import "@/components/teodor/teodor.css";
import "./lois.css";

const CLE = "fjhc-lois";

export const LOIS_SITE: [string, string][] = [
  ["Pas d’Android", "Le site est fermé aux téléphones et tablettes Android."],
  ["Pas de copie", "Clic droit, copier, glisser une image, enregistrer, code source, outils de développement : interdits."],
  ["Pas de spam", "Pas de double-clics à la chaîne."],
  ["Pulpys Shop", "Les commandes suivent les conditions écrites dans le panier."],
  ["Pas d’espionnage", "Trois pages introuvables en 24 heures : banni pour espionnage."],
  ["Ces lois", "Les refuser, c’est être banni."],
  ["Les bans", "Tous les bans sont définitifs."],
];

type Etat = "cache" | "vient" | "court" | "long" | "part" | "refus";

export function LoisSite() {
  const t = useTraduire();
  const [etat, setEtat] = useState<Etat>("cache");
  // déplié une fois : il le reste jusqu'au départ (le message se replie d'un bloc, sans se vider avant)
  const [deplie, setDeplie] = useState(false);

  useEffect(() => {
    const p = location.pathname;
    if (p.startsWith("/edition") || p.startsWith("/banni")) return;
    try {
      if (localStorage.getItem(CLE) === "1") return;
    } catch {}
    // après le chargement PS2
    let id = 0;
    const attendre = () => {
      if (document.documentElement.classList.contains("intro-joue")) id = window.setTimeout(attendre, 300);
      else id = window.setTimeout(() => setEtat("vient"), 700);
    };
    attendre();
    return () => window.clearTimeout(id);
  }, []);

  // la tête de mort de l'en-tête : les lois, dépliées, à tout moment
  useEffect(() => {
    const ouvrir = () => {
      setDeplie(true);
      setEtat((e) => (e === "refus" ? e : "long"));
    };
    window.addEventListener("fjhc-lois", ouvrir);
    return () => window.removeEventListener("fjhc-lois", ouvrir);
  }, []);

  useEffect(() => {
    if (etat === "vient") {
      const id = window.setTimeout(() => setEtat("court"), 520);
      return () => window.clearTimeout(id);
    }
    if (etat === "part") {
      const id = window.setTimeout(() => setEtat("cache"), 480);
      return () => window.clearTimeout(id);
    }
  }, [etat]);

  if (etat === "cache") return null;

  const accepter = () => {
    try {
      localStorage.setItem(CLE, "1");
    } catch {}
    setEtat("part");
  };

  const refuser = () => {
    setEtat("refus");
    const partir = () => location.replace("/banni");
    fetch("/api/bannis/signaler", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ cause: "regles" }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { numero?: string; fin?: number } | null) => {
        if (d?.numero) {
          try {
            localStorage.setItem("fjhc-ban", JSON.stringify({ n: d.numero, c: "regles", f: d.fin ?? 0 }));
          } catch {}
        }
        window.setTimeout(partir, 900);
      })
      .catch(partir);
  };

  const long = deplie;
  return (
    <aside className={`lois lois-${etat}${long ? " lois-ouvert" : ""}`} role="dialog" aria-modal="false" aria-label={t("Les lois du site")}>
      <div className="lois-teo" aria-hidden="true">
        <Teodor humeur={etat === "refus" ? "non" : long ? "pensif" : "curieux"} ouverture={false} reflet={false} coins="etoiles" teinte={etat === "refus" ? [230, 40, 40] : undefined} />
      </div>
      <div className="lois-corps">
        <p className="lois-tete">{etat === "refus" ? "> BAN.EXE" : "> TEODOR.MSG"}</p>
        <p className="lois-msg">
          {etat === "refus" ? t("Connerie humaine. Ban définitif.") : t("Des lois existent sur le site, merci de les respecter sinon vous serez banni.")}
        </p>
        {long ? null : (
          <button type="button" className="lois-voir" onClick={() => (setDeplie(true), setEtat("long"))} aria-expanded={false}>
            ({t("voir les lois")})
          </button>
        )}
        <div className="lois-tiroir" aria-hidden={!long}>
          <div>
            <ol className="lois-liste">
              {LOIS_SITE.map(([k, v], i) => (
                <li key={k} style={{ "--i": i } as CSSProperties}>
                  <b>
                    {String(i + 1).padStart(2, "0")} · {t(k)}
                  </b>
                  <span>{t(v)}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
        {etat === "refus" ? null : (
          <div className="lois-bts">
            {long ? (
              <button type="button" className="lois-bt" onClick={refuser}>
                {t("Je refuse")}
              </button>
            ) : null}
            <button type="button" className="lois-bt plein" onClick={accepter}>
              {t("J’accepte")}
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
