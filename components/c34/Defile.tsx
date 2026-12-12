"use client";

/**
 * La barre de défilement du site : un rail fin à droite, un curseur blanc, et une étiquette
 * qui donne l'endroit où l'on est (en %). Elle apparaît quand on défile, s'efface au repos,
 * et se tient au doigt ou à la souris (on la tire pour aller plus vite).
 *
 * Le curseur ne saute pas : il rattrape la page en douceur (on suit aussi sa vitesse).
 * Trois animations mêlées :
 *  — Blocs   : le rail est une colonne de carrés qui s'allument jusqu'à l'endroit lu ; ils arrivent en vague.
 *  — Règle   : à gauche, une règle graduée ; les traits proches de l'endroit lu s'allongent comme sous une loupe.
 *  — Traînée : le curseur laisse derrière lui trois ombres bleues qui le rattrapent, et s'étire avec la vitesse.
 * Et les repères de la page : chaque titre (h1, h2, h3) a sa marque bleue sur le rail ; quand on tient la barre,
 * leurs noms s'affichent, l'étiquette dit dans quelle partie on est, et le curseur s'aimante sur les repères.
 * En arrivant tout en haut ou tout en bas, le curseur s'allume un instant.
 */
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";

type Lenis = { scrollTo: (y: number, o?: { immediate?: boolean }) => void };
type Repere = { f: number; nom: string };
const BLOCS = 24;
const TRAITS = 21;
/** l'aimant : à moins de 1,5 % d'un repère, le curseur s'y pose */
const AIMANT = 0.015;

/** le nom d'un titre : son texte, sans les numéros collés à la fin, raccourci */
const nomDe = (e: Element) => {
  const t = (e.textContent ?? "").replace(/\s+/g, " ").replace(/\d+\s*$/, "").trim();
  return t.length > 24 ? `${t.slice(0, 23)}…` : t;
};

/**
 * zone : une boîte qui défile toute seule (un dossier ouvert). Sans zone, c'est la page entière.
 * Dans une zone, la barre est la même, posée par-dessus, et ses repères sont les titres de la zone.
 */
export function Defile({ cle, zone }: { cle: unknown; zone?: RefObject<HTMLElement | null> }) {
  const rail = useRef<HTMLDivElement>(null);
  const etiquette = useRef<HTMLElement>(null);
  const partie = useRef<HTMLElement>(null);
  const [etat, setEtat] = useState({ t: 0.2, utile: false });
  const [reperes, setReperes] = useState<Repere[]>([]);
  const reps = useRef<Repere[]>([]);
  const [actif, setActif] = useState(false);
  const [tient, setTient] = useState(false);
  const [colle, setColle] = useState(-1);
  const [ici, setIci] = useState(-1);
  const repos = useRef(0);
  const relance = useRef<() => void>(() => {});

  useEffect(() => {
    let raf = 0;
    let bord = 0;
    const m = { vu: -1, v: 0, avant: 0, g1: 0, g2: 0, g3: 0, ici: -2, auBord: false, pct: -1, tout: true };
    // Fluidité : rien n'est écrit sur le rail lui-même (ses 50 enfants recalculeraient leurs styles à chaque image).
    // Le curseur et ses ombres glissent par translate (sans mise en page) ; seuls les blocs et les traits proches
    // du curseur reçoivent leur position (--x), les autres sont déjà au bout de leur effet.
    const ca = { r: null as HTMLElement | null, blocs: [] as HTMLElement[], traits: [] as HTMLElement[], pouce: null as HTMLElement | null, ombres: [] as HTMLElement[], course: 0, xb: new Float32Array(BLOCS), xt: new Float32Array(TRAITS) };
    const cacher = (r: HTMLElement) => {
      ca.r = r;
      ca.blocs = Array.from(r.querySelectorAll<HTMLElement>(".c-defile-bloc"));
      ca.traits = Array.from(r.querySelectorAll<HTMLElement>(".c-defile-trait"));
      ca.pouce = r.querySelector<HTMLElement>(".c-defile-pouce:not(.c-defile-ombre)");
      ca.ombres = [1, 2, 3].map((g) => r.querySelector<HTMLElement>(`.c-defile-ombre[data-g="${g}"]`)!).filter(Boolean);
      const h = r.clientHeight;
      ca.course = Math.max(0, h - Math.max(28, (parseFloat(r.style.getPropertyValue("--t")) || 0.2) * h));
      ca.xb.fill(99);
      ca.xt.fill(99);
      m.tout = true;
    };
    /** --x d'un bloc ou d'un trait : écrit seulement s'il change là où il a un effet (au-delà de ±lim, l'effet est saturé) */
    const poserX = (els: HTMLElement[], prev: Float32Array, k: number, p: number, lim: number) => {
      for (let i = 0; i < els.length; i++) {
        const x = p * k - i;
        const v = m.tout ? x : Math.max(-lim, Math.min(lim, x));
        if (Math.abs(v - prev[i]!) < 0.003) continue;
        prev[i] = v;
        els[i]!.style.setProperty("--x", v.toFixed(3));
      }
    };
    const z = zone?.current ?? null;
    const cible = () => {
      const course = z ? z.scrollHeight - z.clientHeight : document.documentElement.scrollHeight - window.innerHeight;
      const y = z ? z.scrollTop : window.scrollY;
      return course > 0 ? Math.min(1, Math.max(0, y / course)) : 0;
    };
    const boucle = () => {
      raf = 0;
      const c = cible();
      if (m.vu < 0) m.vu = m.avant = m.g1 = m.g2 = m.g3 = c;
      const dp = c - m.avant;
      m.avant = c;
      m.v = m.v * 0.78 + Math.max(-1, Math.min(1, dp * 45)) * 0.22;
      m.vu += (c - m.vu) * 0.32;
      m.g1 += (m.vu - m.g1) * 0.22;
      m.g2 += (m.g1 - m.g2) * 0.22;
      m.g3 += (m.g2 - m.g3) * 0.22;
      const r = rail.current;
      if (r) {
        if (r !== ca.r) cacher(r);
        if (ca.pouce) {
          ca.pouce.style.translate = `0 ${(m.vu * ca.course).toFixed(1)}px`;
          ca.pouce.style.setProperty("--v", m.v.toFixed(3));
        }
        for (let k = 0; k < ca.ombres.length; k++) {
          const o = ca.ombres[k]!;
          o.style.translate = `0 ${((k === 0 ? m.g1 : k === 1 ? m.g2 : m.g3) * ca.course).toFixed(1)}px`;
          o.style.setProperty("--v", m.v.toFixed(3));
        }
        poserX(ca.blocs, ca.xb, BLOCS - 1, m.vu, 3);
        poserX(ca.traits, ca.xt, TRAITS - 1, m.vu, 3.5);
        m.tout = false;
        // tout en haut ou tout en bas : le curseur s'allume un instant
        const auBord = c <= 0.0005 || c >= 0.9995;
        if (auBord && !m.auBord && Math.abs(dp) > 0) {
          r.classList.remove("bord");
          void r.offsetWidth;
          r.classList.add("bord");
          window.clearTimeout(bord);
          bord = window.setTimeout(() => r.classList.remove("bord"), 650);
        }
        m.auBord = auBord;
      }
      const pct = Math.round(cible() * 100);
      if (etiquette.current && pct !== m.pct) {
        m.pct = pct;
        etiquette.current.textContent = String(pct).padStart(2, "0");
      }
      // la partie où l'on est : le dernier repère passé
      let ici = -1;
      reps.current.forEach((x, i) => {
        if (x.f <= c + 0.004) ici = i;
      });
      if (ici !== m.ici) {
        m.ici = ici;
        if (partie.current) partie.current.textContent = ici >= 0 ? reps.current[ici]!.nom : "";
        setIci(ici);
      }
      if (Math.abs(c - m.vu) > 1e-4 || Math.abs(m.v) > 0.003 || Math.abs(m.g3 - m.vu) > 1e-4) raf = requestAnimationFrame(boucle);
    };
    const pousser = () => {
      raf ||= requestAnimationFrame(boucle);
    };
    relance.current = () => {
      m.ici = -2;
      ca.r = null;
      pousser();
    };
    const mesurer = () => {
      const H = z ? z.scrollHeight : document.documentElement.scrollHeight;
      const h = z ? z.clientHeight : window.innerHeight;
      const t = Math.min(1, Math.max(0.08, h / H));
      const utile = H - h > h * 0.1;
      setEtat((e) => (Math.abs(e.t - t) < 1e-3 && e.utile === utile ? e : { t, utile }));
      // les repères : les titres de la page (pas ceux d'un dossier ouvert), là où ils arrivent en haut de l'écran
      const course = H - h;
      const l: Repere[] = [];
      if (course > 0)
        (z ? z.querySelectorAll(":is(h1, h2, h3)") : document.querySelectorAll(".c-main :is(h1, h2, h3)")).forEach((e) => {
          if ((!z && e.closest(".c-dos")) || e.closest("[hidden]") || !e.getClientRects().length) return;
          const nom = nomDe(e);
          if (!nom) return;
          const haut = z ? e.getBoundingClientRect().top - z.getBoundingClientRect().top + z.scrollTop : e.getBoundingClientRect().top + window.scrollY;
          const f = Math.min(1, Math.max(0, (haut - h * 0.2) / course));
          if (l.length && f - l[l.length - 1]!.f < 0.02) return;
          l.push({ f, nom });
        });
      const avant = reps.current;
      if (avant.length !== l.length || avant.some((x, i) => Math.abs(x.f - l[i]!.f) > 0.002 || x.nom !== l[i]!.nom)) {
        reps.current = l;
        setReperes(l);
        m.ici = -2;
      }
      pousser();
    };
    // la barre s'allume : tous les blocs et traits reçoivent leur distance au curseur (les délais de la vague en dépendent)
    let allumee = false;
    const defile = () => {
      if (!allumee) m.tout = true;
      allumee = true;
      pousser();
      setActif(true);
      window.clearTimeout(repos.current);
      repos.current = window.setTimeout(() => {
        allumee = false;
        setActif(false);
      }, 1100);
    };
    mesurer();
    const ro = new ResizeObserver(mesurer);
    if (z) {
      ro.observe(z);
      Array.from(z.children).forEach((c) => ro.observe(c));
    } else ro.observe(document.body);
    const source: HTMLElement | Window = z ?? window;
    source.addEventListener("scroll", defile, { passive: true });
    window.addEventListener("resize", mesurer);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.clearTimeout(repos.current);
      window.clearTimeout(bord);
      source.removeEventListener("scroll", defile);
      window.removeEventListener("resize", mesurer);
    };
  }, [cle, zone]);

  // le rail vient d'apparaître (ou ses repères ont changé) : on lui donne tout de suite sa position
  useEffect(() => {
    relance.current();
  }, [etat.utile, reperes]);

  /** Aller à l'endroit montré par le doigt sur le rail (le milieu du curseur suit le doigt), aimanté par les repères. */
  const aller = (y: number) => {
    const r = rail.current?.getBoundingClientRect();
    if (!r) return;
    const z = zone?.current ?? null;
    const course = z ? z.scrollHeight - z.clientHeight : document.documentElement.scrollHeight - window.innerHeight;
    const libre = r.height * (1 - etat.t);
    let p = libre > 0 ? Math.min(1, Math.max(0, (y - r.top - (r.height * etat.t) / 2) / libre)) : 0;
    const k = reps.current.findIndex((x) => Math.abs(x.f - p) < AIMANT);
    if (k >= 0) p = reps.current[k]!.f;
    if (k !== colle) {
      setColle(k);
      if (k >= 0) navigator.vibrate?.(8);
    }
    if (z) {
      z.scrollTo({ top: p * course, behavior: "instant" as ScrollBehavior });
      return;
    }
    const lenis = (window as Window & { __lenis?: Lenis }).__lenis;
    if (lenis) lenis.scrollTo(p * course, { immediate: true });
    else window.scrollTo({ top: p * course, behavior: "instant" as ScrollBehavior });
  };
  const lacher = () => {
    setTient(false);
    setColle(-1);
  };

  const z0 = Boolean(zone);
  if (!etat.utile) return null;
  return (
    <div
      ref={rail}
      className={`c-defile dm${z0 ? " dans" : ""}${actif || tient ? " on" : ""}${tient ? " tient" : ""}`}
      style={{ "--t": etat.t } as CSSProperties}
      aria-hidden="true"
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        setTient(true);
        aller(e.clientY);
      }}
      onPointerMove={(e) => tient && aller(e.clientY)}
      onPointerUp={lacher}
      onPointerCancel={lacher}
    >
      {Array.from({ length: BLOCS }, (_, i) => (
        <s key={`b${i}`} className="c-defile-bloc" style={{ "--i": i } as CSSProperties} />
      ))}
      {Array.from({ length: TRAITS }, (_, i) => (
        <s key={`t${i}`} className="c-defile-trait" style={{ "--i": i } as CSSProperties} />
      ))}
      {reperes.map((x, i) => (
        <s key={`r${i}`} className={`c-defile-rep${colle === i ? " colle" : ""}${ici === i ? " ici" : i < ici ? " passe" : ""}`} style={{ "--f": x.f, "--k": i } as CSSProperties}>
          <em>{x.nom}</em>
        </s>
      ))}
      {[3, 2, 1].map((g) => (
        <i key={g} className="c-defile-pouce c-defile-ombre" data-g={g} />
      ))}
      <i className="c-defile-pouce">
        <b>
          <span ref={etiquette}>00</span>
          <small ref={partie} />
        </b>
      </i>
    </div>
  );
}
