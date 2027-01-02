// Ne conserver que les octets complets pendant la partie. Les éléments décodés et
// les URL locales sont libérés dès qu’on quitte la question qui les utilise.
const assetKey = (file) => (file instanceof Blob ? file : file.id);
function questionFiles(q, session) {
  return {
    media: q.media,
    background: q.background || (!q.backgroundOff && session.background),
    model: q.kind === "draw" ? q.model : null,
  };
}
function prepareQuestion() {
  clearInterval(clock);
  const session = run;
  session.ready = null;
  session.locked = true;
  const q = session.questions[session.index];
  const roles = Object.entries(questionFiles(q, session)).filter(([, f]) => f);
  const all = session.conf.whole && !session.index;
  const files = new Map();
  function add(file) {
    if (file) files.set(assetKey(file), file);
  }
  if (all) {
    add(session.background);
    for (const item of session.questions) Object.values(questionFiles(item, session)).forEach(add);
  } else {
    roles.forEach(([, file]) => add(file));
    if (!session.conf.whole)
      for (const id of session.cache.keys()) {
        if (!files.has(id) && (!session.background || id !== assetKey(session.background))) session.cache.delete(id);
      }
  }
  const waiting = [...files].filter(([key]) => !session.cache.has(key)),
    clips = waiting.some(([, file]) => file.clip);
  if (!["loading", "game", "result"].includes(screen)) releaseMedia();
  if (!waiting.length && !roles.length) return question({});
  page(
    "loading",
    `<section class="loading-panel">
  <div class="load-walk" aria-hidden="true">${piboPortrait}<i></i><i></i><i></i></div>
  <div class="load-heading"><h1>${all ? "Préparation du quiz" : "Préparation de la question"}</h1><strong id="load-percent">0 %</strong></div>
  <progress id="load-progress" max="100" value="0" aria-label="Chargement des médias"></progress>
  <p id="load-status" role="status">Chargement…</p>
  <div id="load-actions">${clips && !all ? '<button class="btn secondary" data-do="skip-clip">Passer</button>' : ""}<button class="minor" data-do="quit">Annuler</button></div>
 </section>`,
    true,
  );
  const controller = new AbortController();
  downloads.add(controller);
  const valid = () => session === run && screen === "loading" && !controller.signal.aborted;
  // Au départ, dix secondes en tout pour les extraits. Passé ce temps, on joue : ils finissent d’arriver derrière.
  const enough = clips && all ? new Promise((go) => setTimeout(go, 10000, null)) : null;
  const units = waiting.reduce((n, [, f]) => n + (f.parts || 1), 0) + roles.length;
  let done = 0,
    complete = files.size - waiting.length;
  function progress() {
    if (!valid()) return;
    const percent = Math.round((100 * done) / units);
    $("#load-progress").value = percent;
    $("#load-percent").textContent = percent + " %";
    $("#load-status").textContent =
      complete < files.size ? `Médias chargés · ${complete} / ${files.size}` : "Préparation de la lecture…";
  }
  progress();
  // Le fichier qui a tout arrêté.
  let broken;
  async function fetchFile(key, file) {
    let blob = file;
    if (file instanceof Blob) done++;
    else if (file.clip) {
      blob = await (enough ? Promise.race([fetchClip(file.clip), enough]) : fetchClip(file.clip));
      if (!valid()) return;
      done++;
      if (!blob) {
        // Un extrait absent n’arrête pas la partie : clipMissing() prendra le relais.
        complete++;
        return progress();
      }
    } else {
      const chunks = [];
      for (let index = 0; index < file.parts; index++) {
        const limit = setTimeout(() => {
          broken ??= key;
          controller.abort("timeout");
        }, 45000);
        try {
          const { id, token, again } = file;
          const part = await api("media", { id, token, index, again }, undefined, controller.signal);
          if (!valid()) return;
          if (!part.size || (index < file.parts - 1 && part.size !== maxBytes)) incomplete(file);
          chunks.push(part);
          done++;
          progress();
        } finally {
          clearTimeout(limit);
        }
      }
      blob = new Blob(chunks, { type: file.type });
    }
    if (!valid()) return;
    if (!blob.size || (typeof file.bytes === "number" && blob.size !== file.bytes)) incomplete(file);
    if (blob !== file) delete file.again;
    session.cache.set(key, blob);
    complete++;
    progress();
  }
  async function work() {
    while (valid() && waiting.length) {
      const [key, file] = waiting.shift();
      try {
        await fetchFile(key, file);
      } catch (e) {
        // Un enregistrement qui manque n’arrête que sa question : elle dira de réessayer ou de passer.
        const later = !session.preview && file.type.startsWith("audio") && key !== assetKey(q.media || {});
        if (!valid() || !later) {
          broken ??= key;
          throw e;
        }
        complete++;
        progress();
      }
    }
  }
  async function load() {
    const ready = {};
    try {
      await Promise.all([work(), work()]);
      if (!valid()) return;
      await Promise.all(
        roles.map(async ([role, file]) => {
          const key = assetKey(file);
          if (file.clip && !session.cache.has(key)) return;
          try {
            ready[role] = await readyElement(session.cache.get(key), role, controller.signal);
          } catch (e) {
            broken ??= key;
            if (valid()) {
              session.cache.delete(key);
              takeAgain(file);
              // Un extrait illisible n’est pas gardé : « Réessayer » le télécharge de nouveau.
              if (file.clip) clipStore.delete(file.clip);
            }
            if (!file.clip || !valid()) throw e;
          }
          done++;
          progress();
        }),
      );
      if (!valid()) return;
    } catch (e) {
      if (run !== session || screen !== "loading" || (!valid() && controller.signal.reason !== "timeout")) return;
      const timedOut = controller.signal.reason === "timeout";
      releaseMedia();
      // Un enregistrement absent ou illisible se réessaie ou se passe, comme un extrait.
      if (!session.preview && q.media?.type?.startsWith("audio") && broken === assetKey(q.media))
        return clipLost(q, "Enregistrement indisponible");
      $(".loading-panel").classList.add("load-failed");
      $(".load-heading h1").textContent = "Chargement interrompu";
      $("#load-status").textContent = timedOut
        ? "Le chargement prend trop de temps. Vérifie ta connexion."
        : e.name === "TypeError" || e.name === "AbortError"
          ? "Connexion interrompue. Vérifie ton réseau puis réessaie."
          : e.message;
      $("#load-actions").innerHTML =
        `<button class="btn primary" data-do="reload-media">${icon("back", 19)}Réessayer</button><button class="minor" data-do="quit">${session.preview ? "Revenir à l’éditeur" : "Quitter"}</button>`;
      $('[data-do="reload-media"]').focus();
      return;
    } finally {
      downloads.delete(controller);
    }
    question(ready);
  }
  load();
}
function incomplete(file) {
  takeAgain(file);
  throw new Error("Fichier incomplet. Vérifie ta connexion.");
}
function readyElement(blob, role, signal) {
  return new Promise((resolve, reject) => {
    const kind = blob.type.split("/")[0],
      picture = kind === "image";
    const el = document.createElement(picture ? "img" : kind);
    let settled = false,
      grace;
    const timer = setTimeout(() => finish(new Error("Le média ne répond pas sur cet appareil.")), 25000);
    const unreadable = () => finish(new Error("Format illisible sur cet appareil. Vérifie le fichier ou réessaie."));
    const abort = () => finish(new DOMException("Annulé", "AbortError"));
    function finish(error) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearTimeout(grace);
      signal.removeEventListener("abort", abort);
      el.onload = el.onerror = el.onloadedmetadata = el.onloadeddata = el.oncanplay = null;
      if (error) {
        el.removeAttribute("src");
        reject(error);
      } else resolve(el);
    }
    signal.addEventListener("abort", abort, { once: true });
    if (signal.aborted) return abort();
    el.onerror = unreadable;
    if (picture) {
      el.alt = role === "background" ? "" : role === "model" ? "Dessin de référence" : "Image de la question";
      el.onload = () => (typeof el.decode === "function" ? el.decode().then(() => finish(), unreadable) : finish());
    } else {
      el.playsInline = true;
      el.preload = "auto";
      el.onloadeddata = el.oncanplay = () => finish();
      // Sur iOS, les données sont déjà dans le Blob, mais la lecture peut exiger
      // un geste. Attendre au minimum les métadonnées validées par le lecteur.
      el.onloadedmetadata = () => {
        if (el.readyState >= 2) finish();
        else if (el.readyState === 1 && el.duration > 0)
          grace = setTimeout(() => (el.error ? unreadable() : finish()), 1000);
      };
    }
    el.src = objectURL(blob);
    if (!picture) el.load();
  });
}
