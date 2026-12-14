"use client";

/**
 * Les paramètres du site, style Odyssée × tactique, sur fond noir pur.
 * Liste numérotée (icônes pleines blanches, séparations fines) : au survol la ligne se remplit d'ambre ;
 * au choix, les autres lignes partent en pivotant et le panneau de la rubrique s'ouvre en se décodant.
 * Rubriques : apparence, langue, contact, à propos, système, édition, easter egg.
 * Ouverture directe possible avec « ?parametres=<rubrique> ».
 */
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { annonceSeul, useSeul } from "@/lib/seul";
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { T, useLocale, useTraduire, type LocaleName } from "@/components/Locale";
import { Icone, cheminsPixel, type NomIcone, type NomPh } from "@/components/Icone";
import { ParametresDisque } from "@/components/c34/ParametresDisque";
import { DEBUTS_PROFIL, DUREE_PROFIL, LogoOdyssee, TRAITS_PROFIL } from "@/components/LogoOdyssee";
import { LogoCheval } from "@/components/LogoCheval";
import { LogoFjhc } from "@/components/LogoFjhc";
import { Logo as Constellation } from "@/components/Logo";
import { Blason } from "@/components/Blason";
import { Signature } from "@/components/Signature";
import { Pulpy } from "@/components/c34/Boutique";
import { LOIS_SITE } from "@/lib/lois";
import { Teodor } from "@/components/teodor/Teodor";
import "@/components/teodor/teodor.css";
import { clic } from "@/lib/sons";
import { PageBans } from "@/components/edition/Bans";
import { PageSecours } from "@/components/edition/Secours";
import { ChronoCode } from "@/components/ChronoCode";

type Choix = "langue" | "contact" | "apropos" | "systeme" | "lois" | "edition" | "oeuf" | "mentions";

const RUBRIQUES: { id: Choix; nom: string; icone: NomIcone; ph?: NomPh; aide: string }[] = [
  { id: "langue", nom: "langue", icone: "language", ph: "translate", aide: "CHOISIS LA LANGUE DU SITE." },
  { id: "contact", nom: "contact", icone: "mail", ph: "scroll", aide: "DEUX CHEMINS MÈNENT JUSQU’À FRANCK." },
  { id: "apropos", nom: "à propos", icone: "info", ph: "info", aide: "CE QU’EST CE SITE, ET COMMENT IL ÉVOLUE." },
  { id: "systeme", nom: "système", icone: "phone_iphone", aide: "GOULOÙ-DEIZ · LE SYSTÈME DU SITE ET SES MISES À JOUR." },
  { id: "lois", nom: "les lois", icone: "skull", aide: "LES LOIS DU SITE : LES RESPECTER, OU ÊTRE BANNI." },
  { id: "edition", nom: "édition", icone: "edit", aide: "RÉSERVÉ À FRANCK · CODE À 6 CHIFFRES." },
  { id: "oeuf", nom: "easter egg", icone: "egg_alt", aide: "ÉCRIS EN TAVISSIV, LIS EN AAKA." },
  { id: "mentions", nom: "mentions légales", icone: "verified", aide: "QUI ÉDITE CE SITE, QUI L’HÉBERGE, ET CE QU’IL FAIT DE TES DONNÉES." },
];
const CHOIX = RUBRIQUES.map((r) => r.id);
/** Une aide en capitales remise en phrase, en gardant les noms propres. */
const phrase = (s: string) =>
  (s.charAt(0) + s.slice(1).toLowerCase()).replace(/\b(franck|odyssée|aaka|tavissiv|instagram)\b/g, (m) => m.charAt(0).toUpperCase() + m.slice(1));
/** Les langues, dans l'ordre où elles sont posées sur le disque du haut. */
const LANGUES_DISQUE: { id: LocaleName; nom: string }[] = [
  { id: "sv", nom: "Svenska" },
  { id: "de", nom: "Deutsch" },
  { id: "fr", nom: "Français" },
  { id: "br", nom: "Brezhoneg" },
  { id: "en", nom: "English" },
  { id: "pl", nom: "Polski" },
  { id: "fi", nom: "Suomi" },
  { id: "lb", nom: "Lëtzebuergesch" },
  { id: "ga", nom: "Gaeilge" },
  { id: "la", nom: "Latina" },
  { id: "el", nom: "Ελληνικά" },
  { id: "da", nom: "Dansk" },
  { id: "is", nom: "Íslenska" },
  { id: "no", nom: "Norsk" },
  { id: "ru", nom: "Русский" },
  { id: "tavissiv", nom: "Tavissiv" },
];

/** La fiche du système. Pour une nouvelle version, on l'ajoute en tête de liste. */
const SYSTEME = {
  nom: "Gouloù-deiz",
  versions: [
    { numero: "0.3.1226", nom: "Gouloù-deiz", logo: "profil", date: "6 décembre 2026" },
    { numero: "0.2", nom: "Odyssée", logo: "cheval", date: "24 novembre 2026" },
    { numero: "0.1", nom: "Odyssée", logo: "cheval", date: "23 novembre 2026" },
    { numero: "0.0", nom: "Odyssée", logo: "cheval", date: "9 novembre 2026" },
  ],
};
const TRAITS_CHEVAL = TRAITS_PROFIL;
const CLE_APPARENCE = "fjch-apparence";
const CARS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#/%&";
const deux = (n: number) => String(n).padStart(2, "0");

/* ---------------- petits outils ---------------- */

/** Texte qui se décode lettre par lettre (en Tavissiv : affiché tel quel, dans son écriture). */
function Decode({ texte: brut, delai = 0, duree = 700 }: { texte: string; delai?: number; duree?: number }) {
  const { locale } = useLocale();
  const texte = useTraduire()(brut);
  const [aff, setAff] = useState(() => texte.replace(/[^\s]/g, " "));
  // dans la nouvelle interface, le texte reste stable : il apparaît en place, sans lettres qui changent
  const [stable] = useState(() => typeof document !== "undefined" && document.documentElement.classList.contains("c34-actif"));
  useEffect(() => {
    if (locale === "tavissiv" || stable) return;
    let raf = 0;
    const debut = performance.now() + delai;
    const pas = (n: number) => {
      const p = Math.min(1, Math.max(0, (n - debut) / duree));
      setAff(
        [...texte]
          .map((c, i) => (c === " " || i / texte.length < p ? c : p > 0 && Math.random() < 0.9 ? CARS[Math.floor(Math.random() * CARS.length)] : " "))
          .join(""),
      );
      if (p < 1) raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [texte, delai, duree, locale, stable]);
  if (locale === "tavissiv") return <T>{texte}</T>;
  if (stable)
    return (
      <span className="dec-stable" style={{ animationDelay: `${delai}ms` }}>
        {texte}
      </span>
    );
  return <>{aff}</>;
}

function Coins() {
  return (
    <>
      <i className="cn tl" />
      <i className="cn tr" />
      <i className="cn bl" />
      <i className="cn br" />
    </>
  );
}

/** Élément qui entre en tourniquet (animation Metro), décalé selon son rang. */
function Tq({ i, children, className = "" }: { i: number; children: ReactNode; className?: string }) {
  return (
    <div className={`tq ${className}`} style={{ "--i": i } as CSSProperties}>
      {children}
    </div>
  );
}

// La date de la version en chiffres romains, tracée trait par trait comme le logo, une fois le visage dessiné.
const ROMAINS = "IIIXIIMMXXVI";
const LETTRES: Record<string, { l: number; t: string[] }> = {
  I: { l: 0, t: ["M0 0V20"] },
  V: { l: 11, t: ["M0 0L5.5 20L11 0"] },
  X: { l: 11, t: ["M0 0L11 20", "M11 0L0 20"] },
  M: { l: 13, t: ["M0 20V0L6.5 12L13 0V20"] },
};
function Romains() {
  const lettres: { c: string; x: number; k: number }[] = [];
  let x = 2;
  let k = 0;
  for (const c of ROMAINS) {
    lettres.push({ c, x, k });
    k += LETTRES[c]!.t.length;
    x += LETTRES[c]!.l + 6;
  }
  return (
    <svg className="romains" viewBox={`0 -2 ${x - 2} 24`} role="img" aria-label={ROMAINS}>
      {lettres.map((g, i) => (
        <g key={i} transform={`translate(${g.x} 0)`}>
          {LETTRES[g.c]!.t.map((d, j) => (
            <path key={j} d={d} pathLength={1} style={{ "--k": g.k + j } as CSSProperties} />
          ))}
        </g>
      ))}
    </svg>
  );
}

const GLYPHES: Record<string, string[]> = {
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  ".": ["0", "0", "0", "0", "0", "0", "1"],
  " ": ["00", "00", "00", "00", "00", "00", "00"],
};

/** Le nom de Franck en points : il s'allume point par point. */
function Matrice() {
  let n = 0;
  return (
    <div className="matrice" aria-label="Franck J.H Christen">
      {["FRANCK J.H", "CHRISTEN"].map((l) => (
        <div key={l} className="matrice-ligne">
          {[...l].map((c, k) => {
            const g = GLYPHES[c] ?? GLYPHES[" "]!;
            return (
              <div key={k} className="matrice-lettre" style={{ gridTemplateColumns: `repeat(${g[0]!.length}, 1fr)` }}>
                {g.flatMap((r, y) =>
                  [...r].map((b, x) => <i key={`${x}-${y}`} className={b === "1" ? "on" : ""} style={b === "1" ? ({ "--d": n++ } as CSSProperties) : undefined} />),
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/* ---------------- panneaux ---------------- */

function PanneauLangue() {
  const { locale, setLocale } = useLocale();
  return (
    <>
      <h3>
        <Decode texte="Choisis la langue du site" duree={500} />
      </h3>
      <Tq i={1}>
        <button type="button" role="radio" aria-checked={locale === "fr"} aria-label="Français (Bretagne)" className={`p2-radio${locale === "fr" ? " sel" : ""}`} onClick={() => (clic(), setLocale("fr"))} translate="no">
          <i />
          <span>
            <T>français</T>
          </span>
          <em>
            <T>Bretagne</T>
          </em>
        </button>
      </Tq>
      {(
        [
          ["de", "Deutsch", "Deutschland"],
          ["sv", "svenska", "Sverige"],
          ["br", "brezhoneg", "Breizh"],
          ["en", "English", "United Kingdom"],
          ["pl", "polski", "Polska"],
          ["fi", "suomi", "Suomi"],
          ["lb", "Lëtzebuergesch", "Lëtzebuerg"],
          ["ga", "Gaeilge", "Éire"],
          ["la", "Latina", "Roma"],
          ["el", "ελληνικά", "Ελλάδα"],
          ["da", "dansk", "Danmark"],
          ["is", "íslenska", "Ísland"],
          ["no", "norsk", "Norge"],
          ["ru", "русский", "Россия"],
        ] as [LocaleName, string, string][]
      ).map(([id, nom, pays], k) => (
        <Tq i={2 + k} key={id}>
          <button type="button" role="radio" aria-checked={locale === id} className={`p2-radio${locale === id ? " sel" : ""}`} onClick={() => (clic(), setLocale(id))} translate="no">
            <i />
            <span>{nom}</span>
            <em>{pays}</em>
          </button>
        </Tq>
      ))}
      <Tq i={16}>
        <button
          type="button"
          role="radio"
          aria-checked={locale === "tavissiv"}
          aria-label="Tavissiv (Aaka)"
          className={`p2-radio${locale === "tavissiv" ? " sel" : ""}`}
          onClick={() => (clic(), setLocale("tavissiv"))}
        >
          <i />
          <span className="tavissiv" lang="x-tavissiv">
            tavissiv
          </span>
          <em>
            <T>écriture Aaka</T>
          </em>
        </button>
      </Tq>
      <p className="p2-decode">
        <Decode texte="LE TAVISSIV S’ÉCRIT EN AAKA, L’ALPHABET DE FRANCK." delai={300} duree={900} />
        <b>▌</b>
      </p>
    </>
  );
}

function PanneauContact() {
  const canaux = [
    { icone: "mail" as const, nom: "e-mail", valeur: "franckjhchristen@gmail.com", lien: "mailto:franckjhchristen@gmail.com" },
    { icone: "photo_camera" as const, nom: "instagram", valeur: "@fjhchristenhmbk", lien: "https://instagram.com/fjhchristenhmbk" },
  ];
  return (
    <>
      <h3>
        <Decode texte="Deux chemins mènent jusqu’à Franck" duree={600} />
      </h3>
      {canaux.map((c, k) => (
        <Tq key={c.nom} i={k + 1}>
          <a className="p2-canal" href={c.lien} translate="no" target={c.lien.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" onClick={() => clic()}>
            <span className="p2-tuile">
              <Icone nom={c.icone} />
            </span>
            <span>
              <small>
                <T>{c.nom}</T>
              </small>
              <b>{c.valeur}</b>
            </span>
            <Icone nom="chevron_right" />
          </a>
        </Tq>
      ))}
      <p className="p2-texte">
        <T>Une idée, une question, un projet à partager ? Deux chemins mènent jusqu’à Franck.</T>
      </p>
    </>
  );
}

/**
 * Un texte avec ses couleurs : les liens en bleu foncé, les adresses mail en vert,
 * ce qui est entre parenthèses en rouge (un lien dans des parenthèses reste bleu).
 */
const MOTIF_RICHE = /([\w.+-]+@[\w-]+\.[\w.]+\w)|((?:https?:\/\/)?(?:[\w-]+\.)+(?:com|fr|org|net|app|io)(?:\/[^\s)]*)?)|(\([^)]*\))/g;
function Riche({ texte }: { texte: string }) {
  const morceaux: ReactNode[] = [];
  let i = 0;
  for (const m of texte.matchAll(MOTIF_RICHE)) {
    const k = m.index ?? 0;
    if (k > i) morceaux.push(texte.slice(i, k));
    const [tout, mail, lien, paren] = m;
    if (mail)
      morceaux.push(
        <a key={k} className="p2-mail" href={`mailto:${mail}`}>
          {mail}
        </a>,
      );
    else if (lien)
      morceaux.push(
        <a key={k} className="p2-lien" href={lien.startsWith("http") ? lien : `https://${lien}`} target="_blank" rel="noopener noreferrer">
          {lien}
        </a>,
      );
    else if (paren)
      morceaux.push(
        <span key={k} className="p2-paren">
          (<Riche texte={paren.slice(1, -1)} />)
        </span>,
      );
    i = k + tout.length;
  }
  if (i < texte.length) morceaux.push(texte.slice(i));
  return <>{morceaux}</>;
}

/** Teodor signe la fin des mentions légales et de l'easter egg : petit, content, il suit le doigt. */
function FinTeodor() {
  return (
    <div className="p2-fin-teo" aria-hidden="true">
      <Teodor humeur="joie" ouverture={false} />
    </div>
  );
}

/** Les mentions légales du site (France : LCEN, RGPD). */
export function PanneauMentions() {
  const t = useTraduire();
  const { locale } = useLocale();
  const blocs: [string, string[]][] = [
    ["éditeur", ["Franck J.H. Christen H.M.B.K., personne physique. Site personnel, sans but commercial.", "Directeur de la publication : Franck J.H. Christen.", "Contact : franckjhchristen@gmail.com"]],
    ["hébergeur", ["Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.", "vercel.com"]],
    [
      "propriété intellectuelle",
      [
        "Les textes, images, enregistrements, le logo, Teodor, l’écriture Tavissiv et le code de ce site appartiennent à Franck J.H. Christen.",
        "Toute reproduction ou réutilisation, même partielle, sans son autorisation écrite est interdite.",
      ],
    ],
    [
      "données personnelles",
      [
        "Le site ne demande aucun compte et n’affiche aucune publicité. Aucun traceur publicitaire n’est utilisé.",
        "Sur ton appareil seulement : la langue choisie et le réglage des sons.",
        "Les cookies : ton accord aux lois du site (6 mois) et, en cas de ban, ton numéro de dossier et son sceau. Aucun cookie de publicité ni de mesure d’audience.",
        "En cas de ban ou d’abus : une empreinte chiffrée de la connexion (adresse IP et navigateur, illisibles) est gardée 30 jours, pour que le ban tienne.",
        "Les cœurs : un identifiant anonyme de ton appareil, enregistré sous forme chiffrée (empreinte), pour qu’on ne compte qu’un cœur par appareil. Ton adresse IP sert un court moment à limiter les abus.",
        "L’espace d’édition utilise un cookie de session, réservé à Franck.",
        "L’hébergeur peut conserver des journaux techniques (adresse IP, date, page demandée) pour faire fonctionner et sécuriser le site.",
        "Tu peux demander l’accès, la rectification ou l’effacement de tes données en écrivant à franckjhchristen@gmail.com. Tu peux aussi saisir la CNIL (cnil.fr).",
      ],
    ],
    ["accès", ["Le site peut être fermé pour maintenance. Il n’est actuellement pas accessible depuis un appareil Android."]],
    ["droit applicable", ["Ces mentions sont régies par le droit français.", "Dernière mise à jour : 12 décembre 2026."]],
  ];
  return (
    <>
      <h3>
        <Decode texte="Mentions légales" duree={400} />
      </h3>
      {blocs.map(([titre, lignes], i) => (
        <Tq key={titre} i={i + 1} className="p2-def">
          <small>
            <T>{titre}</T>
          </small>
          {lignes.map((l) => (
            <p key={l} className="p2-texte">
              {locale === "tavissiv" ? <T>{l}</T> : <Riche texte={t(l)} />}
            </p>
          ))}
        </Tq>
      ))}
      <FinTeodor />
    </>
  );
}

/** Les lois du site (la tête de mort) : celles de l'écran d'entrée, une par case ; et le retrait de l'accord. */
function PanneauLois() {
  const t = useTraduire();
  // retirer son accord doit être aussi simple que le donner : le cookie part, l'écran d'entrée revient
  const retirer = () => {
    fetch("/api/accord", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ choix: "retire" }) })
      .then(() => location.reload())
      .catch(() => location.reload());
  };
  return (
    <>
      <h3>
        <Decode texte="Les lois du site" duree={400} />
      </h3>
      {LOIS_SITE.map(([titre, texte], i) => (
        <Tq key={titre} i={i + 1} className="p2-def">
          <small>
            {String(i + 1).padStart(2, "0")} · <T>{titre}</T>
          </small>
          <p className="p2-texte">
            <T>{texte}</T>
          </p>
        </Tq>
      ))}
      <Tq i={LOIS_SITE.length + 1} className="p2-def">
        <p className="p2-texte">
          <T>Votre accord vaut six mois. Vous pouvez le retirer : l’écran d’entrée reviendra.</T>
        </p>
        <button type="button" className="p2-ed-sortir" onClick={retirer}>
          {t("Retirer mon accord")}
        </button>
      </Tq>
      <FinTeodor />
    </>
  );
}

function PanneauAPropos() {
  return (
    <>
      <h3>
        <Decode texte="Ce site" duree={400} />
      </h3>
      <Tq i={1}>
        <p className="p2-texte">
          <T>Ce site est conçu pour la publication de la vie, des projets et des annonces de Franck.</T>
        </p>
      </Tq>
      <Tq i={2} className="p2-def">
        <small>
          <T>présentation</T>
        </small>
        <p className="p2-texte">
          <T>La vie, les projets et les annonces de Franck y prennent place.</T>
        </p>
      </Tq>
      <Tq i={3} className="p2-def">
        <small>
          <T>horizon</T>
        </small>
        <p className="p2-texte">
          <T>Le site évolue, et des posts paraissent régulièrement, avec des mises à jour environ tous les 7 jours.</T>
        </p>
      </Tq>
      <small className="p2-h">
        {"// "}
        <T>les logos de franck</T>
      </small>
      {/* tout ce qui le représente : chaque logo dans sa case de verre, avec son nom ; deux par rangée,
          chaque rangée d'un bloc (les pages ne la coupent jamais) ; la signature termine la dernière */}
      {(() => {
        const logos: [string, ReactNode][] = [
          ["Monogramme FJHC", <LogoFjhc key="m" className="p2-logo-fjhc" />],
          ["Constellation de Franck", <Constellation key="c" className="p2-logo-const" />],
          ["Gouloù-deiz", <LogoOdyssee key="g" />],
          ["Odyssée", <LogoCheval key="o" anime />],
          ["Teodor", <Teodor key="t" humeur="joie" ouverture={false} reflet={false} />],
          ["Pulpys Shop", <Pulpy key="p" className="p2-logo-pulpy" />],
          ["Blason des Christen", <Blason key="b" className="p2-logo-blason" />],
        ];
        const rangs: [string, ReactNode][][] = [];
        for (let i = 0; i < logos.length; i += 2) rangs.push(logos.slice(i, i + 2));
        return rangs.map((r, k) => (
          <Tq key={k} i={4 + k} className={`p2-logos${r.length === 1 ? " seul" : ""}`}>
            {r.map(([nom, logo]) => (
              <div key={nom} className="p2-logo">
                <i aria-hidden="true">{logo}</i>
                <span translate={nom === "Gouloù-deiz" || nom === "Teodor" ? "no" : undefined}>
                  <T>{nom}</T>
                </span>
              </div>
            ))}
            {k === rangs.length - 1 ? (
              <div className="signature-fin">
                <Signature />
              </div>
            ) : null}
          </Tq>
        ));
      })()}
    </>
  );
}

function PanneauSysteme() {
  const [trace, setTrace] = useState(0);
  useEffect(() => {
    const debut = performance.now();
    let raf = 0;
    const pas = (n: number) => {
      // une forme compte dès qu'elle commence à se tracer
      const v = DEBUTS_PROFIL.filter((d) => n - debut >= d).length;
      setTrace(v);
      if (v < TRAITS_CHEVAL) raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, []);
  const actuelle = SYSTEME.versions[0]!;
  return (
    <div className="p2-sys">
      <div className="p2-sys-logo" style={{ "--fin-visage": `${DUREE_PROFIL}ms` } as CSSProperties}>
        <LogoOdyssee />
        <LogoFjhc className="p2-sys-fjhc" />
        <span className="p2-trace">
          TRACÉ {deux(trace)}/{TRAITS_CHEVAL}
        </span>
        <Romains />
      </div>
      <div className="p2-sys-nom">
        <Decode texte={SYSTEME.nom.toUpperCase()} delai={200} duree={700} />
      </div>
      <div className="p2-sys-v">
        <T>version</T> {actuelle.numero}
        {"nom" in actuelle && actuelle.nom !== SYSTEME.nom ? ` · ${actuelle.nom}` : ""} · FJHC
      </div>
      <small className="p2-h">
        {"// "}
        <T>mise à jour</T>
      </small>
      {SYSTEME.versions.map((v, k) => (
        <Tq key={v.numero} i={k + 2}>
          <div className={`p2-ver${k === 0 ? " act" : ""}`}>
            {/* le logo et le nom du système de cette version */}
            <i className="p2-ver-logo" aria-hidden="true">{v.logo === "cheval" ? <LogoCheval /> : <LogoOdyssee />}</i>
            <b>{v.numero}</b>
            <span>{"nom" in v ? `${v.nom} · ` : ""}{v.date}</span>
            <em>{k === 0 ? <T>actuelle</T> : null}</em>
          </div>
          {k === SYSTEME.versions.length - 1 ? (
            <div className="signature-fin">
              <Signature />
            </div>
          ) : null}
        </Tq>
      ))}
    </div>
  );
}

type Resume = {
  ok: boolean;
  jeton?: string;
  expire?: number;
  commandes?: { attente: number; actives: number; total: number };
  avis?: { attente: number; publies: number };
  bans?: { actifs: number; leves: number };
  secours?: { actifs: number; total: number };
  etoiles?: { citations: number; projets: number };
};

/**
 * Le mode édition. Session fermée : le pavé à 6 chiffres (Google Authenticator). Session ouverte : le tableau de
 * bord — ce qui attend Franck (commandes à faire avancer, avis à valider), ses citations (qui sont aussi les
 * pensées que l'on découvre en tirant l'accueil), ses projets, les bans (page « Bans » : sanction, levée,
 * suppression des dossiers), et la fin de la session.
 */
function PanneauEdition({ onOk }: { onOk: () => void }) {
  const [resume, setResume] = useState<Resume | null>(null);
  const charger = () =>
    fetch("/api/edition/resume", { credentials: "same-origin" })
      .then((r) => r.json())
      .then((d: Resume) => setResume(d))
      .catch(() => setResume({ ok: false }));
  useEffect(() => {
    void charger();
  }, []);
  if (resume === null) return <p className="p2-decode centre">…</p>;
  if (resume.ok)
    return (
      <TableauEdition
        resume={resume}
        ouvrirEtoiles={onOk}
        fermer={() => setResume({ ok: false })}
        // le jeton change à chaque écriture (page Bans) : le tableau garde le dernier, pour fermer la session
        majJeton={(jeton) => setResume((r) => (r ? { ...r, jeton } : r))}
        relire={() => void charger()}
      />
    );
  return <PaveEdition onOk={() => void charger()} />;
}

/** Vers un panneau de la boutique : depuis une autre page on y va ; déjà sur /pulpys, la fenêtre se ferme et le panneau s'ouvre. */
function allerPulpys(panneau: "suivi" | "avis") {
  clic();
  if (window.location.pathname !== "/pulpys") return window.location.assign(`/pulpys#${panneau}`);
  annonceSeul("edition");
  window.setTimeout(() => {
    window.history.replaceState(null, "", "/pulpys");
    window.location.hash = panneau;
  }, 320);
}

function TableauEdition({
  resume,
  ouvrirEtoiles,
  fermer,
  majJeton,
  relire,
}: {
  resume: Resume;
  ouvrirEtoiles: () => void;
  fermer: () => void;
  majJeton: (jeton: string) => void;
  relire: () => void;
}) {
  const t = useTraduire();
  const [bans, setBans] = useState(false);
  const [secours, setSecours] = useState(false);
  const [maintenant, setMaintenant] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setMaintenant(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  const reste = Math.max(0, (resume.expire ?? 0) - maintenant);
  const minutes = Math.ceil(reste / 60_000);
  const duree = minutes >= 60 ? `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")}` : `${minutes} min`;
  const c = resume.commandes ?? { attente: 0, actives: 0, total: 0 };
  const a = resume.avis ?? { attente: 0, publies: 0 };
  const e = resume.etoiles ?? { citations: 0, projets: 0 };
  const b = resume.bans ?? { actifs: 0, leves: 0 };
  const s = resume.secours ?? { actifs: 0, total: 0 };
  const lignes: { n: string; titre: string; detail: string; alerte: boolean; aller: () => void }[] = [
    { n: "01", titre: t("Commandes"), detail: `${c.attente} ${t("en attente")} · ${c.actives} ${t("en cours")}`, alerte: c.attente > 0, aller: () => allerPulpys("suivi") },
    { n: "02", titre: t("Avis"), detail: `${a.attente} ${t("à valider")} · ${a.publies} ${t("publiés")}`, alerte: a.attente > 0, aller: () => allerPulpys("avis") },
    { n: "03", titre: t("Citations et pensées"), detail: `${e.citations} · ${t("tirer l’accueil les fait apparaître")}`, alerte: false, aller: ouvrirEtoiles },
    { n: "04", titre: t("Projets"), detail: `${e.projets} ${t("projets")}`, alerte: false, aller: ouvrirEtoiles },
    { n: "05", titre: t("Bans"), detail: `${b.actifs} ${t("actifs")} · ${b.leves} ${t("levés")}`, alerte: false, aller: () => setBans(true) },
    { n: "06", titre: t("Codes de secours"), detail: `${s.actifs} ${t("actifs")} · ${s.total} ${t("au total")}`, alerte: false, aller: () => setSecours(true) },
  ];
  const sortir = async () => {
    clic();
    await fetch("/api/edition/sortie", { method: "POST", credentials: "same-origin", headers: { "x-edition-jeton": resume.jeton ?? "" } }).catch(() => undefined);
    fermer();
  };
  return (
    <>
      <h3>
        <Decode texte={t("Mode édition · ouvert")} duree={500} />
      </h3>
      <div className="p2-ed-session">
        <span>
          <i />
          {t("Session")} · {duree}
        </span>
        <b style={{ "--reste": Math.min(1, reste / (12 * 60 * 60_000)) } as CSSProperties} />
      </div>
      <ul className="p2-ed-liste">
        {lignes.map((l, k) => (
          <li key={l.n} style={{ "--k": k } as CSSProperties}>
            <button type="button" className={l.alerte ? "alerte" : ""} onClick={() => (clic(), l.aller())}>
              <b>{l.n}</b>
              <span>
                <strong>{l.titre}</strong>
                <small>{l.detail}</small>
              </span>
              <Icone nom="chevron_right" />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" className="p2-ed-sortir" onClick={() => void sortir()}>
        {t("Fermer la session")}
      </button>
      {bans ? (
        <PageBans
          jeton={resume.jeton ?? ""}
          majJeton={majJeton}
          fermer={() => {
            setBans(false);
            relire();
          }}
        />
      ) : null}
      {secours ? (
        <PageSecours
          jeton={resume.jeton ?? ""}
          majJeton={majJeton}
          fermer={() => {
            setSecours(false);
            relire();
          }}
        />
      ) : null}
    </>
  );
}

function PaveEdition({ onOk }: { onOk: () => void }) {
  const t = useTraduire();
  const [code, setCode] = useState("");
  const [etat, setEtat] = useState<"" | "verif" | "erreur" | "ok">("");
  const [msg, setMsg] = useState("AUTHENTIFICATION REQUISE");
  const verifier = async (c: string) => {
    setEtat("verif");
    setMsg("VÉRIFICATION…");
    try {
      const r = await fetch("/api/edition/session", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ code: c }),
      });
      const d = (await r.json().catch(() => ({}))) as { ok?: boolean; jeton?: string; erreur?: string; reste?: number; condamne?: boolean };
      if (d.condamne) {
        // trop de codes faux : la tentative est condamnée (ban « piratage », posé par le serveur) ; la page de ban
        // s'ouvre après le message
        setEtat("erreur");
        setMsg(t("Trop de tentatives. Accès condamné.").toUpperCase());
        window.setTimeout(() => location.replace("/"), 1600);
        return;
      }
      if (!r.ok || !d.ok || !d.jeton) {
        const reste = d.reste && d.reste < 5 ? ` ${t(`Encore ${d.reste} essais.`)}` : "";
        throw new Error(`${t(d.erreur || "Ce code n’est pas accepté.")}${reste}`);
      }
      setEtat("ok");
      setMsg("ACCÈS AUTORISÉ");
      clic();
      window.setTimeout(() => {
        onOk();
        window.dispatchEvent(new CustomEvent("fjch-edition-ok", { detail: d.jeton }));
      }, 600);
    } catch (e) {
      setEtat("erreur");
      setMsg(((e as Error).message || "Ce code n’est pas accepté.").toUpperCase());
      window.setTimeout(() => {
        setCode("");
        setEtat("");
      }, 700);
    }
  };
  const appui = (k: string) => {
    if (etat === "verif" || etat === "ok") return;
    if (k === "⌫") return setCode((c) => c.slice(0, -1));
    if (code.length >= 6) return;
    const c = code + k;
    setCode(c);
    if (c.length === 6) void verifier(c);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) appui(e.key);
      else if (e.key === "Backspace") {
        e.preventDefault();
        appui("⌫");
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });
  return (
    <>
      {/* le code change toutes les 30 s : le chrono dit combien de temps il vaut encore */}
      <div className="p2-ed-chrono">
        <ChronoCode />
      </div>
      <p className="p2-ed-avert">
        <Icone nom="lock" />
        <Decode texte="Seuls le créateur et les administrateurs ont accès à cette partie du site." duree={600} />
      </p>
      <div className={`p2-code ${etat}`} aria-label={`${code.length} chiffres sur 6`}>
        {Array.from({ length: 6 }, (_, k) => (
          <i key={k} className={k < code.length ? "plein" : ""}>
            {k < code.length ? "•" : ""}
          </i>
        ))}
      </div>
      <div className="p2-pave">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((k, i) =>
          k ? (
            <button type="button" key={i} onClick={() => appui(k)} aria-label={k === "⌫" ? t("Effacer") : k}>
              {k === "⌫" ? <Icone nom="backspace" /> : k}
            </button>
          ) : (
            <span key={i} />
          ),
        )}
      </div>
      <p className={`p2-decode centre ${etat}`} key={msg}>
        <Decode texte={msg} duree={400} />
        <b>▌</b>
      </p>
    </>
  );
}

function PanneauAaka() {
  const [texte, setTexte] = useState("franck j.h christen h.m.b.k");
  return (
    <>
      <h3>
        <Decode texte="Écris en Tavissiv, lis en Aaka" duree={600} />
      </h3>
      <p className="p2-texte petit">
        <T>Écris en Tavissiv avec les lettres latines : il s&apos;affiche aussitôt dans l&apos;écriture Aaka.</T>
      </p>
      <Tq i={1}>
        <textarea className="p2-saisie" value={texte} onChange={(e) => setTexte(e.target.value)} rows={2} spellCheck={false} aria-label="Texte à transcrire" />
      </Tq>
      <Tq i={2} className="p2-aaka">
        <small>{"// AAKA"}</small>
        <p className="tavissiv" lang="x-tavissiv" aria-live="polite">
          {texte || " "}
        </p>
      </Tq>
      <FinTeodor />
    </>
  );
}

/**
 * Le contenu d'une rubrique tient toujours dans l'écran, sans défilement vertical :
 * trop long, il se range en pages côte à côte (on glisse, ou on touche les carrés) ;
 * ou bien (ajuste) il se réduit juste ce qu'il faut pour tenir.
 */
const ECART_PAGES = 48;
function Pages({ children, ajuste }: { children: ReactNode; ajuste?: boolean }) {
  const t = useTraduire();
  const boite = useRef<HTMLDivElement>(null);
  const dedans = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(1);
  const [p, setP] = useState(0);
  const [k, setK] = useState(1);
  const glisse = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = boite.current;
    const ct = dedans.current;
    if (!el || !ct) return;
    const mesure = () => {
      if (ajuste) setK(Math.min(1, el.clientHeight / Math.max(1, ct.scrollHeight)));
      else setN(Math.max(1, Math.round((el.scrollWidth + ECART_PAGES) / (el.clientWidth + ECART_PAGES))));
    };
    mesure();
    const ro = new ResizeObserver(mesure);
    ro.observe(el);
    ro.observe(ct);
    // les textes qui se décodent changent un peu de taille : on remesure après eux
    const t = [300, 900, 1600].map((d) => window.setTimeout(mesure, d));
    return () => {
      ro.disconnect();
      t.forEach(clearTimeout);
    };
  }, [ajuste]);
  const aller = (q: number) => {
    const el = boite.current;
    if (!el) return;
    const v = Math.max(0, Math.min(n - 1, q));
    setP(v);
    el.scrollTo({ left: v * (el.clientWidth + ECART_PAGES), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <>
      <div
        ref={boite}
        className={`pd-pages${ajuste ? " ajuste" : ""}`}
        style={{ "--ecart": `${ECART_PAGES}px` } as CSSProperties}
        onPointerDown={(e) => {
          glisse.current = e.clientX;
        }}
        onPointerUp={(e) => {
          const x = glisse.current;
          glisse.current = null;
          if (x === null || ajuste || n < 2) return;
          const dx = e.clientX - x;
          if (Math.abs(dx) > 36) aller(p + (dx < 0 ? 1 : -1));
        }}
      >
        <div ref={dedans} className="pd-pages-in" style={ajuste && k < 1 ? { transform: `scale(${k.toFixed(3)})` } : undefined}>
          {children}
        </div>
      </div>
      {n > 1 ? (
        <div className="pd-points" role="tablist" aria-label="Pages">
          {Array.from({ length: n }, (_, i) => (
            <button key={i} type="button" role="tab" aria-selected={i === p} aria-label={t(`Page ${i + 1} sur ${n}`)} className={i === p ? "on" : ""} onClick={() => (clic(), aller(i))} />
          ))}
        </div>
      ) : null}
    </>
  );
}

/* ---------------- la fenêtre ---------------- */

export function Parametres() {
  const [ouvertFenetre, setOuvertFenetre] = useState(false);
  const [choix, setChoix] = useState<Choix | null>(null);
  const [partant, setPartant] = useState<Choix | null>(null);
  // l'icône de la rubrique touchée s'envole de sa ligne jusqu'en haut au milieu (seulement dans l'interface c34)
  const depart = useRef<DOMRect | null>(null);
  const vedette = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = vedette.current;
    const r = depart.current;
    depart.current = null;
    if (!choix || !el || !r || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const f = el.getBoundingClientRect();
    if (!f.width) return;
    const dx = r.left + r.width / 2 - (f.left + f.width / 2);
    const dy = r.top + r.height / 2 - (f.top + f.height / 2);
    el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${r.width / f.width})` }, { transform: "none" }], { duration: 560, easing: "cubic-bezier(.2, .8, .2, 1)" });
  }, [choix]);
  // demi-tour : l'icône redescend du haut jusqu'à sa ligne, le contenu s'efface d'abord
  const retourDe = useRef<{ id: Choix; r: DOMRect } | null>(null);
  const [revient, setRevient] = useState(false);
  useLayoutEffect(() => {
    const d = retourDe.current;
    retourDe.current = null;
    if (choix || !d) return;
    const tuile = document.querySelector<HTMLElement>(`.ptac .p2-ligne[data-id="${d.id}"] .p2-tuile`);
    if (!tuile) return;
    const f = tuile.getBoundingClientRect();
    if (!f.width) return;
    const dx = d.r.left + d.r.width / 2 - (f.left + f.width / 2);
    const dy = d.r.top + d.r.height / 2 - (f.top + f.height / 2);
    tuile.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${d.r.width / f.width})`, zIndex: 5 }, { transform: "none", zIndex: 5 }], { duration: 540, easing: "cubic-bezier(.2, .8, .2, 1)" });
  }, [choix]);
  const [survol, setSurvol] = useState(0);
  const [fermant, setFermant] = useState(false);
  // la fermeture se lit sur <html> par une classe (un :has() sur <html> recalculerait toute la page à chaque animation)
  useEffect(() => {
    document.documentElement.classList.toggle("param-ferme", fermant);
  }, [fermant]);
  // dans la nouvelle interface, les rubriques sont posées sur un disque
  const [disque, setDisque] = useState(false);
  const { locale, setLocale } = useLocale();
  const traduire = useTraduire();
  const [heure, setHeure] = useState("");
  const pathname = usePathname();
  const router = useRouter();
  const params = useSearchParams();
  const demande = params.get("parametres");

  const ouvrirSur = (id: Choix | null) => {
    setDisque(document.documentElement.classList.contains("c34-actif"));
    setOuvertFenetre(true);
    setChoix(id);
    if (id) setSurvol(CHOIX.indexOf(id));
  };

  /** Fermeture : le rideau remonte, puis la fenêtre disparaît. */
  const fermer = () => {
    clic();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setOuvertFenetre(false);
      return;
    }
    setFermant(true);
    // avec le disque, on attend qu'il se soit « ravalé » (son ouverture à l'envers), puis la fenêtre s'efface
    window.setTimeout(() => {
      setFermant(false);
      setOuvertFenetre(false);
      setChoix(null);
    }, disque ? 760 : 280);
  };
  // une seule chose ouverte à la fois : si un menu, un audio ou une vidéo s'ouvre, la fenêtre se ferme
  useSeul("parametres", ouvertFenetre && !fermant, fermer);

  // Un lien « /?parametres=contact » (ou les anciennes pages) ouvre directement la bonne rubrique.
  useEffect(() => {
    if (!demande) return;
    const id = CHOIX.includes(demande as Choix) ? (demande as Choix) : null;
    const t = window.setTimeout(() => {
      ouvrirSur(id);
      router.replace(pathname, { scroll: false });
    }, 0);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demande]);

  // Pendant l'ouverture : le défilement de la page est bloqué, Échap revient en arrière, l'heure tourne.
  useEffect(() => {
    if (!ouvertFenetre) return;
    const lenis = (window as Window & { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    const avant = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.documentElement.classList.add("param-ouvert");
    const maj = () => {
      const d = new Date();
      setHeure(`${deux(d.getHours())}:${deux(d.getMinutes())}:${deux(d.getSeconds())}`);
    };
    maj();
    const horloge = window.setInterval(maj, 1000);
    return () => {
      window.clearInterval(horloge);
      document.documentElement.classList.remove("param-ouvert", "param-ferme");
      document.documentElement.style.overflow = avant;
      lenis?.start();
    };
  }, [ouvertFenetre]);

  const choisir = (id: Choix, ligne?: HTMLElement) => {
    clic();
    depart.current = ligne?.querySelector(".p2-tuile")?.getBoundingClientRect() ?? null;
    setPartant(id);
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(
      () => {
        setPartant(null);
        setChoix(id);
      },
      calme ? 0 : 300,
    );
  };
  const retour = () => {
    if (revient) return;
    if (choix && disque) {
      clic();
      setRevient(true);
      window.setTimeout(() => {
        setRevient(false);
        setChoix(null);
      }, 320);
      return;
    }
    if (choix) {
      clic();
      const r = vedette.current?.getBoundingClientRect();
      if (!r?.width || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setChoix(null);
        return;
      }
      retourDe.current = null;
      setRevient(true);
      window.setTimeout(() => {
        retourDe.current = { id: choix, r: vedette.current?.getBoundingClientRect() ?? r };
        setRevient(false);
        setChoix(null);
      }, 240);
    } else fermer();
  };

  useEffect(() => {
    if (!ouvertFenetre) return;
    const k = (e: KeyboardEvent) => {
      const cible = e.target as HTMLElement;
      if (e.key === "Escape") return retour();
      if (choix || ["INPUT", "TEXTAREA"].includes(cible.tagName)) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSurvol((s) => (s + 1) % RUBRIQUES.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSurvol((s) => (s - 1 + RUBRIQUES.length) % RUBRIQUES.length);
      } else if (e.key === "Enter" && cible.tagName !== "BUTTON") choisir(RUBRIQUES[survol]!.id);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const editionOk = () => {
    setOuvertFenetre(false);
    setChoix(null);
    // L'outil d'édition (citations, projets) est sur sa propre page.
    if (pathname !== "/edition") {
      try {
        sessionStorage.setItem("fjch-edition-ouvrir", "1");
      } catch {
        /* navigation privée */
      }
      window.location.assign("/edition");
    }
  };

  const lignes = choix ? RUBRIQUES.filter((r) => r.id === choix) : RUBRIQUES;
  const rang = (id: Choix) => CHOIX.indexOf(id);

  return (
    <>
      <button
        type="button"
        className="param-ouvrir"
        aria-label="Paramètres"
        aria-expanded={ouvertFenetre}
        onClick={() => {
          clic();
          ouvrirSur(null);
        }}
      >
        <Icone nom="settings" ph="brain" />
      </button>
      {ouvertFenetre
        ? createPortal(
            <div className={`ptac${fermant ? " ferme" : ""}${choix ? " ouvert" : ""}${revient ? " revient" : ""}${disque ? " disque" : ""}`} role="dialog" aria-modal="true" aria-label="Paramètres">
              {disque ? (
                <ParametresDisque
                  rubriques={RUBRIQUES.map((r) => ({ id: r.id, nom: traduire(r.nom), aide: traduire(phrase(r.aide)), px: cheminsPixel(r.icone, r.ph) }))}
                  survol={survol}
                  setSurvol={(k) => {
                    // une autre rubrique : celle qui est ouverte se replie d'abord
                    if (choix) retour();
                    setSurvol(k);
                  }}
                  ouvrir={(id) => (clic(), setChoix(id as Choix))}
                  choix={{ langue: LANGUES_DISQUE }}
                  choixActif={{ langue: locale }}
                  choisirOption={(_, o) => (clic(), setLocale(o as LocaleName))}
                  libelleOuvrir={traduire("ouvrir")}
                  libelleTourner={traduire("glisse pour tourner")}
                  ouvert={!!choix}
                  ferme={fermant}
                />
              ) : null}
              {disque && choix ? (
                <div className={`pd-panneau pd-${choix}`} key={choix}>
                  <small className="pd-rubrique">
                    <b>{deux(rang(choix) + 1)}</b>
                    <T>{RUBRIQUES[rang(choix)]!.nom}</T>
                  </small>
                  <Pages ajuste={choix === "edition" || choix === "oeuf"}>
                    {choix === "langue" ? <PanneauLangue /> : null}
                    {choix === "contact" ? <PanneauContact /> : null}
                    {choix === "apropos" ? <PanneauAPropos /> : null}
                    {choix === "systeme" ? <PanneauSysteme /> : null}
                    {choix === "edition" ? <PanneauEdition onOk={editionOk} /> : null}
                    {choix === "oeuf" ? <PanneauAaka /> : null}
                    {choix === "mentions" ? <PanneauMentions /> : null}
                    {choix === "lois" ? <PanneauLois /> : null}
                  </Pages>
                </div>
              ) : null}
              <header className="ptac-haut">
                <span className="ptac-logo">
                  <LogoOdyssee /> GOULOÙ-DEIZ
                </span>
                <span className="cache-mobile">{SYSTEME.nom.toUpperCase()} {SYSTEME.versions[0]!.numero}</span>
                <span className="cache-mobile">CONNEXION ÉTABLIE</span>
                <span className="ambre">{heure}</span>
                <span className="droite cache-mobile">FJHC // H.M.B.K.</span>
              </header>

              <div className="ptac-defile" data-lenis-prevent="">
                <div className="ptac-contenu">
                  <div className="ptac-titre">
                    <small>{"// OPTIONS"}</small>
                    <h2>
                      <T>paramètres</T>
                    </h2>
                  </div>

                  {choix && !disque ? (
                    <div className="p2-vedette" aria-hidden="true">
                      <span ref={vedette}>
                        <Icone nom={RUBRIQUES[rang(choix)]!.icone} ph={RUBRIQUES[rang(choix)]!.ph} />
                      </span>
                      <b>
                        <T>{RUBRIQUES[rang(choix)]!.nom}</T>
                      </b>
                    </div>
                  ) : null}

                  {disque ? null : (
                  <div className="ptac-gauche">
                    <div className="p2-liste" key={choix ?? "liste"}>
                      {lignes.map((r) => {
                        const k = rang(r.id);
                        const sel = choix ? true : survol === k;
                        return (
                          <Tq key={r.id} i={choix ? 0 : k}>
                            <button
                              type="button"
                              data-id={r.id}
                              className={`p2-ligne${sel ? " sel" : ""}${partant && partant !== r.id ? " part" : ""}${partant === r.id ? " choisie" : ""}`}
                              onMouseEnter={() => {
                                if (!choix) setSurvol(k);
                              }}
                              onFocus={() => {
                                if (!choix) setSurvol(k);
                              }}
                              onClick={(e) => (choix ? retour() : choisir(r.id, e.currentTarget))}
                            >
                              <b className="p2-num">{deux(k + 1)}</b>
                              <span className="p2-tuile">
                                <Icone nom={r.icone} ph={r.ph} />
                              </span>
                              <span className="p2-nom">
                                <T>{r.nom}</T>
                              </span>
                              <span className="p2-chev">
                                <Icone nom={choix ? "close" : "chevron_right"} />
                              </span>
                              <Coins />
                            </button>
                          </Tq>
                        );
                      })}
                    </div>
                    {!choix ? <Matrice /> : null}
                  </div>

                  )}
                  {disque ? null : (
                  <div className="ptac-droite">
                    {choix ? (
                      <div className="p2-panneau" key={choix}>
                        <Coins />
                        <small>
                          {`// ${deux(rang(choix) + 1)} · `}
                          <T>{RUBRIQUES[rang(choix)]!.nom}</T>
                        </small>
                        {choix === "langue" ? <PanneauLangue /> : null}
                        {choix === "contact" ? <PanneauContact /> : null}
                        {choix === "apropos" ? <PanneauAPropos /> : null}
                        {choix === "systeme" ? <PanneauSysteme /> : null}
                        {choix === "edition" ? <PanneauEdition onOk={editionOk} /> : null}
                        {choix === "oeuf" ? <PanneauAaka /> : null}
                        {choix === "mentions" ? <PanneauMentions /> : null}
                        {choix === "lois" ? <PanneauLois /> : null}
                        <button type="button" className="p2-fermer" onClick={retour}>
                          <Icone nom="arrow_back" /> <T>retour</T>
                        </button>
                      </div>
                    ) : (
                      <div className="p2-panneau p2-apercu cache-mobile" key={survol}>
                        <Coins />
                        <small>
                          {`// ${deux(survol + 1)} · `}
                          <T>{RUBRIQUES[survol]!.nom}</T>
                        </small>
                        <p className="p2-decode">
                          <Decode texte={RUBRIQUES[survol]!.aide} duree={450} />
                          <b>▌</b>
                        </p>
                        <span className="p2-touche">[ENTRÉE] OU TOUCHER POUR OUVRIR</span>
                      </div>
                    )}
                  </div>
                  )}
                </div>
              </div>

              <footer className="ptac-bas">
                <span className="cache-mobile">[↑ ↓] CHOISIR</span>
                <span className="cache-mobile">[ENTRÉE] OUVRIR</span>
                <span className="cache-mobile">[ÉCHAP] {choix ? "RETOUR" : "FERMER"}</span>
                <button type="button" className="droite ptac-quitter" onClick={retour}>
                  <Icone nom={choix ? "arrow_back" : "close"} /> {choix ? <T>retour</T> : "fermer"}
                </button>
              </footer>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
