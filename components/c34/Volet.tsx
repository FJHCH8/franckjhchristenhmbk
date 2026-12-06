"use client";

/**
 * Un chiffre en volet, comme une horloge de gare : à chaque changement, le haut de l'ancien chiffre bascule
 * vers l'avant, puis le bas du nouveau retombe à sa place.
 */
import { useState } from "react";
import "./volet.css";

export function Volet({ c }: { c: string }) {
  const [etat, setEtat] = useState({ cur: c, old: c, n: 0 });
  if (etat.cur !== c) setEtat({ cur: c, old: etat.cur, n: etat.n + 1 });
  return (
    <span className="c-volet" aria-hidden="true">
      <span className="v-haut">
        <span>{etat.cur}</span>
      </span>
      <span className="v-bas">
        <span>{etat.n ? etat.old : etat.cur}</span>
      </span>
      {etat.n ? (
        <>
          <span key={`h${etat.n}`} className="v-haut v-tombe">
            <span>{etat.old}</span>
          </span>
          <span key={`b${etat.n}`} className="v-bas v-arrive">
            <span>{etat.cur}</span>
          </span>
        </>
      ) : null}
    </span>
  );
}
