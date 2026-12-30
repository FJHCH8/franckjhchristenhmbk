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
const art = (quiz) => assets + quiz.art + ".webp";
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
  modal.className = cls;
  modal.innerHTML = circle("dismiss", "cross", "Fermer") + html;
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
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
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
  if (motion.matches) return;
  for (let i = 0; i < n; i++) {
    const s = document.createElement("i"),
      a = Math.random() * 6.28,
      d = (0.25 + Math.random()) * Math.min(380, innerWidth / 2);
    s.style.cssText = `top:${y}px;left:${x}px;background:${["#b28bff", "#ffdb52", "#ff77ae", "#7de6ff", "#fff"][i % 5]}`;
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
    ["home", "home", "Accueil"],
    ["library", "heart", "Favoris"],
    ["history", "history", "Historique"],
  ];
  header.innerHTML = `<div class="wrap bar">
    <button class="brand" data-do="${playing ? "quit" : "home"}"><img width="34" height="40" alt="" src="${assets}signe.svg">Smevaydessi</button>
    ${playing ? "" : `<nav>${nav.map(([a, g, t]) => `<button data-do="${a}" ${screen === a ? 'aria-current="page"' : ""}>${icon(g, 18)}${t}</button>`).join("")}</nav>`}
    <div class="row tools">${circle("sound", sound ? "volume" : "muted", sound ? "Couper le son" : "Activer le son")}
      ${
        playing
          ? `<button class="btn small secondary" data-do="quit">${icon("cross", 18)}Quitter</button>`
          : `<button class="btn small white" data-do="account">${icon(owner ? "pen" : "lock", 18)}<span>${owner ? "Mon espace" : "Connexion"}</span></button>`
      }
    </div></div>`;
}
function page(next, contents, playing = false) {
  modal.close();
  modal.replaceChildren();
  screen = next;
  navbar(playing);
  main.className = "wrap " + next;
  main.innerHTML = contents;
  window.scrollTo(0, 0);
  main.focus({ preventScroll: true });
}
function card(q) {
  const liked = likes.includes(q.id);
  return `<article class="card" data-id="${q.id}">
    <button data-do="select" class="cover" aria-label="Jouer à ${esc(q.title)}">
      <div class="art"><img src="${art(q)}" alt="" width="570" height="426" draggable="false"></div>
      <h3>${esc(q.title)}</h3>
      <div class="meta">${icon("layers", 16)}${countText(q.count)}<i></i>${!q.published ? "Brouillon" : q.locked ? icon("lock", 15) + " Privé" : "Solo"}</div>
    </button>
    <button class="like" data-do="like" aria-label="Favori · ${esc(q.title)}" aria-pressed="${liked}">${icon("heart", 18)}</button>
    ${owner ? `<div class="manage"><button data-do="edit">${icon("pen", 16)} Modifier</button>${circle("delete", "bin", "Supprimer")}</div>` : ""}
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
let screen = "home",
  owner = false,
  quizzes = [],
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
const getQuiz = (id) => quizzes.find((q) => q.id === id);
const formats = [
  ["choice", "Choix multiple", "Sélectionne la bonne réponse parmi deux à quatre propositions."],
  ["type", "Réponse écrite", "Écris ta réponse au clavier. Les accents et les majuscules ne changent pas le résultat."],
  ["pen", "Dessin", "Dessine du bout du doigt, puis compare ton dessin au modèle ou aux consignes du créateur."],
];
let activation = /^#creation=([\w-]{110})$/.exec(location.hash)?.[1] || "";
if (activation) history.replaceState(null, "", location.pathname + location.search);
async function api(action, fields = {}, upload) {
  const headers = upload
    ? { "Content-Type": "application/octet-stream", "X-Media-Id": fields.id, "X-Part": String(fields.index) }
    : { "Content-Type": "application/json" };
  const r = await fetch(endpoint, {
    method: "POST",
    cache: "no-store",
    headers,
    body: upload || JSON.stringify({ action, ...fields }),
  });
  if (r.ok && action === "media") return r.blob();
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
function adopt(data) {
  owner = data.owner;
  quizzes = data.quizzes;
  problem = "";
}
async function refresh() {
  try {
    adopt(await api("list"));
  } catch (e) {
    problem = e.message;
  }
}
function home() {
  releaseMedia();
  const items = quizzes.filter((q) => q.published);
  page(
    "home",
    `<section class="hero">
    <div class="intro">
      <h1>Prêt à <span>jouer ?<svg viewBox="0 0 265 22" preserveAspectRatio="none" aria-hidden="true"><path d="M3 18Q118 -11 261 10Q133 2 6 21Z" fill="currentColor"/></svg></span></h1>
      <p>${items.length ? "Choisis un quiz et relève le défi du colonel Pibo Razgema en solo." : "Aucun quiz publié pour le moment. Le colonel Pibo Razgema t’attend pour la première partie."}</p>
      <div class="main-actions">
        ${
          items.length
            ? `<button class="btn primary" data-do="explore">${icon("play")}Jouer en solo</button>
        <button class="btn secondary" data-do="random">${icon("dice")}Au hasard</button>`
            : `<button class="btn primary" data-do="create">${icon("plus", 22)}Créer un quiz</button>
        <button class="btn secondary" data-do="refresh">${icon("back")}Actualiser</button>`
        }
      </div>
      ${problem ? `<p style="color:var(--bad);font-size:1rem" role="alert">${esc(problem)}</p>` : ""}
    </div>
    <div class="stage">
      <div class="sky" aria-hidden="true"><i></i><i></i><i></i></div>
      ${[
        [5, 63, 5],
        [42, 3, 4],
        [97, 48, 3],
        [85, 87, 6],
        [66, 96, 3],
        [28, 93, 4],
        [96, 13, 5],
        [13, 90, 3],
        [30, 4, 3],
        [1, 25, 4],
        [93, 70, 4],
        [86, 19, 6],
        [63, 6, 6],
        [15, 66, 8],
        [9, 39, 14],
        [25, 17, 17],
        [83, 62, 18],
      ]
        .map(([x, y, r], i) => `<b style="left:${x}%;top:${y}%;width:${r}px;animation-delay:-${i * 0.61}s"></b>`)
        .join("")}
      <button class="portrait" data-do="pibo" aria-label="Colonel Pibo Razgema"><img src="/media/obaytar-46-peepo.webp" width="192" height="180" alt="Colonel Pibo Razgema" fetchpriority="high"></button>
    </div>
  </section>
  ${items.length ? `<section id="catalog"><div class="strip"><h2>Les quiz</h2><label class="search">${icon("search", 18)}<input type="search" placeholder="Rechercher" aria-label="Rechercher un quiz"></label></div><div class="grid">${items.map(card).join("")}</div></section>` : ""}
  <section class="guide"><h2>Comment répondre ?</h2>
    <div class="types">${formats.map(([g, name, msg], i) => `<button data-do="format" data-n="${i}"><i>${icon(g, 32)}</i><strong>${name}</strong>${icon("right", 19)}</button>`).join("")}</div>
  </section>`,
  );
  if (items.length)
    $("#catalog input").oninput = (e) => {
      const term = e.target.value.toLocaleLowerCase("fr");
      $("#catalog .grid").innerHTML =
        items
          .filter((q) => q.title.toLocaleLowerCase("fr").includes(term))
          .map(card)
          .join("") || "<p>Aucun résultat.</p>";
    };
}
function library(studio = false) {
  if (studio && !owner) return signin();
  const list = studio ? quizzes : quizzes.filter((q) => likes.includes(q.id));
  page(
    studio ? "studio" : "library",
    `<section class="block">
    <div class="strip"><h1>${studio ? "Mes quiz" : "Favoris"}</h1>${studio ? circle("logout", "logout", "Déconnexion") : ""}</div>
    ${studio ? `<button class="btn primary" data-do="create">${icon("plus")}Créer un quiz</button>` : ""}
    ${list.length ? `<div class="grid">${list.map(card).join("")}</div>` : `<div class="empty">${icon(studio ? "layers" : "heart", 44)}<h2>${studio ? "Aucun quiz créé" : "Aucun favori"}</h2><p>${studio ? "Tes brouillons et tes quiz publiés apparaîtront ici." : "Touche le cœur d’un quiz pour le retrouver ici."}</p></div>`}
    </section>`,
  );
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
    <span><strong>${esc(r.title)}</strong><small>${new Date(r.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</small></span><span class="right"><strong>${r.total} pts</strong><small>${r.correct} / ${r.count}</small></span>${icon("right")}</button>`,
            )
            .join("")
        : `<div class="empty">${icon("history", 52)}<h2>Aucune partie terminée</h2><p>Ton premier score apparaîtra ici.</p></div>`
    }
    <p class="note">Les 20 derniers scores sont enregistrés sur cet appareil.</p></section>`,
  );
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
  selected = q;
  openModal(
    `<img class="banner" src="${art(q)}" alt=""><h2 id="modal-title">${esc(q.title)}</h2>
    <p>${countText(q.count)} · Solo</p>
    <form id="start">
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
