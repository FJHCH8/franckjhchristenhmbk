const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const header = $("#header"),
  main = $("#main"),
  modal = $("#modal");
const assets = "/media/smevaydessi/";
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const fmt = new Intl.NumberFormat("fr-FR");
const esc = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const glyphs = {
  multi: '<path d="M3 4h6v6H3zM3 14h6v6H3zM12.500 7H21M12.500 17H21M4.500 17l1.300 1.300L8.500 15.500"/>',
  frame: '<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/>',
  unframe: '<path d="M8 3v6H2m20 0h-6V3M2 15h6v6m8 0v-6h6"/>',
  down: '<path d="m5 9 7 7 7-7"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.6 20a7.5 6 0 0 1 14.8 0"/>',
  menu: '<path d="M3 8h18M3 16h18"/>',
  pause: '<path d="M8 5v14m8-14v14" stroke-width="4"/>',
  upArrow: '<path d="M12 20V4m-7 7 7-7 7 7"/>',
  downArrow: '<path d="M12 4v16m-7-7 7 7 7-7"/>',
  eye: '<path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="slash" d="M3 3l18 18"/>',
  home: '<path d="M3 9.5 12 2l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8zM2 12.5l10 5 10-5M2 17l10 5 10-5"/>',
  history: '<path d="M3 4v5h5M3 9a9 9 0 1 1 .3 7M12 7v5l3 2"/>',
  plus: '<path d="M5 12h14M12 5v14"/>',
  volume: '<path d="M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8m2.8-11.2a10 10 0 0 1 0 14.4"/>',
  muted: '<path d="M3 9h4l5-4v14l-5-4H3ZM17 10l5 5m0-5-5 5"/>',
  play: '<path fill="currentColor" stroke="none" d="M6 4.9A2 2 0 0 1 9 3.2l12 7.1a2 2 0 0 1 0 3.4L9 20.8a2 2 0 0 1-3-1.7Z"/>',
  keypad: Array.from(
    { length: 9 },
    (_, i) =>
      `<rect fill="currentColor" stroke="none" x="${3 + (i % 3) * 7}" y="${3 + Math.floor(i / 3) * 7}" width="4" height="4" rx="1.25"/>`,
  ).join(""),
  users:
    '<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1m0-15a3.5 3.5 0 0 1 0 6.5m2 3a5 5 0 0 1 4 5"/>',
  pad: '<path d="M7.5 5h9a4 4 0 0 1 4 3l2 8.5a3 3 0 0 1-5.3 2.4L14.5 16h-5l-2.7 2.9a3 3 0 0 1-5.3-2.4l2-8.5a4 4 0 0 1 4-3Z"/><path d="M6 10.5h4m-2-2v4m7-1.2h.2m2.3-2h.2"/>',
  left: '<path d="m14.5 6-6 6 6 6"/>',
  right: '<path d="m9.5 6 6 6-6 6"/>',
  heart:
    '<path d="M20.7 5.5c-2.3-2.5-6.5-2.1-8.7.7-2.2-2.8-6.4-3.2-8.7-.7C.2 9 .9 13.1 12 21 23.1 13.1 23.8 9 20.7 5.5Z"/>',
  cross: '<path d="m6 6 12 12M6 18 18 6"/>',
  tick: '<path d="m4 12 5 5L20 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bolt: '<path d="M14 2 3 14h8l-1 8 11-13h-8Z" fill="currentColor"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  bin: '<path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15M10 10v7m4-7v7"/>',
  pen: '<path d="m4 16 13-13a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1ZM15 5l4 4"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2"/>',
  link: '<path d="m10 13 4-4M7 10l-3 3a5 5 0 0 0 7 7l3-3m-4-10 3-3a5 5 0 0 1 7 7l-3 3"/>',
  cup: '<path d="M6 3h12v5a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 2v5m-5 2h10"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="5"/><path stroke-width="2.8" d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01"/>',
  back: '<path d="M5 5v5h5M5 10a8 8 0 1 1 0 6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
  medal: '<circle cx="12" cy="9" r="6.5"/><path d="m8 14-2 8 6-3 6 3-2-8"/>',
};
const icon = (name, size = 20) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${glyphs[name]}</svg>`;
const circle = (a, glyph, desc, extra = "") =>
  `<button type="button" class="circle" data-do="${a}" aria-label="${desc}" title="${desc}" ${extra}>${icon(glyph)}</button>`;
const art = (quiz) => {
  const cover = quiz.cover || packOf(quiz.id)?.cover;
  return assets + (cover ? "c-" + cover + ".webp?v=1" : quiz.art + ".webp");
};
const prefix = "smevaydessi.solo.";
function read(key, fallback, session = false) {
  try {
    return JSON.parse((session ? sessionStorage : localStorage).getItem(prefix + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
function save(key, val, session = false) {
  try {
    (session ? sessionStorage : localStorage).setItem(prefix + key, JSON.stringify(val));
    return true;
  } catch {
    toast("Stockage indisponible sur cet appareil.");
    return false;
  }
}
const countText = (n) => `${n} question${n === 1 ? "" : "s"}`;
function toast(message) {
  const box = $("#toast");
  box.textContent = message;
  box.classList.add("visible");
  clearTimeout(timer);
  timer = setTimeout(() => {
    box.classList.remove("visible");
    box.textContent = "";
  }, 3200);
}
function openModal(html, cls = "") {
  if (screen === "game") freezeClock();
  for (const player of $$("audio,video"))
    if (!player.paused) {
      player.pause();
      // Un enregistrement en cours reprendra à la fin de la pause (dismiss).
      if (run && player.matches("#attachment audio")) run.held = player;
    }
  modal.className = cls;
  modal.innerHTML = circle("dismiss", "cross", "Fermer") + html;
  passwordButtons();
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  ($("[autofocus]", modal) || $("button", modal))?.focus({ preventScroll: true });
}
function err(message) {
  const el = $("#error", modal);
  if (!el) return toast(message);
  el.textContent = message;
  el.scrollIntoView({ block: "nearest" });
  wobble(el);
}
function wobble(el) {
  if (!motion.matches)
    el.animate(
      [
        { transform: "translateX(-4px)" },
        { transform: "translateX(5px)" },
        { transform: "translateX(-3px)" },
        { transform: "translateX(0)" },
      ],
      { duration: 245 },
    );
}
function pop(kind = "tap") {
  if (!sound) return;
  try {
    audioCtx ??= new AudioContext();
    if (audioCtx.state !== "running") audioCtx.resume().catch(() => {});
    const [from, to, time] = {
      tap: [460, 290, 0.06],
      right: [540, 1060, 0.21],
      wrong: [206, 94, 0.25],
      tick: [780, 640, 0.09],
      end: [420, 1440, 0.32],
    }[kind];
    const osc = audioCtx.createOscillator(),
      gain = audioCtx.createGain(),
      now = audioCtx.currentTime;
    osc.frequency.setValueAtTime(from, now);
    osc.frequency.exponentialRampToValueAtTime(to, now + time);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.075, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + time);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + time + 0.02);
  } catch {
    /* Le quiz reste utilisable sans son. */
  }
}
function burst(x = innerWidth / 2, y = innerHeight * 0.45, n = 30) {
  if (motion.matches || run?.conf.effects === false || !Element.prototype.animate) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i"),
      a = Math.random() * 6.28,
      d = (0.25 + Math.random()) * Math.min(380, innerWidth / 2);
    s.style.cssText = `top:${y}px;left:${x}px;background:${["#ffbd68", "#ffdc91", "#fff2c7", "#99bbff", "#fff"][i % 5]}`;
    $("#effects").append(s);
    const dx = Math.cos(a) * d,
      dy = Math.sin(a) * d - 80;
    const fx = s.animate(
      [
        { transform: "scale(0)" },
        { transform: `translate(${dx * 0.65}px,${dy * 0.7}px) rotate(200deg)`, offset: 0.35 },
        { transform: `translate(${dx}px,${dy + 190}px) rotate(540deg)`, opacity: 0 },
      ],
      { duration: 650 + Math.random() * 560, easing: "ease-out" },
    );
    fx.onfinish = () => s.remove();
  }
}
function navbar(playing = false) {
  const nav = [
    ["home", "Accueil"],
    ["explore", "Quiz"],
    ["library", "Favoris"],
    ["history", "Historique"],
  ];
  header.innerHTML = `<div class="wrap bar">
    <button class="brand" data-do="${playing ? "quit" : "home"}" aria-label="Smevaydessi · ${playing ? "Quitter" : "Accueil"}"><img width="34" height="40" alt="" src="${assets}signe.svg?v=4"><span>Smevaydessi</span></button>
    ${playing ? "" : `<nav aria-label="Navigation principale">${nav.map(([a, t]) => `<button data-do="${a}" ${screen === a ? 'aria-current="page"' : ""}>${t}</button>`).join("")}</nav>`}
    <div class="row tools">${playing ? "" : peepoChip()}${circle("sound", sound ? "volume" : "muted", sound ? "Couper les effets sonores" : "Activer les effets sonores")}
      ${
        playing
          ? `${screen === "game" ? circle("pause-game", "pause", "Pause de la partie") : ""}<button class="btn small secondary" data-do="quit">${run?.preview ? icon("left", 18) + "Éditeur" : icon("cross", 18) + "Quitter"}</button>`
          : `<button class="btn small profile" data-do="account">${icon(owner ? "pen" : "user", 18)}<span>${owner ? "Mon espace" : "Connexion"}</span></button>${circle("menu", "menu", "Menu")}`
      }
    </div></div>`;
}
function page(next, contents, playing = false) {
  const inGame = (name) => name === "game" || name === "loading";
  if (header.childElementCount && !(inGame(next) && inGame(screen))) sweep();
  if (["game", "loading", "result"].includes(screen)) {
    clearInterval(clock);
    sketch = null;
    if (!(screen === "loading" && next === "game")) releaseMedia();
    if (!["game", "loading", "result"].includes(next)) run = null;
  }
  modal.close();
  modal.replaceChildren();
  stopVisit();
  document.body.dataset.screen = next;
  screen = next;
  navbar(playing);
  main.className = "wrap " + next;
  main.classList.toggle("no-effects", run?.conf.effects === false);
  if (!["game", "loading", "result"].includes(next)) scenery.stop();
  if (next !== "game") buddy.stop();
  closeTurn();
  main.innerHTML = contents;
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}
function card(q) {
  const liked = likes.includes(q.id),
    stars = q.builtin ? peepo.stars[q.n - 1] || 0 : 0;
  return `<article class="card ${stars === 3 ? "golden" : ""}" data-id="${q.id}">
    <button data-do="select" class="cover" aria-label="Jouer à ${esc(q.title)}">
      <div class="art"><img src="${art(q)}" alt="" width="570" height="426" draggable="false">${q.n > 11 && !stars ? '<b class="fresh">Nouveau</b>' : ""}</div>
      <h3>${esc(q.title)}</h3>
      ${q.about ? `<p class="about">${q.about}</p>` : ""}
      <div class="meta">${icon("layers", 16)}${countText(q.count)}<i></i>${q.builtin ? starRow(stars) : !q.published ? "Brouillon" : q.locked ? icon("lock", 15) + " Privé" : "Solo"}</div>
    </button>
    <button class="like" data-do="like" aria-label="Favori · ${esc(q.title)}" aria-pressed="${liked}">${icon("heart", 18)}</button>
    ${owner && !q.builtin ? `<div class="manage"><button data-do="edit">${icon("pen", 16)} Modifier</button>${circle("delete", "bin", "Supprimer")}</div>` : ""}
  </article>`;
}
function confirmBox(title, text, action, confirm) {
  openModal(`<h2 id="modal-title">${title}</h2><p>${text}</p><div class="editor-buttons"><button class="btn secondary" data-do="dismiss">Annuler</button>
    <button class="btn danger" data-do="${action}">${confirm}</button></div>`);
}
glyphs.lock = '<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M7 10V7a5 5 0 0 1 10 0v3m-5 5v2"/>';
glyphs.type = '<path d="M4 8V5h16v3m-8-3v14m-4 0h8"/>';
glyphs.choice =
  '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><path d="m14 17 2.5 2.5L22 14"/>';
glyphs.logout = '<path d="M10 4H4v16h6M9 12h12m-5-5 5 5-5 5"/>';
const endpoint = "/api/smevaydessi";
// La liste des quiz de Franck ne se demande que là où elle se montre, et au plus une fois par quart d’heure et par
// appareil. La copie gardée ici ne contient que ce que tout visiteur voit : ni brouillon, ni question, ni réponse.
const quarter = 15 * 60000;
const keptList = read("liste", null);
const soundCard = (q) =>
  /^[a-f0-9-]{36}$/.test(q?.id) && typeof q.title === "string" && Number.isInteger(q.art) && Number.isInteger(q.count);
let screen = "home",
  owner = false,
  quizzes = Array.isArray(keptList?.quizzes) ? keptList.quizzes.filter(soundCard) : [],
  // Quand la liste a été reçue, et quand elle a été demandée pour la dernière fois.
  listed = keptList?.t <= Date.now() ? keptList.t : 0,
  asked = 0,
  likes = read("likes", []),
  records = read("scores", []);
let busy = false,
  timer,
  audioCtx,
  sound = read("audio", true),
  problem = "",
  selected,
  afterLogin = "studio",
  pendingDelete;
const getQuiz = (id) => quizzes.find((q) => q.id === id) || packOf(id);
let activation = /^#creation=([\w-]{110})$/.exec(location.hash)?.[1] || "";
if (activation) history.replaceState(null, "", location.pathname + location.search);
async function api(action, fields = {}, upload, signal) {
  // Un morceau de média ne change jamais : demandé par GET, le navigateur le garde et ne le redemande pas.
  // again : le morceau gardé était mauvais, il faut le reprendre au serveur. Quiz à mot de passe : rien ne reste
  // sur l’appareil.
  const secret = run?.source.locked || draft?.locked;
  const piece = action === "media" && {
    url: `${endpoint}?media=${encodeURIComponent(fields.id)}&part=${fields.index}`,
    options: {
      signal,
      cache: secret ? "no-store" : fields.again ? "reload" : "default",
      headers: { "X-Ticket": fields.token || "" },
    },
  };
  const headers = upload
    ? { "Content-Type": "application/octet-stream", "X-Media-Id": fields.id, "X-Part": String(fields.index) }
    : { "Content-Type": "application/json" };
  // « Failed to fetch » sur Chrome, « Load failed » sur Safari : un seul message, en français.
  const cut = (e) => {
    throw e instanceof TypeError ? new Error("Vérifie ta connexion puis réessaie.") : e;
  };
  const r = await (
    piece
      ? fetch(piece.url, piece.options)
      : fetch(endpoint, {
          method: "POST",
          signal,
          ...(action === "list" && typeof AbortSignal.timeout === "function"
            ? { signal: AbortSignal.timeout(12000) }
            : {}),
          cache: "no-store",
          headers,
          body: upload || JSON.stringify({ action, ...fields }),
        })
  ).catch(cut);
  if (r.ok && piece) return r.blob().catch(cut);
  const data = await r.json().catch(() => ({ error: "Connexion au serveur impossible." }));
  if (!r.ok || data.error) {
    const error = new Error(data.error || "Réessaie dans un instant.");
    error.status = r.status;
    throw error;
  }
  return data;
}
async function working(task) {
  if (busy) return;
  busy = true;
  const container = modal.open ? modal : main;
  container.setAttribute("aria-busy", "true");
  try {
    await task();
  } catch (e) {
    const msg = e.message === "Failed to fetch" ? "Vérifie ta connexion puis réessaie." : e.message;
    if (modal.open) err(msg);
    else toast(msg);
  } finally {
    container.removeAttribute("aria-busy");
    busy = false;
  }
}
// Une copie de confort : si l’appareil refuse de l’écrire, rien n’est perdu.
function keep(key, val) {
  try {
    localStorage.setItem(prefix + key, JSON.stringify(val));
  } catch {}
}
function adopt(data) {
  owner = data.owner;
  quizzes = data.quizzes;
  problem = "";
  listed = Date.now();
  keep("liste", { t: listed, quizzes: quizzes.filter((q) => q.published) });
  // Un simple repère, sans aucun droit : au prochain chargement, la page demandera si l’espace créateur est ouvert.
  keep("espace", owner ? listed + 4 * 3600000 : 0);
}
let latestQuery = 0;
// wanted : le quiz d’un lien partagé, peut-être plus récent que la copie du serveur.
async function refresh(wanted) {
  const query = ++latestQuery;
  asked = Date.now();
  try {
    const data = await api("list", wanted ? { id: wanted } : {});
    if (query === latestQuery) adopt(data);
  } catch (e) {
    if (query === latestQuery)
      problem = e.name === "TimeoutError" ? "Le chargement des quiz a pris trop de temps." : e.message;
  }
}
// La liste va se montrer : la demander, sauf si elle est récente ou si on vient d’essayer.
async function wantList() {
  if (Date.now() - listed < quarter || Date.now() - asked < 60000) return;
  const before = JSON.stringify([owner, quizzes, problem]);
  await refresh();
  if (JSON.stringify([owner, quizzes, problem]) !== before) showList();
}
let listWatch;
function watchList() {
  listWatch?.disconnect();
  if (!window.IntersectionObserver) return wantList();
  listWatch = new IntersectionObserver(
    (seen) => {
      if (!seen.some((s) => s.isIntersecting)) return;
      listWatch.disconnect();
      wantList();
    },
    { rootMargin: "0px 0px 50% 0px" },
  );
  listWatch.observe($("#catalog"));
}
// La liste vient de changer : seul ce qui la montre est refait, sans toucher à la recherche en cours.
function showList() {
  if (screen === "home") {
    navbar();
    const box = $("#groups"),
      tall = box.offsetHeight;
    $("#catalog .trouble")?.remove();
    $("#catalog .awaiting")?.remove();
    $("#catalog > .strip").insertAdjacentHTML("afterend", troubleLine());
    box.insertAdjacentHTML("beforebegin", firstQuizCall());
    box.innerHTML = quizGroups(normal($("#catalog input").value));
    // Déjà plus bas dans les collections : elles restent sous les yeux.
    if (box.getBoundingClientRect().top < 0) scrollBy({ top: box.offsetHeight - tall, behavior: "instant" });
  } else if (modal.open) return;
  else if (screen === "library") library();
  else if (screen === "history" && !problem) historyPage();
}
const troubleLine = () =>
  problem ? `<p class="trouble" role="alert">${esc(problem)} <button data-do="refresh">Réessayer</button></p>` : "";
const firstQuizCall = () =>
  owner && !quizzes.some((q) => q.published)
    ? `<div class="awaiting">${piboPortrait}<div><h3>Aucun quiz publié pour l’instant</h3><p>Le colonel Pibo Razgema attend ton premier quiz.</p></div><button class="btn primary" data-do="create">${icon("plus", 21)}Créer un quiz</button></div>`
    : "";
function quizGroups(term = "") {
  const match = (q) => normal(q.title + " " + (q.about || "")).includes(term);
  const mine = quizzes.filter((q) => q.published && match(q)),
    // Les collections aux nouveaux jeux passent devant.
    built = [...packs].sort((a, b) => (b.n > 11) - (a.n > 11)).filter(match);
  const group = (title, side, list) =>
    list.length
      ? `<div class="strip group-title"><h3>${title}</h3>${side}</div><div class="grid">${list.map(card).join("")}</div>`
      : "";
  return (
    group("Les quiz de Franck", "", mine) +
      group(
        "Les collections",
        `<span class="star-total">${icon("star", 16)}${totalStars(peepo)} / ${packs.length * 3}</span>`,
        built,
      ) || '<p class="nothing">Aucun résultat.</p>'
  );
}
function home() {
  releaseMedia();
  page(
    "home",
    `<section class="journey" aria-label="Visite du château de Dasteorguaska">
    <div class="cinema">
      <div class="scene-slot" aria-hidden="true"></div>
      <div class="vignette" aria-hidden="true"></div>
      <div class="lead">
        <h1 aria-label="Smevaydessi"><button type="button" class="pp-open" data-do="peepo" aria-label="Ouvrir le vestiaire de Peepo"><img class="pibo-logo" src="/media/smevaydessi/pibo.svg?v=4" alt="" width="504" height="230"></button><span class="signature">Smevaydessi</span></h1>
        <div class="entrance"><button class="btn primary" data-do="explore">${icon("layers", 18)}Voir les quiz</button><button class="btn secondary" data-do="modes">${icon("pad", 20)}Modes de jeu</button></div>
        <button type="button" class="today-chip" data-do="daily"></button>
      </div>
      ${newYear() ? `<p class="greeting">${newYear()}</p>` : ""}
      <button type="button" class="hidden-seal" data-do="take-seal" aria-label="Un sceau d’or" hidden><i>${icon("seal", 25)}</i></button>
      <div class="stops" role="group" aria-label="Étapes de la visite">
        ${routeRooms.map((_, i) => `<button data-do="room" data-n="${i}" aria-label="${i + 1} · ${chapterName(i)}" ${!i ? 'aria-current="step"' : ""}><span>${chapterName(i)}</span></button>`).join("")}
      </div>
      <div class="hud">
        <div class="where"><div class="ordinal"><span class="step-index">01</span> / 06</div><div class="step-name">Dasteorguaska</div>${sealTally()}</div>
        <button data-do="next-room" class="down-cue"><span>Défiler pour entrer</span>${icon("down", 21)}</button>
        <div class="projection"><button type="button" class="climate-button" data-do="climate" aria-label="Heure et météo" title="Heure et météo"><span class="sky-symbol">${icon("clock", 18)}</span><time></time></button>${circle("tour-auto", "play", "Lancer la visite", 'aria-pressed="false"')}${circle("look", "frame", "Masquer l’interface", 'aria-pressed="false"')}</div>
      </div>
    </div>
  </section>
  <section id="catalog" class="wrap" tabindex="-1" aria-labelledby="list-title">
  </section>
  <section class="guide wrap">
    <button class="minor" data-do="pibo">${icon("info", 18)}Comment jouer ?</button>
    <button class="back-to-palace" data-do="home">${icon("down", 18)}Retour au château</button>
  </section>`,
  );
  mountVisit();
  updateCatalog();
  watchList();
}
function updateCatalog() {
  if (screen !== "home") return;
  const done = dailyDone();
  $(".today-chip").innerHTML =
    icon("calendar", 16) +
    `<span>Quiz du jour</span><b>${done ? done.marks.filter(Boolean).length + " / 8" : dailyStreak() ? icon("flame", 14) + dailyStreak() : "Nouveau"}</b>`;
  $("#catalog").innerHTML = `<div class="strip"><h2 id="list-title">Les quiz</h2>
      <div class="row">${circle("random", "dice", "Choisir un quiz au hasard")}<label class="search">${icon("search", 18)}<input type="search" placeholder="Rechercher" aria-label="Rechercher un quiz"></label></div>
    </div>
    ${troubleLine()}
    ${dailyCard()}
    ${endlessCard()}
    <button class="endless-card trunk-card" data-do="peepo" data-tab="style"><i>${piboPortrait}</i>
      <span><strong>Malle aux costumes</strong><small>${peepo.trunk.length} / ${costumeList.length} · un par quiz réussi</small></span>${icon("right", 22)}</button>
    <div class="reel"><div class="strip group-title"><h3>Les jeux</h3><span>${kindList().length} façons de jouer</span></div><div class="types" data-play>${kindTiles()}</div></div>
    ${firstQuizCall()}
    <div id="groups">${quizGroups()}</div>`;
  rise($$("#catalog .today-card, #catalog .endless-card, #catalog .card, .guide .types button"));
  $("#catalog input").oninput = (e) => {
    const term = normal(e.target.value);
    for (const el of $$("#catalog :is(.today-card, .endless-card, .reel)")) el.hidden = !!term;
    $("#groups").innerHTML = quizGroups(term);
  };
}
function library(studio = false) {
  if (studio && !owner) return signin();
  // Un favori inconnu est un quiz de Franck : sa liste est utile ici.
  const missing = !studio && likes.some((id) => !getQuiz(id));
  const list = studio ? quizzes : [...quizzes, ...packs].filter((q) => likes.includes(q.id));
  page(
    studio ? "studio" : "library",
    `<section class="block">
    <div class="strip"><h1>${studio ? "Mes quiz" : "Favoris"}</h1>${studio ? circle("logout", "logout", "Déconnexion") : ""}</div>
    ${missing ? troubleLine() : ""}
    ${studio ? `<button class="btn primary" data-do="create">${icon("plus")}Créer un quiz</button>` : ""}
    ${studio && read("draft", null) ? `<button class="btn secondary" style="margin:12px 0" data-do="resume-draft">${icon("back")}Reprendre le quiz en cours</button>` : ""}
    ${list.length ? `<div class="grid">${list.map(card).join("")}</div>` : `<div class="empty">${icon(studio ? "layers" : "heart", 44)}<h2>${studio ? "Aucun quiz créé" : "Aucun favori"}</h2><p>${studio ? "Tes brouillons et tes quiz publiés apparaîtront ici." : "Touche le cœur d’un quiz pour le retrouver ici."}</p></div>`}
    </section>`,
  );
  if (missing) wantList();
}
function historyPage() {
  page(
    "history",
    `<section class="block narrow"><div class="strip"><h1>Historique</h1>${records.length ? circle("clear", "bin", "Effacer les scores") : ""}</div>
    ${
      records.length
        ? records
            .map(
              (
                r,
              ) => `<button class="line" data-do="select" data-id="${r.id}" ${getQuiz(r.id) ? "" : "disabled"}><img src="${art(r)}" alt="">
    <span><strong>${esc(r.title)}</strong><small>${esc(modeInfo(r.mode).name)} · ${new Date(r.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</small></span><span class="right"><strong>${fmt.format(r.total)} pts</strong><small>${r.correct} / ${r.count}</small></span>${icon("right")}</button>`,
            )
            .join("")
        : `<div class="empty">${icon("history", 52)}<h2>Aucune partie terminée</h2><p>Ton premier score apparaîtra ici.</p></div>`
    }
    <p class="note">Les 20 derniers scores sont enregistrés sur cet appareil.</p>
    <button class="btn secondary" data-do="peepo" data-tab="data">${icon("download", 16)}Sauvegarder ma progression</button></section>`,
  );
  if (records.some((r) => !getQuiz(r.id))) wantList();
}
function signin(target = "studio") {
  afterLogin = target;
  openModal(`<h2 id="modal-title">Espace créateur</h2><p>${activation ? "Première connexion avec ton lien privé." : "Connecte-toi pour créer et modifier les quiz."}</p>
  <form id="login"><label class="field">Identifiant<input name="user" required autocapitalize="off" autocomplete="username" maxlength="64"></label>
  <label class="field">Mot de passe<input name="password" type="password" autocomplete="current-password" maxlength="160" required></label>
  <div id="error" role="alert"></div><button class="btn primary full">${icon("lock")}Se connecter</button></form>`);
}
function select(q) {
  if (!q) return toast("Ce quiz est indisponible.");
  if (q.daily) return dailyDialog();
  if (q.endless) return endlessDialog();
  selected = q;
  openModal(
    `<div class="quiz-heading"><img src="${art(q)}" alt=""><div><h2 id="modal-title">${esc(q.title)}</h2><small>${countText(q.count)} · ${q.builtin ? starRow(peepo.stars[q.n - 1] || 0, 15) : "Solo"}</small></div></div>
    ${q.about ? `<p>${q.about}</p>` : ""}
    <form id="start">${modePanel(q)}
    ${q.locked && !owner ? '<label class="field">Mot de passe du quiz<input type="password" name="password" required autocomplete="off" maxlength="160"></label>' : ""}
    <div id="error" role="alert"></div><button class="btn primary full">${icon("play")}Jouer en solo</button></form>
    ${q.published ? `<button class="minor" data-do="share">${icon("link")}Partager le lien</button>` : ""}`,
    "setup",
  );
}
function toggleLike(button, id) {
  const on = !likes.includes(id);
  likes = on ? [...likes, id] : likes.filter((i) => i !== id);
  save("likes", likes);
  button.setAttribute("aria-pressed", String(on));
  if (!motion.matches) button.animate([{ scale: 1 }, { scale: 1.24 }, { scale: 1 }], { duration: 280 });
  if (screen === "library") library();
}
