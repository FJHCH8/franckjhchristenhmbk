/**
 * Une notification façon boîtier d'alerte (DASDEC, EAS) : une barre de verre glisse sous l'en-tête, avec son voyant,
 * son message et sa ligne machine (ZCZC…), puis repart à l'envers. Une seule à la fois.
 */
let courante: HTMLElement | null = null;

export function alerteEas(titre: string, detail: string, code = "PLP", voyant: "rouge" | "vert" = "vert") {
  if (typeof document === "undefined") return;
  courante?.remove();
  const d = new Date();
  const hhmm = `${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}`;
  const el = document.createElement("div");
  el.className = `c-alerte ${voyant}`;
  el.setAttribute("role", "status");
  el.innerHTML = `<i></i><span><b></b><small></small></span><em>ZCZC-${code}-${hhmm}</em>`;
  el.querySelector("b")!.textContent = titre;
  el.querySelector("small")!.textContent = detail;
  document.body.appendChild(el);
  courante = el;
  window.setTimeout(() => el.classList.add("part"), 2600);
  window.setTimeout(() => {
    el.remove();
    if (courante === el) courante = null;
  }, 3000);
}
