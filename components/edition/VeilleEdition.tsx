"use client";

/**
 * La veille du mode édition. Tant qu'une session est ouverte dans ce navigateur, chaque geste (toucher, clic,
 * touche, défilement) compte comme un signe de vie, envoyé au serveur au plus une fois toutes les 2 minutes
 * (/api/edition/presence). Les gestes d'entre deux envois partent ensemble à la fin des 2 minutes, avec l'âge du
 * dernier : le serveur connaît toujours l'heure du dernier geste avant que le message ne s'ouvre.
 *  — 5 minutes sans geste : un message s'ouvre au milieu de l'écran, seul (le reste du site ne répond plus),
 *    avec un chrono d'une minute : « Je suis toujours là ».
 *  — Sans réponse au bout de la minute (6 minutes en tout), la session se ferme.
 * Le serveur ne compte pas sur le navigateur : sans signe de vie depuis 7 minutes, il refuse la session
 * (lib/edit/http.ts, INACTIF_MS).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTraduire } from "@/components/Locale";
import "./veille.css";

/** Le repère « une session est ouverte dans ce navigateur » (le cookie de session, lui, est illisible ici). */
export const MARQUE_EDITION = "fjhc-edition";
const VEILLE_MS = 5 * 60_000;
const SURSIS_MS = 60_000;
const PING_MS = 120_000;

const marque = (v: boolean) => {
  try {
    if (v) localStorage.setItem(MARQUE_EDITION, "1");
    else localStorage.removeItem(MARQUE_EDITION);
  } catch {}
};
const marqueLue = () => {
  try {
    return localStorage.getItem(MARQUE_EDITION) === "1";
  } catch {
    return false;
  }
};

type Phase = "" | "veille" | "reprise" | "close" | "part";

export function VeilleEdition() {
  const t = useTraduire();
  const [actif, setActif] = useState(false);
  const [phase, setPhase] = useState<Phase>("");
  const [reste, setReste] = useState(60);
  const dernier = useRef(0);
  const ping = useRef(0);
  const retard = useRef(0);
  const jeton = useRef("");
  const bouton = useRef<HTMLButtonElement>(null);
  const phaseRef = useRef<Phase>("");
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const ouvrir = useCallback((j?: string) => {
    if (j) jeton.current = j;
    dernier.current = Date.now();
    ping.current = Date.now();
    marque(true);
    setActif(true);
    setPhase("");
  }, []);
  const finir = useCallback(() => {
    marque(false);
    setActif(false);
  }, []);

  // une session ouverte (connexion, ou page rechargée) ; une session fermée (bouton « Fermer la session »)
  useEffect(() => {
    const ok = (e: Event) => ouvrir((e as CustomEvent<string>).detail);
    // fermée par le bouton : le message (s'il était là) disparaît ; fermée par la veille : il dit pourquoi
    const fin = (e: Event) => {
      finir();
      if ((e as CustomEvent<string>).detail !== "veille") setPhase("");
    };
    window.addEventListener("fjch-edition-ok", ok);
    window.addEventListener("fjch-edition-fin", fin);
    if (marqueLue())
      fetch("/api/edition/session", { credentials: "same-origin" })
        // stockage en pause : on ne sait pas, la marque reste pour la prochaine page
        .then((r) => (r.status === 503 ? null : r.json()))
        .then((d: { ok?: boolean; jeton?: string; depuis?: number } | null) => {
          if (!d) return;
          if (!d.ok) return finir();
          ouvrir(d.jeton);
          // le dernier signe de vie connu du serveur (un autre onglet, une page rechargée)
          dernier.current = ping.current = Date.now() - (d.depuis ?? 0);
        })
        .catch(() => undefined);
    return () => {
      window.removeEventListener("fjch-edition-ok", ok);
      window.removeEventListener("fjch-edition-fin", fin);
    };
  }, [ouvrir, finir]);

  /**
   * Un signe de vie : le dernier geste date de `age` ms. Faux : le serveur dit que la session est close. Stockage en
   * pause (503) : il ne sait pas, rien ne change ici ; c'est lui qui tranchera à son retour.
   */
  const signe = useCallback((age: number) => {
    window.clearTimeout(retard.current);
    retard.current = 0;
    ping.current = Date.now();
    return fetch("/api/edition/presence", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ age }) }).then((r) => r.ok || r.status === 503);
  }, []);

  // les gestes : un signe de vie (sauf pendant le message : il faut répondre)
  useEffect(() => {
    if (!actif) return;
    const envoyer = () =>
      void signe(Math.max(0, Date.now() - dernier.current))
        .then((ok) => {
          if (!ok) {
            finir();
            setPhase("close");
          }
        })
        // pas de réseau : on réessaie au prochain geste, dans 30 s au plus tôt
        .catch(() => {
          ping.current = Date.now() - PING_MS + 30_000;
        });
    const geste = () => {
      if (phaseRef.current) return;
      const now = Date.now();
      dernier.current = now;
      const attente = PING_MS - (now - ping.current);
      if (attente <= 0) envoyer();
      else if (!retard.current) retard.current = window.setTimeout(envoyer, Math.min(attente, PING_MS));
    };
    const evts = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;
    evts.forEach((e) => window.addEventListener(e, geste, { passive: true, capture: true }));
    let mouvement = 0;
    const bouge = () => {
      const now = Date.now();
      if (now - mouvement > 1000) {
        mouvement = now;
        geste();
      }
    };
    window.addEventListener("pointermove", bouge, { passive: true });
    return () => {
      window.clearTimeout(retard.current);
      retard.current = 0;
      evts.forEach((e) => window.removeEventListener(e, geste, { capture: true }));
      window.removeEventListener("pointermove", bouge);
    };
  }, [actif, signe, finir]);

  /** la fermeture : la session part (côté serveur et dans ce navigateur), puis le message le dit */
  const fermer = useCallback(() => {
    void fetch("/api/edition/sortie", { method: "POST", credentials: "same-origin", headers: { "x-edition-jeton": jeton.current } }).catch(() => undefined);
    finir();
    setPhase("close");
    window.dispatchEvent(new CustomEvent("fjch-edition-fin", { detail: "veille" }));
  }, [finir]);

  // l'horloge : le message à 5 minutes, la fermeture à 6
  useEffect(() => {
    if (!actif) return;
    const tic = () => {
      const passe = Date.now() - dernier.current;
      if (passe >= VEILLE_MS + SURSIS_MS) return fermer();
      if (passe >= VEILLE_MS) {
        setReste(Math.ceil((VEILLE_MS + SURSIS_MS - passe) / 1000));
        setPhase((p) => (p === "" ? "veille" : p));
      }
    };
    tic();
    const id = window.setInterval(tic, 250);
    // un onglet revenu au premier plan : on regarde tout de suite
    document.addEventListener("visibilitychange", tic);
    return () => {
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", tic);
    };
  }, [actif, fermer]);

  // pendant le message, rien d'autre ne répond : le clavier reste dans le message
  useEffect(() => {
    if (phase !== "veille" && phase !== "close") return;
    bouton.current?.focus({ preventScroll: true });
    const garde = (e: KeyboardEvent) => {
      const dedans = (e.target as Node | null) && document.querySelector(".veille")?.contains(e.target as Node);
      if (e.key === "Tab" || !dedans) {
        e.preventDefault();
        e.stopPropagation();
        bouton.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", garde, true);
    return () => window.removeEventListener("keydown", garde, true);
  }, [phase]);

  const toujoursLa = async () => {
    setPhase("reprise");
    const ok = await signe(0).catch(() => false);
    if (!ok) {
      finir();
      setPhase("close");
      window.dispatchEvent(new CustomEvent("fjch-edition-fin", { detail: "veille" }));
      return;
    }
    dernier.current = Date.now();
    ping.current = Date.now();
    // le message se referme (son ouverture à l'envers)
    window.setTimeout(() => setPhase(""), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 320);
  };
  const compris = () => {
    setPhase("part");
    window.setTimeout(() => setPhase(""), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 320);
  };

  if (!phase || typeof document === "undefined") return null;
  const tour = 2 * Math.PI * 52;
  const close = phase === "close" || phase === "part";
  return createPortal(
    <div className={`veille veille-${phase}`} role="alertdialog" aria-modal="true" aria-labelledby="veille-titre" aria-describedby="veille-texte">
      <div className="veille-carte">
        {close ? (
          <div className="veille-anneau fini" aria-hidden="true">
            <svg viewBox="0 0 120 120">
              <circle className="veille-fond" cx="60" cy="60" r="52" />
            </svg>
            <svg className="veille-cadenas" viewBox="0 0 24 24">
              <path d="M6.5 10.5h11v9h-11zM8.8 10.5V8a3.2 3.2 0 0 1 6.4 0v2.5M12 14.2v2" />
            </svg>
          </div>
        ) : (
          <div className={`veille-anneau${reste <= 10 ? " bientot" : ""}`} role="timer" aria-label={`${reste} s`}>
            <svg viewBox="0 0 120 120" aria-hidden="true">
              <circle className="veille-fond" cx="60" cy="60" r="52" />
              <circle className="veille-plein" cx="60" cy="60" r="52" style={{ strokeDasharray: tour, strokeDashoffset: tour * (1 - reste / 60) }} />
            </svg>
            <b>{reste}</b>
            <small>s</small>
          </div>
        )}
        <h2 id="veille-titre">{close ? t("Session fermée") : t("Êtes-vous toujours là ?")}</h2>
        <p id="veille-texte">
          {close
            ? t("Le mode édition s’est fermé après 6 minutes sans activité.")
            : t("Aucun geste depuis 5 minutes. Sans réponse, la session d’édition se ferme dans 1 minute.")}
        </p>
        <button type="button" ref={bouton} className="veille-bt" onClick={() => void (close ? compris() : toujoursLa())} disabled={phase === "reprise" || phase === "part"}>
          {close ? t("Compris") : t("Je suis toujours là")}
        </button>
      </div>
    </div>,
    document.body,
  );
}
