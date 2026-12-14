"use client";

/**
 * Les essais des plaques du Pulpys Store (/test/plaques) : les sigles et les logos unicolores,
 * avec chacune des quatre apparitions, pour choisir. Toucher une plaque la rejoue ;
 * chaque planche se joue quand elle arrive à l'écran.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ARTICLES } from "./Boutique";
import { ORDRE_ARTICLES, siglesDe } from "./Livraison";
import { Plaque, type AnimPlaque, type ModePlaque } from "./Plaque";
import "./plaques-essai.css";

const SIGLES = siglesDe(ARTICLES);
const NOMS = Object.fromEntries(ARTICLES.map((a) => [a.id, a.nom]));
const ANIMS: { id: AnimPlaque; nom: string; dit: string }[] = [
  { id: "trace", nom: "A · Tracé", dit: "Le contour se dessine, la forme se remplit, des raies rouges la balaient." },
  { id: "barres", nom: "B · Barres", dit: "Cinq barres obliques entrent une à une et découvrent la forme en filant." },
  { id: "echo", nom: "C · Écho", dit: "La forme se retourne, se remplit, deux échos rouges glissent derrière elle." },
  { id: "balaye", nom: "D · Balayage", dit: "La forme se lève, dorée, refroidit, une bande de lumière la traverse." },
];

function Case({ id, mode, anim, k, rouge }: { id: string; mode: ModePlaque; anim: AnimPlaque; k: number; rouge?: boolean }) {
  const [n, setN] = useState(0);
  return (
    <button type="button" className="pe-case" onClick={() => setN((v) => v + 1)} aria-label={`${SIGLES[id]} · ${NOMS[id]}`}>
      <span className="pe-cadre">
        <Plaque key={n} sigle={SIGLES[id] ?? ""} logo={id} mode={mode} anim={anim} style={{ "--pl-d": `${n ? 0.05 : 0.2 + k * 0.08}s`, ...(rouge ? { "--pl-c": "#ff3b30" } : {}) } as CSSProperties} />
      </span>
      <b>{SIGLES[id]}</b>
      <small>{NOMS[id]}</small>
    </button>
  );
}

/** une planche : elle se monte (et donc se joue) quand elle arrive à l'écran ; « Rejouer » la remonte */
function Planche({ titre, dit, mode, anim, rouge }: { titre: string; dit: string; mode: ModePlaque; anim: AnimPlaque; rouge?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [vu, setVu] = useState(false);
  const [tour, setTour] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e?.isIntersecting && (setVu(true), io.disconnect()), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section ref={ref} className="pe-planche">
      <header>
        <h2>{titre}</h2>
        <button type="button" onClick={() => setTour((v) => v + 1)}>
          Rejouer
        </button>
      </header>
      <p>{dit}</p>
      <div className="pe-grille" key={tour}>
        {vu ? ORDRE_ARTICLES.map((id, k) => <Case key={id} id={id} mode={mode} anim={anim} k={k} rouge={rouge} />) : null}
      </div>
    </section>
  );
}

export function PlaquesEssai() {
  return (
    <main className="pe">
      <h1>Plaques du Pulpys Store</h1>
      <p className="pe-intro">
        Les sigles : les initiales des deux mots qui comptent ; deux articles sur le même sigle sont numérotés (AP1, AP2).
        Les logos : une seule couleur, des pièces séparées par un vide. Toucher une plaque la rejoue.
      </p>
      {ANIMS.map((a) => (
        <Planche key={`s-${a.id}`} titre={`Sigles · ${a.nom}`} dit={a.dit} mode="sigle" anim={a.id} />
      ))}
      {ANIMS.map((a) => (
        <Planche key={`l-${a.id}`} titre={`Logos · ${a.nom}`} dit={a.dit} mode="logo" anim={a.id} />
      ))}
      <Planche titre="Logos rouges · A · Tracé" dit="Les mêmes logos, dans le rouge de la boutique." mode="logo" anim="trace" rouge />
    </main>
  );
}
