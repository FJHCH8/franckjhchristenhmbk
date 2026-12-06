"use client";

/**
 * Le lecteur audio du site : le même pour tout ce qui se joue (la radio, les écoutes de Bienvenue,
 * les sons des dossiers). Trois allures à comparer ; le choix se fait avec ?lecteur=1, 2 ou 3
 * (il est gardé dans le navigateur et suivi par tous les lecteurs ouverts).
 *  1. Bloc     — bouton carré, titre, temps, barre de progression avec tête carrée.
 *  2. Pixels   — l'onde du son en colonnes de pixels : ce qui est joué s'allume.
 *  3. Terminal — une fenêtre à barre blanche, la progression en blocs de texte, des boutons [ ▶ ].
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Icone } from "@/components/Icone";
import { useTraduire } from "@/components/Locale";
import { useSeul } from "@/lib/seul";
import "./lecteur.css";

export type StyleLecteur = 1 | 2 | 3;
const CLE = "fjhc-lecteur";

/** L'allure choisie : ?lecteur=N dans l'adresse, sinon celle gardée, sinon 1. */
export function useStyleLecteur(): StyleLecteur {
  const [s, setS] = useState<StyleLecteur>(1);
  useEffect(() => {
    const lire = () => {
      let n = Number(new URLSearchParams(window.location.search).get("lecteur"));
      if (n >= 1 && n <= 3) {
        try {
          localStorage.setItem(CLE, String(n));
        } catch {}
      } else {
        try {
          n = Number(localStorage.getItem(CLE));
        } catch {
          n = 1;
        }
      }
      setS(n >= 1 && n <= 3 ? (n as StyleLecteur) : 1);
    };
    lire();
    window.addEventListener(CLE, lire);
    return () => window.removeEventListener(CLE, lire);
  }, []);
  return s;
}

const mmss = (s: number) => (Number.isFinite(s) && s > 0 ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

/** Des hauteurs d'onde : celles du fichier si on les a, sinon une onde stable tirée du titre. */
function hauteurs(n: number, env: string | undefined, graine: string) {
  if (env && env.length > 4) {
    return Array.from({ length: n }, (_, i) => {
      const a = Math.floor((i / n) * env.length);
      const b = Math.max(a + 1, Math.floor(((i + 1) / n) * env.length));
      let m = 0;
      for (let k = a; k < b; k++) m = Math.max(m, parseInt(env[k] ?? "0", 36) / 35);
      return Math.max(0.12, m);
    });
  }
  let h = 0;
  for (const c of graine) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return Array.from({ length: n }, (_, i) => {
    h = (h * 1103515245 + 12345) >>> 0;
    const r = (h >>> 8) / 16777216;
    return 0.2 + 0.8 * Math.abs(Math.sin(i * 0.37 + r * 2)) * (0.55 + 0.45 * r);
  });
}

export type ProprietesLecteur = {
  titre: string;
  sous?: string;
  numero?: string;
  joue: boolean;
  t: number;
  duree: number;
  basculer: () => void;
  aller: (p: number) => void;
  precedente?: () => void;
  suivante?: () => void;
  onde?: string;
  compact?: boolean;
};

export function Lecteur(p: ProprietesLecteur) {
  const style = useStyleLecteur();
  const tr = useTraduire();
  const part = p.duree ? Math.min(1, p.t / p.duree) : 0;
  const cherche = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    p.aller((e.clientX - r.left) / r.width);
  };
  const clavier = (e: React.KeyboardEvent) => {
    if (!p.duree) return;
    if (e.key === "ArrowRight") p.aller((p.t + 5) / p.duree);
    if (e.key === "ArrowLeft") p.aller((p.t - 5) / p.duree);
  };
  const piste = { role: "slider", tabIndex: 0, "aria-label": tr("Position"), "aria-valuemin": 0, "aria-valuemax": Math.round(p.duree || 0), "aria-valuenow": Math.round(p.t), onClick: cherche, onKeyDown: clavier } as const;
  const jouer = (
    <button type="button" className={`lc-jouer${p.joue ? " on" : ""}`} onClick={p.basculer} aria-label={tr(p.joue ? "Pause" : "Lecture")}>
      <Icone nom={p.joue ? "pause" : "play_arrow"} />
    </button>
  );
  const prec = p.precedente ? (
    <button type="button" className="lc-bt" onClick={p.precedente} aria-label={tr("Précédente")}>
      <Icone nom="skip_previous" />
    </button>
  ) : null;
  const suiv = p.suivante ? (
    <button type="button" className="lc-bt" onClick={p.suivante} aria-label={tr("Suivante")}>
      <Icone nom="skip_next" />
    </button>
  ) : null;
  const colonnes = useMemo(() => hauteurs(36, p.onde, p.titre), [p.onde, p.titre]);
  const temps = `${mmss(p.t)} / ${mmss(p.duree)}`;

  if (style === 3) {
    const n = 16;
    const plein = Math.round(part * n);
    return (
      <div className={`lc lc-3${p.joue ? " joue" : ""}${p.compact ? " compact" : ""}`}>
        <p className="lc3-barre">
          <span>{p.joue ? "▶ " + tr("Lecture") : "❚❚ " + tr("Pause")}</span>
          <span>{temps}</span>
        </p>
        <div className="lc3-corps">
          <p className="lc3-titre">
            <em>{p.numero ?? ">"}</em> <b lang="und">{p.titre}</b>
          </p>
          {p.sous ? <small className="lc-sous">{p.sous}</small> : null}
          <p className="lc3-prog" {...piste}>
            <span aria-hidden="true">[</span>
            <span className="lc3-blocs" aria-hidden="true">
              {Array.from({ length: n }, (_, i) => (
                <i key={i} className={i < plein ? "plein" : ""} />
              ))}
            </span>
            <span aria-hidden="true">]</span>
            <span>{Math.round(part * 100)}%</span>
          </p>
          <div className="lc3-boutons">
            {prec}
            {jouer}
            {suiv}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`lc lc-${style}${p.joue ? " joue" : ""}${p.compact ? " compact" : ""}`}>
      <div className="lc-haut">
        {p.numero ? <span className="lc-n">{p.numero}</span> : null}
        <div className="lc-t">
          <b lang="und">{p.titre}</b>
          {p.sous ? <small className="lc-sous">{p.sous}</small> : null}
        </div>
        <span className="lc-temps">{temps}</span>
      </div>
      {style === 2 ? (
        <div className="lc-pixels" {...piste}>
          {colonnes.map((h, i) => {
            const x = (i + 0.5) / colonnes.length;
            return <i key={i} className={x <= part ? "lu" : Math.abs(x - part) < 0.5 / colonnes.length + 0.014 ? "tete" : ""} style={{ "--h": h } as CSSProperties} />;
          })}
        </div>
      ) : (
        <div className="lc-barre" {...piste}>
          <i style={{ transform: `scaleX(${part})` }} />
          <b style={{ left: `${part * 100}%` }} />
        </div>
      )}
      <div className="lc-boutons">
        {prec}
        {jouer}
        {suiv}
      </div>
    </div>
  );
}

/** Un lecteur pour un fichier seul (les sons des dossiers) : il porte son propre son. */
export function LecteurFichier({ src, titre, sous }: { src: string; titre: string; sous?: string }) {
  const son = useRef<HTMLAudioElement>(null);
  const [joue, setJoue] = useState(false);
  const [t, setT] = useState(0);
  const [duree, setDuree] = useState(0);
  useSeul(`fichier-${src}`, joue, () => son.current?.pause());
  return (
    <>
      <audio
        ref={son}
        src={src}
        preload="metadata"
        onPlay={() => setJoue(true)}
        onPause={() => setJoue(false)}
        onEnded={() => setJoue(false)}
        onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuree(e.currentTarget.duration)}
      />
      <Lecteur
        titre={titre}
        sous={sous}
        joue={joue}
        t={t}
        duree={duree}
        basculer={() => (son.current?.paused ? void son.current.play().catch(() => {}) : son.current?.pause())}
        aller={(x) => {
          const a = son.current;
          if (a && Number.isFinite(a.duration)) a.currentTime = Math.min(1, Math.max(0, x)) * a.duration;
        }}
      />
    </>
  );
}
