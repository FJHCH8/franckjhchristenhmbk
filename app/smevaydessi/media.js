// Sablier identique au lecteur du site principal, components/c34/Lecteur.tsx.
const SAB = (() => {
  const W = 15;
  const m = 7;
  const larg = (r) => Math.min(6, Math.round(Math.abs(r - 11) * 0.62));
  const haut = [];
  const bas = [];
  const verre = [];
  const reflet = [];
  for (let r = 0; r < 23; r++)
    for (let x = 0; x < W; x++) {
      const dx = Math.abs(x - m);
      const hw = larg(r);
      if (dx === hw + 1 || ((r === 0 || r === 22) && dx <= hw + 1)) verre.push(`M${x + 1} ${r + 1}h1v1h-1z`);
      // un reflet sur le verre, du côté gauche, en haut et en bas
      if (x === m - hw && hw >= 3 && (r === 3 || r === 4 || r === 18 || r === 19))
        reflet.push(`M${x + 1} ${r + 1}h1v1h-1z`);
      // le sable reste dans le verre : ni sur ses deux bords (lignes 0 et 22), ni dans le col
      if (dx > hw || r === 11 || r === 0 || r === 22) continue;
      if (r < 11) haut.push([x, r, 10 - r - dx * 0.5]);
      // le tas monte en cône (plus haut au centre), comme du vrai sable
      else bas.push([x, r, 21 - r + dx * 1.35]);
    }
  haut.sort((a, b) => a[2] - b[2]);
  bas.sort((a, b) => a[2] - b[2]);
  return { haut, bas, verre: verre.join(""), reflet: reflet.join("") };
})();
const carre = (l) => l.map(([x, y]) => `M${x + 1} ${y + 1}h1v1h-1z`).join("");

function showBackdrop(file, ready) {
  if (!file) return;
  const target = document.createElement("div");
  target.className = "quiz-wall";
  target.style.setProperty("--veil", String((run.shade ?? 55) / 100));
  target.setAttribute("aria-hidden", "true");
  main.prepend(target);
  if (ready) target.append(ready);
  else showMedia(file, target, true);
}
// Au prochain essai, ce fichier sera repris au serveur et non dans la copie du navigateur.
function takeAgain(file) {
  if (!(file instanceof Blob)) file.again = true;
}
async function showMedia(file, target, back = false) {
  if (!file || !target) return;
  const controller = new AbortController();
  downloads.add(controller);
  const valid = () => target.isConnected && !controller.signal.aborted;
  function fail(message) {
    if (!valid()) return;
    if (back) {
      target.remove();
      toast("Fond indisponible sur cet appareil.");
      return;
    }
    target.textContent = message + " ";
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "minor";
    retry.textContent = "Réessayer";
    retry.onclick = () => {
      takeAgain(file);
      showMedia(file, target);
    };
    target.append(retry);
  }
  if (!back) target.textContent = "Chargement du média…";
  try {
    let blob = file;
    if (!(blob instanceof Blob)) {
      const cached = back && run?.cache?.get(assetKey(file));
      if (cached) blob = cached;
      else {
        const chunks = [];
        for (let index = 0; index < file.parts; index++) {
          const { id, token, again } = file;
          chunks.push(await api("media", { id, token, index, again }, undefined, controller.signal));
          if (!valid()) return;
          if (!back) target.textContent = "Chargement · " + Math.round((chunks.length / file.parts) * 100) + " %";
        }
        delete file.again;
        blob = new Blob(chunks, { type: file.type });
        if (back && run?.background === file) run.cache.set(assetKey(file), blob);
      }
    }
    if (!valid()) return;
    const kind = file.type.split("/")[0],
      src = objectURL(blob);
    const el = document.createElement(kind === "image" ? "img" : kind);
    el.onerror = () => fail("Format illisible sur cet appareil.");
    if (kind === "image") {
      el.alt = back ? "" : "Image du quiz";
      el.decoding = "async";
      if (target.dataset.view === "media" && draft?.questions[qIndex]?.kind === "zone") {
        const q = draft.questions[qIndex];
        el.onload = () => {
          if (valid()) mountZone(target, el, q, true);
        };
        el.src = src;
      } else {
        el.src = src;
        target.replaceChildren(el);
      }
    } else {
      el.playsInline = true;
      el.preload = "metadata";
      mountPlayer(target, el, kind === "video");
      el.src = src;
    }
  } catch (e) {
    if (!controller.signal.aborted) fail(e.message);
  } finally {
    downloads.delete(controller);
  }
}

function mountPlayer(host, el, video) {
  const ctl = (key, title, face) =>
    `<button type="button" class="lc-bt ${key === "play" ? "lc-jouer" : ""}" data-av="${key}" aria-label="${title}" title="${title}">${face}</button>`;
  host.innerHTML = `<div class="media-player ${video ? "av-film" : "av-son"}" role="group" aria-label="Lecteur ${video ? "vidéo" : "audio"}">
 <div class="lc lc-18">
  <div class="sb-socle" aria-hidden="true"><svg viewBox="0 0 17 25" shape-rendering="crispEdges" class="sb-verre">
   <path d="${SAB.verre}" class="sb-cadre"/><path d="${SAB.reflet}" class="sb-reflet"/>
   <path class="sb-sable top"/><path class="sb-sable bottom"/><path class="sb-grain" d="M8 12h1v1H8Z"/>
  </svg></div>
  <div class="sb-info"><div class="sb-temps">0:00 / –:–</div>
  <input type="range" min="0" max="1000" step="1" value="0" class="av-seek" aria-label="Position de lecture" disabled></div>
  <div class="lc-touches">
   ${ctl("back", "Reculer de 10 secondes", icon("back"))}
   ${ctl("play", "Lire", icon("play"))}
   ${ctl("next", "Avancer de 10 secondes", '<i class="av-flip">' + icon("back") + "</i>")}
   ${ctl("mute", "Couper le son", icon("volume"))}
   ${ctl("speed", "Vitesse de lecture", "1×")}
   ${video ? ctl("full", "Plein écran", icon("frame")) : ""}
  </div>
 </div></div>`;
  const root = $(".media-player", host),
    bar = $(".lc", root),
    seek = $(".av-seek", root),
    time = $(".sb-temps", root);
  root.prepend(el);
  const key = (name) => $('[data-av="' + name + '"]', root);
  const label = (button, value, shape) => {
    if (button.title === value) return;
    button.title = value;
    button.setAttribute("aria-label", value);
    button.innerHTML = shape;
  };
  const fmtTime = (t) => Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
  const limit = () => (Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0);
  // Pendant la première écoute d’un enregistrement, on ne dépasse pas le point atteint (voir mustHear).
  const roof = () => Math.min(limit(), el.reached ?? Infinity);
  let last = -1,
    spinning = false;
  function tick() {
    const length = limit(),
      pos = length ? cap(el.currentTime / length) : 0;
    time.textContent = fmtTime(el.currentTime || 0) + " / " + (length ? fmtTime(length) : "–:–");
    seek.disabled = !length;
    seek.value = Math.round(pos * 1000);
    seek.style.setProperty("--fill", pos * 100 + "%");
    seek.style.setProperty("--heard", length ? cap(Math.max(pos, (el.reached ?? 0) / length)) * 100 + "%" : "0%");
    seek.setAttribute("aria-valuetext", time.textContent);
    const n = Math.round(pos * SAB.haut.length);
    if (last !== n) {
      $(".top", bar).setAttribute("d", carre(SAB.haut.slice(0, SAB.haut.length - n)));
      $(".bottom", bar).setAttribute("d", carre(SAB.bas.slice(0, Math.round(SAB.bas.length * pos))));
      last = n;
    }
  }
  function update() {
    const on = !el.paused && !el.ended;
    bar.classList.toggle("joue", on);
    bar.classList.toggle("fini", el.ended);
    key("play").classList.toggle("on", on);
    $(".sb-verre", bar).classList.toggle("retourne", on && !spinning);
    spinning = on;
    label(key("play"), on ? "Pause" : el.ended ? "Rejouer" : "Lire", icon(on ? "pause" : "play"));
    label(key("mute"), el.muted ? "Réactiver le son" : "Couper le son", icon(el.muted ? "muted" : "volume"));
    tick();
  }
  const toggle = async () => {
    if (!el.paused) {
      el.pause();
      return;
    }
    if (el.ended) el.currentTime = 0;
    for (const other of $$("audio,video")) if (other !== el && !other.paused) other.pause();
    try {
      await el.play();
    } catch (e) {
      if (root.isConnected && e.name !== "AbortError") toast("Lecture impossible sur cet appareil.");
    }
  };
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (root.requestFullscreen) await root.requestFullscreen();
      else if (el.webkitSupportsFullscreen) el.webkitEnterFullscreen();
      else root.classList.toggle("av-wide");
    } catch {
      if (el.webkitSupportsFullscreen) {
        try {
          el.webkitEnterFullscreen();
          return;
        } catch {}
      }
      root.classList.toggle("av-wide");
    }
  }
  function skip(s) {
    if (limit()) el.currentTime = cap(el.currentTime + s, 0, roof());
  }
  root.onclick = (e) => {
    if (e.target === el) return toggle();
    switch (e.target.closest("[data-av]")?.dataset.av) {
      case "play":
        return toggle();
      case "mute":
        el.muted = !el.muted;
        update();
        break;
      case "back":
        skip(-10);
        break;
      case "next":
        skip(10);
        break;
      case "speed": {
        const rates = [1, 1.25, 1.5, 2, 0.75];
        el.playbackRate = rates[(rates.indexOf(el.playbackRate) + 1) % rates.length];
        const speed = String(el.playbackRate).replace(".", ",") + "×";
        label(key("speed"), "Vitesse " + speed, speed);
        break;
      }
      case "full":
        return fullscreen();
    }
  };
  root.onkeydown = (e) => {
    if (e.key === "Escape" && root.classList.contains("av-wide")) {
      root.classList.remove("av-wide");
      e.stopPropagation();
    }
    if (e.target === seek) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      skip(e.key === "ArrowLeft" ? -10 : 10);
    }
  };
  seek.oninput = () => {
    if (limit()) el.currentTime = Math.min(roof(), (limit() * Number(seek.value)) / 1000);
    tick();
  };
  for (const event of ["play", "pause", "ended", "loadedmetadata", "volumechange"]) el.addEventListener(event, update);
  for (const event of ["timeupdate", "seeked", "durationchange"]) el.addEventListener(event, tick);
  tick();
}

/* ---- La règle : un enregistrement s’écoute en entier avant de répondre ---- */
// On suit le point le plus loin entendu, sans saut et avec le son. Le temps de la question attend (tickClock).
function mustHear(el, q) {
  const session = run,
    line = $("#listen"),
    [words, rest] = line.children;
  let seen = 0;
  el.reached = 0;
  $('#attachment [data-av="next"]').disabled = true;
  const follow = () => {
    if (run !== session || !run.listening || !el.isConnected) return;
    const now = el.currentTime,
      length = Number.isFinite(el.duration) ? el.duration : 0,
      far = el.reached + 0.25;
    // Un saut, ou un passage joué sans le son : retour au point entendu.
    if (now > far && (el.seeking || (seen > far && !el.muted))) return void (el.currentTime = el.reached);
    if (now > el.reached && !el.seeking && !el.muted) el.reached = now;
    seen = now;
    if (el.reached && ((el.ended && el.reached >= now) || (length && el.reached > length - 0.35)))
      return openAnswers(true);
    const need = el.muted ? "mute" : el.paused ? "play" : "",
      left = Math.min(Math.ceil(length - Math.min(now, el.reached)), Math.floor(length) || 1);
    line.dataset.need = need;
    words.textContent =
      need === "mute"
        ? "Remets le son pour que ça compte"
        : !need
          ? `Écoute jusqu’au bout pour ${run.studying ? "continuer" : "répondre"}`
          : el.reached
            ? "Appuie sur Lire pour continuer"
            : "Appuie sur Lire et écoute jusqu’au bout";
    rest.textContent = length && (!need || el.reached) ? durationText(left) : "";
  };
  for (const event of ["timeupdate", "seeking", "play", "pause", "ended", "volumechange", "durationchange"])
    el.addEventListener(event, follow);
  // La lecture casse en route : le même chemin que pour un enregistrement qui n’arrive pas.
  el.onerror = () => {
    if (run !== session || !run.listening || !el.isConnected) return;
    // Abîmé, il n’est pas gardé : « Réessayer » le télécharge de nouveau.
    run.cache.delete(assetKey(q.media));
    clipStore.delete(q.clip);
    clipLost(q, "L’enregistrement s’est arrêté");
  };
  follow();
  // Un iPhone peut refuser de partir seul : la ligne demande alors d’appuyer sur Lire.
  if (!sound || el.muted) return;
  if (modal.open) run.held = el;
  else el.play().catch(() => {});
}
// Les réponses s’ouvrent : tout est entendu, ou la question est perdue avant la fin.
function openAnswers(heard) {
  if (!run.listening) return;
  run.listening = false;
  delete $("#attachment audio").reached;
  $('#attachment [data-av="next"]').disabled = false;
  for (const part of $$(".playfield [inert]")) part.removeAttribute("inert");
  for (const part of $$("#listen, .unheard")) part.classList.add("gone");
  if (!heard) return;
  run.heard.add(assetKey(run.questions[run.index].media));
  $("#listened").textContent = "Écoute terminée. À toi !";
  tickClock();
}
