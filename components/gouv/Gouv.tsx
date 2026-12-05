"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Teodor } from "@/components/teodor/Teodor";
import { CHIFFRES, IDENTITE, PILIERS, TOTAL_CHAPITRES, TOTAL_MESURES, type Pilier } from "@/lib/gouv";

/** L'emblème « Ar Steredeg Denel » : une étoile qui se lève au-dessus de l'horizon. */
function Embleme({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <path d="M24 5 L26.2 13.8 L35 16 L26.2 18.2 L24 27 L21.8 18.2 L13 16 L21.8 13.8 Z" fill="currentColor" />
      <path d="M10 38 A14 14 0 0 1 38 38" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M4 38 H44" stroke="currentColor" strokeWidth="1.6" />
      <path d="M12 43 H36" stroke="currentColor" strokeWidth="1" opacity=".55" />
    </svg>
  );
}

/** Minuscule, sans accents, pour chercher « education » comme « Éducation ». */
const plat = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, " ").toLowerCase();

function Surligne({ texte, q }: { texte: string; q: string }) {
  if (!q) return <>{texte}</>;
  const p = plat(texte);
  const i = p.indexOf(q);
  if (i < 0) return <>{texte}</>;
  return (
    <>
      {texte.slice(0, i)}
      <mark>{texte.slice(i, i + q.length)}</mark>
      {texte.slice(i + q.length)}
    </>
  );
}

function TeoGarde({ humeur }: { humeur: "joie" | "curieux" | "non" | "pensif" }) {
  const [la, setLa] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setLa(true), 150);
    return () => window.clearTimeout(id);
  }, []);
  return <span className="g-teodor">{la ? <Teodor humeur={humeur} ouverture={false} /> : null}</span>;
}

export function Gouv() {
  const [plein, setPlein] = useState(false);
  const [actif, setActif] = useState(PILIERS[0].id);
  const [ouverts, setOuverts] = useState<Set<string>>(() => new Set([`${PILIERS[0].id}/${PILIERS[0].chapitres[0].id}`]));
  const [saisie, setSaisie] = useState("");
  // pendant une recherche, tout est ouvert : on garde ici ceux qu'on referme à la main
  const [fermes, setFermes] = useState<Set<string>>(() => new Set());
  const barre = useRef<HTMLDivElement>(null);
  const puces = useRef<HTMLDivElement>(null);
  const q = plat(saisie.trim());

  // la barre du haut devient pleine après le héros, et la fine barre rouge suit la lecture
  useEffect(() => {
    let raf = 0;
    const maj = () => {
      raf = 0;
      const y = window.scrollY;
      setPlein(y > window.innerHeight * 0.82);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      barre.current?.style.setProperty("--p", String(max > 0 ? Math.min(1, y / max) : 0));
    };
    const surDefile = () => {
      if (!raf) raf = requestAnimationFrame(maj);
    };
    maj();
    window.addEventListener("scroll", surDefile, { passive: true });
    window.addEventListener("resize", surDefile);
    return () => {
      window.removeEventListener("scroll", surDefile);
      window.removeEventListener("resize", surDefile);
      cancelAnimationFrame(raf);
    };
  }, []);

  // le pilier en cours de lecture, souligné dans le sommaire
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActif(e.target.id.replace("pilier-", ""))),
      { rootMargin: "-35% 0px -60% 0px" },
    );
    document.querySelectorAll(".g-pilier").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [q]);

  // sur téléphone, la puce du pilier actif reste visible dans la bande défilante
  useEffect(() => {
    const b = puces.current;
    const el = b?.querySelector<HTMLElement>(`[data-p="${actif}"]`);
    if (b && el) b.scrollTo({ left: el.offsetLeft - b.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" });
  }, [actif]);

  // apparition douce au défilement
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("vu");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -6% 0px" },
    );
    document.querySelectorAll(".g-rev:not(.vu)").forEach((el) => io.observe(el));
    const rattrape = () =>
      document.querySelectorAll<HTMLElement>(".g-rev:not(.vu)").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("vu");
      });
    window.addEventListener("scroll", rattrape, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", rattrape);
    };
  }, [q]);

  const resultats: Pilier[] = useMemo(() => {
    if (!q) return PILIERS;
    return PILIERS.map((p) => ({
      ...p,
      chapitres: p.chapitres
        .map((c) => (plat(c.titre).includes(q) || plat(p.verbe).includes(q) ? c : { ...c, mesures: c.mesures.filter((m) => plat(m.t).includes(q) || plat(m.d).includes(q)) }))
        .filter((c) => c.mesures.length),
    })).filter((p) => p.chapitres.length);
  }, [q]);
  const nbTrouves = resultats.reduce((s, p) => s + p.chapitres.reduce((a, c) => a + c.mesures.length, 0), 0);

  const bascule = (cle: string) =>
    (q ? setFermes : setOuverts)((o) => {
      const n = new Set(o);
      if (n.has(cle)) n.delete(cle);
      else n.add(cle);
      return n;
    });
  const va = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="g">
      <div className="g-lecture" ref={barre} aria-hidden="true" />

      <header className={`g-tete${plein ? " plein" : ""}`}>
        <button type="button" className="g-marque" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="L’Aube, retour en haut">
          <Embleme />
          <span>L’Aube</span>
        </button>
        <nav className="g-nav" aria-label="Sections">
          <button type="button" onClick={() => va("mouvement")}>Le mouvement</button>
          <button type="button" onClick={() => va("programme")}>Le programme</button>
          <button type="button" onClick={() => va("teodor")}>Teodor</button>
        </nav>
        <button type="button" className="g-cta" onClick={() => va("programme")}>
          Lire le programme
        </button>
      </header>

      <section className="g-hero" id="haut">
        <div className="g-ciel" aria-hidden="true">
          <div className="g-etoiles" />
          <div className="g-soleil" />
          <div className="g-horizon" />
        </div>
        <div className="g-hero-t">
          <p className="g-sur">
            <span>Programme présidentiel</span>
            <i />
            <span>Version 1</span>
          </p>
          <h1 className="g-titre">
            {"L’Aube".split("").map((l, i) => (
              <span key={i} style={{ animationDelay: `${0.5 + i * 0.09}s` }}>
                {l}
              </span>
            ))}
          </h1>
          <p className="g-devise">« {IDENTITE.devise} »</p>
          <p className="g-signe">{IDENTITE.auteur}</p>
        </div>
        <button type="button" className="g-descendre" onClick={() => va("mouvement")} aria-label="Découvrir">
          <span>Découvrir</span>
          <i />
        </button>
      </section>

      <section className="g-mvt" id="mouvement">
        <div className="g-mvt-t g-rev">
          <p className="g-kicker">Le mouvement</p>
          <h2 className="g-h2">
            Une naissance
            <br />
            <em>qui grandit.</em>
          </h2>
          <p className="g-lead">{IDENTITE.sens}</p>
          <p className="g-texte">
            L’Aube réunit en un seul programme {TOTAL_MESURES} engagements, répartis en {TOTAL_CHAPITRES} chapitres et sept piliers : éduquer, protéger, prospérer, préserver, soigner,
            rayonner et garantir.
          </p>
        </div>
        <dl className="g-id g-rev">
          <div>
            <dt>Nom</dt>
            <dd>{IDENTITE.nom}</dd>
          </div>
          <div>
            <dt>Devise</dt>
            <dd className="g-it">{IDENTITE.devise}</dd>
          </div>
          <div>
            <dt>Emblème</dt>
            <dd className="g-id-emb">
              <Embleme />
              {IDENTITE.embleme}
            </dd>
          </div>
          <div>
            <dt>Couleurs</dt>
            <dd>
              <span className="g-tricolore" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              {IDENTITE.couleurs}
            </dd>
          </div>
        </dl>
      </section>

      <section className="g-chiffres" aria-label="Repères">
        {CHIFFRES.map((c, i) => (
          <div key={c.n} className="g-chiffre g-rev" style={{ transitionDelay: `${i * 0.08}s` }}>
            <b>{c.n}</b>
            <span>{c.l}</span>
          </div>
        ))}
      </section>

      <section className="g-programme" id="programme">
        <div className="g-prog-tete g-rev">
          <p className="g-kicker">Le programme</p>
          <h2 className="g-h2">
            Sept piliers
            <br />
            <em>pour la France.</em>
          </h2>
          <label className="g-cherche">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path d="M15.5 15.5 L21 21" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <input type="search" value={saisie} onChange={(e) => (setSaisie(e.target.value), setFermes(new Set()))}
              onKeyDown={(e) => e.key === "Escape" && setSaisie("")}
              enterKeyHint="search"
              autoComplete="off"
              spellCheck={false} placeholder="Rechercher une mesure : école, retraite, espace…" aria-label="Rechercher une mesure" />
            {saisie ? (
              <button type="button" onClick={() => setSaisie("")} aria-label="Effacer">
                ×
              </button>
            ) : null}
          </label>
          <p className="g-compte" aria-live="polite">
            {q ? (nbTrouves ? `${nbTrouves} mesure${nbTrouves > 1 ? "s" : ""} trouvée${nbTrouves > 1 ? "s" : ""}` : "Aucune mesure ne correspond") : `${TOTAL_MESURES} engagements · ${TOTAL_CHAPITRES} chapitres`}
          </p>
        </div>

        <div className="g-puces" ref={puces} role="navigation" aria-label="Piliers">
          {resultats.map((p) => (
            <button type="button" key={p.id} data-p={p.id} className={actif === p.id ? "actif" : ""} onClick={() => va(`pilier-${p.id}`)}>
              <small>{p.num}</small>
              {p.verbe}
            </button>
          ))}
        </div>

        <div className="g-grille">
          <aside className="g-sommaire" aria-label="Sommaire">
            <p className="g-kicker">Sommaire</p>
            <ol>
              {resultats.map((p) => (
                <li key={p.id}>
                  <button type="button" className={actif === p.id ? "actif" : ""} onClick={() => va(`pilier-${p.id}`)}>
                    <small>{p.num}</small>
                    <span>{p.verbe}</span>
                  </button>
                </li>
              ))}
            </ol>
          </aside>

          <div className="g-piliers">
            {resultats.length === 0 ? (
              <div className="g-vide">
                <TeoGarde humeur="non" />
                <p>Teodor n’a rien trouvé. Essayez « école », « énergie » ou « espace ».</p>
              </div>
            ) : null}
            {resultats.map((p) => (
              <article key={p.id} id={`pilier-${p.id}`} className="g-pilier">
                <header className="g-pilier-t g-rev">
                  <span className="g-num" aria-hidden="true">
                    {p.num}
                  </span>
                  <p className="g-kicker">Pilier {p.num}</p>
                  <h3>
                    <em>{p.verbe}</em>
                    <span>{p.titre}</span>
                  </h3>
                  <p className="g-accroche">{p.accroche}</p>
                </header>
                <div className="g-chapitres">
                  {p.chapitres.map((c, ci) => {
                    const cle = `${p.id}/${c.id}`;
                    const ouvert = q ? !fermes.has(cle) : ouverts.has(cle);
                    return (
                      <div key={c.id} className={`g-chap g-rev${ouvert ? " ouvert" : ""}`}>
                        <button type="button" className="g-chap-b" aria-expanded={ouvert} onClick={() => bascule(cle)}>
                          <small>
                            {p.num}.{ci + 1}
                          </small>
                          <span>
                            <Surligne texte={c.titre} q={q} />
                          </span>
                          <em>{c.mesures.length}</em>
                          <i aria-hidden="true" />
                        </button>
                        <div className="g-chap-p">
                          <ol>
                            {c.mesures.map((m, mi) => (
                              <li key={m.t}>
                                <small>{String(mi + 1).padStart(2, "0")}</small>
                                <div>
                                  <b>
                                    <Surligne texte={m.t} q={q} />
                                  </b>
                                  <p>
                                    <Surligne texte={m.d} q={q} />
                                  </p>
                                </div>
                              </li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="g-fin" id="teodor">
        <div className="g-fin-ciel" aria-hidden="true" />
        <TeoGarde humeur="joie" />
        <div className="g-fin-t g-rev">
          <p className="g-kicker">Teodor veille</p>
          <h2 className="g-h2">
            Le jour se lève
            <br />
            <em>sur la France.</em>
          </h2>
          <p className="g-lead">Merci d’avoir lu le programme de L’Aube jusqu’au bout.</p>
          <button type="button" className="g-cta g-cta-clair" onClick={() => va("programme")}>
            Relire le programme
          </button>
        </div>
      </section>

      <footer className="g-pied">
        <div className="g-pied-m">
          <Embleme />
          <span>L’Aube</span>
        </div>
        <p className="g-it">« {IDENTITE.devise} »</p>
        <p className="g-pied-b">
          <span>{IDENTITE.auteur}</span>
          <span>Programme · Version 1 · © 2026</span>
          <a href="/">franckjhchristen.com</a>
        </p>
      </footer>
    </div>
  );
}
