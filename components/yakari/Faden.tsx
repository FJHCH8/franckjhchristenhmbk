"use client";

/**
 * Le fil de Yakari : une ligne qui relie toutes les étoiles d'une page ([data-noeud]).
 * En faisant défiler, on la tire ; chaque étoile atteinte s'allume (classe « on » sur son parent).
 */
import { useEffect, useRef, useState, type ReactNode } from "react";

export function Faden({ children, className }: { children: ReactNode; className?: string }) {
  const racine = useRef<HTMLDivElement>(null);
  const trace = useRef<SVGPathElement>(null);
  const lueur = useRef<SVGPathElement>(null);
  const tete = useRef<SVGGElement>(null);
  const [d, setD] = useState("");
  const [taille, setTaille] = useState({ w: 390, h: 2000 });

  useEffect(() => {
    const r = racine.current;
    if (!r) return;
    const calcule = () => {
      const base = r.getBoundingClientRect();
      const pts = [...r.querySelectorAll<HTMLElement>("[data-noeud]")].map((el) => {
        const b = el.getBoundingClientRect();
        return [b.left + b.width / 2 - base.left, b.top + b.height / 2 - base.top] as [number, number];
      });
      if (pts.length < 2) return;
      let chemin = `M${pts[0]![0].toFixed(1)} ${pts[0]![1].toFixed(1)}`;
      for (let k = 1; k < pts.length; k++) {
        const [x0, y0] = pts[k - 1]!;
        const [x1, y1] = pts[k]!;
        const dy = y1 - y0;
        chemin += ` C${x0.toFixed(1)} ${(y0 + dy * 0.55).toFixed(1)} ${x1.toFixed(1)} ${(y1 - dy * 0.55).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
      }
      setTaille({ w: r.clientWidth, h: r.scrollHeight });
      setD(chemin);
    };
    calcule();
    const ro = new ResizeObserver(calcule);
    ro.observe(r);
    document.fonts?.ready.then(calcule).catch(() => {});
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const r = racine.current;
    const p = trace.current;
    if (!r || !p || !d) return;
    const longueur = p.getTotalLength();
    const N = 500;
    const table: number[] = [];
    for (let k = 0; k <= N; k++) table.push(p.getPointAtLength((longueur * k) / N).y);
    const noeuds = [...r.querySelectorAll<HTMLElement>("[data-noeud]")];
    let actuel = 0;
    let frame = 0;
    let avant = performance.now();
    const pas = (now: number) => {
      frame = requestAnimationFrame(pas);
      const dt = Math.min(0.05, (now - avant) / 1000);
      avant = now;
      const haut = r.getBoundingClientRect().top;
      const y = window.innerHeight * 0.62 - haut;
      let lo = 0;
      let hi = N;
      while (lo < hi) {
        const m = (lo + hi) >> 1;
        if (table[m]! < y) lo = m + 1;
        else hi = m;
      }
      actuel += (lo / N - actuel) * (1 - Math.exp(-dt * 7));
      p.style.strokeDashoffset = String(1 - actuel);
      if (lueur.current) lueur.current.style.strokeDashoffset = String(1 - actuel);
      const pt = p.getPointAtLength(actuel * longueur);
      tete.current?.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      noeuds.forEach((n) => {
        const b = n.getBoundingClientRect();
        n.parentElement?.classList.toggle("on", b.top + b.height / 2 - haut <= pt.y + 4);
      });
    };
    frame = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(frame);
  }, [d]);

  return (
    <div className={["yk-faden", className].filter(Boolean).join(" ")} ref={racine}>
      <svg className="yk-faden-svg" width={taille.w} height={taille.h} viewBox={`0 0 ${taille.w} ${taille.h}`} aria-hidden="true">
        <defs>
          <radialGradient id="yk-tete">
            <stop offset="0" stopColor="#fff" />
            <stop offset=".35" stopColor="#cfd8ff" stopOpacity=".6" />
            <stop offset="1" stopColor="#3550ff" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={d} className="yk-guide" />
        <path ref={lueur} d={d} pathLength={1} className="yk-lueur" />
        <path ref={trace} d={d} pathLength={1} className="yk-trait" />
        <g ref={tete}>
          <circle r="22" fill="url(#yk-tete)" />
          <circle r="3.2" fill="#fff" />
        </g>
      </svg>
      {children}
    </div>
  );
}

/** Une étoile du fil (à poser dans une section) */
export function Etoile({ cote = "d", haut = "12%" }: { cote?: "g" | "d" | "c"; haut?: string }) {
  const left = cote === "g" ? "18%" : cote === "c" ? "50%" : "82%";
  return (
    <i data-noeud className="yk-etoile" style={{ left, top: haut }}>
      <b />
    </i>
  );
}
