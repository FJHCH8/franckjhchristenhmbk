"use client";

/**
 * La barre de défilement du site : un rail fin à droite, un curseur blanc, et une étiquette
 * qui donne l'endroit où l'on est (en %). Elle apparaît quand on défile, s'efface au repos,
 * et se tient au doigt ou à la souris (on la tire pour aller plus vite).
 *
 * Le curseur ne saute pas : il rattrape la page en douceur (on suit aussi sa vitesse).
 * Trois animations mêlées :
 *  — Blocs   : le rail est une colonne de carrés qui s'allument jusqu'à l'endroit lu ; ils arrivent l'un après l'autre.
 *  — Règle   : à gauche, une règle graduée ; les traits proches de l'endroit lu s'allongent comme sous une loupe.
 *  — Traînée : le curseur laisse derrière lui trois ombres bleues qui le rattrapent.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

type Lenis = { scrollTo: (y: number, o?: { immediate?: boolean }) => void };
const BLOCS = 24;
const TRAITS = 21;

export function Defile({ cle }: { cle: unknown }) {
  const rail = useRef<HTMLDivElement>(null);
  const etiquette = useRef<HTMLElement>(null);
  const [etat, setEtat] = useState({ t: 0.2, utile: false });
  const [actif, setActif] = useState(false);
  const [tient, setTient] = useState(false);
  const repos = useRef(0);
  const relance = useRef<() => void>(() => {});

  useEffect(() => {
    let raf = 0;
    const m = { vu: -1, v: 0, avant: 0, g1: 0, g2: 0, g3: 0 };
    const cible = () => {
      const course = document.documentElement.scrollHeight - window.innerHeight;
      return course > 0 ? Math.min(1, Math.max(0, window.scrollY / course)) : 0;
    };
    const boucle = () => {
      raf = 0;
      const c = cible();
      if (m.vu < 0) m.vu = m.avant = m.g1 = m.g2 = m.g3 = c;
      const dp = c - m.avant;
      m.avant = c;
      m.v = m.v * 0.78 + Math.max(-1, Math.min(1, dp * 45)) * 0.22;
      m.vu += (c - m.vu) * 0.32;
      m.g1 += (m.vu - m.g1) * 0.22;
      m.g2 += (m.g1 - m.g2) * 0.22;
      m.g3 += (m.g2 - m.g3) * 0.22;
      const r = rail.current;
      if (r) {
        r.style.setProperty("--p", m.vu.toFixed(4));
        r.style.setProperty("--v", m.v.toFixed(3));
        r.style.setProperty("--g1", m.g1.toFixed(4));
        r.style.setProperty("--g2", m.g2.toFixed(4));
        r.style.setProperty("--g3", m.g3.toFixed(4));
      }
      if (etiquette.current) etiquette.current.textContent = String(Math.round(c * 100)).padStart(2, "0");
      if (Math.abs(c - m.vu) > 1e-4 || Math.abs(m.v) > 0.003 || Math.abs(m.g3 - m.vu) > 1e-4) raf = requestAnimationFrame(boucle);
    };
    const pousser = () => {
      raf ||= requestAnimationFrame(boucle);
    };
    relance.current = pousser;
    const mesurer = () => {
      const H = document.documentElement.scrollHeight;
      const h = window.innerHeight;
      const t = Math.min(1, Math.max(0.08, h / H));
      const utile = H - h > h * 0.1;
      setEtat((e) => (Math.abs(e.t - t) < 1e-3 && e.utile === utile ? e : { t, utile }));
      pousser();
    };
    const defile = () => {
      pousser();
      setActif(true);
      window.clearTimeout(repos.current);
      repos.current = window.setTimeout(() => setActif(false), 1100);
    };
    mesurer();
    const ro = new ResizeObserver(mesurer);
    ro.observe(document.body);
    window.addEventListener("scroll", defile, { passive: true });
    window.addEventListener("resize", mesurer);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.clearTimeout(repos.current);
      window.removeEventListener("scroll", defile);
      window.removeEventListener("resize", mesurer);
    };
  }, [cle]);

  // le rail vient d'apparaître : on lui donne tout de suite sa position
  useEffect(() => {
    relance.current();
  }, [etat.utile]);

  /** Aller à l'endroit montré par le doigt sur le rail (le milieu du curseur suit le doigt). */
  const aller = (y: number) => {
    const r = rail.current?.getBoundingClientRect();
    if (!r) return;
    const course = document.documentElement.scrollHeight - window.innerHeight;
    const libre = r.height * (1 - etat.t);
    const p = libre > 0 ? Math.min(1, Math.max(0, (y - r.top - (r.height * etat.t) / 2) / libre)) : 0;
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    if (lenis) lenis.scrollTo(p * course, { immediate: true });
    else window.scrollTo({ top: p * course, behavior: "instant" as ScrollBehavior });
  };

  if (!etat.utile) return null;
  return (
    <div
      ref={rail}
      className={`c-defile dm${actif || tient ? " on" : ""}${tient ? " tient" : ""}`}
      style={{ "--t": etat.t } as CSSProperties}
      aria-hidden="true"
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        setTient(true);
        aller(e.clientY);
      }}
      onPointerMove={(e) => tient && aller(e.clientY)}
      onPointerUp={() => setTient(false)}
      onPointerCancel={() => setTient(false)}
    >
      {Array.from({ length: BLOCS }, (_, i) => (
        <s key={`b${i}`} className="c-defile-bloc" style={{ "--i": i } as CSSProperties} />
      ))}
      {Array.from({ length: TRAITS }, (_, i) => (
        <s key={`t${i}`} className="c-defile-trait" style={{ "--i": i } as CSSProperties} />
      ))}
      {[3, 2, 1].map((g) => (
        <i key={g} className="c-defile-pouce c-defile-ombre" style={{ "--p": `var(--g${g})` } as CSSProperties} data-g={g} />
      ))}
      <i className="c-defile-pouce">
        <b ref={etiquette}>00</b>
      </i>
    </div>
  );
}
