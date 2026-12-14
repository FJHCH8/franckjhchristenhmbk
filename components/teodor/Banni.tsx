"use client";

/**
 * La page des visiteurs bannis : téléphones Android, adresses IP bannies, comportement suspect, trop de
 * double-clics (voir lib/bannis.ts). La fiche dit la cause, la durée et le recours de chacun.
 *  1. Teodor, rouge, joue son ouverture (le logo qui se forme) au milieu de l'écran ;
 *  2. il s'efface en fondu, et réapparaît en fondu dans la marge du bas ;
 *  3. alors seulement, le colis en 8 bits se démonte tout seul, au milieu de l'écran… et un doigt d'honneur en sort ;
 *  4. le doigt monte à sa place, en haut, pour laisser la place au verdict ;
 *  5. le verdict arrive en fiche : n° de dossier (écrit en Tavissiv), cause, durée (définitive, ou la fin fixée par
 *     Franck), date, tentatives, et le message de Franck s'il en a écrit un (mode édition, page « Bans ») ;
 *  6. le blason des Christen s'allume en dernier, en bas.
 * Pas de bouton retour : il n'y a nulle part où aller… sauf la pharmacie (Pharmakeía), en bas à droite : avec le code de
 * Google Authenticator, Franck lève le ban (/api/bannis/lever, lib/levee.ts).
 */
import { PiedLogo } from "@/components/LogoFjhc";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { LocaleProvider, useLocale, useTraduire } from "@/components/Locale";
import { Colis } from "@/components/Colis";
import { Chiffre } from "@/components/Chiffres";
import { oublierBan } from "@/components/Bannissement";
import { Teodor } from "./Teodor";
import "./teodor.css";
import "@/components/introuvable/introuvable.css";

const ROUGE = [235, 52, 64];

/** Si l'ouverture de Teodor ne prévient pas (ms). */
const SECOURS = 5000;
/** Teodor s'efface au milieu en FONDU ms, puis réapparaît en bas en FONDU ms ; le colis arrive ensuite. */
const FONDU = 520;
const DESCENTE = FONDU + 900;
/** Le doigt monte à sa place une fois levé, compté depuis l'arrivée du colis (ms) ; puis le verdict, puis le blason. */
const TEXTE = 3200;
const MONTEE = 820;
const BLASON = 2100;

const FORMAT = /^FJ-([A-HJ-NP-Z]{4})-([1-9][0-9]{0,2})$/;

const cookie = (nom: string) => document.cookie.split("; ").find((x) => x.startsWith(`${nom}=`))?.slice(nom.length + 1) ?? "";

type Cause = "android" | "ip" | "suspect" | "clics" | "regles" | "copie" | "capture" | "avis" | "espion";
const CAUSES: Cause[] = ["android", "ip", "suspect", "clics", "regles", "copie", "capture", "avis", "espion"];

/** La cause du ban (posée par proxy.ts ou /api/bannis/signaler) et, pour un ban à durée, sa fin. */
function lireCause(): { cause: Cause; fin: number } {
  const [c, f] = decodeURIComponent(cookie("fjhc-ban-cause")).split(".");
  return { cause: CAUSES.includes(c as Cause) ? (c as Cause) : "android", fin: Number(f) || 0 };
}

/** Le numéro de dossier posé par le site (cookie), gardé aussi dans le stockage du navigateur avec sa cause. */
function lireNumero() {
  const c = cookie("fjhc-ban");
  if (!FORMAT.test(c)) return "";
  const { cause, fin } = lireCause();
  try {
    localStorage.setItem("fjhc-ban", JSON.stringify({ n: c, c: cause, f: fin }));
  } catch {}
  return c;
}

/** Le numéro écrit en Tavissiv : les lettres dans l'écriture Tavissiv, le nombre avec les chiffres de Franck. */
function NumeroTavissiv({ numero }: { numero: string }): ReactNode {
  const m = FORMAT.exec(numero);
  if (!m) return "—";
  return (
    <span className="ban-num" aria-label={numero}>
      <span className="ban-tav" aria-hidden="true">fj</span>
      <i aria-hidden="true" />
      <span className="ban-tav" aria-hidden="true">{m[1]!.toLowerCase()}</span>
      <i aria-hidden="true" />
      <Chiffre n={Number(m[2])} className="ban-chif" />
    </span>
  );
}

/** La croix de pharmacie en 8 bits : le néon (o) clignote dans son tube (#), comme une vraie enseigne. */
const CROIX = Array.from({ length: 12 }, (_, y) =>
  Array.from({ length: 12 }, (_, x) => {
    const bras = (x >= 4 && x <= 7) || (y >= 4 && y <= 7);
    if (!bras) return ".";
    const neon = ((x === 5 || x === 6) && y >= 1 && y <= 10) || ((y === 5 || y === 6) && x >= 1 && x <= 10);
    return neon ? "o" : "#";
  }).join(""),
);

/** Chaque pixel connaît sa ligne (--y) : la croix se construit ligne par ligne, de haut en bas. */
function Croix({ className }: { className?: string }) {
  const cases = (c: string) =>
    CROIX.flatMap((ligne, y) =>
      [...ligne].map((v, x) => (v === c ? <rect key={`${x}.${y}`} x={x} y={y} width={1.02} height={1.02} style={{ "--y": y } as CSSProperties} /> : null)),
    );
  return (
    <svg className={`ban-croix${className ? ` ${className}` : ""}`} viewBox="0 0 12 12" shapeRendering="crispEdges" aria-hidden="true">
      <g className="ban-croix-tube">{cases("#")}</g>
      <g className="ban-croix-neon">{cases("o")}</g>
    </svg>
  );
}

/** Un texte tapé caractère par caractère : chaque lettre arrive en bloc plein, puis devient la lettre. */
function Tape({ texte, debut = 0, pas = 0.032 }: { texte: string; debut?: number; pas?: number }) {
  return (
    <span className="ban-tape" aria-label={texte}>
      {[...texte].map((c, i) => (
        <span key={i} aria-hidden="true" style={{ "--t": `${(debut + i * pas).toFixed(3)}s` } as CSSProperties}>
          {c}
        </span>
      ))}
    </span>
  );
}

/** La touche « effacer », en pixels : une flèche vers la gauche. */
function FlecheEfface() {
  return (
    <svg className="ban-ph-efface" viewBox="0 0 9 7" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M2 3h7v1H2zM3 2h1v3H3zM1 3h1v1H1zM3 1h1v1H3zM3 5h1v1H3zM2 2h1v1H2zM2 4h1v1H2z" fill="currentColor" />
    </svg>
  );
}

type Etat = "ferme" | "ouvert" | "verif" | "erreur" | "gueri" | "sortie";
const CHIFFRES = 6;
/** Le temps que les lignes s'effacent, l'une après l'autre, quand on ferme (ms). */
const SORTIE = 640;

/** Google Authenticator change de code toutes les 30 s, calées sur l'horloge (comme lib/edit/securite.ts). */
const PERIODE = 30;
const resteCode = () => PERIODE - (Math.floor(Date.now() / 1000) % PERIODE);

/** Le chrono du code : 30 cases qui s'éteignent une par seconde, de droite à gauche, jusqu'au prochain code ;
 *  les 5 dernières secondes passent au rouge (le code va changer), puis les cases se rallument d'un trait. */
function Chrono() {
  const t = useTraduire();
  const [reste, setReste] = useState(resteCode);
  useEffect(() => {
    const id = window.setInterval(() => setReste(resteCode()), 200);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className={`ban-chrono${reste <= 5 ? " bientot" : ""}`} role="timer" aria-label={`${t("Nouveau code dans")} ${reste} s`}>
      <span className="ban-chrono-barre" aria-hidden="true">
        {Array.from({ length: PERIODE }, (_, i) => (
          <i key={i} className={i < reste ? "on" : undefined} style={{ "--i": i } as CSSProperties} />
        ))}
      </span>
      <b aria-hidden="true">
        {String(reste).padStart(2, "0")}
        <small>s</small>
      </b>
    </span>
  );
}

/** La pharmacie (Pharmakeía) : le code de Google Authenticator lève le ban. */
function Pharmacie({ visible }: { visible: boolean }) {
  const t = useTraduire();
  const [etat, setEtat] = useState<Etat>("ferme");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const ouvert = etat !== "ferme";
  const fermer = useCallback(() => {
    setEtat((e) => (e === "verif" || e === "gueri" || e === "ferme" ? e : "sortie"));
  }, []);
  useEffect(() => {
    if (etat !== "sortie") return;
    const id = window.setTimeout(() => {
      setEtat("ferme");
      setCode("");
      setMessage("");
    }, SORTIE);
    return () => window.clearTimeout(id);
  }, [etat]);
  useEffect(() => {
    if (!ouvert) return;
    const touche = (e: KeyboardEvent) => {
      if (e.key === "Escape") return fermer();
      // le clavier de l'ordinateur marche aussi (chiffres, effacer, coller)
      if (/^[0-9]$/.test(e.key)) appui.current(e.key);
      else if (e.key === "Backspace") {
        e.preventDefault();
        appui.current("⌫");
      }
    };
    const colle = (e: ClipboardEvent) => {
      const v = e.clipboardData?.getData("text").replace(/\D/g, "") ?? "";
      if (v) appui.current(v);
    };
    window.addEventListener("keydown", touche);
    window.addEventListener("paste", colle);
    return () => {
      window.removeEventListener("keydown", touche);
      window.removeEventListener("paste", colle);
    };
  }, [ouvert, fermer]);
  const envoyer = (valeur: string) => {
    setEtat("verif");
    setMessage("");
    const depart = Date.now();
    fetch("/api/bannis/lever", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ code: valeur }) })
      .then(async (r) => ({ ok: r.ok, d: (await r.json().catch(() => ({}))) as { erreur?: string } }))
      .catch(() => ({ ok: false, d: { erreur: "Pas de réseau." } }))
      .then(({ ok, d }) => {
        // la vérification se voit au moins un instant (le balayage des cases)
        window.setTimeout(() => {
          if (ok) {
            setEtat("gueri");
            // le ban part aussi du navigateur (localStorage, IndexedDB, fautes) : sinon sa copie le remettrait.
            // Tout s'efface en fondu au noir, puis le site reprend son cours (son ouverture repart du noir).
            const parti = oublierBan();
            window.setTimeout(() => void parti.finally(() => location.replace("/")), 3000);
            return;
          }
          setEtat("erreur");
          setMessage(t(d.erreur ?? "Ce code n’est pas accepté."));
          window.setTimeout(() => {
            setCode("");
            setEtat((e) => (e === "erreur" ? "ouvert" : e));
          }, 720);
        }, Math.max(0, 900 - (Date.now() - depart)));
      });
  };
  /** Une touche du clavier du site (ou de l'ordinateur) : un chiffre, plusieurs (collés), ou effacer. */
  const taper = (k: string) => {
    if (etat !== "ouvert" && etat !== "erreur") return;
    const base = etat === "erreur" ? "" : code;
    const chiffres = (k === "⌫" ? base.slice(0, -1) : base + k.replace(/\D/g, "")).slice(0, CHIFFRES);
    setCode(chiffres);
    if (etat === "erreur") setEtat("ouvert");
    if (chiffres.length === CHIFFRES) envoyer(chiffres);
  };
  const appui = useRef(taper);
  appui.current = taper;
  const [presse, setPresse] = useState("");
  const ligne = (l: number) => ({ "--l": l }) as CSSProperties;
  const msg = etat === "verif" ? t("Vérification…") : message;
  return (
    <>
      <button
        type="button"
        className={`ban-pharma${visible ? " vu" : ""}${ouvert ? " actif" : ""}`}
        aria-label="Pharmakeía"
        aria-haspopup="dialog"
        tabIndex={visible ? 0 : -1}
        onClick={() => setEtat("ouvert")}
      >
        <Croix />
      </button>
      {ouvert ? (
        <div className={`ban-ph ban-ph-${etat}`} role="dialog" aria-modal="true" aria-label="Pharmakeía" onPointerDown={(e) => e.target === e.currentTarget && fermer()}>
          <div className="ban-ph-boite">
            <button type="button" className="ban-ph-x ban-ph-l" style={ligne(0)} aria-label={t("Fermer")} onClick={fermer}>
              <span aria-hidden="true">×</span>
            </button>
            <div className="ban-ph-l" style={ligne(0)}>
              <Croix className="ban-ph-croix" />
            </div>
            <h2 className="ban-ph-l" style={ligne(1)} translate="no">
              <Tape texte="Pharmakeía" debut={0.86} pas={0.05} />
            </h2>
            {/* sous le nom : le temps qu'il reste au code de Google Authenticator ; le ban levé, le mot de la fin */}
            <p className="ban-ph-sous ban-ph-l" style={ligne(2)}>
              {etat === "gueri" ? <Tape texte={t("Ban levé. Bon retour.")} pas={0.022} /> : <Chrono />}
            </p>
            <div className="ban-ph-cases ban-ph-l" style={ligne(3)} aria-label={`${code.length} / ${CHIFFRES}`}>
              {Array.from({ length: CHIFFRES }, (_, i) => (
                <span
                  key={i}
                  className={`ban-ph-case${code[i] ? " plein" : ""}${i === code.length && (etat === "ouvert" || etat === "erreur") ? " ici" : ""}`}
                  style={{ "--i": i } as CSSProperties}
                  aria-hidden="true"
                >
                  {code[i] ? <b key={code[i] + i}>{code[i]}</b> : null}
                </span>
              ))}
            </div>
            {/* le clavier du site : pas besoin du clavier du téléphone */}
            <div className="ban-ph-pave ban-ph-l" style={ligne(4)}>
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((k, i) =>
                k ? (
                  <button
                    type="button"
                    key={k}
                    className={presse === k ? "presse" : undefined}
                    style={{ "--i": i } as CSSProperties}
                    aria-label={k === "⌫" ? t("Effacer") : k}
                    disabled={etat === "verif" || etat === "gueri" || etat === "sortie"}
                    onPointerDown={() => setPresse(k)}
                    onPointerUp={() => setPresse("")}
                    onPointerLeave={() => setPresse("")}
                    onClick={() => taper(k)}
                  >
                    {k === "⌫" ? <FlecheEfface /> : k}
                  </button>
                ) : (
                  <span key={i} aria-hidden="true" />
                ),
              )}
            </div>
            <p className="ban-ph-msg ban-ph-l" style={ligne(5)} role="status" aria-live="polite">
              {msg ? <Tape key={msg} texte={msg} pas={0.02} /> : null}
            </p>
          </div>
        </div>
      ) : null}
    </>
  );
}

type Dossier = { numero: string; premier?: number; tentatives?: number; deguise?: boolean; motif?: string; fin?: number; message?: string };

function Contenu() {
  const t = useTraduire();
  const { locale } = useLocale();
  const [descendu, setDescendu] = useState(false);
  // Teodor ne glisse pas : il s'efface au milieu, puis réapparaît en fondu à sa place en bas
  const [pose, setPoseFaite] = useState(false);
  const [colis, setColis] = useState(false);
  const [pret, setPret] = useState(false);
  const [monte, setMonte] = useState(false);
  const [fini, setFini] = useState(false);
  // le colis s'ouvre au milieu de l'écran : l'écart entre sa place (en haut) et le milieu
  const colisPlace = useRef<HTMLDivElement>(null);
  const [centre, setCentre] = useState<CSSProperties>({});
  useEffect(() => {
    const mesurer = () => {
      const el = colisPlace.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const ty = new DOMMatrixReadOnly(getComputedStyle(el).transform).m42 || 0;
      setCentre({ "--cdy": `${Math.round(window.innerHeight / 2 - (r.top - ty + r.height / 2))}px` } as CSSProperties);
    };
    mesurer();
    window.addEventListener("resize", mesurer);
    return () => window.removeEventListener("resize", mesurer);
  }, []);
  const [dossier, setDossier] = useState<Dossier>({ numero: "" });
  const [motif, setMotif] = useState<{ cause: Cause; fin: number }>({ cause: "android", fin: 0 });
  // où Teodor se pose : la place libre sous la fiche (mesurée, pour qu'il ne tombe jamais dans le texte)
  const place = useRef<HTMLDivElement>(null);
  const sol = useRef<HTMLDivElement>(null);
  const [place2, setPose] = useState<CSSProperties>({});
  useEffect(() => {
    // la page a sa propre ouverture : on retire celle du site
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    const numero = lireNumero();
    setDossier({ numero });
    setMotif(lireCause());
    // la visite est notée dans le registre des bannis (lib/bannis.ts), qui rend la date de la première visite
    // et le nombre de tentatives
    if (numero)
      fetch("/api/bannis", { method: "POST", credentials: "same-origin" })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: Dossier | null) => d && setDossier(d))
        .catch(() => undefined);
    const id = window.setTimeout(() => setDescendu(true), SECOURS);
    return () => window.clearTimeout(id);
  }, []);
  // où Teodor se pose : au centre de la place libre sous la fiche, à la taille qui y tient
  useEffect(() => {
    if (!descendu) return;
    const mesurer = () => {
      const p = place.current;
      const z = sol.current;
      if (!p || !z) return;
      // sans la transformation en cours : la place de départ, au milieu de l'écran
      const cote = p.offsetHeight;
      const depart = window.innerHeight / 2;
      const b = z.getBoundingClientRect();
      // la forme de Teodor occupe environ les trois quarts de sa boîte
      const taille = Math.max(0.16, Math.min(0.42, (b.height * 0.92) / (cote * 0.78), (b.width * 0.9) / (cote * 0.78)));
      setPose({ "--dy": `${Math.round(b.top + b.height / 2 - depart)}px`, "--s": taille.toFixed(3) } as CSSProperties);
    };
    mesurer();
    window.addEventListener("resize", mesurer);
    return () => window.removeEventListener("resize", mesurer);
  }, [descendu]);
  // Teodor descendu : il s'efface (FONDU), se pose en bas sans être vu, réapparaît ; puis le colis, puis le verdict
  useEffect(() => {
    if (!descendu) return;
    const p = window.setTimeout(() => setPoseFaite(true), FONDU);
    const a = window.setTimeout(() => setColis(true), DESCENTE);
    const m = window.setTimeout(() => setMonte(true), DESCENTE + TEXTE);
    const b = window.setTimeout(() => setPret(true), DESCENTE + TEXTE + MONTEE);
    const f = window.setTimeout(() => setFini(true), DESCENTE + TEXTE + MONTEE + BLASON);
    return () => {
      for (const x of [p, a, m, b, f]) window.clearTimeout(x);
    };
  }, [descendu]);
  const date = (ms: number, heure = false) => {
    const o: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: "numeric", ...(heure ? { hour: "2-digit", minute: "2-digit" } : {}) };
    const f = (l: string) => new Intl.DateTimeFormat(l, o).format(ms);
    try {
      return f(locale);
    } catch {
      return f("fr"); // le tavissiv n'a pas de format de date à lui
    }
  };
  const n = dossier.tentatives ?? 1;
  // le motif choisi par Franck (mode édition) passe avant celui du cookie
  const cause: Cause = CAUSES.includes(dossier.motif as Cause) ? (dossier.motif as Cause) : motif.cause;
  const fin = dossier.fin ?? 0;
  // ce que dit la fiche, selon la cause
  const texteCause = {
    android: dossier.deguise ? `${t("Téléphone Android")} · ${t("Retour déguisé")}` : t("Téléphone Android"),
    ip: t("Adresse IP bannie"),
    suspect: t("Comportement suspect"),
    clics: t("Trop de double-clics"),
    regles: t("Connerie humaine"),
    copie: t("Tentative de copier du texte (5 fois)"),
    capture: t("Capture d’écran (photo ou vidéo)"),
    avis: t("Avis client abusif"),
    espion: t("Espionnage"),
  }[cause];
  // définitive, sauf si Franck a fixé une durée (mode édition)
  const duree = fin > 0 ? `${t("Jusqu’au")} ${date(fin, true)}` : t("Définitive");
  const recours = t("Aucun");
  const fiche: [string, ReactNode][] = [
    [t("N° de dossier"), <NumeroTavissiv key="n" numero={dossier.numero} />],
    [t("Cause"), texteCause],
    [t("Durée"), duree],
    [t("Date"), date(dossier.premier ?? Date.now())],
    [t("Tentatives"), n > 1 ? `${n} · ${t("Récidive")}` : String(n)],
    [t("Recours"), recours],
    // le mot de Franck, tel qu'il l'a écrit (pas traduit)
    ...(dossier.message ? ([[t("Message"), <q key="m" className="ban-mot">{dossier.message}</q>]] as [string, ReactNode][]) : []),
  ];
  return (
    <main className={`teo-page e404 e4-eas ban est-pret${descendu ? " part" : ""}${pose ? " descendu" : ""}`}>
      <div className="ban-teodor-place" ref={place} style={place2}>
        <Teodor humeur="non" teinte={ROUGE} reflet={false} className="ban-teodor" onPret={() => setDescendu(true)} />
      </div>
      <div className={`ban-colis-place${monte ? " monte" : ""}`} ref={colisPlace} style={centre}>
        {colis ? <Colis className="ban-colis" /> : null}
      </div>
      <div className={`ban-texte${pret ? " vu" : ""}`}>
        <h1>{t("Vous avez été banni.")}</h1>
        <dl className="ban-fiche">
          {fiche.map(([k, v], i) => (
            <div key={k} style={{ "--i": i } as CSSProperties}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="ban-sol" ref={sol} aria-hidden="true" />
      <PiedLogo vu={fini} />
      <Pharmacie visible={pret} />
    </main>
  );
}

export function Banni() {
  return (
    <LocaleProvider>
      <Contenu />
    </LocaleProvider>
  );
}
