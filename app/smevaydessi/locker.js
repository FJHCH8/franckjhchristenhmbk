let closetTab = "style",
  displayOutfit = 0,
  previewAct = 0,
  previewLength = 6;
const closetTabs = { style: "Tenues", quests: "Défis", awards: "Médailles", data: "Données" };
function peepoChip() {
  const e = evolution(peepo);
  return `<button type="button" class="pp-chip" data-do="peepo" title="Mon Peepo" aria-label="Mon Peepo, niveau ${e.level}" style="${ppColors(peepoOutfits[e.gear])}">${piboPortrait}<span>Niv. ${e.level}</span><b style="width:${e.progress}%"></b></button>`;
}
function dancePrefs() {
  return `<label class="setting-row">Chorégraphie<select data-setting="dance">${danceStyles.map(([name], i) => `<option value="${i}" ${preferences.dance === i ? "selected" : ""}>${name}</option>`).join("")}</select></label>
 <small data-routine>${danceStyles[preferences.dance][1]}</small>`;
}
function pepPrefs(inCloset = false) {
  return `<section class="pp-options">
    ${modeToggle("cabaret", "Cabaret de Peepo")}
    <small>Peepo retire sa tenue au fil des bonnes réponses. Final en pixel art avec un bandeau.</small>
    <div class="dance-choice" ${preferences.cabaret ? "" : "hidden"}>${dancePrefs()}${inCloset ? "<small>Choisis le nombre de questions sous Peepo, puis touche-le pour avancer.</small>" : "<small>Essaie chaque numéro dans Mon Peepo.</small>"}</div>
    ${modeToggle("snark", "Répliques piquantes")}
    <small>Autoriser les insultes du colonel en cas d’erreur.</small>
    ${modeToggle("translate", "Traduire les répliques")}
 </section>`;
}
function wardrobeStage() {
  const active = preferences.cabaret && closetTab === "style";
  const move = active ? choreography(previewAct, previewLength, preferences.dance) : null;
  const outfit = move ? stageCostume(displayOutfit, move) : displayOutfit;
  const item = peepoOutfits[outfit];
  const preview = displayOutfit > evolution(peepo).level - 1;
  return `<section class="pp-stage ${previewAct ? "is-show" : ""}" style="${ppColors(item)}">
   <div class="pp-velvet" aria-hidden="true"></div>
   <div class="pp-constellation" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="left:${4 + ((i * 23) % 92)}%;top:${10 + ((i * i * 3) % 66)}%;animation-delay:-${i * 0.39}s"></i>`).join("")}</div>
   <div class="pp-drape l" aria-hidden="true">${sealIcon(outfit)}</div><div class="pp-drape r" aria-hidden="true">${sealIcon(outfit)}</div>
   <div class="pp-aura" aria-hidden="true"></div><div class="pp-floor" aria-hidden="true"></div>
   <button type="button" data-do="pp-salute" class="pp-star" aria-label="${preferences.cabaret && closetTab === "style" ? "Passer au mouvement suivant" : "Faire saluer Peepo"}">${mascot(outfit, move?.step || 0, previewAct > 0, move)}</button>
   <div class="pp-stage-title" aria-live="polite"><small>${previewAct ? danceStyles[preferences.dance][0] + " · " + previewAct + " / " + previewLength : (preview ? "Aperçu · " : "") + roomTitles[displayOutfit]}</small>
    <h3>${previewAct ? move.title : item.name}</h3></div>
   ${circle("pp-prev", "left", "Tenue précédente")}${circle("pp-next", "right", "Tenue suivante")}
 </section>`;
}
function rehearsal() {
  if (!preferences.cabaret || closetTab !== "style") return "";
  return `<div class="pp-demo">
 <div><label for="pp-length">Essai</label><select id="pp-length" aria-label="Nombre de questions pour l’essai">${Array.from({ length: 30 }, (_, i) => `<option value="${i + 1}" ${i + 1 === previewLength ? "selected" : ""}>${countText(i + 1)}</option>`).join("")}</select>
 <button type="button" class="rewind" data-do="pp-rewind" title="Recommencer" aria-label="Recommencer l’essai">${icon("back", 16)}</button>
 <button type="button" data-do="pp-salute" aria-label="Simuler une bonne réponse">${icon("play", 14)}${previewAct}/${previewLength}</button></div>
 <input id="pp-position" type="range" min="0" max="${previewLength}" value="${previewAct}" aria-label="Bonnes réponses simulées"></div>`;
}
function closetStyle() {
  const state = evolution(peepo);
  const item = peepoOutfits[displayOutfit];
  const canWear = peepo.xp >= item.cost;
  const on = displayOutfit === state.gear;
  return `<div class="pp-rack">${peepoOutfits.map((o, i) => `<button data-do="pp-pick" data-i="${i}" aria-pressed="${displayOutfit === i}" title="${o.name}" aria-label="${o.name} · ${o.cost > peepo.xp ? o.cost + " XP" : state.gear === i ? "portée" : "disponible"}" style="${ppColors(o)}">${sealIcon(i)}${o.cost > peepo.xp ? icon("lock", 12) : state.gear === i ? icon("tick", 13) : ""}</button>`).join("")}</div>
 <div class="pp-equip">
   <div><small>${chapterName(displayOutfit)} · Niv. ${displayOutfit + 1}</small><strong>${canWear ? (on ? "Tenue portée" : "Débloquée") : fmt.format(item.cost) + " XP"}</strong></div>
   <button type="button" class="btn ${canWear && !on ? "primary" : "secondary"}" data-do="pp-wear" ${!canWear || on ? "disabled" : ""}>${canWear ? (on ? icon("tick", 16) + "Équipée" : "Équiper") : icon("lock", 14) + "Verrouillée"}</button>
 </div>
 <label class="setting-row">Équiper le dernier niveau<input type="checkbox" role="switch" id="pp-auto" ${peepo.uniform < 0 ? "checked" : ""}></label>
 ${pepPrefs(true)}
 <button class="btn secondary full" data-do="pp-salute" id="pp-try">${icon("play", 17)}${preferences.cabaret ? (previewAct ? "Mouvement suivant" : "Essayer le cabaret") : "Faire saluer Peepo"}</button>
 <button class="minor" data-do="pp-visit">${icon("frame", 17)}Visiter ${chapterName(displayOutfit)}</button>`;
}
function localDayLabel(day) {
  return new Date(day * 86400000).toLocaleDateString("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}
function closetQuests() {
  const day = todayNumber(),
    stats = peepo.daily.day === day ? peepo.daily : emptyDay(day);
  const n = playedDays(peepo);
  return `<section class="pp-quests"><div class="pp-eyeline">${icon("flame", 19)}${n} jour${n > 1 ? "s" : ""} de suite<span>Record · ${peepo.longestDays}</span></div>
 <div class="pp-week">${Array.from({ length: 7 }, (_, i) => {
   const d = day - 6 + i,
     hit = peepo.dates.includes(d),
     date = localDayLabel(d);
   return `<div class="${hit ? "hit" : ""}" aria-label="${date} · ${hit ? "joué" : "sans partie"}" title="${date}"><span>${date.slice(0, 1)}</span>${hit ? icon("tick", 17) : "<i></i>"}</div>`;
 }).join("")}</div>
 <h3>Défis du jour</h3><small>${localDayLabel(day)} · Renouvelés à minuit</small>
 ${missions(day)
   .map(
     ([field, target, title, bonus]) => `<article class="pp-mission ${stats[field] >= target ? "hit" : ""}">
 <div>${icon(stats[field] >= target ? "tick" : "clock", 17)}${title}</div>
 <div class="pp-metric"><span class="pp-line"><i style="width:${Math.min(100, (100 * stats[field]) / target)}%"></i></span><b>${Math.min(stats[field], target)}/${target}</b><span>+${bonus} XP</span></div></article>`,
   )
   .join("")}
 <details class="pp-explain"><summary>Comment gagner de l’expérience ?</summary><p>Tu gagnes 10 XP par partie terminée, 10 XP par bonne réponse et 20 XP de plus pour un sans-faute. Les défis s’ajoutent une seule fois par jour. Joue en Classique, Chrono ou Survie sur un quiz publié. Les aperçus et les révisions restent hors classement.</p><p>Seule la série de jours repart à zéro si tu rates une journée. Tu conserves tes XP et tes tenues. Après le niveau six, chaque tranche de 500 XP ajoute une étoile.</p></details>
 <button class="btn primary full" data-do="explore">${icon("play", 16)}Voir les quiz</button></section>`;
}
function closetAwards() {
  const badges = unlockedAwards(peepo);
  const stats = [
    ["Parties", peepo.games],
    ["Sans-faute", peepo.perfect],
    ["Série record", peepo.combo],
    ["Réussites", peepo.correct],
    ["Défis", peepo.quests],
    ["Points", peepo.points],
  ];
  return `<div class="pp-numbers">${stats.map(([name, value]) => `<span><b>${fmt.format(value)}</b>${name}</span>`).join("")}</div>
 <div class="pp-collection"><h3>Mes médailles</h3><strong>${badges.length} / ${awardList.length}</strong></div>
 <p>Touche une médaille gagnée pour l’épingler sur la veste de Peepo ou la retirer.</p>
 <div class="pp-medals">${awardList
   .map(([name, detail, glyph], i) => {
     const has = badges.includes(i);
     return `<button type="button" data-do="pp-pin" data-i="${i}" ${has ? "" : "disabled"} aria-pressed="${peepo.medal === i}"><i>${icon(glyph, 20)}</i>
  <span><strong>${name}</strong><small>${detail}</small></span>${icon(!has ? "lock" : peepo.medal === i ? "tick" : "plus", 15)}</button>`;
   })
   .join("")}</div>`;
}
function showPeepo(tab = "style") {
  stagedSave = null;
  transferId++;
  closetTab = Object.hasOwn(closetTabs, tab) ? tab : "style";
  displayOutfit = evolution(peepo).gear;
  previewAct = 0;
  openModal(
    `<div class="pp-title"><div><small>Colonel Pibo Razgema</small><h2 id="modal-title">Mon Peepo</h2></div></div>
 <div class="pp-tabs" role="group" aria-label="Mon Peepo">${Object.entries(closetTabs)
   .map(([key, title]) => `<button data-do="pp-tab" data-tab="${key}">${title}</button>`)
   .join("")}</div>
 <div class="pp-book"><div class="pp-left"></div><div class="pp-right"></div></div>`,
    "pp-dialog",
  );
  drawCloset();
}
function drawCloset(focus = null) {
  const area = $(".pp-book", modal);
  if (!area) return;
  const y = modal.scrollTop;
  modal.dataset.tab = closetTab;
  modal.classList.toggle("pp-still", !preferences.effects);
  for (const b of $$(".pp-tabs button", modal)) b.setAttribute("aria-pressed", String(b.dataset.tab === closetTab));
  $(".pp-left", area).innerHTML = wardrobeStage() + rehearsal() + xpMeter(peepo);
  $(".pp-right", area).innerHTML = { style: closetStyle, quests: closetQuests, awards: closetAwards, data: savePanel }[
    closetTab
  ]();
  modal.scrollTop = y;
  if (focus) $(focus, modal)?.focus({ preventScroll: true });
}
function showMove(n) {
  previewAct = n;
  $(".pp-stage", modal).outerHTML = wardrobeStage();
  $("#pp-position", modal).value = n;
  $(".pp-demo [data-do=pp-salute]", modal).innerHTML = icon("play", 14) + n + "/" + previewLength;
  const btn = $("#pp-try", modal);
  btn.innerHTML =
    icon("play", 17) + (n === previewLength ? "Recommencer" : n ? "Mouvement suivant" : "Essayer le cabaret");
}
modal.addEventListener("input", (e) => {
  if (e.target.id === "pp-position") showMove(Number(e.target.value));
});
function previewNumber() {
  if (preferences.cabaret && closetTab === "style") {
    showMove((previewAct + 1) % (previewLength + 1));
    return;
  }
  const actor = $(".pp-actor", modal);
  if (actor.animate && !motion.matches && preferences.effects)
    actor.animate(
      [
        { transform: "translateY(0)" },
        { transform: "translateY(-13%) rotate(-7deg)" },
        { transform: "translateY(0) rotate(3deg)" },
        { transform: "none" },
      ],
      { duration: 540, easing: "ease-out" },
    );
  $(".pp-stage-title h3", modal).textContent = "Dharuares";
  $(".pp-stage-title small", modal).textContent = preferences.translate ? "Je suis fier de toi." : "Peepo";
  pop("right");
}
modal.addEventListener("change", (e) => {
  if (!modal.classList.contains("pp-dialog")) return;
  if (e.target.id === "pp-length") {
    previewLength = Number(e.target.value);
    previewAct = 0;
    drawCloset("#pp-length");
  } else if (e.target.dataset.setting === "dance") {
    previewAct = 0;
    drawCloset('[data-setting="dance"]');
  } else if (e.target.id === "pp-auto") {
    commitPeepo({ ...peepo, uniform: e.target.checked ? -1 : evolution(peepo).gear });
    displayOutfit = evolution(peepo).gear;
    drawCloset("#pp-auto");
  } else if (e.target.dataset.setting === "cabaret") {
    previewAct = 0;
    drawCloset('[data-setting="cabaret"]');
  }
});
function lockerAction(a, btn) {
  if (a === "pp-rules") {
    showPeepo("data");
    return true;
  }
  if (a === "peepo") {
    showPeepo(btn.dataset.tab);
    return true;
  }
  if (!a.startsWith("pp-")) return false;
  if (saveAction(a)) return true;
  if (!modal.classList.contains("pp-dialog")) return false;
  const index = Number(btn.dataset.i);
  switch (a) {
    case "pp-tab":
      closetTab = btn.dataset.tab;
      previewAct = 0;
      displayOutfit = evolution(peepo).gear;
      drawCloset();
      modal.scrollTop = 0;
      return true;
    case "pp-pick":
      displayOutfit = index;
      break;
    case "pp-next":
    case "pp-prev":
      displayOutfit = (displayOutfit + (a === "pp-next" ? 1 : -1) + peepoOutfits.length) % peepoOutfits.length;
      break;
    case "pp-wear":
      if (displayOutfit >= evolution(peepo).level) return true;
      commitPeepo({ ...peepo, uniform: displayOutfit });
      break;
    case "pp-rewind":
      showMove(0);
      return true;
    case "pp-salute": {
      const fromPreview = btn.id === "pp-try";
      previewNumber();
      const stage = $(".pp-stage", modal);
      if (fromPreview)
        stage?.scrollIntoView({
          block: "nearest",
          behavior: preferences.effects && !motion.matches ? "smooth" : "instant",
        });
      if (preferences.cabaret && closetTab === "style") $(".pp-star", modal)?.focus({ preventScroll: true });
      return true;
    }
    case "pp-pin":
      if (!unlockedAwards(peepo).includes(index)) return true;
      commitPeepo({ ...peepo, medal: peepo.medal === index ? -1 : index });
      break;
    case "pp-visit": {
      const room = displayOutfit;
      if (screen !== "home") home();
      else dismiss();
      requestAnimationFrame(() => tour?.jump(room));
      return true;
    }
    default:
      return false;
  }
  previewAct = 0;
  drawCloset(Number.isInteger(index) ? `[data-do="${a}"][data-i="${index}"]` : `[data-do="${a}"]`);
  if (a === "pp-wear" || a === "pp-pin" || a === "pp-pick") pop("tick");
  return true;
}

// Évite qu’un onglet laissé ouvert ne réécrive les gains d’un autre onglet.
window.addEventListener("storage", (evt) => {
  if (!evt.key?.startsWith(prefix) || localIssue) return;
  if (evt.key === prefix + "scores") {
    const updated = read("scores", []);
    if (Array.isArray(updated)) records = updated;
  } else if (evt.key === prefix + "likes") {
    const updated = read("likes", []);
    if (Array.isArray(updated)) likes = updated;
  } else if (evt.key === prefix + profileKey) {
    try {
      peepo = checkProfile(read(profileKey, null));
    } catch {
      return;
    }
    const chip = $(".pp-chip", header);
    if (chip) chip.outerHTML = peepoChip();
    if (modal.open && modal.classList.contains("pp-dialog") && closetTab !== "data") {
      drawCloset();
    }
  }
});
