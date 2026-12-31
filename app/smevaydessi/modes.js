// Les préférences sont locales. Aucun média, mot de passe ou corrigé n’y est stocké.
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
];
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
  snark: false,
  translate: true,
};
const prefChoices = { seconds: [15, 30, 45, 60, 90, 120], lives: [1, 3, 5], limit: [0, 5, 10, 15, 20] };
function getPreferences() {
  const prefs = read("settings", {}) || {};
  const out = { ...prefDefaults, mode: modeInfo(prefs.mode).id };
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
  return `<p>${current.detail}</p>${current.id === "chrono" ? modeSelect("seconds", "Temps par défaut", " s") + "<small>La durée fixée par le créateur est prioritaire.</small>" : current.id === "survival" ? modeSelect("lives", "Vies au départ") : ""}`;
}
function modePanel() {
  return `<section class="mode-panel" aria-label="Mode et réglages">
  <div class="mode-grid">${modes.map((m) => `<button type="button" class="mode-choice" data-do="choose-mode" data-mode="${m.id}" aria-pressed="${m.id === preferences.mode}">${icon(m.glyph, 21)}${m.name}<i>${icon("tick", 13)}</i></button>`).join("")}</div>
  <div class="mode-details" aria-live="polite">${modeDetails()}</div>
  <details class="tuning"><summary>${icon("sliders", 19)}Réglages de la partie ${icon("down", 18)}</summary>
    ${modeSelect("limit", "Questions")}
    ${modeToggle("random", "Mélanger les questions")}
    ${modeToggle("mix", "Mélanger les choix du QCM")}
    ${modeToggle("jokers", "Jokers et indices")}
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
    `<div class="guide-head">${piboPortrait}<div><small>Smevaydessi · Solo</small><h2 id="modal-title">Modes de jeu</h2></div></div>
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
  save("settings", preferences);
});
function modeAction(action, btn) {
  switch (action) {
    case "modes":
      showModes();
      break;
    case "choose-mode":
      preferences.mode = modeInfo(btn.dataset.mode).id;
      save("settings", preferences);
      for (const el of $$(".mode-choice", modal)) el.setAttribute("aria-pressed", String(el === btn));
      $(".mode-details", modal).innerHTML = modeDetails();
      break;
    case "reset-prefs":
      preferences = { ...prefDefaults };
      save("settings", preferences);
      $(".mode-panel", modal).outerHTML = modePanel();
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
  if (data.preview) Object.assign(conf, { mode: "classic", mix: true, random: false, limit: 0, jokers: true });
  if (subset) Object.assign(conf, { mode: "review", limit: 0 });
  const source = subset || data.questions;
  const questions = (conf.random ? shuffle(source) : source).slice(0, conf.limit || source.length);
  run = {
    ...data,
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
    lives: conf.lives,
    joker: conf.jokers,
    rescue: conf.jokers,
    duration: 0,
  };
  prepareQuestion();
}
function pauseGame() {
  if (!run || screen !== "game" || modal.open) return;
  openModal(
    `<div class="guide-head">${piboPortrait}<div><small>${modeInfo(run.mode).name} · ${run.index + 1} / ${run.questions.length}</small><h2 id="modal-title">Pause</h2></div></div>
  <p>${esc(run.title)}</p><button class="btn primary full" data-do="dismiss">${icon("play")}Reprendre</button>
  <button class="minor" data-do="quit">${run.preview ? "Revenir à l’éditeur" : "Quitter la partie"}</button>`,
    "game-pause",
  );
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden && screen === "game" && !run?.done) pauseGame();
});
const durationText = (seconds) => Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
function freezeClock() {
  if (!run || run.locked || run.tick == null) return;
  run.elapsed += Math.max(0, performance.now() - run.tick);
  run.tick = null;
}
function tickClock() {
  if (screen !== "game" || !run || run.locked || modal.open || document.hidden) return;
  freezeClock();
  run.tick = performance.now();
  const seconds = run.limitMs
    ? Math.max(0, Math.ceil((run.limitMs - run.elapsed) / 1000))
    : Math.floor(run.elapsed / 1000);
  const el = $("#elapsed");
  if (el.textContent !== durationText(seconds)) el.textContent = durationText(seconds);
  const low = !!run.limitMs && seconds <= 5;
  el.closest("span").classList.toggle("running-out", low);
  if (run.limitMs && !seconds) answer(null, true);
}
function startClock(q) {
  run.elapsed = 0;
  run.limitMs = run.mode === "chrono" ? (q.seconds || run.conf.seconds) * 1000 : 0;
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
  if (!run || run.locked || screen !== "game") return;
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
