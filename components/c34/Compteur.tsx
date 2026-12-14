"use client";
/**
 * Les compteurs du Pulpys Store : un nombre à volets, comme les tableaux d'affichage des gares. Quand il
 * change, chaque chiffre qui change bascule — la moitié haute de l'ancien tombe vers soi, la moitié basse du
 * nouveau se pose. Les chiffres qui ne changent pas ne bougent pas ; les volets tombent de droite à gauche.
 *
 * Il se fond dans le compteur qui le porte (le chiffre en tuile du site, lui, est Volet.tsx) : les moitiés
 * ont le fond du compteur (--vt-fond) pour se cacher l'une l'autre ; chaque compteur donne le sien.
 */
import { useState, type CSSProperties, type HTMLAttributes } from "react";
import "./compteur.css";

const BLANC = "\u00a0"; // une espace insécable : un volet vide

type Etat = { v: string; ancien: string; k: number };

export function Compteur({
  v,
  entree,
  className,
  ...reste
}: { v: string | number; entree?: boolean } & HTMLAttributes<HTMLElement>) {
  const s = String(v);
  // l'ancienne valeur se garde dans l'état, mise à jour pendant le rendu quand la nouvelle arrive (sans effet ni ref)
  const [etat, setEtat] = useState<Etat>(() => ({
    v: s,
    ancien: entree ? BLANC.repeat(s.length) : s,
    k: entree ? 1 : 0,
  }));
  let e = etat;
  if (etat.v !== s) {
    e = { v: s, ancien: etat.v, k: etat.k + 1 };
    setEtat(e);
  }
  const n = s.length;
  // alignés à droite : les unités sous les unités ; un chiffre qui apparaît vient du blanc
  const ancien = e.ancien.slice(-n).padStart(n, BLANC);
  let rang = 0;
  const cases = [...s].map((c, i) => ({ c, a: ancien[i], i }));
  // les rangs se comptent depuis la droite, seulement parmi les chiffres qui basculent
  const rangs = new Map<number, number>();
  for (let i = n - 1; i >= 0; i--)
    if (e.k && cases[i].a !== cases[i].c) rangs.set(i, rang++);
  return (
    <b className={["vt", className].filter(Boolean).join(" ")} {...reste}>
      <span className="vt-v" aria-hidden="true">
        {cases.map(({ c, a, i }) => {
          const r = rangs.get(i);
          if (r === undefined)
            return (
              <span key={i} className="vt-c">
                {c}
              </span>
            );
          return (
            <span
              key={`${i}.${e.k}`}
              className="vt-c vt-bascule"
              style={{ "--vt-r": r } as CSSProperties}
            >
              <span className="vt-m">{c}</span>
              <span className="vt-h">{c}</span>
              <span className="vt-b">{a}</span>
              <span className="vt-h vt-tombe">{a}</span>
              <span className="vt-b vt-pose">{c}</span>
            </span>
          );
        })}
      </span>
      {/* ce que lit un lecteur d'écran : le nombre entier, une fois */}
      <span className="vt-lu">{s}</span>
    </b>
  );
}
