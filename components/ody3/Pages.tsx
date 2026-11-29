"use client";

/** Odyssée 0.3 : les cinq pages, avec les effets choisis par Franck (numéros du Labo en commentaire). */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Icone } from "@/components/Icone";
import { LIGNE, Logo, RONDS } from "@/components/Logo";
import { Teodor } from "@/components/teodor/Teodor";
import { Compteur, Grille, Projecteur } from "@/components/labo/Labo";
import { AnneauAube, CarteHolo, HorlogeVolets, MachineAEcrire, MotsQuiTournent } from "@/components/labo/Labo2";
import { Billet, Discussion, Parallaxe, PileDefilement, PointsOndulants, Roue, Surligneur, TexteCirculaire, TexteContour } from "@/components/labo/Labo3";
import { DefileSousVerre, VerreGL } from "@/components/labo/Labo4";
import { Barres, Courbe, Donut, Galaxie, RemplissageEau, Topographie } from "@/components/labo/Labo5";
import {
  Calendrier,
  CarteVoeux,
  CitationDuJour,
  EcranCRT,
  EtoileFilanteGeste,
  FilsEtoiles,
  HumeurDuJour,
  Nebuleuse,
  Orbites,
  Planetarium,
  PointsTexte,
  Radar,
  RubanTexte,
  SapinParticules,
  Supernova,
  Terminal,
  TrouNoir,
} from "@/components/labo/Labo6";
import { Apparait, PAGES, Suivant, Titre, useSite, type IdPage } from "./Site";

const deux = (n: number) => String(n).padStart(2, "0");
const OUVERTURE = new Date("2026-12-01T00:00:00+01:00").getTime();

function Sec({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`o3-sec ${className}`}>
      {children}
    </section>
  );
}

function useMaintenant(pas = 1000) {
  const [t, setT] = useState<number | null>(null);
  useEffect(() => {
    const maj = () => setT(Date.now());
    maj();
    const id = window.setInterval(maj, pas);
    return () => window.clearInterval(id);
  }, [pas]);
  return t;
}

/* =============================== START =============================== */

/** 105 · la photo d'enfant et le nom, vus à travers une lentille de verre liquide. */
function HerosVerre() {
  const pos = useRef<[number, number] | null>(null);
  return (
    <VerreGL
      images={["/media/franck-enfant-900.webp"]}
      hauteur={520}
      className="o3-heros-verre"
      reglages={{ bord: 48, force: 54, disp: 0.22, liq: 2.4, loupe: 0.12 }}
      peindre={(g, w, h, imgs) => {
        g.fillStyle = "#000";
        g.fillRect(0, 0, w, h);
        const img = imgs[0];
        if (img && img.naturalWidth) {
          const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
          g.drawImage(img, (w - img.naturalWidth * s) / 2, (h - img.naturalHeight * s) * 0.25, img.naturalWidth * s, img.naturalHeight * s);
          const id = g.getImageData(0, 0, g.canvas.width, g.canvas.height);
          const px = id.data;
          for (let i = 0; i < px.length; i += 4) px[i] = px[i + 1] = px[i + 2] = px[i]! * 0.3 + px[i + 1]! * 0.59 + px[i + 2]! * 0.11;
          g.putImageData(id, 0, 0);
        }
        const gr = g.createLinearGradient(0, h * 0.35, 0, h);
        gr.addColorStop(0, "rgba(0,0,0,0)");
        gr.addColorStop(1, "rgba(0,0,0,.92)");
        g.fillStyle = gr;
        g.fillRect(0, 0, w, h);
        const titre = getComputedStyle(document.body).getPropertyValue("--p2").trim() || "Helvetica Neue";
        let t = 92;
        g.font = `700 ${t}px ${titre}, "Helvetica Neue", Arial, sans-serif`;
        const large = Math.max(g.measureText("FRANCK J.H.").width, g.measureText("CHRISTEN").width);
        t = Math.min(92, (t * (w - 40)) / large);
        g.fillStyle = "#fff";
        g.textBaseline = "alphabetic";
        g.font = `700 ${t}px ${titre}, "Helvetica Neue", Arial, sans-serif`;
        g.fillText("FRANCK J.H.", 20, h - t * 1.25);
        g.fillText("CHRISTEN", 20, h - t * 0.32);
      }}
      formes={(tt, m, w, h) => {
        const c: [number, number] = m ?? [w * 0.62 + Math.cos(tt * 0.45) * w * 0.22, h * 0.6 + Math.sin(tt * 0.7) * h * 0.14];
        const p = pos.current ?? c;
        pos.current = [p[0] + (c[0] - p[0]) * 0.1, p[1] + (c[1] - p[1]) * 0.1];
        return [[pos.current[0], pos.current[1], Math.min(w, h) * 0.24]];
      }}
    />
  );
}

/** 73 · 26 · 7 · 4 : la grille « Willkommen ». */
function Bento() {
  const t = useMaintenant();
  const r = Math.max(0, OUVERTURE - (t ?? OUVERTURE));
  return (
    <div className="o3-bento lb-bento-focus">
      <div className="b-holo" style={{ gridArea: "a" }}>
        <CarteHolo />
      </div>
      <div className="b-constel" style={{ gridArea: "b" }}>
        <Projecteur>
          <span className="o3-constel">
            <Logo anime />
          </span>
          <small>{"// STERNBILD"}</small>
          <b>La constellation de Franck</b>
        </Projecteur>
      </div>
      <div className="b-compte" style={{ gridArea: "c" }}>
        <div className="lb-bordure o3-bordure">
          <small>{"// LIVE · ENDURREISEN"}</small>
          <b className="o3-chiffres">
            {t === null ? "––·––·––" : `${deux(Math.floor(r / 864e5))}·${deux(Math.floor(r / 36e5) % 24)}·${deux(Math.floor(r / 6e4) % 60)}`}
          </b>
          <small className="u">TAGE · STD · MIN</small>
        </div>
      </div>
      <div className="b-blason" style={{ gridArea: "d" }}>
        <Projecteur>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/blason-christen.jpg" alt="" className="o3-blason" />
          <small>{"// WAPPEN"}</small>
          <b>Le blason des Christen</b>
        </Projecteur>
      </div>
    </div>
  );
}

/** 120 · la constellation se dessine pendant qu'on descend. */
function ConstellationDefile() {
  const ref = useRef<SVGSVGElement>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const maj = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setP(Math.min(1, Math.max(0, (window.innerHeight * 0.85 - r.top) / (r.height + window.innerHeight * 0.3))));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(maj);
    };
    maj();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <svg ref={ref} className="lb-trait-def o3-constel-defile" viewBox="0 0 200 200">
      <path d={LIGNE} className="fond" />
      <path d={LIGNE} pathLength={1} className="trait" style={{ strokeDashoffset: 1 - p }} />
      {RONDS.map(([x, y, t], k) => (
        <circle key={k} cx={x} cy={y} r={t <= p + 0.001 ? 4.5 : 3} className={t <= p + 0.001 ? "on" : ""} />
      ))}
    </svg>
  );
}

/** 32 · 121 : Polymathie et Autoromantik en cartes qui s'agrandissent, avec la couleur sous le doigt et l'enregistrement. */
const ECOUTES = [
  { id: "polymathie", titre: "Die Polymathie", texte: "Chercher partout, relier ce qui semble séparé.", image: "/explorer/polymathie.webp", audio: "/explorer/polymathie.mp3", legende: "Benjamin Franklin, par David Martin (1767)" },
  { id: "autoromantisme", titre: "Die Autoromantik", texte: "Die Autoromantik nach Franck Christen. Avec Freya.", image: "/explorer/autoromantisme.webp", audio: "/explorer/autoromantisme.mp3", legende: "Titessis, par Franck J.H. Christen" },
];
function Ecoutes() {
  const [a, setA] = useState(0);
  const [lit, setLit] = useState<number | null>(null);
  const [p, setP] = useState<[number, number] | null>(null);
  const sons = useRef<(HTMLAudioElement | null)[]>([]);
  const jouer = (k: number) => {
    sons.current.forEach((s, i) => i !== k && s?.pause());
    const s = sons.current[k];
    if (!s) return;
    if (s.paused) {
      void s.play();
      setLit(k);
    } else {
      s.pause();
      setLit(null);
    }
  };
  return (
    <div className="lb-extens o3-ecoutes">
      {ECOUTES.map((e, k) => (
        <div
          key={e.id}
          className={`o3-ecoute${k === a ? " on" : ""}`}
          onClick={() => setA(k)}
          onPointerMove={(ev) => {
            const r = ev.currentTarget.getBoundingClientRect();
            setP([ev.clientX - r.left, ev.clientY - r.top]);
          }}
          onPointerLeave={() => setP(null)}
          style={p && k === a ? ({ "--x": `${p[0]}px`, "--y": `${p[1]}px` } as CSSProperties) : undefined}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={e.image} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={`vrai${p && k === a ? " on" : ""}`} src={e.image} alt="" />
          <span className="txt">
            <b>{e.titre}</b>
            <small>{e.texte}</small>
            <em>{e.legende}</em>
          </span>
          <button type="button" className="o3-jouer" onClick={(ev) => (ev.stopPropagation(), setA(k), jouer(k))} aria-label={lit === k ? "Pause" : "Écouter"}>
            <Icone nom={lit === k ? "pause" : "play_arrow"} />
          </button>
          <audio ref={(el) => void (sons.current[k] = el)} src={e.audio} preload="none" onEnded={() => setLit(null)} />
        </div>
      ))}
    </div>
  );
}

function enDecembre() {
  const d = new Date();
  return (d.getMonth() === 10 && d.getDate() >= 25) || d.getMonth() === 11;
}

export function Start() {
  const { prefs } = useSite();
  const [dec, setDec] = useState(false);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la date n'existe que dans le navigateur
    setDec(enDecembre());
  }, []);
  return (
    <>
      <section className="o3-heros">
        <HerosVerre />
        <div className="o3-heros-sous">
          <small className="o3-repere">{"// IDENTIFIZIERT"}</small>
          <b className="lb-brillant o3-hmbk">H.M.B.K.</b>
          <MachineAEcrire />
        </div>
      </section>

      <Apparait className="o3-bande">
        <DefileSousVerre />
      </Apparait>

      <Sec id="willkommen">
        <Titre repere="// 01">willkommen</Titre>
        <Apparait type="cascade">
          <Bento />
        </Apparait>
      </Sec>

      <Sec className="o3-centre">
        <Apparait type="zoom">
          <ConstellationDefile />
          <p className="o3-legende">Le blason des Christen · La constellation de Franck</p>
        </Apparait>
      </Sec>

      <Sec id="polymathie">
        <Titre repere="// 02 · ENTDECKEN">franck j.h. christen</Titre>
        <Apparait>
          <Ecoutes />
        </Apparait>
      </Sec>

      <Sec>
        <Apparait className="o3-aime">
          <MotsQuiTournent />
          <Surligneur />
        </Apparait>
      </Sec>

      <Sec id="teodor">
        <Titre repere="// 03">teodor</Titre>
        <Apparait type="cascade" className="o3-teodor">
          <div className="o3-carte">
            <HumeurDuJour />
          </div>
          <div className="o3-carte">
            <Discussion />
          </div>
          <div className="o3-carte o3-centre">
            <RemplissageEau />
          </div>
        </Apparait>
      </Sec>

      <Sec id="citation">
        <Apparait type="rot3d" className="o3-carte">
          <CitationDuJour />
        </Apparait>
      </Sec>

      {dec && prefs.decembre ? (
        <Sec id="decembre">
          <Titre repere="// DEZEMBER">décembre</Titre>
          <Apparait type="cascade" className="o3-deux">
            <div className="o3-centre">
              <CarteVoeux />
            </div>
            <SapinParticules />
          </Apparait>
        </Sec>
      ) : null}

      <Suivant vers="wer" />
    </>
  );
}

/* =============================== WER BIN ICH =============================== */

const RAPPORT = [
  "Bonjour, je m’appelle Franck J. H. Christen H. M. B. K.",
  "Je suis né en 2007 en France.",
  "Je suis né différent : TTHPI, profondément et exceptionnellement surdoué, et TDAH.",
  "Depuis toujours, je me suis intéressé à ce que personne ne voulait ou ne pouvait regarder.",
  "Depuis toujours, je vis, je vois, je mange, je fais, je parle, je pense et je rêve différemment — je fais tout différemment.",
  "Ce site, il sert à quoi ?",
  "À publier ce que je fais, à montrer à des gens qui veulent comprendre ce que je fais en tant que polymath au quotidien.",
];
const PARTIES = ["Bonjour", "Différent", "Curieux", "Ce site"];
const PARTIE_DE = [0, 0, 1, 2, 2, 3, 3];

/** 133 · 69 : le rapport, avec un sommaire qui suit et des phrases qui passent du flou au net. */
function Rapport() {
  const [a, setA] = useState(0);
  const [nettes, setNettes] = useState<boolean[]>(() => RAPPORT.map(() => false));
  const refs = useRef<(HTMLParagraphElement | null)[]>([]);
  useEffect(() => {
    const io = new IntersectionObserver(
      (l) => {
        l.forEach((e) => {
          const k = Number((e.target as HTMLElement).dataset.k);
          if (e.isIntersecting) {
            setNettes((v) => v.map((x, i) => (i === k ? true : x)));
            setA(PARTIE_DE[k]!);
          }
        });
      },
      { rootMargin: "-35% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);
  return (
    <div className="o3-rapport">
      <nav className="o3-sommaire" style={{ "--i": a } as CSSProperties}>
        <i />
        {PARTIES.map((t, k) => (
          <span key={t} className={k === a ? "on" : ""}>
            {t}
          </span>
        ))}
      </nav>
      <div className="o3-rapport-texte">
        {RAPPORT.map((l, k) => (
          <p key={k} ref={(el) => void (refs.current[k] = el)} data-k={k} className={`${nettes[k] ? "net" : ""}${k === 5 ? " q" : ""}`}>
            <b>{deux(k + 1)}</b>
            {l}
          </p>
        ))}
      </div>
    </div>
  );
}

/** 5 · 126 : la vidéo dans une carte qui s'incline, avec un halo qui suit le doigt. */
function VideoCarte() {
  const [r, setR] = useState<[number, number]>([0, 0]);
  const [p, setP] = useState<[number, number]>([50, 50]);
  const [muet, setMuet] = useState(true);
  const [pause, setPause] = useState(false);
  const v = useRef<HTMLVideoElement>(null);
  return (
    <div
      className="lb-halo o3-video-zone"
      onPointerMove={(e) => {
        const b = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width;
        const y = (e.clientY - b.top) / b.height;
        setR([(y - 0.5) * -10, (x - 0.5) * 12]);
        setP([x * 100, y * 100]);
      }}
      onPointerLeave={() => setR([0, 0])}
    >
      <div className="lb-halo-carte o3-video" style={{ "--x": `${p[0]}%`, "--y": `${p[1]}%`, transform: `perspective(900px) rotateX(${r[0]}deg) rotateY(${r[1]}deg)` } as CSSProperties}>
        <video ref={v} src="/media/franck.mp4" poster="/media/franck-poster.jpg" autoPlay loop playsInline muted={muet} />
        <div className="lg o3-video-barre">
          <small>VIDEO · 01</small>
          <button
            type="button"
            onClick={() => {
              const el = v.current;
              if (!el) return;
              if (el.paused) void el.play();
              else el.pause();
              setPause(el.paused);
            }}
            aria-label={pause ? "Lecture" : "Pause"}
          >
            <Icone nom={pause ? "play_arrow" : "pause"} />
          </button>
          <button type="button" onClick={() => setMuet((m) => !m)} aria-label={muet ? "Activer le son" : "Couper le son"}>
            {muet ? "🔇" : "🔊"}
          </button>
        </div>
      </div>
    </div>
  );
}

const QUESTIONS: [string, string][] = [
  ["Que veut dire TTHPI ?", "Très très haut potentiel intellectuel."],
  ["Et ADHS ?", "TDAH en allemand : trouble du déficit de l’attention avec ou sans hyperactivité."],
  ["Polymath ?", "Polymathe vient du grec : « celui qui apprend beaucoup »."],
  ["Autoromantik ?", "Die Autoromantik nach Franck Christen. Avec Freya."],
];
function CarteQuestion({ q, r }: { q: string; r: string }) {
  const [dos, setDos] = useState(false);
  return (
    <button type="button" className={`lb-retourne o3-retourne${dos ? " dos" : ""}`} onClick={() => setDos((d) => !d)}>
      <span className="face">
        <small>{"// FRAGE"}</small>
        <b>{q}</b>
        <em>touche pour retourner</em>
      </span>
      <span className="face arriere">
        <small>{"// ANTWORT"}</small>
        <b>{r}</b>
        <em>touche pour revenir</em>
      </span>
    </button>
  );
}

function Information() {
  const [o, setO] = useState(false);
  return (
    <div className="lb-accordeon o3-accordeon">
      <div className={o ? "on" : ""}>
        <button type="button" onClick={() => setO((x) => !x)}>
          Information
          <Icone nom="expand_more" />
        </button>
        <div>
          <p>Ici, des vocaux, vidéos, photos, textes et fichiers seront partagés sur cette page. Suivez le compte Instagram de Franck et peut-être serez-vous averti des nouveautés.</p>
        </div>
      </div>
    </div>
  );
}

const CHRONO: [string, string, string][] = [
  ["2007", "Naissance", "En France."],
  ["0.1 → 0.2", "Odyssée", "Le premier système du site."],
  ["24.11 → 28.11.2026", "AakanOS", "Un téléphone caché. Effacé."],
  ["01.12.2026", "Endurreisen", "L’ouverture des projets."],
  ["03.12.2026", "L’Aube", "Six mois jusqu’au 3 juin 2027."],
];

export function Wer() {
  return (
    <>
      <Sec className="o3-wer-haut">
        <Apparait type="zoom" className="lb-profil o3-profil">
          <div className="banniere" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/media/franck.jpg" alt="" />
          <b>
            Franck J.H. Christen <Icone nom="verified" />
          </b>
          <small>Polymath · Autoromantiker · H.M.B.K.</small>
          <div className="chiffres">
            <span>
              <b>2007</b>né en
            </span>
            <span>
              <b>1</b>Teodor
            </span>
            <span>
              <b>∞</b>idées
            </span>
          </div>
        </Apparait>
        <div className="o3-wer-titre">
          <div className="lb-reflet">
            <b>WER BIN ICH</b>
            <b className="miroir" aria-hidden="true">
              WER BIN ICH
            </b>
          </div>
          <TexteCirculaire />
        </div>
      </Sec>

      <Sec>
        <Titre repere="// AKTE 01">la vidéo</Titre>
        <Apparait type="zoom">
          <VideoCarte />
        </Apparait>
      </Sec>

      <Sec id="rapport">
        <Titre repere="// BERICHT">le rapport</Titre>
        <Rapport />
        <Apparait className="o3-pile">
          <PileDefilement />
        </Apparait>
      </Sec>

      <Sec className="o3-centre">
        <Apparait className="o3-polymath">
          <TexteContour />
          <PointsTexte texte="POLYMATH" />
          <RubanTexte />
        </Apparait>
      </Sec>

      <Sec id="chronologie">
        <Titre repere="// CHRONIK">ma vie</Titre>
        <Apparait type="cascade">
          <ol className="lb-chrono">
            {CHRONO.map(([d, t, p]) => (
              <li key={t}>
                <small>{d}</small>
                <b>{t}</b>
                <p>{p}</p>
              </li>
            ))}
          </ol>
        </Apparait>
      </Sec>

      <Sec id="questions">
        <Titre repere="// FRAGEN">questions</Titre>
        <Apparait type="cascade" className="o3-questions">
          {QUESTIONS.map(([q, r]) => (
            <CarteQuestion key={q} q={q} r={r} />
          ))}
        </Apparait>
        <Apparait>
          <Information />
        </Apparait>
      </Sec>

      <Sec id="album">
        <Titre repere="// ALBUM">album</Titre>
        <Apparait>
          <Parallaxe />
        </Apparait>
      </Sec>

      <Sec id="instagram" className="o3-centre">
        <Apparait className="lb-verre-boite o3-insta">
          <i className="o1" />
          <i className="o2" />
          <i className="o3" />
          <a className="lb-verre o3-flotte" href="https://www.instagram.com/fjhchristenhmbk/" target="_blank" rel="noopener noreferrer">
            <small translate="no">INSTAGRAM</small>
            <b translate="no">@fjhchristenhmbk</b>
            <span>Pour être averti des nouveautés.</span>
          </a>
        </Apparait>
      </Sec>

      <Suivant vers="projekte" />
    </>
  );
}

/* =============================== PROJEKTE =============================== */

type Etoile = { id: string; titre: string; texte: string; auteur: string; date: string; genre?: "citation" | "projet" };

function useEtoiles() {
  const [l, setL] = useState<Etoile[] | null>(null);
  useEffect(() => {
    let vivant = true;
    fetch("/api/etoiles")
      .then((r) => r.json())
      .then((d: { etoiles?: Etoile[] }) => vivant && setL(d.etoiles ?? []))
      .catch(() => vivant && setL([]));
    return () => {
      vivant = false;
    };
  }, []);
  return l;
}

/** 68 · un nombre en rouleaux. */
function Odo({ v }: { v: number }) {
  return (
    <span className="lb-odo o3-odo">
      <span className="rouleaux">
        {[...deux(v)].map((c, k) => (
          <Roue key={k} c={c} cle={k} />
        ))}
      </span>
    </span>
  );
}

function OngletsProjets({ onglet, setOnglet }: { onglet: number; setOnglet: (n: number) => void }) {
  const l = ["Endurreisen", "L’Aube", "Zifferblatt"];
  return (
    <div className="lb-onglets">
      <div className="lb-onglets-liste" style={{ "--i": onglet, "--n": l.length } as CSSProperties}>
        <i />
        {l.map((o, k) => (
          <button key={o} type="button" className={k === onglet ? "on" : ""} onClick={() => setOnglet(k)}>
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

function Zifferblatt() {
  const t = useMaintenant();
  const d = t ? new Date(t) : null;
  const a = d ? [d.getHours() % 12, d.getMinutes(), d.getSeconds()] : [0, 0, 0];
  return (
    <div className="o3-cadran">
      <svg viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="92" className="bord" />
        {Array.from({ length: 12 }, (_, k) => (
          <line key={k} x1="100" y1="14" x2="100" y2={k % 3 ? 22 : 30} transform={`rotate(${k * 30} 100 100)`} />
        ))}
        <line x1="100" y1="100" x2="100" y2="52" className="h" transform={`rotate(${a[0]! * 30 + a[1]! * 0.5} 100 100)`} />
        <line x1="100" y1="100" x2="100" y2="30" className="m" transform={`rotate(${a[1]! * 6} 100 100)`} />
        <line x1="100" y1="110" x2="100" y2="24" className="s" transform={`rotate(${a[2]! * 6} 100 100)`} />
        <circle cx="100" cy="100" r="4" fill="#fff" />
      </svg>
      <small>{d ? d.toLocaleTimeString("fr-FR") : "--:--:--"}</small>
    </div>
  );
}

const ETAPES_AUBE = ["Ouverture", "Premier mois", "Mi-parcours", "Fin"];
function Etapes() {
  const t = useMaintenant(60000);
  const debut = new Date("2026-12-03T00:00:00+01:00").getTime();
  const fin = new Date("2027-06-03T00:00:00+02:00").getTime();
  const p = t === null ? 0 : Math.min(1, Math.max(0, (t - debut) / (fin - debut)));
  const e = t === null || t < debut ? 0 : p >= 1 ? 4 : p >= 0.5 ? 3 : p >= 1 / 6 ? 2 : 1;
  return (
    <div className="lb-etapes">
      <div className="ligne" style={{ "--p": Math.min(1, e / (ETAPES_AUBE.length - 1)) } as CSSProperties}>
        {ETAPES_AUBE.map((x, k) => (
          <button key={x} type="button" tabIndex={-1} className={k < e ? "fait" : k === e ? "on" : ""}>
            <i>{k < e ? "✓" : k + 1}</i>
            <small>{x}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

/** 131 · 151 : les citations, page par page, et une roue pour en tirer une. */
function Zitate({ l }: { l: Etoile[] | null }) {
  const [page, setPage] = useState(0);
  const [angle, setAngle] = useState(0);
  const [tiree, setTiree] = useState<Etoile | null>(null);
  const PAR = 3;
  if (l === null) {
    return (
      <div className="o3-zitate">
        {[0, 1, 2].map((k) => (
          <div key={k} className="lb-squelette charge o3-squelette">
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
  const n = Math.max(1, Math.ceil(l.length / PAR));
  const vue = l.slice(page * PAR, page * PAR + PAR);
  return (
    <div className="o3-zitate">
      {l.length === 0 ? <p className="o3-vide">Les premières citations arrivent bientôt.</p> : null}
      {vue.map((c) => (
        <blockquote key={c.id} className="o3-citation">
          <q>{c.texte}</q>
          <small>
            — {c.auteur}
            {c.date ? ` · ${c.date}` : ""}
          </small>
        </blockquote>
      ))}
      {n > 1 ? (
        <div className="lb-pages" style={{ "--p": page } as CSSProperties}>
          <button type="button" onClick={() => setPage((x) => Math.max(0, x - 1))} aria-label="Précédent">
            <Icone nom="chevron_left" />
          </button>
          <div className="nums">
            <i />
            {Array.from({ length: n }, (_, k) => (
              <button key={k} type="button" className={k === page ? "on" : ""} onClick={() => setPage(k)}>
                {k + 1}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setPage((x) => Math.min(n - 1, x + 1))} aria-label="Suivant">
            <Icone nom="chevron_right" />
          </button>
        </div>
      ) : null}
      {l.length > 0 ? (
        <div className="lb-roue-boite o3-roue">
          <span className="fleche" />
          <div
            className="lb-roue"
            style={{ transform: `rotate(${angle}deg)` }}
            onTransitionEnd={() => setTiree(l[Math.floor(Math.random() * l.length)]!)}
          >
            {["✦", "❝", "✧", "❞", "★", "✺"].map((x, k) => (
              <span key={k} style={{ transform: `rotate(${k * 60}deg) translateY(-70px)` }}>
                {x}
              </span>
            ))}
          </div>
          <button type="button" className="lb-b3d" onClick={() => (setTiree(null), setAngle((x) => x + 1440 + Math.floor(Math.random() * 360)))}>
            <span>Tirer une citation</span>
          </button>
          {tiree ? (
            <blockquote className="o3-citation tiree">
              <q>{tiree.texte}</q>
              <small>— {tiree.auteur}</small>
            </blockquote>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/** 194 · 50 · 43 : les événements. */
const ANNEES = ["2026", "2027"];
function Ereignisse() {
  const ref = useRef<HTMLDivElement>(null);
  const [y, setY] = useState(0);
  const [p, setP] = useState(0);
  const [ouvert, setOuvert] = useState(false);
  const raf = useRef(0);
  const H = 40;
  const annee = ANNEES[Math.min(ANNEES.length - 1, Math.max(0, Math.round(y / H)))]!;
  const ev: Record<string, [string, string][]> = {
    "2026": [
      ["24.11 → 28.11", "AakanOS · un téléphone caché, effacé."],
      ["01.12", "Endurreisen · l’ouverture des projets."],
      ["03.12", "L’Aube · le début des six mois."],
      ["05.12", "La mise à jour d’Odyssée, au plus tard."],
    ],
    "2027": [["03.06", "L’Aube · la fin des six mois."]],
  };
  const debut = () => {
    if (ouvert) return;
    const t0 = performance.now();
    const pas = (n: number) => {
      const v = Math.min(1, (n - t0) / 1200);
      setP(v);
      if (v < 1) raf.current = requestAnimationFrame(pas);
      else setOuvert(true);
    };
    raf.current = requestAnimationFrame(pas);
  };
  const fin = () => {
    cancelAnimationFrame(raf.current);
    if (!ouvert) setP(0);
  };
  return (
    <div className="o3-ereignisse">
      <div className="lb-roue-ios o3-annees">
        <div ref={ref} className="liste" onScroll={(e) => setY(e.currentTarget.scrollTop)}>
          <div style={{ height: H * 2 }} />
          {ANNEES.map((x, k) => {
            const d = (k * H - y) / H;
            return (
              <div key={x} className="item" style={{ transform: `rotateX(${-d * 22}deg)`, opacity: Math.max(0.15, 1 - Math.abs(d) * 0.35) }}>
                {x}
              </div>
            );
          })}
          <div style={{ height: H * 2 }} />
        </div>
        <i className="selection" />
      </div>
      <ol className="lb-chrono o3-ev">
        {ev[annee]!.map(([d, t]) => (
          <li key={d}>
            <small>{d}</small>
            <p>{t}</p>
          </li>
        ))}
      </ol>
      <button type="button" className={`lb-b lb-maintenir${ouvert ? " ok" : ""}`} style={{ "--p": p } as CSSProperties} onPointerDown={debut} onPointerUp={fin} onPointerLeave={fin}>
        <i />
        <span>{ouvert ? "Archive AakanOS ouverte" : "Maintenir pour ouvrir l’archive AakanOS"}</span>
      </button>
      {ouvert ? (
        <div className="o3-carte o3-archive">
          <small>{"// ARCHIV · AAKANOS"}</small>
          <p>Un téléphone caché, du 24 au 28 novembre 2026. Effacé.</p>
          <button type="button" className="lb-lien" onClick={() => (setOuvert(false), setP(0))}>
            refermer
          </button>
        </div>
      ) : null}
      <div className="lb-lampe o3-lampe" onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`);
        e.currentTarget.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`);
      }}>
        <b>Teodor était là.</b>
      </div>
    </div>
  );
}

export function Projekte() {
  const etoiles = useEtoiles();
  const [onglet, setOnglet] = useState(0);
  const citations = useMemo(() => (etoiles ?? []).filter((e) => e.genre !== "projet" && e.texte?.trim()), [etoiles]);
  const projets = useMemo(() => (etoiles ?? []).filter((e) => e.genre === "projet"), [etoiles]);
  const t = useMaintenant(60000);
  const finis = t === null ? 0 : [OUVERTURE, new Date("2027-06-03T00:00:00+02:00").getTime()].filter((f) => t >= f).length;
  return (
    <>
      <Sec id="endurreisen" className="o3-endur">
        <div className="o3-fond-points">
          <PointsOndulants />
        </div>
        <Titre repere="// AKTUELLES">projekte</Titre>
        <OngletsProjets onglet={onglet} setOnglet={setOnglet} />
        <Apparait key={onglet} className="o3-onglet-corps">
          {onglet === 0 ? (
            <div className="o3-centre o3-colonne">
              <HorlogeVolets />
              <Billet />
            </div>
          ) : onglet === 1 ? (
            <div id="aube" className="o3-centre o3-colonne">
              <AnneauAube />
              <Etapes />
            </div>
          ) : (
            <div className="o3-centre">
              <Zifferblatt />
            </div>
          )}
        </Apparait>
      </Sec>

      <Sec id="tuiles">
        <Titre repere="// MISSIONSAUSWAHL">missions</Titre>
        <Apparait type="cascade" className="o3-tuiles">
          <div className="o3-tuile">
            <div className="o3-grille">
              <Grille />
            </div>
            <small>{"// ANFÄNGE"}</small>
            {etoiles === null ? <b className="lb-compteur">––</b> : <Compteur valeur={citations.length} />}
            <b>Zitate</b>
          </div>
          <div className="o3-tuile bleue">
            <small>{"// MISSIONEN"}</small>
            {etoiles === null ? <b className="lb-compteur">––</b> : <Compteur valeur={projets.length} />}
            <b>Projekte</b>
          </div>
          <div className="o3-tuile large">
            <small>{"// OPERATIONEN"}</small>
            <Odo v={finis} />
            <b>Ereignisse</b>
          </div>
        </Apparait>
      </Sec>

      <Sec id="calendrier" className="o3-centre">
        <Titre repere="// DEZEMBER">calendrier</Titre>
        <Apparait type="zoom">
          <Calendrier />
        </Apparait>
      </Sec>

      <Sec id="zitate">
        <Titre repere="// ZITATE">citations</Titre>
        <Zitate l={etoiles === null ? null : citations} />
      </Sec>

      <Sec id="ereignisse">
        <Titre repere="// EREIGNISSE">événements</Titre>
        <Ereignisse />
      </Sec>

      <Suivant vers="himmel" />
    </>
  );
}

/* =============================== HIMMEL =============================== */

export function Himmel() {
  return (
    <>
      <section className="o3-himmel-haut">
        <FilsEtoiles />
        <div className="o3-himmel-titre">
          <small className="o3-repere">{"// NEUE SEITE"}</small>
          <b className="lb-degrade">himmel</b>
          <p>Le ciel de Franck. Regarde, touche, lance des étoiles.</p>
        </div>
      </section>

      <Sec>
        <Titre repere="// 01">étoiles filantes</Titre>
        <Apparait>
          <EtoileFilanteGeste />
        </Apparait>
      </Sec>

      <Sec id="planetarium">
        <Titre repere="// 02">planétarium</Titre>
        <Apparait type="zoom">
          <Planetarium />
        </Apparait>
      </Sec>

      <Sec id="galaxie">
        <Titre repere="// 03">galaxie</Titre>
        <Apparait className="o3-galaxie">
          <div className="lb-maille o3-maille">
            <i />
            <i />
            <i />
            <i />
          </div>
          <Galaxie />
        </Apparait>
        <Apparait>
          <Nebuleuse />
        </Apparait>
      </Sec>

      <Sec className="o3-centre">
        <Titre repere="// 04">orbites</Titre>
        <Apparait type="rot3d">
          <Orbites />
        </Apparait>
      </Sec>

      <Sec id="trou-noir">
        <Titre repere="// 05">trou noir</Titre>
        <Apparait>
          <TrouNoir />
        </Apparait>
      </Sec>

      <Sec id="supernova">
        <Titre repere="// 06">supernova</Titre>
        <Apparait>
          <Supernova />
        </Apparait>
      </Sec>

      <Sec>
        <Titre repere="// 07">relief</Titre>
        <Apparait>
          <Topographie />
        </Apparait>
      </Sec>

      <Suivant vers="system" />
    </>
  );
}

/* =============================== SYSTEM =============================== */

/** 198 · l'ordre du menu, à réorganiser du doigt (il change vraiment la barre du bas). */
function OrdreMenu() {
  const { prefs, majPrefs } = useSite();
  const l = prefs.ordre;
  const [prise, setPrise] = useState<number | null>(null);
  const [dy, setDy] = useState(0);
  const dep = useRef(0);
  const H = 50;
  const nom = (id: IdPage) => PAGES.find((p) => p.id === id)!.nom;
  return (
    <div className="lb-reord" style={{ height: l.length * H }}>
      {l.map((x, k) => {
        let pos = k;
        if (prise !== null && k !== prise) {
          const cible = Math.max(0, Math.min(l.length - 1, prise + Math.round(dy / H)));
          if (prise < k && cible >= k) pos = k - 1;
          if (prise > k && cible <= k) pos = k + 1;
        }
        const enMain = prise === k;
        return (
          <div
            key={x}
            className={`o3-sans-onde${enMain ? " main" : ""}`}
            style={{ transform: `translateY(${enMain ? k * H + dy : pos * H}px)` }}
            onPointerDown={(e) => {
              setPrise(k);
              dep.current = e.clientY;
              setDy(0);
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => enMain && setDy(e.clientY - dep.current)}
            onPointerUp={() => {
              if (prise === null) return;
              const cible = Math.max(0, Math.min(l.length - 1, prise + Math.round(dy / H)));
              const b = [...l];
              const [it] = b.splice(prise, 1);
              b.splice(cible, 0, it!);
              majPrefs({ ordre: b });
              setPrise(null);
              setDy(0);
            }}
          >
            <span className="poignee">⋮⋮</span>
            {nom(x)}
          </div>
        );
      })}
    </div>
  );
}

/** 195 · le coffre (code : l'année de naissance). */
function Coffre() {
  const [c, setC] = useState("");
  const [etat, setEtat] = useState<"" | "faux" | "ok">("");
  const tape = (n: string) => {
    if (etat) return;
    const v = (c + n).slice(0, 4);
    setC(v);
    if (v.length === 4) {
      const ok = v === "2007";
      setEtat(ok ? "ok" : "faux");
      if (!ok) window.setTimeout(() => (setC(""), setEtat("")), 700);
    }
  };
  if (etat === "ok") {
    return (
      <div className="o3-coffre-ouvert">
        <span className="teo">
          <Teodor humeur="joie" teinte={[224, 177, 0]} matiere="paillettes" ouverture={false} />
        </span>
        <b>Le coffre est ouvert.</b>
        <p>Merci d’être venu jusqu’ici. Teodor te fait un câlin 💙</p>
        <button type="button" className="lb-lien" onClick={() => (setC(""), setEtat(""))}>
          refermer
        </button>
      </div>
    );
  }
  return (
    <div className={`lb-pin ${etat}`}>
      <div className="points">
        {[0, 1, 2, 3].map((k) => (
          <i key={k} className={k < c.length ? "on" : ""} />
        ))}
      </div>
      <small>indice : l’année de naissance</small>
      <div className="pave">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((n, k) =>
          n === "" ? (
            <span key={k} />
          ) : (
            <button key={k} type="button" onClick={() => (n === "⌫" ? setC((x) => x.slice(0, -1)) : tape(n))}>
              {n}
            </button>
          ),
        )}
      </div>
    </div>
  );
}

export function System() {
  return (
    <>
      <Sec className="o3-system-haut">
        <Apparait type="zoom">
          <EcranCRT />
        </Apparait>
      </Sec>

      <Sec id="radar" className="o3-centre">
        <Titre repere="// 01">radar</Titre>
        <Apparait type="rot3d">
          <Radar />
        </Apparait>
      </Sec>

      <Sec id="terminal">
        <Titre repere="// 02">terminal</Titre>
        <Apparait>
          <Terminal />
        </Apparait>
      </Sec>

      <Sec id="stats">
        <Titre repere="// 03">statistiques</Titre>
        <Apparait type="cascade" className="o3-stats">
          <div className="o3-carte">
            <small className="o3-repere">{"// CRÉATIONS PAR JOUR (ESSAI)"}</small>
            <Barres />
          </div>
          <div className="o3-carte">
            <small className="o3-repere">{"// VISITES (ESSAI)"}</small>
            <Courbe />
          </div>
          <div className="o3-carte o3-centre">
            <Donut />
          </div>
        </Apparait>
      </Sec>

      <Sec id="menu">
        <Titre repere="// 04">ton menu</Titre>
        <p className="o3-aide">Glisse les pages pour changer l’ordre de la barre du bas.</p>
        <Apparait>
          <OrdreMenu />
        </Apparait>
      </Sec>

      <Sec id="coffre" className="o3-centre">
        <Titre repere="// 05">le coffre</Titre>
        <Apparait type="zoom">
          <Coffre />
        </Apparait>
      </Sec>

      <Suivant vers="start" />
    </>
  );
}
