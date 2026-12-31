// Une seule scène pour toute la session. Le catalogue et les quiz ne dépendent pas du moteur 3D.
let tour, projection;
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
        <div class="help-list">${formats.map(([g, name, msg]) => `<div>${icon(g, 23)}<div><strong>${name}</strong><p>${msg}</p></div></div>`).join("")}</div>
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
// Sur les ordinateurs sans WebGL le rendu logiciel reste hors du fil de l'interface.
// Une image en cours et seulement la toute dernière position en attente.
function canOffload() {
  return window.OffscreenCanvas && window.Worker && OffscreenCanvas.prototype.transferToImageBitmap;
}
function createWorker(code) {
  const source = [
    '"use strict"; const document={createElement:()=>new OffscreenCanvas(1,1)};',
    palaceMaterials.toString(),
    buildPalace.toString(),
    code,
  ].join("\n");
  const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
  try {
    return new Worker(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}
function offscreenRenderer(canvas, done) {
  const source = [
    "const cap=" + cap.toString() + ",lerp=" + lerp.toString() + ";",
    palaceCPU.toString(),
    `const surface=new OffscreenCanvas(1,1),mat=palaceMaterials(),mesh=buildPalace(mat),cpu=palaceCPU(surface,mesh,mat);
     postMessage({lights:mesh.lights});
     onmessage=({data:{cam,w,h}})=>{
       if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
       cpu.draw(cam);
       const bitmap=surface.transferToImageBitmap();
       postMessage({bitmap,cam},[bitmap])
     };`,
  ].join("\n");
  const worker = createWorker(source);
  const ctx = canvas.getContext("2d", { alpha: true });
  let pending = null,
    running = false;
  function submit() {
    if (!pending || running) return;
    running = true;
    worker.postMessage(pending);
    pending = null;
  }
  worker.onmessage = ({ data }) => {
    if (data.lights) {
      done({ lights: data.lights });
      return;
    }
    const { bitmap, cam } = data;
    if (canvas.width !== bitmap.width || canvas.height !== bitmap.height) {
      canvas.width = bitmap.width;
      canvas.height = bitmap.height;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    done({ cam });
    running = false;
    submit();
  };
  worker.onerror = (e) => {
    e.preventDefault();
    worker.terminate();
    done({ failed: true });
  };
  return {
    gpu: false,
    draw(cam, w, h) {
      pending = { cam, w, h };
      submit();
    },
    dispose() {
      worker.terminate();
    },
  };
}
function palaceStage() {
  const scene = document.createElement("div");
  scene.className = "landscape";
  const sky = canvasNode(scene, "dawn");
  let view = canvasNode(scene, "world");
  const glow = canvasNode(scene, "sparkles");
  const firmament = makeFirmament(sky),
    showRain = precipitation(canvasNode(scene, "showers"));
  let previousSky = "";
  let renderer,
    air,
    presented,
    stale = true,
    attempt = 0,
    failed = false,
    ready = false;
  function showFrame(cam) {
    presented = cam;
    if (!ready) {
      ready = true;
      scene.classList.add("ready");
    }
    tour?.wake();
  }
  function local(gpu, mat = palaceMaterials(), mesh = buildPalace(mat)) {
    air = atmosphere(glow, { lights: mesh.lights });
    const engine = gpu ? palaceGPU(view, mesh, mat) : palaceCPU(view, mesh, mat);
    if (!engine) throw Error("Contexte indisponible");
    return {
      gpu,
      draw(cam, w, h) {
        if (view.width !== w || view.height !== h) {
          view.width = w;
          view.height = h;
        }
        engine.draw(cam);
        showFrame(cam);
      },
    };
  }
  function start(forceCPU = false) {
    const current = ++attempt;
    if (!forceCPU)
      try {
        if (
          view.getContext("webgl2", {
            alpha: true,
            antialias: true,
            premultipliedAlpha: true,
            powerPreference: "low-power",
          })
        ) {
          view.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            if (attempt === current) recover();
          });
          if (canOffload()) {
            // Les textures et la géométrie se construisent en dehors du fil de défilement.
            const worker = createWorker(`const mat=palaceMaterials(),mesh=buildPalace(mat);
           const all=mat.all.map(c=>c.transferToImageBitmap());
           postMessage({mesh,all},[mesh.vertices.buffer,...all]);`);
            renderer = {
              gpu: true,
              draw() {},
              dispose() {
                worker.terminate();
              },
            };
            const finish = (data) => {
              worker.terminate();
              if (current !== attempt) return;
              try {
                renderer = data ? local(true, { all: data.all }, data.mesh) : local(true);
                stale = true;
                tour?.wake();
              } catch {
                recover();
              } finally {
                data?.all.forEach((image) => image.close());
              }
            };
            worker.onmessage = (e) => finish(e.data);
            worker.onerror = (e) => {
              e.preventDefault();
              finish();
            };
          } else renderer = local(true);
          return;
        }
      } catch {
        recover();
        return;
      }
    if (canOffload())
      try {
        renderer = offscreenRenderer(view, (data) => {
          if (current !== attempt) return;
          if (data.failed) fallback();
          else if (data.lights) air = atmosphere(glow, data);
          else showFrame(data.cam);
        });
        return;
      } catch {}
    fallback();
  }
  function fallback() {
    try {
      renderer = local(false);
      stale = true;
      tour?.wake();
    } catch {
      failed = true;
      scene.classList.add("unavailable");
      tour?.wake();
    }
  }
  function recover() {
    renderer?.dispose?.();
    const replacement = document.createElement("canvas");
    replacement.className = "world";
    view.replaceWith(replacement);
    view = replacement;
    stale = true;
    start(true);
    tour?.wake();
  }
  let previousP = -1,
    previousW = 0,
    previousH = 0,
    nextFX = 0;
  return {
    scene,
    get gpu() {
      return !!renderer?.gpu;
    },
    get failed() {
      return failed;
    },
    paint(cam, t, width, height, moving, still, resize) {
      if (failed) return;
      const aspect = width / height;
      const light = (cam.climate = currentClimate(t, still));
      firmament(light, aspect);
      hearWeather(cam);
      if (previousSky !== light.key) {
        stale = true;
        previousSky = light.key;
      }
      if (!renderer) start();
      if (!renderer) return;
      const gpu = renderer.gpu;
      const budget = gpu ? (moving ? 1060000 : 1660000) : moving ? 243000 : 1290000;
      const dpr = Math.min(window.devicePixelRatio || 1, gpu ? 2 : 1.55, Math.sqrt(budget / (width * height)));
      const w = Math.round(width * dpr),
        h = Math.round(height * dpr);
      if (resize || glow.width < 2) {
        const d = Math.min(1.3, Math.sqrt(640000 / (width * height)));
        glow.width = Math.round(width * d);
        glow.height = Math.round(height * d);
        stale = true;
      }
      if (stale || (gpu && (!still || moving)) || w !== previousW || h !== previousH || previousP !== cam.p) {
        stale = false;
        previousP = cam.p;
        previousW = w;
        previousH = h;
        try {
          renderer.draw(cam, w, h);
        } catch {
          if (gpu) recover();
          else failed = true;
        }
      }
      if (air && presented && (t >= nextFX || stale || still || gpu || moving || resize)) {
        air(presented, t);
        showRain(cam, t, glow.width, glow.height);
        nextFX = t + 0.04;
      }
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
    timeout = 0;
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
    const cam = lens(p, width / height, dx, dy, reduced ? 0 : clock);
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
