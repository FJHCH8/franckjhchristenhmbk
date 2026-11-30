"use client";

/** Les pages du site, dans le langage de la page Erreur. */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Icone } from "@/components/Icone";
import { Logo } from "@/components/Logo";
import {
  BASE,
  Cadre,
  CarteRubrique,
  deux,
  Entete,
  Pilule,
  RUBRIQUES,
  rubrique,
  Section,
  suiviRegard,
  TeodorHeros,
  Terminal,
  useAller,
  useMaintenant,
  type Ligne,
} from "./Site";

const OUVERTURE = new Date("2026-12-01T00:00:00+01:00").getTime();
const AUBE_DEBUT = new Date("2026-12-03T00:00:00+01:00").getTime();
const AUBE_FIN = new Date("2027-06-03T00:00:00+02:00").getTime();

function compte(t: number | null, cible: number) {
  const r = Math.max(0, cible - (t ?? cible));
  return { j: Math.floor(r / 864e5), h: Math.floor(r / 36e5) % 24, m: Math.floor(r / 6e4) % 60, s: Math.floor(r / 1e3) % 60, fini: t !== null && r === 0 };
}

/** Le compte à rebours en quatre cases acryliques. */
function Compte({ cible }: { cible: number }) {
  const t = useMaintenant();
  const c = compte(t, cible);
  const cases: [number, string][] = [
    [c.j, "jours"],
    [c.h, "heures"],
    [c.m, "minutes"],
    [c.s, "secondes"],
  ];
  return (
    <div className="o-compte">
      {cases.map(([v, u]) => (
        <div key={u} className="o-acry">
          <b key={v}>{t === null ? "––" : deux(v)}</b>
          <small>{u}</small>
        </div>
      ))}
    </div>
  );
}

/* =============================== ACCUEIL =============================== */

function reponse(cmd: string, aller: (h: string) => void): Ligne[] | "effacer" {
  const c = cmd.toLowerCase().replace(/\s+/g, " ").trim();
  const cible = (x: string) => RUBRIQUES.find((r) => r.id !== "accueil" && (x === r.id || x === `${r.id}/` || r.nom.toLowerCase() === x || x === r.id.replace(/-/g, "")));
  if (c === "aide" || c === "help") return [{ t: "commandes : whoami · ls · cd <rubrique> · date · teodor · effacer", genre: "dim" }];
  if (c === "effacer" || c === "clear") return "effacer";
  if (c === "whoami") return [{ t: "franck j.h. christen h.m.b.k.", genre: "ok" }];
  if (c === "date") return [{ t: new Date().toLocaleString("fr-FR"), genre: "out" }];
  if (c === "teodor") return [{ t: "teodor : « coucou ! »", genre: "ok" }];
  if (c === "ls" || c === "ls ~/" || c === "ls ~")
    return RUBRIQUES.filter((r) => r.id !== "accueil").map((r) => ({ t: `${r.id}/`, href: r.href, couleur: r.couleur, genre: "out" as const }));
  const m = c.match(/^(cd|open) (.+)$/);
  if (m) {
    const r = cible(m[2]!.replace(/^~\//, ""));
    if (r) {
      window.setTimeout(() => aller(r.href), 350);
      return [{ t: `ouverture de ${r.id}…`, genre: "ok" }];
    }
    return [{ t: `error: strange — ${m[2]} n’existe pas`, genre: "err" }];
  }
  return [{ t: `commande inconnue : ${cmd} (tape « aide »)`, genre: "err" }];
}

function EnCeMoment() {
  const t = useMaintenant();
  const c = compte(t, OUVERTURE);
  const r = rubrique("projets");
  return (
    <a href={r.href} className="o-acry o-moment" style={{ "--c": r.couleur, "--rgb": r.rgb } as CSSProperties} {...suiviRegard}>
      <small className="o-repere">EN CE MOMENT</small>
      <b>Endurreisen</b>
      <span className="chiffres">{t === null ? "––" : c.fini ? "ouvert" : `${c.j}j ${deux(c.h)}h ${deux(c.m)}m ${deux(c.s)}s`}</span>
      <em aria-hidden="true">→</em>
    </a>
  );
}

export function Accueil() {
  const aller = useAller();
  const lignes: Ligne[] = useMemo(
    () => [
      { t: "$ whoami", genre: "cmd" },
      { t: "franck j.h. christen h.m.b.k.", genre: "ok" },
      { t: "$ ls ~/", genre: "cmd" },
      ...RUBRIQUES.filter((r) => r.id !== "accueil").map((r) => ({ t: `${r.id}/`, href: r.href, couleur: r.couleur, genre: "out" as const })),
    ],
    [],
  );
  return (
    <Cadre actif="accueil" pretAuto={false}>
      {(setPret) => (
        <>
          <div className="o-heros">
            <Terminal lignes={lignes} saisie={(c) => reponse(c, aller)} />
            <TeodorHeros r={rubrique("accueil")} ouverture onPret={setPret} />
            <Entete repere="Odyssée" titre="Franck J.H. Christen" question="Polymath. Autoromantiker." indice="Touche un dossier du terminal, ou tape une commande." />
            <div className="o-entre o-actions">
              <Pilule href={`${BASE}/qui-suis-je`}>Commencer</Pilule>
            </div>
          </div>
          <Section repere="// RUBRIQUES" titre="Quatre étoiles">
            <div className="o-grille">
              {RUBRIQUES.filter((r) => r.id !== "accueil").map((r, k) => (
                <CarteRubrique key={r.id} r={r} k={k} />
              ))}
            </div>
          </Section>
          <Section repere="// MAINTENANT">
            <EnCeMoment />
          </Section>
        </>
      )}
    </Cadre>
  );
}

/* =============================== QUI SUIS-JE =============================== */

const RAPPORT = [
  "Bonjour, je m’appelle Franck J. H. Christen H. M. B. K.",
  "Je suis né en 2007 en France.",
  "Je suis né différent : TTHPI, profondément et exceptionnellement surdoué, et TDAH.",
  "Depuis toujours, je me suis intéressé à ce que personne ne voulait ou ne pouvait regarder.",
  "Depuis toujours, je vis, je vois, je mange, je fais, je parle, je pense et je rêve différemment — je fais tout différemment.",
];

function Video() {
  const v = useRef<HTMLVideoElement>(null);
  const [muet, setMuet] = useState(true);
  const [pause, setPause] = useState(false);
  return (
    <div className="o-acry o-video">
      <video ref={v} src="/media/franck.mp4" poster="/media/franck-poster.jpg" autoPlay loop playsInline muted={muet} />
      <div className="o-acry o-video-barre">
        <small>VIDÉO · 01</small>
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
  );
}

export function QuiSuisJe() {
  const r = rubrique("qui-suis-je");
  const lignes: Ligne[] = [{ t: "$ cat qui-suis-je.txt", genre: "cmd" }, ...RAPPORT.map((l) => ({ t: l, genre: "out" as const }))];
  return (
    <Cadre actif="qui-suis-je">
      {() => (
        <>
          <div className="o-heros">
            <Terminal lignes={lignes} />
            <TeodorHeros r={r} humeur="curieux" />
            <Entete repere="Qui suis-je" titre="Franck J.H. Christen H.M.B.K." question="Je suis né différent." indice="Polymath · Autoromantiker · TTHPI · ADHS" />
          </div>
          <Section repere="// VIDÉO" titre="Me voir">
            <Video />
          </Section>
          <Section repere="// SYMBOLES" titre="Deux signes">
            <div className="o-deux">
              <div className="o-acry o-signe">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/blason-christen.jpg" alt="" />
                <b>Le blason des Christen</b>
              </div>
              <div className="o-acry o-signe">
                <span className="o-constel">
                  <Logo anime />
                </span>
                <b>La constellation de Franck</b>
              </div>
            </div>
          </Section>
          <Section repere="// CE SITE" titre="Ce site, il sert à quoi ?">
            <p className="o-texte">À publier ce que je fais, à montrer à des gens qui veulent comprendre ce que je fais en tant que polymath au quotidien.</p>
            <div className="o-actions">
              <a className="o-acry o-pilule" href="https://www.instagram.com/fjhchristenhmbk/" target="_blank" rel="noopener noreferrer" {...suiviRegard}>
                <span translate="no">@fjhchristenhmbk</span> <em aria-hidden="true">↗</em>
              </a>
              <Pilule href={`${BASE}/projets`}>Projets</Pilule>
            </div>
          </Section>
        </>
      )}
    </Cadre>
  );
}

/* =============================== PROJETS =============================== */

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

function LigneCompte() {
  const t = useMaintenant();
  const c = compte(t, OUVERTURE);
  return (
    <p className="ok">
      <span>{t === null ? "…" : c.fini ? "endurreisen : ouvert" : `${c.j}j ${deux(c.h)}h ${deux(c.m)}m ${deux(c.s)}s`}</span>
    </p>
  );
}

export function Projets() {
  const r = rubrique("projets");
  const etoiles = useEtoiles();
  const t = useMaintenant(60000);
  const p = t === null ? 0 : Math.min(1, Math.max(0, (t - AUBE_DEBUT) / (AUBE_FIN - AUBE_DEBUT)));
  const citations = (etoiles ?? []).filter((e) => e.genre !== "projet" && e.texte?.trim());
  const projets = (etoiles ?? []).filter((e) => e.genre === "projet");
  return (
    <Cadre actif="projets">
      {() => (
        <>
          <div className="o-heros">
            <Terminal lignes={[{ t: "$ countdown endurreisen", genre: "cmd" }]} vivant={<LigneCompte />} />
            <TeodorHeros r={r} humeur="surpris" />
            <Entete repere="Projets" titre="Ce qui se construit." question="Endurreisen ouvre le 1er décembre 2026." indice="Puis L’Aube : six mois, du 3 décembre 2026 au 3 juin 2027." />
          </div>
          <Section repere="// ENDURREISEN" titre="L’ouverture des projets">
            <Compte cible={OUVERTURE} />
          </Section>
          <Section repere="// L’AUBE" titre="Six mois">
            <div className="o-acry o-aube">
              <div className="barre">
                <i style={{ width: `${p * 100}%` }} />
              </div>
              <div className="dates">
                <span>03.12.2026</span>
                <b>{Math.round(p * 100)} %</b>
                <span>03.06.2027</span>
              </div>
              {t !== null && t < AUBE_DEBUT ? <small>Commence dans {Math.ceil((AUBE_DEBUT - t) / 864e5)} jours.</small> : null}
            </div>
          </Section>
          <Section repere="// MISSIONS" titre="Projets">
            {etoiles === null ? (
              <div className="o-acry o-charge" />
            ) : projets.length ? (
              <div className="o-liste">
                {projets.map((x) => (
                  <div key={x.id} className="o-acry o-item">
                    <b>{x.titre}</b>
                    {x.texte ? <p>{x.texte}</p> : null}
                  </div>
                ))}
              </div>
            ) : (
              <p className="o-texte">Les premiers projets arrivent avec Endurreisen.</p>
            )}
          </Section>
          <Section repere="// ZITATE" titre="Citations">
            {etoiles === null ? (
              <div className="o-acry o-charge" />
            ) : citations.length ? (
              <div className="o-liste">
                {citations.map((x) => (
                  <blockquote key={x.id} className="o-acry o-citation">
                    <q>{x.texte}</q>
                    <small>
                      — {x.auteur}
                      {x.date ? ` · ${x.date}` : ""}
                    </small>
                  </blockquote>
                ))}
              </div>
            ) : (
              <p className="o-texte">Les premières citations arrivent bientôt.</p>
            )}
            <div className="o-actions">
              <Pilule href={`${BASE}/comprendre`}>Comprendre</Pilule>
            </div>
          </Section>
        </>
      )}
    </Cadre>
  );
}

/* =============================== COMPRENDRE =============================== */

type Mot = { mot: string; def: string; image?: string; legende?: string; audio?: string };
const MOTS: Mot[] = [
  { mot: "Polymathie", def: "Chercher partout, relier ce qui semble séparé. Polymathe vient du grec : « celui qui apprend beaucoup ».", image: "/explorer/polymathie.webp", legende: "Benjamin Franklin, par David Martin (1767)", audio: "/explorer/polymathie.mp3" },
  { mot: "Autoromantik", def: "Die Autoromantik nach Franck Christen. Avec Freya.", image: "/explorer/autoromantisme.webp", legende: "Titessis, par Franck J.H. Christen", audio: "/explorer/autoromantisme.mp3" },
  { mot: "TTHPI", def: "Très très haut potentiel intellectuel : profondément et exceptionnellement surdoué." },
  { mot: "ADHS", def: "Le TDAH, en allemand : trouble du déficit de l’attention avec ou sans hyperactivité." },
  { mot: "Tavissiv", def: "L’écriture de Franck. Elle se choisit comme une langue, dans les paramètres." },
];

function CarteMot({ m, k }: { m: Mot; k: number }) {
  const [o, setO] = useState(k === 0);
  const [lit, setLit] = useState(false);
  const son = useRef<HTMLAudioElement>(null);
  return (
    <div className={`o-acry o-mot${o ? " ouvert" : ""}`}>
      <button type="button" className="tete" onClick={() => setO((x) => !x)} aria-expanded={o} {...suiviRegard}>
        <small>0{k + 1}</small>
        <b>{m.mot}</b>
        <Icone nom="expand_more" />
      </button>
      <div className="corps">
        <div>
          {m.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={m.image} alt="" />
          ) : null}
          <p>{m.def}</p>
          {m.legende ? <small className="legende">{m.legende}</small> : null}
          {m.audio ? (
            <>
              <button
                type="button"
                className="o-acry o-pilule petit"
                onClick={() => {
                  const s = son.current;
                  if (!s) return;
                  if (s.paused) void s.play();
                  else s.pause();
                  setLit(!s.paused);
                }}
              >
                <Icone nom={lit ? "pause" : "play_arrow"} /> {lit ? "Pause" : "Écouter"}
              </button>
              <audio ref={son} src={m.audio} preload="none" onEnded={() => setLit(false)} onPause={() => setLit(false)} onPlay={() => setLit(true)} />
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function Comprendre() {
  const r = rubrique("comprendre");
  return (
    <Cadre actif="comprendre">
      {() => (
        <>
          <div className="o-heros">
            <Terminal
              lignes={[
                { t: "$ define polymath", genre: "cmd" },
                { t: "du grec : « celui qui apprend beaucoup ».", genre: "out" },
                { t: "$ define autoromantik", genre: "cmd" },
                { t: "die autoromantik nach franck christen.", genre: "out" },
              ]}
            />
            <TeodorHeros r={r} humeur="pensif" />
            <Entete repere="Comprendre" titre="Les mots de Franck." question="Chercher partout, relier ce qui semble séparé." indice="Touche un mot pour l’ouvrir." />
          </div>
          <Section repere="// LEXIQUE" titre="Cinq mots">
            <div className="o-liste">
              {MOTS.map((m, k) => (
                <CarteMot key={m.mot} m={m} k={k} />
              ))}
            </div>
            <div className="o-actions">
              <Pilule href={`${BASE}/evenements`}>Évènements</Pilule>
            </div>
          </Section>
        </>
      )}
    </Cadre>
  );
}

/* =============================== ÉVÈNEMENTS =============================== */

const EVENEMENTS: { debut: number; fin?: number; nom: string; texte: string; date: string }[] = [
  { debut: new Date("2026-11-24T00:00:00+01:00").getTime(), fin: new Date("2026-11-29T00:00:00+01:00").getTime(), nom: "AakanOS", texte: "Un téléphone caché. Effacé.", date: "24.11 → 28.11.2026" },
  { debut: OUVERTURE, nom: "Endurreisen", texte: "L’ouverture des projets.", date: "01.12.2026" },
  { debut: AUBE_DEBUT, fin: AUBE_FIN, nom: "L’Aube", texte: "Six mois, du 3 décembre 2026 au 3 juin 2027.", date: "03.12.2026 → 03.06.2027" },
  { debut: new Date("2026-12-05T00:00:00+01:00").getTime(), nom: "Mise à jour", texte: "La mise à jour sortira au plus tard le 5 décembre.", date: "05.12.2026" },
];

export function Evenements() {
  const r = rubrique("evenements");
  const t = useMaintenant(60000);
  const etat = (e: (typeof EVENEMENTS)[number]) => {
    if (t === null) return { cle: "", txt: "" };
    if (t < e.debut) {
      const j = Math.ceil((e.debut - t) / 864e5);
      return { cle: "avenir", txt: j <= 1 ? "demain" : `dans ${j} jours` };
    }
    if (e.fin && t < e.fin) return { cle: "encours", txt: "en cours" };
    if (!e.fin && t - e.debut < 864e5) return { cle: "encours", txt: "aujourd’hui" };
    return { cle: "passe", txt: "passé" };
  };
  return (
    <Cadre actif="evenements">
      {() => (
        <>
          <div className="o-heros">
            <Terminal lignes={[{ t: "$ log --events", genre: "cmd" }, ...EVENEMENTS.map((e) => ({ t: `${e.date.padEnd(24, " ")}${e.nom.toLowerCase()}`, genre: "out" as const }))]} />
            <TeodorHeros r={r} humeur="joie" />
            <Entete repere="Évènements" titre="Ce qui s’est passé, et ce qui arrive." question="Les dates qui comptent." indice="La mise à jour sortira au plus tard le 5 décembre." />
          </div>
          <Section repere="// CHRONIQUE" titre="Sur le fil du temps">
            <ol className="o-chrono">
              {EVENEMENTS.map((e) => {
                const s = etat(e);
                return (
                  <li key={e.nom} className={`o-acry ${s.cle}`}>
                    <small>{e.date}</small>
                    <b>{e.nom}</b>
                    <p>{e.texte}</p>
                    {s.txt ? <em>{s.txt}</em> : null}
                  </li>
                );
              })}
            </ol>
            <div className="o-actions">
              <Pilule href={BASE}>Retour à l’accueil</Pilule>
            </div>
          </Section>
        </>
      )}
    </Cadre>
  );
}
