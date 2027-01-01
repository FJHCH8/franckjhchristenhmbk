// Les préférences sont locales. Aucun média, mot de passe ou corrigé n’y est stocké.
Object.assign(glyphs, {
  sprint: '<path d="M4 3h16M4 21h16M6 3v5l5 4-5 4v5m12-18v5l-5 4 5 4v5M9 7h6m-6 11h6"/>',
  turbo: '<path d="M3 19a10 10 0 1 1 18 0H3ZM12 15l4-7M6 13h1m11 0h-1M8 8l1 1"/><circle cx="12" cy="15" r="1.5"/>',
  duo: '<circle cx="7" cy="6" r="3"/><circle cx="17" cy="18" r="3"/><path d="M3 14c0-3 1-4 4-4M21 10c0 3-1 4-4 4M5 21 19 3"/>',
  exam: '<path d="M6 4H4v18h16V4h-2M9 2h6v4H9zM8 11h8m-8 5h5"/>',
  endless:
    '<path d="M7 7c-3 0-5 2.2-5 5s2 5 5 5c4.5 0 5.500-10 10-10 3 0 5 2.200 5 5s-2 5-5 5c-4.500 0-5.500-10-10-10Z"/>',
  redo: '<path d="M3 12a9 9 0 1 1 3 6.7M3 5v7h7M12 9v6m-3-3h6"/>',
  castle: '<path d="M2 21V5h3v3h3V5h2v7h4V5h2v3h3V5h3v16h-8v-4a2 2 0 0 0-4 0v4z"/>',
});
const modes = [
  {
    id: "classic",
    name: "Classique",
    glyph: "pad",
    detail: "Joue à ton rythme. Enchaîne les bonnes réponses pour gagner des points bonus.",
  },
  {
    id: "chrono",
    name: "Chrono",
    glyph: "clock",
    detail: "Réponds avant la fin du compte à rebours. La vitesse rapporte jusqu’à 500 points de plus.",
  },
  {
    id: "survival",
    name: "Survie",
    glyph: "heart",
    detail: "Chaque erreur coûte une vie. Termine le quiz avant de perdre la dernière.",
  },
  {
    id: "review",
    name: "Révision",
    glyph: "history",
    detail: "Les questions ratées reviennent jusqu’à ce que tu les réussisses. Aucun score enregistré.",
  },
  {
    id: "sprint",
    name: "Sprint",
    glyph: "sprint",
    detail:
      "Un seul chrono pour tout le quiz. Chaque réussite ajoute 5 s. Le temps s’arrête pendant les corrections et les chargements.",
  },
  {
    id: "turbo",
    name: "Turbo",
    glyph: "turbo",
    detail:
      "Départ à 20 s par question. Retire 2 s par réussite, récupère 3 s par erreur. Le chrono varie de 5 à 20 s.",
  },
  {
    id: "duel",
    name: "Duel",
    glyph: "duo",
    detail:
      "Contre Peepo en solo. Réponds juste avant lui pour marquer la manche. Même en retard, tu peux encore gagner les points du quiz.",
  },
  {
    id: "combo",
    name: "Combo",
    glyph: "flame",
    detail: "Chaque réussite de suite augmente le multiplicateur de 1, jusqu’à ×5. Une erreur te ramène à ×1.",
  },
  {
    id: "rebound",
    name: "Rebond",
    glyph: "redo",
    detail: "Après une erreur, tente une deuxième réponse pour 500 points. La première erreur interrompt ta série.",
  },
  {
    id: "memory",
    name: "Mémoire",
    glyph: "eye",
    detail:
      "Mémorise la question et ses médias avant de découvrir les réponses. Seule la photo à pointer reste visible.",
  },
  {
    id: "exam",
    name: "Examen",
    glyph: "exam",
    detail:
      "Sans indice ni joker. Les corrections, le score et Peepo attendent la fin. Tu évalues toi-même tes dessins.",
  },
  {
    id: "palace",
    name: "Palais",
    glyph: "castle",
    detail:
      "Rejoins le trône avec deux vies. Chaque erreur coûte une vie. Une salle sans faute en rend une, jusqu’à trois.",
  },
];
modes.push({
  id: "endless",
  name: "Sans fin",
  glyph: "endless",
  hidden: true,
  detail: "Trois vies, des questions à l’infini.",
});
const modeInfo = (id) => modes.find((mode) => mode.id === id) || modes[0];
const prefDefaults = {
  mode: "classic",
  seconds: 30,
  lives: 3,
  limit: 0,
  random: false,
  mix: true,
  jokers: true,
  whole: true,
  large: false,
  effects: true,
  cabaret: false,
  dance: 0,
  bank: 60,
  rival: 10,
  snark: false,
  translate: true,
};
const prefChoices = {
  dance: [0, 1, 2, 3],
  bank: [30, 60, 90, 120],
  rival: [5, 10, 15, 20, 30],
  seconds: [15, 30, 45, 60, 90, 120],
  lives: [1, 3, 5],
  limit: Array.from({ length: 31 }, (_, i) => i),
};
function getPreferences() {
  const prefs = read("settings", {}) || {};
  const known = modeInfo(prefs.mode);
  const out = { ...prefDefaults, mode: known.hidden ? "classic" : known.id };
  for (const key of Object.keys(out)) {
    if (typeof out[key] === "boolean" && typeof prefs[key] === "boolean") out[key] = prefs[key];
    else if (prefChoices[key]?.includes(prefs[key])) out[key] = prefs[key];
  }
  return out;
}
let preferences = getPreferences();
function modeSelect(key, title, suffix = "") {
  return `<label class="setting-row">${title}<select data-setting="${key}">${prefChoices[key].map((v) => `<option value="${v}" ${v === preferences[key] ? "selected" : ""}>${v ? v + suffix : "Toutes"}</option>`).join("")}</select></label>`;
}
function modeToggle(key, title) {
  return `<label class="setting-row">${title}<input type="checkbox" role="switch" data-setting="${key}" ${preferences[key] ? "checked" : ""}></label>`;
}
function modeDetails() {
  const current = modeInfo(preferences.mode);
  if (current.id === "sprint" || current.id === "duel")
    return `<p>${current.detail}</p>${current.id === "sprint" ? modeSelect("bank", "Réserve de temps", " s") : modeSelect("rival", "Temps de Peepo", " s")}`;
  return `<p>${current.detail}</p>${current.id === "chrono" ? modeSelect("seconds", "Temps par défaut", " s") + "<small>La durée fixée par le créateur est prioritaire.</small>" : current.id === "survival" ? modeSelect("lives", "Vies au départ") : ""}`;
}
const modeColors = {
  classic: "#bad4ff",
  chrono: "#ffdb8d",
  survival: "#ff9aab",
  review: "#a2edc6",
  sprint: "#ffb888",
  turbo: "#fee56e",
  duel: "#bcaaff",
  combo: "#ff978a",
  rebound: "#9ceeeb",
  memory: "#cdb8ff",
  exam: "#c7d7e9",
  palace: "#ffda89",
  endless: "#ff9ad5",
};
function jokerPreference() {
  if (["memory", "exam"].includes(preferences.mode))
    return `<label class="setting-row muted-option">Sans jokers en ${modeInfo(preferences.mode).name}<input type="checkbox" role="switch" disabled></label>`;
  return modeToggle("jokers", "Jokers et indices");
}
// Une collection déjà tirée au sort n’a rien à mélanger : l’interrupteur le dit au lieu de promettre.
function mixPreference(quiz) {
  if (quiz?.n === worldN)
    return '<label class="setting-row muted-option">Questions déjà tirées au sort<input type="checkbox" role="switch" checked disabled></label>';
  return modeToggle("random", "Mélanger les questions");
}
function modePanel(quiz) {
  return `<section class="mode-panel" aria-label="Mode et réglages">
  <div class="mode-grid" role="group" aria-label="Choisir le mode de jeu">${modes
    .filter((m) => !m.hidden)
    .map(
      (m) =>
        `<button type="button" class="mode-choice" data-do="choose-mode" data-mode="${m.id}" style="--mark:${modeColors[m.id]}" aria-pressed="${m.id === preferences.mode}">${icon(m.glyph, 21)}${m.name}<i>${icon("tick", 13)}</i></button>`,
    )
    .join("")}</div>
  <div class="mode-details" aria-live="polite">${modeDetails()}${trialCard(preferences.mode)}</div>
  <details class="tuning"><summary>${icon("sliders", 19)}Réglages de la partie ${icon("down", 18)}</summary>
    ${modeSelect("limit", "Questions maximum")}
    ${mixPreference(quiz)}
    ${modeToggle("mix", "Mélanger les choix du QCM")}
    <div class="joker-setting">${jokerPreference()}</div>
    ${modeToggle("large", "Agrandir le texte")}
    ${modeToggle("effects", "Animations de jeu")}
    ${pepPrefs()}
    ${modeToggle("whole", "Précharger tout le quiz")}
    <small>Sur un appareil avec peu de mémoire, désactive cette option pour charger les médias question par question. Le chrono attend toujours la fin du chargement.</small>
    <button class="minor reset-settings" data-do="reset-prefs" type="button">${icon("back", 16)}Réinitialiser</button>
  </details></section>`;
}
glyphs.sliders =
  '<path d="M3 6h3m4 0h11m-18 6h10m4 0h4M3 18h4m4 0h10"/><circle cx="8" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="18" r="2"/>';
function showModes() {
  openModal(
    `<div class="guide-head">${piboPortrait}<div><small>Solo · ${modes.length} modes</small><h2 id="modal-title">Modes de jeu</h2></div></div>
 ${modePanel()}<button class="btn primary full" data-do="dismiss">${icon("tick", 18)}Terminé</button>
 <button class="minor" data-do="pibo">${icon("info", 16)}Comment jouer ?</button>`,
    "mode-dialog",
  );
}
modal.addEventListener("change", (e) => {
  const field = e.target;
  const key = field.dataset.setting;
  if (!Object.hasOwn(prefDefaults, key)) return;
  preferences[key] = field.type === "checkbox" ? field.checked : Number(field.value);
  const danceChoice = $(".dance-choice", modal);
  if (danceChoice && key === "cabaret") danceChoice.hidden = !field.checked;
  if (danceChoice && key === "dance") $("[data-routine]", danceChoice).textContent = danceStyles[preferences.dance][1];
  save("settings", preferences);
});
function modeAction(action, btn) {
  switch (action) {
    case "memorized":
      recallQuestion();
      break;
    case "modes":
      showModes();
      break;
    case "choose-mode":
      preferences.mode = modeInfo(btn.dataset.mode).id;
      save("settings", preferences);
      for (const el of $$(".mode-choice", modal)) el.setAttribute("aria-pressed", String(el === btn));
      $(".mode-details", modal).innerHTML = modeDetails() + trialCard(preferences.mode);
      $(".joker-setting", modal).innerHTML = jokerPreference();
      break;
    case "reset-prefs":
      preferences = { ...prefDefaults };
      save("settings", preferences);
      $(".mode-panel", modal).outerHTML = modePanel($("#start", modal) && selected);
      $(".tuning", modal).open = true;
      $(".tuning summary", modal).focus();
      break;
    case "pause-game":
      pauseGame();
      break;
    case "reload-media":
      prepareQuestion();
      break;
    case "more-time":
      tickClock();
      if (!run?.rescue || run.locked || !run.limitMs || run.elapsed >= run.limitMs) break;
      run.rescue = false;
      run.limitMs += 10000;
      btn.remove();
      tickClock();
      toast("10 secondes de plus !");
      break;
    case "show-hint":
      if (run?.locked) break;
      $("#clue").hidden = false;
      btn.remove();
      break;
    case "check-zone":
      if (run?.point && !run.locked) answer(run.point);
      break;
    case "step":
    case "undo-step":
    case "check-order":
      orderAction(action, btn);
      break;
    case "finish-review":
      if (run?.practice && run.done) finish();
      break;
    default:
      return false;
  }
  return true;
}
function start(data, subset, cache = new Map()) {
  const conf = { ...preferences };
  if (data.daily || data.against !== undefined)
    Object.assign(conf, { mode: "classic", random: false, limit: 0, jokers: false, mix: !data.daily });
  if (data.trying) Object.assign(conf, { mode: "classic", random: false, limit: 0, jokers: false });
  if (data.endless) Object.assign(conf, { mode: "endless", random: false, limit: 0, jokers: false });
  if (data.preview) Object.assign(conf, { mode: "classic", mix: true, random: false, limit: 0, jokers: true });
  if (subset) Object.assign(conf, { mode: "review", limit: 0 });
  // Le Test du monde est déjà tiré au sort : mélanger séparerait un extrait de ses questions.
  if (data.n === worldN) conf.random = false;
  if (conf.mode === "exam" || conf.mode === "memory") conf.jokers = false;
  const source = subset || data.questions;
  // En mode Sans fin, la liste d’origine s’allonge pendant la partie : elle n’est pas copiée.
  const endless = !!data.endless && !subset;
  const questions = endless ? source : (conf.random ? shuffle(source) : source).slice(0, conf.limit || source.length);
  run = {
    ...data,
    endless,
    before: endless ? endlessBest() : 0,
    source: data,
    questions,
    count: questions.length,
    cache,
    conf,
    mode: conf.mode,
    practice: conf.mode === "review",
    index: 0,
    correct: 0,
    total: 0,
    streak: 0,
    longest: 0,
    wrong: [],
    review: [],
    lives: conf.mode === "palace" ? 2 : conf.mode === "endless" ? 3 : conf.lives,
    bank: conf.bank * 1000,
    turbo: 20,
    duel: 0,
    roomClear: true,
    recoveries: 0,
    rescued: 0,
    firstErrors: 0,
    joker: conf.jokers,
    rescue: conf.jokers,
    duration: 0,
    heard: new Set(),
  };
  prepareQuestion();
}
function pauseGame() {
  if (!run || screen !== "game" || modal.open) return;
  openModal(
    `<div class="guide-head">${piboPortrait}<div><small>${modeInfo(run.mode).name} · ${run.endless ? "question " + (run.index + 1) : run.index + 1 + " / " + run.questions.length}</small><h2 id="modal-title">Pause</h2></div></div>
  <p>${esc(run.title)}</p>${run.preview ? "" : `<p class="stay">${icon("eye", 18)}<span>Reste sur cette page : si tu la quittes, la question est perdue, même en pause.</span></p>`}<button class="btn primary full" data-do="dismiss">${icon("play")}Reprendre</button>
  ${run.endless && run.review.length ? `<button class="btn secondary full" data-do="stop-endless">${icon("cup", 18)}Arrêter et garder mon score</button>` : ""}
  <button class="minor" data-do="quit">${run.preview ? "Revenir à l’éditeur" : "Quitter la partie"}</button>`,
    "game-pause",
  );
}
// Règle du jeu : quitter la page fait perdre la question en cours, même pendant une pause.
// Rien n’est perdu avant l’affichage de la question, ni une fois la réponse donnée.
function pageLeft() {
  if (!document.hidden || screen !== "game" || !run || run.done || run.locked) return;
  if (run.preview) return pauseGame();
  forfeit("left");
}
// La question en cours est perdue sans réponse.
function forfeit(why) {
  if (modal.open) {
    modal.close();
    modal.replaceChildren();
  }
  openAnswers(false);
  run.held = null;
  // En mode Mémoire, le jeu n’est pas encore monté : il l’est ici, pour montrer la correction dessus.
  if (run.studying) recallQuestion();
  answer(null, why);
}
document.addEventListener("visibilitychange", pageLeft);
const durationText = (seconds) => Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
function freezeClock() {
  if (!run || run.locked || run.tick == null) return;
  run.elapsed += Math.max(0, performance.now() - run.tick);
  run.tick = null;
}
function tickClock() {
  if (screen !== "game" || !run || run.locked || modal.open || document.hidden) return;
  freezeClock();
  // Tant que l’enregistrement n’est pas entendu en entier, le temps s’affiche mais ne part pas.
  run.tick = run.listening ? null : performance.now();
  const seconds = run.limitMs
    ? Math.max(0, Math.ceil((run.limitMs - run.elapsed) / 1000))
    : Math.floor(run.elapsed / 1000);
  const el = $("#elapsed");
  if (el.textContent !== durationText(seconds)) el.textContent = durationText(seconds);
  const low = !!run.limitMs && seconds <= 5;
  el.closest("span").classList.toggle("running-out", low);
  if (run.mode === "duel") duelTick();
  if (run.limitMs && !seconds) answer(null, true);
}
function startClock(q) {
  run.elapsed = 0;
  run.limitMs =
    run.mode === "sprint"
      ? run.bank + extraTime(q)
      : run.mode === "turbo"
        ? run.turbo * 1000 + extraTime(q)
        : run.mode === "chrono"
          ? q.seconds
            ? q.seconds * 1000
            : run.conf.seconds * 1000 + extraTime(q)
          : run.mode === "endless"
            ? endlessTime() + extraTime(q)
            : 0;
  if (["sprint", "duel", "endless"].includes(run.mode)) run.rival = run.conf.rival * 1000 + extraTime(q);
  $("#elapsed").parentNode.classList.toggle("limited", !!run.limitMs);
  run.tick = null;
  clock = setInterval(tickClock, 120);
  if (document.hidden) pauseGame();
  else tickClock();
}
function orderMarkup(q, order) {
  run.sequence = [];
  if (order.every((x, i) => x === i)) order.push(order.shift());
  return `<div class="reorder"><p>Touche les éléments dans le bon ordre.</p>
 <div class="order-stack">${order.map((i) => `<button class="order-step" data-do="step" data-i="${i}" aria-pressed="false"><b>·</b><span>${esc(q.options[i])}</span></button>`).join("")}</div>
 <div class="actions"><button class="btn secondary" data-do="undo-step" disabled>${icon("back", 16)}Annuler</button><button class="btn primary" data-do="check-order" disabled>Valider</button></div></div>`;
}
function orderAction(action, btn) {
  if (!run || run.locked || run.studying || screen !== "game") return;
  const seq = run.sequence,
    size = run.questions[run.index].options.length;
  if (action === "check-order") return seq.length === size && answer(seq.slice());
  if (action === "undo-step") seq.pop();
  else {
    const i = +btn.dataset.i,
      at = seq.indexOf(i);
    if (at < 0) seq.push(i);
    else seq.splice(at, 1);
  }
  for (const opt of $$(".order-step")) {
    const n = seq.indexOf(+opt.dataset.i) + 1;
    opt.setAttribute("aria-pressed", String(!!n));
    $("b", opt).textContent = n || "·";
  }
  $('[data-do="undo-step"]').disabled = !seq.length;
  $('[data-do="check-order"]').disabled = seq.length !== size;
}

// Coordonnées relatives à la photo, y compris si l’appareil change d’orientation.
// Le rayon est exprimé en fraction du côté le plus court.
glyphs.pin = '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>';
function placePoint(marker, point, img) {
  marker.style.left = 100 * point.x + "%";
  marker.style.top = 100 * point.y + "%";
  if (point.r) {
    const shortest = Math.min(img.naturalWidth, img.naturalHeight);
    marker.style.width = (200 * point.r * shortest) / img.naturalWidth + "%";
    marker.style.height = (200 * point.r * shortest) / img.naturalHeight + "%";
  }
}
function insideZone(p, zone, img) {
  const w = img.naturalWidth,
    h = img.naturalHeight;
  return Math.hypot((p.x - zone.x) * w, (p.y - zone.y) * h) <= Math.min(w, h) * zone.r;
}
function mountZone(host, img, q, editing) {
  const photo = document.createElement("button");
  photo.className = "zone-photo";
  photo.type = "button";
  photo.setAttribute(
    "aria-label",
    editing ? "Placer la zone acceptée. Ajuste avec les flèches." : "Placer ma réponse. Ajuste avec les flèches.",
  );
  const mark = document.createElement("i");
  mark.className = editing ? "zone-right" : "zone-guess";
  mark.hidden = true;
  photo.append(img, mark);
  host.replaceChildren(photo);
  if (!editing) run.point = null;
  function display(p) {
    mark.hidden = false;
    placePoint(mark, p, img);
    photo.setAttribute(
      "aria-label",
      `Repère à ${Math.round(p.x * 100)} % de la gauche et ${Math.round(p.y * 100)} % du haut. Ajuste avec les flèches.`,
    );
  }
  function move(x, y) {
    const p = { x: Math.min(1, Math.max(x, 0)), y: Math.min(1, Math.max(y, 0)) };
    if (editing) {
      p.r = Number($(".zone-size input", modal).value) / 100;
      q.zone = p;
      dirty = true;
    } else {
      if (!run || run.locked) return;
      run.point = p;
      $('[data-do="check-zone"]').disabled = false;
    }
    display(p);
  }
  if (editing && q.zone) display(q.zone);
  photo.onclick = (e) => {
    const bounds = img.getBoundingClientRect();
    if (!e.detail) {
      const p = editing ? q.zone : run.point;
      if (!p) move(0.5, 0.5);
    } else if (bounds.width && bounds.height)
      move((e.clientX - bounds.left) / bounds.width, (e.clientY - bounds.top) / bounds.height);
  };
  photo.onkeydown = (e) => {
    const arrows = { ArrowDown: [0, 1], ArrowUp: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    if (!Object.hasOwn(arrows, e.key)) return;
    e.preventDefault();
    const [dx, dy] = arrows[e.key],
      p = (editing ? q.zone : run.point) || { x: 0.5, y: 0.5 };
    const step = e.shiftKey ? 0.05 : 0.01;
    move(p.x + dx * step, p.y + dy * step);
  };
}
