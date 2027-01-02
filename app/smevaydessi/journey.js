// Une seule scène pour toute la session. Le catalogue et les quiz ne dépendent pas du moteur 3D.
let tour, projection, visitSeen;
const chapterName = (i) => routeRooms[i][0];
const piboPortrait =
  '<img src="/media/obaytar-46-peepo.webp" width="36" height="34" alt="Colonel Pibo Razgema" draggable="false">';
function visitAction(action, button) {
  switch (action) {
    case "climate":
      openClimate();
      return true;
    case "climate-set":
      setClimate(button);
      return true;
    case "climate-close":
      dismiss();
      tour?.wake();
      return true;
    case "menu":
      openModal(`<h2 id="modal-title">Smevaydessi</h2><div class="mobile-links">
        ${[
          ["home", "home", "Accueil"],
          ["explore", "layers", "Quiz"],
          ["library", "heart", "Favoris"],
          ["history", "history", "Historique"],
          ["peepo", "medal", "Mon Peepo"],
          ["modes", "pad", "Modes de jeu"],
          ["pp-rules", "download", "Règles et sauvegarde"],
          ["pibo", "info", "Comment jouer ?"],
        ]
          .map(([a, i, n]) => `<button data-do="${a}">${icon(i)}${n}${icon("right")}</button>`)
          .join("")}</div>`);
      break;
    case "look":
      tour?.toggleCinema();
      break;
    case "tour-auto":
      tour?.auto();
      break;
    case "room":
      tour?.jump(+button.dataset.n);
      break;
    case "next-room":
      tour?.next();
      break;
    case "home":
      if (screen !== "home") return false;
      modal.close();
      tour?.jump(0);
      break;
    case "explore":
      if (screen !== "home") home();
      modal.close();
      wantList();
      tour?.catalog();
      break;
    case "reveal": {
      const input = button.previousElementSibling,
        show = input.type === "password";
      input.type = show ? "text" : "password";
      button.setAttribute("aria-pressed", String(show));
      button.setAttribute("aria-label", (show ? "Masquer" : "Afficher") + " le mot de passe");
      break;
    }
    case "pibo":
      openModal(
        `<div class="guide-head">${piboPortrait}<div><small>Colonel Pibo Razgema</small><h2 id="modal-title">Comment jouer ?</h2></div></div>
        <p>Choisis ton mode et un quiz. Les médias se chargent avant le départ. Si le quiz est privé, saisis le mot de passe du créateur.</p>
        ${rulesHTML()}
        <details class="all-kinds"><summary>${icon("choice", 19)}Les ${kindList().length} types de questions ${icon("down", 18)}</summary><div class="help-list">${kindList()
          .map((k) => `<div>${icon(k.glyph, 23)}<div><strong>${k.name}</strong><p>${k.rule}</p></div></div>`)
          .join("")}</div></details>
        <p>Une bonne réponse vaut 1 000 points, avec jusqu’à 250 points de série. Chrono et Turbo ajoutent jusqu’à 500 points de vitesse. En Combo, le multiplicateur remplace ces bonus. En Rebond, une seconde tentative réussie vaut 500 points et ne compte pas comme un sans-faute. En Révision, tu peux recommencer sans affecter ton historique.</p>
        <h3>Règles de Peepo</h3>
        <p>Sur les quiz publiés, gagne 10 XP par partie terminée, 10 XP par bonne réponse et 20 XP de plus pour un sans-faute. Chaque défi terminé ajoute un bonus. En Révision et en aperçu, tu ne gagnes ni XP ni médaille. Le vestiaire, les répliques et le cabaret n’influencent pas ton score.</p>
        <p>Le cabaret est facultatif. En mode Sur mesure, Peepo retire tout sur une question réussie ou une pièce à la fois sur deux à six questions. Sur les quiz longs, il fait des feintes entre deux retraits. Seules tes réussites le font avancer. En Examen, tu vois Peepo à la correction.</p>
        <button class="btn secondary full" data-do="peepo">${icon("play", 16)}Essayer dans Mon Peepo</button>
        <div class="pp-rules">${backupRules}</div>
        <button class="btn secondary full" data-do="peepo" data-tab="data">${icon("download", 16)}Gérer mes sauvegardes</button>
        <button class="btn primary full" data-do="explore">Voir les quiz ${icon("right")}</button><a class="save-logo" href="/media/smevaydessi/pibo.svg?v=4" download="Smevaydessi-Pibo.svg">Logo de Peepo et son symbole (SVG)</a><a class="save-logo" href="/media/smevaydessi/signe.svg?v=4" download="Smevaydessi.svg">Logo de Smevaydessi (SVG)</a>`,
        "guide-modal",
      );
      break;
    case "practice-draw":
      openModal(
        '<h2 id="modal-title">Dessin libre</h2><p>Essaie les couleurs au doigt ou à la souris. Ton dessin reste sur cet écran.</p><div class="board"></div><button class="btn secondary full" data-do="dismiss">Terminer</button>',
        "practice",
      );
      drawing($(".board", modal));
      break;
    default:
      return false;
  }
  return true;
}
function passwordButtons() {
  for (const field of $$('input[type="password"]', modal)) {
    const group = document.createElement("span");
    group.className = "secret";
    field.before(group);
    group.append(field);
    group.insertAdjacentHTML(
      "beforeend",
      `<button type="button" aria-label="Afficher le mot de passe" aria-pressed="false" data-do="reveal">${icon("eye", 21)}</button>`,
    );
  }
}
function stopVisit() {
  skyForced = null;
  showUntil = 0;
  tour?.dispose();
  tour = null;
  document.body.classList.remove("cinema-mode", "at-list", "inside-castle");
}
function canvasNode(parent, name) {
  const c = document.createElement("canvas");
  c.className = name;
  parent.append(c);
  return c;
}
// La scène du domaine. Si l’appareil ne sait pas dessiner en 3D, la visite se fait en six tableaux.
function palaceStage() {
  const scene = document.createElement("div");
  scene.className = "landscape";
  let view = canvasNode(scene, "world");
  let engine,
    kit,
    asked = false,
    still,
    ready = false,
    lost = 0,
    grain = 0,
    slow = 0,
    frames = 0,
    lastPaint = 0,
    lastKey = "";
  const slot = () => $(".scene-slot");
  function reveal() {
    if (ready) return;
    ready = true;
    scene.classList.add("ready");
    slot()?.classList.add("shown");
  }
  // Les tableaux : une image par étape, portrait ou paysage, qui se fondent l’une dans l’autre.
  function pictures() {
    if (still) return;
    engine = null;
    view.remove();
    const layers = [0, 1].map(() => {
      const img = new Image();
      img.className = "still";
      img.alt = "";
      scene.append(img);
      return img;
    });
    let shown = -1,
      top = 0;
    still = (cam) => {
      let i = 0;
      while (i < routeRooms.length - 1 && cam.p >= (routeRooms[i][1] + routeRooms[i + 1][1]) * 0.5) i++;
      const name = i + (cam.aspect < 1 ? "-tel" : "");
      if (name === shown) return;
      shown = name;
      top ^= 1;
      const next = layers[top],
        before = layers[top ^ 1];
      next.onload = () => {
        if (shown !== name) return;
        next.classList.add("on");
        before.classList.remove("on");
        reveal();
      };
      next.src = "/media/smevaydessi/vue-" + name + ".webp?v=1";
    };
    tour?.wake();
  }
  async function start() {
    asked = true;
    let probe;
    try {
      probe = document.createElement("canvas").getContext("webgl2");
      const powerful = probe && probe.getParameter(probe.MAX_TEXTURE_SIZE) >= 2300;
      probe?.getExtension("WEBGL_lose_context")?.loseContext();
      if (!powerful) return pictures();
      kit = await royalKit((v) => slot()?.style.setProperty("--load", String(v)));
      open();
    } catch {
      pictures();
    }
  }
  function open() {
    try {
      engine = royalEngine(view, kit);
      if (!engine) return pictures();
      lastKey = "";
      view.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        engine = null;
        if (++lost > 2) return pictures();
        setTimeout(() => {
          const replacement = document.createElement("canvas");
          replacement.className = "world";
          view.replaceWith(replacement);
          view = replacement;
          open();
        }, 400);
      });
      tour?.wake();
    } catch {
      pictures();
    }
  }
  return {
    scene,
    get gpu() {
      return !!engine;
    },
    get ready() {
      return ready;
    },
    failed: false,
    paint(cam, t, width, height, moving, idle) {
      const light = (cam.climate = currentClimate(t, idle));
      hearWeather(cam);
      if (!asked) start();
      if (still) return still(cam);
      if (!engine) return;
      // Un point de la scène couvre un nombre entier de points de l’écran : le dessin reste net.
      const dpr = window.devicePixelRatio || 1;
      if (!grain) grain = dpr >= 1.5 ? 2 : 1;
      while (grain < 5 && ((width * dpr) / grain) * ((height * dpr) / grain) > 1150000) grain++;
      const w = Math.max(2, Math.round((width * dpr) / grain)),
        h = Math.max(2, Math.round((height * dpr) / grain));
      const now = performance.now();
      if (!idle && now - lastPaint < 250) {
        frames++;
        if (now - lastPaint > 34) slow++;
        if (frames >= 50) {
          if (slow > 30 && grain < Math.max(3, dpr * 1.5)) grain++;
          frames = slow = 0;
        }
      }
      lastPaint = now;
      const key = [w, h, cam.p, light.key].join();
      if (idle && !moving && key === lastKey) return;
      lastKey = key;
      if (view.width !== w || view.height !== h) {
        view.width = w;
        view.height = h;
      }
      engine.draw(cam, 1);
      reveal();
    },
  };
}

function mountVisit() {
  const section = $(".journey"),
    stage = $(".cinema"),
    body = document.body,
    copy = $(".lead"),
    counter = $(".step-index"),
    location = $(".step-name");
  const dots = $$(".stops button"),
    advance = $(".down-cue span"),
    autoButton = $('[data-do="tour-auto"]'),
    look = $('[data-do="look"]');
  const life = new AbortController();
  const listen = (target, type, fn) => target.addEventListener(type, fn, { passive: true, signal: life.signal });
  const canRender = !!window.ResizeObserver && !!window.requestAnimationFrame;
  let width = 0,
    height = 0,
    range = 1,
    scroll = 0,
    target = 0,
    p = 0,
    frame = 0,
    last = 0,
    clock = 0,
    chapter = -1,
    newSize = true,
    hidden = false;
  let lastP = -1,
    lastScroll = -1,
    mx = 0,
    my = 0,
    dx = 0,
    dy = 0,
    touchX = 0,
    touchY = 0,
    autoStart = 0,
    autoP = 0,
    timeout = 0,
    flight = motion.matches || visitSeen || window.scrollY > 40 ? 1 : 0;
  const stageButton = (btn, label, glyph) => {
    btn.title = label;
    btn.setAttribute("aria-label", label);
    btn.innerHTML = icon(glyph);
  };
  function wake() {
    if (canRender && !frame && !document.hidden && !life.signal.aborted) frame = requestAnimationFrame(draw);
  }
  function update() {
    scroll = Math.max(0, window.scrollY || 0);
    target = cap(scroll / range);
    const reading = scroll > range + height * 0.48;
    stage.inert = reading;
    body.classList.toggle("at-list", reading);
    if (reading && body.classList.contains("cinema-mode")) toggleCinema();
    hidden = scroll > range + height + 8;
    if (!hidden) wake();
    else silenceWeather();
  }
  function measure() {
    width = Math.max(1, stage.clientWidth);
    height = Math.max(1, stage.clientHeight);
    range = Math.max(1, section.offsetHeight - height);
    newSize = true;
    update();
  }
  function stopAuto() {
    clearTimeout(timeout);
    if (!autoStart) return;
    autoStart = 0;
    stageButton(autoButton, "Lancer la visite", "play");
    autoButton.setAttribute("aria-pressed", "false");
  }
  function auto() {
    if (autoStart) {
      stopAuto();
      return;
    }
    if (motion.matches) return next();
    autoP = target > 0.997 ? 0 : target;
    autoStart = performance.now();
    stageButton(autoButton, "Suspendre la visite", "pause");
    autoButton.setAttribute("aria-pressed", "true");
    wake();
  }
  function jump(index) {
    stopAuto();
    if (index >= routeRooms.length) return catalog();
    const top = routeRooms[Math.max(index, 0)][1] * range;
    window.scrollTo({ top, behavior: motion.matches ? "instant" : "smooth" });
  }
  function catalog() {
    stopAuto();
    if (body.classList.contains("cinema-mode")) toggleCinema();
    $("#catalog").scrollIntoView({ block: "start", behavior: motion.matches ? "instant" : "smooth" });
    $("#catalog").focus({ preventScroll: true });
  }
  function next() {
    const i = routeRooms.findIndex(([, v]) => v > target + 0.006);
    if (i < 0) catalog();
    else jump(i);
  }
  function toggleCinema() {
    const on = body.classList.toggle("cinema-mode");
    lastP = -1;
    stageButton(look, on ? "Afficher l’interface" : "Masquer l’interface", on ? "unframe" : "frame");
    look.setAttribute("aria-pressed", String(on));
    copy.inert = on || p > 0.128;
    header.inert = on;
    if (on) look.focus({ preventScroll: true });
  }
  function draw(now) {
    frame = 0;
    if (document.hidden || hidden || life.signal.aborted) return;
    const dt = Math.min(0.09, Math.max(0, (now - last) / 1000));
    const reduced = motion.matches;
    if (!newSize && dt < 0.032 && target === p && !reduced && !autoStart && !modal.open) {
      wake();
      return;
    }
    last = now;
    if (autoStart) {
      if (modal.open) stopAuto();
      else {
        const u = cap(autoP + (now - autoStart) / 41000);
        window.scrollTo(0, range * u);
        target = u;
        if (u === 1) stopAuto();
      }
    }
    const dest = target;
    if (reduced || Math.abs(dest - p) < 0.00014) p = dest;
    else p += (dest - p) * (1 - Math.exp(-dt * 12.3));
    const moving = p !== dest || !!autoStart;
    if (p !== lastP || lastScroll !== scroll || newSize) {
      lastP = p;
      lastScroll = scroll;
      const k = smoothStep(0.008, 0.127, p);
      stage.style.setProperty("--fade", String(1 - k));
      stage.style.setProperty("--fall", (-45 * k).toFixed(1) + "px");
      stage.style.setProperty("--distance", String(p));
      stage.style.setProperty("--dim", String(1 - smoothStep(0, 0.84, (scroll - range) / height)));
      copy.inert = k > 0.91 || body.classList.contains("cinema-mode");
      body.classList.toggle("inside-castle", k > 0.91);
      let i = 0;
      while (i < routeRooms.length - 1 && p >= (routeRooms[i][1] + routeRooms[i + 1][1]) * 0.5) i++;
      if (i !== chapter) {
        chapter = i;
        counter.textContent = "0" + (i + 1);
        location.textContent = chapterName(i);
        dots.forEach((b, j) => (j === i ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
        if (!reduced)
          location.animate(
            [
              { opacity: 0, transform: "translateY(7px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 480, easing: "ease-out" },
          );
      }
      const cue =
        p > 0.993 ? "Voir les quiz" : p > 0.4 ? "Continuer la visite" : p > 0.04 ? "Avancer" : "Défiler pour entrer";
      if (advance.textContent !== cue) advance.textContent = cue;
    }
    if (!reduced && !modal.open) clock += dt;
    const idle = reduced || modal.open;
    if (!projection) {
      projection = palaceStage();
      $(".scene-slot").append(projection.scene);
    }
    const parallax = !idle && projection.gpu;
    dx += ((parallax ? mx : 0) - dx) * (1 - Math.exp(-dt * 4));
    dy += ((parallax ? my : 0) - dy) * (1 - Math.exp(-dt * 4));
    if (flight < 1 && projection.ready && !modal.open) {
      flight = reduced ? 1 : Math.min(1, flight + (dt / 6.4) * (target > 0.004 ? 3.2 : 1));
      if (flight === 1) visitSeen = true;
      if (chapter === 0) location.textContent = flight < 0.72 ? "Kástuva" : chapterName(0);
    }
    const cam = lens(p, width / height, dx, dy, reduced ? 0 : clock, flight);
    if (!reduced || flight === 1) wonders(cam, now, width, height, flight < 1);
    projection.paint(cam, clock, width, height, moving, idle, newSize);
    newSize = false;
    if (projection.failed) {
      section.classList.add("no-render");
      stopAuto();
      if (body.classList.contains("cinema-mode")) toggleCinema();
      stage.style.setProperty("--fade", "1");
      copy.inert = false;
      return;
    }
    if (!idle || moving) wake();
  }
  const refreshClock = setInterval(() => {
    if (!hidden) wake();
  }, 15000);
  tour = {
    wake,
    next,
    jump,
    catalog,
    auto,
    toggleCinema,
    dispose() {
      stopAuto();
      clearInterval(refreshClock);
      silenceWeather();
      life.abort();
      cancelAnimationFrame(frame);
      observer?.disconnect();
      dialogs?.disconnect();
      if (projection) projection.scene.remove();
      header.inert = false;
    },
  };
  let observer, dialogs;
  if (!canRender) {
    section.classList.add("no-render");
    return;
  }
  if (projection) $(".scene-slot").append(projection.scene);
  observer = new ResizeObserver(measure);
  observer.observe(stage);
  observer.observe(section);
  dialogs = new MutationObserver(() => {
    if (modal.open) stopAuto();
    wake();
  });
  dialogs.observe(modal, { attributes: true, attributeFilter: ["open"] });
  listen(window, "scroll", update);
  listen(window, "resize", measure);
  listen(window, "wheel", stopAuto);
  listen(window, "touchstart", (e) => {
    if (!e.target.closest('[data-do="tour-auto"]')) stopAuto();
    touchX = e.touches[0].clientX;
    touchY = e.touches[0].clientY;
  });
  listen(stage, "touchmove", (e) => {
    const x = e.touches[0].clientX - touchX,
      y = e.touches[0].clientY - touchY;
    if (Math.abs(x) > Math.abs(y) * 1.25) mx = cap((-x / width) * 2.7, -1, 1);
  });
  listen(stage, "touchend", () => {
    mx = my = 0;
  });
  listen(stage, "pointermove", (e) => {
    if (e.pointerType === "mouse") {
      mx = (e.clientX / width - 0.5) * 2;
      my = (e.clientY / height - 0.5) * 2;
    }
  });
  listen(stage, "pointerleave", () => {
    mx = my = 0;
  });
  listen(document, "visibilitychange", () => {
    if (document.hidden) {
      stopAuto();
      silenceWeather();
    } else wake();
  });
  listen(window, "pageshow", measure);
  listen(document, "keydown", (e) => {
    if (modal.open || e.altKey || e.ctrlKey || e.metaKey) return;
    if (!e.target.closest('[data-do="tour-auto"]')) stopAuto();
    if (e.key === "Escape" && body.classList.contains("cinema-mode")) toggleCinema();
    if (scroll > range + height * 0.5 || e.target.matches("input,textarea")) return;
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") jump(chapter - 1);
  });
  if (motion.addEventListener)
    listen(motion, "change", () => {
      stopAuto();
      wake();
    });
  measure();
}
