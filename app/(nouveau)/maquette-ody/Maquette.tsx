"use client";

import { useEffect } from "react";
import { Logo } from "@/components/Logo";
import { LogoOdyssee } from "@/components/LogoOdyssee";
import { MatriceNom } from "@/components/MatriceNom";
import "./maquette.css";

function Coins() {
  return (
    <>
      <i className="m-coin hg" />
      <i className="m-coin hd" />
      <i className="m-coin bg" />
      <i className="m-coin bd" />
    </>
  );
}

function Tete({ actif }: { actif: string }) {
  return (
    <header className="m-tete">
      <div className="m-barre">
        <span className="m-logos">
          <Logo />
          <i />
          <LogoOdyssee />
        </span>
        <span className="m-outils">
          <span className="m-heure">19:05</span>
          <span className="m-rond">⌕</span>
          <span className="m-rond">⚙</span>
        </span>
      </div>
      <nav className="m-pivot">
        {[["accueil", "startseite"], ["qui", "wer bin ich"], ["projets", "projekte"]].map(([id, nom]) => (
          <span key={id} className={id === actif ? "on" : ""}>{nom}</span>
        ))}
      </nav>
    </header>
  );
}

function Ligne({ n, titre, sous }: { n: string; titre: string; sous: string }) {
  return (
    <div className="m-ligne">
      <span className="m-num">{n}</span>
      <span className="m-ligne-texte">
        <b>{titre}</b>
        <small>{sous}</small>
      </span>
      <span className="m-fleche">›</span>
    </div>
  );
}

function Suivant({ nom }: { nom: string }) {
  return (
    <div className="m-suivant">
      <Coins />
      <small>{"// WEITER"}</small>
      <b>{nom}</b>
      <span className="m-fleche">→</span>
    </div>
  );
}

function Pied() {
  return (
    <footer className="m-pied">
      <div className="m-matrice"><MatriceNom /></div>
      <small>© FRANCK J.H. CHRISTEN H.M.B.K. · ODYSSÉE 0.3</small>
    </footer>
  );
}

function Accueil() {
  return (
    <>
      <section className="m-hero">
        <div className="m-hero-photo" style={{ backgroundImage: "url(/media/franck-enfant-900.webp)" }} />
        <div className="m-hero-texte">
          <small className="m-label">{"// IDENTIFIZIERT"}</small>
          <h1>Franck J.H.<br />Christen</h1>
          <p className="m-hmbk">H.M.B.K.</p>
          <div className="m-puces">
            <span>Polymath</span><span>Autoromantiker</span><span>TTHPI</span><span>ADHS</span>
          </div>
        </div>
      </section>
      <section className="m-sec">
        <small className="m-label">{"// 01 · ENTDECKEN"}</small>
        <h2>willkommen</h2>
        <div className="m-bento">
          <div className="m-carte grande">
            <Coins />
            <small className="m-label">{"// 01"}</small>
            <b>Die Polymathie</b>
            <p>Überall suchen, verbinden, was getrennt scheint.</p>
            <span className="m-fleche">›</span>
          </div>
          <div className="m-carte">
            <small className="m-label">{"// 02"}</small>
            <b>Die Autoromantik</b>
            <span className="m-fleche">›</span>
          </div>
          <div className="m-carte bleue">
            <small className="m-label">{"// LIVE"}</small>
            <b className="m-chiffre">01<em>·</em>04<em>·</em>54</b>
            <small>ENDURREISEN</small>
          </div>
        </div>
      </section>
      <section className="m-sec">
        <Suivant nom="Wer bin ich" />
      </section>
      <Pied />
    </>
  );
}

function Qui() {
  const lignes = [
    "Hallo, ich heiße Franck J. H. Christen H. M. B. K.",
    "Ich wurde 2007 in Frankreich geboren.",
    "Ich wurde anders geboren: TTHPI, zutiefst und außergewöhnlich hochbegabt, und ADHS.",
    "Schon immer habe ich mich für das interessiert, was niemand sehen wollte oder konnte.",
  ];
  return (
    <>
      <section className="m-sec m-haut">
        <small className="m-label">{"// AKTE 01"}</small>
        <h2>wer bin ich</h2>
        <div className="m-media">
          <div className="m-media-img" style={{ backgroundImage: "url(/media/franck-poster.jpg)" }} />
          <Coins />
          <div className="m-media-barre">
            <small>VIDEO · 01/02</small>
            <span className="m-progres"><i /></span>
            <span className="m-rond petit">❚❚</span>
          </div>
        </div>
      </section>
      <section className="m-sec">
        <div className="m-rapport">
          <small className="m-label">{"// BERICHT"}</small>
          {lignes.map((l, k) => (
            <p key={k}><span className="m-num">0{k + 1}</span>{l}</p>
          ))}
          <p className="m-question"><span className="m-num">05</span>Wozu dient diese Seite?</p>
        </div>
      </section>
      <section className="m-sec">
        <Ligne n="01" titre="Information" sous="TTHPI · ADHS · Polymathie" />
      </section>
      <Pied />
    </>
  );
}

function Projets() {
  return (
    <>
      <section className="m-sec m-haut">
        <small className="m-label">{"// AKTUELLES"}</small>
        <div className="m-onglets"><span className="on">endurreisen</span><span>die morgendämmerung</span><span>zifferblatt</span></div>
        <div className="m-pano">
          <Coins />
          <Logo className="m-pano-logo" />
          <div className="m-pano-bas">
            <div>
              <small className="m-label">ENDURREISEN · ÖFFNUNG AM 1. DEZEMBER 2026</small>
              <div className="m-compte">
                {[["01", "TAGE"], ["04", "STD"], ["54", "MIN"], ["33", "SEK"]].map(([v, u]) => (
                  <span key={u}><b>{v}</b><small>{u}</small></span>
                ))}
              </div>
            </div>
            <b className="m-pourcent">99<small>%</small></b>
          </div>
        </div>
      </section>
      <section className="m-sec">
        <small className="m-label">{"// MISSIONSAUSWAHL"}</small>
        <h2>projekte</h2>
        <div className="m-bento deux">
          <div className="m-carte ambre"><Coins /><small className="m-label">{"// ANFÄNGE"}</small><b className="m-gros">01</b><b>Zitate</b></div>
          <div className="m-carte bleue"><Coins /><small className="m-label">{"// MISSIONEN"}</small><b className="m-gros">01</b><b>Projekte</b></div>
          <div className="m-carte large"><small className="m-label">{"// OPERATIONEN"}</small><b className="m-gros">00</b><b>Ereignisse</b><small>ENDURREISEN · 01J 04H 54M</small></div>
        </div>
      </section>
      <Pied />
    </>
  );
}

export function Maquette({ ecran }: { ecran: string }) {
  useEffect(() => {
    document.documentElement.classList.remove("intro-joue");
    document.querySelector(".intro")?.remove();
  }, []);
  return (
    <div className="m">
      <Tete actif={ecran} />
      <main className="m-page">
        {ecran === "qui" ? <Qui /> : ecran === "projets" ? <Projets /> : <Accueil />}
      </main>
    </div>
  );
}
