// Règles des variantes solo. Les réponses et la durée active sont celles du moteur commun.
const trials = [
  ["sprint", "Contre la montre", "Terminer un Sprint avant la fin du temps", "sprint", (s) => !s.expired],
  ["turbo", "À plein régime", "Réussir cinq questions de suite en Turbo", "turbo", (s) => s.longest >= 5],
  ["duel", "Plus vif que Peepo", "Gagner un Duel contre Peepo", "duo", (s) => s.duel > s.count / 2],
  ["combo", "Puissance cinq", "Atteindre ×5 en Combo", "flame", (s) => s.longest >= 5],
  ["rebound", "Deuxième souffle", "Sauver une réponse au deuxième essai en Rebond", "redo", (s) => s.rescued > 0],
  ["memory", "De tête", "Réussir un sans-faute en Mémoire", "eye", (s) => s.correct === s.count],
  ["exam", "Mention royale", "Atteindre 80 % de réussite en Examen", "exam", (s) => s.correct * 5 >= s.count * 4],
  ["palace", "Les clés du trône", "Finir le Palais avec au moins une vie", "castle", (s) => s.lives > 0],
];
function trialCard(mode) {
  const trial = trials.find((t) => t[0] === mode);
  if (!trial) return "";
  const obtained = peepo.victories.includes(mode);
  return `<div class="trial ${obtained ? "earned" : ""}">${icon(obtained ? "tick" : "medal", 17)}<span>${obtained ? "Médaille obtenue" : "Médaille"} · ${trial[1]}<small>${trial[2]}</small></span></div>`;
}
const chamberAt = (i, s = run) =>
  s.count === 1 ? 5 : s.count < 6 ? Math.round((i * 5) / (s.count - 1)) : Math.floor((i * 6) / s.count);
function palaceSteps() {
  const room = chamberAt(run.index);
  const path = [...new Set(run.questions.map((_, i) => chamberAt(i)))];
  return `<div class="path-strip" aria-label="Parcours du palais">${path.map((i) => `<span class="${i === room ? "here" : i < room ? "past" : ""}" title="${roomTitles[i]}">${sealIcon(i)}</span>`).join("")}</div><span>${roomTitles[room]} · ${chapterName(room)}</span>`;
}
function challengePanel(q) {
  let content = "";
  switch (run.mode) {
    case "sprint":
      content = `${icon("sprint", 17)} Réserve commune · +5 s si tu réussis`;
      break;
    case "turbo":
      content = `${icon("turbo", 18)} ${run.turbo + extraTime(q) / 1000} s pour répondre · ${run.turbo === 5 ? "minimum atteint" : "−" + Math.min(run.turbo - 5, 2) + " s si juste"}`;
      break;
    case "duel":
      content = `<span>Toi <b>${run.duel}</b></span><i class="duel-bar"><b id="duel-time"></b></i><span>${piboPortrait} Peepo <b>${run.index - run.duel}</b></span><small id="duel-goal">Bats Peepo en moins de ${run.conf.rival + extraTime(q) / 1000} s</small>`;
      break;
    case "combo":
      content = `${icon("flame", 19)} ${Array.from({ length: 5 }, (_, i) => `<b class="factor ${i <= run.streak ? "on" : ""}">×${i + 1}</b>`).join("")}`;
      break;
    case "memory":
      content = `<div><span>${icon("eye", 16)} Mémorise la question${q.kind === "zone" ? " · La photo restera visible" : q.media && !kinds[q.kind].ownsMedia ? " et le média" : ""}</span></div>`;
      break;
    case "rebound":
      content = `${icon("redo", 18)} Deux essais · 1 000 puis 500 pts`;
      break;
    case "exam":
      content = `${icon("exam", 18)} Correction en fin de partie`;
      break;
    case "palace":
      content = palaceSteps();
      break;
    case "endless":
      content = endlessPanel(q);
      break;
  }
  return content
    ? `<div id="challenge" class="challenge ch-${run.mode}" style="--tone:${modeColors[run.mode]}">${content}</div>`
    : "";
}
function duelTick() {
  const bar = $("#duel-time");
  if (!bar) return;
  const rival = run.rival / 1000,
    left = Math.max(0, rival - run.elapsed / 1000);
  bar.style.transform = "scaleX(" + left / rival + ")";
  const goal = $("#duel-goal");
  const text = left ? "Peepo répond dans " + Math.ceil(left) + " s" : "Peepo a répondu. Vise les points du quiz !";
  if (goal.textContent !== text) goal.textContent = text;
}
function recallQuestion() {
  if (!run?.studying || screen !== "game" || run.locked || modal.open) return;
  run.studying = false;
  run.shownAt = performance.now();
  const q = run.questions[run.index];
  const media = $("#attachment :is(audio,video)");
  if (media && !media.paused) media.pause();
  const photo = $("#attachment .zone-photo");
  if (photo) photo.disabled = false;
  else $("#attachment").hidden = true;
  $(".prompt").textContent = q.kind === "zone" ? "Place ton repère de mémoire" : "À toi de répondre";
  $("#response").hidden = false;
  if (q.kind === "draw") sketch = drawing($(".board"));
  if (!kinds[q.kind].base) openTurn(q, run.ready);
  $("#challenge").innerHTML = icon("eye", 16) + " Question masquée";
  for (const part of $$('[data-do="memorized"], #listen, .unheard')) part.remove();
  $(".prompt").scrollIntoView({ block: "start" });
  $("#response :is(input,button:not(:disabled))")?.focus({ preventScroll: true });
}
function tryAgain(q, value) {
  run.firstErrors++;
  run.secondTry = true;
  run.streak = 0;
  run.locked = false;
  $(".scoreboard .combo")?.remove();
  $(".jokers")?.remove();
  const panel = $("#challenge");
  panel.innerHTML = icon("redo", 18) + " Deuxième essai · 500 pts";
  panel.classList.add("second-try");
  if (q.kind === "choice") {
    const button = $('.option[data-i="' + value + '"]');
    button.disabled = true;
    button.classList.add("wrong");
    $("b", button).innerHTML = icon("cross");
  } else if (q.kind === "order") {
    $('[data-do="check-order"]').disabled = true;
  } else if (q.kind === "text") {
    $("#written input").focus();
    $("#written input").select();
  } else if (q.kind === "draw") {
    $("#response").innerHTML =
      '<div class="board"></div><button data-do="compare" class="btn primary">Valider mon dessin</button>';
    sketch = drawing($(".board"));
  } else if (q.kind === "zone") {
    run.point = null;
    $(".zone-guess").hidden = true;
    $('[data-do="check-zone"]').disabled = true;
  }
  progressNote("Essaie encore ! Il te reste une chance.");
  pop("wrong");
  if (!kinds[q.kind].base) {
    const { retry } = kinds[q.kind];
    if (retry) retry(q, value, turn);
    else {
      closeTurn();
      $("#response .kind").replaceChildren();
      openTurn(q, run.ready);
    }
    const check = $('[data-do="check-kind"]');
    if (check && turn.value === null) check.disabled = true;
  }
  run.tick = null;
  clock = setInterval(tickClock, 120);
  tickClock();
}
function progressNote(message) {
  const box = $("#feedback");
  box.innerHTML = `<p class="another-try" role="status">${message}</p>`;
  if (!$("#written")) $("#response").scrollIntoView({ block: "nearest" });
}
function examRecorded() {
  const field = $("#response"),
    { given } = run.review.at(-1),
    left = given === "Page quittée";
  $("#attachment").hidden = true;
  $("#listen")?.remove();
  field.replaceChildren();
  $("#feedback").innerHTML =
    `<div class="feedback sealed">${icon(left ? "cross" : "tick", 23)}<p>${left ? "Page quittée, question perdue." : given === "Question passée" ? "Question passée." : "Réponse enregistrée."} ${run.index + 1} / ${run.count}</p>
 <button class="btn primary" data-do="advance">${run.end ? "Voir la correction" : "Question suivante"}${icon("right", 18)}</button></div>`;
  $("#feedback").scrollIntoView({ block: "nearest" });
}
function answerPoints(win, bonus = 0) {
  if (!win) return 0;
  if (run.secondTry) return 500;
  if (run.mode === "combo") return 1000 * Math.min(5, run.streak + 1);
  const speed = run.limitMs && run.mode !== "sprint" ? Math.round(500 * Math.max(0, 1 - run.elapsed / run.limitMs)) : 0;
  return 1000 + speed + 50 * Math.min(5, run.streak) + bonus;
}
// Exécuté une seule fois après la réponse définitive, jamais lors d'un mouvement de prévisualisation.
function challengeResult(win, timedOut) {
  const last = run.index + 1 === run.questions.length;
  switch (run.mode) {
    case "duel": {
      const point = win && run.elapsed < run.rival;
      run.duel += Number(point);
      const report = `${point ? "Manche gagnée" : "Manche pour Peepo"} · ${run.duel} à ${run.index + 1 - run.duel}`;
      $("#challenge").innerHTML = icon("duo", 18) + `Toi ${run.duel} · Peepo ${run.index + 1 - run.duel}`;
      return report;
    }
    case "sprint":
      // Le temps offert pour un geste ne s’ajoute pas à la réserve.
      run.bank = Math.min(run.bank, Math.max(0, run.limitMs - run.elapsed)) + (win ? 5000 : 0);
      run.expired = timedOut;
      $("#elapsed").textContent = durationText(Math.ceil(run.bank / 1000));
      return timedOut
        ? "Réserve épuisée"
        : (win ? "+5 s · " : "") + durationText(Math.ceil(run.bank / 1000)) + " en réserve";
    case "turbo":
      run.turbo = Math.max(5, Math.min(20, run.turbo + (win ? -2 : 3)));
      return last ? "" : "Prochaine question · " + run.turbo + " s";
    case "combo":
      return win ? "Multiplicateur ×" + Math.min(run.streak, 5) : "Retour à ×1";
    case "rebound":
      if (win && run.secondTry) {
        run.rescued++;
        return "Rattrapée au deuxième essai";
      }
      return "";
    case "endless":
      return endlessStep(win);
    case "palace": {
      const completed = last || chamberAt(run.index + 1) !== chamberAt(run.index);
      if (!win) {
        run.lives--;
        run.roomClear = false;
      }
      const recover = completed && run.roomClear && run.lives < 3;
      if (recover) {
        run.recoveries++;
        run.lives++;
      }
      if (completed) run.roomClear = true;
      $("#hearts").textContent = run.lives;
      if (!run.lives) return "Plus de vie · fin du parcours";
      return recover ? "Salle parfaite · +1 vie" : !win ? "Une vie en moins" : completed ? "Salle franchie" : "";
    }
    default:
      return "";
  }
}
function resultBanner() {
  let text = "";
  switch (run.mode) {
    case "duel":
      text = `${run.duel * 2 === run.count ? "Égalité" : run.duel * 2 > run.count ? "Duel gagné" : "Peepo a gagné"} · Toi ${run.duel} – ${run.count - run.duel} Peepo`;
      break;
    case "sprint":
      text = run.expired
        ? "Temps écoulé · " + run.review.length + " / " + run.count + " jouées"
        : durationText(Math.ceil(run.bank / 1000)) + " en réserve";
      break;
    case "palace":
      text =
        (run.lives ? "Le trône de Daste est à toi !" : "Parcours terminé · " + chapterName(chamberAt(run.index))) +
        " · " +
        run.recoveries +
        " vie" +
        (run.recoveries > 1 ? "s regagnées" : " regagnée");
      break;
    case "combo":
      text = "Meilleur multiplicateur ×" + Math.min(5, Math.max(1, run.longest));
      break;
    case "rebound":
      text = run.rescued + " réponse" + (run.rescued > 1 ? "s rattrapées" : " rattrapée");
      break;
    case "endless":
      text = endlessSummary();
      break;
    case "exam":
      text = "Note · " + fmt.format(Math.round((200 * run.correct) / run.count) / 10) + " / 20";
      break;
  }
  return text ? `<p class="challenge-summary">${text}</p>` : "";
}
function resultMascot() {
  if (run.mode === "exam" && run.conf.cabaret && run.correct)
    return `<div class="recital">${cabaretView(run.correct, run.count, true)}</div>`;
  return `<div class="prize pp-prize">${mascot()}${icon("cup", 38)}</div>`;
}
function sameRules(record) {
  switch (run.mode) {
    case "survival":
      return record.lives === run.conf.lives;
    case "chrono":
      return record.seconds === run.conf.seconds;
    case "sprint":
      return record.bank === run.conf.bank;
    case "duel":
      return record.rival === run.conf.rival;
    default:
      return true;
  }
}
