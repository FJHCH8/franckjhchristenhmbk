"use client";

/**
 * La page 404, avec l'allure du nouveau site (titres en pixels VT323, textes en Cascadia Mono, carrés, filets).
 * Le panneau d'avertissement FJHC y est, dans un écran cathodique (comme sur toutes les pages d'erreur).
 * « Pas de signal » : de la neige d'écran en pixels, qui se calme quand le panneau s'allume.
 * Les textes suivent la langue du visiteur (l'allemand par défaut).
 */
import { PiedLogo } from "@/components/LogoFjhc";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useTraduire } from "@/components/Locale";
import { EcranDanger } from "@/components/PanneauDanger";
import "@/components/teodor/teodor.css";
import "./introuvable.css";

function Boutons() {
  const t = useTraduire();
  return (
    <div className="e4-boutons">
      <Link className="e4-bt e4-pri" href="/">
        <span>{t("Retour à l’accueil")}</span>
        <svg viewBox="0 0 24 24" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M4 11h12v2H4zm10-4h2v2h-2zm2 2h2v2h-2zm0 4h2v2h-2zm-2 2h2v2h-2zm4-4h2v2h-2z" />
        </svg>
      </Link>
      <Link className="e4-bt" href="/etoiles">
        <span>{t("Voir la constellation")}</span>
      </Link>
    </div>
  );
}

/** Le surtitre des mentions légales : numéro dans un carré blanc, nom espacé, filet. */
function Sur({ n, texte }: { n: string; texte: string }) {
  return (
    <p className="e4-sur">
      <b>{n}</b>
      <span>{texte}</span>
    </p>
  );
}

function useChemin() {
  const [chemin, setChemin] = useState("/seite");
  useEffect(() => {
    const p = decodeURIComponent(window.location.pathname || "/");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l'adresse n'existe que dans le navigateur
    setChemin(p.length > 24 ? `${p.slice(0, 23)}…` : p);
  }, []);
  return chemin;
}


/* ---------------- Pas de signal ---------------- */

function Neige({ calme }: { calme: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const x = c.getContext("2d")!;
    const W = 96;
    const H = 160;
    c.width = W;
    c.height = H;
    const im = x.createImageData(W, H);
    let raf = 0;
    let derniere = 0;
    const lent = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pas = (now: number) => {
      raf = requestAnimationFrame(pas);
      if (now - derniere < 70) return;
      derniere = now;
      for (let i = 0; i < W * H; i++) {
        const v = Math.random() < 0.5 ? 0 : 200 + Math.random() * 55;
        im.data[i * 4] = v;
        im.data[i * 4 + 1] = v;
        im.data[i * 4 + 2] = v;
        im.data[i * 4 + 3] = 255;
      }
      x.putImageData(im, 0, 0);
      if (lent) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className={`e4-neige${calme ? " calme" : ""}`} aria-hidden="true" />;
}

function V3({ pret }: { pret: boolean }) {
  const t = useTraduire();
  const chemin = useChemin();
  return (
    <>
      <Neige calme={pret} />
      <p className="e4-mire" translate="no">
        <span>CH 404</span>
        <span className="e4-rec">● {t("Pas de signal")}</span>
      </p>
      <EcranDanger className="e4-panneau" />
      <div className={`e4-texte${pret ? " vu" : ""}`}>
        <Sur n="404" texte={t("Pas de signal")} />
        <h1>{t("Cette page n’existe pas.")}</h1>
        <p className="e4-p">
          <span className="e4-chemin" translate="no">{chemin}</span> {t("ne répond pas. Tout ce à quoi vous pouvez accéder se trouve sur le site.")}
        </p>
        <Boutons />
      </div>
    </>
  );
}


export function Page404() {
  const [pret, setPret] = useState(false);
  useEffect(() => {
    // la page a sa propre ouverture : on retire celle du site, qui jouait en double en dessous
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    // le panneau s'allume et son signe se trace : la page démarre ensuite
    const id = window.setTimeout(() => setPret(true), 1300);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <main className={`teo-page e404 e4 e4-v3${pret ? " est-pret" : ""}`}>
      <V3 pret={pret} />
      <PiedLogo />
    </main>
  );
}
