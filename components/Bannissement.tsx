"use client";

/**
 * Le garde du bannissement, sur toutes les pages.
 *  1. Un visiteur déjà banni qui a effacé ses cookies (mais pas le stockage du navigateur) retrouve son n° de
 *     dossier et sa cause, et le site le renvoie sur la page de ban (tant que le ban n'est pas fini).
 *  2. Il repère les comportements à bannir et les signale au site (/api/bannis/signaler) :
 *     — « suspect » : SUSPECT_MAX actions interdites en moins d'une minute (clic droit, copie, glisser une image,
 *       enregistrer, imprimer, code source, outils de développement…) ;
 *     — « clics » : CLICS_MAX double-clics (ou double-tapes) en moins de 30 secondes, hors des boutons et des liens
 *       (taper vite sur un clavier, un disque ou un bouton n'est pas un abus) ;
 *     — « copie » : COPIE_MAX tentatives de copier du texte (hors des champs du visiteur) en moins de 10 minutes ;
 *     — « capture » : une capture d'écran repérée (touche Impr. écran, raccourcis de capture de Mac et de Windows).
 *       Les captures faites avec les boutons d'un téléphone ne sont visibles par aucun site : elles ne peuvent pas être repérées.
 *  Les fautes sont gardées dans le navigateur (localStorage) : recharger la page ne remet pas les compteurs à zéro.
 *  Le ban est gardé deux fois (localStorage et IndexedDB) : effacer l'un ne suffit pas. Le serveur garde en plus un
 *  sceau et la marque de l'appareil (lib/sanctions.ts). Un ban levé (cookie fjhc-gracie : le n° du dossier levé)
 *  efface ces deux copies au lieu de les remettre.
 *  3. Un navigateur piloté par un programme (navigator.webdriver) passe dans l'ombre : rien ne change pour lui,
 *     mais ce qu'il envoie est ignoré. Un lien invisible (le piège, interdit aux robots par robots.txt) fait de même
 *     pour les robots qui aspirent le site sans respecter les règles.
 *  Tant qu'il reste des chances, l'œil (Vigie.tsx) prévient : à la première faute, puis à la dernière chance.
 *  L'espace d'édition n'est pas surveillé.
 */
import { useEffect } from "react";
import { avertir, premiereFois, Vigie } from "@/components/Vigie";

const CLE = "fjhc-ban";
const FORMAT = /^FJ-[A-HJ-NP-Z]{4}-[1-9][0-9]{0,2}$/;
const SUSPECT_MAX = 12;
const SUSPECT_FENETRE = 60_000;
const CLICS_MAX = 15;
const CLICS_FENETRE = 30_000;
const COPIE_MAX = 5;
const COPIE_FENETRE = 10 * 60_000;

type Garde = { n: string; c: string; f: number };
const CLE_FAUTES = "fjhc-vigie";
type Signal = "suspect" | "clics" | "copie" | "capture";
const unAn = 400 * 24 * 3600;

function lire(): Garde | null {
  try {
    const v = localStorage.getItem(CLE);
    if (!v) return null;
    // ancien format : le numéro seul (ban Android)
    if (FORMAT.test(v)) return { n: v, c: "android", f: 0 };
    const g = JSON.parse(v) as Garde;
    return FORMAT.test(g.n) ? g : null;
  } catch {
    return null;
  }
}

/* la copie de secours du ban, dans IndexedDB */
function base(): Promise<IDBDatabase | null> {
  return new Promise((ok) => {
    try {
      const r = indexedDB.open("fjhc", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("garde");
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ok(null);
    } catch {
      ok(null);
    }
  });
}
async function lireSecours(): Promise<Garde | null> {
  const db = await base();
  if (!db) return null;
  return new Promise((ok) => {
    try {
      const r = db.transaction("garde").objectStore("garde").get(CLE);
      r.onsuccess = () => {
        const g = r.result as Garde | undefined;
        ok(g && FORMAT.test(g.n) ? g : null);
      };
      r.onerror = () => ok(null);
    } catch {
      ok(null);
    }
  });
}
async function ecrireSecours(g: Garde) {
  const db = await base();
  try {
    db?.transaction("garde", "readwrite").objectStore("garde").put(g, CLE);
  } catch {}
}
/**
 * Le ban est levé (pharmacie ou mode édition) : sa copie part de partout — localStorage, IndexedDB — et les fautes
 * déjà commises avec. Sans cela, la copie de secours remettrait le ban au retour sur le site.
 */
export async function oublierBan() {
  try {
    localStorage.removeItem(CLE);
    localStorage.removeItem(CLE_FAUTES);
  } catch {}
  const db = await base();
  await new Promise<void>((ok) => {
    try {
      if (!db) return ok();
      const tx = db.transaction("garde", "readwrite");
      tx.objectStore("garde").delete(CLE);
      tx.oncomplete = () => ok();
      tx.onerror = () => ok();
      tx.onabort = () => ok();
    } catch {
      ok();
    }
  });
}

/** garde le ban partout où le navigateur le permet */
function garder(g: Garde) {
  try {
    localStorage.setItem(CLE, JSON.stringify(g));
  } catch {}
  void ecrireSecours(g);
}

/* les fautes déjà commises (horodatées), pour que recharger la page n'efface rien */
function fautes(): Record<string, number[]> {
  try {
    const v = JSON.parse(localStorage.getItem(CLE_FAUTES) ?? "{}") as Record<string, unknown>;
    const out: Record<string, number[]> = {};
    for (const [k, l] of Object.entries(v)) if (Array.isArray(l)) out[k] = l.filter((x): x is number => typeof x === "number").slice(-40);
    return out;
  } catch {
    return {};
  }
}
function noterFautes(cause: string, liste: number[]) {
  try {
    localStorage.setItem(CLE_FAUTES, JSON.stringify({ ...fautes(), [cause]: liste }));
  } catch {}
}

function poser(nom: string, valeur: string) {
  document.cookie = `${nom}=${valeur}; path=/; max-age=${unAn}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
}

export function Bannissement() {
  useEffect(() => {
    // 1. le ban gardé dans le navigateur (localStorage, sinon la copie IndexedDB)
    // le n° d'un dossier levé (cookie posé à la levée) : sa copie ne doit plus rebannir
    const gracie = document.cookie.split("; ").find((c) => c.startsWith("fjhc-gracie="))?.slice(12) ?? "";
    const retablir = (g: Garde) => {
      if (g.n === gracie) {
        void oublierBan();
        return false;
      }
      garder(g);
      // tous les bans sont définitifs : même un ancien ban « à durée » ne s'efface plus
      if (!document.cookie.split("; ").some((c) => c === `${CLE}=${g.n}`)) {
        poser(CLE, g.n);
        poser("fjhc-ban-cause", g.c);
        location.replace("/banni");
        return true;
      }
      return false;
    };
    const g = lire();
    if (g && retablir(g)) return;
    if (!g)
      void lireSecours().then((s) => {
        if (s) retablir(s);
      });
    if (location.pathname.startsWith("/edition") || location.pathname.startsWith("/banni")) return;
    // 3. un navigateur piloté par un programme : dans l'ombre (une fois par visite)
    try {
      if (navigator.webdriver && !sessionStorage.getItem("fjhc-ombre")) {
        sessionStorage.setItem("fjhc-ombre", "1");
        void fetch("/api/bannis/signaler", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ cause: "ombre" }) })
          .then((r) => r.text())
          .catch(() => undefined);
      }
    } catch {}
    // 2. les comportements à bannir
    let parti = false;
    const signaler = (cause: Signal) => {
      if (parti) return;
      parti = true;
      fetch("/api/bannis/signaler", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ cause }) })
        .then((r) => (r.ok ? r.json() : null))
        .then((d: { numero?: string; fin?: number } | null) => {
          if (d?.numero) garder({ n: d.numero, c: cause, f: d.fin ?? 0 });
          location.replace("/banni");
        })
        .catch(() => (parti = false));
    };
    const compteur = (max: number, fenetre: number, cause: Exclude<Signal, "capture">) => {
      return () => {
        const n = Date.now();
        // les fautes d'avant (même avant un rechargement de la page) comptent encore
        const fois = (fautes()[cause] ?? []).filter((t) => n - t <= fenetre && t <= n);
        fois.push(n);
        noterFautes(cause, fois);
        if (fois.length >= max) return signaler(cause);
        // il reste des chances : l'œil prévient (à la première faute, puis à la dernière chance)
        const reste = max - fois.length;
        if ((fois.length === 1 || reste === 1) && premiereFois(cause, reste)) avertir(cause, reste);
      };
    };
    const suspect = compteur(SUSPECT_MAX, SUSPECT_FENETRE, "suspect");
    const clic = compteur(CLICS_MAX, CLICS_FENETRE, "clics");
    const copie = compteur(COPIE_MAX, COPIE_FENETRE, "copie");
    // une même copie peut donner un raccourci puis un événement « copy » : on ne la compte qu'une fois
    let derniereCopie = 0;
    const copier = (e: Event) => {
      if (champ(e.target ?? document.activeElement)) return;
      const n = Date.now();
      if (n - derniereCopie < 400) return;
      derniereCopie = n;
      copie();
    };
    const champ = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest("input, textarea, select, [contenteditable]");
    const interdit = (e: Event) => {
      if (!champ(e.target)) suspect();
    };
    // les boutons, liens, claviers et disques : on peut y taper vite sans être un abus
    const actif = (t: EventTarget | null) => t instanceof Element && !!t.closest("button, a, input, textarea, select, label, [role], [data-act], .pd, [contenteditable]");
    const touches = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      const cmd = e.ctrlKey || e.metaKey;
      // capture d'écran : Impr. écran ; Mac : Cmd+Maj+3/4/5/6 ; Windows : Win+Maj+S
      if (e.key === "PrintScreen" || (e.metaKey && e.shiftKey && ["3", "4", "5", "6", "#", "'", "(", "§"].includes(k)) || (e.metaKey && e.shiftKey && k === "s" && !/Mac|iPhone|iPad/.test(navigator.platform)) || (e.metaKey && e.shiftKey && /^Digit[3-6]$/.test(e.code))) return signaler("capture");
      if (cmd && !e.shiftKey && !e.altKey && (k === "c" || k === "x")) return copier(e);
      if (cmd && k === "p") imprime = Date.now();
      if (e.key === "F12" || (cmd && e.shiftKey && ["i", "j", "c"].includes(k)) || (cmd && e.altKey && ["i", "j", "c", "u"].includes(k)) || (cmd && ["s", "u", "p"].includes(k))) suspect();
    };
    let derniere = 0;
    const tape = (e: TouchEvent) => {
      const n = Date.now();
      if (n - derniere < 320 && !actif(e.target)) clic();
      derniere = n;
    };
    const double = (e: Event) => {
      if (!actif(e.target)) clic();
    };
    const impr = (e: KeyboardEvent) => {
      if (e.key === "PrintScreen") signaler("capture");
    };
    const evts = ["contextmenu", "dragstart"] as const;
    evts.forEach((n) => document.addEventListener(n, interdit));
    // imprimer par le menu du navigateur (Ctrl+P est déjà compté par les touches)
    let imprime = 0;
    const avantImpr = () => {
      if (Date.now() - imprime > 1500) suspect();
    };
    window.addEventListener("beforeprint", avantImpr);
    document.addEventListener("copy", copier);
    document.addEventListener("cut", copier);
    document.addEventListener("keydown", touches);
    document.addEventListener("keyup", impr);
    document.addEventListener("dblclick", double);
    document.addEventListener("touchend", tape, { passive: true });
    return () => {
      evts.forEach((n) => document.removeEventListener(n, interdit));
      window.removeEventListener("beforeprint", avantImpr);
      document.removeEventListener("copy", copier);
      document.removeEventListener("cut", copier);
      document.removeEventListener("keydown", touches);
      document.removeEventListener("keyup", impr);
      document.removeEventListener("dblclick", double);
      document.removeEventListener("touchend", tape);
    };
  }, []);
  return (
    <>
      {/* le piège : invisible, hors du clavier, interdit aux robots par robots.txt ; seul un aspirateur malpoli le suit */}
      <a href="/acces-reserve" rel="nofollow" tabIndex={-1} aria-hidden="true" style={{ position: "absolute", left: -9999, top: -9999, width: 1, height: 1, overflow: "hidden" }}>
        accès réservé
      </a>
      <Vigie />
    </>
  );
}
