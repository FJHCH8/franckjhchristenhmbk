"use client";

/**
 * L'œil qui avertit. À la première faute repérée (quand il reste encore des chances avant le ban) et à la
 * dernière chance, une plaque de verre noir s'ouvre au milieu de l'écran : un œil s'y ouvre (l'un des cinq de
 * Yeux.tsx ; il ne fixe ni ne suit personne), il cligne, puis se referme en un trait et la plaque repart comme
 * elle est venue.
 *
 * N'importe quelle partie du site peut l'appeler : avertir("copie", 4).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { OEIL, YEUX } from "./Yeux";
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

/** Demande l'avertissement. `reste` = le nombre de fautes encore permises avant le ban.
 *  (`oeil` : pour essayer un autre des cinq yeux, depuis le Labo) */
export function avertir(faute: Faute, reste: number, oeil?: number) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(EVT, { detail: { faute, reste, oeil } }));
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

type Avis = { faute: Faute; reste: number; n: number; oeil: number };

const DUREE = 5600;
const cl = (x: number) => Math.min(1, Math.max(0, x));

export function Vigie() {
  const [avis, setAvis] = useState<Avis | null>(null);
  const [part, setPart] = useState(false);
  const compte = useRef(0);
  useEffect(() => {
    const ecoute = (e: Event) => {
      const d = (e as CustomEvent<{ faute: Faute; reste: number; oeil?: number }>).detail;
      if (!d) return;
      compte.current += 1;
      setPart(false);
      const oeil = d.oeil !== undefined && YEUX[d.oeil] ? d.oeil : OEIL;
      setAvis({ faute: d.faute, reste: d.reste, n: compte.current, oeil });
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
    const dessine = YEUX[avis.oeil]!.anime;
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t0 = performance.now();
    // les clignements : à l'ouverture, puis une fois ; à la fin, il se ferme pour de bon
    const clins = [1900, 3600 + Math.random() * 500];
    const OUVRE = 420;
    let raf = 0;
    const image = (now: number) => {
      const t = now - t0;
      let o = calme ? 1 : 1 - Math.pow(1 - cl((t - 260) / OUVRE), 3);
      if (!calme)
        for (const c of clins) {
          const k = t - c;
          if (k > 0 && k < 90) o = Math.min(o, 1 - k / 90);
          else if (k >= 90 && k < 240) o = Math.min(o, (k - 90) / 150);
        }
      if (fermeture.current) o = Math.min(o, 1 - cl((now - fermeture.current) / 170));
      dessine(svg, o, calme ? 0 : t);
      raf = requestAnimationFrame(image);
    };
    dessine(svg, calme ? 1 : 0, 0);
    raf = requestAnimationFrame(image);
    // la fin : l'œil se ferme en un trait, le trait reste un instant, puis la plaque repart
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
    };
  }, [partir, avis.oeil]);

  useEffect(() => {
    if (!part) return;
    const id = window.setTimeout(fini, 380);
    return () => window.clearTimeout(id);
  }, [part, fini]);

  return (
    <>
      <div className={`vg-voile${part ? " part" : ""}`} aria-hidden="true" />
      <div className={`vg${part ? " part" : ""}${derniere ? " derniere" : ""}`} role="alert" data-sans-lueur="">
        <svg ref={oeil} className={`vg-oeil vg-oeil-${avis.oeil + 1}`} viewBox="-60 -30 120 60" aria-hidden="true">
          {YEUX[avis.oeil]!.dessin}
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
