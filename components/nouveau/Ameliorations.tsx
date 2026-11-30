"use client";

/**
 * Les améliorations utiles d'Odyssée (choisies par Franck dans le Labo) :
 * barre du bas en verre (109), barre du haut qui se cache (134), retour en haut (132),
 * onde au toucher (44), annonces de Teodor (34/112), apparitions en fondu et en cascade (113/116).
 * Le changement de page en cercle (219) et le squelette (37) sont dans le CSS et dans Nouveau.
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Icone, type NomIcone } from "@/components/Icone";
import "@/components/labo/labo.css";
import "./ameliore.css";

type Vue = "accueil" | "bienvenue" | "qui" | "projets";
const ONGLETS: { id: Vue; nom: string; icone: NomIcone }[] = [
  { id: "accueil", nom: "Étoiles", icone: "star" },
  { id: "bienvenue", nom: "Bienvenue", icone: "home" },
  { id: "qui", nom: "Qui suis-je", icone: "person" },
  { id: "projets", nom: "Projets", icone: "folder" },
];
const OUVERTURE = new Date("2026-12-01T00:00:00+01:00").getTime();

type Annonce = { id: number; titre: string; texte: string; icone: NomIcone };

export function Ameliorations({ vue, aller, pret, onMenu }: { vue: Vue; aller: (v: Vue) => void; pret: boolean; onMenu?: () => void }) {
  const [defile, setDefile] = useState(0);
  const [annonces, setAnnonces] = useState<Annonce[]>([]);
  const n = useRef(0);

  // la barre du haut se cache en descendant, revient en remontant ; l'anneau suit la lecture
  useEffect(() => {
    let der = window.scrollY;
    let raf = 0;
    const maj = () => {
      raf = 0;
      const y = window.scrollY;
      const tete = document.querySelector(".n-tete");
      if (y > der + 4 && y > 140) tete?.classList.add("n-cachee");
      else if (y < der - 4 || y < 60) tete?.classList.remove("n-cachee");
      der = y;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setDefile(h > 0 ? y / h : 0);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(maj);
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // onde au toucher sur les boutons et les liens
  useEffect(() => {
    const f = (e: PointerEvent) => {
      const t = (e.target as HTMLElement | null)?.closest<HTMLElement>(".n-ameliore button, .n-ameliore a");
      if (!t || t.closest(".pano-piste, .n-sans-onde")) return;
      const r = t.getBoundingClientRect();
      const o = document.createElement("i");
      o.className = "n-onde";
      o.style.left = `${e.clientX - r.left}px`;
      o.style.top = `${e.clientY - r.top}px`;
      if (getComputedStyle(t).position === "static") t.style.position = "relative";
      if (!t.style.overflow) t.style.overflow = "hidden";
      t.appendChild(o);
      window.setTimeout(() => o.remove(), 650);
    };
    document.addEventListener("pointerdown", f);
    return () => document.removeEventListener("pointerdown", f);
  }, []);

  // apparitions : chaque section entre en fondu, ses éléments en cascade
  useEffect(() => {
    if (!pret) return;
    const secs = [...document.querySelectorAll<HTMLElement>(".n-ameliore .n-scene > .n-sec, .n-ameliore .n-scene > .n-page, .n-ameliore .n-scene > .n-pied")];
    secs.forEach((s) => s.classList.add("n-apparait"));
    const io = new IntersectionObserver(
      (l) =>
        l.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("n-vu");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    );
    secs.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, [vue, pret]);

  // annonces de Teodor, une fois par visite
  useEffect(() => {
    if (!pret) return;
    let deja = false;
    try {
      deja = window.sessionStorage.getItem("n-annonces") === "1";
      window.sessionStorage.setItem("n-annonces", "1");
    } catch {}
    if (deja) return;
    const annoncer = (a: Omit<Annonce, "id">) => {
      const id = ++n.current;
      setAnnonces((l) => [...l.slice(-1), { id, ...a }]);
      window.setTimeout(() => setAnnonces((l) => l.filter((x) => x.id !== id)), 5200);
    };
    const j = Math.ceil((OUVERTURE - Date.now()) / 864e5);
    const ids = [
      window.setTimeout(() => annoncer({ titre: "Teodor", texte: "Bienvenue dans Odyssée.", icone: "egg_alt" }), 900),
      j > 0 ? window.setTimeout(() => annoncer({ titre: "Endurreisen", texte: j === 1 ? "Ouverture demain." : `Ouverture dans ${j} jours.`, icone: "calendar_today" }), 2600) : 0,
    ];
    return () => ids.forEach((i) => window.clearTimeout(i));
  }, [pret]);

  const actif = ONGLETS.findIndex((o) => o.id === vue);
  const C = 2 * Math.PI * 20;
  return (
    <>
      <div className="n-annonces" aria-live="polite">
        {annonces.map((a, k) => (
          <div key={a.id} className="lg lg-notif n-annonce" style={{ "--k": annonces.length - 1 - k } as CSSProperties}>
            <span className="ic">
              <Icone nom={a.icone} />
            </span>
            <span>
              <b>{a.titre}</b>
              <small>{a.texte}</small>
            </span>
            <em>maintenant</em>
          </div>
        ))}
      </div>

      <button type="button" className={`lb-rh-btn n-haut${defile > 0.08 ? " on" : ""}`} onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Remonter">
        <svg viewBox="0 0 48 48">
          <circle cx="24" cy="24" r="20" className="f" />
          <circle cx="24" cy="24" r="20" className="p" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - defile) }} />
        </svg>
        <span>↑</span>
      </button>

      <nav className="lg lg-onglets n-verre-bas" style={{ "--i": actif, "--n": ONGLETS.length + (onMenu ? 1 : 0) } as CSSProperties} aria-label="Navigation">
        <i className="lg-goutte" />
        {ONGLETS.map((o) => (
          <button key={o.id} type="button" className={o.id === vue ? "on" : ""} onClick={() => aller(o.id)} aria-current={o.id === vue ? "page" : undefined}>
            <Icone nom={o.icone} />
            <span>{o.nom}</span>
          </button>
        ))}
        {onMenu ? (
          <button type="button" className="n-verre-menu" onClick={onMenu}>
            <Icone nom="star" />
            <span>Menu</span>
          </button>
        ) : null}
      </nav>
    </>
  );
}

/** 37 · le squelette pendant que les étoiles arrivent. */
export function Squelettes() {
  return (
    <div className="n-squelettes" aria-label="Chargement">
      {[0, 1, 2].map((k) => (
        <div key={k} className="lb-squelette charge n-squelette">
          <span className="photo" />
          <span className="lignes">
            <i />
            <i />
            <i />
          </span>
        </div>
      ))}
    </div>
  );
}
