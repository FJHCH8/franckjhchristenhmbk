"use client";

/**
 * La page 404 : le panneau d'avertissement FJHC (dans son effet cathodique), « 404 » en signes FJHC,
 * la question et un bouton retour. Un son d'alerte se joue tout seul à l'arrivée, sans commande pour le couper,
 * et sans apparaître dans les commandes de lecture du téléphone (il passe par Web Audio, pas par un lecteur).
 * Les textes suivent la langue du visiteur (l'allemand par défaut).
 */
import { avertir, premiereFois } from "@/components/Vigie";
import { PiedLogo } from "@/components/LogoFjhc";
import { useEffect, useState, type CSSProperties } from "react";
import { useTraduire } from "@/components/Locale";
import { EcranDanger } from "@/components/PanneauDanger";
import "@/components/teodor/teodor.css";
import "./introuvable.css";

/** La question et le bouton arrivent une fois le panneau allumé et « 404 » tracé (ms). */
const TEXTE = 2600;

/** Le son d'alerte de la 404. */
const SON = "/audio/alerte-404.wav";

/**
 * Joue le son d'alerte dès l'arrivée, une seule fois. Il passe par Web Audio : pas d'élément <audio>,
 * donc rien dans le centre de contrôle ni sur l'écran verrouillé. Si le navigateur bloque le son
 * tant que le visiteur n'a pas touché la page, il part au premier contact.
 */
function useSonAlerte() {
  useEffect(() => {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    // iPhone : jouer même quand le bouton silencieux est activé
    const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
    if (session) session.type = "playback";
    if ("mediaSession" in navigator) navigator.mediaSession.metadata = null;
    const ctx = new Ctx();
    let tampon: AudioBuffer | null = null;
    let joue = false;
    let fini = false;
    const jouer = () => {
      if (joue || fini || !tampon || ctx.state !== "running") return;
      joue = true;
      const source = ctx.createBufferSource();
      source.buffer = tampon;
      source.connect(ctx.destination);
      source.start();
      retirer();
    };
    const debloquer = () => {
      ctx.resume().then(jouer, () => undefined);
    };
    const gestes = ["pointerdown", "touchend", "keydown", "click"] as const;
    const retirer = () => gestes.forEach((g) => window.removeEventListener(g, debloquer, true));
    gestes.forEach((g) => window.addEventListener(g, debloquer, true));
    fetch(SON)
      .then((r) => r.arrayBuffer())
      .then((b) => ctx.decodeAudioData(b))
      .then((t) => {
        tampon = t;
        debloquer();
      })
      .catch(() => undefined);
    return () => {
      fini = true;
      retirer();
      void ctx.close();
    };
  }, []);
}

/** Les signes : le 4 (case et marche) et le signe du milieu, posés sur une grille de 20 de haut. */
const QUATRE = ["M0 0H6V20", "M0 0V8H6", "M6 12H12V20"];
const MILIEU = ["M0 0H10", "M5 0V20", "M0 20H10"];
const SIGNES = [
  { x: 0, t: QUATRE },
  { x: 18, t: MILIEU },
  { x: 34, t: QUATRE },
];

/** « 404 » en signes FJHC : chaque trait se trace l'un après l'autre, une fois le panneau allumé. */
function Signes404() {
  let k = 0;
  return (
    <svg className="e4-signes" viewBox="-2 -2 50 24" role="img" aria-label="404">
      {SIGNES.map((s, i) => (
        <g key={i} transform={`translate(${s.x} 0)`}>
          {s.t.map((d) => (
            <path key={d} d={d} pathLength={1} style={{ "--k": k++ } as CSSProperties} />
          ))}
        </g>
      ))}
    </svg>
  );
}

function Retour() {
  const t = useTraduire();
  const revenir = () => {
    // on retourne au menu du site : l'accueil, menu ouvert
    try {
      sessionStorage.setItem("fjhc-ouvrir-menu", "1");
    } catch {}
    window.location.assign("/");
  };
  return (
    <button type="button" className="e4-bt e4-pri" onClick={revenir}>
      <svg viewBox="0 0 24 24" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
        <path d="M8 11h12v2H8zm0-4h2v2H8zM6 9h2v2H6zm0 4h2v2H6zm2 2h2v2H8zM4 11h2v2H4z" />
      </svg>
      <span>{t("Retourner au menu")}</span>
    </button>
  );
}

/** demo : la corbeille du mode édition la montre sans compter de visite (ni avertissement, ni ban pour espionnage). */
export function Page404({ demo = false }: { demo?: boolean }) {
  const t = useTraduire();
  const [pret, setPret] = useState(false);
  useSonAlerte();
  useEffect(() => {
    // la page a sa propre ouverture : on retire celle du site, qui jouait en double en dessous
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    const id = window.setTimeout(() => setPret(true), TEXTE);
    // trois pages introuvables en 24 h : on fouille le site → banni pour espionnage
    if (!demo) try {
      const maintenant = Date.now();
      const fois = (JSON.parse(localStorage.getItem("fjhc-404") ?? "[]") as number[]).filter((x) => maintenant - x < 24 * 3600 * 1000);
      fois.push(maintenant);
      localStorage.setItem("fjhc-404", JSON.stringify(fois));
      // il reste des chances : l'œil prévient, une fois la page lue
      if (fois.length < 3 && premiereFois("espion", 3 - fois.length)) window.setTimeout(() => avertir("espion", 3 - fois.length), TEXTE + 1400);
      if (fois.length >= 3)
        window.setTimeout(() => {
          fetch("/api/bannis/signaler", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ cause: "espion" }) })
            .then((r) => (r.ok ? r.json() : null))
            .then((d: { numero?: string } | null) => {
              if (d?.numero)
                try {
                  localStorage.setItem("fjhc-ban", JSON.stringify({ n: d.numero, c: "espion", f: 0 }));
                  localStorage.removeItem("fjhc-404");
                } catch {}
              location.replace("/banni");
            })
            .catch(() => undefined);
        }, TEXTE + 1800);
    } catch {}
    return () => window.clearTimeout(id);
  }, [demo]);
  return (
    <main className="teo-page e404 e4 e4-v4 e4-eas est-pret">
      <EcranDanger className="e4-panneau" />
      <Signes404 />
      <div className={`e4-texte${pret ? " vu" : ""}`}>
        <h1>{t("Vous essayez de faire quoi là ?")}</h1>
        <Retour />
      </div>
      <PiedLogo vu={pret} />
    </main>
  );
}
