// Les lois du site sur la page des quiz. Cette page est servie sans React : ce fichier refait ici ce que font
// components/Protection.tsx, components/Bannissement.tsx et components/Vigie.tsx. Mêmes clés de stockage, mêmes
// seuils, mêmes causes, mêmes mots : une faute commencée sur le site continue ici, et l’inverse.
// Une seule différence, voulue : les bans sont définitifs, donc jouer n’est jamais une faute. Taper vite, glisser
// ou garder le doigt appuyé dans une question, sur un bouton ou sur la visite en 3D ne compte pas.

/* ---- Le ban gardé dans le navigateur : localStorage, et une copie dans IndexedDB ---- */
const banKey = "fjhc-ban",
  faultKey = "fjhc-vigie",
  banNumber = /^FJ-[A-HJ-NP-Z]{4}-[1-9][0-9]{0,2}$/;
function readBan() {
  try {
    const raw = localStorage.getItem(banKey);
    if (!raw) return null;
    // Ancien format : le numéro seul.
    if (banNumber.test(raw)) return { n: raw, c: "android", f: 0 };
    const ban = JSON.parse(raw);
    return banNumber.test(ban.n) ? ban : null;
  } catch {
    return null;
  }
}
// Ouvre la copie de secours, y fait une chose, puis la referme.
function spareBan(mode, job) {
  return new Promise((done) => {
    const ask = indexedDB.open("fjhc", 1);
    ask.onupgradeneeded = () => ask.result.createObjectStore("garde");
    ask.onerror = () => done(null);
    ask.onsuccess = () => {
      const store = ask.result;
      try {
        const deal = store.transaction("garde", mode),
          got = job(deal.objectStore("garde"));
        deal.oncomplete = () => done(got.result);
        deal.onabort = () => done(null);
      } catch {
        done(null);
      }
      // La base ne se ferme qu’une fois l’opération finie.
      store.close();
    };
  }).catch(() => null);
}
function keepBan(ban) {
  try {
    localStorage.setItem(banKey, JSON.stringify(ban));
  } catch {}
  spareBan("readwrite", (store) => store.put(ban, banKey));
}
// Un ban levé efface ses deux copies et les fautes déjà commises.
function forgetBan() {
  try {
    localStorage.removeItem(banKey);
    localStorage.removeItem(faultKey);
  } catch {}
  spareBan("readwrite", (store) => store.delete(banKey));
}
function banCookie(name, value) {
  const secure = location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${name}=${value}; path=/; max-age=${400 * 24 * 3600}; samesite=lax${secure}`;
}
// Vrai si le visiteur, banni mais sans son cookie, repart vers la page de ban.
function restoreBan(ban) {
  const cookies = document.cookie.split("; ");
  // Le cookie de grâce porte le numéro du dossier levé : sa vieille copie ne rebannit pas.
  if (cookies.includes("fjhc-gracie=" + ban.n)) {
    forgetBan();
    return false;
  }
  keepBan(ban);
  if (cookies.includes(banKey + "=" + ban.n)) return false;
  banCookie(banKey, ban.n);
  banCookie("fjhc-ban-cause", ban.c);
  location.replace("/banni");
  return true;
}

/* ---- Les fautes, gardées entre deux pages ---- */
// Pour chaque cause : le nombre de fautes qui bannit, dans une fenêtre de temps donnée.
const lawLimits = { suspect: [12, 60000], clics: [15, 30000], copie: [5, 600000] };
let lawSent = false;
function readFaults() {
  try {
    const kept = {};
    for (const [cause, times] of Object.entries(JSON.parse(localStorage.getItem(faultKey) ?? "{}")))
      if (Array.isArray(times)) kept[cause] = times.filter((t) => typeof t === "number").slice(-40);
    return kept;
  } catch {
    return {};
  }
}
const tellSite = (cause) =>
  fetch("/api/bannis/signaler", {
    method: "POST",
    credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ cause }),
  });
function reportLaw(cause) {
  if (lawSent) return;
  lawSent = true;
  tellSite(cause)
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => {
      if (d?.numero) keepBan({ n: d.numero, c: cause, f: d.fin ?? 0 });
      location.replace("/banni");
    })
    .catch(() => (lawSent = false));
}
function lawFault(cause) {
  const now = Date.now(),
    [most, span] = lawLimits[cause],
    faults = readFaults(),
    times = (faults[cause] ?? []).filter((t) => now - t <= span && t <= now);
  times.push(now);
  try {
    localStorage.setItem(faultKey, JSON.stringify({ ...faults, [cause]: times }));
  } catch {}
  const left = most - times.length;
  if (left <= 0) return reportLaw(cause);
  // L’œil prévient à la première faute de la visite, puis à la dernière chance.
  if (left === 1 || (times.length === 1 && firstWarning(cause))) warnPlayer(cause, left);
}
function firstWarning(cause) {
  try {
    const key = "fjhc-oeil-" + cause;
    if (sessionStorage.getItem(key)) return false;
    sessionStorage.setItem(key, "1");
  } catch {}
  return true;
}

/* ---- L’avertissement : la plaque de verre noir et son œil (l’œil « 8 bits », choisi pour le site) ---- */
const lawTexts = {
  suspect: ["Action interdite repérée.", "ACT"],
  clics: ["Tapes répétées repérées.", "TAP"],
  copie: ["Copie de texte repérée.", "CPY"],
};
const lawPixels = (list) => list.map(([x, y]) => `<rect x="${x}" y="${y}" width="4" height="4"/>`).join("");
// Le contour en amande, case par case : la demi-largeur de chaque rangée, du haut au milieu.
function lawEyeShape() {
  const cells = [
      [-40, -2],
      [36, -2],
    ],
    half = [12, 24, 32, 36];
  half.forEach((w, k) => {
    const before = k ? half[k - 1] : 0,
      gap = (3 - k) * 4;
    for (const y of gap ? [-2 - gap, gap - 2] : [-2])
      for (let x = -w; x < w; x += 4) if (!k || x < -before || x >= before) cells.push([x, y]);
  });
  return cells;
}
const lawEye = () => `<svg class="law-eye" viewBox="-60 -30 120 60" aria-hidden="true">
  <defs><clipPath id="law-lid"><rect x="-60" y="-2" width="120" height="4"/></clipPath></defs>
  <g clip-path="url(#law-lid)"><g fill="#f4f5f9">${lawPixels(lawEyeShape())}</g>
    <g class="law-pupil"><rect x="-8" y="-6" width="16" height="12" fill="#ff3b30"/><rect x="-8" y="-6" width="4" height="4" fill="#fff"/></g></g>
  <g class="law-shut" fill="#f4f5f9">${lawPixels(Array.from({ length: 19 }, (_, i) => [i * 4 - 38, -2]))}</g></svg>`;
let lawBox = null;
function warnPlayer(cause, left) {
  lawBox?.remove();
  const box = document.createElement("div"),
    last = left <= 1,
    still = motion.matches,
    [text, code] = lawTexts[cause];
  lawBox = box;
  box.className = "law-warning";
  // Une fenêtre ouverte cache le reste de la page : l’avertissement passe au-dessus d’elle.
  box.popover = "manual";
  box.innerHTML = `<div class="law-veil"></div>
    <div class="law-card ${last ? "last" : ""}" role="alert">${lawEye()}
      <b>${last ? "Dernier avertissement" : "Avertissement"}</b><p class="law-what">${text}</p>
      <p>${last ? "Encore une fois et l’accès au site vous sera retiré." : "Si cela continue, l’accès au site vous sera retiré."}</p>
      <em>ZCZC-AVT-${code}-${String(Math.max(0, left)).padStart(2, "0")}</em></div>`;
  // Sans cette couche (iPhone d’avant iOS 17), il se range dans la fenêtre ouverte.
  (modal.open && !box.showPopover ? modal : document.body).append(box);
  const card = $(".law-card", box),
    lid = $("clipPath rect", box),
    pupil = $(".law-pupil", box),
    shut = $(".law-shut", box),
    born = performance.now(),
    blinks = [1900, 3600 + Math.random() * 500];
  let closing = 0,
    over = false;
  const lift = () => {
    if (!box.showPopover) return;
    if (box.matches(":popover-open")) box.hidePopover();
    box.showPopover();
  };
  lift();
  const fold = () => (closing ||= performance.now());
  // Sous une fenêtre, la plaque se voit mais ne reçoit pas le doigt : on regarde donc où il tombe.
  const touched = (e) => {
    const r = card.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
    e.preventDefault();
    e.stopPropagation();
    fold();
  };
  addEventListener("click", touched, true);
  (function look(now) {
    const t = now - born;
    if (lawBox !== box || (closing && now - closing > 900)) {
      removeEventListener("click", touched, true);
      box.remove();
      if (lawBox === box) lawBox = null;
      return;
    }
    if (over !== modal.open) {
      over = modal.open;
      if (t > 500) box.classList.add("up");
      lift();
    }
    if (t > 5600) fold();
    // L’œil s’ouvre, cligne deux fois, puis se referme en un trait. La plaque repart un instant après.
    let open = still ? 1 : 1 - (1 - cap((t - 260) / 420)) ** 3;
    if (!still)
      for (const at of blinks) {
        const k = t - at;
        if (k > 0 && k < 90) open = Math.min(open, 1 - k / 90);
        else if (k >= 90 && k < 240) open = Math.min(open, (k - 90) / 150);
      }
    if (closing) open = Math.min(open, 1 - cap((now - closing) / 170));
    if (closing && now - closing > 520) box.classList.add("leaving");
    const h = Math.round(open * 4) * 4,
      beat = still ? 0 : t % 2600;
    lid.setAttribute("y", -h - 2);
    lid.setAttribute("height", 2 * h + 4);
    shut.style.opacity = h < 4 ? 1 : 0;
    pupil.setAttribute(
      "transform",
      `translate(${beat > 1200 && beat < 1700 ? -4 : beat > 1700 && beat < 2100 ? 4 : 0} 0)`,
    );
    requestAnimationFrame(look);
  })(born);
}

/* ---- Ce qui est interdit, et ce qui est du jeu ---- */
const lawField = (el) => !!el?.closest?.("input, textarea, select, [contenteditable]");
// Pendant une partie, toute la page est la zone de jeu, sauf les fenêtres. Ailleurs : la visite en 3D, les
// lecteurs, les tableaux de dessin et la scène de Peepo.
const lawPlay = (el) =>
  !!el?.closest?.(
    "#response, #feedback, .playfield, .kind, .walk, .journey, .viewer, .board, .media-player, .pp-stage, .pp-actor, canvas, video, audio, [data-play], [data-hold]",
  ) ||
  (["loading", "game", "result"].includes(screen) && !el?.closest?.("dialog"));
const lawButton = (el) =>
  !!el?.closest?.(
    "button, a, input, textarea, select, label, summary, [role], [data-do], [data-act], [contenteditable]",
  );
function watchLaws() {
  const fingers = new Map();
  let press = 0,
    lastTap = 0,
    lastTouch = 0,
    lastCopy = 0,
    lastPrint = 0;
  const copied = (e) => {
    if (lawField(e.target) || lawField(document.activeElement)) return;
    const now = Date.now();
    // Une même copie donne un raccourci puis un évènement : elle ne compte qu’une fois.
    if (now - lastCopy < 400) return;
    lastCopy = now;
    lawFault("copie");
  };
  for (const name of ["contextmenu", "copy", "cut", "dragstart", "selectstart"])
    document.addEventListener(name, (e) => {
      if (lawField(e.target)) return;
      e.preventDefault();
      if (name === "copy" || name === "cut") copied(e);
      // Le menu ouvert par un doigt resté appuyé sur un jeu n’est pas un clic droit.
      const finger = !!press || e.pointerType === "touch" || Date.now() - lastTouch < 800;
      if (name === "contextmenu" && !(finger && lawPlay(e.target))) lawFault("suspect");
      if (name === "dragstart" && !lawPlay(e.target)) lawFault("suspect");
    });
  document.addEventListener("keydown", (e) => {
    const key = (e.key || "").toLowerCase(),
      cmd = e.ctrlKey || e.metaKey,
      field = lawField(e.target);
    if (cmd && ["+", "=", "-", "0", "s", "u", "p"].includes(key)) e.preventDefault();
    if (cmd && ["a", "c"].includes(key) && !field) e.preventDefault();
    // Une touche gardée enfoncée se répète toute seule : c’est une seule faute.
    if (e.repeat) return;
    // Capture d’écran : Impr. écran, Cmd + Maj + 3 à 6 sur Mac, Win + Maj + S sur Windows.
    const shot = e.metaKey && e.shiftKey;
    if (
      e.key === "PrintScreen" ||
      (shot && (["3", "4", "5", "6", "#", "'", "(", "§"].includes(key) || /^Digit[3-6]$/.test(e.code))) ||
      (shot && key === "s" && !/Mac|iPhone|iPad/.test(navigator.platform))
    )
      return reportLaw("capture");
    if (cmd && !e.shiftKey && !e.altKey && (key === "c" || key === "x")) return copied(e);
    if (cmd && key === "p") lastPrint = Date.now();
    if (
      e.key === "F12" ||
      (cmd && e.shiftKey && ["i", "j", "c"].includes(key)) ||
      (cmd && e.altKey && ["i", "j", "c", "u"].includes(key)) ||
      (cmd && ["s", "u", "p"].includes(key))
    )
      lawFault("suspect");
  });
  document.addEventListener("keyup", (e) => {
    if (e.key === "PrintScreen") reportLaw("capture");
  });
  // Imprimer par le menu du navigateur. Le raccourci, lui, est déjà compté.
  addEventListener("beforeprint", () => {
    if (Date.now() - lastPrint > 1500) lawFault("suspect");
  });

  /* Les doigts. Seules deux tapes franches, au même rythme qu’un double-clic, sont une faute. */
  document.addEventListener(
    "touchstart",
    (e) => {
      lastTouch = Date.now();
      // Le début d’un appui d’un seul doigt ; un deuxième doigt en fait un autre geste.
      press = e.touches.length === 1 ? lastTouch : 0;
      if (press) fingers.clear();
      for (const t of e.changedTouches) fingers.set(t.identifier, [t.clientX, t.clientY]);
    },
    { passive: true },
  );
  const shifted = (t) => {
    const [x, y] = fingers.get(t.identifier) ?? [t.clientX, t.clientY];
    return Math.hypot(t.clientX - x, t.clientY - y);
  };
  document.addEventListener("touchcancel", () => (press = 0), { passive: true });
  document.addEventListener(
    "touchend",
    (e) => {
      lastTouch = Date.now();
      if (e.touches.length) return;
      const tap = press && lastTouch - press < 500 && shifted(e.changedTouches[0]) < 16;
      press = 0;
      if (!tap || lawPlay(e.target) || lawButton(e.target)) return (lastTap = 0);
      const twice = lastTouch - lastTap < 320;
      lastTap = lastTouch;
      if (!twice) return;
      if (e.cancelable) e.preventDefault();
      lawFault("clics");
    },
    { passive: false },
  );
  document.addEventListener("dblclick", (e) => {
    if (Date.now() - lastTouch > 700 && !lawPlay(e.target) && !lawButton(e.target)) lawFault("clics");
  });

  /* Pas de zoom. Safari ne tient pas compte de « user-scalable=no » : il faut l’arrêter à la main. */
  const stopZoom = (e) => e.preventDefault();
  document.addEventListener("gesturestart", stopZoom, { passive: false });
  document.addEventListener("gesturechange", stopZoom, { passive: false });
  document.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches.length < 2 || !e.cancelable) return;
      // Deux doigts qui bougent font un zoom. Un curseur ou un jeu à deux doigts garde tous ses gestes.
      const moving = Array.from(e.touches).filter((t) => shifted(t) > 2 && !t.target.closest?.("[data-hold], input"));
      if (moving.length > 1) e.preventDefault();
    },
    { passive: false },
  );
  addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey) e.preventDefault();
    },
    { passive: false },
  );
}

/* ---- « Changer de page : question perdue » ne doit pas punir celui qui réfléchit ---- */
// Sans geste, un iPhone s’éteint en trente secondes : la question serait perdue. Tant qu’une question est à
// l’écran, il reste allumé. Après cinq minutes sans un doigt posé, il peut s’éteindre comme d’habitude.
let awake = null,
  awakeAsked = false,
  awakeUntil = 0;
function stayAwake(touched) {
  if (touched) awakeUntil = Date.now() + 300000;
  // Un long enregistrement s’écoute sans toucher l’écran : il le garde allumé jusqu’au bout. (Le jeu de choix lit aussi
  // ce fichier : il n’a pas de partie en cours, donc pas de « run ».)
  const hearing = typeof run !== "undefined" && run?.listening && $("#attachment audio")?.paused === false,
    needed = ["loading", "game"].includes(screen) && !document.hidden && (hearing || Date.now() < awakeUntil);
  if (!needed) {
    awake?.release().catch(() => {});
    awake = null;
    return;
  }
  if (awake || awakeAsked || !navigator.wakeLock) return;
  awakeAsked = true;
  navigator.wakeLock
    .request("screen")
    .then((lock) => {
      awake = lock;
      lock.addEventListener("release", () => {
        if (awake === lock) awake = null;
      });
      stayAwake();
    })
    .catch(() => {})
    .finally(() => (awakeAsked = false));
}
document.addEventListener("click", () => stayAwake(true));
document.addEventListener("pointerup", () => stayAwake(true));
document.addEventListener("visibilitychange", () => stayAwake());
new MutationObserver(() => stayAwake()).observe(document.body, { attributeFilter: ["data-screen"] });
setInterval(stayAwake, 20000);

/* ---- Mise en route ---- */
(() => {
  const ban = readBan();
  if (ban && restoreBan(ban)) return;
  if (!ban)
    spareBan("readonly", (store) => store.get(banKey)).then((spare) => banNumber.test(spare?.n) && restoreBan(spare));
  // Un navigateur piloté par un programme passe dans l’ombre, une fois par visite.
  try {
    if (navigator.webdriver && !sessionStorage.getItem("fjhc-ombre")) {
      sessionStorage.setItem("fjhc-ombre", "1");
      tellSite("ombre").catch(() => {});
    }
  } catch {}
  // Le piège du site : un lien invisible, interdit aux robots par robots.txt.
  document.body.insertAdjacentHTML(
    "beforeend",
    '<a class="law-trap" href="/acces-reserve" rel="nofollow" tabindex="-1" aria-hidden="true">accès réservé</a>',
  );
  watchLaws();
})();
