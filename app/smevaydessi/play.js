let run = null,
  clock;
function normal(s) {
  return s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ");
}
function shuffle(values) {
  const copy = values.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
// Un guillemet ou un point d’interrogation ne passe jamais seul à la ligne.
const unbroken = (s) => s.replace(/([«÷×−+=]) /g, "$1\u00a0").replace(/ ([»?!:;…÷×−+=%])/g, "\u00a0$1");
function question(ready) {
  if (countIn(() => question(ready))) return;
  if (clipMissing(run.questions[run.index], ready)) return;
  const before = run.practice
    ? run.shown || 0
    : run.endless
      ? Math.min(run.shown || 0, (run.correct % 10) / 10)
      : run.index / run.count;
  run.locked = false;
  run.done = false;
  run.ready = ready;
  run.studying = run.mode === "memory";
  run.secondTry = false;
  const exam = run.mode === "exam";
  const q = run.questions[run.index];
  const indices = q.options.map((_, i) => i);
  const options = run.conf.mix || q.kind === "order" ? shuffle(indices) : indices;
  const spec = kinds[q.kind];
  // Un enregistrement s’écoute en entier, une seule fois par partie, avant de répondre.
  run.listening = ready.media?.tagName === "AUDIO" && !spec.ownsMedia && !run.heard.has(assetKey(q.media));
  const shut = run.listening ? "inert" : "",
    // Un jeu de gestes ne se montre pas avant l’heure : on ne le joue pas des yeux pendant l’écoute.
    veil = shut && ["Images", "Réflexes et mémoire"].includes(spec.group) ? 'class="veiled"' : "";
  const tools = [];
  if (q.hint && run.conf.jokers) tools.push(`<button data-do="show-hint">${icon("info", 16)}Indice</button>`);
  if (run.joker && q.kind === "choice" && options.length > 2)
    tools.push('<button data-do="half">Joker 50 / 50</button>');
  if (run.rescue && run.mode === "chrono") tools.push(`<button data-do="more-time">${icon("clock", 16)}+10 s</button>`);
  const progress = run.endless
    ? (run.correct % 10) / 10
    : run.practice
      ? run.correct / run.count
      : (run.index + 1) / run.count;
  page(
    "game",
    `<section class="playfield"><div class="strip scoreboard">
    <div class="game-name"><img src="${art(run)}" alt=""><span>${esc(run.title)}</span></div>
    <div class="row">${!exam && run.streak >= 2 ? `<span class="combo">${icon("bolt", 16)}×${run.streak}</span>` : ""}<strong id="score">${exam ? "—" : fmt.format(run.total) + " pts"}</strong></div></div>
    <div class="walk" aria-hidden="true"></div>
    <div class="meter"><div style="--from:${before};transform:scaleX(${progress})"></div></div>
    <div class="strip progress-label">
      <span>${run.practice ? "Maîtrisées " + run.correct + " / " + run.count : run.endless ? "Question " + (run.index + 1) : modeInfo(run.mode).name + " · " + (run.index + 1) + " / " + run.count}</span>
      ${["survival", "palace", "endless"].includes(run.mode) ? `<span class="lives">${icon("heart", 17)}<b id="hearts">${run.lives}</b></span>` : ""}
      <span>${icon("clock", 18)}<b id="elapsed" role="timer">0:00</b></span></div>
    ${challengePanel(q)}
    <h1 class="prompt">${esc(unbroken(q.text))
      .split(" ")
      .map((word, i) => `<span style="--i:${Math.min(i, 16)}">${word}</span>`)
      .join(" ")}</h1><div class="viewer" id="attachment"></div>
    ${shut ? '<p class="listen" id="listen"><span></span><b></b></p>' : ""}
    ${run.studying ? `<button class="btn primary memorize" data-do="memorized" ${shut}>${icon("eye", 18)}J’ai mémorisé</button>` : ""}
    <div id="response" ${veil} ${shut} ${run.studying ? "hidden" : ""}>${
      !spec.base
        ? kindMarkup(q)
        : q.kind === "choice"
          ? `<div class="answers">${options.map((i, position) => `<button data-do="option" data-i="${i}" class="option c${position}"><b>${"ABCD"[position]}</b><span>${esc(q.options[i])}</span></button>`).join("")}</div>`
          : q.kind === "text"
            ? `${q.accents ? '<p class="accent-note">Les accents comptent.</p>' : ""}<form id="written"><label class="field"><input name="answer" aria-label="Ta réponse" maxlength="200" required autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Écris ta réponse…"></label><button class="btn primary">Valider</button></form>`
            : q.kind === "order"
              ? orderMarkup(q, options)
              : q.kind === "zone"
                ? '<p class="accent-note">Touche l’image pour placer ton repère.</p><button class="btn primary" data-do="check-zone" disabled>Valider ma position</button>'
                : '<div class="board"></div><button data-do="compare" class="btn primary">Valider mon dessin</button>'
    }</div>
    <div class="jokers" ${shut}>${tools.join("")}</div><p id="clue" hidden>${esc(q.hint)}</p>
    ${shut ? '<button class="minor unheard" data-do="unheard">Je ne peux pas écouter</button><p class="unseen" id="listened" role="status"></p>' : ""}
    <div id="feedback" aria-live="polite"></div></section>`,
    true,
  );
  run.shown = progress;
  run.shownAt = performance.now();
  main.dataset.kind = q.kind;
  main.dataset.heat = exam ? 0 : Math.min(3, Math.floor(run.streak / 3) + Number(run.streak > 1 && run.streak < 3));
  main.classList.toggle("big-type", run.conf.large);
  const wall = q.background || (!q.backgroundOff && run.background);
  if (wall || q.backgroundOff) scenery.stop();
  else scenery.show(q, run.index);
  showBackdrop(wall, ready.background);
  buddy.mount($(".walk"), before, progress);
  if (ready.media && !spec.ownsMedia) {
    const target = $("#attachment");
    if (q.kind === "zone") mountZone(target, ready.media, q, false);
    else if (ready.media.tagName === "IMG") target.append(ready.media);
    else mountPlayer(target, ready.media, ready.media.tagName === "VIDEO");
    if (q.clip) clipReady(q);
  }
  if (run.studying && q.kind === "zone") $("#attachment .zone-photo").disabled = true;
  if (q.kind === "draw" && !run.studying) sketch = drawing($(".board"));
  closeTurn();
  startClock(q);
  if (!spec.base && !run.studying) openTurn(q, ready);
  if (run.listening) mustHear(ready.media, q);
  if (!run.studying) showGame();
}
// Le jeu dépasse en bas : la page monte juste ce qu’il faut, sans jamais cacher l’énoncé ni le temps du Chrono.
function showGame() {
  const head = $(run.mode === "chrono" && innerHeight >= 460 ? ".progress-label" : ".prompt"),
    foot = $(".unheard") || ($(".jokers").childElementCount ? $(".jokers") : $("#response")),
    top = head.getBoundingClientRect().top - 8,
    low = foot.getBoundingClientRect().bottom + 14 - innerHeight;
  if (low > 0) scrollBy({ top: Math.min(top, low), behavior: "instant" });
}
// Téléphone tourné en plein jeu : l’énoncé remonte en haut, sinon le jeu reste sous l’écran.
matchMedia("(orientation: landscape)").addEventListener("change", () => {
  if (screen !== "game" || !run || run.done || innerHeight >= 700) return;
  if (kinds[run.questions[run.index].kind].base) return;
  $(run.mode === "chrono" && innerHeight >= 460 ? ".progress-label" : ".prompt")?.scrollIntoView({ block: "start" });
  // Une grande scène se remet d’abord à la taille du nouvel écran, puis elle se montre en entier.
  setTimeout(() => $("#response .rx-stage")?.scrollIntoView({ block: "nearest" }), 80);
});
// Deux appuis rapides sur « Question suivante » : le second ne répond pas à la question qui vient d’apparaître.
let strayTap = false;
function ignoreStray(e) {
  if (e.type === "pointerdown")
    strayTap =
      screen === "game" &&
      performance.now() - run?.shownAt < 500 &&
      !!e.target.closest?.(".playfield") &&
      !e.target.closest(".media-player");
  // Une réponse au clavier n’est pas un appui : elle passe toujours.
  if (strayTap && (e.type === "pointerdown" || e.detail)) e.stopPropagation();
}
document.addEventListener("pointerdown", ignoreStray, true);
document.addEventListener("click", ignoreStray, true);
function half() {
  if (!run?.joker || run.locked) return;
  run.joker = false;
  const q = run.questions[run.index];
  shuffle($$(".option").filter((b) => Number(b.dataset.i) !== q.right))
    .slice(1)
    .forEach((b) => {
      b.classList.add("removed");
      b.disabled = true;
    });
  $('[data-do="half"]').remove();
  burst(innerWidth * 0.5, innerHeight * 0.6, 14);
}
function compare(timedOut = false, left = false) {
  if (!timedOut && !sketch?.has()) return toast("Dessine ta réponse avant de la valider.");
  freezeClock();
  if (!timedOut && run.limitMs && run.elapsed >= run.limitMs) return answer(null, true);
  const q = run.questions[run.index],
    img = sketch.image();
  clearInterval(clock);
  run.locked = true;
  $(".jokers")?.remove();
  $("#response").innerHTML =
    `<div class="compare"><div><h3>Ton dessin</h3><img src="${img}" width="840" height="420" style="height:auto;max-width:min(100%,74svh)" alt="Ton dessin"></div>${q.model ? '<div><h3>Modèle</h3><div id="model" class="viewer"></div></div>' : ""}</div>
    <p class="criteria">${esc(q.info)}</p>${
      timedOut
        ? ""
        : `<h2>As-tu réussi ?</h2>
    <div class="actions"><button data-do="miss" class="btn secondary">Pas cette fois</button><button data-do="win" class="btn primary">${icon("tick")}Oui</button></div>`
    }`;
  if (q.model) $("#model").append(run.ready.model);
  $("#response").scrollIntoView({ block: "nearest" });
}
// lost : true quand le temps est écoulé, "left" quand le joueur a quitté la page, "unheard" quand il passe
// un enregistrement qu’il ne peut pas écouter.
function answer(value, lost = false) {
  if (!run || run.done || run.studying || run.listening || screen !== "game" || modal.open) return;
  const q = run.questions[run.index];
  if (run.locked && q.kind !== "draw") return;
  clearInterval(clock);
  freezeClock();
  const timedOut = lost || (!!run.limitMs && run.elapsed >= run.limitMs),
    left = lost === "left",
    unheard = lost === "unheard",
    spec = kinds[q.kind];
  if (timedOut) {
    if (q.kind === "draw" && sketch) compare(true);
    else if (q.kind === "draw") $("#response").replaceChildren();
    value = null;
  }
  const exam = run.mode === "exam";
  const playing = $("#attachment :is(video,audio)");
  if (playing && !playing.paused) playing.pause();
  const comparable = (s) => (q.accents ? s.normalize("NFC").toLowerCase().trim().replace(/\s+/g, " ") : normal(s));
  const win =
    !timedOut &&
    (!spec.base
      ? spec.win(q, value)
      : q.kind === "choice"
        ? value === q.right
        : q.kind === "text"
          ? q.accepted.some((v) => comparable(v) === comparable(value))
          : q.kind === "order"
            ? value.every((n, i) => n === i)
            : q.kind === "zone"
              ? insideZone(value, q.zone, run.ready.media)
              : value === true);
  if (!win && run.mode === "rebound" && !run.secondTry && !left && !unheard) return tryAgain(q, value);
  // Le Combo et le deuxième essai ont leurs propres points : pas de bonus annoncé qui ne serait pas compté.
  const bonus = turn && !spec.base && !run.secondTry && run.mode !== "combo" ? cap(Math.round(turn.bonus), 0, 500) : 0;
  const from = seats();
  closeTurn();
  run.locked = true;
  run.done = true;
  if (left) run.left = (run.left || 0) + 1;
  run.duration += run.limitMs ? Math.min(run.elapsed, run.limitMs) : run.elapsed;
  for (const part of $$(".jokers, .unheard")) part.remove();
  $("#feedback").replaceChildren();
  const points = answerPoints(win, bonus);
  run.streak = win && !run.secondTry ? run.streak + 1 : 0;
  run.longest = Math.max(run.streak, run.longest);
  run.total += points;
  if (win) {
    run.correct++;
    if (run.practice) run.wrong = run.wrong.filter((item) => item !== q);
    if (!exam) burst(innerWidth / 2, innerHeight * 0.42, 30);
  } else {
    if (!run.wrong.includes(q)) run.wrong.push(q);
    if (["survival", "endless"].includes(run.mode)) {
      run.lives--;
      $("#hearts").textContent = run.lives;
    }
    if (run.practice && !unheard) run.questions.splice(run.index + 3, 0, q);
  }
  const notice = challengeResult(win, timedOut && !left && !unheard);
  run.end = run.lives === 0 || run.expired || (!run.endless && run.index + 1 >= run.questions.length);
  const expected = !spec.base
    ? spec.expected(q)
    : q.kind === "choice"
      ? q.options[q.right]
      : q.kind === "text"
        ? q.accepted[0]
        : q.kind === "order"
          ? q.options.join(" → ")
          : "";
  const given = left
    ? "Page quittée"
    : timedOut
      ? unheard
        ? "Question passée"
        : "Temps écoulé"
      : !spec.base
        ? spec.given(q, value)
        : q.kind === "choice"
          ? q.options[value]
          : q.kind === "order"
            ? value.map((i) => q.options[i]).join(" → ")
            : q.kind === "text"
              ? value
              : q.kind === "zone"
                ? win
                  ? "Repère dans la zone"
                  : "Repère hors zone"
                : "Autoévaluation";
  run.review.push({
    q,
    win,
    expected:
      exam && q.kind === "zone"
        ? "Centre à " + Math.round(q.zone.x * 100) + " % de la gauche et " + Math.round(q.zone.y * 100) + " % du haut"
        : expected,
    given,
    points,
    elapsed: run.elapsed,
    secondTry: run.secondTry,
  });
  if (exam) {
    examRecorded();
    return foldPage(from);
  }
  if (run.mode === "memory") {
    $(".prompt").textContent = q.text;
    $("#attachment").hidden = false;
  }
  if (win) climb(run.streak || 1);
  else pop("wrong");
  buddy.mood(win ? "win" : left ? "left" : "lose");
  scenery.mood(win ? "win" : "lose");
  $("#score").classList.add("scored");
  countUp($("#score"), run.total - points, run.total, 850, (n) => fmt.format(n) + " pts");
  if (!spec.base) {
    $("#response .kind-tip")?.remove();
    $("#response .check")?.remove();
    const host = $("#response .kind");
    if (host) {
      host.classList.add("done", win ? "won" : "lost");
      spec.reveal?.(q, value, win, turn);
    }
  } else if (q.kind === "choice") {
    $$(".option").forEach((button) => {
      button.disabled = true;
      const i = +button.dataset.i;
      if (i === q.right) {
        button.classList.add("right");
        $("b", button).innerHTML = icon("tick");
      } else if (i === value) {
        button.classList.add("wrong");
        $("b", button).innerHTML = icon("cross");
      }
    });
  } else if (q.kind === "zone") {
    const photo = $("#attachment .zone-photo");
    photo.disabled = true;
    const ring = document.createElement("i");
    ring.className = "zone-right";
    photo.append(ring);
    placePoint(ring, q.zone, run.ready.media);
    $("#response").innerHTML =
      `<p class="criteria">${win ? "Repère dans la zone !" : "La zone correcte apparaît en vert."}</p>`;
  } else if (q.kind === "text" || q.kind === "order") {
    $("#response").innerHTML =
      `<h3 class="${win ? "green" : "red"}">${esc(given)}</h3>${win ? "" : `<p class="criteria">Réponse attendue · ${esc(expected)}</p>`}`;
  } else {
    $("#response .actions")?.remove();
    $("#response>h2")?.remove();
  }
  if (run.practice) $(".progress-label span").textContent = "Maîtrisées " + run.correct + " / " + run.count;
  const msg = win
    ? (run.streak < 3 && run.index % 5
        ? ["Exact\u202f!", "Bravo\u202f!", "C’est ça\u202f!", "Joli coup\u202f!"][(run.index % 5) - 1]
        : run.streak >= 3
          ? run.streak + " de suite !"
          : "Bien joué !") +
      " +" +
      fmt.format(points) +
      " pts"
    : left
      ? "Page quittée, question perdue"
      : timedOut
        ? unheard
          ? "Question passée, zéro point"
          : "Temps écoulé !"
        : run.lives && run.mode === "endless"
          ? "Une vie en moins"
          : run.mode === "survival" || run.mode === "endless"
            ? run.lives
              ? "Une vie en moins"
              : "Dernière vie perdue"
            : !run.practice && run.end
              ? "C’était la dernière\u202f!"
              : !run.practice && run.index % 4
                ? ["Pas cette fois\u202f!", "On se relève\u202f!", "La prochaine est pour toi\u202f!"][
                    (run.index % 4) - 1
                  ]
                : run.practice
                  ? "On la reverra !"
                  : "On continue !";
  $("#feedback").innerHTML =
    `<div class="feedback ${win ? "success" : "miss"}">${peepoReaction(win, msg)}${bonus && win ? `<p class="bonus-line">${icon("spark", 17)}Bonus d’adresse · +${bonus}</p>` : ""}${notice ? `<div class="challenge-note">${notice}</div>` : ""}${win || !expected ? "" : `<p class="unseen">Réponse attendue : ${esc(expected)}</p>`}<p>${q.kind === "draw" ? "" : esc(unbroken(q.info))}</p>
    <button class="btn primary" data-do="advance">${run.preview ? "Revenir à l’éditeur" : run.end ? "Voir les résultats" : "Question suivante"}${icon("play", 18)}</button>
    ${run.practice && !run.end ? '<button class="minor" data-do="finish-review">Terminer la révision</button>' : ""}</div>`;
  foldPage(from, points);
}
// La place et la taille de chaque partie, notées dès la réponse ; celles qui naissent ensuite s’ajoutent après.
function seats(known = new Map()) {
  for (const el of $$(
    "header .bar, .scoreboard .row, .progress-label, .meter, .prompt, #attachment > *, .option, #response > :not(.answers, .kind), .kind > *",
  ))
    if (!known.has(el)) known.set(el, [el.getBoundingClientRect(), parseFloat(getComputedStyle(el).fontSize)]);
  return known;
}
// La question répondue tient sur un seul écran : la page passe dans l’état « corrected » (correction.css),
// puis chaque partie glisse de son ancienne place à la nouvelle.
function foldPage(from, points) {
  const parts = [...seats(from)];
  main.classList.add("corrected");
  // Le doigt qui vient de répondre se trouve parfois sur le bouton : tant que la page se range, rien ne réagit.
  main.style.pointerEvents = "none";
  setTimeout(() => (main.style.pointerEvents = ""), 400);
  scrollTo({ top: 0, behavior: "instant" });
  fitPage();
  watchFit.disconnect();
  for (const el of [main, ...$$("#response, #response > *, #feedback")]) watchFit.observe(el);
  if (calm()) return;
  // Les points s’envolent vers la nouvelle place du score.
  flyPoints(points);
  const line = document.createRange();
  line.selectNodeContents($(".prompt"));
  const widest = innerWidth / line.getBoundingClientRect().width;
  const moves = parts.map(([el, [from, font]]) => {
    const to = el.getBoundingClientRect(),
      gone = getComputedStyle(el).visibility === "hidden",
      // L’énoncé part de ses anciennes lettres sans sortir de l’écran, une image de sa largeur ; une ligne glisse.
      scale = el.matches(".prompt")
        ? Math.min(widest, font / parseFloat(getComputedStyle(el).fontSize))
        : !gone && el.closest("#response, #attachment")
          ? from.width / to.width
          : 1;
    return [el, from, to, gone, scale];
  });
  for (const [el, from, to, gone, scale] of moves) {
    if (!from.height || !to.height) continue;
    const place = `translate(${from.left + from.width / 2 - to.left - to.width / 2}px,${from.top - to.top}px) scale(${scale})`;
    el.style.transformOrigin = "50% 0";
    el.animate(
      gone
        ? { visibility: ["visible", "visible"], opacity: [0.45, 0], transform: [place, place] }
        : // Le compteur passe au-dessus de la jauge : il apparaît à sa place, sans la traverser.
          el.matches(".snug .progress-label")
          ? { opacity: [0, 1] }
          : { transform: [place, "none"] },
      { duration: gone ? 160 : 340, easing: "cubic-bezier(0.3, 0, 0.15, 1)" },
    );
  }
}
// Serre la page cran par cran, du plus aéré au plus fin. À chaque cran, la scène peut rétrécir jusqu’à une limite :
// on cherche la plus grande taille qui tient.
function fitPage(again) {
  if (!main.matches(".corrected")) return;
  const sheet = $("#feedback"),
    button = $(".btn", sheet),
    bottom = (el) => el.getBoundingClientRect().bottom;
  // Le bas du volet, puis (téléphone couché) celui du bouton dans le volet : un mouvement en cours n’y change rien.
  const spills = () =>
    bottom(sheet) - bottom(sheet.parentNode) > 0.2 || button.offsetTop + button.offsetHeight + 14 > sheet.offsetHeight;
  const over = (tight, view) => {
    main.dataset.tight = tight;
    main.classList.toggle("snug", tight > 0);
    main.style.setProperty("--view", view);
    return spills();
  };
  // Un jeu qui range ses pièces après coup ne fait pas bouger la page tant que tout tient ; un téléphone tourné, si.
  const format = innerWidth + "x" + innerHeight;
  if (again && main.dataset.format === format && !main.matches(".spill") && !spills()) return;
  main.dataset.format = format;
  main.classList.remove("spill");
  for (const [tight, least] of [0.92, 0.84, 0.7, 0.55, 0.45, 0.25, 0.25].entries()) {
    if (!tight && innerHeight < 460) continue;
    if (!over(tight, 1)) return;
    if (over(tight, least)) continue;
    let low = least,
      high = 1;
    for (let i = 0; i < 6; i++) {
      const view = (low + high) / 2;
      if (over(tight, view)) high = view;
      else low = view;
    }
    return over(tight, low);
  }
  // Un texte démesuré : l’explication défile seule, dans la place qui reste (les réponses aussi, si rien d’autre ne suffit).
  const text = $("p:not([class])", sheet);
  main.style.setProperty("--text-max", text.offsetHeight + bottom(sheet.parentNode) - bottom(sheet) + "px");
  main.classList.add("spill");
  for (const el of [text, $("#response")]) {
    delete el.dataset.long;
    if (el.scrollHeight <= el.clientHeight + 1) continue;
    el.dataset.long = "";
    el.tabIndex = 0;
  }
}
const watchFit = new ResizeObserver(() => fitPage(true));
// Le clavier du téléphone se referme après une réponse écrite : la page reste calée en haut.
window.visualViewport?.addEventListener("resize", () => {
  if (main.matches(".corrected")) scrollTo({ top: 0, behavior: "instant" });
});
function advance() {
  if (!run?.done) return;
  if (run.preview) return resumeEditor();
  if (run.end) return finish();
  if (run.turning) return;
  const session = run;
  const next = () => {
    if (run !== session || screen !== "game") return;
    session.turning = false;
    session.index++;
    if (!session.endless) return prepareQuestion();
    // La suite vient parfois du réseau : en l’attendant, un autre appui ne saute pas de question.
    session.turning = true;
    const wait = setTimeout(() => {
      const button = run === session && $('[data-do="advance"]');
      if (!button) return;
      button.disabled = true;
      button.textContent = "La question arrive…";
      $(".playfield").classList.remove("leaving");
    }, 700);
    session.refill().then(() => {
      clearTimeout(wait);
      session.turning = false;
      if (run === session && screen === "game") prepareQuestion();
    });
  };
  if (calm()) return next();
  // La question s’efface vers le haut avant que la suivante arrive.
  session.turning = true;
  $(".playfield").classList.add("leaving");
  setTimeout(next, 170);
}
function finish() {
  run.ready = null;
  closeTurn();
  if (run.endless) run.count = Math.max(1, run.review.length);
  const total = run.count;
  const rate = Math.round((100 * run.correct) / run.review.length);
  const mode = modeInfo(run.mode);
  let record = "";
  if (!run.practice && run.published) {
    const best = records
      .filter(
        (r) =>
          r.id === run.id &&
          r.version === run.version &&
          (run.endless || r.count === total) &&
          r.mode === run.mode &&
          sameRules(r),
      )
      .map((r) => r.total);
    if (best.length && run.total > Math.max(...best))
      record = `<p class="record">${icon("medal", 18)}Record des 20 dernières parties !</p>`;
    records = [
      {
        title: run.title,
        id: run.id,
        version: run.version,
        art: run.art,
        date: Date.now(),
        total: run.total,
        correct: run.correct,
        count: total,
        mode: run.mode,
        lives: run.conf.lives,
        seconds: run.conf.seconds,
        ...(run.mode === "sprint" ? { bank: run.conf.bank } : run.mode === "duel" ? { rival: run.conf.rival } : {}),
      },
      ...records,
    ].slice(0, 20);
    save("scores", records);
  }
  const reward = earnPeepo(run);
  const title = run.practice
    ? run.correct === total
      ? "Tout est maîtrisé !"
      : "Fin de la révision"
    : run.expired
      ? "Temps écoulé !"
      : run.mode === "palace" && !run.lives
        ? "Parcours interrompu"
        : run.endless
          ? endlessTitle()
          : run.correct === total
            ? run.firstErrors
              ? "Tout rattrapé !"
              : "Sans faute !"
            : run.correct >= total / 2
              ? "Bien joué !"
              : "Partie terminée";
  page(
    "result",
    `<section class="results playfield narrow">${resultMascot()}
    <p>${run.endless ? "Trois vies, des questions à l’infini" : esc(run.title) + " · " + mode.name}</p><h1>${title}</h1>${run.practice || run.endless ? "" : starRow(starsFor(run), 34, "big")}${run.n && !run.practice && run.count < run.source.questions.length ? '<p class="summary-bits">Les trois étoiles demandent la collection entière.</p>' : ""}${resultBanner()}${record}
    <div class="stats"><strong><b class="total">${fmt.format(run.total)}</b><small>Points</small></strong><strong>${run.correct}/${total}<small>${run.practice ? "Maîtrisées" : "Réussies"}</small></strong><strong><b class="rate">${rate} %</b><small>Précision</small></strong></div>
    <p class="summary-bits">${icon("bolt", 16)}Meilleure série ×${run.longest} ${icon("clock", 16)}${durationText(Math.round(run.duration / 1000))}</p>
    ${reward ? reward.costumes.map(trunkGift).join("") : ""}
    ${worldReport()}
    ${resultExtras()}
    <div class="actions"><button class="btn secondary" data-do="home">Accueil</button><button class="btn primary" data-do="replay">${icon("back")}Rejouer</button></div>
    ${run.wrong.length ? '<button class="minor" data-do="retry">Réviser mes erreurs</button>' : ""}
    ${rewardView(reward)}
    <details class="recap" ${run.mode === "exam" ? "open" : ""}><summary>${icon("layers", 18)}Détail des réponses ${icon("down", 18)}</summary>
      ${run.review
        .map(
          ({ q, win, given, expected, points, secondTry }, i) => `<article>
      <strong class="${win ? "green" : "red"}">${icon(win ? "tick" : "cross", 18)}${i + 1}. ${esc(q.text)}</strong>
      <p>${esc(given)}${secondTry ? " · 2ᵉ essai" : ""} · +${points} pts</p>
      ${win || !expected ? "" : `<p>Réponse attendue · ${esc(expected)}</p>`}
      ${q.info ? `<small>${esc(unbroken(q.info))}</small>` : ""}</article>`,
        )
        .join("")}
    </details></section>`,
  );
  finale(run.endless ? cap(run.correct / 20) : run.correct / total);
  countUp($(".stats .total"), 0, run.total, 1300);
  countUp($(".stats .rate"), 0, rate, 1300, (n) => n + " %");
  showBackdrop(run.background);
  if (run.correct) burst(innerWidth * 0.5, innerHeight * 0.33, 68);
}
function dismiss() {
  if (busy) return;
  if (modal.classList.contains("discard")) return editor(true);
  // Session expirée pendant l’enregistrement : refermer l’identification ramène au brouillon.
  if ($("#login") && draft && dirty) return editor();
  if ($("#edit") && dirty) {
    openModal(
      `<h2 id="modal-title">Quitter l’éditeur ?</h2><p>Les changements non enregistrés seront perdus.</p><div class="editor-buttons"><button class="btn secondary" data-do="continue-edit">Reprendre</button><button class="btn danger" data-do="discard">Abandonner</button></div>`,
      "discard",
    );
    return;
  }
  if ($("#edit")) {
    draft = null;
    releaseMedia();
  }
  modal.close();
  modal.innerHTML = "";
  stagedSave = null;
  transferId++;
  if (screen === "game" && !run?.locked && !document.hidden) tickClock();
  // La pause est finie : l’enregistrement qu’elle avait arrêté reprend.
  if (run?.held?.isConnected && !document.hidden) run.held.play().catch(() => {});
  if (run) run.held = null;
}
modal.oncancel = (e) => {
  // Un choix de fichier annulé remonte jusqu’ici : il ne ferme pas la fenêtre.
  if (e.target !== modal) return;
  e.preventDefault();
  dismiss();
};
modal.onclick = (e) => {
  if (e.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss();
};
// La carte datait : le quiz a été retiré, ou protégé, depuis que la liste a été reçue.
function oldCard(e) {
  if (e.status === 404) {
    listed = asked = 0;
    wantList();
  } else if (e.status === 401 && (owner || !selected.locked)) {
    // Un créateur n’a jamais besoin du mot de passe d’un quiz : sa session est finie.
    owner = false;
    selected.locked = true;
    select(selected);
  }
  throw e;
}
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const form = e.target,
    data = new FormData(form);
  if (form.id === "written") {
    if (data.get("answer").trim()) answer(data.get("answer").trim());
    else toast("Écris ta réponse.");
    return;
  }
  if (form.id === "edit") return working(() => saveDraft(true));
  working(async () => {
    if (form.id === "login") {
      await api("login", { user: data.get("user").trim(), password: data.get("password"), setup: activation });
      activation = "";
      form.reset();
      await refresh();
      if (!owner) throw new Error(problem || "Impossible de confirmer la connexion.");
      if (afterLogin === "resume" && draft) editor(true);
      else if (afterLogin === "create") {
        library(true);
        editQuiz();
      } else library(true);
    } else if (form.id === "start") {
      const dataQuiz = selected.builtin
        ? {
            ...(await openPack(selected, selected.draw)),
            ...(selected.draw === undefined ? {} : { against: selected.against }),
          }
        : await api("open", { id: selected.id, password: data.get("password") }).catch(oldCard);
      form.reset();
      start(dataQuiz);
    }
  });
});
document.addEventListener("keydown", (e) => {
  if (modal.open || screen !== "game" || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  // Dans le lecteur d’un enregistrement, les touches du jeu marchent aussi : on vient d’appuyer sur Lire.
  if (e.target.closest?.(".av-film,input:not(.av-seek),textarea")) return;
  if (!run?.studying && /^[1-4]$/.test(e.key)) $$(".option,.order-step")[Number(e.key) - 1]?.click();
  if (e.key.toLowerCase() === "p") pauseGame();
  if (e.key === "Escape") {
    // Sans cela, la même touche referme aussitôt la question posée.
    e.preventDefault();
    $('[data-do="quit"]')?.click();
  }
});
document.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-do]");
  if (!btn || btn.disabled || busy || btn.closest("[inert]")) return;
  const a = btn.dataset.do,
    id = btn.closest("[data-id]")?.dataset.id;
  if (!["option", "sound", "win", "miss"].includes(a)) pop();
  if (packAction(a, btn) || visitAction(a, btn) || modeAction(a, btn) || lockerAction(a, btn)) return;
  switch (a) {
    case "sound":
      sound = !sound;
      save("audio", sound);
      if (!sound) silenceWeather();
      tuneClip();
      tour?.wake();
      btn.innerHTML = icon(sound ? "volume" : "muted");
      btn.title = sound ? "Couper les effets sonores" : "Activer les effets sonores";
      btn.setAttribute("aria-label", btn.title);
      pop("right");
      break;
    case "dismiss":
      dismiss();
      break;
    case "home":
      run = null;
      home();
      break;
    case "library":
      library();
      break;
    case "history":
      historyPage();
      break;
    case "account":
      owner ? library(true) : signin();
      break;
    case "create":
      owner ? editQuiz() : signin("create");
      break;
    case "logout":
      working(async () => {
        await api("logout");
        adopt({ owner: false, quizzes: quizzes.filter((q) => q.published) });
        draft = null;
        run = null;
        home();
        toast("Déconnexion réussie");
      });
      break;
    case "refresh":
      working(async () => {
        await refresh();
        showList();
        if (!problem) toast("Liste des quiz actualisée");
      });
      break;
    case "format": {
      kindDialog(btn.dataset.kind);
      break;
    }
    case "try-kind":
      working(() => tryKind(btn.dataset.kind));
      break;
    case "check-kind":
      if (turn?.live()) answer(turn.value);
      break;
    case "endless":
      endlessDialog();
      break;
    case "stop-endless":
      stopEndless();
      break;
    case "random":
      select(shuffle([...quizzes.filter((q) => q.published), ...packs])[0]);
      break;
    case "select":
      select(getQuiz(id));
      break;
    case "like":
      toggleLike(btn, id);
      break;
    case "edit":
      working(async () => editQuiz(await api("open", { id })));
      break;
    case "delete":
      pendingDelete = getQuiz(id);
      confirmBox(
        "Supprimer ce quiz ?",
        esc(pendingDelete.title) + " et ses médias seront supprimés.",
        "remove",
        "Supprimer",
      );
      break;
    case "remove":
      working(async () => {
        adopt(await api("remove", { id: pendingDelete.id, version: pendingDelete.version }));
        library(true);
      });
      break;
    case "clear":
      confirmBox(
        "Effacer l’historique ?",
        "La liste des 20 dernières parties sera effacée. Peepo garde son expérience, ses statistiques et ses médailles.",
        "erase",
        "Effacer",
      );
      break;
    case "erase":
      records = [];
      save("scores", records);
      historyPage();
      break;
    case "share": {
      const url = location.origin + "/smevaydessi?quiz=" + selected.id;
      if (navigator.share) {
        try {
          await navigator.share({ title: selected.title, url });
          break;
        } catch (e) {
          if (e.name === "AbortError") break;
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        btn.textContent = "Lien copié";
      } catch {
        openModal(
          `<h2 id="modal-title">Lien du quiz</h2><label class="field">Lien à copier<input readonly value="${esc(url)}"></label>`,
        );
        $("input", modal).select();
      }
      break;
    }
    case "quit":
      if (run?.preview) return resumeEditor();
      // Une panne au milieu d’une partie : « Quitter » est voisin de « Passer », on demande avant de tout perdre.
      if (screen === "loading" && !(run?.review.length && $('.load-failed, #load-actions [data-do="skip-clip"]')))
        return home();
      confirmBox("Quitter la partie ?", "Le score en cours ne sera pas enregistré.", "leave", "Quitter");
      break;
    case "leave":
      clearInterval(clock);
      run = null;
      home();
      break;
    case "option":
      answer(+btn.dataset.i);
      break;
    case "half":
      half();
      break;
    case "compare":
      compare();
      break;
    case "miss":
    case "win":
      answer(a === "win");
      break;
    case "skip-clip":
      skipClip();
      break;
    case "unheard":
      if (run?.listening)
        confirmBox(
          "Passer cette question ?",
          "Sans l’écoute, elle compte comme non répondue : zéro point.",
          "pass",
          "Passer",
        );
      break;
    case "pass":
      // L’écoute a pu finir pendant que la fenêtre s’ouvrait : il n’y a plus rien à passer.
      if (run?.listening) forfeit("unheard");
      else dismiss();
      break;
    case "advance":
      advance();
      break;
    case "replay":
      // Une collection se rejoue avec de nouvelles questions, un défi ou le quiz du jour avec les mêmes.
      if (run.trying) working(() => tryKind(run.trying));
      else if (run.source.endless) working(async () => start(await openPack(endlessQuiz())));
      else if (run.n && run.against === undefined) working(async () => start(await openPack(packOf(run.id))));
      else start(run.source, null, run.cache);
      break;
    case "retry":
      start(run.source, run.wrong, run.cache);
      break;
    default:
      editAction(a, btn);
  }
});
async function init() {
  // Le profil est relu ici : ses médailles dépendent de fichiers chargés après peepo.js.
  peepo = bootPeepo();
  const query = new URLSearchParams(location.search);
  const wanted = query.get("quiz"),
    challenge = readChallenge(query.get("defi"));
  home();
  // Un visiteur ne demande rien ici. Le créateur, s’il est encore connecté sur cet appareil, retrouve son espace.
  const space = read("espace", 0) > Date.now() && refresh().then(showList);
  if (activation) {
    await space;
    if (modal.open || screen !== "home") return;
    return owner ? library(true) : signin();
  }
  if (challenge) {
    history.replaceState(null, "", location.pathname);
    challengeDialog(challenge);
  } else if (query.has("jour")) {
    history.replaceState(null, "", location.pathname);
    select(dailyQuiz());
  } else if (wanted) {
    history.replaceState(null, "", location.pathname);
    if (!getQuiz(wanted)) {
      await refresh(wanted);
      showList();
      if (modal.open || screen !== "home") return;
    }
    if (getQuiz(wanted)) select(getQuiz(wanted));
    else toast(problem || "Ce quiz est indisponible.");
  }
}
init();
