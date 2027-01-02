"use client";

/**
 * Les gestes du site : dix petites interactions partagées par le nouvel UI (connexion, Spirit Security, cookies,
 * Bans, codes de secours) et par le site. Rien ne rebondit ni ne grossit d'un coup ; ce qui s'ouvre se referme en
 * rejouant son ouverture à l'envers.
 *
 *  1. Bascule (toggle squash) : la pastille s'étire vers où elle va, puis se rattrape.
 *  2. Maintenir (hold to confirm) : on garde le doigt ; le bouton se remplit ; lâché trop tôt, il se vide à l'envers.
 *  3. aimant (magnetic button) : à la souris, le bouton se penche un peu vers le pointeur.
 *  4. usePilule (tap pill glide) : la pastille du choix glisse d'une option à l'autre.
 *  5. squelette (skeleton handoff) : CSS seulement (gestes.css) ; les lignes grises cèdent la place au contenu.
 *  6. progression (button to progress) : CSS seulement ; le bouton devient la barre de ce qu'il fait.
 *  7. MenuOrigine (origin aware menu) : le menu s'ouvre depuis le bouton touché, et s'y referme.
 *  8. RechercheDepliee (search expand) : la loupe s'étire en champ de recherche.
 *  9. useVitesse (velocity tilt) : ce qui défile penche selon la vitesse, puis se redresse.
 * 10. CoeurLiquide (liquid heart) : le cœur se remplit comme un verre.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "./gestes.css";

const calme = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- 1. la bascule ---------------- */

/** Un interrupteur : la pastille s'étire dans le sens du mouvement (son bord avant part le premier), puis se rattrape. */
export function Bascule({ on }: { on: boolean }) {
  return <i className={`ge-bascule${on ? " on" : ""}`} aria-hidden="true" />;
}

/* ---------------- 2. maintenir pour confirmer ---------------- */

/**
 * Un bouton qu'il faut maintenir (au doigt, à la souris, ou Entrée / Espace tenus) : il se remplit en `duree` ms,
 * puis `onFin` part. Lâché avant, il se vide à l'envers et rien ne se passe.
 */
export function Maintenir({
  onFin,
  duree = 1100,
  className = "",
  disabled = false,
  children,
  aide,
}: {
  onFin: () => void;
  duree?: number;
  className?: string;
  disabled?: boolean;
  children: ReactNode;
  /** dit aux lecteurs d'écran qu'il faut maintenir */
  aide?: string;
}) {
  const [etat, setEtat] = useState<"" | "tient" | "fait">("");
  const minuteur = useRef(0);
  const fait = useRef(false);
  useEffect(() => () => window.clearTimeout(minuteur.current), []);
  const tenir = () => {
    if (disabled || etat) return;
    fait.current = false;
    setEtat("tient");
    minuteur.current = window.setTimeout(() => {
      fait.current = true;
      setEtat("fait");
      onFin();
      minuteur.current = window.setTimeout(() => setEtat(""), 650);
    }, duree);
  };
  const lacher = () => {
    if (fait.current) return;
    window.clearTimeout(minuteur.current);
    setEtat("");
  };
  return (
    <button
      type="button"
      className={`ge-maintenir ${className}${etat ? ` ${etat}` : ""}`}
      style={{ "--ge-duree": `${duree}ms` } as CSSProperties}
      disabled={disabled}
      title={aide}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        tenir();
      }}
      onPointerUp={lacher}
      onPointerCancel={lacher}
      onLostPointerCapture={lacher}
      onKeyDown={(e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          tenir();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === " " || e.key === "Enter") lacher();
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="ge-remplit" aria-hidden="true" />
      <span className="ge-maintenir-txt">{children}</span>
    </button>
  );
}

/* ---------------- 3. l'aimant ---------------- */

const AIMANTS = ".ge-aimant, .cx :is(.cx-voie, .cx-entrer, .cx-retour, .cx-musique, .cx-pave button, .en-bt, .en-fl)";
let aimante: HTMLElement | null = null;
let veille = false;
const relacher = () => {
  aimante?.style.removeProperty("--ge-mx");
  aimante?.style.removeProperty("--ge-my");
  aimante = null;
};
/**
 * À la souris seulement (au doigt, rien ne bouge) : le bouton survolé se décale de quelques pixels vers le pointeur,
 * et revient en douceur quand on le quitte. À poser sur un conteneur : onPointerMove={aimant} onPointerLeave={aimant}.
 */
export function aimant(e: { target: EventTarget | null; clientX: number; clientY: number; pointerType?: string; type?: string }) {
  if (e.pointerType && e.pointerType !== "mouse") return;
  // la souris qui quitte la fenêtre (ou la fenêtre qui perd la main) relâche le bouton
  if (!veille) {
    veille = true;
    window.addEventListener("pointerout", (ev) => !ev.relatedTarget && relacher());
    window.addEventListener("blur", relacher);
  }
  const el = e.type === "pointerleave" ? null : ((e.target as Element | null)?.closest?.(AIMANTS) as HTMLElement | null);
  if (aimante && aimante !== el) relacher();
  if (!el || el.matches(":disabled") || calme()) return;
  aimante = el;
  const r = el.getBoundingClientRect();
  const force = Math.min(7, Math.max(3, r.width * 0.035));
  const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
  const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
  el.style.setProperty("--ge-mx", `${(dx * force).toFixed(2)}px`);
  el.style.setProperty("--ge-my", `${(dy * force * 0.6).toFixed(2)}px`);
}

/* ---------------- 4. la pastille qui glisse ---------------- */

/**
 * Sur un groupe de choix (radio, onglets, cases) : une pastille se pose derrière le choix coché et glisse jusqu'au
 * suivant. Le groupe reçoit la classe `ge-pilule` ; la pastille se règle avec --ge-pl-fond et --ge-pl-rayon.
 */
export function usePilule<T extends HTMLElement>(cle: unknown) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const g = ref.current;
    if (!g) return;
    const placer = (net: boolean) => {
      const choisi = g.querySelector<HTMLElement>('[aria-checked="true"], [aria-selected="true"]');
      const visible = g.style.getPropertyValue("--ge-pv") === "1";
      if (!choisi) {
        g.style.setProperty("--ge-pv", "0");
        return;
      }
      // la première pose (ou après un vide) se fait sur place : la pastille apparaît, elle ne vient pas de loin
      if (net || !visible) g.classList.add("ge-net");
      g.style.setProperty("--ge-px", `${choisi.offsetLeft}px`);
      g.style.setProperty("--ge-py", `${choisi.offsetTop}px`);
      g.style.setProperty("--ge-pw", `${choisi.offsetWidth}px`);
      g.style.setProperty("--ge-ph", `${choisi.offsetHeight}px`);
      g.style.setProperty("--ge-pv", "1");
      if (g.classList.contains("ge-net")) requestAnimationFrame(() => requestAnimationFrame(() => g.classList.remove("ge-net")));
    };
    placer(false);
    const ro = new ResizeObserver(() => placer(true));
    ro.observe(g);
    return () => ro.disconnect();
  }, [cle]);
  return ref;
}

/* ---------------- 7. le menu qui naît du bouton ---------------- */

export type ChoixMenu = { nom: string; agir: () => void; danger?: boolean; icone?: ReactNode };

/**
 * Un petit menu : il s'ouvre depuis le bouton touché (un disque qui s'élargit à partir de lui), ses lignes s'écrivent
 * l'une après l'autre ; il se referme vers le même point, à l'envers. Échap ou un appui ailleurs le ferment.
 */
export function MenuOrigine({ choix, etiquette, children, className = "" }: { choix: ChoixMenu[]; etiquette: string; children: ReactNode; className?: string }) {
  const bouton = useRef<HTMLButtonElement>(null);
  const [etat, setEtat] = useState<"" | "ouvert" | "ferme">("");
  const [pos, setPos] = useState<CSSProperties>({});
  const fermer = (rendre = true) => {
    setEtat((e) => (e === "ouvert" ? "ferme" : e));
    window.setTimeout(
      () => {
        setEtat("");
        if (rendre) bouton.current?.focus({ preventScroll: true });
      },
      calme() ? 0 : 240,
    );
  };
  const ouvrir = () => {
    const b = bouton.current;
    if (!b || etat) return;
    const r = b.getBoundingClientRect();
    const largeur = 230;
    const gauche = Math.max(12, Math.min(window.innerWidth - largeur - 12, r.right - largeur));
    const enBas = r.bottom + 8 + 48 * choix.length + 16 < window.innerHeight;
    // le point d'origine : le centre du bouton, dans le repère du menu
    const ox = r.left + r.width / 2 - gauche;
    const style: Record<string, string | number> = {
      left: gauche,
      width: largeur,
      "--ge-ox": `${ox}px`,
      "--ge-oy": enBas ? "-14px" : "calc(100% + 14px)",
    };
    if (enBas) style.top = r.bottom + 6;
    else style.bottom = window.innerHeight - r.top + 6;
    setPos(style as CSSProperties);
    setEtat("ouvert");
  };
  useEffect(() => {
    if (etat !== "ouvert") return;
    const touche = (e: KeyboardEvent) => e.key === "Escape" && fermer();
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [etat]);
  return (
    <>
      <button
        ref={bouton}
        type="button"
        className={`ge-menu-bt ${className}${etat === "ouvert" ? " actif" : ""}`}
        aria-haspopup="menu"
        aria-expanded={etat === "ouvert"}
        aria-label={etiquette}
        onClick={(e) => {
          e.stopPropagation();
          if (etat === "ouvert") fermer();
          else ouvrir();
        }}
      >
        {children}
      </button>
      {etat && typeof document !== "undefined"
        ? createPortal(
            <div className={`ge-menu-voile ${etat}`} onPointerDown={() => fermer(false)}>
              <div className={`ge-menu ${etat}`} role="menu" aria-label={etiquette} style={pos} onPointerDown={(e) => e.stopPropagation()}>
                {choix.map((c, i) => (
                  <button
                    key={c.nom}
                    type="button"
                    role="menuitem"
                    className={c.danger ? "danger" : undefined}
                    style={{ "--i": i, "--n": choix.length } as CSSProperties}
                    ref={(el) => {
                      if (el && i === 0 && etat === "ouvert" && document.activeElement === bouton.current) el.focus({ preventScroll: true });
                    }}
                    onClick={() => {
                      fermer();
                      c.agir();
                    }}
                  >
                    {c.icone}
                    <span>{c.nom}</span>
                  </button>
                ))}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}

/* ---------------- 8. la recherche qui se déplie ---------------- */

/** La loupe s'étire en champ (le texte s'y écrit tout de suite) ; la croix vide le champ et le replie à l'envers. */
export function RechercheDepliee({ valeur, changer, etiquette, fermerLabel, className = "" }: { valeur: string; changer: (v: string) => void; etiquette: string; fermerLabel: string; className?: string }) {
  const [ouvert, setOuvert] = useState(false);
  const champ = useRef<HTMLInputElement>(null);
  const replier = () => {
    changer("");
    setOuvert(false);
  };
  useEffect(() => {
    if (!ouvert) return;
    const touche = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || document.querySelector(".ge-menu-voile.ouvert")) return;
      changer("");
      setOuvert(false);
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [ouvert, changer]);
  return (
    <div className={`ge-recherche ${className}${ouvert ? " ouvert" : ""}`} role="search">
      <button
        type="button"
        className="ge-recherche-loupe"
        aria-label={etiquette}
        aria-expanded={ouvert}
        tabIndex={ouvert ? -1 : 0}
        onClick={() => {
          setOuvert(true);
          // le champ prend la main pendant qu'il s'étire (sur iPhone, le clavier ne s'ouvre que dans le même geste)
          champ.current?.focus({ preventScroll: true });
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6" />
          <path d="M15 15l5.5 5.5" />
        </svg>
      </button>
      <input
        ref={champ}
        type="search"
        value={valeur}
        onChange={(e) => changer(e.target.value)}
        placeholder={etiquette}
        aria-label={etiquette}
        tabIndex={ouvert ? 0 : -1}
        autoComplete="off"
        spellCheck={false}
      />
      <button type="button" className="ge-recherche-x" aria-label={fermerLabel} tabIndex={ouvert ? 0 : -1} onClick={replier}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 7l10 10M17 7L7 17" />
        </svg>
      </button>
    </div>
  );
}

/* ---------------- 9. pencher selon la vitesse ---------------- */

/**
 * Sur un conteneur qui défile : sa vitesse (lissée, bornée) est écrite dans --ge-v (de -1 à 1) ; les lignes qui
 * portent `ge-penche` s'inclinent en perspective, puis se redressent quand le défilement s'arrête.
 */
export function useVitesse<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || calme()) return;
    let dernier = el.scrollTop;
    let quand = performance.now();
    let v = 0;
    let raf = 0;
    const pas = () => {
      v *= 0.86;
      if (Math.abs(v) < 0.004) v = 0;
      el.style.setProperty("--ge-v", v.toFixed(3));
      raf = v ? requestAnimationFrame(pas) : 0;
    };
    const defile = () => {
      const t = performance.now();
      const brut = (el.scrollTop - dernier) / Math.max(8, t - quand);
      dernier = el.scrollTop;
      quand = t;
      v = Math.max(-1, Math.min(1, v * 0.5 + (brut / 3) * 0.5));
      if (!raf) raf = requestAnimationFrame(pas);
    };
    el.addEventListener("scroll", defile, { passive: true });
    return () => {
      el.removeEventListener("scroll", defile);
      cancelAnimationFrame(raf);
    };
  }, []);
  return ref;
}

/* ---------------- 10. le cœur liquide ---------------- */

/** L'identifiant (au hasard) de cet appareil pour les cœurs : un cœur par appareil et par étoile. */
function appareil() {
  try {
    let id = localStorage.getItem("fjhc-appareil");
    if (!id || !/^[A-Za-z0-9_-]{16,80}$/.test(id)) {
      const a = new Uint8Array(18);
      crypto.getRandomValues(a);
      id = Array.from(a, (x) => "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_"[x & 63]).join("");
      localStorage.setItem("fjhc-appareil", id);
    }
    return id;
  } catch {
    return "";
  }
}
const MES_COEURS = "fjhc-mes-coeurs";
const lireMiens = (): string[] => {
  try {
    return JSON.parse(localStorage.getItem(MES_COEURS) ?? "[]") as string[];
  } catch {
    return [];
  }
};

const COEUR = "M12 20.3C6.4 16.5 3 13.3 3 9.3 3 6.6 5.1 4.6 7.6 4.6c1.8 0 3.4 1 4.4 2.6 1-1.6 2.6-2.6 4.4-2.6 2.5 0 4.6 2 4.6 4.7 0 4-3.4 7.2-9 11z";

/**
 * Le cœur d'une étoile (projet, citation) : touché, il se remplit de bas en haut comme un verre, la surface ondule
 * puis se calme ; le compte monte d'un cran. Un cœur par appareil : une fois donné, il reste plein. Pas enregistré
 * (stockage en pause, pas de réseau) : il se vide sans rien dire, on pourra le redonner.
 */
export function CoeurLiquide({ id, n, etiquette }: { id: string; n: number; etiquette: string }) {
  const [compte, setCompte] = useState(n);
  const [plein, setPlein] = useState(false);
  const [verse, setVerse] = useState(false);
  const [vu, setVu] = useState(false);
  useEffect(() => {
    // l'état de cet appareil n'existe qu'ici (localStorage) : il se lit après le premier rendu
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture unique du stockage local
    setPlein(lireMiens().includes(id));
    setVu(true);
  }, [id]);
  const donner = async () => {
    if (plein) return;
    const avant = compte;
    setPlein(true);
    setVerse(true);
    setCompte((c) => c + 1);
    try {
      localStorage.setItem(MES_COEURS, JSON.stringify([...lireMiens().filter((x) => x !== id), id].slice(-500)));
    } catch {}
    try {
      const r = await fetch("/api/etoiles/coeur", {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, appareil: appareil() }),
      });
      const d = (await r.json().catch(() => ({}))) as { coeurs?: number };
      if (!r.ok) throw new Error("pas enregistré");
      if (typeof d.coeurs === "number") setCompte(d.coeurs);
    } catch {
      setPlein(false);
      setCompte(avant);
      // (il se vide aussi doucement qu'il s'est rempli)
      window.setTimeout(() => setVerse(false), 1200);
      try {
        localStorage.setItem(MES_COEURS, JSON.stringify(lireMiens().filter((x) => x !== id)));
      } catch {}
    }
  };
  const clip = `ge-coeur-${id.replace(/[^A-Za-z0-9_-]/g, "")}`;
  return (
    <button
      type="button"
      className={`ge-coeur${plein ? " plein" : ""}${verse ? " verse" : ""}${vu ? "" : " pas-vu"}`}
      aria-pressed={plein}
      aria-label={`${etiquette} · ${compte}`}
      onClick={() => void donner()}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <defs>
          <clipPath id={clip}>
            <path d={COEUR} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clip})`}>
          <g className="ge-coeur-niveau">
            <path className="ge-coeur-vague arriere" d="M-24 4q3-1.6 6 0t6 0 6 0 6 0 6 0 6 0 6 0 6 0V30h-48z" />
            <path className="ge-coeur-vague" d="M-24 4q3 1.6 6 0t6 0 6 0 6 0 6 0 6 0 6 0 6 0V30h-48z" />
          </g>
        </g>
        <path className="ge-coeur-trait" d={COEUR} />
      </svg>
      <span className="ge-coeur-n" key={compte}>
        {compte}
      </span>
    </button>
  );
}
