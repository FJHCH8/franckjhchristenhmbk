let draft = null,
  qIndex = 0,
  dirty = false,
  sketch,
  loadedURLs = [];
const maxBytes = 3 * 1024 * 1024;
const downloads = new Set();
function releaseMedia() {
  downloads.forEach((c) => c.abort());
  downloads.clear();
  for (const player of $$("audio,video")) {
    player.onerror = null;
    if (!player.paused) player.pause();
    player.removeAttribute("src");
  }
  loadedURLs.forEach((url) => URL.revokeObjectURL(url));
  loadedURLs = [];
}
function objectURL(blob) {
  const url = URL.createObjectURL(blob);
  loadedURLs.push(url);
  return url;
}
async function upload(file) {
  if (!(file instanceof Blob)) return file;
  const id = crypto.randomUUID(),
    parts = Math.ceil(file.size / maxBytes);
  for (let index = 0; index < parts; index++) {
    $("#saving").textContent = `Envoi du média · ${index + 1}/${parts}`;
    await api("upload", { id, index }, file.slice(index * maxBytes, (index + 1) * maxBytes));
  }
  return { id, type: file.type, parts, bytes: file.size };
}
function drawing(target, change = () => {}) {
  target.innerHTML = `<canvas width="840" height="420" aria-label="Zone de dessin"></canvas>
    <div class="palette">${["#f7f5ff", "#b68aff", "#e5343a", "#6fe5b2", "#ffcf59", "#70caff"].map((col, i) => `<button type="button" aria-label="${["Blanc", "Violet", "Rouge", "Vert", "Jaune", "Bleu"][i]}" aria-pressed="${i === 0}" style="--ink:${col}" data-ink="${col}"></button>`).join("")}
    ${circle("undo", "back", "Annuler le trait")}${circle("wipe", "bin", "Effacer le dessin")}</div>`;
  const canvas = $("canvas", target),
    ctx = canvas.getContext("2d");
  let pointer = null,
    ink = "#f7f5ff",
    strokes = [];
  function render() {
    ctx.fillStyle = "#08080a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.lineWidth = 7;
    for (const stroke of strokes) {
      ctx.beginPath();
      ctx.strokeStyle = stroke.ink;
      for (const [x, y] of stroke.points) ctx.lineTo(x, y);
      ctx.stroke();
    }
  }
  function move(e) {
    if (pointer !== e.pointerId) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.x) * 840) / rect.width,
      y = ((e.clientY - rect.y) * 420) / rect.height;
    const points = strokes.at(-1).points;
    if (!points.length) points.push([x - 0.05, y]);
    points.push([x, y]);
    render();
  }
  canvas.onpointerdown = (e) => {
    if (pointer !== null) return;
    pointer = e.pointerId;
    canvas.setPointerCapture(pointer);
    strokes.push({ ink, points: [] });
    move(e);
    change();
  };
  canvas.onpointermove = move;
  canvas.onlostpointercapture =
    canvas.onpointerup =
    canvas.onpointercancel =
      (e) => {
        if (pointer === e.pointerId) pointer = null;
      };
  target.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.ink) {
      ink = b.dataset.ink;
      $$("[data-ink]", target).forEach((btn) => btn.setAttribute("aria-pressed", String(btn === b)));
    } else {
      if (b.dataset.do === "wipe") strokes = [];
      else strokes.pop();
      render();
      change();
    }
  };
  render();
  return { has: () => strokes.length > 0, image: () => canvas.toDataURL("image/png") };
}
function blank() {
  return {
    text: "",
    kind: "choice",
    options: ["", "", "", ""],
    right: 0,
    accepted: [],
    info: "",
    hint: "",
    seconds: 0,
    accents: false,
    media: null,
    model: null,
  };
}
// Une page rechargée ou fermée par le téléphone perdait tout : le texte du quiz reste sur cet appareil,
// sans le mot de passe ni les médias qui ne sont pas encore envoyés.
let draftKept = false;
function keepDraft() {
  if (!draft || !dirty) return;
  // Pendant un envoi, les champs sont grisés : les relire viderait le quiz.
  if (!busy && $("#edit", modal)) sync();
  const clean = (key, value) => (key === "password" ? "" : value instanceof Blob ? null : value);
  draftKept = save("draft", JSON.parse(JSON.stringify(draft, clean)));
}
// Le quiz ouvert est enregistré ou abandonné : sa copie ne sert plus. Celle d’un autre quiz reste à reprendre.
function dropDraft() {
  if (draftKept || (draft?.id && read("draft", null)?.id === draft.id)) save("draft", null);
  draftKept = false;
}
addEventListener("pagehide", keepDraft);
document.addEventListener("visibilitychange", () => document.hidden && keepDraft());
// Choisir ou prendre une photo demande beaucoup de mémoire : c’est là qu’un téléphone recharge la page.
modal.addEventListener("click", (e) => e.target.type === "file" && keepDraft());
function editQuiz(quiz) {
  draftKept = false;
  releaseMedia();
  dirty = false;
  qIndex = 0;
  draft = quiz || { title: "", art: 0, published: true, questions: [blank()] };
  draft.password = "";
  draft.removeLock = false;
  editor();
}
function mediaPicker(kind, label, imagesOnly = false, glyph = icon("plus", 18)) {
  const media = kind === "quizBackdrop" ? draft.background : draft.questions[qIndex][kind];
  return `<div class="multimedia">
    <div class="strip"><label class="filepick">${glyph}${label}<input type="file" data-media="${kind}" accept="${imagesOnly ? "image/*" : "image/*,video/*,audio/*"}"></label>
    ${media ? `<button type="button" data-do="unfile" data-slot="${kind}" aria-label="Retirer ce média">${icon("bin", 18)}</button>` : ""}</div>
    <div class="viewer" data-view="${kind}"></div></div>`;
}
function editor(keepPosition = false) {
  const top = modal.scrollTop;
  releaseMedia();
  const q = draft.questions[qIndex],
    n = draft.questions.length,
    own = kindForm(q.kind),
    fresh = !baseKinds.includes(q.kind);
  openModal(
    `<h2 id="modal-title">${draft.id ? "Modifier le quiz" : "Créer un quiz"}</h2>
  <form id="edit" novalidate>
    <label class="field">Titre du quiz<input maxlength="80" name="title" placeholder="Nom du quiz" value="${esc(draft.title)}"></label>
    <fieldset><legend>Couverture</legend><div class="art-picker">${[
      "Culture générale",
      "Géographie",
      "Cinéma",
      "Jeux vidéo",
      "Histoire",
      "Musique",
    ]
      .map(
        (name, i) => `<label>
    <input type="radio" name="art" value="${i}" ${draft.art === i ? "checked" : ""}><img src="${art({ art: i })}" alt="${name}"></label>`,
      )
      .join("")}</div></fieldset>
    <fieldset class="wallpaper"><legend>Décor du quiz</legend>
     ${mediaPicker("quizBackdrop", "Photo de fond du quiz", true)}
     <label class="shade">Voile noir <input type="range" min="25" max="85" step="5" name="shade" value="${draft.shade ?? 55}"><output>${draft.shade ?? 55} %</output></label>
    </fieldset>
    <details ${draft.password || draft.removeLock ? "open" : ""}><summary>${icon("lock", 17)}${draft.locked ? "Modifier le mot de passe" : "Protéger ce quiz par mot de passe"}</summary>
      <label class="field">Mot de passe des joueurs<input type="password" maxlength="160" autocomplete="new-password" name="password" placeholder="${draft.locked ? "Vide pour conserver le mot de passe" : "Facultatif"}" value="${esc(draft.password)}"></label>
      ${draft.locked ? `<label class="check"><input type="checkbox" name="removeLock" ${draft.removeLock ? "checked" : ""}>Retirer le mot de passe</label>` : ""}
      <p class="note">Utilise un mot de passe différent de celui de ton espace créateur.</p>
    </details>
    <div class="strip questionbar"><strong>Question ${qIndex + 1} sur ${n}</strong><div class="row">
      ${circle("qprev", "left", "Question précédente", qIndex === 0 ? "disabled" : "")}
      ${circle("qnext", "right", "Question suivante", qIndex === n - 1 ? "disabled" : "")}
      ${circle("qremove", "bin", "Supprimer la question", n === 1 ? "disabled" : "")}
    </div></div>
    <div class="arrange">
      <label class="goto-question">
       <select aria-label="Aller à une question">${draft.questions.map((item, i) => `<option value="${i}" ${i === qIndex ? "selected" : ""}>${i + 1} · ${esc(item.text.trim().slice(0, 42) || "Nouvelle question")}</option>`).join("")}</select>${icon("down", 17)}
      </label>
      ${circle("move-earlier", "upArrow", "Déplacer la question avant", qIndex === 0 ? "disabled" : "")}
      ${circle("move-later", "downArrow", "Déplacer la question après", qIndex === n - 1 ? "disabled" : "")}
      ${circle("duplicate", "copy", "Dupliquer la question", n >= 30 ? "disabled" : "")}
    </div>
    ${kindButton(q)}
    <textarea name="text" rows="2" maxlength="400" aria-label="Question" placeholder="${esc(unbroken(own?.sample || "Écris ta question…"))}">${esc(q.text)}</textarea>
    ${fresh && !own?.picture ? kindFields(q) : ""}
    ${
      own?.picture
        ? `<div class="ef-picture ${q.media ? "" : "wanted"}">${mediaPicker("media", q.media ? "Changer la photo" : "Choisir la photo", true, icon("efPhoto", q.media ? 20 : 34))}
     ${q.media && !isPhoto(q.media) ? '<p class="note">Ce type de question demande une photo. Remplace ce média.</p>' : ""}</div>${kindFields(q)}`
        : q.kind === "zone"
          ? `<p class="note">Ajoute une photo ou une carte, puis touche le centre de la bonne réponse. Le cercle vert montre la zone acceptée.</p>
     ${mediaPicker("media", "Photo ou carte", true)}
     ${q.media?.type.startsWith("image/") ? `<label class="shade zone-size">Rayon <input type="range" min="3" max="30" step="1" name="radius" value="${Math.round(100 * (q.zone?.r ?? 0.1))}"><output>${Math.round(100 * (q.zone?.r ?? 0.1))} %</output></label>` : ""}`
          : mediaPicker("media", "Photo, vidéo ou musique")
    }
    ${mediaPicker("background", "Fond de cette question", true)}
    ${draft.background && !q.background ? `<label class="check"><input type="checkbox" name="backgroundOff" ${q.backgroundOff ? "checked" : ""}>Fond noir pour cette question</label>` : ""}
    ${q.background ? '<p class="note">Cette photo remplace le fond du quiz ici.</p>' : ""}
    ${
      fresh
        ? ""
        : q.kind === "choice" || q.kind === "order"
          ? `<p class="note">${q.kind === "order" ? "Inscris deux à quatre éléments dans le bon ordre. Ils seront mélangés en jeu." : "Indique deux à quatre choix et coche la bonne réponse."}</p>${q.kind === "choice" && !q.options.some((v) => v.trim()) ? '<button data-do="true-false" type="button" class="quick-pair">Préremplir Vrai / Faux</button>' : ""}
    <div class="opt-fields">${Array.from(
      { length: 4 },
      (
        _,
        i,
      ) => `<div>${q.kind === "order" ? `<strong class="order-number">${i + 1}</strong>` : `<label class="pick-right"><input type="radio" name="right" value="${i}" ${q.right === i ? "checked" : ""} aria-label="La réponse ${i + 1} est correcte"><span>${icon("tick", 16)}</span></label>`}
      <input maxlength="120" name="opt" aria-label="Réponse ${i + 1}" placeholder="Réponse ${i + 1}" value="${esc(q.options[i])}"></div>`,
    ).join("")}</div>`
          : q.kind === "text"
            ? `<label class="field">Réponses acceptées<textarea name="accepted" rows="3" placeholder="Une réponse par ligne, 15 maximum">${esc(q.accepted.join("\n"))}</textarea></label><label class="check"><input name="accents" type="checkbox" ${q.accents ? "checked" : ""}>Exiger les accents</label>`
            : q.kind === "zone"
              ? ""
              : `<p class="note">Le joueur dessinera au doigt. Ajoute un modèle ou décris les critères de réussite pour qu’il puisse se corriger.</p>${mediaPicker("model", "Ajouter un modèle à comparer", true)}`
    }
    <label class="field">Indice (facultatif)<input maxlength="240" name="hint" placeholder="À dévoiler sur demande…" value="${esc(q.hint)}"></label>
    <label class="setting-row question-time">Temps en mode Chrono
      <select name="seconds">${[0, 15, 30, 45, 60, 90, 120].map((v) => `<option value="${v}" ${v === (q.seconds || 0) ? "selected" : ""}>${v ? v + " s" : "Au choix du joueur"}</option>`).join("")}</select>
    </label>
    <label class="field">${q.kind === "draw" ? "Critères de réussite" : "Explication (facultatif)"}<textarea rows="2" name="info" maxlength="600" placeholder="Après la réponse…">${esc(q.info)}</textarea></label>
    <button class="btn secondary full" type="button" data-do="preview-q">${icon("play", 17)}Essayer cette question</button>
    <button class="btn secondary full" type="button" data-do="qadd" ${n >= 30 ? "disabled" : ""}>${icon("plus", 19)}Ajouter une question</button>
    <div id="error" role="alert"></div><div id="saving" role="status"></div>
    <div class="editor-buttons"><button type="button" class="btn secondary" data-do="save-draft">${draft.id && draft.published ? "Dépublier" : "Brouillon"}</button>
    <button class="btn primary">${draft.id && draft.published ? "Mettre à jour" : "Publier"}</button></div>
  </form>`,
    "editor",
  );
  if (fresh) mountKind(q);
  if (keepPosition) modal.scrollTop = top;
  $(".goto-question select", modal).onchange = (e) => {
    sync();
    qIndex = Number(e.target.value);
    editor(true);
    $(".goto-question select", modal).focus({ preventScroll: true });
  };
  $("#edit").oninput = (e) => {
    if (e.target.closest(".goto-question")) return;
    if (e.target.name === "opt") $(".quick-pair", modal)?.remove();
    dirty = true;
    if (e.target.type !== "file") sync();
    if (e.target.name === "text" || e.target.closest("#kind-form")) liveKind(q);
  };
  for (const picker of $$("[data-media]", modal))
    picker.onchange = async () => {
      let file = picker.files[0];
      if (!file) return;
      if (!file.size || file.size > 20 * maxBytes) return err("Choisis un fichier de 60 Mo maximum.");
      if (/^image\/hei[cf]$/i.test(file.type) || (!file.type && /\.hei[cf]$/i.test(file.name))) {
        try {
          const image = await createImageBitmap(file);
          const scale = Math.min(1, 2560 / Math.max(image.width, image.height));
          const surface = document.createElement("canvas");
          surface.width = Math.max(1, Math.round(image.width * scale));
          surface.height = Math.max(1, Math.round(image.height * scale));
          surface.getContext("2d").drawImage(image, 0, 0, surface.width, surface.height);
          image.close();
          file = await new Promise((resolve) => surface.toBlob(resolve, "image/jpeg", 0.94));
          if (!file) throw Error();
        } catch {
          if (picker.isConnected) err("Ce navigateur ne lit pas le format HEIC. Choisis une copie JPEG ou PNG.");
          return;
        }
        if (!picker.isConnected || busy) return;
      }
      if (
        !/^(image\/(jpeg|png|gif|webp|avif)|video\/(mp4|webm|quicktime)|audio\/(mpeg|mp4|x-m4a|aac|ogg|wav|x-wav|webm|flac))$/.test(
          file.type,
        ) ||
        (picker.dataset.media !== "media" && !file.type.startsWith("image/"))
      )
        return err(
          picker.dataset.media !== "media"
            ? "Choisis une photo JPEG, PNG, GIF, AVIF ou WebP."
            : "Choisis une image JPEG, PNG ou WebP, une vidéo MP4 ou WebM, ou un son MP3, M4A ou WAV.",
        );
      sync();
      if (picker.dataset.media === "media") {
        if (q.kind === "zone" && !file.type.startsWith("image/")) return err("Choisis une image pour placer la zone.");
        if (own?.picture && !isPhoto(file)) return err("Choisis une photo pour ce type de question.");
        q.zone = null;
      }
      if (picker.dataset.media === "quizBackdrop") draft.background = file;
      else {
        q[picker.dataset.media] = file;
        if (picker.dataset.media === "background") q.backgroundOff = false;
      }
      dirty = true;
      editor(true);
    };
  for (const target of $$("[data-view]", modal))
    showMedia(target.dataset.view === "quizBackdrop" ? draft.background : q[target.dataset.view], target);
  modal.style.setProperty("--veil", String((draft.shade ?? 55) / 100));
}
function sync() {
  const data = new FormData($("#edit"));
  draft.title = data.get("title");
  draft.shade = Number(data.get("shade"));
  $(".wallpaper .shade output", modal).textContent = draft.shade + " %";
  modal.style.setProperty("--veil", String(draft.shade / 100));
  draft.questions[qIndex].backgroundOff = data.has("backgroundOff");
  draft.password = data.get("password");
  draft.art = +data.get("art");
  draft.removeLock = data.has("removeLock");
  const q = draft.questions[qIndex];
  q.text = data.get("text");
  q.info = data.get("info");
  q.hint = data.get("hint");
  q.seconds = +data.get("seconds");
  if (data.has("radius")) {
    const radius = +data.get("radius");
    $(".zone-size output", modal).textContent = radius + " %";
    if (q.zone) {
      q.zone = { ...q.zone, r: radius / 100 };
      const marker = $(".zone-right", modal);
      if (marker) placePoint(marker, q.zone, $(".zone-photo img", modal));
    }
  }
  if (q.kind === "text") q.accents = data.has("accents");
  if (q.kind === "choice" || q.kind === "order") {
    q.options = data.getAll("opt");
    q.right = +data.get("right");
  }
  if (q.kind === "text") q.accepted = data.get("accepted").split("\n");
  syncKind(q);
}
function resumeEditor() {
  if (!run?.preview || !draft) return;
  const pos = run.position;
  clearInterval(clock);
  library(true);
  editor();
  modal.scrollTop = pos;
}
async function saveDraft(published, preview = false) {
  sync();
  if (!preview && !draft.title.trim()) return err("Donne un titre au quiz.");
  const clean = [];
  for (const [i, q] of draft.questions.entries()) {
    if (preview && i !== qIndex) continue;
    const invalid = (message) => {
      qIndex = i;
      editor();
      err(message);
    };
    if (!q.text.trim()) return invalid("Il manque la question.");
    // Données de travail de l’éditeur : elles ne partent ni au serveur, ni dans la partie.
    const plain = { ...q };
    for (const key of ["stash", "data", "seed"]) delete plain[key];
    if (!baseKinds.includes(q.kind)) {
      const { data, problem } = kindReady(q);
      if (problem) {
        qIndex = i;
        editor();
        $("#kind-form .ef-state", modal)?.before($("#error", modal));
        return err(unbroken(problem));
      }
      const extra = q.seed === undefined || !kindForm(q.kind).draws ? { data } : { data, seed: q.seed };
      clean.push({ ...plain, options: [], right: 0, accepted: [], accents: false, zone: null, model: null, ...extra });
      continue;
    }
    const options = q.options.map((v) => v.trim()).filter(Boolean),
      right = options.indexOf(q.options[q.right]?.trim());
    if (
      q.kind === "choice" &&
      (right < 0 || options.length < 2 || new Set(options.map((x) => x.toLowerCase())).size !== options.length)
    )
      return invalid("Choisis au moins deux réponses distinctes et coche la bonne.");
    if (
      q.kind === "order" &&
      (options.length < 2 || new Set(options.map((x) => x.toLowerCase())).size !== options.length)
    )
      return invalid("Inscris au moins deux éléments différents dans le bon ordre.");
    const accepted = q.accepted.map((v) => v.trim()).filter(Boolean);
    if (q.kind === "text" && (!accepted.length || accepted.length > 15 || accepted.some((x) => x.length > 200)))
      return invalid("Indique 1 à 15 réponses de 200 caractères maximum.");
    if (q.kind === "zone" && (!q.media?.type.startsWith("image/") || !q.zone))
      return invalid("Choisis une photo et touche la zone qui correspond à la bonne réponse.");
    if (q.kind === "draw" && !q.info.trim() && !q.model)
      return invalid("Indique comment évaluer le dessin ou ajoute un modèle.");
    clean.push({ ...plain, options, right, accepted, model: q.kind === "draw" ? q.model : null });
  }
  if (preview) {
    start({
      title: "Aperçu · " + (draft.title.trim() || "Question " + (qIndex + 1)),
      art: draft.art,
      preview: true,
      position: modal.scrollTop,
      questions: clean,
      background: draft.background,
      shade: draft.shade,
    });
    return;
  }
  const form = $("#edit");
  for (const input of $$("button,input,textarea,select", form)) input.disabled = true;
  try {
    const stored = new Map();
    const once = async (file) => {
      if (!stored.has(file)) stored.set(file, await upload(file));
      return stored.get(file);
    };
    if (draft.background instanceof Blob) draft.background = await once(draft.background);
    for (const [i, q] of clean.entries()) {
      for (const key of ["media", "model", "background"])
        if (q[key] instanceof Blob) {
          const result = await once(q[key]);
          draft.questions[i][key] = q[key] = result;
        }
    }
    $("#saving").textContent = "Enregistrement…";
    adopt(await api("save", { ...draft, published, questions: clean }));
    dirty = false;
    dropDraft();
    draft = null;
    releaseMedia();
    library(true);
    toast(published ? "Quiz publié" : "Brouillon enregistré");
  } catch (e) {
    editor(true);
    if (e.status === 401) {
      signin("resume");
      return;
    }
    err(e.message);
  }
}
function editAction(action, btn) {
  if (action === "continue-edit") {
    editor();
    return;
  }
  if (action === "resume-draft") {
    const kept = read("draft", null);
    if (!kept) return;
    editQuiz(kept);
    dirty = draftKept = true;
    return;
  }
  if (action === "discard") {
    dropDraft();
    dirty = false;
    draft = null;
    releaseMedia();
    modal.close();
    modal.replaceChildren();
    return;
  }
  if (action === "preview-q") return working(() => saveDraft(false, true));
  if (action === "save-draft") return working(() => saveDraft(false));
  if (!$("#edit", modal)) return;
  sync();
  if (kindFormAction(action, btn)) return;
  if (action === "qprev") qIndex--;
  else if (action === "qnext") qIndex++;
  else if (action === "move-earlier" || action === "move-later") {
    const next = qIndex + (action === "move-earlier" ? -1 : 1);
    if (next < 0 || next >= draft.questions.length) return;
    const [current] = draft.questions.splice(qIndex, 1);
    draft.questions.splice(next, 0, current);
    qIndex = next;
    dirty = true;
  } else if (action === "duplicate") {
    if (draft.questions.length >= 30) return;
    const q = draft.questions[qIndex];
    const copy = { ...q, options: [...q.options], accepted: [...q.accepted] };
    if (q.data) copy.data = structuredClone(q.data);
    if (q.stash) copy.stash = structuredClone(q.stash);
    draft.questions.splice(++qIndex, 0, copy);
    dirty = true;
  } else if (action === "qadd") {
    draft.questions.push(blank());
    qIndex = draft.questions.length - 1;
    dirty = true;
  } else if (action === "qremove") {
    draft.questions.splice(qIndex, 1);
    qIndex = Math.min(qIndex, draft.questions.length - 1);
    dirty = true;
  } else if (action === "true-false") {
    const q = draft.questions[qIndex];
    if (q.options.some((v) => v.trim())) return toast("Vide les choix avant de les remplacer.");
    q.options = ["Vrai", "Faux", "", ""];
    q.right = 0;
    dirty = true;
  } else if (action === "type") {
    if (draft.questions[qIndex].kind !== btn.dataset.value) dirty = true;
    switchKind(draft.questions[qIndex], btn.dataset.value);
    $(".kind-sheet", modal)?.close();
  } else if (action === "unfile") {
    if (btn.dataset.slot === "media") draft.questions[qIndex].zone = null;
    if (btn.dataset.slot === "quizBackdrop") draft.background = null;
    else draft.questions[qIndex][btn.dataset.slot] = null;
    dirty = true;
  } else return;
  editor(true);
  if (action === "qadd" || action === "duplicate") {
    const text = $("[name=text]", modal);
    text.focus();
    if (action === "duplicate") text.select();
  }
  if (action === "move-earlier" || action === "move-later")
    $(".goto-question select", modal).focus({ preventScroll: true });
  if (action === "type") $(".kind-pick", modal).focus({ preventScroll: true });
}
