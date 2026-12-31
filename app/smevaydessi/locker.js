let closetTab = "style",
  displayOutfit = 0,
  previewAct = 0;
const closetTabs = { style: "Tenues", quests: "Défis", awards: "Médailles", data: "Données" };
function peepoChip() {
  const e = evolution(peepo);
  return `<button type="button" class="pp-chip" data-do="peepo" title="Mon Peepo" aria-label="Mon Peepo, niveau ${e.level}" style="${ppColors(peepoOutfits[e.gear])}">${piboPortrait}<span>Niv. ${e.level}</span><b style="width:${e.progress}%"></b></button>`;
}
function pepPrefs(inCloset = false) {
  return `<section class="pp-options">
    ${modeToggle("cabaret", "Cabaret de Peepo")}
    <small>Peepo retire sa tenue au fil des bonnes réponses. Final en pixel art avec un bandeau. ${inCloset ? "Touche Peepo pour essayer." : "Aperçu dans Mon Peepo."}</small>
    ${modeToggle("snark", "Répliques piquantes")}
    <small>Autoriser les insultes du colonel en cas d’erreur.</small>
    ${modeToggle("translate", "Traduire les répliques")}
 </section>`;
}
function wardrobeStage() {
  const item = peepoOutfits[displayOutfit];
  const preview = displayOutfit > evolution(peepo).level - 1;
  return `<section class="pp-stage ${previewAct ? "is-show" : ""}" style="${ppColors(item)}">
   <div class="pp-velvet" aria-hidden="true"></div>
   <div class="pp-constellation" aria-hidden="true">${Array.from({ length: 18 }, (_, i) => `<i style="left:${4 + ((i * 23) % 92)}%;top:${10 + ((i * i * 3) % 66)}%;animation-delay:-${i * 0.39}s"></i>`).join("")}</div>
   <div class="pp-drape l" aria-hidden="true">${sealIcon(displayOutfit)}</div><div class="pp-drape r" aria-hidden="true">${sealIcon(displayOutfit)}</div>
   <div class="pp-aura" aria-hidden="true"></div><div class="pp-floor" aria-hidden="true"></div>
   <button type="button" data-do="pp-salute" class="pp-star" aria-label="${preferences.cabaret && closetTab === "style" ? "Passer au mouvement suivant" : "Faire saluer Peepo"}">${mascot(displayOutfit, previewAct, previewAct > 0)}</button>
   <div class="pp-stage-title" aria-live="polite"><small>${previewAct ? "Cabaret · " + previewAct + " / 6" : (preview ? "Aperçu · " : "") + roomTitles[displayOutfit]}</small>
    <h3>${previewAct ? showLabels[previewAct] : item.name}</h3></div>
   ${circle("pp-prev", "left", "Tenue précédente")}${circle("pp-next", "right", "Tenue suivante")}
 </section>`;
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
  $(".pp-left", area).innerHTML = wardrobeStage() + xpMeter(peepo);
  $(".pp-right", area).innerHTML = { style: closetStyle, quests: closetQuests, awards: closetAwards, data: savePanel }[
    closetTab
  ]();
  modal.scrollTop = y;
  if (focus) $(focus, modal)?.focus({ preventScroll: true });
}
function previewNumber() {
  if (preferences.cabaret && closetTab === "style") {
    previewAct = (previewAct + 1) % 7;
    $(".pp-stage", modal).outerHTML = wardrobeStage();
    const btn = $("#pp-try", modal);
    if (btn) btn.innerHTML = icon("play", 17) + (previewAct ? "Mouvement suivant" : "Essayer le cabaret");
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
  if (e.target.id === "pp-auto") {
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
