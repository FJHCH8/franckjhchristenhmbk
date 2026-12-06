"use client";

/** Les pages du site test Yakari : Start, Wer bin ich, Projekte, Ereignisse, Mehr. */
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { LogoOdyssee } from "@/components/LogoOdyssee";
import { LogoYakari } from "@/components/LogoYakari";
import { useLocale, useTraduire, type LocaleName } from "@/components/Locale";
import { Teodor } from "@/components/teodor/Teodor";
import { Etoile, Faden } from "./Faden";

function Petit({ children }: { children: ReactNode }) {
  return <small className="yk-petit">{children}</small>;
}

function Chapitre({ cote, tag, titre, children }: { cote: "g" | "d"; tag: string; titre: string; children?: ReactNode }) {
  const t = useTraduire();
  return (
    <section className={`yk-chap ${cote}`}>
      <Etoile cote={cote} />
      <div className="yk-chap-texte">
        <Petit>{t(tag).toUpperCase()}</Petit>
        <h2>{t(titre)}</h2>
        {children}
      </div>
    </section>
  );
}

/* ---------- Start ---------- */
export function Start() {
  const t = useTraduire();
  return (
    <Faden>
      <section className="yk-hero">
        <div className="yk-hero-logo">
          <Logo anime />
          <Etoile cote="d" haut="88%" />
        </div>
        <Petit>TTHPITDAH · POLYMATH · H.M.B.K.</Petit>
        <h1>
          Franck
          <br />
          J.H.
          <br />
          Christen
        </h1>
        <p>{t("La vie, les projets et les annonces de Franck. Tire le fil.")}</p>
      </section>
      <Chapitre cote="d" tag="I · La polymathie" titre="Chercher partout, relier ce qui semble séparé.">
        <div className="yk-photo" style={{ backgroundImage: "url(/media/franck-enfant-900.webp)" }} />
        <p>{t("Polymathe vient du grec : « celui qui apprend beaucoup ».")}</p>
      </Chapitre>
      <Chapitre cote="g" tag="II · L’autoromantisme" titre="Die Autoromantik nach Franck Christen. Mit Freya.">
        <p>{t("S’aimer soi-même comme on aime un paysage.")}</p>
      </Chapitre>
      <section className="yk-fin">
        <Etoile cote="c" haut="10%" />
        <div className="yk-fin-teo">
          <Teodor humeur="joie" ouverture={false} />
        </div>
        <h2>{t("Le fil continue dans chaque rubrique.")}</h2>
      </section>
    </Faden>
  );
}

/* ---------- Wer bin ich ---------- */
export function Wer() {
  const t = useTraduire();
  return (
    <Faden>
      <section className="yk-wer">
        <div className="yk-wer-photo" style={{ backgroundImage: "url(/media/franck-poster.jpg)" }} />
        <div className="yk-wer-texte">
          <Etoile cote="g" haut="-10px" />
          <Petit>{t("Wer bin ich").toUpperCase()}</Petit>
          <h1>
            Franck J.H.
            <br />
            Christen H.M.B.K.
          </h1>
          <p>Polymath, Autoromantiker, TTHPITDAH.</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="yk-blason" src="/blason-christen.jpg" alt={t("Blason des Christen")} />
        </div>
      </section>
      <section className="yk-fin">
        <Etoile cote="d" haut="10%" />
        <div className="yk-fin-teo">
          <Teodor humeur="curieux" ouverture={false} />
        </div>
        <h2>{t("Teodor te connaît déjà un peu.")}</h2>
      </section>
    </Faden>
  );
}

/* ---------- Projekte ---------- */
const OUVERTURE = new Date("2026-12-01T00:00:00+01:00").getTime();
const AUBE_DEBUT = new Date("2026-12-03T00:00:00+01:00").getTime();
const AUBE_FIN = new Date("2027-06-03T00:00:00+02:00").getTime();

function Compte() {
  const [maintenant, setMaintenant] = useState<number | null>(null);
  useEffect(() => {
    const maj = () => setMaintenant(Date.now());
    maj();
    const id = window.setInterval(maj, 1000);
    return () => window.clearInterval(id);
  }, []);
  const reste = Math.max(0, OUVERTURE - (maintenant ?? OUVERTURE));
  const parts: [number, string][] = [
    [Math.floor(reste / 864e5), "TAGE"],
    [Math.floor(reste / 36e5) % 24, "STD"],
    [Math.floor(reste / 6e4) % 60, "MIN"],
    [Math.floor(reste / 1e3) % 60, "SEK"],
  ];
  return (
    <div className="yk-compte">
      {parts.map(([v, u]) => (
        <div key={u}>
          <b>{maintenant === null ? "––" : String(v).padStart(2, "0")}</b>
          <small>{u}</small>
        </div>
      ))}
    </div>
  );
}

export function Projekte() {
  const t = useTraduire();
  const [p, setP] = useState(0);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l'heure n'existe que dans le navigateur
    setP(Math.min(1, Math.max(0, (Date.now() - AUBE_DEBUT) / (AUBE_FIN - AUBE_DEBUT))));
  }, []);
  return (
    <Faden>
      <section className="yk-titre-page">
        <Etoile cote="d" haut="70%" />
        <Petit>{t("Projets").toUpperCase()}</Petit>
        <h1>{t("Ce qui se construit")}</h1>
      </section>
      <Chapitre cote="d" tag="I · Endurreisen" titre="Le compte à rebours de l’ouverture des projets.">
        <div className="yk-proj-teo">
          <Teodor humeur="surpris" ouverture={false} />
        </div>
        <Compte />
      </Chapitre>
      <Chapitre cote="g" tag="II · L’Aube" titre="Six mois, du 3 décembre 2026 au 3 juin 2027.">
        <div className="yk-aube">
          <span style={{ width: `${p * 100}%` }} />
        </div>
        <div className="yk-aube-dates">
          <span>03.12</span>
          <span>03.06</span>
        </div>
      </Chapitre>
      <section className="yk-fin">
        <Etoile cote="c" haut="10%" />
        <h2>{t("D’autres projets arrivent.")}</h2>
      </section>
    </Faden>
  );
}

/* ---------- Ereignisse ---------- */
export function Ereignisse() {
  const t = useTraduire();
  const ev: { date: string; titre: string; texte: string; logo?: ReactNode; cote: "g" | "d" }[] = [
    { date: "2026", titre: "Yakari 1.0", texte: "Le nouveau système du site.", logo: <LogoYakari className="yk-ev-logo" />, cote: "d" },
    { date: "01.12.2026", titre: "Endurreisen", texte: "L’ouverture des projets.", cote: "g" },
    { date: "24.11 → 28.11.2026", titre: "AAKANOS", texte: "Un téléphone caché. Effacé.", cote: "d" },
    { date: "0.0 → 0.2", titre: "Odyssée", texte: "L’ancien système. Archive.", logo: <LogoOdyssee className="yk-ev-logo" />, cote: "g" },
  ];
  return (
    <Faden>
      <section className="yk-titre-page">
        <Etoile cote="g" haut="70%" />
        <Petit>{t("Événements").toUpperCase()}</Petit>
        <h1>{t("Sur le fil")}</h1>
      </section>
      {ev.map((e) => (
        <section key={e.titre} className={`yk-ev ${e.cote}`}>
          <Etoile cote={e.cote} haut="18%" />
          {e.logo ? <div className="yk-ev-image">{e.logo}</div> : null}
          <div className="yk-chap-texte">
            <Petit>{e.date}</Petit>
            <h2>{e.titre}</h2>
            <p>{t(e.texte)}</p>
          </div>
        </section>
      ))}
    </Faden>
  );
}

/* ---------- Mehr ---------- */
const LANGUES: { code: LocaleName; nom: string }[] = [
  { code: "de", nom: "Deutsch" },
  { code: "fr", nom: "Français" },
  { code: "sv", nom: "Svenska" },
  { code: "br", nom: "Brezhoneg" },
  { code: "en", nom: "English" },
  { code: "pl", nom: "Polski" },
  { code: "fi", nom: "Suomi" },
  { code: "lb", nom: "Lëtzebuergesch" },
  { code: "ga", nom: "Gaeilge" },
  { code: "la", nom: "Latina" },
  { code: "el", nom: "Ελληνικά" },
  { code: "da", nom: "Dansk" },
  { code: "is", nom: "Íslenska" },
  { code: "no", nom: "Norsk" },
  { code: "ru", nom: "Русский" },
  { code: "tavissiv", nom: "Tavissiv" },
];

export function Mehr() {
  const t = useTraduire();
  const { locale, setLocale } = useLocale();
  return (
    <div className="yk-mehr">
      <Petit>{t("Paramètres").toUpperCase()}</Petit>
      <h1>{t("Plus")}</h1>
      <h3>{t("Langue")}</h3>
      <div className="yk-langues">
        {LANGUES.map((l) => (
          <button key={l.code} type="button" className={locale === l.code ? "on" : undefined} onClick={() => setLocale(l.code)}>
            <small>{l.code.toUpperCase().slice(0, 2)}</small>
            {l.nom}
          </button>
        ))}
      </div>
      <h3>{t("Contact")}</h3>
      <div className="yk-liste">
        <a href="mailto:franckjhchristen@gmail.com">
          <span>E-mail</span>franckjhchristen@gmail.com<em>↗</em>
        </a>
        <a href="https://instagram.com/fjhchristenhmbk" target="_blank" rel="noreferrer">
          <span>Instagram</span>@fjhchristenhmbk<em>↗</em>
        </a>
      </div>
      <h3>{t("Système")}</h3>
      <div className="yk-systeme">
        <LogoYakari className="yk-systeme-logo" />
        <div>
          <b>Yakari 1.0</b>
          <small>{t("Après Odyssée 0.2 et Endurreisen.")}</small>
        </div>
      </div>
      <h3>{t("Mentions légales")}</h3>
      <p className="yk-legal">{t("Franck J.H. Christen H.M.B.K., site personnel. Hébergé par Vercel Inc. Pas de compte, pas de publicité.")}</p>
    </div>
  );
}
