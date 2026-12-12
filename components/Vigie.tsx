"use client";

/**
 * L'œil qui avertit. À la première faute repérée (quand il reste encore des chances avant le ban) et à la
 * dernière chance, une plaque de verre noir s'ouvre au milieu de l'écran : un œil rouge s'y ouvre, sa pupille
 * cherche, se pose sur vous (elle suit le doigt ou la souris), il cligne, puis se referme en un trait rouge
 * et la plaque repart comme elle est venue.
 *
 * N'importe quelle partie du site peut l'appeler : avertir("copie", 4).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import "@/app/vigie.css";

export type Faute = "suspect" | "clics" | "copie" | "espion";

const EVT = "fjhc-oeil";
const MOTIFS: Record<Faute, string> = {
  suspect: "Action interdite repérée.",
  clics: "Tapes répétées repérées.",
  copie: "Copie de texte repérée.",
  espion: "Vous cherchez des pages qui n'existent pas.",
};
const CODES: Record<Faute, string> = { suspect: "ACT", clics: "TAP", copie: "CPY", espion: "ESP" };

/** Demande l'avertissement. `reste` = le nombre de fautes encore permises avant le ban. */
export function avertir(faute: Faute, reste: number) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(EVT, { detail: { faute, reste } }));
}

/** Faut-il avertir ? À la première faute de chaque sorte (une fois par visite) et à la dernière chance. */
export function premiereFois(faute: Faute, reste: number) {
  if (reste === 1) return true;
  try {
    const cle = `fjhc-oeil-${faute}`;
    if (sessionStorage.getItem(cle)) return false;
    sessionStorage.setItem(cle, "1");
  } catch {}
  return true;
}

type Avis = { faute: Faute; reste: number; n: number };

const DUREE = 5600;
const cl = (x: number) => Math.min(1, Math.max(0, x));

export function Vigie() {
  const [avis, setAvis] = useState<Avis | null>(null);
  const [part, setPart] = useState(false);
  const compte = useRef(0);
  useEffect(() => {
    const ecoute = (e: Event) => {
      const d = (e as CustomEvent<{ faute: Faute; reste: number }>).detail;
      if (!d) return;
      compte.current += 1;
      setPart(false);
      setAvis({ faute: d.faute, reste: d.reste, n: compte.current });
    };
    window.addEventListener(EVT, ecoute);
    return () => window.removeEventListener(EVT, ecoute);
  }, []);
  const partir = useCallback(() => setPart(true), []);
  const fini = useCallback(() => setAvis(null), []);
  if (!avis) return null;
  return <Plaque key={avis.n} avis={avis} part={part} partir={partir} fini={fini} />;
}

function Plaque({ avis, part, partir, fini }: { avis: Avis; part: boolean; partir: () => void; fini: () => void }) {
  const oeil = useRef<SVGSVGElement>(null);
  const fermeture = useRef(0);
  const derniere = avis.reste <= 1;

  useEffect(() => {
    const svg = oeil.current;
    if (!svg) return;
    const haut = svg.querySelector<SVGPathElement>(".vg-haut")!;
    const bas = svg.querySelector<SVGPathElement>(".vg-bas")!;
    const forme = svg.querySelector<SVGPathElement>(".vg-forme")!;
    const pupille = svg.querySelector<SVGGElement>(".vg-pupille")!;
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const L = 34;
    // l'ouverture des paupières : 0 = un trait, 1 = grand ouvert
    const paupieres = (o: number) => {
      const h = 24 * o;
      const d1 = `M ${-L} 0 Q 0 ${-h * 2} ${L} 0`;
      const d2 = `M ${-L} 0 Q 0 ${h * 2} ${L} 0`;
      haut.setAttribute("d", d1);
      bas.setAttribute("d", d2);
      forme.setAttribute("d", `M ${-L} 0 Q 0 ${-h * 2} ${L} 0 Q 0 ${h * 2} ${-L} 0 Z`);
      pupille.style.opacity = String(cl((o - 0.12) / 0.3));
    };
    // le regard : des sauts brefs vers un point, puis il se pose ; il suit le doigt ou la souris s'il y en a
    let px = 0, py = 0, cx = 0, cy = 0;
    let vers = 0;
    let doigt: { x: number; y: number; t: number } | null = null;
    const suit = (e: PointerEvent) => (doigt = { x: e.clientX, y: e.clientY, t: performance.now() });
    window.addEventListener("pointermove", suit, { passive: true });
    window.addEventListener("pointerdown", suit, { passive: true });
    const t0 = performance.now();
    // les clignements : à l'ouverture, puis de temps en temps ; à la fin, il se ferme pour de bon
    const clins = [1900, 3500 + Math.random() * 600];
    const OUVRE = 420;
    let raf = 0;
    const image = (now: number) => {
      const t = now - t0;
      let o = calme ? 1 : 1 - Math.pow(1 - cl((t - 260) / OUVRE), 3);
      for (const c of clins) {
        const k = t - c;
        if (k > 0 && k < 90) o = Math.min(o, 1 - k / 90);
        else if (k >= 90 && k < 240) o = Math.min(o, (k - 90) / 150);
      }
      if (fermeture.current) o = Math.min(o, 1 - cl((now - fermeture.current) / 170));
      paupieres(o);
      if (doigt && now - doigt.t < 1600) {
        const r = svg.getBoundingClientRect();
        const dx = doigt.x - (r.left + r.width / 2), dy = doigt.y - (r.top + r.height / 2);
        const n = Math.hypot(dx, dy) || 1;
        const f = Math.min(1, n / 160);
        cx = (dx / n) * 15 * f;
        cy = (dy / n) * 7 * f;
      } else if (now > vers) {
        // il cherche : un coup d'œil ailleurs, puis il revient sur vous (le centre)
        const ailleurs = Math.random() < 0.62;
        const a = Math.random() * Math.PI * 2;
        cx = ailleurs ? Math.cos(a) * (9 + Math.random() * 7) : 0;
        cy = ailleurs ? Math.sin(a) * (3 + Math.random() * 4) : 0;
        vers = now + (ailleurs ? 420 + Math.random() * 520 : 700 + Math.random() * 600);
      }
      // un saut d'œil : vif, sans dépasser (amorti, jamais de rebond)
      const k = calme ? 1 : 0.32;
      px += (cx - px) * k;
      py += (cy - py) * k;
      pupille.setAttribute("transform", `translate(${px.toFixed(2)} ${py.toFixed(2)})`);
      raf = requestAnimationFrame(image);
    };
    paupieres(calme ? 1 : 0);
    raf = requestAnimationFrame(image);
    // la fin : l'œil se ferme en un trait rouge, le trait reste un instant, puis la plaque repart
    const fermer = () => {
      if (fermeture.current) return;
      fermeture.current = performance.now();
      window.setTimeout(partir, 520);
    };
    const id = window.setTimeout(fermer, DUREE);
    const plaque = svg.closest(".vg");
    plaque?.addEventListener("click", fermer);
    return () => {
      plaque?.removeEventListener("click", fermer);
      cancelAnimationFrame(raf);
      window.clearTimeout(id);
      window.removeEventListener("pointermove", suit);
      window.removeEventListener("pointerdown", suit);
    };
  }, [partir]);

  useEffect(() => {
    if (!part) return;
    const id = window.setTimeout(fini, 380);
    return () => window.clearTimeout(id);
  }, [part, fini]);

  return (
    <>
      <div className={`vg-voile${part ? " part" : ""}`} aria-hidden="true" />
      <div className={`vg${part ? " part" : ""}${derniere ? " derniere" : ""}`} role="alert" data-sans-lueur="">
        <svg ref={oeil} className="vg-oeil" viewBox="-60 -30 120 60" aria-hidden="true">
          <defs>
            <clipPath id="vg-dedans">
              <path className="vg-forme" d="M -34 0 Q 0 0 34 0 Q 0 0 -34 0 Z" />
            </clipPath>
          </defs>
          <line className="vg-trait" x1="-56" y1="0" x2="-34" y2="0" />
          <line className="vg-trait" x1="34" y1="0" x2="56" y2="0" />
          <g clipPath="url(#vg-dedans)">
            <g className="vg-pupille">
              <circle r="11" className="vg-iris" />
              <circle r="5.2" className="vg-point" />
              <circle r="1.8" cx="-3.4" cy="-3.6" className="vg-reflet" />
            </g>
          </g>
          <path className="vg-haut" d="M -34 0 Q 0 0 34 0" />
          <path className="vg-bas" d="M -34 0 Q 0 0 34 0" />
        </svg>
        <b className="vg-titre">{derniere ? "Dernier avertissement" : "Avertissement"}</b>
        <p className="vg-motif">{MOTIFS[avis.faute]}</p>
        <p className="vg-suite">{derniere ? "Encore une fois et l'accès au site vous sera retiré." : "Si cela continue, l'accès au site vous sera retiré."}</p>
        <em className="vg-code">
          ZCZC-AVT-{CODES[avis.faute]}-{String(Math.max(0, avis.reste)).padStart(2, "0")}
        </em>
      </div>
    </>
  );
}
