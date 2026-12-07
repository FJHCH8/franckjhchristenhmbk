"use client";

/**
 * Le lecteur audio du site : le même pour tout ce qui se joue (la radio, les écoutes de Bienvenue,
 * les sons des dossiers). Un sablier en pixels : le sable passe d'en haut à en bas au fil du morceau,
 * grain par grain (le filet s'épaissit quand le son est fort), le tas monte en bas, et le sablier se
 * retourne quand le morceau recommence. On touche la ligne pour aller ailleurs dans le morceau.
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Icone } from "@/components/Icone";
import { useTraduire } from "@/components/Locale";
import { useSeul } from "@/lib/seul";
import "./lecteur.css";


const mmss = (s: number) => (Number.isFinite(s) && s > 0 ? `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "00:00");

/** Le niveau du son à un endroit (0 → 1) : celui du fichier si on l'a, sinon une onde stable tirée du titre. */
function useNiveau(env: string | undefined, graine: string) {
  return useMemo(() => {
    if (env && env.length > 4) {
      const v = [...env].map((c) => parseInt(c, 36) / 35);
      return (x: number) => {
        const i = Math.max(0, Math.min(v.length - 1, x * (v.length - 1)));
        const a = Math.floor(i);
        const b = Math.min(v.length - 1, a + 1);
        return Math.max(0.08, (v[a] ?? 0) + ((v[b] ?? 0) - (v[a] ?? 0)) * (i - a));
      };
    }
    let h = 7;
    for (const c of graine) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const p1 = (h % 97) / 97;
    const p2 = (h % 89) / 89;
    return (x: number) => {
      const y = x * 400;
      const n = Math.abs(Math.sin(y * 1.7 + p1 * 6) * 0.5 + Math.sin(y * 0.43 + p2 * 9) * 0.35 + Math.sin(y * 5.3) * 0.15);
      return 0.15 + 0.85 * Math.min(1, n * (0.75 + 0.25 * Math.sin(x * 9 + p1)));
    };
  }, [env, graine]);
}

/** Le temps qui avance entre deux nouvelles du son (elles n'arrivent que quatre fois par seconde). */
function useTempsFluide(t: number, joue: boolean, duree: number) {
  const ref = useRef({ t, quand: 0 });
  useEffect(() => {
    ref.current = { t, quand: performance.now() };
  }, [t]);
  return () => {
    const { t: t0, quand } = ref.current;
    const v = joue ? t0 + (performance.now() - quand) / 1000 : t0;
    return Math.min(duree || v, Math.max(0, v));
  };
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

function Touches({ p, libelles }: { p: ProprietesLecteur; libelles?: boolean }) {
  const tr = useTraduire();
  return (
    <div className={`lc-touches${p.precedente ? " trois" : ""}`}>
      {p.precedente ? (
        <button type="button" className="lc-bt" onClick={p.precedente} aria-label={tr("Précédente")}>
          <Icone nom="skip_previous" />
        </button>
      ) : null}
      <button type="button" className={`lc-bt lc-jouer${p.joue ? " on" : ""}`} onClick={p.basculer} aria-label={tr(p.joue ? "Pause" : "Lecture")}>
        <Icone nom={p.joue ? "pause" : "play_arrow"} />
        {libelles ? <span>{tr(p.joue ? "Pause" : "Lecture")}</span> : null}
      </button>
      {p.suivante ? (
        <button type="button" className="lc-bt" onClick={p.suivante} aria-label={tr("Suivante")}>
          <Icone nom="skip_next" />
        </button>
      ) : null}
    </div>
  );
}

function usePiste(p: ProprietesLecteur) {
  const tr = useTraduire();
  return {
    role: "slider",
    tabIndex: 0,
    "aria-label": tr("Position"),
    "aria-valuemin": 0,
    "aria-valuemax": Math.round(p.duree || 0),
    "aria-valuenow": Math.round(p.t),
    "aria-valuetext": `${mmss(p.t)} / ${mmss(p.duree)}`,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (!p.duree) return;
      if (e.key === "ArrowRight") p.aller((p.t + 5) / p.duree);
      if (e.key === "ArrowLeft") p.aller((p.t - 5) / p.duree);
    },
  } as const;
}


/* ---------------- Le sablier ---------------- */

/** Les grains du sablier (grille de 15 × 23) : ceux d'en haut rangés dans l'ordre où ils partent
 *  (le centre de la surface d'abord, qui se creuse en entonnoir), ceux d'en bas dans l'ordre où ils
 *  se posent (le tas monte en cône depuis le fond). */
const SAB = (() => {
  const W = 15;
  const m = 7;
  const larg = (r: number) => Math.min(6, Math.round(Math.abs(r - 11) * 0.62));
  const haut: [number, number, number][] = [];
  const bas: [number, number, number][] = [];
  const verre: string[] = [];
  const reflet: string[] = [];
  for (let r = 0; r < 23; r++)
    for (let x = 0; x < W; x++) {
      const dx = Math.abs(x - m);
      const hw = larg(r);
      if (dx === hw + 1 || ((r === 0 || r === 22) && dx <= hw + 1)) verre.push(`M${x + 1} ${r + 1}h1v1h-1z`);
      // un reflet sur le verre, du côté gauche, en haut et en bas
      if (x === m - hw && hw >= 3 && (r === 3 || r === 4 || r === 18 || r === 19)) reflet.push(`M${x + 1} ${r + 1}h1v1h-1z`);
      // le sable reste dans le verre : ni sur ses deux bords (lignes 0 et 22), ni dans le col
      if (dx > hw || r === 11 || r === 0 || r === 22) continue;
      if (r < 11) haut.push([x, r, 10 - r - dx * 0.5]);
      // le tas monte en cône (plus haut au centre), comme du vrai sable
      else bas.push([x, r, 21 - r + dx * 1.35]);
    }
  haut.sort((a, b) => a[2] - b[2]);
  bas.sort((a, b) => a[2] - b[2]);
  return { haut, bas, verre: verre.join(""), reflet: reflet.join("") };
})();
const carre = (l: [number, number, number][]) => l.map(([x, y]) => `M${x + 1} ${y + 1}h1v1h-1z`).join("");

/** La part du morceau, suivie à chaque image tant que le son joue (le sable coule sans à-coups). */
function usePartFluide(p: ProprietesLecteur) {
  const temps = useTempsFluide(p.t, p.joue, p.duree);
  const [tic, setTic] = useState(0);
  useEffect(() => {
    if (!p.joue) return;
    let id = 0;
    const boucle = (h: number) => {
      setTic(h);
      id = requestAnimationFrame(boucle);
    };
    id = requestAnimationFrame(boucle);
    return () => cancelAnimationFrame(id);
  }, [p.joue]);
  return { part: p.duree ? Math.min(1, temps() / p.duree) : 0, tic };
}

function Sablier(p: ProprietesLecteur) {
  const piste = usePiste(p);
  const niveau = useNiveau(p.onde, p.titre);
  const { part, tic } = usePartFluide(p);
  // le sablier se retourne quand le morceau repart du début
  const [tour, setTour] = useState(0);
  const avant = useRef(part);
  useEffect(() => {
    if (avant.current > 0.97 && part < 0.03) setTour((n) => n + 1);
    avant.current = part;
  }, [part]);

  const reste = Math.round((1 - part) * SAB.haut.length);
  const tombe = Math.max(0, Math.min(SAB.bas.length, SAB.haut.length - reste));
  const pose = SAB.bas.slice(0, tombe);
  const sommet = tombe ? Math.min(...pose.map(([, y]) => y)) : 23;
  // les grains en chute : plus nombreux quand le son est fort ; ils partent du col (ligne 12) et se posent sur le tas
  const coule = p.joue && reste > 0;
  const grains: [number, number][] = [];
  if (coule) {
    const h = tic;
    const n = 2 + Math.round(niveau(part) * 3);
    const haut = 12;
    const course = Math.max(1, sommet - haut);
    for (let i = 0; i < n; i++) {
      const f = (h / 420 + i / n) % 1;
      const y = haut + Math.floor(f * f * course); // ils accélèrent en tombant
      const x = 7 + (i % 3 === 2 && f > 0.6 ? (i % 2 ? 1 : -1) : 0);
      grains.push([x, y]);
    }
  }
  // le dernier grain posé clignote, et le grain qui quitte le haut aussi
  const dernier = tombe ? SAB.bas[tombe - 1] : null;
  const partant = reste ? SAB.haut[reste - 1] : null;
  return (
    <div className={`lc lc-18${p.joue ? " joue" : ""}${p.compact ? " compact" : ""}${part >= 0.999 ? " fini" : ""}`}>
      <div className="sb-socle" aria-hidden="true">
        <svg key={tour} className={`sb-verre${tour ? " retourne" : ""}`} viewBox="0 0 17 25" shapeRendering="crispEdges">
          <path d={SAB.verre} className="sb-cadre" />
          <path d={SAB.reflet} className="sb-reflet" />
          <path d={carre(SAB.haut.slice(0, reste - (coule && partant ? 1 : 0)))} className="sb-sable" />
          {coule && partant ? <path d={carre([partant])} className="sb-sable sb-part" /> : null}
          <path d={carre(pose.slice(0, Math.max(0, tombe - 1)))} className="sb-sable" />
          {dernier ? <path d={carre([dernier])} className="sb-sable sb-pose" /> : null}
          {/* le filet : un trait de sable continu du col au tas, qui scintille d'un cran à chaque image */}
          {coule && Math.min(sommet, 22) > 12 ? (
            <rect x={8} y={13} width="1" height={Math.min(sommet, 22) - 12} className="sb-filet" style={{ opacity: 0.55 + 0.35 * niveau(part) }} />
          ) : null}
          {coule ? <rect x={8} y={12} width="1" height="1" className="sb-col" /> : null}
          {grains.map(([x, y], i) => (
            <rect key={i} x={x + 1} y={y + 1} width="1" height="1" className="sb-grain" />
          ))}
        </svg>
      </div>
      <div className="sb-info">
        <span className="sb-t">
          {p.numero ? <em>{p.numero}</em> : null}
          <b lang="und">{p.titre}</b>
          {p.sous ? <small className="lc-sous">{p.sous}</small> : null}
        </span>
        <span className="sb-temps">−{mmss(Math.max(0, p.duree - p.t))}</span>
        <div
          className="sb-piste"
          {...piste}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            p.aller((e.clientX - r.left) / r.width);
          }}
        >
          <i style={{ transform: `scaleX(${part})` }} />
          <b style={{ left: `${part * 100}%` }} />
        </div>
        <Touches p={p} />
      </div>
    </div>
  );
}

export function Lecteur(p: ProprietesLecteur) {
  return <Sablier {...p} />;
}

/** Un lecteur pour un fichier seul (les sons des dossiers) : il porte son propre son. */
export function LecteurFichier({ src, titre, sous }: { src: string; titre: string; sous?: string }) {
  const son = useRef<HTMLAudioElement>(null);
  const [joue, setJoue] = useState(false);
  const [t, setT] = useState(0);
  const [duree, setDuree] = useState(0);
  // le son a pu lire sa durée avant que la page ne soit prête : on la reprend au montage
  useEffect(() => {
    const d = son.current?.duration;
    if (d && Number.isFinite(d)) setDuree(d);
  }, []);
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
        onLoadedMetadata={(e) => setDuree(e.currentTarget.duration)} onDurationChange={(e) => Number.isFinite(e.currentTarget.duration) && setDuree(e.currentTarget.duration)}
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
