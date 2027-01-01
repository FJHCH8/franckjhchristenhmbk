// Le mode Sans fin : trois vies, des questions tirées de toutes les collections, de moins en moins de temps.
const endlessQuiz = () => ({
  id: endlessId,
  title: "Sans fin",
  art: 0,
  cover: "melange",
  builtin: true,
  endless: true,
  published: true,
});
const endlessBest = () => peepo.endless || 0;
// Trente secondes au départ, une de moins toutes les trois questions, jamais sous les quinze.
const endlessTime = () => Math.max(15, 30 - Math.floor(run.index / 3)) * 1000;
// Ce qui fait qu’une question est la même : l’énoncé, l’image, l’air et la bonne réponse.
// Les mauvaises réponses, elles, sont tirées au sort.
const askPrint = (q) =>
  JSON.stringify([
    q.kind,
    q.text,
    q.picture,
    q.notes,
    q.kind === "choice"
      ? q.options[q.right]
      : ["mystery", "scratch", "odd"].includes(q.kind)
        ? kinds[q.kind].expected(q)
        : [q.options, q.accepted, q.data],
  ]);
function openEndless(pack, seed) {
  const rand = seeded(seed),
    seen = new Set(),
    waiting = [],
    questions = [];
  let lap = 0,
    last = "";
  function pick() {
    for (let guard = 0; guard < 60; guard++) {
      // Par séries de douze. Après la première, on ne redescend plus au niveau facile.
      if (!waiting.length || (waiting.length === 1 && waiting[0].kind === last))
        waiting.push(...mixPlus(rand, 12, { light: true, lap: lap++ }));
      // Jamais deux fois de suite le même jeu : il attend son tour.
      if (waiting[0].kind === last) waiting.push(waiting.shift());
      const q = waiting.shift(),
        print = askPrint(q);
      if (q.kind === "draw" || seen.has(print)) continue;
      seen.add(print);
      last = q.kind;
      // Au bout d’un long parcours, les premières questions peuvent revenir.
      if (seen.size > 160) seen.delete(seen.values().next().value);
      return q;
    }
    return sums(rand, 1)[0];
  }
  // Sans réseau, ou s’il ne répond pas en huit secondes, un calcul prend la place d’une question à photo.
  async function add() {
    try {
      const late = new Promise((_, no) => setTimeout(no, 8000));
      questions.push(...(await Promise.race([dress([pick()]), late])));
    } catch {
      questions.push(...(await dress(sums(rand, 1))));
    }
  }
  // Une promesse par question : le jeu reprend dès que la suivante est prête, sans attendre toute la réserve.
  const steps = [];
  const upTo = (n) => {
    while (steps.length < n) steps.push((steps.at(-1) ?? Promise.resolve()).then(add));
    return steps[n - 1];
  };
  // Garde quelques questions d’avance. La liste s’allonge pendant la partie.
  const refill = () => {
    upTo(run.index + 4);
    return steps[run.index];
  };
  return upTo(3).then(() => ({ ...pack, seed, questions, refill }));
}
function endlessPanel() {
  const step = run.correct % 10;
  return `<span aria-label="${goodAnswers(run.correct)}${run.before ? ", record " + run.before : ""}">${icon("cup", 16)}${run.correct}${run.before ? " / " + run.before : ""}</span>
    <i class="path-ten" role="img" aria-label="${step} sur 10 avant le palier">${Array.from({ length: 10 }, (_, i) => `<b class="${i < step ? "on" : ""}"></b>`).join("")}</i>
    <span>${icon(run.lives < 3 ? "heart" : "crown", 16)}Palier ${Math.floor(run.correct / 10) + 1}</span>`;
}
function endlessStep(win) {
  if (!win) return "";
  const best = endlessBest();
  if (run.correct % 10) {
    if (!best || run.correct !== best + 1) return "";
    chime([0, 4, 7, 12, 16]);
    return `${icon("cup", 18)} Ton record est battu : ${run.correct} bonnes réponses !`;
  }
  chime([0, 7, 12, 19]);
  sweep();
  // Le dernier pas : les dix points s’allument, la barre se remplit et Peepo arrive au château.
  const bar = $(".meter > div");
  for (const el of $$(".path-ten b")) el.classList.add("on");
  bar.style.transform = "scaleX(1)";
  if (!calm())
    bar.animate([{ transform: "scaleX(0.9)" }, { transform: "scaleX(1)" }], { duration: 600, easing: "ease-out" });
  buddy.mount($(".walk"), 0.9, 1);
  if (run.lives >= 3) return `${icon("crown", 18)} Palier ${run.correct / 10} franchi !`;
  run.lives++;
  $("#hearts").textContent = run.lives;
  return `${icon("heart", 18)} Palier ${run.correct / 10} franchi : une vie regagnée !`;
}
const goodAnswers = (n) => `${n} bonne${n > 1 ? "s" : ""} réponse${n > 1 ? "s" : ""}`;
const endlessSummary = () =>
  run.correct > run.before
    ? `Nouveau record · ${goodAnswers(run.correct)}`
    : `${goodAnswers(run.correct)} · record ${run.before}`;
const endlessTitle = () =>
  run.correct > Math.max(4, run.before) ? "Record battu !" : run.correct >= 10 ? "Belle série !" : "Partie terminée";
function endlessCard() {
  const best = endlessBest();
  return `<button class="endless-card" data-do="endless"><i>${icon("endless", 36)}</i>
    <span><strong>Sans fin</strong><small>${best ? "Ton record : " + goodAnswers(best) : "Trois vies, des questions à l’infini"}</small></span>${icon("right", 22)}</button>`;
}
function endlessDialog() {
  selected = endlessQuiz();
  const best = endlessBest();
  openModal(
    `<div class="kind-head"><i>${icon("endless", 34)}</i><div><small>${best ? "Record · " + goodAnswers(best) : "Mode spécial"}</small><h2 id="modal-title">Sans fin</h2></div></div>
    <ul class="points">
      <li>${icon("heart", 20)}Trois vies. Chaque erreur en coûte une.</li>
      <li>${icon("crown", 20)}Dix bonnes réponses : une vie regagnée.</li>
      <li>${icon("clock", 20)}Trente secondes au départ, puis de moins en moins.</li>
      <li>${icon("eye", 20)}Quitter la page coûte une vie.</li>
    </ul>
    <form id="start"><div id="error" role="alert"></div><button class="btn primary full">${icon("play")}Jouer</button></form>`,
    "setup",
  );
}
function stopEndless() {
  if (!run?.endless || !run.review.length) return;
  modal.close();
  modal.replaceChildren();
  clearInterval(clock);
  finish();
}
