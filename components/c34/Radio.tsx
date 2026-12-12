"use client";

/**
 * La radio : des chefs-d'œuvre musicaux, choisis par Franck.
 * Le son vit à la racine du site (il continue quand on change de page ou qu'on ferme le menu) ;
 * le panneau, dans le menu, le pilote. Une petite barre de niveaux dans l'en-tête montre qu'elle joue.
 * Elle se met en pause quand un autre son ou une vidéo se lance, et passe seule à la piste suivante.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useTraduire } from "@/components/Locale";
import { annonceSeul } from "@/lib/seul";
import { Lecteur } from "./Lecteur";

export type Piste = { id: string; titre: string; sous: string; src: string };

export const PISTES: Piste[] = [
  { id: "agni", titre: "Αγνή Παρθένε", sous: "Hymne orthodoxe · grec", src: "/radio/agni-parthene.mp3" },
  { id: "chi", titre: "Chì Mi Na Mòrbheanna", sous: "The Mist Covered Mountains · gaélique écossais", src: "/radio/chi-mi-na-morbheanna.mp3" },
  { id: "ukhnem", titre: "Эй, ухнем", sous: "Chant des bateliers de la Volga · russe", src: "/radio/ei-ukhnem.mp3" },
  { id: "opak", titre: "Opak Tipallid", sous: "FjhC · tavissiv", src: "/radio/opak-tipallid.mp3" },
  { id: "jean", titre: "Jean Petit", sous: "Chanson traditionnelle · français", src: "/radio/jean-petit.mp3" },
  { id: "inuk", titre: "ᑯᕌᐃᓐᑲ ᐹᐅᓪ ᐋᐅᑎᖕ", sous: "Chant · inuktitut", src: "/radio/chant-inuktitut.mp3" },
];

/** Ce qui, en s'ouvrant, ne coupe pas la radio (des panneaux, pas des sons). */
const SILENCIEUX = new Set(["menu", "recherche", "accueil-carte", "parametres", "radio"]);

type Etat = {
  k: number;
  joue: boolean;
  t: number;
  duree: number;
  jouer: (k?: number) => void;
  pause: () => void;
  basculer: () => void;
  suivante: () => void;
  precedente: () => void;
  aller: (p: number) => void;
};

const Contexte = createContext<Etat | null>(null);
export const useRadio = () => useContext(Contexte);


export function RadioRacine({ children }: { children: ReactNode }) {
  const son = useRef<HTMLAudioElement>(null);
  const [k, setK] = useState(0);
  const [joue, setJoue] = useState(false);
  const [t, setT] = useState(0);
  const [duree, setDuree] = useState(0);
  // le son a pu lire sa durée avant que la page ne soit prête : on la reprend au montage
  useEffect(() => {
    const d = son.current?.duration;
    if (d && Number.isFinite(d)) setDuree(d);
  }, []);
  const voulu = useRef(false);

  const jouer = useCallback((n?: number) => {
    const a = son.current;
    if (!a) return;
    if (n !== undefined && n !== k) {
      voulu.current = true;
      setK(n);
      return;
    }
    void a.play().catch(() => setJoue(false));
  }, [k]);
  const pause = useCallback(() => son.current?.pause(), []);
  const suivante = useCallback(() => {
    voulu.current = joue || voulu.current;
    setK((x) => (x + 1) % PISTES.length);
  }, [joue]);
  const precedente = useCallback(() => {
    const a = son.current;
    // au-delà de 3 s, « précédente » revient au début du morceau
    if (a && a.currentTime > 3) {
      a.currentTime = 0;
      return;
    }
    voulu.current = joue || voulu.current;
    setK((x) => (x - 1 + PISTES.length) % PISTES.length);
  }, [joue]);
  const basculer = useCallback(() => (son.current?.paused ? jouer() : pause()), [jouer, pause]);
  const aller = useCallback((p: number) => {
    const a = son.current;
    if (a && Number.isFinite(a.duration)) a.currentTime = Math.min(1, Math.max(0, p)) * a.duration;
  }, []);

  // une nouvelle piste : elle démarre si la radio jouait (ou si on vient de la choisir)
  useEffect(() => {
    const a = son.current;
    if (!a) return;
    setT(0);
    if (voulu.current) {
      voulu.current = false;
      void a.play().catch(() => setJoue(false));
    }
  }, [k]);

  // un autre son ou une vidéo se lance : la radio se tait
  useEffect(() => {
    const ecoute = (e: Event) => {
      const qui = (e as CustomEvent).detail;
      if (typeof qui === "string" && SILENCIEUX.has(qui)) return;
      son.current?.pause();
    };
    window.addEventListener("fjhc-seul", ecoute);
    return () => window.removeEventListener("fjhc-seul", ecoute);
  }, []);

  // l'écran verrouillé du téléphone montre le titre et les boutons
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const p = PISTES[k]!;
    navigator.mediaSession.metadata = new MediaMetadata({ title: p.titre, artist: "Radio · Franck J. H. Christen", album: p.sous });
    navigator.mediaSession.setActionHandler("play", () => jouer());
    navigator.mediaSession.setActionHandler("pause", () => pause());
    navigator.mediaSession.setActionHandler("nexttrack", () => suivante());
    navigator.mediaSession.setActionHandler("previoustrack", () => precedente());
  }, [k, jouer, pause, suivante, precedente]);

  const etat = useMemo<Etat>(() => ({ k, joue, t, duree, jouer, pause, basculer, suivante, precedente, aller }), [k, joue, t, duree, jouer, pause, basculer, suivante, precedente, aller]);
  return (
    <Contexte.Provider value={etat}>
      {children}
      <audio
        ref={son}
        src={PISTES[k]!.src}
        preload="none"
        onPlay={() => {
          setJoue(true);
          annonceSeul("radio");
        }}
        onPause={() => setJoue(false)}
        onEnded={() => {
          voulu.current = true;
          setK((x) => (x + 1) % PISTES.length);
        }}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuree(e.currentTarget.duration)}
        onDurationChange={(e) => setDuree(e.currentTarget.duration)}
      />
    </Contexte.Provider>
  );
}

/** Les niveaux, en pixels : des barres qui montent et descendent tant que la radio joue. */
export function Niveaux({ n = 5, className = "" }: { n?: number; className?: string }) {
  const r = useRadio();
  return (
    <span className={`c-niveaux${r?.joue ? " joue" : ""} ${className}`} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{ "--i": i } as CSSProperties} />
      ))}
    </span>
  );
}

/** Le petit témoin dans l'en-tête : visible seulement quand la radio joue ; le toucher la met en pause. */
export function RadioTemoin() {
  const r = useRadio();
  const t = useTraduire();
  if (!r?.joue) return null;
  return (
    <button type="button" className="c-radio-temoin" onClick={r.pause} aria-label={t("Mettre la radio en pause")}>
      <Niveaux n={4} />
    </button>
  );
}

/** Le panneau de la radio, dans le menu. */
export function RadioPanneau() {
  const r = useRadio();
  const t = useTraduire();
  if (!r) return null;
  const p = PISTES[r.k]!;
  return (
    <div className="c-radio" onClick={(e) => e.stopPropagation()}>
      <p className="x-h">{t("Radio")}</p>
      <div className="c-radio-poste" key={p.id}>
        <Lecteur
          numero={String(r.k + 1).padStart(2, "0")}
          titre={p.titre}
          sous={t(p.sous)}
          joue={r.joue}
          t={r.t}
          duree={r.duree}
          basculer={r.basculer}
          aller={r.aller}
          precedente={r.precedente}
          suivante={r.suivante}
        />
      </div>
      <ol className="c-radio-liste">
        {PISTES.map((x, i) => (
          <li key={x.id} style={{ "--k": i } as CSSProperties}>
            <button type="button" className={i === r.k ? "on" : ""} onClick={() => (i === r.k ? r.basculer() : r.jouer(i))} style={{ "--k": i } as CSSProperties}>
              <i>{String(i + 1).padStart(2, "0")}</i>
              <span className="c-radio-lt">
                <b lang="und">{x.titre}</b>
                <small>{t(x.sous)}</small>
              </span>
              {i === r.k && r.joue ? <Niveaux n={3} /> : null}
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
