"use client";

/**
 * Limite de vitesse du défilement, sur tout le site.
 *
 * Le navigateur laisse défiler aussi vite qu'on lance : une pichenette sur iPhone ou un tour de molette
 * dépasse 8 000 px/s, et les animations liées au défilement (la vitrine Pulpys, les parallaxes, la barre)
 * sautent des étapes. Ici, la page (et chaque zone qui défile à l'intérieur) ne dépasse jamais VMAX.
 *
 *  — Molette / pavé tactile : chaque cran pousse une cible ; la page la rattrape en douceur, sans dépasser VMAX.
 *    Ce qu'on lance de trop (au-delà d'un écran d'avance) est oublié : quand on s'arrête, la page s'arrête.
 *  — Doigt : la page suit le doigt (1:1 tant qu'il va moins vite que VMAX), puis l'élan au lâcher est plafonné
 *    à VMAX et freine comme sur iOS. Un appui pendant l'élan l'arrête, sans déclencher de clic.
 *  — Clavier : espace, Page préc./suiv., flèches passent par le même moteur.
 *
 * Ce qui garde la main : les gestes de côté (carrousels), les champs de texte, les zones en
 * « touch-action: none » ou « pan-x » (la barre de défilement qu'on tire, les jeux, les disques),
 * le zoom (Ctrl + molette) et tout geste qu'un autre composant a déjà retenu (preventDefault).
 */
import { useEffect } from "react";

/** vitesse maximale en px/s : environ 2,8 écrans par seconde, bornée */
const vmax = () => Math.min(2800, Math.max(1800, window.innerHeight * 2.8));
/** freinage de l'élan : celui d'iOS (0,998 par milliseconde) */
const FREIN = Math.log(0.998) * 1000;

type Zone = HTMLElement | null; // null : la page entière

const CHAMP = "input, textarea, select, [contenteditable=''], [contenteditable='true']";
const ACTIVABLE = "button, a[href], summary, [role='button'], [role='tab'], [role='switch'], [role='checkbox'], [role='radio'], [role='menuitem'], label";

const racineBloquee = () => {
  const h = getComputedStyle(document.documentElement).overflowY;
  const b = getComputedStyle(document.body).overflowY;
  return h === "hidden" || h === "clip" || b === "hidden" || b === "clip";
};

/** la zone qui défile sous l'élément (la plus proche), ou null pour la page */
const zoneDe = (depart: Element | null): Zone => {
  let e = depart;
  while (e && e !== document.body && e !== document.documentElement) {
    if (e instanceof HTMLElement && e.scrollHeight > e.clientHeight + 1) {
      const o = getComputedStyle(e).overflowY;
      if (o === "auto" || o === "scroll") return e;
    }
    e = e.parentElement;
  }
  return null;
};

/** le geste vertical est-il permis par touch-action sur le chemin ? (none, ou pan-x sans pan-y : non) */
const vertical = (depart: Element | null) => {
  for (let e = depart; e; e = e.parentElement) {
    const t = getComputedStyle(e).touchAction;
    if (t === "none") return false;
    if (t.includes("pan-x") && !t.includes("pan-y")) return false;
    if (t.includes("pinch-zoom") && !t.includes("pan")) return false;
  }
  return true;
};

const lire = (z: Zone) => (z ? z.scrollTop : window.scrollY);
const borne = (z: Zone) =>
  z ? z.scrollHeight - z.clientHeight : Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
const ecrire = (z: Zone, y: number) => {
  if (z) z.scrollTop = y;
  else window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
};

export function LimiteDefile() {
  useEffect(() => {
    // le moteur : une seule zone animée à la fois
    const m = {
      mode: "" as "" | "roue" | "doigt" | "elan",
      zone: null as Zone,
      pos: 0, // position voulue (en flottant : le navigateur arrondit)
      cible: 0, // molette et doigt : où l'on va
      v: 0, // élan (px/s)
      ecrit: 0, // la dernière valeur écrite, pour voir si quelqu'un d'autre a fait défiler
      max: 0,
      raf: 0,
      t: 0,
    };

    const arreter = () => {
      m.mode = "";
      m.v = 0;
      if (m.raf) cancelAnimationFrame(m.raf);
      m.raf = 0;
    };

    const prendre = (z: Zone) => {
      if (m.zone !== z || !m.mode) {
        m.zone = z;
        m.pos = lire(z);
        m.cible = m.pos;
        m.ecrit = m.pos;
        m.v = 0;
      }
      m.max = borne(z);
    };

    const boucle = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - m.t) / 1000));
      m.t = now;
      const reel = lire(m.zone);
      // quelqu'un d'autre a fait défiler (une ancre, la barre qu'on tire) : on lui laisse la main
      if (Math.abs(reel - m.ecrit) > 3) {
        if (m.mode === "doigt") {
          m.pos = reel;
          m.cible = reel;
          m.ecrit = reel;
        } else {
          arreter();
          return;
        }
      }
      const lim = vmax();
      const pas = lim * dt;
      if (m.mode === "elan") {
        m.v *= Math.exp(FREIN * dt);
        m.pos += m.v * dt;
        if (Math.abs(m.v) < 12 || m.pos <= 0 || m.pos >= m.max) arreter();
      } else {
        const ecart = m.cible - m.pos;
        // doigt : 1:1 tant qu'on reste sous la limite ; molette : on rattrape la cible en douceur
        let d = m.mode === "doigt" ? ecart : ecart * (1 - Math.exp(-dt * 14));
        if (d > pas) d = pas;
        else if (d < -pas) d = -pas;
        m.pos += d;
        if (m.mode === "roue" && Math.abs(m.cible - m.pos) < 0.5) {
          m.pos = m.cible;
          m.mode = "";
        }
      }
      m.pos = Math.min(m.max, Math.max(0, m.pos));
      if (Math.abs(m.pos - reel) >= 0.5 || !m.mode) ecrire(m.zone, m.pos);
      m.ecrit = lire(m.zone);
      m.raf = m.mode ? requestAnimationFrame(boucle) : 0;
    };
    const lancer = () => {
      if (m.raf) return;
      m.t = performance.now();
      m.raf = requestAnimationFrame(boucle);
    };

    /** pousser la cible (molette, clavier) ; l'avance est bornée : ce qu'on lance de trop est oublié */
    const pousser = (z: Zone, d: number) => {
      if (m.mode !== "roue" || m.zone !== z) {
        arreter();
        prendre(z);
      }
      m.max = borne(z);
      m.mode = "roue";
      const avance = Math.max(vmax() * 0.3, window.innerHeight);
      m.cible = Math.min(m.max, Math.max(0, m.cible + d));
      m.cible = Math.min(m.pos + avance, Math.max(m.pos - avance, m.cible));
      lancer();
    };

    // ---------- molette ----------
    const molette = (e: WheelEvent) => {
      if (e.defaultPrevented || e.ctrlKey || !e.cancelable) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // de côté : le navigateur s'en charge
      if (document.documentElement.classList.contains("nav-vt")) return;
      const z = zoneDe(e.target as Element);
      if (!z && racineBloquee()) return;
      e.preventDefault();
      const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1;
      pousser(z, e.deltaY * k);
    };

    // ---------- clavier ----------
    const clavier = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const cible = e.target as Element | null;
      if (cible?.closest?.(CHAMP)) return;
      const page = window.innerHeight * 0.85;
      let d = 0;
      if (e.key === " " || e.key === "Spacebar") {
        if (cible?.closest?.(ACTIVABLE)) return; // espace sur un bouton : il s'active
        d = e.shiftKey ? -page : page;
      } else if (e.key === "PageDown") d = page;
      else if (e.key === "PageUp") d = -page;
      else if (e.key === "ArrowDown") d = 64;
      else if (e.key === "ArrowUp") d = -64;
      else return;
      if (cible?.closest?.("[role='slider'], [role='listbox'], [role='menu'], [role='radiogroup'], [role='tablist']")) return;
      const z = zoneDe(cible && cible !== document.body ? cible : null);
      if (!z && racineBloquee()) return;
      e.preventDefault();
      pousser(z, d);
    };

    // ---------- doigt ----------
    const g = {
      etat: "" as "" | "attente" | "nous" | "non",
      x0: 0,
      y0: 0,
      y: 0,
      bouge: 0,
      cible: null as Element | null,
      pointeur: -1,
      traces: [] as { t: number; y: number }[],
      sansClic: 0, // jusqu'à quand on avale le clic qui suit
    };

    const pointeurBas = (e: PointerEvent) => {
      if (e.pointerType === "touch") g.pointeur = e.pointerId;
    };

    const debut = (e: TouchEvent) => {
      // notre écoute de « touchmove » passe en dernier : on voit ce que les autres composants ont retenu
      window.removeEventListener("touchmove", bouge);
      window.addEventListener("touchmove", bouge, { passive: false });
      if (e.touches.length > 1) {
        g.etat = "non";
        return;
      }
      // un appui pendant l'élan l'arrête net, et ne clique pas
      if (m.mode === "elan" && Math.abs(m.v) > 60) g.sansClic = performance.now() + 450;
      if (m.mode === "elan" || m.mode === "roue") arreter();
      const t = e.touches[0]!;
      g.etat = "attente";
      g.x0 = t.clientX;
      g.y0 = t.clientY;
      g.y = t.clientY;
      g.bouge = 0;
      g.cible = e.target as Element;
      g.traces.length = 0;
    };

    const bouge = (e: TouchEvent) => {
      if (!g.etat || g.etat === "non") return;
      if (e.touches.length > 1) {
        if (g.etat === "nous") lacher(false);
        g.etat = "non";
        return;
      }
      const t = e.touches[0]!;
      if (g.etat === "attente") {
        const dx = t.clientX - g.x0;
        const dy = t.clientY - g.y0;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 4) return;
        const c = g.cible;
        if (
          !e.cancelable ||
          Math.abs(dx) > Math.abs(dy) ||
          document.documentElement.classList.contains("nav-vt") ||
          c?.closest?.(CHAMP) ||
          !vertical(c)
        ) {
          g.etat = "non";
          return;
        }
        const z = zoneDe(c);
        if (!z && racineBloquee()) {
          g.etat = "non";
          return;
        }
        g.etat = "nous";
        arreter();
        prendre(z);
        m.mode = "doigt";
        // comme quand le navigateur prend un défilement : le pointeur est annulé pour l'élément touché
        if (g.pointeur >= 0 && c) {
          try {
            c.dispatchEvent(new PointerEvent("pointercancel", { pointerId: g.pointeur, pointerType: "touch", bubbles: true }));
          } catch {}
        }
        lancer();
      }
      // un autre composant a retenu ce mouvement (tirer pour une pensée, bord de page) : on ne bouge pas la page
      const retenu = e.defaultPrevented;
      if (e.cancelable) e.preventDefault();
      const d = g.y - t.clientY;
      g.y = t.clientY;
      g.bouge += Math.abs(d);
      const now = performance.now();
      g.traces.push({ t: now, y: t.clientY });
      while (g.traces.length > 2 && now - g.traces[0]!.t > 100) g.traces.shift();
      if (retenu || m.mode !== "doigt") return;
      m.max = borne(m.zone);
      m.cible = Math.min(m.max, Math.max(0, m.cible + d));
      const avance = vmax() * 0.15; // le doigt file trop vite : la page ne prend pas de retard
      m.cible = Math.min(m.pos + avance, Math.max(m.pos - avance, m.cible));
      lancer();
    };

    const lacher = (elan: boolean) => {
      if (g.bouge > 8) g.sansClic = performance.now() + 350;
      let v = 0;
      const tr = g.traces;
      const now = performance.now();
      if (elan && tr.length >= 2 && now - tr[tr.length - 1]!.t < 60) {
        const a = tr[0]!;
        const b = tr[tr.length - 1]!;
        if (b.t - a.t > 8) v = ((a.y - b.y) / (b.t - a.t)) * 1000;
      }
      const lim = vmax();
      v = Math.min(lim, Math.max(-lim, v));
      if (m.mode === "doigt") {
        if (Math.abs(v) > 40) {
          m.mode = "elan";
          m.v = v;
          lancer();
        } else {
          // le reste du chemin jusqu'au doigt, puis repos
          m.mode = "roue";
          lancer();
        }
      }
    };

    const fin = (e: TouchEvent) => {
      if (e.touches.length) return;
      const etait = g.etat;
      g.etat = "";
      g.pointeur = -1;
      if (etait === "nous") lacher(e.type === "touchend");
    };

    const clic = (e: MouseEvent) => {
      if (performance.now() < g.sansClic) {
        e.preventDefault();
        e.stopPropagation();
        g.sansClic = 0;
      }
    };

    const redim = () => {
      if (m.mode) m.max = borne(m.zone);
    };

    window.addEventListener("wheel", molette, { passive: false });
    // notre écoute du clavier passe en dernier (les menus qui gèrent les flèches la retiennent avant nous)
    const avantClavier = () => {
      window.removeEventListener("keydown", clavier);
      window.addEventListener("keydown", clavier);
    };
    window.addEventListener("keydown", avantClavier, true);
    window.addEventListener("keydown", clavier);
    window.addEventListener("pointerdown", pointeurBas, { capture: true, passive: true });
    window.addEventListener("touchstart", debut, { capture: true, passive: true });
    window.addEventListener("touchmove", bouge, { passive: false });
    window.addEventListener("touchend", fin, { passive: true });
    window.addEventListener("touchcancel", fin, { passive: true });
    window.addEventListener("click", clic, true);
    window.addEventListener("resize", redim);
    return () => {
      arreter();
      window.removeEventListener("wheel", molette);
      window.removeEventListener("keydown", avantClavier, true);
      window.removeEventListener("keydown", clavier);
      window.removeEventListener("pointerdown", pointeurBas, true);
      window.removeEventListener("touchstart", debut, true);
      window.removeEventListener("touchmove", bouge);
      window.removeEventListener("touchend", fin);
      window.removeEventListener("touchcancel", fin);
      window.removeEventListener("click", clic, true);
      window.removeEventListener("resize", redim);
    };
  }, []);
  return null;
}
