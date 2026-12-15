"use client";

/**
 * Le chargement PS2 plein écran : tant qu'une page n'est pas complètement chargée (une photo visible encore en
 * route), un fond noir la cache et l'anneau PS2 y tourne, en bleu. Quand tout est là, les ronds passent en fondu
 * au blanc, puis le fond noir s'efface sur la page chargée.
 * Il se pose à l'ouverture d'une page et à chaque changement de page (événement « fjhc-page », components/c34).
 * Une photo déjà en cache ne le fait jamais apparaître (petit délai avant de regarder). Sous l'intro du logo :
 * si la page est prête avant la fin de l'intro, on ne le voit pas.
 */
import { useEffect, useRef, useState } from "react";
import { AnneauPS2 } from "@/components/AnneauPS2";
import "./chargement-ps2.css";

/** Le bleu du chargement et le blanc de la fin. */
const BLEU: [number, number, number] = [58, 112, 255];
const BLANC: [number, number, number] = [255, 255, 255];
/** Délai avant de regarder (ms) : une page déjà en cache passe sans chargement. */
const GRACE = 320;
/** Le passage du bleu au blanc, puis le fondu vers la page (ms ; chargement-ps2.css). */
const VERS_BLANC = 650;
const FONDU = 700;
/** Au-delà, la page s'ouvre quand même (une photo qui ne vient jamais ne bloque pas le site). */
const MAX = 20000;

/** Une photo visible à l'écran qui n'a pas fini de charger. */
function enAttente() {
  if (document.documentElement.classList.contains("nav-lent")) return true;
  const h = window.innerHeight;
  const w = window.innerWidth;
  for (const img of Array.from(document.images)) {
    if (img.complete || img.closest(".cps2")) continue;
    const r = img.getBoundingClientRect();
    if (r.width > 40 && r.height > 20 && r.bottom > 0 && r.top < h && r.right > 0 && r.left < w) return true;
  }
  return false;
}

const rgb = (c: number[]) => `rgb(${c.map((x) => Math.round(x)).join(",")})`;

export function ChargementPS2() {
  const [etat, setEtat] = useState<"" | "charge" | "fini" | "part">("");
  const teinte = useRef(rgb(BLEU));

  useEffect(() => {
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ids: number[] = [];
    let raf = 0;
    let actif = false;
    const vider = () => {
      ids.forEach((x) => window.clearTimeout(x));
      ids = [];
      window.cancelAnimationFrame(raf);
    };
    const plus = (f: () => void, ms: number) => ids.push(window.setTimeout(f, ms));

    // tout est là : les ronds passent au blanc, puis le noir s'efface sur la page
    const finir = () => {
      setEtat("fini");
      const t0 = performance.now();
      const pas = (n: number) => {
        const k = calme ? 1 : Math.min(1, (n - t0) / VERS_BLANC);
        teinte.current = rgb(BLEU.map((b, i) => b + (BLANC[i]! - b) * k));
        if (k < 1) raf = window.requestAnimationFrame(pas);
      };
      raf = window.requestAnimationFrame(pas);
      plus(() => setEtat("part"), calme ? 0 : VERS_BLANC + 120);
      plus(() => {
        actif = false;
        setEtat("");
      }, calme ? 60 : VERS_BLANC + 120 + FONDU);
    };

    // tant que ça charge : on regarde toutes les 250 ms (deux fois de suite « prêt » pour être sûr)
    const suivre = (debut: number, prets: number) => {
      const encore = enAttente();
      if (!encore && prets >= 1) return finir();
      if (performance.now() - debut > MAX) return finir();
      plus(() => suivre(debut, encore ? 0 : prets + 1), 250);
    };

    const regarder = () => {
      if (actif) return;
      vider();
      plus(() => {
        if (!enAttente()) return;
        actif = true;
        teinte.current = rgb(BLEU);
        setEtat("charge");
        suivre(performance.now(), 0);
      }, GRACE);
    };

    regarder();
    window.addEventListener("fjhc-page", regarder);
    // un chargement entre deux pages qui traîne (html.nav-lent, posé ailleurs sur le site)
    const obs = new MutationObserver(() => document.documentElement.classList.contains("nav-lent") && regarder());
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      vider();
      obs.disconnect();
      window.removeEventListener("fjhc-page", regarder);
    };
  }, []);

  if (!etat) return null;
  return (
    <div className={`cps2 ${etat}`} role="status" aria-label="Chargement">
      <AnneauPS2 taille={96} teinte={teinte} />
    </div>
  );
}

/** À appeler après un changement de page sur place : le chargement regarde si la nouvelle page est prête. */
export const pageChangee = () => window.dispatchEvent(new Event("fjhc-page"));
