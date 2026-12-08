/**
 * Le terminal de chargement : quand on change de page, une fenêtre de terminal (en verre) s'ouvre par-dessus,
 * tape la commande, annonce la redirection comme une alerte EAS et remplit sa barre de chargement ;
 * la page change derrière, puis la fenêtre se referme (à l'envers de son ouverture).
 *
 *   C:\FJHC> ouvrir projets
 *   [!] EAS : redirection vers Projets…
 *   [■■■■■■■■■■■■■■□□□□□□]  74 %
 *
 * Tout est fait à la main dans le DOM (pas d'état React) : rien ne se redessine dans la page pendant ce temps.
 */

const DUREE_FRAPPE = 200; // la commande qui se tape
const DUREE_BARRE = 460; // la barre qui se remplit
const CASES = 20;

let encours: { fin: () => void } | null = null;

const echappe = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/**
 * Ouvre le terminal pour aller vers `nom` (le titre de la page, déjà traduit) ; `changer` est appelé quand la barre
 * est presque pleine (la page change derrière la fenêtre). `textes` : les mots traduits.
 */
export function terminalChargement(commande: string, nom: string, changer: () => void, textes: { redirection: string }) {
  encours?.fin();
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    changer();
    return;
  }
  const racine = document.createElement("div");
  racine.className = "c-term-voile";
  racine.setAttribute("aria-hidden", "true");
  racine.innerHTML = `
    <div class="c-term">
      <div class="c-term-titre"><i></i><i></i><i></i><span>fjhc — ${echappe(commande)}</span></div>
      <pre class="c-term-corps"><span class="p">C:\\FJHC&gt;</span> <span class="c c-term-cmd"></span><span class="c-term-curseur"></span>
<span class="r c-term-eas"></span>
<span class="c-term-barre"></span></pre>
    </div>`;
  document.body.appendChild(racine);
  const cmd = racine.querySelector<HTMLElement>(".c-term-cmd")!;
  const eas = racine.querySelector<HTMLElement>(".c-term-eas")!;
  const barre = racine.querySelector<HTMLElement>(".c-term-barre")!;
  const curseur = racine.querySelector<HTMLElement>(".c-term-curseur")!;

  let raf = 0;
  let change = false;
  let fini = false;
  const t0 = performance.now();
  const total = commande.length;
  const fin = () => {
    if (fini) return;
    fini = true;
    cancelAnimationFrame(raf);
    if (!change) changer();
    racine.classList.add("part");
    window.setTimeout(() => racine.remove(), 360);
    if (encours?.fin === fin) encours = null;
  };
  encours = { fin };

  const image = (n: number) => {
    const t = n - t0;
    // 1. la commande se tape, lettre à lettre
    const k = Math.min(total, Math.floor((t / DUREE_FRAPPE) * total));
    if (cmd.textContent!.length !== k) cmd.textContent = commande.slice(0, k);
    // 2. l'alerte, puis la barre qui se remplit (rapide au début, plus lente à la fin : courbe Metro)
    if (t > DUREE_FRAPPE) {
      if (!eas.textContent) {
        eas.textContent = `[!] EAS : ${textes.redirection} ${nom}…`;
        curseur.remove();
      }
      const x = Math.min(1, (t - DUREE_FRAPPE) / DUREE_BARRE);
      const p = 1 - Math.pow(1 - x, 3);
      const pleines = Math.round(p * CASES);
      barre.innerHTML = `[<b>${"■".repeat(pleines)}</b><i>${"□".repeat(CASES - pleines)}</i>]  ${String(Math.round(p * 100)).padStart(3, " ")} %`;
      if (!change && p > 0.72) {
        change = true;
        changer();
      }
      if (x >= 1) {
        window.setTimeout(fin, 120);
        return;
      }
    }
    raf = requestAnimationFrame(image);
  };
  raf = requestAnimationFrame(image);
}
