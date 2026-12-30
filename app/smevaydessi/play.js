let run = null,
  started = 0,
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
function start(data) {
  run = { ...data, index: 0, correct: 0, total: 0, streak: 0, wrong: [], joker: true };
  question();
}
function question() {
  releaseMedia();
  clearInterval(clock);
  run.locked = false;
  const q = run.questions[run.index];
  const options = shuffle(q.options.map((_, i) => i));
  page(
    "game",
    `<section class="playfield"><div class="strip scoreboard">
    <div class="game-name"><img src="${art(run)}" alt=""><span>${esc(run.title)}</span></div>
    <div class="row">${run.streak >= 2 ? `<span class="combo">${icon("bolt", 16)}×${run.streak}</span>` : ""}<strong id="score">${fmt.format(run.total)} pts</strong></div></div>
    <div class="strip progress-label"><span>Question ${run.index + 1} / ${run.questions.length}</span><span>${icon("clock", 18)}<b id="elapsed">0:00</b></span></div>
    <div class="meter"><div style="transform:scaleX(${(run.index + 1) / run.questions.length})"></div></div>
    <h1 class="prompt">${esc(q.text)}</h1><div class="viewer" id="attachment"></div>
    <div id="response">${
      q.kind === "choice"
        ? `<div class="answers">${options.map((i, position) => `<button data-do="option" data-i="${i}" class="option c${position}"><b>${"ABCD"[position]}</b><span>${esc(q.options[i])}</span></button>`).join("")}</div>
      ${run.joker && options.length > 2 ? '<div class="jokers"><button data-do="half">Joker 50 / 50</button></div>' : ""}`
        : q.kind === "text"
          ? `<form id="written"><label class="field"><input name="answer" aria-label="Ta réponse" maxlength="200" required autocomplete="off" placeholder="Écris ta réponse…"></label><button class="btn primary">Valider</button></form>`
          : '<div class="board"></div><button data-do="compare" class="btn primary">Valider mon dessin</button>'
    }</div>
    <div id="feedback" aria-live="polite"></div></section>`,
    true,
  );
  showBackdrop(q.background || (!q.backgroundOff && run.background));
  if (q.media) showMedia(q.media, $("#attachment"));
  if (q.kind === "draw") sketch = drawing($(".board"));
  started = Date.now();
  clock = setInterval(() => {
    const t = Math.floor((Date.now() - started) / 1000);
    if ($("#elapsed")) $("#elapsed").textContent = Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
  }, 1000);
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
  $(".jokers").remove();
  burst(innerWidth * 0.5, innerHeight * 0.6, 14);
}
function compare() {
  if (!sketch?.has()) return toast("Dessine ta réponse avant de la valider.");
  const q = run.questions[run.index],
    img = sketch.image();
  clearInterval(clock);
  run.locked = true;
  $("#response").innerHTML =
    `<div class="compare"><div><h3>Ton dessin</h3><img src="${img}" alt="Ton dessin"></div>${q.model ? '<div><h3>Modèle</h3><div id="model" class="viewer"></div></div>' : ""}</div>
    <p class="criteria">${esc(q.info)}</p><h2>As-tu réussi ?</h2>
    <div class="actions"><button data-do="miss" class="btn secondary">Pas cette fois</button><button data-do="win" class="btn primary">${icon("tick")}Oui</button></div>`;
  if (q.model) showMedia(q.model, $("#model"));
  $("#response").scrollIntoView({ block: "nearest" });
}
function answer(value) {
  if (!run || run.done) return;
  const q = run.questions[run.index];
  if (run.locked && q.kind !== "draw") return;
  clearInterval(clock);
  run.locked = true;
  run.done = true;
  const playing = $("#attachment :is(video,audio)");
  if (playing && !playing.paused) playing.pause();
  const win =
    q.kind === "choice"
      ? value === q.right
      : q.kind === "text"
        ? q.accepted.some((v) => normal(v) === normal(value))
        : value;
  const points = win ? 1000 + 50 * Math.min(5, run.streak) : 0;
  run.streak = win ? run.streak + 1 : 0;
  run.total += points;
  if (win) {
    run.correct++;
    burst(innerWidth / 2, innerHeight * 0.42, 30);
  } else run.wrong.push(q);
  pop(win ? "right" : "wrong");
  $("#score").classList.add("scored");
  $("#score").textContent = fmt.format(run.total) + " pts";
  if (q.kind === "choice") {
    $(".jokers")?.remove();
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
  } else if (q.kind === "text") {
    $("#response").innerHTML =
      `<h3 class="${win ? "green" : "red"}">${esc(value)}</h3>${win ? "" : `<p class="criteria">Réponse attendue · ${esc(q.accepted[0])}</p>`}`;
  } else {
    $("#response .actions").remove();
    $("#response>h2").remove();
  }
  $("#feedback").innerHTML =
    `<div class="feedback ${win ? "success" : "miss"}"><div class="applause">${piboPortrait}<h2>${win ? (run.streak >= 3 ? run.streak + " de suite !" : "Bien joué !") + " +" + fmt.format(points) + " pts" : "On continue !"}</h2></div><p>${q.kind === "draw" ? "" : esc(q.info)}</p>
    <button class="btn primary" data-do="advance">${run.preview ? "Revenir à l’éditeur" : run.index + 1 === run.questions.length ? "Voir les résultats" : "Question suivante"}${icon("play", 18)}</button></div>`;
  $("#feedback").scrollIntoView({ block: "nearest", behavior: motion.matches ? "instant" : "smooth" });
}
function advance() {
  if (!run?.done) return;
  if (run.preview) return resumeEditor();
  if (++run.index < run.questions.length) {
    run.done = false;
    question();
    return;
  }
  releaseMedia();
  const total = run.questions.length;
  if (!run.practice && run.published) {
    records = [
      {
        title: run.title,
        id: run.id,
        art: run.art,
        date: Date.now(),
        total: run.total,
        correct: run.correct,
        count: total,
      },
      ...records,
    ].slice(0, 20);
    save("scores", records);
  }
  page(
    "result",
    `<section class="results playfield narrow"><div class="prize">${piboPortrait}${icon("cup", 38)}</div>
    <p>${esc(run.title)}</p><h1>${run.correct === total ? "Sans faute !" : run.correct >= total / 2 ? "Bien joué !" : "Partie terminée"}</h1>
    <div class="stats"><strong>${fmt.format(run.total)}<small>Points</small></strong><strong>${run.correct}/${total}<small>Bonnes réponses</small></strong><strong>${Math.round((100 * run.correct) / total)} %<small>Réussite</small></strong></div>
    <div class="actions"><button class="btn secondary" data-do="home">Accueil</button><button class="btn primary" data-do="replay">${icon("back")}Rejouer</button></div>
    ${run.wrong.length ? '<button class="minor" data-do="retry">Rejouer mes erreurs</button>' : ""}</section>`,
  );
  pop("end");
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
      const dataQuiz = await api("open", { id: selected.id, password: data.get("password") });
      form.reset();
      start(dataQuiz);
    }
  });
});
document.addEventListener("keydown", (e) => {
  if (modal.open || screen !== "game" || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.target.closest?.(".lc,.media-player,input,textarea")) return;
  if (/^[1-4]$/.test(e.key)) $$(".option")[Number(e.key) - 1]?.click();
  if (e.key === "Escape") $('[data-do="quit"]')?.click();
});
document.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-do]");
  if (!btn || btn.disabled || busy) return;
  const a = btn.dataset.do,
    id = btn.closest("[data-id]")?.dataset.id;
  if (!["option", "sound", "win", "miss"].includes(a)) pop();
  if (visitAction(a, btn)) return;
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
      select(shuffle(quizzes.filter((q) => q.published))[0]);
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
      confirmBox("Effacer l’historique ?", "Tes scores seront effacés de cet appareil.", "erase", "Effacer");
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
      start({ ...run, done: false });
      break;
    case "retry":
      start({ ...run, done: false, practice: true, questions: run.wrong });
      break;
    default:
      editAction(a, btn);
  }
});
async function init() {
  const wanted = new URLSearchParams(location.search).get("quiz");
  const initial = refresh();
  home();
  await initial;
  firstLoad = false;
  if (screen === "home") {
    navbar();
    updateCatalog();
  } else if (!modal.open && screen === "library") library();
  if (modal.open || screen !== "home") return;
  if (activation) return owner ? library(true) : signin();
  if (wanted) {
    history.replaceState(null, "", location.pathname);
    if (getQuiz(wanted)) select(getQuiz(wanted));
    else toast("Ce quiz est indisponible.");
  }
}
init();
