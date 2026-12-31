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
  const before = run.practice ? run.shown || 0 : run.index / run.count;
  run.locked = false;
  run.done = false;
  run.ready = ready;
  run.studying = run.mode === "memory";
  run.secondTry = false;
  const exam = run.mode === "exam";
  const q = run.questions[run.index];
  const indices = q.options.map((_, i) => i);
  const options = run.conf.mix || q.kind === "order" ? shuffle(indices) : indices;
  const tools = [];
  if (q.hint && run.conf.jokers) tools.push(`<button data-do="show-hint">${icon("info", 16)}Indice</button>`);
  if (run.joker && q.kind === "choice" && options.length > 2)
    tools.push('<button data-do="half">Joker 50 / 50</button>');
  if (run.rescue && run.mode === "chrono") tools.push(`<button data-do="more-time">${icon("clock", 16)}+10 s</button>`);
  const progress = run.practice ? run.correct / run.count : (run.index + 1) / run.count;
  page(
    "game",
    `<section class="playfield"><div class="strip scoreboard">
    <div class="game-name"><img src="${art(run)}" alt=""><span>${esc(run.title)}</span></div>
    <div class="row">${!exam && run.streak >= 2 ? `<span class="combo">${icon("bolt", 16)}×${run.streak}</span>` : ""}<strong id="score">${exam ? "—" : fmt.format(run.total) + " pts"}</strong></div></div>
    <div class="strip progress-label">
      <span>${run.practice ? "Maîtrisées " + run.correct + " / " + run.count : modeInfo(run.mode).name + " · " + (run.index + 1) + " / " + run.count}</span>
      ${["survival", "palace"].includes(run.mode) ? `<span class="lives">${icon("heart", 17)}<b id="hearts">${run.lives}</b></span>` : ""}
      <span>${icon("clock", 18)}<b id="elapsed" role="timer">0:00</b></span></div>
    <div class="meter"><div style="--from:${before};transform:scaleX(${progress})"></div></div>
    ${challengePanel(q)}
    <h1 class="prompt">${esc(unbroken(q.text))
      .split(" ")
      .map((word, i) => `<span style="--i:${Math.min(i, 16)}">${word}</span>`)
      .join(" ")}</h1><div class="viewer" id="attachment"></div>
    ${run.studying ? `<button class="btn primary memorize" data-do="memorized">${icon("eye", 18)}J’ai mémorisé</button>` : ""}
    <div id="response" ${run.studying ? "hidden" : ""}>${
      q.kind === "choice"
        ? `<div class="answers">${options.map((i, position) => `<button data-do="option" data-i="${i}" class="option c${position}"><b>${"ABCD"[position]}</b><span>${esc(q.options[i])}</span></button>`).join("")}</div>`
        : q.kind === "text"
          ? `${q.accents ? '<p class="accent-note">Les accents comptent.</p>' : ""}<form id="written"><label class="field"><input name="answer" aria-label="Ta réponse" maxlength="200" required autocomplete="off" autocorrect="off" spellcheck="false" placeholder="Écris ta réponse…"></label><button class="btn primary">Valider</button></form>`
          : q.kind === "order"
            ? orderMarkup(q, options)
            : q.kind === "zone"
              ? '<p class="accent-note">Touche l’image pour placer ton repère.</p><button class="btn primary" data-do="check-zone" disabled>Valider ma position</button>'
              : '<div class="board"></div><button data-do="compare" class="btn primary">Valider mon dessin</button>'
    }</div>
    <div class="jokers">${tools.join("")}</div><p id="clue" hidden>${esc(q.hint)}</p>
    <div id="feedback" aria-live="polite"></div></section>`,
    true,
  );
  run.shown = progress;
  main.dataset.kind = q.kind;
  main.dataset.heat = exam ? 0 : Math.min(3, Math.floor(run.streak / 3) + Number(run.streak > 1 && run.streak < 3));
  main.classList.toggle("big-type", run.conf.large);
  showBackdrop(q.background || (!q.backgroundOff && run.background), ready.background);
  if (ready.media) {
    const target = $("#attachment");
    if (q.kind === "zone") mountZone(target, ready.media, q, false);
    else if (ready.media.tagName === "IMG") target.append(ready.media);
    else mountPlayer(target, ready.media, ready.media.tagName === "VIDEO");
  }
  if (run.studying && q.kind === "zone") $("#attachment .zone-photo").disabled = true;
  if (q.kind === "draw" && !run.studying) sketch = drawing($(".board"));
  startClock(q);
}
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
function compare(timedOut = false) {
  if (!timedOut && !sketch?.has()) return toast("Dessine ta réponse avant de la valider.");
  freezeClock();
  if (!timedOut && run.limitMs && run.elapsed >= run.limitMs) return answer(null, true);
  const q = run.questions[run.index],
    img = sketch.image();
  clearInterval(clock);
  run.locked = true;
  $(".jokers")?.remove();
  $("#response").innerHTML =
    `<div class="compare"><div><h3>Ton dessin</h3><img src="${img}" alt="Ton dessin"></div>${q.model ? '<div><h3>Modèle</h3><div id="model" class="viewer"></div></div>' : ""}</div>
    <p class="criteria">${esc(q.info)}</p>${
      timedOut
        ? ""
        : `<h2>As-tu réussi ?</h2>
    <div class="actions"><button data-do="miss" class="btn secondary">Pas cette fois</button><button data-do="win" class="btn primary">${icon("tick")}Oui</button></div>`
    }`;
  if (q.model) $("#model").append(run.ready.model);
  $("#response").scrollIntoView({ block: "nearest" });
}
function answer(value, timedOut = false) {
  if (!run || run.done || run.studying || screen !== "game" || modal.open) return;
  const q = run.questions[run.index];
  if (run.locked && q.kind !== "draw") return;
  clearInterval(clock);
  freezeClock();
  timedOut ||= !!run.limitMs && run.elapsed >= run.limitMs;
  if (timedOut) {
    if (q.kind === "draw") compare(true);
    value = null;
  }
  const exam = run.mode === "exam";
  const playing = $("#attachment :is(video,audio)");
  if (playing && !playing.paused) playing.pause();
  const comparable = (s) => (q.accents ? s.normalize("NFC").toLowerCase().trim().replace(/\s+/g, " ") : normal(s));
  const win =
    !timedOut &&
    (q.kind === "choice"
      ? value === q.right
      : q.kind === "text"
        ? q.accepted.some((v) => comparable(v) === comparable(value))
        : q.kind === "order"
          ? value.every((n, i) => n === i)
          : q.kind === "zone"
            ? insideZone(value, q.zone, run.ready.media)
            : value === true);
  if (!win && run.mode === "rebound" && !run.secondTry) return tryAgain(q, value);
  run.locked = true;
  run.done = true;
  run.duration += run.limitMs ? Math.min(run.elapsed, run.limitMs) : run.elapsed;
  $(".jokers")?.remove();
  $("#feedback").replaceChildren();
  const points = answerPoints(win);
  run.streak = win && !run.secondTry ? run.streak + 1 : 0;
  run.longest = Math.max(run.streak, run.longest);
  run.total += points;
  if (win) {
    run.correct++;
    if (run.practice) run.wrong = run.wrong.filter((item) => item !== q);
    if (!exam) burst(innerWidth / 2, innerHeight * 0.42, 30);
  } else {
    if (!run.wrong.includes(q)) run.wrong.push(q);
    if (run.mode === "survival") {
      run.lives--;
      $("#hearts").textContent = run.lives;
    }
    if (run.practice) run.questions.splice(run.index + 3, 0, q);
  }
  const notice = challengeResult(win, timedOut);
  run.end = run.lives === 0 || run.expired || run.index + 1 >= run.questions.length;
  const expected =
    q.kind === "choice"
      ? q.options[q.right]
      : q.kind === "text"
        ? q.accepted[0]
        : q.kind === "order"
          ? q.options.join(" → ")
          : "";
  const given = timedOut
    ? "Temps écoulé"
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
  if (exam) return examRecorded();
  if (run.mode === "memory") {
    $(".prompt").textContent = q.text;
    $("#attachment").hidden = false;
  }
  if (win) climb(run.streak || 1);
  else pop("wrong");
  $("#score").classList.add("scored");
  countUp($("#score"), run.total - points, run.total, 850, (n) => fmt.format(n) + " pts");
  if (q.kind === "choice") {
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
  flyPoints(points);
  if (run.practice) $(".progress-label span").textContent = "Maîtrisées " + run.correct + " / " + run.count;
  const msg = win
    ? (run.streak >= 3 ? run.streak + " de suite !" : "Bien joué !") + " +" + fmt.format(points) + " pts"
    : timedOut
      ? "Temps écoulé !"
      : run.mode === "survival"
        ? run.lives
          ? "Une vie en moins"
          : "Dernière vie perdue"
        : run.practice
          ? "On la reverra !"
          : "On continue !";
  $("#feedback").innerHTML =
    `<div class="feedback ${win ? "success" : "miss"}">${peepoReaction(win, msg)}${notice ? `<div class="challenge-note">${notice}</div>` : ""}<p>${q.kind === "draw" ? "" : esc(q.info)}</p>
    <button class="btn primary" data-do="advance">${run.preview ? "Revenir à l’éditeur" : run.end ? "Voir les résultats" : "Question suivante"}${icon("play", 18)}</button>
    ${run.practice && !run.end ? '<button class="minor" data-do="finish-review">Terminer la révision</button>' : ""}</div>`;
  $("#feedback").scrollIntoView({
    block: "nearest",
    behavior: motion.matches || !run.conf.effects ? "instant" : "smooth",
  });
}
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
    prepareQuestion();
  };
  if (calm()) return next();
  // La question s’efface vers le haut avant que la suivante arrive.
  session.turning = true;
  $(".playfield").classList.add("leaving");
  setTimeout(next, 170);
}
function finish() {
  run.ready = null;
  const total = run.count;
  const rate = Math.round((100 * run.correct) / run.review.length);
  const mode = modeInfo(run.mode);
  let record = "";
  if (!run.practice && run.published) {
    const best = records
      .filter(
        (r) => r.id === run.id && r.version === run.version && r.count === total && r.mode === run.mode && sameRules(r),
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
    <p>${esc(run.title)} · ${mode.name}</p><h1>${title}</h1>${run.practice ? "" : starRow(starsFor(run), 34, "big")}${resultBanner()}${record}
    <div class="stats"><strong><b class="total">${fmt.format(run.total)}</b><small>Points</small></strong><strong>${run.correct}/${total}<small>${run.practice ? "Maîtrisées" : "Réussies"}</small></strong><strong><b class="rate">${rate} %</b><small>Précision</small></strong></div>
    <p class="summary-bits">${icon("bolt", 16)}Meilleure série ×${run.longest} ${icon("clock", 16)}${durationText(Math.round(run.duration / 1000))}</p>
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
      ${q.info ? `<small>${esc(q.info)}</small>` : ""}</article>`,
        )
        .join("")}
    </details></section>`,
  );
  finale(run.correct / total);
  countUp($(".stats .total"), 0, run.total, 1300);
  countUp($(".stats .rate"), 0, rate, 1300, (n) => n + " %");
  showBackdrop(run.background);
  if (run.correct) burst(innerWidth * 0.5, innerHeight * 0.33, 68);
}
function dismiss() {
  if (busy) return;
  if (modal.classList.contains("discard")) return editor(true);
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
}
modal.oncancel = (e) => {
  e.preventDefault();
  dismiss();
};
modal.onclick = (e) => {
  if (e.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss();
};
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
        ? { ...(await openPack(selected, selected.draw)), ...(selected.draw === undefined ? {} : { against: selected.against }) }
        : await api("open", { id: selected.id, password: data.get("password") });
      form.reset();
      start(dataQuiz);
    }
  });
});
document.addEventListener("keydown", (e) => {
  if (modal.open || screen !== "game" || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.target.closest?.(".lc,.media-player,input,textarea")) return;
  if (!run?.studying && /^[1-4]$/.test(e.key)) $$(".option,.order-step")[Number(e.key) - 1]?.click();
  if (e.key.toLowerCase() === "p") pauseGame();
  if (e.key === "Escape") $('[data-do="quit"]')?.click();
});
document.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-do]");
  if (!btn || btn.disabled || busy) return;
  const a = btn.dataset.do,
    id = btn.closest("[data-id]")?.dataset.id;
  if (!["option", "sound", "win", "miss"].includes(a)) pop();
  if (packAction(a, btn) || visitAction(a, btn) || modeAction(a, btn) || lockerAction(a, btn)) return;
  switch (a) {
    case "sound":
      sound = !sound;
      save("audio", sound);
      if (!sound) silenceWeather();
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
        owner = false;
        draft = null;
        run = null;
        quizzes = quizzes.filter((q) => q.published);
        home();
        toast("Déconnexion réussie");
      });
      break;
    case "refresh":
      working(async () => {
        await refresh();
        home();
        tour?.catalog();
        if (!problem) toast("Liste des quiz actualisée");
      });
      break;
    case "format": {
      const [g, name, msg] = formats[+btn.dataset.n];
      openModal(
        `<h2 id="modal-title">${name}</h2><p>${msg}</p>${g === "pen" ? '<button class="btn secondary full" data-do="practice-draw">Essayer le dessin</button>' : ""}<button class="btn primary full" data-do="dismiss">Compris</button>`,
      );
      break;
    }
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
      if (screen === "loading") return home();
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
    case "advance":
      advance();
      break;
    case "replay":
      // Une collection se rejoue avec de nouvelles questions, un défi ou le quiz du jour avec les mêmes.
      if (run.n && run.against === undefined) working(async () => start(await openPack(packOf(run.id))));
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
  const query = new URLSearchParams(location.search);
  const wanted = query.get("quiz"),
    challenge = readChallenge(query.get("defi"));
  const initial = refresh();
  home();
  await initial;
  firstLoad = false;
  if (screen === "home") {
    navbar();
    if (quizzes.length || problem || owner) updateCatalog();
  } else if (!modal.open && screen === "library") library();
  if (modal.open || screen !== "home") return;
  if (activation) return owner ? library(true) : signin();
  if (challenge) {
    history.replaceState(null, "", location.pathname);
    challengeDialog(challenge);
  } else if (query.has("jour")) {
    history.replaceState(null, "", location.pathname);
    select(dailyQuiz());
  } else if (wanted) {
    history.replaceState(null, "", location.pathname);
    if (getQuiz(wanted)) select(getQuiz(wanted));
    else toast("Ce quiz est indisponible.");
  }
}
init();
