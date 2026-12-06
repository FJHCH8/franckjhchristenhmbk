"use client";

/**
 * La barre de défilement du site : un rail fin à droite, un curseur carré blanc, et une étiquette
 * qui donne l'endroit où l'on est (en %). Elle apparaît quand on défile, s'efface au repos,
 * et se tient au doigt ou à la souris (on la tire pour aller plus vite).
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";

type Lenis = { scrollTo: (y: number, o?: { immediate?: boolean }) => void };

export function Defile({ cle }: { cle: unknown }) {
  const rail = useRef<HTMLDivElement>(null);
  const [etat, setEtat] = useState({ p: 0, t: 0.2, utile: false });
  const [actif, setActif] = useState(false);
  const [tient, setTient] = useState(false);
  const repos = useRef(0);

  useEffect(() => {
    let raf = 0;
    const lire = () => {
      raf = 0;
      const H = document.documentElement.scrollHeight;
      const h = window.innerHeight;
      const course = H - h;
      setEtat({ p: course > 0 ? Math.min(1, Math.max(0, window.scrollY / course)) : 0, t: Math.min(1, Math.max(0.08, h / H)), utile: course > h * 0.1 });
    };
    const defile = () => {
      if (!raf) raf = requestAnimationFrame(lire);
      setActif(true);
      window.clearTimeout(repos.current);
      repos.current = window.setTimeout(() => setActif(false), 1100);
    };
    lire();
    const ro = new ResizeObserver(() => (raf ||= requestAnimationFrame(lire)));
    ro.observe(document.body);
    window.addEventListener("scroll", defile, { passive: true });
    window.addEventListener("resize", defile);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.clearTimeout(repos.current);
      window.removeEventListener("scroll", defile);
      window.removeEventListener("resize", defile);
    };
  }, [cle]);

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
      className={`c-defile${actif || tient ? " on" : ""}${tient ? " tient" : ""}`}
      style={{ "--p": etat.p, "--t": etat.t } as CSSProperties}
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
      <i className="c-defile-pouce">
        <b>{String(Math.round(etat.p * 100)).padStart(2, "0")}</b>
      </i>
    </div>
  );
}
