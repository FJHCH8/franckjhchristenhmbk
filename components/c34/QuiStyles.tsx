"use client";

/**
 * Qui suis-je, en plusieurs styles (à comparer avec ?style=1 … ?style=4).
 * 1. Fiche     — la mise en page des mentions légales : carrés numérotés, champs, filets.
 * 2. Terminal  — une session de terminal : chaque partie est une commande, la réponse se tape quand on arrive dessus ;
 *                le portrait est écrit en caractères.
 * 3. Passeport — une pièce d'identité lisible par machine : portrait tramé en pixels, champs, bande MRZ,
 *                puis une page de visa par partie, que l'on feuillette de côté.
 * 4. Ciel      — chaque phrase est une étoile : en descendant, un trait relie les étoiles une à une
 *                et la phrase s'allume à côté de la sienne.
 */
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

type Partie = { nom: string; lignes: number[] };
type Props = {
  t: (s: string) => string;
  rapport: string[];
  parties: Partie[];
  album: ReactNode;
  info: ReactNode;
};

const deux = (n: number) => String(n).padStart(2, "0");

/* ---------------- outils ---------------- */

/** Lit une image en niveaux de gris, à la taille voulue (colonnes × lignes). */
function useGris(src: string, cols: number, rangs: number, cellule = 1) {
  const [g, setG] = useState<number[] | null>(null);
  useEffect(() => {
    const img = new Image();
    img.src = src;
    let vivant = true;
    img.onload = () => {
      if (!vivant) return;
      const c = document.createElement("canvas");
      c.width = cols;
      c.height = rangs;
      const x = c.getContext("2d", { willReadFrequently: true })!;
      // cadrage : le haut de la photo (le visage), sans déformation
      // cellule : largeur d'une case par rapport à sa hauteur (un caractère est plus haut que large)
      const r = (cols * cellule) / rangs;
      const sw = Math.min(img.width, img.height * r);
      const sh = sw / r;
      x.drawImage(img, (img.width - sw) / 2, 0, sw, sh, 0, 0, cols, rangs);
      const d = x.getImageData(0, 0, cols, rangs).data;
      const out: number[] = [];
      for (let i = 0; i < d.length; i += 4)
        out.push((0.3 * d[i]! + 0.59 * d[i + 1]! + 0.11 * d[i + 2]!) / 255);
      // contraste étiré : le plus sombre devient noir, le plus clair blanc
      const tri = [...out].sort((a, b) => a - b);
      const bas = tri[Math.floor(tri.length * 0.04)]!;
      const haut = tri[Math.floor(tri.length * 0.97)]!;
      setG(
        out.map((v) =>
          Math.min(1, Math.max(0, (v - bas) / Math.max(0.01, haut - bas))),
        ),
      );
    };
    return () => {
      vivant = false;
    };
  }, [src, cols, rangs, cellule]);
  return g;
}

/** Un portrait tramé en 1 bit (trame de Bayer 4 × 4), agrandi sans lissage. */
function Trame({
  src,
  cols = 96,
  rangs = 120,
  className = "",
}: {
  src: string;
  cols?: number;
  rangs?: number;
  className?: string;
}) {
  const g = useGris(src, cols, rangs);
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || !g) return;
    const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    const x = c.getContext("2d")!;
    const im = x.createImageData(cols, rangs);
    // contraste un peu relevé pour que le visage tienne en deux couleurs
    for (let i = 0; i < g.length; i++) {
      const px = i % cols;
      const py = Math.floor(i / cols);
      const v = Math.min(1, Math.max(0, (g[i]! - 0.5) * 1.35 + 0.52));
      const on = v > (B[(py % 4) * 4 + (px % 4)]! + 0.5) / 16;
      im.data[i * 4] = on ? 244 : 0;
      im.data[i * 4 + 1] = on ? 245 : 0;
      im.data[i * 4 + 2] = on ? 249 : 0;
      im.data[i * 4 + 3] = 255;
    }
    x.putImageData(im, 0, 0);
  }, [g, cols, rangs]);
  return (
    <canvas
      ref={ref}
      width={cols}
      height={rangs}
      className={`q-trame ${className}`}
      aria-hidden="true"
    />
  );
}

/** Un portrait écrit en caractères (du plus sombre au plus clair). */
function Ascii({
  src,
  cols = 64,
  rangs = 40,
}: {
  src: string;
  cols?: number;
  rangs?: number;
}) {
  const g = useGris(src, cols, rangs, 0.6);
  const R = " .,:;-=+*#%@";
  if (!g)
    return (
      <pre className="q-ascii" aria-hidden="true">
        {"\n".repeat(rangs)}
      </pre>
    );
  let s = "";
  for (let y = 0; y < rangs; y++) {
    for (let x = 0; x < cols; x++)
      s +=
        R[
          Math.min(
            R.length - 1,
            Math.floor(Math.pow(g[y * cols + x]!, 0.9) * R.length),
          )
        ];
    s += "\n";
  }
  return (
    <pre className="q-ascii" aria-hidden="true">
      {s}
    </pre>
  );
}

/** Vrai dès que l'élément passe dans l'écran (une seule fois). */
function useVu<T extends HTMLElement>(seuil = 0.35) {
  const ref = useRef<T>(null);
  const [vu, setVu] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          setVu(true);
          io.disconnect();
        }
      },
      { threshold: seuil },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seuil]);
  return [ref, vu] as const;
}

/** Un texte qui se tape une fois visible, sans jamais bouger la mise en page (le reste est déjà là, invisible). */
function Frappe({
  texte,
  part,
  vitesse = 34,
  suite,
}: {
  texte: string;
  part: boolean;
  vitesse?: number;
  suite?: () => void;
}) {
  const [n, setN] = useState(0);
  const fin = useRef(suite);
  useEffect(() => {
    fin.current = suite;
  });
  useEffect(() => {
    if (!part) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const id = requestAnimationFrame(() => {
        setN(texte.length);
        fin.current?.();
      });
      return () => cancelAnimationFrame(id);
    }
    let raf = 0;
    const t0 = performance.now();
    const pas = (now: number) => {
      const k = Math.min(
        texte.length,
        Math.floor((now - t0) / (1000 / vitesse)),
      );
      setN(k);
      if (k < texte.length) raf = requestAnimationFrame(pas);
      else fin.current?.();
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [part, texte, vitesse]);
  return (
    <>
      <span>{texte.slice(0, n)}</span>
      {part && n < texte.length ? (
        <i className="q-curseur" aria-hidden="true" />
      ) : null}
      <span className="q-reste" aria-hidden="true">
        {texte.slice(n)}
      </span>
    </>
  );
}

/* ---------------- 1. Fiche ---------------- */

function Fiche({ t, rapport, parties, album, info }: Props) {
  const champs: [string, string][] = [
    [t("Nom"), "Franck J. H. Christen H. M. B. K."],
    [t("Naissance"), "2007 · France"],
    [t("Fonctionnement"), "TTHPI · TDAH"],
    [t("Regard"), t("Ce que personne ne regarde")],
  ];
  return (
    <div className="q-fiche c-pad">
      <div className="q-bloc">
        <p className="q-entete">
          <b>00</b>
          <span>{t("Identité")}</span>
        </p>
        <dl className="q-champs">
          {champs.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="q-bloc">{album}</div>
      {parties.map((p, k) => (
        <div key={p.nom} className="q-bloc">
          <p className="q-entete">
            <b>{deux(k + 1)}</b>
            <span>{t(p.nom)}</span>
          </p>
          <h3 className="q-h">{t(rapport[p.lignes[0]!]!)}</h3>
          {p.lignes.slice(1).map((i) => (
            <p key={i} className="q-p">
              {t(rapport[i]!)}
            </p>
          ))}
        </div>
      ))}
      <div className="q-bloc">{info}</div>
    </div>
  );
}

/* ---------------- 2. Terminal ---------------- */

const COMMANDES = [
  "whoami",
  "cat naissance.txt",
  "diagnostic --profil",
  "ls ./curiosites",
  "man ce-site",
];

function Bloc({
  cmd,
  lignes,
  pret,
  onFini,
}: {
  cmd: string;
  lignes: string[];
  pret: boolean;
  onFini: () => void;
}) {
  const [ref, vu] = useVu<HTMLDivElement>(0.4);
  const [etape, setEtape] = useState(0);
  const part = vu && pret;
  return (
    <div ref={ref} className={`q-cmd${part ? " part" : ""}`}>
      <p className="q-invite">
        <span className="q-chemin">C:\FJHC&gt;</span>{" "}
        <Frappe
          texte={cmd}
          part={part}
          vitesse={22}
          suite={() => setEtape(1)}
        />
      </p>
      {lignes.map((l, k) => (
        <p key={k} className="q-sortie">
          <Frappe
            texte={l}
            part={etape > k}
            vitesse={60}
            suite={() => (k === lignes.length - 1 ? onFini() : setEtape(k + 2))}
          />
        </p>
      ))}
    </div>
  );
}

function Terminal({ t, rapport, parties, album, info }: Props) {
  const [fait, setFait] = useState(0);
  const blocs = [
    { cmd: COMMANDES[0]!, lignes: [t(rapport[0]!)] },
    { cmd: COMMANDES[1]!, lignes: [t(rapport[1]!)] },
    { cmd: COMMANDES[2]!, lignes: [t(rapport[2]!)] },
    { cmd: COMMANDES[3]!, lignes: [t(rapport[3]!), t(rapport[4]!)] },
    { cmd: COMMANDES[4]!, lignes: [t(rapport[5]!), t(rapport[6]!)] },
  ];
  return (
    <div className="q-term">
      <div className="q-fenetre">
        <p className="q-barre">
          <span>FJHC — {t("Qui suis-je")}</span>
          <span>80 × 24</span>
        </p>
        <div className="q-ecran">
          <p className="q-sortie q-gris">
            Odyssée [version 0.7] · (c) 2026 Franck J.H. Christen
          </p>
          <Ascii src="/media/franck.jpg" />
          {blocs.map((b, k) => (
            <Bloc
              key={k}
              cmd={b.cmd}
              lignes={b.lignes}
              pret={k <= fait}
              onFini={() => setFait((f) => Math.max(f, k + 1))}
            />
          ))}
          {fait >= blocs.length ? (
            <p className="q-invite">
              <span className="q-chemin">C:\FJHC&gt;</span>{" "}
              <i className="q-curseur fixe" aria-hidden="true" />
            </p>
          ) : null}
        </div>
      </div>
      <p className="q-sr">
        {parties
          .map((p) => p.lignes.map((i) => rapport[i]).join(" "))
          .join(" ")}
      </p>
      <div className="c-pad q-apres">
        {album}
        {info}
      </div>
    </div>
  );
}

/* ---------------- 3. Passeport ---------------- */

function mrz(s: string, n: number) {
  return (
    s
      .toUpperCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^A-Z0-9]+/g, "<") + "<".repeat(n)
  ).slice(0, n);
}

function Passeport({ t, rapport, parties, album, info }: Props) {
  const feuille = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const n = parties.length + 1;
  const aller = (k: number) => {
    const el = feuille.current;
    if (!el) return;
    el.scrollTo({ left: k * el.clientWidth, behavior: "smooth" });
  };
  return (
    <div className="q-pass c-pad">
      <div
        ref={feuille}
        className="q-feuilles"
        onScroll={(e) => {
          const el = e.currentTarget;
          setPage(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
        }}
      >
        <section className="q-feuille q-id">
          <p className="q-pays">
            <span>{t("Passeport")}</span>
            <span>FJHC</span>
          </p>
          <div className="q-id-corps">
            <Trame src="/media/franck.jpg" cols={84} rangs={108} />
            <dl>
              <div>
                <dt>{t("Nom")}</dt>
                <dd>CHRISTEN H.M.B.K.</dd>
              </div>
              <div>
                <dt>{t("Prénoms")}</dt>
                <dd>FRANCK J. H.</dd>
              </div>
              <div>
                <dt>{t("Naissance")}</dt>
                <dd>2007 · FRA</dd>
              </div>
              <div>
                <dt>{t("Profil")}</dt>
                <dd>TTHPI · TDAH</dd>
              </div>
            </dl>
          </div>
          <p className="q-mrz">
            {mrz("P<FRA CHRISTEN<<FRANCK J H H M B K", 36)}
            <br />
            {mrz("FJHC2007 7FRA 2007 TTHPI TDAH POLYMATH", 36)}
          </p>
        </section>
        {parties.map((p, k) => (
          <section key={p.nom} className="q-feuille q-visa">
            <p className="q-pays">
              <span>
                {t("Visa")} {deux(k + 1)}
              </span>
              <span>
                {deux(k + 2)} / {deux(n)}
              </span>
            </p>
            <div className="q-tampon">
              <b>{deux(k + 1)}</b>
              <span>{t(p.nom)}</span>
            </div>
            {p.lignes.map((i) => (
              <p key={i} className="q-p">
                {t(rapport[i]!)}
              </p>
            ))}
          </section>
        ))}
      </div>
      <div className="q-onglets" role="tablist">
        {Array.from({ length: n }, (_, k) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={page === k}
            className={page === k ? "on" : ""}
            onClick={() => aller(k)}
          >
            {k === 0 ? "ID" : deux(k)}
          </button>
        ))}
      </div>
      <div className="q-apres">
        {album}
        {info}
      </div>
    </div>
  );
}

/* ---------------- 4. Ciel ---------------- */

function Ciel({ t, rapport, parties, album, info }: Props) {
  const boite = useRef<HTMLDivElement>(null);
  const [p, setP] = useState(0);
  // les étoiles : une par phrase, en zigzag régulier (gauche, droite), toujours dans la grille
  // les étoiles : une par phrase, sur un seul rail bien droit, à gauche ; le texte à droite ne croise jamais le trait
  const etoiles = rapport.map((_, i) => ({
    x: 4,
    y: 3 + i * (90 / (rapport.length - 1)),
  }));
  useEffect(() => {
    let raf = 0;
    const maj = () => {
      raf = 0;
      const el = boite.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      setP(
        Math.min(
          1,
          Math.max(0, (window.innerHeight * 0.62 - r.top) / r.height),
        ),
      );
    };
    const f = () => void (raf ||= requestAnimationFrame(maj));
    maj();
    window.addEventListener("scroll", f, { passive: true });
    window.addEventListener("resize", f);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", f);
      window.removeEventListener("resize", f);
    };
  }, []);
  const d = etoiles.map((e, i) => `${i ? "L" : "M"}${e.x} ${e.y}`).join("");
  const partieDe = (i: number) =>
    parties.findIndex((pt) => pt.lignes.includes(i));
  return (
    <div className="q-ciel">
      <div
        className="q-ciel-carte"
        ref={boite}
        style={{ "--n": rapport.length } as CSSProperties}
      >
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={d} pathLength={1} className="q-trait-fond" />
          <path
            d={d}
            pathLength={1}
            className="q-trait"
            style={{ strokeDashoffset: 1 - p }}
          />
        </svg>
        {rapport.map((l, i) => {
          const seuil = etoiles[i]!.y / 100;
          const allume = p >= seuil - 0.01;
          const k = partieDe(i);
          const premier = parties[k]?.lignes[0] === i;
          return (
            <div
              key={i}
              className={`q-astre g${allume ? " on" : ""}`}
              style={{ top: `${etoiles[i]!.y}%` }}
            >
              <i style={{ left: `${etoiles[i]!.x}%` }} />
              <div className="q-astre-t">
                {premier ? (
                  <p className="q-entete">
                    <b>{deux(k + 1)}</b>
                    <span>{t(parties[k]!.nom)}</span>
                  </p>
                ) : null}
                <p>{t(l)}</p>
              </div>
            </div>
          );
        })}
      </div>
      <div className="c-pad q-apres">
        {album}
        {info}
      </div>
    </div>
  );
}

/* ---------------- 5. Odyssée : fiche + passeport + ciel ---------------- */

/**
 * La page retenue. En haut, la pièce d'identité (le passeport : portrait tramé, champs de la fiche, bande MRZ),
 * qui se compose pas à pas quand elle arrive. Puis la route : un rail à gauche se remplit en descendant ;
 * chaque partie est un visa tamponné (le carré numéroté de la fiche), chaque phrase une étoile qui s'allume.
 */
function Odyssee({ t, rapport, parties, album, info }: Props) {
  const [carte, carteVue] = useVu<HTMLDivElement>(0.3);
  const route = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = route.current;
    if (!el) return;
    const plein = el.querySelector<HTMLElement>(".q-route-plein");
    const astres = [...el.querySelectorAll<HTMLElement>(".q-astre")];
    let raf = 0;
    const maj = () => {
      raf = 0;
      const ligne = window.innerHeight * 0.62;
      const r = el.getBoundingClientRect();
      // le rail se remplit jusqu'à la ligne de lecture, sans dépasser la dernière étoile
      const dernier = astres.at(-1);
      const fin = dernier
        ? dernier.getBoundingClientRect().top - r.top + 10
        : r.height;
      if (plein)
        plein.style.height = `${Math.min(fin, Math.max(0, ligne - r.top))}px`;
      for (const a of astres)
        a.classList.toggle("on", a.getBoundingClientRect().top < ligne);
    };
    const f = () => void (raf ||= requestAnimationFrame(maj));
    maj();
    window.addEventListener("scroll", f, { passive: true });
    window.addEventListener("resize", f);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", f);
      window.removeEventListener("resize", f);
    };
  }, []);
  const champs: [string, string][] = [
    [t("Nom"), "CHRISTEN H.M.B.K."],
    [t("Prénoms"), "FRANCK J. H."],
    [t("Naissance"), "2007 · FRA"],
    [t("Profil"), "TTHPI · TDAH"],
  ];
  return (
    <div className="q-mix c-pad">
      {/* on observe l'enveloppe : la carte elle-même est découpée tant qu'elle n'est pas apparue */}
      <div ref={carte}>
        <section
          className={`q-carte${carteVue ? " vu" : ""}`}
          aria-label={t("Identité")}
        >
          <p className="q-pays">
            <span>{t("Passeport")}</span>
            <span>FJHC · 00</span>
          </p>
          <div className="q-id-corps">
            <div className="q-photo">
              <Trame src="/media/franck.jpg" cols={84} rangs={108} />
            </div>
            <dl className="q-champs-id">
              {champs.map(([k, v], i) => (
                <div key={k} style={{ "--i": i } as CSSProperties}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="q-regard" style={{ "--i": 4 } as CSSProperties}>
            <span>{t("Regard")}</span>
            {t("Ce que personne ne regarde")}
          </p>
          <p className="q-mrz">
            <span>{mrz("P<FRA CHRISTEN<<FRANCK J H H M B K", 36)}</span>
            <span>{mrz("FJHC2007 7FRA 2007 TTHPI TDAH POLYMATH", 36)}</span>
          </p>
        </section>
      </div>

      <div className="q-route" ref={route}>
        <i className="q-route-rail" aria-hidden="true">
          <i className="q-route-plein" />
        </i>
        {parties.map((p, k) => (
          <section key={p.nom} className="q-etape">
            <div className="q-astre q-astre-visa">
              <i className="q-point" aria-hidden="true" />
              <div className="q-tampon">
                <b>{deux(k + 1)}</b>
                <span>{t(p.nom)}</span>
                <em>
                  {t("Visa")} · {deux(k + 1)}/{deux(parties.length)}
                </em>
              </div>
            </div>
            <h3 className="q-astre q-h">
              <i className="q-point" aria-hidden="true" />
              {t(rapport[p.lignes[0]!]!)}
            </h3>
            {p.lignes.slice(1).map((i) => (
              <p key={i} className="q-astre q-p">
                <i className="q-point" aria-hidden="true" />
                {t(rapport[i]!)}
              </p>
            ))}
          </section>
        ))}
      </div>
      <div className="q-apres">
        {album}
        {info}
      </div>
    </div>
  );
}

export function QuiStyle({ n, ...p }: Props & { n: number }) {
  if (n === 5) return <Odyssee {...p} />;
  if (n === 1) return <Fiche {...p} />;
  if (n === 2) return <Terminal {...p} />;
  if (n === 3) return <Passeport {...p} />;
  if (n === 4) return <Ciel {...p} />;
  return null;
}
