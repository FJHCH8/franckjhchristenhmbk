// Les surprises du domaine : sceaux cachés, feux d'artifice, étoiles, défis entre amis et image à partager.

/* ---- Étoiles : une à la moitié, deux à 80 %, trois sans faute ---- */
const starsFor = (s) => {
  // « Questions maximum » raccourcit la partie, pas la collection : les étoiles se comptent sur le tout.
  const rate = s.correct / (s.n ? s.source.questions.length : s.count);
  return rate === 1 && !s.firstErrors ? 3 : rate >= 0.8 ? 2 : rate >= 0.5 ? 1 : 0;
};
const totalStars = (p) => p.stars.reduce((sum, n) => sum + (n || 0), 0);
const starRow = (n, size = 14, cls = "") =>
  `<span class="star-row ${cls}" role="img" aria-label="${n} étoile${n > 1 ? "s" : ""} sur 3">${[0, 1, 2].map((i) => `<i class="${i < n ? "won" : ""}" style="--i:${i}">${icon("star", size)}</i>`).join("")}</span>`;
// Appelé quand une partie rapporte de l’expérience : range les étoiles et le quiz du jour dans le profil.
function keepPack(p, session) {
  if (session.n) {
    const n = session.n - 1;
    p.stars = Array.from({ length: Math.max(p.stars.length, packs.length) }, (_, i) => p.stars[i] || 0);
    session.newStars = Math.max(0, starsFor(session) - p.stars[n]);
    p.stars[n] = Math.max(p.stars[n], starsFor(session));
  }
  if (session.daily && session.review.length === 8 && !(p.jour?.day >= session.daily)) {
    const streak = p.jour?.day === session.daily - 1 ? p.jour.streak + 1 : 1;
    p.jour = { day: session.daily, marks: session.review.map((r) => r.win), streak };
    p.faithful = Math.max(p.faithful, streak);
    session.counted = true;
  }
}

/* ---- Notes : une bonne réponse monte la gamme avec la série ---- */
const scaleSteps = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
function chime(steps, { gap = 0.075, level = 0.085, length = 0.32, base = 523.25, type = "triangle" } = {}) {
  if (!sound) return;
  try {
    audioCtx ??= new AudioContext();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    steps.forEach((step, i) => {
      const at = audioCtx.currentTime + 0.01 + i * gap,
        osc = audioCtx.createOscillator(),
        gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.value = base * 2 ** (step / 12);
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(level, at + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(at);
      osc.stop(at + length + 0.03);
    });
  } catch {
    /* Le jeu reste utilisable sans son. */
  }
}
const climb = (streak) => {
  const k = Math.min(streak - 1, scaleSteps.length - 3);
  chime([scaleSteps[k], scaleSteps[k + 1], scaleSteps[k + 2]]);
};
const finale = (rate) =>
  chime(rate === 1 ? [0, 4, 7, 12, 16, 19, 24] : rate >= 0.5 ? [0, 4, 7, 12] : [7, 4, 0], { gap: 0.11, length: 0.5 });
let roarNoise;
function roar(size) {
  if (!sound || audioCtx?.state !== "running") return;
  if (!roarNoise) {
    roarNoise = audioCtx.createBuffer(1, audioCtx.sampleRate * 2, audioCtx.sampleRate);
    const d = roarNoise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const play = (type, from, to, level, start, length) => {
    const src = audioCtx.createBufferSource(),
      filter = audioCtx.createBiquadFilter(),
      gain = audioCtx.createGain(),
      at = audioCtx.currentTime + start;
    src.buffer = roarNoise;
    filter.type = type;
    filter.frequency.setValueAtTime(from, at);
    filter.frequency.exponentialRampToValueAtTime(to, at + length);
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(level, at + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
    src.connect(filter).connect(gain).connect(audioCtx.destination);
    src.start(at, Math.random() * 0.4);
    src.stop(at + length + 0.05);
  };
  play("lowpass", 260, 55, 0.17 * size, 0.3, 1.25);
  play("highpass", 3200, 6500, 0.012 * size, 0.55, 0.9);
}

/* ---- Feux d’artifice : d’eux-mêmes la nuit du nouvel an, ou offerts par les six sceaux ---- */
let fires = [],
  nextFire = 0,
  showUntil = 0,
  skyForced = null;
const fireTints = [
  [1, 0.78, 0.36],
  [0.5, 0.68, 1],
  [0.95, 0.97, 1],
  [0.3, 0.45, 1],
  [1, 0.42, 0.4],
  [0.5, 1, 0.74],
];
function newYear(d = new Date()) {
  if (d.getMonth() === 11 && d.getDate() === 31) return "Bon réveillon";
  return d.getMonth() === 0 && d.getDate() === 1 ? "Bonne année " + d.getFullYear() : "";
}
function fireworks(cam, now) {
  cam.fires = fires;
  if (motion.matches || cam.eye[2] < 60) {
    fires.length = 0;
    return;
  }
  const asked = now < showUntil;
  if (!asked && skyForced) royalSky(null);
  if ((asked || (newYear() && lastWeather?.day < 0.3 && cam.p < 0.3)) && now > nextFire && fires.length < (asked ? 7 : 4)) {
    const spread = cam.aspect < 1 ? 250 : 620,
      last = asked && showUntil - now < 5200;
    fires.push({
      x: (Math.random() * 2 - 1) * spread,
      y: (cam.aspect < 1 ? 640 : 520) + Math.random() * (cam.aspect < 1 ? 420 : 230),
      z: -640 - Math.random() * 260,
      size: last ? 300 : 170 + Math.random() * 110,
      kind: Math.floor(Math.random() * 3),
      seed: Math.floor(Math.random() * 900),
      tint: fireTints[Math.floor(Math.random() * fireTints.length)],
      start: now,
      age: -1.15,
    });
    nextFire = now + (last ? 260 : asked ? 420 + Math.random() * 520 : 900 + Math.random() * 1900);
  }
  for (const f of fires) {
    const age = (now - f.start) / 1000 - 1.15;
    if (f.age < 0 && age >= 0) roar(f.size / 260);
    f.age = age;
  }
  fires = fires.filter((f) => f.age < 3.1);
  cam.fires = fires;
}
// Le spectacle se donne de nuit : le ciel change derrière un fondu, puis redevient celui du joueur.
function royalSky(choice) {
  if (!choice && !skyForced) return;
  const slot = $(".scene-slot");
  const change = () => {
    skyForced = choice;
    tour?.wake();
  };
  if (!slot?.animate || motion.matches) return change();
  slot.animate([{ opacity: 1 }, { opacity: 0, offset: 0.45 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], 1100);
  setTimeout(change, 520);
}
function royalShow() {
  if (screen !== "home") home();
  modal.close();
  tour?.jump(0);
  if (motion.matches) return toast("Les feux d’artifice sont coupés avec la réduction des animations.");
  royalSky({ ...climatePrefs(), time: "night", weather: "clear" });
  nextFire = performance.now() + 1500;
  showUntil = performance.now() + 26000;
}

/* ---- Les six sceaux : un par étape de la visite ---- */
const seals = [
  {
    at: [2, 352, -262],
    clue: "Tout en haut du château.",
    text: "Huit tours, huit drapeaux : le pays, la Bretagne, le Danemark, la Suède, la Norvège, la Finlande, les Vikings et les Celtes.",
  },
  {
    at: [0, 96, 379],
    clue: "Au milieu de l’eau.",
    text: "Dans Obaytar, tous les gardes du roi sont des chevaux. Les statues du jardin leur rendent hommage.",
  },
  {
    at: [-34, 64, 48],
    clue: "Près de la grande porte.",
    text: "La porte du château ne s’ouvre qu’après avoir confié ses armes aux gardes. Son enseigne, ДАСТЕОРГЎАСКА, se lit Dasteorguaska.",
  },
  {
    at: [21, 60, -96],
    clue: "Là où l’on entre.",
    text: "La moitié de la garde dort le jour, l’autre la nuit. Une petite cloche sonne l’échange.",
  },
  {
    at: [-30, 52, -262],
    clue: "Entre deux miroirs.",
    text: "Le cheval blanc du roi s’appelle Òodse. Le village royal, lui, s’écrit Odse.",
  },
  {
    at: [-31, 62, -500],
    clue: "À deux pas du roi.",
    text: "Le roi Franck gouverne Kástuva depuis ce trône. Le colonel Pibo Razgema se tient toujours à ses côtés.",
  },
];
// Où tombe un point du domaine sur l’écran, avec la même caméra que la scène.
function spotOn(cam, [x, y, z]) {
  const d = [x - cam.eye[0], y - cam.eye[1], z - cam.eye[2]],
    along = (i) => d[0] * cam.vec[i] + d[1] * cam.vec[i + 1] + d[2] * cam.vec[i + 2],
    far = along(6);
  return far < 8 ? null : [0.5 + along(0) / cam.span / cam.aspect / far, 0.5 - along(3) / cam.span / far];
}
const sealTally = () =>
  `<button type="button" class="tally" data-do="relics" aria-label="Sceaux trouvés : ${peepo.relics.length} sur 6">${seals.map((_, i) => `<i class="${peepo.relics.includes(i) ? "won" : ""}"></i>`).join("")}</button>`;
function placeSeal(cam, width, height, flying) {
  const el = $(".hidden-seal");
  if (!el) return;
  let near = -1;
  if (!flying && projection.gpu)
    routeRooms.forEach(([, at], i) => {
      if (Math.abs(cam.p - at) < 0.032 && !peepo.relics.includes(i)) near = i;
    });
  const spot = near < 0 ? null : spotOn(cam, seals[near].at);
  const seen = !!spot && spot[0] > 0.04 && spot[0] < 0.96 && spot[1] > 0.06 && spot[1] < 0.94;
  if (el.hidden === seen) el.hidden = !seen;
  if (!seen) return;
  el.dataset.n = near;
  el.style.transform = `translate3d(${(spot[0] * width).toFixed(1)}px,${(spot[1] * height).toFixed(1)}px,0)`;
}
function wonders(cam, now, width, height, flying) {
  fireworks(cam, now);
  placeSeal(cam, width, height, flying);
}
function takeSeal(n) {
  if (!Object.hasOwn(seals, n) || peepo.relics.includes(n)) return;
  const had = unlockedAwards(peepo);
  commitPeepo({ ...peepo, relics: [...peepo.relics, n], xp: peepo.xp + 15 });
  const won = unlockedAwards(peepo).filter((i) => !had.includes(i));
  chime([0, 7, 12, 19], { gap: 0.09, length: 0.55 });
  const box = $(".hidden-seal")?.getBoundingClientRect();
  if (box) burst(box.left, box.top, 22);
  $(".tally").outerHTML = sealTally();
  const left = seals.length - peepo.relics.length;
  openModal(
    `<div class="seal-found"><span class="coin">${icon("seal", 42)}</span><small>Sceau ${peepo.relics.length} sur 6 · +15 XP</small>
    <h2 id="modal-title">${roomTitles[n]}</h2><p>${seals[n].text}</p>
    ${won.map((i) => `<div class="pp-unlock">${icon("medal", 16)}Médaille · ${awardList[i][0]}</div>`).join("")}
    ${
      left
        ? `<p class="note">Encore ${left} sceau${left > 1 ? "x" : ""} dans le château.</p><button class="btn primary full" data-do="dismiss">Continuer la visite</button>`
        : `<p class="note">Tu as trouvé les six sceaux. Le roi t’offre un feu d’artifice, quand tu veux.</p><button class="btn primary full" data-do="royal-show">${icon("spark", 18)}Lancer le feu d’artifice</button>`
    }</div>`,
    "seal-dialog",
  );
}
function showSeals() {
  const n = peepo.relics.length;
  openModal(`<h2 id="modal-title">Les six sceaux</h2>
  <p>${n === 6 ? "Tous trouvés. Le feu d’artifice royal est à toi." : "Un sceau d’or se cache à chaque étape de la visite. Trouve les six pour offrir un feu d’artifice au château."}</p>
  <div class="seal-list">${seals
    .map(
      (s, i) =>
        `<button type="button" data-do="seal-room" data-n="${i}" class="${peepo.relics.includes(i) ? "won" : ""}"><i>${icon(peepo.relics.includes(i) ? "seal" : "lock", 21)}</i><span><strong>${roomTitles[i]}</strong><small>${peepo.relics.includes(i) ? s.text : s.clue}</small></span></button>`,
    )
    .join("")}</div>
  ${n === 6 ? `<button class="btn primary full" data-do="royal-show">${icon("spark", 18)}Lancer le feu d’artifice</button>` : `<button class="btn primary full" data-do="dismiss">Chercher les sceaux</button>`}`);
}

/* ---- Mouvement ---- */
const calm = () => motion.matches || preferences.effects === false || !Element.prototype.animate;
// Entre deux pages : des bandes noires qui se retirent.
function sweep() {
  if (calm()) return;
  const veil = document.createElement("div");
  veil.className = "sweep";
  veil.setAttribute("aria-hidden", "true");
  veil.innerHTML = Array.from({ length: 7 }, (_, i) => `<i style="--i:${i}"></i>`).join("");
  document.body.append(veil);
  setTimeout(() => veil.remove(), 720);
}
function countUp(el, from, to, ms, format = (n) => fmt.format(n)) {
  if (!el) return;
  if (calm() || from === to) {
    el.textContent = format(to);
    return;
  }
  const begin = performance.now();
  (function step(now) {
    if (!el.isConnected) return;
    const u = cap((now - begin) / ms),
      e = 1 - (1 - u) ** 3;
    el.textContent = format(Math.round(from + (to - from) * e));
    if (u < 1) requestAnimationFrame(step);
  })(begin);
}
// Les points s’envolent de la réponse vers le score.
function flyPoints(points) {
  const score = $("#score");
  if (calm() || !points || !score) return;
  const a = ($(".option.right") || $("#response")).getBoundingClientRect(),
    b = score.getBoundingClientRect(),
    tag = document.createElement("b");
  tag.className = "flying-points";
  tag.textContent = "+" + fmt.format(points);
  const x = Math.min(innerWidth - 90, a.left + a.width / 2),
    y = cap(a.top + a.height / 2, 80, innerHeight - 60);
  tag.style.cssText = `left:${x}px;top:${y}px`;
  $("#effects").append(tag);
  tag.animate(
    [
      { opacity: 0, transform: "translate(-50%,0)" },
      { opacity: 1, transform: "translate(-50%,-34px)", offset: 0.3 },
      { opacity: 1, transform: "translate(-50%,-40px)", offset: 0.55 },
      { opacity: 0, transform: `translate(calc(-50% + ${b.left + b.width / 2 - x}px),${b.top + b.height / 2 - y}px)` },
    ],
    { duration: 950, easing: "cubic-bezier(.3,0,.2,1)" },
  ).onfinish = () => tag.remove();
}
// Les cartes montent quand elles entrent dans l’écran.
let riser;
function rise(list) {
  if (motion.matches || !window.IntersectionObserver) return;
  riser?.disconnect();
  riser = new IntersectionObserver(
    (entries) => {
      let k = 0;
      for (const e of entries)
        if (e.isIntersecting) {
          e.target.style.setProperty("--wait", k++ * 70 + "ms");
          e.target.classList.add("risen");
          riser.unobserve(e.target);
        }
    },
    { rootMargin: "0px 0px -6% 0px" },
  );
  for (const el of list) {
    el.classList.add("rise");
    riser.observe(el);
  }
}
// Trois, deux, un. Le chrono ne démarre qu’après.
function countIn(go) {
  const session = run;
  if (session.index || session.countedIn || session.preview || session.practice || calm() || !session.conf.effects) return false;
  session.countedIn = true;
  const html = `<section class="count-in"><p>${esc(session.title)}</p><small>${session.endless ? "Trois vies, des questions à l’infini" : modeInfo(session.mode).name + " · " + countText(session.count)}</small>
    <div class="count-dial" aria-hidden="true"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54"/><circle class="count-arc" cx="60" cy="60" r="54" pathLength="1"/></svg><strong>3</strong></div>
    <button class="minor" data-do="skip-count">Passer</button></section>`;
  if (screen === "loading") main.innerHTML = html;
  else page("loading", html, true);
  let n = 3;
  const over = () => {
    clearInterval(beat);
    session.skipCount = null;
    if (run === session && screen === "loading") go();
  };
  pop("tick");
  const beat = setInterval(() => {
    if (run !== session || screen !== "loading") return clearInterval(beat);
    if (document.hidden) return;
    if (!--n) return over();
    const el = $(".count-dial strong");
    el.textContent = n;
    el.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 240, easing: "ease-out" });
    pop("tick");
  }, 640);
  session.skipCount = over;
  return true;
}

/* ---- Quiz du jour ---- */
const dayName = (day) =>
  new Date(day * 86400000).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
const markRow = (marks, cls = "") =>
  `<span class="mark-row ${cls}" role="img" aria-label="${marks.filter(Boolean).length} bonnes réponses sur ${marks.length}">${marks.map((win, i) => `<i class="${win ? "won" : ""}" style="--i:${i}"></i>`).join("")}</span>`;
function untilTomorrow() {
  const now = new Date(),
    next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1),
    m = Math.max(1, Math.ceil((next - now) / 60000));
  return m >= 60 ? Math.floor(m / 60) + " h " + String(m % 60).padStart(2, "0") : m + " min";
}
setInterval(() => {
  for (const el of $$("[data-until]")) el.textContent = untilTomorrow();
}, 20000);
const streakText = (n) => (n > 1 ? n + " jours de suite" : "Premier jour de ta série");
function dailyCard() {
  const done = dailyDone(),
    streak = dailyStreak(),
    day = todayNumber();
  return `<article class="today-card ${done ? "done" : ""}" data-id="${dailyId}">
    <button data-do="select" class="today-main" aria-label="Quiz du jour">
      <span class="art"><img src="${assets}c-jour.webp?v=1" alt="" width="570" height="426" draggable="false"></span>
      <span class="today-text"><small>${dayName(day)}</small><strong>Quiz du jour</strong>
        ${done ? markRow(done.marks) : "<span>Huit questions, les mêmes pour tout le monde. Ton premier essai compte.</span>"}
        <em>${streak ? icon("flame", 16) + streakText(streak) : icon("spark", 16) + "Commence ta série"}</em></span>
    </button>
    ${
      done
        ? `<div class="today-side"><small>Prochain quiz dans <b data-until>${untilTomorrow()}</b></small><button class="btn secondary" data-do="share-daily">${icon("shared", 17)}Partager</button></div>`
        : `<div class="today-side"><button class="btn primary" data-do="select">${icon("play", 18)}Jouer</button></div>`
    }</article>`;
}
function dailyDialog() {
  const done = dailyDone(),
    streak = dailyStreak();
  selected = dailyQuiz();
  openModal(
    `<div class="quiz-heading"><img src="${assets}c-jour.webp?v=1" alt=""><div><h2 id="modal-title">Quiz du jour</h2><small>${dayName(todayNumber())}</small></div></div>
    <div class="day-strip">${streakWeek()}</div>
    ${
      done
        ? `<div class="day-result">${markRow(done.marks, "big")}<strong>${done.marks.filter(Boolean).length} / 8</strong><p>${streakText(streak)}. Prochain quiz dans <b data-until>${untilTomorrow()}</b>.</p></div>
      <button class="btn primary full" data-do="share-daily">${icon("shared", 18)}Partager mon résultat</button>`
        : `<p>Huit questions prises dans toutes les collections, les mêmes pour tout le monde aujourd’hui. Pas de joker. Seul ton premier essai compte pour ta série.</p>`
    }
    <form id="start"><div id="error" role="alert"></div><button class="btn ${done ? "secondary" : "primary"} full">${icon(done ? "back" : "play")}${done ? "Rejouer pour le plaisir" : "Jouer"}</button></form>`,
    "setup",
  );
}
// Les sept derniers jours, d’après la série en cours.
function streakWeek() {
  const log = dailyLog(),
    today = todayNumber();
  return Array.from({ length: 7 }, (_, i) => {
    const d = today - 6 + i,
      hit = !!log && d <= log.day && d > log.day - log.streak;
    return `<span class="${hit ? "won" : ""} ${d === today ? "now" : ""}"><small>${dayName(d).slice(0, 1).toUpperCase()}</small><i>${hit ? icon("tick", 16) : ""}</i></span>`;
  }).join("");
}

/* ---- Partager et défier ---- */
const quizLink = (id) => location.origin + "/smevaydessi?quiz=" + id;
async function sendText(text, url, btn) {
  if (navigator.share)
    try {
      return await navigator.share({ text, url });
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  try {
    await navigator.clipboard.writeText(text + "\n" + url);
    if (btn) btn.lastChild.textContent = "Copié";
    toast("Résultat copié");
  } catch {
    openModal(
      `<h2 id="modal-title">À copier</h2><label class="field">Ton résultat<textarea rows="5" readonly>${esc(text + "\n" + url)}</textarea></label>`,
    );
    $("textarea", modal).select();
  }
}
function shareDaily(btn) {
  const log = dailyDone();
  if (!log) return;
  sendText(
    `Smevaydessi · Quiz du jour, ${dayName(log.day)}\n${log.marks.map((w) => (w ? "🟦" : "⬛")).join("")} ${log.marks.filter(Boolean).length}/8${log.streak > 1 ? "\n" + streakText(log.streak) : ""}`,
    quizLink(dailyId),
    btn,
  );
}
const canChallenge = (s) => !!s.n && !s.practice && !s.daily && s.review.length === s.source.questions.length;
function shareChallenge(btn) {
  if (!canChallenge(run)) return;
  sendText(
    `J’ai ${run.correct} bonnes réponses sur ${run.count} à « ${run.title} » sur Smevaydessi. Fais mieux avec les mêmes questions.`,
    location.origin + "/smevaydessi?defi=" + [run.n, run.seed, run.correct].join("."),
    btn,
  );
}
function readChallenge(text) {
  const m = /^(\d{1,2})\.(\d{1,10})\.(\d{1,2})$/.exec(text || "");
  if (!m) return null;
  const pack = packs.find((p) => p.n === +m[1]);
  return pack && +m[2] < 4294967296 && +m[3] <= pack.count ? { ...pack, draw: +m[2], against: +m[3] } : null;
}
function challengeDialog(pack) {
  selected = pack;
  openModal(
    `<div class="quiz-heading"><img src="${art(pack)}" alt=""><div><h2 id="modal-title">On te défie !</h2><small>${esc(pack.title)}</small></div></div>
    <div class="versus"><span><small>À battre</small><strong>${pack.against}<i>/${pack.count}</i></strong></span><b>${icon("bolt", 28)}</b><span><small>Toi</small><strong>?</strong></span></div>
    <p>Tu auras exactement les mêmes questions, sans joker.</p>
    <form id="start"><div id="error" role="alert"></div><button class="btn primary full">${icon("play")}Relever le défi</button></form>`,
    "setup",
  );
}
function resultExtras() {
  if (run.practice || !run.published) return "";
  const parts = [];
  if (run.against !== undefined) {
    const d = run.correct - run.against;
    parts.push(
      `<div class="versus ${d > 0 ? "won" : ""}"><span><small>À battre</small><strong>${run.against}</strong></span><b>${d > 0 ? "Défi gagné" : d ? "Défi perdu" : "Égalité"}</b><span><small>Toi</small><strong>${run.correct}</strong></span></div>`,
    );
  }
  if (run.daily)
    parts.push(
      run.counted
        ? `<div class="day-result">${markRow(peepo.jour.marks, "big")}<p>${streakText(peepo.jour.streak)}. Prochain quiz dans <b data-until>${untilTomorrow()}</b>.</p></div>`
        : '<p class="note">Partie pour le plaisir : ton premier essai du jour reste ton score.</p>',
    );
  parts.push(
    `<div class="share-row">${run.daily && run.counted ? `<button class="btn secondary" data-do="share-daily">${icon("shared", 17)}Partager</button>` : canChallenge(run) ? `<button class="btn secondary" data-do="share-challenge">${icon("bolt", 17)}Défier quelqu’un</button>` : ""}<button class="btn secondary" data-do="share-card">${icon("download", 17)}Image du score</button></div>`,
  );
  return parts.join("");
}
// Une image de 1080 × 1350 à garder ou à publier. Elle ne montre jamais les réponses.
async function scoreCard() {
  const s = run;
  const el = document.createElement("canvas");
  el.width = 1080;
  el.height = 1350;
  const c = el.getContext("2d");
  const load = (src) =>
    new Promise((done) => {
      const img = new Image();
      img.onload = () => done(img);
      img.onerror = () => done(null);
      img.src = src;
    });
  const style = getComputedStyle(document.documentElement),
    title = style.getPropertyValue("--c34-titre") || "monospace",
    text = style.getPropertyValue("--c34-texte") || "monospace";
  const [cover, logo] = await Promise.all([
    load(s.builtin ? art(s) : assets + "c-chateau.webp?v=1"),
    load(assets + "pibo.svg?v=4"),
    document.fonts?.load("80px " + title, "0123"),
    document.fonts?.load("30px " + text, "abc"),
  ]);
  c.fillStyle = "#04060c";
  c.fillRect(0, 0, 1080, 1350);
  c.imageSmoothingEnabled = false;
  if (cover) c.drawImage(cover, 0, 0, cover.width, cover.height, 33, 33, 1014, 758);
  const shade = (from, to, start, end) => {
    const veil = c.createLinearGradient(0, from, 0, to);
    veil.addColorStop(0, start);
    veil.addColorStop(1, end);
    c.fillStyle = veil;
    c.fillRect(0, from, 1080, to - from);
  };
  shade(340, 660, "#04060c00", "#04060c");
  c.fillRect(0, 659, 1080, 200);
  c.strokeStyle = "#e2b64a";
  c.lineWidth = 6;
  c.strokeRect(33, 33, 1014, 1284);
  c.imageSmoothingEnabled = true;
  c.textAlign = "center";
  const line = (value, y, size, color, font = title, wide = 940) => {
    c.fillStyle = color;
    let px = size;
    do c.font = px + "px " + font;
    while (c.measureText(value).width > wide && (px -= 2) > 18);
    c.fillText(value, 540, y);
  };
  line(s.title, 742, 84, "#ffffff");
  const under = s.daily ? dayName(s.daily) : s.endless ? "Trois vies, des questions à l’infini" : modeInfo(s.mode).name;
  line(under, 796, 30, "#aecbff", text);
  line(s.correct + " / " + s.count, 968, 210, "#ffffff");
  line(fmt.format(s.total) + " points", 1030, 40, "#e2b64a", text);
  // Trois rangées au plus : une longue partie Sans fin montre ses dernières réponses.
  const marks = s.review.slice(-45).map((r) => r.win),
    per = Math.min(15, marks.length),
    size = 44,
    gap = 12;
  marks.forEach((win, i) => {
    const row = Math.floor(i / per),
      n = Math.min(per, marks.length - row * per),
      x = 540 - (n * (size + gap) - gap) / 2 + (i % per) * (size + gap),
      y = 1076 + row * (size + gap);
    c.fillStyle = win ? "#aecbff" : "#1b2130";
    c.fillRect(x, y, size, size);
    if (win) {
      c.fillStyle = "#ffffff70";
      c.fillRect(x, y, size, 8);
    }
  });
  if (logo && marks.length <= per) c.drawImage(logo, 436, 1140, 208, 95);
  line(location.host + "/smevaydessi", 1278, 30, "#a7adba", text);
  const blob = await new Promise((done) => el.toBlob(done, "image/png"));
  const file = new File([blob], "Smevaydessi-score.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] }))
    try {
      return await navigator.share({ files: [file] });
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

function packAction(a, btn) {
  switch (a) {
    case "daily":
      select(dailyQuiz());
      break;
    case "take-seal":
      takeSeal(+btn.dataset.n);
      break;
    case "relics":
      showSeals();
      break;
    case "seal-room":
      modal.close();
      tour?.jump(+btn.dataset.n);
      break;
    case "royal-show":
      royalShow();
      break;
    case "skip-count":
      run?.skipCount?.();
      break;
    case "share-daily":
      shareDaily(btn);
      break;
    case "share-challenge":
      shareChallenge(btn);
      break;
    case "share-card":
      working(scoreCard);
      break;
    default:
      return false;
  }
  return true;
}
