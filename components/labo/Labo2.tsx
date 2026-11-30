"use client";

/** Labo, deuxième série : textes, cartes, médias, retours, navigation, fonds. */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as PE, type ReactNode } from "react";
import { Icone, type NomIcone } from "@/components/Icone";
import { Teodor } from "@/components/teodor/Teodor";

const calme = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const deux = (n: number) => String(n).padStart(2, "0");
const OUVERTURE = new Date("2026-12-01T00:00:00+01:00").getTime();
const AUBE_DEBUT = new Date("2026-12-03T00:00:00+01:00").getTime();
const AUBE_FIN = new Date("2027-06-03T00:00:00+02:00").getTime();

function useVu<T extends Element>(seuil = 0.25) {
  const ref = useRef<T>(null);
  const [vu, setVu] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVu(!!e?.isIntersecting), { threshold: seuil });
    io.observe(el);
    return () => io.disconnect();
  }, [seuil]);
  return [ref, vu] as const;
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

/* ================= Teodor en haut ================= */

export function TeodorHaut() {
  const [humeur, setHumeur] = useState<"joie" | "surpris">("joie");
  return (
    <div className="lb-teodor" onPointerDown={() => setHumeur("surpris")} onPointerUp={() => setHumeur("joie")} onPointerLeave={() => setHumeur("joie")}>
      <Teodor humeur={humeur} coins="etoiles" />
    </div>
  );
}

/* ================= Global ================= */

/** Barre de lecture : elle se remplit en descendant la page. */
export function BarreLecture() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const maj = () => {
      raf = 0;
      const h = document.documentElement.scrollHeight - window.innerHeight;
      ref.current?.style.setProperty("--p", String(h > 0 ? window.scrollY / h : 0));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(maj);
    };
    maj();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return <div ref={ref} className="lb-lecture" aria-hidden="true" />;
}

/* ================= Textes ================= */

export function TexteBrillant() {
  return <b className="lb-brillant">Franck J.H. Christen</b>;
}

export function MachineAEcrire() {
  const phrases = useMemo(() => ["Polymath.", "Autoromantiker.", "H.M.B.K.", "Bienvenue dans Odyssée."], []);
  const [ref, vu] = useVu<HTMLDivElement>(0.4);
  const [txt, setTxt] = useState("");
  useEffect(() => {
    if (!vu) return;
    let i = 0;
    let n = 0;
    let efface = false;
    let id = 0;
    const pas = () => {
      const p = phrases[i]!;
      if (!efface) {
        n++;
        setTxt(p.slice(0, n));
        if (n === p.length) {
          efface = true;
          id = window.setTimeout(pas, 1300);
          return;
        }
      } else {
        n--;
        setTxt(p.slice(0, n));
        if (n === 0) {
          efface = false;
          i = (i + 1) % phrases.length;
        }
      }
      id = window.setTimeout(pas, efface ? 35 : 75);
    };
    id = window.setTimeout(pas, 300);
    return () => window.clearTimeout(id);
  }, [vu, phrases]);
  return (
    <div ref={ref} className="lb-machine">
      <span>{txt}</span>
      <i />
    </div>
  );
}

export function MotsQuiTournent() {
  const mots = ["chercher", "relier", "créer", "rêver"];
  const [k, setK] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setK((x) => (x + 1) % mots.length), 2000);
    return () => window.clearInterval(id);
  }, [mots.length]);
  return (
    <p className="lb-tourne">
      Ici, on aime{" "}
      <span className="lb-tourne-boite">
        <span key={k}>{mots[k]}</span>
      </span>
    </p>
  );
}

/** Les mots s'allument un à un en descendant. */
export function RevelationDefilement() {
  const texte =
    "Depuis toujours, je vis, je vois, je mange, je fais, je parle, je pense et je rêve différemment. Ce site sert à montrer ce que je fais, en tant que polymath, au quotidien.";
  const ref = useRef<HTMLParagraphElement>(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const maj = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const h = window.innerHeight;
      setP(Math.min(1, Math.max(0, (h * 0.85 - r.top) / (r.height + h * 0.35))));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(maj);
    };
    maj();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const mots = texte.split(" ");
  return (
    <p ref={ref} className="lb-revele">
      {mots.map((m, k) => (
        <span key={k} style={{ opacity: k / mots.length < p ? 1 : 0.14 }}>
          {m}{" "}
        </span>
      ))}
    </p>
  );
}

export function LettresVague() {
  const [jeu, setJeu] = useState(0);
  return (
    <button type="button" className="lb-vague" key={jeu} onPointerEnter={() => setJeu((x) => x + 1)} onClick={() => setJeu((x) => x + 1)}>
      {[..."ODYSSÉE"].map((c, k) => (
        <span key={k} style={{ animationDelay: `${k * 55}ms` }}>
          {c}
        </span>
      ))}
    </button>
  );
}

export function Glitch() {
  return (
    <b className="lb-glitch" data-t="ERREUR ÉTRANGE">
      ERREUR ÉTRANGE
    </b>
  );
}

/* ================= Temps ================= */

function Volet({ v }: { v: string }) {
  const [anc, setAnc] = useState(v);
  const [tourne, setTourne] = useState(false);
  useEffect(() => {
    if (v === anc) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- l'animation part quand le chiffre change
    setTourne(true);
    const id = window.setTimeout(() => {
      setAnc(v);
      setTourne(false);
    }, 520);
    return () => window.clearTimeout(id);
  }, [v, anc]);
  return (
    <span className={`lb-volet${tourne ? " tourne" : ""}`}>
      <span className="haut">{v}</span>
      <span className="bas">{anc}</span>
      <span className="rabat-haut">{anc}</span>
      <span className="rabat-bas">{v}</span>
    </span>
  );
}

export function HorlogeVolets() {
  const t = useMaintenant();
  const r = Math.max(0, OUVERTURE - (t ?? OUVERTURE));
  const parts: [string, string][] = [
    [deux(Math.floor(r / 864e5)), "jours"],
    [deux(Math.floor(r / 36e5) % 24), "heures"],
    [deux(Math.floor(r / 6e4) % 60), "minutes"],
    [deux(Math.floor(r / 1e3) % 60), "secondes"],
  ];
  return (
    <div className="lb-horloge">
      {parts.map(([v, u]) => (
        <div key={u}>
          <div className="lb-horloge-paire">
            <Volet v={v[0]!} />
            <Volet v={v[1]!} />
          </div>
          <small>{u}</small>
        </div>
      ))}
    </div>
  );
}

export function AnneauAube() {
  const t = useMaintenant(60000);
  const [ref, vu] = useVu<HTMLDivElement>(0.5);
  const p = t === null ? 0 : Math.min(1, Math.max(0, (t - AUBE_DEBUT) / (AUBE_FIN - AUBE_DEBUT)));
  const affiche = vu ? Math.max(p, 0.004) : 0;
  const R = 52;
  const C = 2 * Math.PI * R;
  return (
    <div ref={ref} className="lb-anneau-aube">
      <svg viewBox="0 0 130 130">
        <circle cx="65" cy="65" r={R} className="fond" />
        <circle cx="65" cy="65" r={R} className="plein" style={{ strokeDasharray: C, strokeDashoffset: C * (1 - affiche) }} />
      </svg>
      <div>
        <b>{Math.round(p * 100)}%</b>
        <small>{t !== null && t < AUBE_DEBUT ? `L’AUBE · J-${Math.ceil((AUBE_DEBUT - t) / 864e5)}` : "L’AUBE"}</small>
      </div>
    </div>
  );
}

/* ================= Cartes ================= */

/** Carte holographique : reflets arc-en-ciel qui suivent l'inclinaison. */
export function CarteHolo() {
  const [p, setP] = useState<[number, number]>([0.5, 0.5]);
  const [actif, setActif] = useState(false);
  return (
    <div
      className={`lb-holo${actif ? " on" : ""}`}
      style={{ "--px": p[0], "--py": p[1] } as CSSProperties}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setP([(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]);
        setActif(true);
      }}
      onPointerLeave={() => (setActif(false), setP([0.5, 0.5]))}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/blason-christen.jpg" alt="" />
      <i className="lb-holo-arc" />
      <i className="lb-holo-reflet" />
      <div className="lb-holo-txt">
        <small>CARTE N° 001</small>
        <b>Christen</b>
      </div>
    </div>
  );
}

/** Pile de cartes : on balaie la première, la suivante arrive. */
export function PileCartes() {
  const cartes = useMemo(
    () => [
      ["Chercher partout, relier ce qui semble séparé.", "La polymathie"],
      ["S’aimer soi-même comme on aime un paysage.", "L’autoromantisme"],
      ["Je fais tout différemment.", "Franck"],
      ["La mise à jour sortira au plus tard le 5 décembre.", "Odyssée"],
    ],
    [],
  );
  const [ordre, setOrdre] = useState([0, 1, 2, 3]);
  const [dx, setDx] = useState(0);
  const depart = useRef<number | null>(null);
  const [tenu, setTenu] = useState(false);
  const [part, setPart] = useState(0);
  const lacher = () => {
    if (Math.abs(dx) > 80) {
      setPart(Math.sign(dx));
      window.setTimeout(() => {
        setOrdre((o) => [...o.slice(1), o[0]!]);
        setPart(0);
        setDx(0);
      }, 260);
    } else setDx(0);
    depart.current = null;
    setTenu(false);
  };
  return (
    <div className="lb-pile">
      {ordre
        .slice(0, 3)
        .reverse()
        .map((i, rang) => {
          const pos = 2 - rang;
          const dessus = pos === 0;
          const x = dessus ? (part ? part * 420 : dx) : 0;
          return (
            <div
              key={i}
              className={`lb-pile-carte${dessus && tenu ? " tenue" : ""}`}
              style={{ transform: `translate(${x}px, ${pos * 10}px) rotate(${x / 18}deg) scale(${1 - pos * 0.05})`, zIndex: 3 - pos, opacity: dessus && part ? 0 : 1 }}
              onPointerDown={
                dessus
                  ? (e) => {
                      depart.current = e.clientX;
                      setTenu(true);
                      e.currentTarget.setPointerCapture(e.pointerId);
                    }
                  : undefined
              }
              onPointerMove={dessus ? (e) => tenu && depart.current !== null && setDx(e.clientX - depart.current) : undefined}
              onPointerUp={dessus ? lacher : undefined}
              onPointerCancel={dessus ? lacher : undefined}
            >
              <q>{cartes[i]![0]}</q>
              <small>— {cartes[i]![1]}</small>
            </div>
          );
        })}
      <span className="lb-pile-aide">← glisse la carte →</span>
    </div>
  );
}

export function CarteRetournee() {
  const [dos, setDos] = useState(false);
  return (
    <button type="button" className={`lb-retourne${dos ? " dos" : ""}`} onClick={() => setDos((d) => !d)}>
      <span className="face">
        <small>{"// QUESTION"}</small>
        <b>Que veut dire TTHPI ?</b>
        <em>touche pour retourner</em>
      </span>
      <span className="face arriere">
        <small>{"// RÉPONSE"}</small>
        <b>Très très haut potentiel intellectuel.</b>
        <em>touche pour revenir</em>
      </span>
    </button>
  );
}

/** Avant / après : on fait glisser la séparation. */
export function AvantApres() {
  const [p, setP] = useState(0.5);
  const tient = useRef(false);
  const bouge = (x: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    setP(Math.min(1, Math.max(0, (x - r.left) / r.width)));
  };
  return (
    <div
      className="lb-avap"
      style={{ "--p": p } as CSSProperties}
      onPointerDown={(e) => {
        tient.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        bouge(e.clientX, e.currentTarget);
      }}
      onPointerMove={(e) => tient.current && bouge(e.clientX, e.currentTarget)}
      onPointerUp={() => (tient.current = false)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/media/franck-poster.jpg" alt="" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="avant" src="/media/franck-enfant-900.webp" alt="" />
      <span className="lb-avap-ligne">
        <i>⟷</i>
      </span>
      <small className="g">AVANT</small>
      <small className="d">MAINTENANT</small>
    </div>
  );
}

/** Loupe : une lentille agrandit l'image sous le doigt. */
export function Loupe() {
  const [p, setP] = useState<[number, number] | null>(null);
  return (
    <div
      className="lb-loupe"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setP([e.clientX - r.left, e.clientY - r.top]);
      }}
      onPointerDown={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setP([e.clientX - r.left, e.clientY - r.top]);
      }}
      onPointerLeave={() => setP(null)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/explorer/polymathie.webp" alt="" />
      {p ? (
        <span className="lb-loupe-verre" style={{ left: p[0], top: p[1], backgroundPosition: `${-p[0] * 2.5 + 70}px ${-p[1] * 2.5 + 70}px` }} />
      ) : (
        <em>survole ou touche l’image</em>
      )}
    </div>
  );
}

/** Carrousel : défilement aimanté, la carte du centre grandit. */
export function Carrousel() {
  const images = ["/media/franck-enfant-900.webp", "/explorer/polymathie.webp", "/media/franck.jpg", "/explorer/autoromantisme.webp", "/blason-christen.jpg"];
  const ref = useRef<HTMLDivElement>(null);
  const [actif, setActif] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const maj = () => {
      const c = el.scrollLeft + el.clientWidth / 2;
      let best = 0;
      let d = Infinity;
      [...el.children].forEach((x, k) => {
        const h = x as HTMLElement;
        const dd = Math.abs(h.offsetLeft + h.offsetWidth / 2 - c);
        if (dd < d) {
          d = dd;
          best = k;
        }
      });
      setActif(best);
    };
    maj();
    el.addEventListener("scroll", maj, { passive: true });
    return () => el.removeEventListener("scroll", maj);
  }, []);
  return (
    <div className="lb-carrousel-boite">
      <div ref={ref} className="lb-carrousel">
        {images.map((s, k) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={s} src={s} alt="" className={k === actif ? "on" : ""} />
        ))}
      </div>
      <div className="lb-points">
        {images.map((s, k) => (
          <i key={s} className={k === actif ? "on" : ""} />
        ))}
      </div>
    </div>
  );
}

/** Cartes qui s'agrandissent : celle qu'on touche prend la place. */
export function CartesExtensibles() {
  const l: [string, string, string][] = [
    ["/explorer/polymathie.webp", "Polymathie", "Chercher partout."],
    ["/explorer/autoromantisme.webp", "Autoromantik", "Mit Freya."],
    ["/media/franck.jpg", "Franck", "H.M.B.K."],
  ];
  const [a, setA] = useState(0);
  return (
    <div className="lb-extens">
      {l.map(([s, t, p], k) => (
        <button key={t} type="button" className={k === a ? "on" : ""} onClick={() => setA(k)} onPointerEnter={() => setA(k)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s} alt="" />
          <span>
            <b>{t}</b>
            <small>{p}</small>
          </span>
        </button>
      ))}
    </div>
  );
}

/** Avatars avec bulle qui se balance. */
export function AvatarsBulles() {
  const gens: [string, string, string][] = [
    ["T", "Teodor", "#3550ff"],
    ["F", "Franck", "#8fd0ff"],
    ["F", "Freya", "#d58cff"],
    ["O", "Odyssée", "#3dd6b0"],
  ];
  const [s, setS] = useState<number | null>(null);
  const [inc, setInc] = useState(0);
  return (
    <div className="lb-avatars">
      {gens.map(([l, n, c], k) => (
        <button
          key={n}
          type="button"
          style={{ "--c": c } as CSSProperties}
          onPointerEnter={() => setS(k)}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setInc(((e.clientX - r.left) / r.width - 0.5) * 30);
          }}
          onPointerLeave={() => setS(null)}
          onClick={() => setS(k)}
        >
          {l}
          {s === k ? (
            <span className="lb-bulle" style={{ rotate: `${inc}deg` }}>
              {n}
            </span>
          ) : null}
        </button>
      ))}
    </div>
  );
}

/* ================= Retours ================= */

type Toast = { id: number; titre: string; texte: string; icone: NomIcone };
export function Notifications() {
  const [l, setL] = useState<Toast[]>([]);
  const n = useRef(0);
  const modeles: Omit<Toast, "id">[] = [
    { titre: "Teodor", texte: "Coucou ! Tu m’as manqué.", icone: "egg_alt" },
    { titre: "Endurreisen", texte: "Plus qu’un jour avant l’ouverture.", icone: "calendar_today" },
    { titre: "Nouvelle citation", texte: "Une étoile vient d’apparaître.", icone: "format_quote" },
    { titre: "Odyssée 0.3", texte: "Mise à jour installée.", icone: "verified" },
  ];
  const ajoute = () => {
    const id = ++n.current;
    setL((x) => [...x.slice(-2), { id, ...modeles[id % modeles.length]! }]);
    window.setTimeout(() => setL((x) => x.filter((t) => t.id !== id)), 4200);
  };
  return (
    <div className="lb-toasts-boite">
      <button type="button" className="lb-bouton" onClick={ajoute}>
        Envoyer une notification
      </button>
      <div className="lb-toasts">
        {l.map((t, k) => (
          <div key={t.id} className="lb-toast" style={{ "--k": l.length - 1 - k } as CSSProperties}>
            <span className="lb-toast-ic">
              <Icone nom={t.icone} />
            </span>
            <span>
              <b>{t.titre}</b>
              <small>{t.texte}</small>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Confettis() {
  const cv = useRef<HTMLCanvasElement>(null);
  const lance = useCallback(() => {
    const c = cv.current;
    if (!c || calme()) return;
    const g = c.getContext("2d");
    if (!g) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = c.clientWidth;
    const h = c.clientHeight;
    c.width = w * dpr;
    c.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const couleurs = ["#8fd0ff", "#1ba1e2", "#ffffff", "#d58cff", "#3dd6b0", "#ffd36b"];
    const ps = Array.from({ length: 120 }, () => {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.6;
      const v = 6 + Math.random() * 7;
      return { x: w / 2, y: h - 30, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.3, c: couleurs[Math.floor(Math.random() * couleurs.length)]!, s: 4 + Math.random() * 4 };
    });
    let t = 0;
    const pas = () => {
      t++;
      g.clearRect(0, 0, w, h);
      for (const p of ps) {
        p.vy += 0.22;
        p.vx *= 0.99;
        p.x += p.vx;
        p.y += p.vy;
        p.r += p.vr;
        g.save();
        g.translate(p.x, p.y);
        g.rotate(p.r);
        g.fillStyle = p.c;
        g.globalAlpha = Math.max(0, 1 - t / 110);
        g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
        g.restore();
      }
      if (t < 110) requestAnimationFrame(pas);
      else g.clearRect(0, 0, w, h);
    };
    requestAnimationFrame(pas);
  }, []);
  return (
    <div className="lb-confettis">
      <canvas ref={cv} />
      <button type="button" className="lb-bouton" onClick={lance}>
        🎉 Fêter l’ouverture
      </button>
    </div>
  );
}

export function CoeurEtoiles() {
  const [aime, setAime] = useState(false);
  const [n, setN] = useState(41);
  const [note, setNote] = useState(4);
  const [survol, setSurvol] = useState<number | null>(null);
  return (
    <div className="lb-coeur-boite">
      <button
        type="button"
        className={`lb-coeur${aime ? " on" : ""}`}
        onClick={() => {
          setAime((a) => !a);
          setN((x) => x + (aime ? -1 : 1));
        }}
        aria-label="J’aime"
      >
        <svg viewBox="0 0 24 24">
          <path d="M12 21.35 10.55 20C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54z" />
        </svg>
        <span className="lb-coeur-anneau" />
        <b>{n}</b>
      </button>
      <div className="lb-note" onPointerLeave={() => setSurvol(null)}>
        {[1, 2, 3, 4, 5].map((k) => (
          <button key={k} type="button" className={(survol ?? note) >= k ? "on" : ""} onPointerEnter={() => setSurvol(k)} onClick={() => setNote(k)} aria-label={`${k} étoiles`}>
            ★
          </button>
        ))}
      </div>
    </div>
  );
}

export function Squelette() {
  const [charge, setCharge] = useState(true);
  useEffect(() => {
    const id = window.setInterval(() => setCharge((c) => !c), 2600);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className={`lb-squelette${charge ? " charge" : ""}`}>
      <span className="photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {!charge ? <img src="/media/franck.jpg" alt="" /> : null}
      </span>
      <span className="lignes">
        <i>{charge ? "" : "Franck J.H. Christen"}</i>
        <i>{charge ? "" : "Polymath · H.M.B.K."}</i>
        <i>{charge ? "" : "En ligne"}</i>
      </span>
    </div>
  );
}

/* ================= Navigation ================= */

export function BarreOnglets() {
  const l: [NomIcone, string][] = [
    ["home", "Accueil"],
    ["person", "Qui"],
    ["star", "Projets"],
    ["settings", "Réglages"],
  ];
  const [a, setA] = useState(0);
  return (
    <nav className="lb-tabbar" style={{ "--i": a } as CSSProperties}>
      <i className="lb-tabbar-pastille" />
      {l.map(([ic, n], k) => (
        <button key={n} type="button" className={k === a ? "on" : ""} onClick={() => setA(k)}>
          <Icone nom={ic} />
          <span>{n}</span>
        </button>
      ))}
    </nav>
  );
}

export function MenuRadial() {
  const [o, setO] = useState(false);
  const l: NomIcone[] = ["photo_camera", "mail", "edit", "star"];
  return (
    <div className={`lb-radial${o ? " on" : ""}`}>
      {l.map((ic, k) => (
        <button key={ic} type="button" className="lb-radial-item" style={{ "--k": k } as CSSProperties} aria-label={ic} tabIndex={o ? 0 : -1}>
          <Icone nom={ic} />
        </button>
      ))}
      <button type="button" className="lb-radial-centre" onClick={() => setO((x) => !x)} aria-label="Menu">
        <span />
      </button>
    </div>
  );
}

export function Hamburger() {
  const [o, setO] = useState(false);
  return (
    <button type="button" className={`lb-hamb${o ? " on" : ""}`} onClick={() => setO((x) => !x)} aria-label="Menu">
      <i />
      <i />
      <i />
    </button>
  );
}

/* ================= Son ================= */

export function Egaliseur() {
  const [lit, setLit] = useState(true);
  return (
    <div className="lb-ega-boite">
      <div className={`lb-ega${lit ? " on" : ""}`}>
        {Array.from({ length: 24 }, (_, k) => (
          <i key={k} style={{ animationDelay: `${-((k * 137) % 900)}ms`, animationDuration: `${700 + ((k * 89) % 600)}ms` }} />
        ))}
      </div>
      <button type="button" className="lb-ega-btn" onClick={() => setLit((x) => !x)} aria-label={lit ? "Pause" : "Lecture"}>
        <Icone nom={lit ? "pause" : "play_arrow"} />
      </button>
      <div className="lb-ega-txt">
        <b>La polymathie</b>
        <small>FRANCK J.H. CHRISTEN</small>
      </div>
    </div>
  );
}

/* ================= Fonds ================= */

/** Hyperespace : les étoiles s'étirent, plus vite quand on appuie. */
export function Hyperespace() {
  const cv = useRef<HTMLCanvasElement>(null);
  const [boite, vu] = useVu<HTMLDivElement>(0.05);
  const vite = useRef(false);
  useEffect(() => {
    const c = cv.current;
    if (!c || !vu) return;
    const g = c.getContext("2d");
    if (!g) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = c.clientWidth;
    const h = c.clientHeight;
    c.width = w * dpr;
    c.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const et = Array.from({ length: 220 }, () => ({ x: (Math.random() - 0.5) * w, y: (Math.random() - 0.5) * h, z: Math.random() * w }));
    let v = 2;
    let raf = 0;
    const pas = () => {
      raf = requestAnimationFrame(pas);
      v += ((vite.current ? 26 : 2) - v) * 0.05;
      g.fillStyle = "rgba(0,0,0,.35)";
      g.fillRect(0, 0, w, h);
      for (const s of et) {
        const pz = s.z;
        s.z -= v;
        if (s.z < 1) {
          s.z = w;
          s.x = (Math.random() - 0.5) * w;
          s.y = (Math.random() - 0.5) * h;
          continue;
        }
        const k = 160 / s.z;
        const k0 = 160 / pz;
        g.strokeStyle = `rgba(190,225,255,${Math.min(1, 1.4 - s.z / w)})`;
        g.lineWidth = Math.max(0.5, 2 - s.z / (w / 2));
        g.beginPath();
        g.moveTo(w / 2 + s.x * k0, h / 2 + s.y * k0);
        g.lineTo(w / 2 + s.x * k, h / 2 + s.y * k);
        g.stroke();
      }
    };
    if (!calme()) raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [vu]);
  return (
    <div
      ref={boite}
      className="lb-hyper"
      onPointerDown={() => (vite.current = true)}
      onPointerUp={() => (vite.current = false)}
      onPointerLeave={() => (vite.current = false)}
    >
      <canvas ref={cv} />
      <span>maintiens appuyé pour accélérer</span>
    </div>
  );
}

/** Vagues : des lignes qui ondulent, déformées par le doigt. */
export function Vagues() {
  const cv = useRef<HTMLCanvasElement>(null);
  const [boite, vu] = useVu<HTMLDivElement>(0.05);
  const souris = useRef<[number, number] | null>(null);
  useEffect(() => {
    const c = cv.current;
    if (!c || !vu) return;
    const g = c.getContext("2d");
    if (!g) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = c.clientWidth;
    const h = c.clientHeight;
    c.width = w * dpr;
    c.height = h * dpr;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    let raf = 0;
    const t0 = performance.now();
    const pas = (n: number) => {
      raf = requestAnimationFrame(pas);
      const t = (n - t0) / 1000;
      g.clearRect(0, 0, w, h);
      const m = souris.current;
      for (let l = 0; l < 14; l++) {
        const y0 = (h / 15) * (l + 1);
        g.beginPath();
        for (let x = 0; x <= w; x += 6) {
          let y = y0 + Math.sin(x * 0.018 + t * 1.2 + l * 0.5) * 7 + Math.sin(x * 0.007 - t * 0.6 + l) * 9;
          if (m) {
            const d = Math.hypot(x - m[0], y0 - m[1]);
            y += Math.max(0, 1 - d / 120) * (y0 < m[1] ? -22 : 22);
          }
          if (x === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.strokeStyle = `hsla(${200 + l * 6}, 90%, ${55 + l * 2}%, ${0.25 + (l / 14) * 0.5})`;
        g.lineWidth = 1.2;
        g.stroke();
      }
    };
    if (!calme()) raf = requestAnimationFrame(pas);
    else pas(t0);
    return () => cancelAnimationFrame(raf);
  }, [vu]);
  const bouge = (e: PE<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    souris.current = [e.clientX - r.left, e.clientY - r.top];
  };
  return (
    <div ref={boite} className="lb-vagues" onPointerMove={bouge} onPointerDown={bouge} onPointerLeave={() => (souris.current = null)}>
      <canvas ref={cv} />
    </div>
  );
}

/** Lumière qui suit le doigt dans une zone sombre, révélant une grille. */
export function Lampe({ children }: { children?: ReactNode }) {
  const [p, setP] = useState<[number, number]>([50, 50]);
  return (
    <div
      className="lb-lampe"
      style={{ "--x": `${p[0]}%`, "--y": `${p[1]}%` } as CSSProperties}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setP([((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100]);
      }}
    >
      {children}
    </div>
  );
}
