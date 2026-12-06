"use client";

/**
 * La page 404, avec l'allure du nouveau site (titres en pixels VT323, textes en Cascadia Mono, carrés, filets).
 * Teodor en lave y est toujours (il n'apparaît que sur la maintenance, la 404 et les erreurs).
 * Trois versions à comparer : ajouter ?v=1, ?v=2 ou ?v=3 à n'importe quelle adresse introuvable (?v=0 : l'ancienne).
 * 1. Terminal — la fenêtre tape la commande, l'erreur s'affiche, puis le grand « 404 ».
 * 2. Tableau des départs — un panneau de gare : les volets cherchent, puis s'arrêtent sur 404 ; destination inconnue.
 * 3. Pas de signal — de la neige d'écran en pixels, qui se calme quand Teodor arrive.
 * Les textes suivent la langue du visiteur (l'allemand par défaut).
 */
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type SyntheticEvent } from "react";
import { useTraduire } from "@/components/Locale";
import { Teodor } from "@/components/teodor/Teodor";
import { Volet } from "@/components/c34/Volet";
import "@/components/teodor/teodor.css";
import "./introuvable.css";

/** Teodor en lave orange et rouge sur la page d'erreur */
const LAVE = [255, 90, 31];

/** quand on vise un bouton, Teodor le regarde et reprend espoir */
const espoir = (ev: SyntheticEvent<HTMLElement> | null) => {
  const r = ev?.currentTarget.getBoundingClientRect();
  window.dispatchEvent(new CustomEvent("teodor-espoir", { detail: r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null }));
};

function Boutons() {
  const t = useTraduire();
  const vise = { onPointerEnter: espoir, onFocus: espoir, onPointerLeave: () => espoir(null), onBlur: () => espoir(null) };
  return (
    <div className="e4-boutons">
      <Link className="e4-bt e4-pri" href="/" {...vise}>
        <span>{t("Retour à l’accueil")}</span>
        <svg viewBox="0 0 24 24" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
          <path d="M4 11h12v2H4zm10-4h2v2h-2zm2 2h2v2h-2zm0 4h2v2h-2zm-2 2h2v2h-2zm4-4h2v2h-2z" />
        </svg>
      </Link>
      <Link className="e4-bt" href="/etoiles" {...vise}>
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

/* ---------------- 1. Terminal ---------------- */

function V1({ pret }: { pret: boolean }) {
  const t = useTraduire();
  const chemin = useChemin();
  const lignes = useMemo(() => [`$ open ${chemin}`, "error 404: not found", "$ cd ~"], [chemin]);
  const [tape, setTape] = useState(0);
  const total = lignes.reduce((n, l) => n + l.length, 0);
  useEffect(() => {
    if (!pret || tape >= total) return;
    const finLigne = lignes.reduce<number[]>((a, l) => [...a, (a.at(-1) ?? 0) + l.length], []).includes(tape);
    const id = window.setTimeout(() => setTape((n) => n + 1), tape === 0 ? 200 : finLigne ? 320 : 28 + Math.random() * 22);
    return () => window.clearTimeout(id);
  }, [pret, tape, total, lignes]);
  let reste = tape;
  const vus = lignes.map((l) => {
    const k = Math.max(0, Math.min(l.length, reste));
    reste -= l.length;
    return l.slice(0, k);
  });
  const cur = vus.findIndex((v, i) => v.length < lignes[i]!.length);
  const fini = tape >= total;
  return (
    <>
      <div className="e4-term" translate="no">
        <p className="e4-barre">
          <span>franckjhchristen.com</span>
          <span>404</span>
        </p>
        <div className="e4-ecran">
          {lignes.map((l, i) => (
            <p key={i} className={i === 1 ? "err" : undefined}>
              {vus[i]!.startsWith("$") ? <em>$</em> : null}
              <span>{vus[i]!.startsWith("$") ? vus[i]!.slice(1) : vus[i]}</span>
              {(i === cur || (fini && i === lignes.length - 1)) && pret ? <b className={`e4-curseur${fini ? " clignote" : ""}`} /> : null}
            </p>
          ))}
        </div>
      </div>
      <Teodor humeur="curieux" teinte={LAVE} lave onPret={() => undefined} />
      <div className={`e4-texte${fini ? " vu" : ""}`}>
        <Sur n="404" texte={t("Erreur étrange")} />
        <h1>{t("Cette page n’existe pas.")}</h1>
        <p className="e4-p">{t("Tout ce à quoi vous pouvez accéder se trouve sur le site.")}</p>
        <Boutons />
      </div>
    </>
  );
}

/* ---------------- 2. Tableau des départs ---------------- */

function V2({ pret }: { pret: boolean }) {
  const t = useTraduire();
  const chemin = useChemin();
  // les volets cherchent (chiffres au hasard), puis s'arrêtent un par un sur 4, 0, 4
  const [n, setN] = useState("000");
  const [arret, setArret] = useState(0);
  useEffect(() => {
    if (!pret) return;
    let k = 0;
    const id = window.setInterval(() => {
      k++;
      const fixes = Math.min(3, Math.floor(k / 6));
      setArret(fixes);
      setN([0, 1, 2].map((i) => (i < fixes ? "404"[i]! : String(Math.floor(Math.random() * 10)))).join(""));
      if (fixes >= 3) window.clearInterval(id);
    }, 130);
    return () => window.clearInterval(id);
  }, [pret]);
  const fini = arret >= 3;
  return (
    <>
      <div className="e4-tableau" translate="no">
        <p className="e4-barre">
          <span>{t("Départs")}</span>
          <span>franckjhchristen.com</span>
        </p>
        <div className="e4-ligne e4-grand">
          <small>{t("Voie")}</small>
          <b className="e4-volets">
            {[...n].map((c, i) => (
              <Volet key={i} c={c} />
            ))}
          </b>
        </div>
        <div className="e4-ligne">
          <small>{t("Destination")}</small>
          <span className="e4-dest">{chemin}</span>
        </div>
        <div className="e4-ligne">
          <small>{t("État")}</small>
          <span className={`e4-etat${fini ? " on" : ""}`}>{t(fini ? "Introuvable" : "Recherche…")}</span>
        </div>
      </div>
      <Teodor humeur="curieux" teinte={LAVE} lave onPret={() => undefined} />
      <div className={`e4-texte${fini ? " vu" : ""}`}>
        <Sur n="404" texte={t("Destination inconnue")} />
        <h1>{t("Cette page n’existe pas.")}</h1>
        <p className="e4-p">{t("Aucun train ne part vers cette adresse. Tout ce à quoi vous pouvez accéder se trouve sur le site.")}</p>
        <Boutons />
      </div>
    </>
  );
}

/* ---------------- 3. Pas de signal ---------------- */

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
      <Teodor humeur="curieux" teinte={LAVE} lave onPret={() => undefined} />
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

/* ---------------- l'ancienne (v=0) ---------------- */

function V0({ pret }: { pret: boolean }) {
  const t = useTraduire();
  return (
    <>
      <Teodor humeur="curieux" teinte={LAVE} lave onPret={() => undefined} />
      <div className="teo-texte">
        <small className="teo-bas" style={{ marginTop: 0 }}>{t("Erreur étrange")}</small>
        <h1>{t("Cette page n’existe pas.")}</h1>
        <p className="teo-question">{t("Qu’essayez-vous de faire ?")}</p>
        <p className="teo-indice">{t("Tout ce à quoi vous pouvez accéder se trouve sur le site.")}</p>
        <div>
          <Link className="teo-btn" href="/" onPointerEnter={espoir} onFocus={espoir} onPointerLeave={() => espoir(null)} onBlur={() => espoir(null)}>
            {t("Retour à l’accueil")} <em aria-hidden="true">→</em>
          </Link>
        </div>
      </div>
      {pret ? null : null}
    </>
  );
}

export function Page404() {
  const [v, setV] = useState(1);
  const [pret, setPret] = useState(false);
  useEffect(() => {
    // Teodor a sa propre ouverture : on retire celle du site, qui jouait en double en dessous
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
    const n = Number(new URLSearchParams(window.location.search).get("v"));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l'adresse n'existe que dans le navigateur
    if (n >= 0 && n <= 3 && new URLSearchParams(window.location.search).has("v")) setV(n);
    // Teodor se dessine en un peu plus d'une seconde : la page démarre ensuite
    const id = window.setTimeout(() => setPret(true), 1300);
    return () => window.clearTimeout(id);
  }, []);
  return (
    <main className={`teo-page e404 e4 e4-v${v}${pret ? " est-pret" : ""}`} style={{ "--v": v } as CSSProperties}>
      {v === 0 ? <V0 pret={pret} /> : v === 2 ? <V2 pret={pret} /> : v === 3 ? <V3 pret={pret} /> : <V1 pret={pret} />}
    </main>
  );
}
