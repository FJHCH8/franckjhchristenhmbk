// Savoir : les questions où l’on choisit, relie, range et complète.
Object.assign(glyphs, {
  truth: '<path d="M9.500 3H20v18H9.500zM6 5.500 3 6.500l3.500 12M12.500 12.500l2 2 3.500-4.500"/>',
  pairs:
    '<path d="M3 4h5v5H3zM3 15h5v5H3zM16 4h5v5h-5zM16 15h5v5h-5zM8 6.500c6 0 2 11 8 11M8 17.500c2 0 2.600-1 3-2.500M16 6.500c-2 0-2.600 1-3 2.500"/>',
  groups: '<path d="M3 11h18l-2 10H5zM8 14.500v3M12 14.500v3M16 14.500v3M9 2.500h6v5H9z"/>',
  blanks: '<path d="M3 5h7M3 19h18M3 12h3M18 12h3M14 5h7"/><path d="M9 9.500h6v5H9z" fill="currentColor"/>',
  odd: '<path d="M3 3h6v6H3zM3 15h6v6H3zM15 15h6v6h-6z"/><path d="m18 1.800 4.200 4.200L18 10.200 13.800 6z" fill="currentColor"/>',
  equal: '<path d="M5 9h14M5 15h14"/>',
  versus: '<path d="M7 21V4M2.500 8.500 7 4l4.500 4.500M17 3v17M12.500 15.500 17 20l4.500-4.500"/>',
});

/* ---- Outils communs à ces types ---- */
const kwHues = ["#aecbff", "#ffd46b", "#ff9ad5", "#7fe3d4", "#c6a5ff", "#ffb27a"];
const kwSoft = (u) => 1 - (1 - u) ** 3;
// Le plus long mot règle la taille des lettres, pour qu’il ne soit jamais coupé. Au-delà de quinze lettres, on accepte un trait d’union.
const kwFit = (list) => {
  const sizes = list.flatMap((text) => text.split(/[\s-]+/)).map((word) => word.length);
  return Math.max(5, ...sizes.filter((size) => size < 16));
};
const kwVast = (text) => (/[^\s-]{16}/.test(text) ? "vast" : "");
// Un seul doigt à la fois : toucher, saisir, glisser, lâcher.
// « click » ne sert qu’au clavier et aux aides d’accès : deux touches rapides restent ainsi deux touches.
function kwFinger(t, selector, act) {
  const { host } = t;
  let held = null;
  const place = (x, y) => {
    held.x = x;
    held.y = y;
    held.dx = x + scrollX - held.x0;
    held.dy = y + scrollY - held.y0;
  };
  const speed = (now) => {
    const from = held.trail.find((p) => now - p.at < 90) || held.trail.at(-1),
      span = Math.max(16, now - from.at);
    held.vx = (held.x - from.x) / span;
    held.vy = (held.y - from.y) / span;
  };
  const letGo = () => {
    const was = held;
    held = null;
    if (was && !t.over) act.cancel?.(was.el);
  };
  t.free = letGo;
  host.addEventListener("pointerdown", (e) => {
    if (held && !e.isPrimary) return;
    letGo();
    const el = e.target.closest(selector);
    if (!el || !host.contains(el) || e.button || !t.live()) return;
    held = { el, id: e.pointerId, x0: e.clientX + scrollX, y0: e.clientY + scrollY, trail: [], moved: false };
    place(e.clientX, e.clientY);
    held.trail.push({ x: held.x, y: held.y, at: performance.now() });
    if (el.closest("[data-hold]")) el.setPointerCapture(e.pointerId);
  });
  host.addEventListener("pointermove", (e) => {
    if (e.pointerId !== held?.id) return;
    if (!t.live()) return letGo();
    place(e.clientX, e.clientY);
    held.trail.push({ x: held.x, y: held.y, at: performance.now() });
    if (held.trail.length > 8) held.trail.shift();
    if (held.fixed) return;
    if (!held.moved) {
      if (Math.hypot(held.dx, held.dy) < 8) return;
      if (!act.grab?.(held.el)) return void (held.fixed = true);
      held.moved = true;
    }
    act.drag(held.el, held);
  });
  host.addEventListener("pointerup", (e) => {
    if (e.pointerId !== held?.id) return;
    if (!t.live()) return letGo();
    place(e.clientX, e.clientY);
    speed(performance.now());
    const was = held,
      r = was.el.getBoundingClientRect();
    held = null;
    if (was.moved) act.drop(was.el, was);
    else if (was.x > r.left - 8 && was.x < r.right + 8 && was.y > r.top - 8 && was.y < r.bottom + 8) act.tap(was.el);
  });
  host.addEventListener("pointercancel", (e) => e.pointerId === held?.id && letGo());
  host.addEventListener("click", (e) => {
    const el = e.target.closest(selector);
    if (!e.detail && el && t.live()) act.tap(el);
  });
  t.frame((dt) => {
    if (!held?.moved || !act.scrolls) return;
    // Près du bord de l’écran, la page suit le doigt.
    const edge = held.y < 64 ? held.y - 64 : held.y > innerHeight - 64 ? held.y - innerHeight + 64 : 0;
    if (!edge || edge * held.dy < 0) return;
    const before = scrollY;
    scrollBy({ top: edge * dt * 0.011, behavior: "instant" });
    if (scrollY === before) return;
    place(held.x, held.y);
    act.drag(held.el, held);
  });
}
// Les touches du clavier, sans écouteur à retirer : elles vont au tour en cours.
document.addEventListener("keydown", (e) => {
  if (!turn?.keys || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !turn.live()) return;
  if (turn.keys(e.key)) e.preventDefault();
});
// Une fenêtre a coupé le geste (la pause, par exemple) : à sa fermeture, l’objet tenu revient à sa place.
document.addEventListener("close", () => turn?.free?.(), true);
// Des éléments changent de place dans la page : ils y glissent depuis l’ancienne.
function kwShift(list, change, t, { ms = 420, gap = 0 } = {}) {
  const middle = (el) => {
    const r = el.getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  };
  const before = list.map(middle),
    shown = list.map((el) => el.offsetWidth > 0);
  change();
  if (t.calm || !Element.prototype.animate) return;
  for (const el of list) for (const a of el.getAnimations()) a.cancel();
  const after = list.map(middle);
  list.forEach((el, i) => {
    const dx = before[i][0] - after[i][0],
      dy = before[i][1] - after[i][1];
    if (Math.abs(dx) + Math.abs(dy) < 1) return;
    el.style.zIndex = 6;
    // Un mot que la page corrigée avait replié n’a pas d’ancienne place : il monte sur la sienne.
    const from = shown[i] ? { transform: `translate(${dx}px,${dy}px)` } : { opacity: 0, transform: "translateY(10px)" };
    el.animate([from, { opacity: 1, transform: "none" }], {
      duration: ms,
      delay: i * gap,
      easing: "cubic-bezier(0.16,1,0.3,1)",
      fill: "backwards",
    }).onfinish = () => (el.style.zIndex = "");
  });
}
// La réponse est complète : trois notes, et le bouton Valider vient à l’écran s’il était plus bas.
function kwReady(t) {
  [12, 16, 19].forEach((step, i) => t.note(step, { gap: 0, level: 0.05, length: 0.3 + i * 0.1 }));
  $("#response > .check")?.scrollIntoView({ block: "nearest", behavior: t.calm ? "instant" : "smooth" });
}
const kwScale = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
const kwStep = (t, k) => t.note(kwScale[cap(k, 0, 10)], { level: 0.07, length: 0.24 });
const kwThud = (t) => t.note(-26, { type: "square", level: 0.05, length: 0.16 });

/* ---- Vrai ou faux ---- */
// Les figures des cartes : 16 × 16 points. Une ligne de 8 points est la moitié gauche d’un dessin symétrique.
const kwFigures = [
  {
    a: "#e2b64a",
    b: "#9c7427",
    c: "#ffe9a8",
    d: "#aecbff",
    map: "......../.......d/.......d/d......c/d.....ca/c.....ca/ac...caa/aac..caa/aaacaaaa/aaaaaaaa/aaaaaaad/baaaaaad/bbbbbbbb/cddcaddc/aaaaaaaa/bbbbbbbb",
  },
  {
    a: "#8ea3c9",
    b: "#566a92",
    c: "#dfeaff",
    d: "#ffd46b",
    map: "......../..cc..cc/..ac..ac/..aaaaaa/..bbbbbb/...caaaa/...caaad/...caaad/...caaad/...caaaa/...cabaa/...caaaa/...caaoo/...caooo/..ccaooo/..bbbooo",
  },
  {
    a: "#9db3dd",
    b: "#5b6e9a",
    c: "#f2f7ff",
    d: "#ffd46b",
    map: "..a...../..aa...a/..aaaaaa/..accaaa/.accccac/.acooccc/.acoocca/.accccad/..accaad/.baaaaaa/.bbacaca/.bbaacac/.bbacaca/..bbaaaa/...bbaaa/....dd..",
  },
  {
    a: "#ffcb55",
    b: "#d18f2c",
    c: "#fff0b8",
    d: "#ffcb55",
    map: ".......a/.a....../..a..aaa/....accc/...accca/...accaa/...caaaa/a..caaaa/a..caaaa/...aaaaa/...aaaab/....aabb/..a..bbb/.a....../......../.......a",
  },
  {
    a: "#5fae8b",
    b: "#2f6c56",
    c: "#b3ecd0",
    d: "#9c7427",
    map: ".......c/......ca/......ca/.....caa/....caab/......aa/.....caa/....caaa/...caaab/..caabbb/.....caa/...caaaa/..caaaab/.caabbbb/.......d/......dd",
  },
  {
    a: "#ffd46b",
    b: "#9c7427",
    c: "#dfeaff",
    d: "#e2b64a",
    map: "..dddddd/..bbbbbb/...c..../...c..../...caaaa/....caaa/.....caa/......ca/......ca/.....c.a/....c..a/...c...a/...c.aaa/...caaaa/..dddddd/..bbbbbb",
  },
  {
    a: "#f2f5fc",
    b: "#8ea3c9",
    c: "#ffffff",
    d: "#ff7f74",
    map: ".......d/......dd/.....ddd/.....bcy/.....bcy/....bbbb/.....aaa/.....aaa/.....ddd/.....ddd/....aaaa/....aaaa/....dddd/....dddd/...aaaaa/..bbbbbb",
  },
  {
    a: "#eef2fb",
    b: "#8ea3c9",
    c: "#ffffff",
    d: "#e2b64a",
    map: "......ab......../.....aaabb....../....aaaaabb...../...aaoaaabbb..../..aaaaaaabbb..../.aaaaaaaaabbb.../.aoaaaaaaabbb.../.aaaadaaaabbb.../..aaa.daaaabbb../......aaaaabbb../.....aaaaaabbb../....aaaaaaaabb../....aaaaaaaabb../...aaaaaaaaaab../...dddddddddddd./...dddddddddddd.",
  },
];
function kwFigure(canvas, figure) {
  const ctx = canvas.getContext("2d"),
    tones = { ...figure, o: "#0a0f1c", y: "#ffe28a" };
  figure.map.split("/").forEach((row, y) => {
    const line = row.length === 8 ? row + Array.from(row).reverse().join("") : row;
    Array.from(line).forEach((c, x) => {
      if (!tones[c]) return;
      ctx.fillStyle = tones[c];
      ctx.fillRect(x, y, 1, 1);
    });
  });
}
addKind("truth", {
  group: "Savoir",
  name: "Vrai ou faux",
  glyph: "truth",
  auto: true,
  rule: "Lis la phrase, puis envoie la carte à droite si elle est vraie, à gauche si elle est fausse. Les deux boutons font la même chose.",
  tip: () => "Envoie la carte du bon côté.",
  mount(host, q, t) {
    const figure = kwFigures[Math.floor(t.rand() * kwFigures.length)];
    host.innerHTML = `<div class="oath"><div class="oath-card oath-back"></div>
      <div class="oath-card oath-under"><b class="kw-stamp"></b><small></small></div>
      <div class="oath-card oath-top" data-hold><canvas width="16" height="16"></canvas><p><span>${icon("left", 18)}Faux</span><span>Vrai${icon("right", 18)}</span></p>
        <b class="kw-stamp no">Faux</b><b class="kw-stamp yes">Vrai</b></div></div>
      <div class="oath-sides"><button type="button" class="oath-side no" data-v="0">${icon("cross", 22)}Faux</button><button type="button" class="oath-side yes" data-v="1">${icon("tick", 22)}Vrai</button></div>`;
    kwFigure($("canvas", host), figure);
    const card = $(".oath-top", host),
      stamps = $$(".kw-stamp", card),
      sides = $$(".oath-side", host);
    let x = 0,
      held = false,
      touched = false,
      barred = null,
      near = -1;
    const reach = () => Math.min(104, host.clientWidth * 0.25);
    const lean = (to) => `translate(${to}px,${Math.abs(to) * 0.05}px) rotate(${cap(to * 0.05, -18, 18)}deg)`;
    const paint = () => {
      card.style.transform = lean(x);
      stamps.forEach((stamp, v) => {
        const k = cap(((v ? x : -x) - 14) / (reach() - 14));
        stamp.style.opacity = k;
        stamp.style.transform = `rotate(${v ? -13 : 13}deg) scale(${1.35 - 0.35 * k})`;
      });
      const side = Math.abs(x) < reach() ? -1 : Number(x > 0);
      if (side === near) return;
      near = side;
      sides.forEach((b, v) => b.classList.toggle("near", v === side));
      if (side >= 0) t.sound("tick");
    };
    const choose = (v) => v !== barred && t.submit(v);
    kwFinger(t, ".oath-top, .oath-side", {
      tap: (el) => el.dataset.v && choose(+el.dataset.v),
      grab: (el) => el === card && (held = touched = true),
      drag(el, f) {
        // La réponse déjà essayée résiste au doigt.
        x = barred !== null && f.dx > 0 === !!barred ? f.dx * 0.12 : f.dx;
        paint();
      },
      drop(el, f) {
        held = false;
        const flung = Math.abs(f.vx) > 0.5 && f.vx * x > 0 && Math.abs(x) > 24;
        if (Math.abs(x) >= reach() || flung) choose(Number(x > 0));
      },
      cancel: () => (held = false),
    });
    t.keys = (key) => {
      if (key === "ArrowLeft") choose(0);
      else if (key === "ArrowRight") choose(1);
      else return false;
      return true;
    };
    t.frame((dt, time) => {
      if (held) return;
      // Une fois, sans qu’on la touche, la carte montre qu’elle bouge des deux côtés.
      if (!touched && !t.calm && time > 1100 && time < 2900) {
        const u = (time - 1100) / 1800;
        x = Math.sin(u * Math.PI * 2) * 30 * Math.sin(u * Math.PI);
        return paint();
      }
      if (!x) return;
      x = t.calm || Math.abs(x) < 0.4 ? 0 : x * Math.exp(-dt / 70);
      paint();
    });
    t.words = {
      again(value) {
        x = 0;
        paint();
        if (value === null) return;
        barred = value;
        sides[value].disabled = true;
        sides[value].classList.add("wrong");
      },
      show(value, win) {
        const under = $(".oath-under", host),
          from = x;
        sides.forEach((b, v) => {
          b.disabled = true;
          b.classList.remove("near");
          b.classList.add(v === q.data.right ? (v === value ? "right" : "missed") : v === value ? "wrong" : "calm");
        });
        under.classList.add(win ? "right" : "wrong");
        const mark = $(".kw-stamp", under);
        mark.textContent = q.data.right ? "Vrai" : "Faux";
        $("small", under).textContent = value === null ? "Sans réponse" : "Tu as dit " + (value ? "vrai" : "faux");
        stamps.forEach((stamp, v) => (stamp.style.opacity = Number(v === value)));
        if (value !== null) stamps[value].style.transform = `rotate(${value ? -13 : 13}deg)`;
        const far = (innerWidth + card.offsetWidth) * 0.62 * (value ? 1 : -1);
        glide(
          360,
          (u) => {
            if (value === null) {
              card.style.transform = `translateY(${u * u * 70}px)`;
              card.style.opacity = 1 - u;
            } else card.style.transform = lean(from + (far - from) * u * (0.4 + 0.6 * u));
          },
          () => {
            card.style.display = "none";
            kwThud(t);
            glide(210, (u) => {
              mark.style.opacity = cap(u * 2);
              mark.style.transform = `rotate(-11deg) scale(${1.9 - 0.9 * kwSoft(u)})`;
            });
          },
        );
      },
    };
  },
  win: (q, value) => value !== null && value === q.data.right,
  solve: (q) => q.data.right,
  miss: (q) => 1 - q.data.right,
  given: (q, value) => (value === null ? "Aucune réponse" : value ? "Vrai" : "Faux"),
  expected: (q) => (q.data.right ? "Vrai" : "Faux"),
  retry: (q, value, t) => t.words.again(value),
  reveal: (q, value, win, t) => t.words.show(value, win),
  check: (q) => (q.data?.right === 0 || q.data?.right === 1 ? "" : "Indique si la phrase est vraie ou fausse."),
  demo(rand) {
    const [text, right, info] = drawLots(kwFacts, rand, 1)[0];
    return { text, info, data: { right } };
  },
});

/* ---- Plusieurs réponses ---- */
addKind("multi", {
  group: "Savoir",
  name: "Plusieurs réponses",
  glyph: "multi",
  extra: 5,
  rule: "Coche toutes les bonnes réponses, et seulement elles. À toi de trouver combien il y en a.",
  tip: () => "Coche toutes les bonnes réponses.",
  mount(host, q, t) {
    const picked = new Set(),
      barred = new Set(),
      { options } = q.data,
      order = drawLots(
        options.map((_, i) => i),
        t.rand,
      );
    // Des réponses courtes tiennent sur deux colonnes : tout se voit sans défiler.
    host.classList.toggle("duo", options.length > 4 && options.every((text) => text.length <= 11));
    host.innerHTML = order
      .map(
        (i, r) =>
          `<button type="button" class="tick-row ${kwVast(options[i])}" style="--i:${r}" data-i="${i}" aria-pressed="false"><b>${icon("tick", 20)}</b><span>${esc(unbroken(options[i]))}</span></button>`,
      )
      .join("");
    const rows = $$(".tick-row", host);
    const flip = (row) => {
      const i = +row.dataset.i;
      if (barred.has(i)) return;
      const on = !picked.delete(i);
      if (on) picked.add(i);
      row.setAttribute("aria-pressed", String(on));
      if (on) kwStep(t, picked.size - 1);
      else t.sound("tick");
      t.set([...picked], picked.size > 0);
    };
    kwFinger(t, ".tick-row", { tap: flip });
    t.keys = (key) => {
      const row = rows[key - 1];
      if (row) flip(row);
      return !!row;
    };
    t.words = {
      // Deuxième essai : les mauvaises cases se ferment, les bonnes restent cochées.
      again(value) {
        for (const row of rows) {
          const i = +row.dataset.i;
          if (!value?.includes(i) || q.data.rights.includes(i)) continue;
          picked.delete(i);
          barred.add(i);
          row.disabled = true;
          row.setAttribute("aria-pressed", "false");
          row.classList.add("wrong");
          $("b", row).innerHTML = icon("cross", 20);
        }
        t.set([...picked], picked.size > 0);
      },
    };
  },
  win: (q, value) => value?.length === q.data.rights.length && q.data.rights.every((i) => value.includes(i)),
  solve: (q) => q.data.rights.slice(),
  miss: (q) => [q.data.options.findIndex((_, i) => !q.data.rights.includes(i))],
  given: (q, value) => (value || []).map((i) => q.data.options[i]).join(", ") || "Aucune réponse",
  expected: (q) => q.data.rights.map((i) => q.data.options[i]).join(", "),
  retry: (q, value, t) => t.words.again(value),
  reveal(q, value) {
    for (const row of $$("#response .tick-row")) {
      const i = +row.dataset.i,
        right = q.data.rights.includes(i),
        mine = !!value?.includes(i);
      row.disabled = true;
      row.setAttribute("aria-pressed", String(mine));
      row.classList.remove("wrong");
      row.classList.add(right ? (mine ? "right" : "missed") : mine ? "wrong" : "calm");
      $("b", row).innerHTML = icon(mine && !right ? "cross" : "tick", 20);
    }
  },
  check(q) {
    const { options, rights } = q.data || {};
    if (!Array.isArray(options) || options.length < 3 || options.length > 8) return "Écris trois à huit réponses.";
    if (options.some((text) => !String(text).trim())) return "Une des réponses est vide.";
    if (new Set(options.map(normal)).size < options.length) return "Deux réponses sont identiques.";
    if (!rights?.length || rights.some((i) => !options[i])) return "Coche au moins une bonne réponse.";
    return rights.length >= options.length ? "Laisse au moins une mauvaise réponse." : "";
  },
  demo(rand) {
    const [text, good, bad, info] = drawLots(kwTicks, rand, 1)[0],
      total = 5 + Math.floor(rand() * 2),
      wins = drawLots(good, rand, cap(2 + Math.floor(rand() * 3), 2, Math.min(good.length, total - 1))),
      options = drawLots([...wins, ...drawLots(bad, rand, total - wins.length)], rand);
    return { text, info, data: { options, rights: options.flatMap((v, i) => (wins.includes(v) ? [i] : [])) } };
  },
});

/* ---- Paires ---- */
// Un fil torsadé, point par point, sur un canvas deux fois moins fin que l’écran.
function kwThread(ctx, a, b, hue, { sag = 0, part = 1, dash = false } = {}) {
  const steps = Math.max(6, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 + sag)),
    last = steps * part;
  for (const pass of [1, 0, 2]) {
    ctx.fillStyle = [hue, "#000b", "#0000004d"][pass];
    for (let s = 0; s <= last; s++) {
      if (dash ? pass === 2 || s % 8 > 4 : pass === 2 && s % 6 > 2) continue;
      const u = s / steps,
        x = (a[0] + (b[0] - a[0]) * u) / 2,
        y = (a[1] + (b[1] - a[1]) * u * u * (3 - 2 * u) + sag * 4 * u * (1 - u)) / 2;
      ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1 + (pass === 1 ? 1 : 0), 2, 2);
    }
  }
}
const kwTied = (q, value) =>
  value
    .map((r, l) => (r === null ? "" : q.data.pairs[l][0] + "\n" + q.data.pairs[r][1]))
    .sort()
    .join("\t");
addKind("pairs", {
  group: "Savoir",
  name: "Paires",
  glyph: "pairs",
  extra: 15,
  rule: "Relie chaque case à sa jumelle : tire un fil du doigt, ou touche l’une puis l’autre. Touche une case reliée pour la détacher. Sans jamais te corriger, tu gagnes un bonus.",
  tip: () => "Tire un fil entre les cases qui vont ensemble.",
  mount(host, q, t) {
    const list = q.data.pairs,
      all = list.map((_, i) => i),
      left = drawLots(all, t.rand);
    let right = drawLots(all, t.rand);
    // Jamais déjà en face : au plus une paire tombe sur la même ligne.
    for (let i = 0; i < 60 && right.filter((v, r) => v === left[r]).length > 1; i++) right = drawLots(all, t.rand);
    const cell = (side, i, r) =>
      `<button type="button" class="twin ${kwVast(list[i][side])}" data-hold data-side="${side}" data-i="${i}" style="grid-area:${r + 1}/${side * 2 + 1};--i:${r}"><span>${esc(unbroken(list[i][side]))}</span><i></i></button>`;
    host.style.setProperty("--n", kwFit(list.flat()));
    host.innerHTML = left.map((l, r) => cell(0, l, r) + cell(1, right[r], r)).join("") + "<canvas></canvas>";
    const canvas = $("canvas", host),
      ctx = canvas.getContext("2d"),
      cells = [0, 1].map((side) => all.map((i) => $(`[data-side="${side}"][data-i="${i}"]`, host))),
      links = all.map(() => null),
      hues = all.map(() => null),
      slack = all.map(() => 0),
      shift = all.map(() => 0);
    let pick = null,
      loose = [],
      finger = null,
      magnet = null,
      tries = 0,
      stale = true,
      grown = null;
    const sideOf = (el) => +el.dataset.side,
      indexOf = (el) => +el.dataset.i;
    const knob = (el) => {
      const side = sideOf(el);
      return [
        el.offsetLeft + (side ? 1 : el.offsetWidth - 1),
        el.offsetTop + el.offsetHeight / 2 + (side ? shift[indexOf(el)] : 0),
      ];
    };
    const freeHue = () => kwHues.find((hue) => !hues.includes(hue));
    const draw = () => {
      const w = Math.ceil(host.clientWidth / 2),
        h = Math.ceil(host.clientHeight / 2);
      if (canvas.width !== w || canvas.height !== h) [canvas.width, canvas.height] = [w, h];
      ctx.clearRect(0, 0, w, h);
      for (const end of loose) {
        ctx.globalAlpha = 1 - end.age;
        const fall = end.age * end.age * 90;
        kwThread(ctx, [end.a[0], end.a[1] + fall], [end.b[0], end.b[1] + fall], end.hue, { sag: 16 * end.age });
      }
      ctx.globalAlpha = 1;
      links.forEach((r, l) => {
        if (r === null) return;
        const late = grown && grown.late.has(l);
        if (late && !grown.part) return;
        kwThread(ctx, knob(cells[0][l]), knob(cells[1][r]), hues[l], {
          sag: grown ? 3 * grown.slack : 3 + 22 * slack[l],
          part: late ? grown.part : 1,
          dash: late,
        });
      });
      if (!pick) return;
      const from = knob(pick),
        dir = sideOf(pick) ? -1 : 1,
        to = magnet ? knob(magnet) : finger || [from[0] + dir * 15, from[1] + 13];
      kwThread(ctx, from, to, freeHue(), { sag: finger ? 10 : 7 });
      if (finger || magnet) {
        ctx.fillStyle = freeHue();
        ctx.fillRect(Math.round(to[0] / 2) - 4, Math.round(to[1] / 2) - 4, 8, 8);
        ctx.fillStyle = "#05070c";
        ctx.fillRect(Math.round(to[0] / 2) - 2, Math.round(to[1] / 2) - 2, 4, 4);
      }
    };
    const refresh = () => {
      for (const el of cells.flat()) {
        const i = indexOf(el),
          l = sideOf(el) ? links.indexOf(i) : i,
          tied = l >= 0 && links[l] !== null,
          other = tied && list[sideOf(el) ? l : links[l]][sideOf(el) ? 0 : 1];
        el.classList.toggle("tied", tied);
        el.classList.toggle("picked", el === pick);
        el.classList.toggle("near", el === magnet);
        el.style.setProperty("--c", tied ? hues[l] : freeHue() || kwHues[0]);
        el.setAttribute("aria-pressed", String(tied || el === pick));
        el.setAttribute("aria-label", list[i][sideOf(el)] + (tied ? ", relié à " + other : ""));
      }
      stale = true;
    };
    const cut = (l, drop = true) => {
      if (links[l] === null) return;
      if (drop) loose.push({ a: knob(cells[0][l]), b: knob(cells[1][links[l]]), hue: hues[l], age: 0 });
      links[l] = hues[l] = null;
    };
    const cutAt = (el, drop) => {
      const l = sideOf(el) ? links.indexOf(indexOf(el)) : indexOf(el);
      if (l < 0 || links[l] === null) return false;
      cut(l, drop);
      return true;
    };
    const tell = () =>
      t.set(
        links.slice(),
        links.every((r) => r !== null),
      );
    const tie = (one, two) => {
      cutAt(one);
      cutAt(two);
      const l = indexOf(sideOf(one) ? two : one);
      links[l] = indexOf(sideOf(one) ? one : two);
      hues[l] = freeHue();
      slack[l] = t.calm ? 0 : 1;
      tries++;
      t.bonus = Math.max(0, 200 - 50 * Math.max(0, tries - list.length));
      pick = magnet = finger = null;
      const done = links.filter((r) => r !== null).length;
      kwStep(t, done - 1);
      tell();
      refresh();
      if (done === list.length) kwReady(t);
    };
    // Le fil s’accroche à la case d’en face dès que le doigt arrive à sa hauteur.
    const facing = (el, f) =>
      cells[1 - sideOf(el)].find((other) => {
        const r = other.getBoundingClientRect();
        return f.y > r.top - 4 && f.y <= r.bottom + 4 && (sideOf(el) ? f.x < r.right + 14 : f.x > r.left - 14);
      }) || null;
    kwFinger(t, ".twin", {
      scrolls: true,
      tap(el) {
        if (pick && sideOf(pick) !== sideOf(el)) return tie(pick, el);
        const again = pick === el;
        if (cutAt(el)) tell();
        pick = again ? null : el;
        t.sound("tick");
        refresh();
      },
      grab(el) {
        if (cutAt(el, false)) tell();
        pick = el;
        t.sound("tick");
        refresh();
        return true;
      },
      drag(el, f) {
        const box = host.getBoundingClientRect(),
          was = magnet;
        finger = [f.x - box.left, f.y - box.top];
        magnet = facing(el, f);
        if (magnet !== was) refresh();
        stale = true;
      },
      drop(el) {
        finger = null;
        if (magnet) return tie(el, magnet);
        pick = null;
        refresh();
      },
      cancel() {
        pick = magnet = finger = null;
        refresh();
      },
    });
    t.frame((dt) => {
      slack.forEach((v, l) => {
        if (!v) return;
        slack[l] = v < 0.02 ? 0 : v * Math.exp(-dt / 110);
        stale = true;
      });
      if (loose.length) {
        for (const end of loose) end.age += dt / 420;
        loose = t.calm ? [] : loose.filter((end) => end.age < 1);
        stale = true;
      }
      if (!stale) return;
      stale = false;
      draw();
    });
    const watch = new ResizeObserver(() => (host.isConnected ? draw() : watch.disconnect()));
    watch.observe(host);
    refresh();
    const fine = (l) => links[l] !== null && list.some((p) => p[0] === list[l][0] && p[1] === list[links[l]][1]);
    t.words = {
      // Deuxième essai : les bons fils restent, les autres tombent.
      again() {
        all.forEach((l) => !fine(l) && cut(l));
        pick = null;
        tell();
        refresh();
      },
      show(value) {
        pick = magnet = finger = null;
        loose = [];
        all.forEach((l) => {
          links[l] = value ? value[l] : null;
          slack[l] = 0;
        });
        const good = new Set(all.filter(fine)),
          late = new Set(all.filter((l) => !good.has(l))),
          old = all.flatMap((l) =>
            late.has(l) && links[l] !== null
              ? [{ ends: [cells[0][l], cells[1][links[l]]], hue: "#ff9f95", age: 0 }]
              : [],
          );
        for (const l of good) hues[l] = "#a1f0c1";
        for (const l of late) {
          hues[l] = "#a1f0c1";
          links[l] = all.find(
            (r) => list[r][1] === list[l][1] && !all.some((k) => (good.has(k) || k < l) && links[k] === r),
          );
        }
        grown = { late, part: 0, slack: 1 };
        // La page se resserre pendant ce temps : places et distances se lisent à chaque image.
        const follow = () => {
          for (const end of old) [end.a, end.b] = end.ends.map(knob);
        };
        follow();
        loose = old;
        refresh();
        for (const l of all)
          for (const el of [cells[0][l], cells[1][links[l]]]) {
            el.classList.remove("tied");
            el.classList.add(good.has(l) ? "right" : "missed");
            $("i", el).innerHTML = icon("tick", 14);
          }
        // La colonne de droite glisse : chaque jumelle vient en face de la sienne.
        const wait = old.length ? 0.3 : 0.06;
        glide(
          old.length ? 1500 : 1100,
          (u) => {
            follow();
            for (const end of old) end.age = cap(u / wait);
            if (u >= wait) loose = [];
            const k = kwSoft(cap((u - wait) / 0.4)),
              away = all.map((l) => cells[0][l].offsetTop - cells[1][links[l]].offsetTop);
            all.forEach((l) => {
              shift[links[l]] = away[l] * k;
              cells[1][links[l]].style.transform = `translateY(${shift[links[l]]}px)`;
            });
            grown.slack = 1 - k;
            grown.part = kwSoft(cap((u - wait - 0.34) / (0.66 - wait)));
            draw();
          },
          () => {
            all.forEach((l) => {
              const el = cells[1][links[l]];
              el.style.transform = "";
              el.style.gridRow = cells[0][l].style.gridRow;
              shift[links[l]] = 0;
            });
            draw();
          },
        );
      },
    };
  },
  win: (q, value) =>
    Array.isArray(value) &&
    kwTied(q, value) ===
      kwTied(
        q,
        q.data.pairs.map((_, i) => i),
      ),
  solve: (q) => q.data.pairs.map((_, i) => i),
  miss(q) {
    const n = q.data.pairs.length,
      turnBy = (k) => q.data.pairs.map((_, i) => (i + k) % n);
    for (let k = 1; k < n; k++) if (!kinds.pairs.win(q, turnBy(k))) return turnBy(k);
    return null;
  },
  given: (q, value) =>
    (value || [])
      .map((r, l) => (r === null ? "" : `${q.data.pairs[l][0]} → ${q.data.pairs[r][1]}`))
      .filter(Boolean)
      .join(", ") || "Aucune réponse",
  expected: (q) => q.data.pairs.map(([a, b]) => `${a} → ${b}`).join(", "),
  retry: (q, value, t) => t.words.again(),
  reveal: (q, value, win, t) => t.words.show(value),
  check(q) {
    const list = q.data?.pairs;
    if (!Array.isArray(list) || list.length < 3 || list.length > 6) return "Écris trois à six paires.";
    if (list.some((p) => p?.length !== 2 || p.some((text) => !String(text).trim()))) return "Une paire est incomplète.";
    if (list.flat().some((text) => text.length > 60)) return "Un texte dépasse 60 caractères.";
    return new Set(list.map((p) => p.map(normal).join("\n"))).size < list.length ? "Deux paires sont identiques." : "";
  },
  demo(rand) {
    const theme = drawLots(kwCouples, rand, 1)[0];
    if (typeof theme === "function") return theme(rand);
    const [text, pool, info] = theme;
    return { text, info, data: { pairs: drawLots(pool, rand, 4 + Math.floor(rand() * 2)) } };
  },
});

/* ---- Paniers ---- */
addKind("groups", {
  group: "Savoir",
  name: "Paniers",
  glyph: "groups",
  extra: 15,
  rule: "Range chaque étiquette dans son panier : lance-la du doigt, ou touche le panier. Touche une étiquette rangée pour la reprendre. Sans jamais te corriger, tu gagnes un bonus.",
  tip: () => "Lance chaque étiquette dans le bon panier.",
  mount(host, q, t) {
    const { boxes, items } = q.data,
      order = drawLots(
        items.map((_, i) => i),
        t.rand,
      ),
      where = items.map(() => null);
    let moves = 0;
    host.innerHTML = `<div class="heap"><p class="heap-left" role="status"></p><div class="heap-stack">${order
      .map(
        (i) =>
          `<button type="button" class="slip ${items[i][0].length > 26 ? "long" : ""} ${kwVast(items[i][0])}" data-hold data-i="${i}"><span>${esc(unbroken(items[i][0]))}</span></button>`,
      )
      .join("")}</div></div>
      <div class="crates" style="--cols:${boxes.length};--n:${kwFit(items.map((item) => item[0]))};--m:${kwFit(boxes)}">${boxes
        .map(
          (name, b) =>
            `<section class="crate" data-b="${b}" style="--c:${kwHues[b]};--i:${b}"><button type="button" class="crate-name ${kwVast(name)}"><span>${esc(unbroken(name))}</span></button><div class="crate-in"></div></section>`,
        )
        .join("")}</div>`;
    const stack = $(".heap-stack", host),
      left = $(".heap-left", host),
      crates = $$(".crate", host),
      slips = items.map((_, i) => $(`.slip[data-i="${i}"]`, host));
    const refresh = () => {
      const rest = where.filter((b) => b === null).length;
      left.innerHTML = rest ? `Reste <b>${rest}</b>` : "Tout est rangé. Touche une étiquette pour la reprendre.";
      left.classList.toggle("empty", !rest);
      slips.forEach((slip, i) => {
        const top = slip === stack.lastElementChild;
        slip.tabIndex = where[i] !== null || top ? 0 : -1;
        slip.setAttribute("aria-hidden", String(where[i] === null && !top));
        slip.setAttribute("aria-label", items[i][0] + (where[i] === null ? "" : ", dans " + boxes[where[i]]));
      });
      t.set(where.slice(), !rest);
      return rest;
    };
    const put = (i, b) => {
      const slip = slips[i];
      kwShift(
        [slip],
        () => {
          slip.style.transform = "";
          slip.classList.remove("lifted");
          if (b === null) stack.append(slip);
          else if (slip.parentNode !== $(".crate-in", crates[b])) $(".crate-in", crates[b]).append(slip);
        },
        t,
      );
      if (where[i] === b) return;
      where[i] = b;
      if (b !== null) moves++;
      t.bonus = Math.max(0, 200 - 50 * Math.max(0, moves - items.length));
      if (b === null) t.sound("tick");
      else kwStep(t, where.filter((v) => v !== null).length - 1);
      if (!refresh()) kwReady(t);
    };
    const top = () => (stack.lastElementChild ? +stack.lastElementChild.dataset.i : -1);
    const send = (b) => top() >= 0 && crates[b] && put(top(), b);
    const light = (at) => crates.forEach((crate, b) => crate.classList.toggle("over", b === at));
    // Où va l’étiquette : là où est le doigt, ou là où son élan l’emporte.
    const aim = (f) => {
      const x = f.x + (f.vx || 0) * 150,
        y = f.y + (f.vy || 0) * 150,
        zone = crates[0].parentNode.getBoundingClientRect();
      if (y < zone.top - 24) return null;
      return crates.findIndex((crate) => {
        const r = crate.getBoundingClientRect();
        return x >= r.left - 5 && x <= r.right + 5;
      });
    };
    kwFinger(t, ".slip, .crate", {
      scrolls: true,
      tap(el) {
        if (el.dataset.b) return send(+el.dataset.b);
        if (el.parentNode !== stack) return put(+el.dataset.i, null);
        t.tip("Glisse-la vers un panier, ou touche le panier.");
      },
      grab(el) {
        if (el.dataset.b) return false;
        el.classList.add("lifted");
        for (const a of el.getAnimations()) a.cancel();
        t.sound("tick");
        return true;
      },
      drag(el, f) {
        el.style.transform = `translate(${f.dx}px,${f.dy}px) rotate(${cap(f.dx * 0.03, -7, 7)}deg)`;
        f.vx = f.vy = 0;
        light(aim(f));
      },
      drop(el, f) {
        light(-1);
        const i = +el.dataset.i,
          b = aim(f);
        put(i, b === -1 ? where[i] : b);
      },
      cancel(el) {
        light(-1);
        if (el.dataset.i) put(+el.dataset.i, where[+el.dataset.i]);
      },
    });
    t.keys = (key) => !!crates[key - 1] && (send(key - 1), true);
    refresh();
    const settle = (value) => {
      light(-1);
      slips.forEach((slip, i) => {
        const b = value?.[i] ?? null,
          home = b === null ? stack : $(".crate-in", crates[b]);
        for (const a of slip.getAnimations()) a.cancel();
        slip.style.transform = "";
        slip.classList.remove("lifted");
        where[i] = b;
        if (slip.parentNode !== home) home.append(slip);
      });
    };
    t.words = {
      // Deuxième essai : ce qui est bien rangé le reste, les autres étiquettes reviennent sur la pile.
      again(value) {
        const lost = slips.filter((_, i) => value?.[i] !== items[i][1]);
        slips.forEach((slip, i) => value?.[i] === items[i][1] && slip.classList.add("sure"));
        kwShift(
          lost,
          () =>
            lost.forEach((slip) => {
              where[+slip.dataset.i] = null;
              stack.append(slip);
            }),
          t,
          { gap: 40 },
        );
        refresh();
      },
      show(value, win) {
        settle(value);
        const good = items.filter(([, b], i) => where[i] === b).length,
          lost = slips.filter((_, i) => where[i] !== items[i][1]);
        left.classList.add("empty");
        left.innerHTML = `<b>${good} / ${items.length}</b> bien rangées`;
        slips.forEach((slip, i) => {
          const state = where[i] === items[i][1] ? "right" : where[i] === null ? "" : "wrong";
          if (state) {
            slip.classList.add(state);
            slip.insertAdjacentHTML("beforeend", icon(state === "right" ? "tick" : "cross", 14));
          }
        });
        if (win) return;
        glide(
          where.some((b) => b !== null) ? 750 : 250,
          () => {},
          () => {
            kwShift(
              lost,
              () =>
                lost.forEach((slip) => {
                  slip.classList.remove("wrong");
                  slip.classList.add("missed");
                  $("svg", slip)?.remove();
                  $(".crate-in", crates[items[+slip.dataset.i][1]]).append(slip);
                }),
              t,
              { ms: 620, gap: 70 },
            );
            // Les paniers s’agrandissent : la correction et son bouton restent à l’écran.
            if (innerHeight >= 460)
              $("#feedback:not(:empty)")?.scrollIntoView({ block: "nearest", behavior: t.calm ? "instant" : "smooth" });
          },
        );
      },
    };
  },
  win: (q, value) => Array.isArray(value) && q.data.items.every(([, b], i) => value[i] === b),
  solve: (q) => q.data.items.map(([, b]) => b),
  miss: (q) => q.data.items.map(([, b], i) => (i ? b : (b + 1) % q.data.boxes.length)),
  given: (q, value) =>
    q.data.boxes
      .map((name, b) => [name, q.data.items.filter((_, i) => value?.[i] === b).map((item) => item[0])])
      .filter(([, list]) => list.length)
      .map(([name, list]) => `${name}\u00a0: ${list.join(", ")}`)
      .join(" · ") || "Aucune réponse",
  expected: (q) => kinds.groups.given(q, kinds.groups.solve(q)),
  retry: (q, value, t) => t.words.again(value),
  reveal: (q, value, win, t) => t.words.show(value, win),
  check(q) {
    const { boxes, items } = q.data || {};
    if (!Array.isArray(boxes) || boxes.length < 2 || boxes.length > 3) return "Il faut deux ou trois paniers.";
    if (boxes.some((name) => !String(name).trim())) return "Donne un nom à chaque panier.";
    if (new Set(boxes.map(normal)).size < boxes.length) return "Deux paniers portent le même nom.";
    if (!Array.isArray(items) || items.length < 4 || items.length > 10) return "Écris quatre à dix étiquettes.";
    if (items.some((item) => !String(item?.[0] ?? "").trim())) return "Une étiquette est vide.";
    if (items.some((item) => !boxes[item[1]])) return "Une étiquette n’a pas de panier.";
    return boxes.some((_, b) => !items.some((item) => item[1] === b)) ? "Un panier reste vide." : "";
  },
  demo(rand) {
    const theme = drawLots(kwSorts, rand, 1)[0];
    if (typeof theme === "function") return theme(rand);
    const [text, boxes, pools, info] = theme,
      each = boxes.length === 3 ? 2 : 3,
      items = pools.flatMap((pool, b) => drawLots(pool, rand, each + Math.floor(rand() * 2)).map((name) => [name, b]));
    return { text, info, data: { boxes, items } };
  },
});

/* ---- Texte à trous ---- */
const kwSame = (a, b) => a?.toLowerCase() === b?.toLowerCase();
const kwHoles = (q) => Array.from(String(q.data?.phrase ?? "").matchAll(/\{([^{}]*)\}/g), (m) => m[1].trim());
addKind("blanks", {
  group: "Savoir",
  name: "Texte à trous",
  glyph: "blanks",
  extra: 12,
  rule: "Remplis les trous avec les bons mots : touche un mot, ou glisse-le à sa place. Touche un mot placé pour le reprendre. Il y a parfois des mots en trop. Sans jamais te corriger, tu gagnes un bonus.",
  tip: (q) => (kwHoles(q).length > 1 ? "Remets les mots à leur place." : "Trouve le mot qui manque."),
  mount(host, q, t) {
    const holes = kwHoles(q),
      bank = [...holes, ...(q.data.extras || []).map((word) => word.trim())],
      widest = bank.reduce((a, b) => (b.length > a.length ? b : a)),
      order = drawLots(
        bank.map((_, k) => k),
        t.rand,
      ),
      slots = holes.map(() => null);
    let aim = 0,
      moves = 0;
    // Un trou ne quitte ni son apostrophe ni sa ponctuation au bout de la ligne.
    const parts = unbroken(q.data.phrase.replace(/\{[^{}]*\}/g, "\u0001")).split(/( )/);
    let count = 0;
    host.style.setProperty(
      "--n",
      widest.length + Math.max(...parts.map((part) => (part.includes("\u0001") ? part.length - 1 : 0))),
    );
    const gap = () => `<span class="kw-gap" data-g="${count++}"><em aria-hidden="true">${esc(widest)}</em></span>`;
    const line = parts
      .map((part) =>
        part.includes("\u0001") ? `<span class="kw-tie">${esc(part).replace(/\u0001/g, gap)}</span>` : esc(part),
      )
      .join("");
    host.innerHTML = `<p class="kw-gaps ${q.data.phrase.length > 120 ? "long" : ""}">${line}</p><div class="kw-bank">${order
      .map(
        (k, r) =>
          `<span class="kw-nest" data-k="${k}" style="--i:${r}"><em aria-hidden="true">${esc(bank[k])}</em><button type="button" class="kw-word" data-hold data-k="${k}">${esc(bank[k])}</button></span>`,
      )
      .join("")}</div>`;
    const gaps = $$(".kw-gap", host),
      words = bank.map((_, k) => $(`.kw-word[data-k="${k}"]`, host)),
      nests = bank.map((_, k) => $(`.kw-nest[data-k="${k}"]`, host));
    const refresh = () => {
      const open = slots.indexOf(null);
      if (slots[aim] !== null || aim < 0) aim = open;
      gaps.forEach((el, i) => {
        el.classList.toggle("next", i === aim && open >= 0);
        el.classList.toggle("filled", slots[i] !== null);
      });
      t.set(
        slots.map((k) => (k === null ? null : bank[k])),
        open < 0,
      );
      return open < 0;
    };
    // Pose un mot dans un trou, ou le rend à la réserve (at = -1). Un trou occupé échange son mot.
    const put = (k, at) => {
      const from = slots.indexOf(k),
        other = at >= 0 && slots[at] !== k ? slots[at] : null,
        list = other === null ? [words[k]] : [words[k], words[other]];
      kwShift(
        list,
        () => {
          words[k].style.transform = "";
          words[k].classList.remove("lifted");
          if (from >= 0) slots[from] = null;
          if (other !== null) {
            if (from >= 0) slots[from] = other;
            (from >= 0 ? gaps[from] : nests[other]).append(words[other]);
          }
          if (at >= 0) slots[at] = k;
          (at >= 0 ? gaps[at] : nests[k]).append(words[k]);
        },
        t,
        { ms: 360 },
      );
      if (from === at) return;
      if (at >= 0) moves++;
      t.bonus = Math.max(0, 200 - 50 * Math.max(0, moves - holes.length));
      if (at >= 0) kwStep(t, slots.filter((v) => v !== null).length * 2 - 1);
      else t.sound("tick");
      if (refresh() && at >= 0) kwReady(t);
    };
    const nearest = (f) => {
      let best = -1,
        far = 30;
      gaps.forEach((el, i) => {
        const r = el.getBoundingClientRect(),
          d = Math.hypot(Math.max(r.left - f.x, 0, f.x - r.right), Math.max(r.top - f.y, 0, f.y - r.bottom));
        if (d < far) [best, far] = [i, d];
      });
      return best;
    };
    const light = (at) => gaps.forEach((el, i) => el.classList.toggle("over", i === at));
    kwFinger(t, ".kw-word, .kw-gap", {
      scrolls: true,
      tap(el) {
        if (el.dataset.g) {
          if (slots[+el.dataset.g] !== null) return;
          aim = +el.dataset.g;
          t.sound("tick");
          return refresh();
        }
        const k = +el.dataset.k;
        if (slots.includes(k)) return put(k, -1);
        if (slots.includes(null)) return put(k, aim);
        t.tip("Touche un mot déjà placé pour le reprendre.");
      },
      grab(el) {
        if (el.dataset.g) return false;
        for (const a of el.getAnimations()) a.cancel();
        el.classList.add("lifted");
        t.sound("tick");
        return true;
      },
      drag(el, f) {
        // Le mot passe au-dessus du doigt, pour rester lisible.
        el.style.transform = `translate(${f.dx}px,${f.dy - 14}px)`;
        light(nearest(f));
      },
      drop(el, f) {
        light(-1);
        put(+el.dataset.k, nearest(f));
      },
      cancel(el) {
        light(-1);
        if (el.dataset.k) put(+el.dataset.k, slots.indexOf(+el.dataset.k));
      },
    });
    t.keys = (key) => {
      const k = order[key - 1];
      if (k === undefined) return false;
      if (slots.includes(k)) put(k, -1);
      else if (slots.includes(null)) put(k, aim);
      return true;
    };
    refresh();
    t.words = {
      // Deuxième essai : les bons mots restent, les autres reviennent dans la réserve.
      again() {
        slots.forEach((k, i) => k !== null && !kwSame(bank[k], holes[i]) && put(k, -1));
        moves = holes.length;
        aim = slots.indexOf(null);
        refresh();
      },
      show(value) {
        light(-1);
        gaps.forEach((el) => el.classList.remove("next"));
        for (const el of words) {
          for (const a of el.getAnimations()) a.cancel();
          el.style.transform = "";
          el.classList.remove("lifted");
        }
        // On repart de la réponse donnée, même si elle n’est pas venue des doigts.
        const free = new Set(bank.keys()),
          take = (word) => {
            const k = Array.from(free).find((i) => kwSame(bank[i], word));
            free.delete(k);
            return k ?? null;
          };
        const placed = holes.map((_, i) =>
          value?.[i] && slots[i] !== null && bank[slots[i]] === value[i] ? slots[i] : null,
        );
        placed.forEach((k) => k !== null && free.delete(k));
        holes.forEach((_, i) => {
          if (placed[i] === null && value?.[i]) placed[i] = take(value[i]);
        });
        words.forEach((el, k) => {
          const i = placed.indexOf(k),
            home = i < 0 ? nests[k] : gaps[i];
          if (el.parentNode !== home) home.append(el);
        });
        const wrong = placed.filter((k, i) => k !== null && !kwSame(bank[k], holes[i]));
        placed.forEach((k, i) => k !== null && words[k].classList.add(kwSame(bank[k], holes[i]) ? "right" : "wrong"));
        words.forEach((el, k) => !placed.includes(k) && el.classList.add("calm"));
        const late = holes.flatMap((_, i) => (placed[i] !== null && kwSame(bank[placed[i]], holes[i]) ? [] : [i]));
        if (!late.length) return;
        // Un mot juste mais mal placé peut aller à sa vraie place : il compte parmi les mots libres.
        wrong.forEach((k) => free.add(k));
        glide(
          wrong.length ? 700 : 250,
          () => {},
          () => {
            const moves = late.map((i) => [take(holes[i]), i]),
              list = [...new Set([...wrong, ...moves.map(([k]) => k)])].map((k) => words[k]);
            kwShift(
              list,
              () => {
                wrong.forEach((k) => nests[k].append(words[k]));
                for (const [k, i] of moves) {
                  gaps[i].append(words[k]);
                  gaps[i].classList.add("filled");
                  words[k].classList.remove("calm", "wrong");
                  words[k].classList.add("missed");
                }
              },
              t,
              { ms: 600, gap: 90 },
            );
          },
        );
      },
    };
  },
  win: (q, value) => Array.isArray(value) && kwHoles(q).every((word, i) => kwSame(value[i], word)),
  solve: (q) => kwHoles(q),
  miss(q) {
    const holes = kwHoles(q),
      extra = (q.data.extras || []).find((word) => !kwSame(word.trim(), holes[0]));
    if (extra) return [extra.trim(), ...holes.slice(1)];
    const turned = [...holes.slice(1), holes[0]];
    return turned.every((word, i) => word === holes[i]) ? null : turned;
  },
  given: (q, value) => (value || []).filter(Boolean).join(", ") || "Aucune réponse",
  expected: (q) => q.data.phrase.replace(/[{}]/g, ""),
  retry: (q, value, t) => t.words.again(),
  reveal: (q, value, win, t) => t.words.show(value),
  check(q) {
    const phrase = String(q.data?.phrase ?? ""),
      holes = kwHoles(q),
      extras = q.data?.extras || [];
    if (!holes.length) return "Mets au moins un mot entre accolades, comme {ceci}.";
    if (/[{}]/.test(phrase.replace(/\{[^{}]*\}/g, ""))) return "Une accolade n’est pas fermée.";
    if (holes.length > 4) return "Quatre trous au maximum.";
    if (holes.some((word) => !word)) return "Un trou est vide.";
    if (holes.concat(extras).some((word) => word.length > 24)) return "Un mot dépasse 24 caractères.";
    if (!phrase.replace(/\{[^{}]*\}/g, "").trim()) return "Écris une phrase autour des trous.";
    if (extras.length > 4) return "Quatre mots en trop au maximum.";
    if (extras.some((word) => !String(word).trim())) return "Un des mots en trop est vide.";
    return new Set([...holes, ...extras.map((word) => word.trim())]).size < 2 ? "Ajoute au moins un mot en trop." : "";
  },
  demo(rand) {
    const [text, phrase, extras, info] = drawLots(kwPhrases, rand, 1)[0];
    return { text, info, data: { phrase, extras } };
  },
});

/* ---- L’intrus ---- */
addKind("odd", {
  group: "Savoir",
  name: "L’intrus",
  glyph: "odd",
  auto: true,
  rule: "Tous ont un point commun, sauf un. Trouve lequel et touche-le.",
  tip: () => "Touche celui qui n’a rien à faire là.",
  mount(host, q, t) {
    const { options } = q.data,
      order = drawLots(
        options.map((_, i) => i),
        t.rand,
      );
    host.style.setProperty("--n", kwFit(options.filter((text) => text.length < 19)));
    host.innerHTML = order
      .map(
        (i, r) =>
          `<button type="button" class="suspect ${options[i].length > 18 ? "long" : ""} ${kwVast(options[i])}" data-i="${i}" style="--i:${r}"><b>${r + 1}</b><span>${esc(unbroken(options[i]))}</span></button>`,
      )
      .join("");
    kwFinger(t, ".suspect:not(:disabled)", { tap: (el) => t.submit(+el.dataset.i) });
    t.keys = (key) => {
      const el = $$(".suspect", host)[key - 1];
      if (el && !el.disabled) t.submit(+el.dataset.i);
      return !!el;
    };
  },
  win: (q, value) => value === q.data.right,
  solve: (q) => q.data.right,
  miss: (q) => (q.data.right + 1) % q.data.options.length,
  given: (q, value) => q.data.options[value] ?? "Aucune réponse",
  expected: (q) => q.data.options[q.data.right],
  retry(q, value, t) {
    const el = $(`[data-i="${value}"]`, t.host);
    if (!el) return;
    el.disabled = true;
    el.classList.add("wrong");
    $("b", el).innerHTML = icon("cross", 16);
  },
  reveal(q, value, win, t) {
    const host = t.host,
      list = $$(".suspect", host),
      stranger = list.find((el) => +el.dataset.i === q.data.right);
    for (const el of list) {
      const mine = +el.dataset.i === value;
      el.disabled = true;
      el.classList.remove("wrong");
      el.classList.add(el === stranger ? (mine ? "right" : "missed") : "family");
      if (mine && !win) el.classList.add("wrong");
      if (mine || el === stranger) $("b", el).innerHTML = icon(el === stranger ? "tick" : "cross", 16);
      else $("b", el).textContent = "";
    }
    stranger.insertAdjacentHTML("beforeend", "<small>L’intrus</small>");
    // La famille se serre les coudes, l’intrus reste seul au bout.
    glide(
      win ? 200 : 420,
      () => {},
      () =>
        kwShift(
          list,
          () => {
            host.classList.add("sorted");
            host.append(stranger);
          },
          t,
          { ms: 620, gap: 30 },
        ),
    );
  },
  check(q) {
    const { options, right } = q.data || {};
    if (!Array.isArray(options) || options.length < 4 || options.length > 6) return "Écris quatre à six propositions.";
    if (options.some((text) => !String(text).trim())) return "Une des propositions est vide.";
    if (new Set(options.map(normal)).size < options.length) return "Deux propositions sont identiques.";
    return options[right] === undefined ? "Indique quel est l’intrus." : "";
  },
  demo(rand) {
    const [family, strangers, info] = drawLots(kwStrangers, rand, 1)[0],
      [stranger, why] = drawLots(strangers, rand, 1)[0],
      options = drawLots([...drawLots(family, rand, 3 + Math.floor(rand() * 3)), stranger], rand);
    return {
      text: drawLots(["Trouve l’intrus.", "Lequel n’a rien à faire là ?", "Qui n’est pas de la famille ?"], rand, 1)[0],
      info: `${info} ${why}`,
      data: { options, right: options.indexOf(stranger) },
    };
  },
});

/* ---- Plus ou moins ---- */
// Une liste d’années s’écrit sans espace : 1789, et non 1 789.
function kwAmount(q, n) {
  const { items, unit } = q.data,
    years = !unit && items.every(([, v]) => Number.isInteger(v) && v >= 1000 && v <= 2100);
  return (years ? String(Math.round(n)) : fmt.format(n)).replace("-", "−") + (unit ? "\u00a0" + unit : "");
}
const kwGaps = (q, order) => order.slice(1).map((i, k) => Math.sign(q.data.items[i][1] - q.data.items[order[k]][1]));
addKind("versus", {
  group: "Savoir",
  name: "Plus ou moins",
  glyph: "versus",
  extra: 12,
  auto: true,
  rule: "Le premier nombre est connu. Pour chaque suivant, dis si c’est plus ou moins. Une seule erreur et la chaîne casse. En cas d’égalité, les deux réponses sont justes.",
  tip: () => "Plus ou moins que le nombre du dessus ?",
  mount(host, q, t) {
    const { items } = q.data;
    // Au deuxième essai, la chaîne repart dans un autre ordre.
    if (run?.secondTry) t.rand();
    const order = drawLots(
        items.map((_, i) => i),
        t.rand,
      ),
      amount = (i) => items[i][1],
      digits = Math.min(3, Math.max(...items.map(([, v]) => (String(v).split(".")[1] || "").length))),
      floor = Math.min(0, ...items.map(([, v]) => v)),
      picks = [];
    let busy = false,
      roll = null;
    const rung = (i, known) =>
      `<article class="rung ${known ? "known" : ""}" data-i="${i}"><span>${esc(unbroken(items[i][0]))}</span><strong>${known ? esc(kwAmount(q, amount(i))) : "?"}</strong><i></i></article>`;
    host.innerHTML = `<ol class="kw-chain" aria-hidden="true">${order.map((_, k) => `<li class="${k ? "" : "on"}"></li>`).join("")}</ol>
      <div class="kw-ladder">${rung(order[0], true)}${rung(order[1], false)}</div>
      <div class="kw-ladder-keys"><button type="button" class="less" data-v="-1">${icon("downArrow", 24)}Moins</button><button type="button" class="more" data-v="1">${icon("upArrow", 24)}Plus</button></div>`;
    const ladder = $(".kw-ladder", host),
      dots = $$(".kw-chain li", host),
      keys = $$(".kw-ladder-keys button", host);
    const bars = (a, b) => {
      const top = Math.max(a, b) - floor || 1,
        [one, two] = $$(".rung", ladder);
      $("i", one).style.transform = `scaleX(${cap((a - floor) / top, 0.012)})`;
      $("i", two).style.transform = `scaleX(${b === floor && !roll ? 0 : cap((b - floor) / top, 0.012)})`;
    };
    bars(amount(order[0]), floor);
    const next = () => {
      const [old, now] = $$(".rung", ladder),
        k = picks.length + 1;
      // L’ancien nombre monte et s’efface, le nouveau prend sa place, le suivant arrive.
      kwShift(
        [now],
        () => {
          old.remove();
          now.classList.remove("right");
          now.classList.add("known");
          ladder.insertAdjacentHTML("beforeend", rung(order[k], false));
        },
        t,
        { ms: 480 },
      );
      bars(amount(order[k - 1]), floor);
      for (const b of keys) b.disabled = false;
      busy = false;
    };
    const choose = (v) => {
      if (busy || !t.live()) return;
      busy = true;
      picks.push(v);
      const k = picks.length,
        el = $$(".rung", ladder)[1];
      for (const b of keys) {
        b.disabled = true;
        b.classList.toggle("picked", +b.dataset.v === v);
      }
      t.sound("tap");
      roll = { el, label: $("strong", el), from: amount(order[k - 1]), to: amount(order[k]), at: 0, beat: 0, v };
      el.classList.add("rolling");
    };
    const land = () => {
      const { el, label, from, to, v } = roll,
        good = to === from || Math.sign(to - from) === v,
        k = picks.length;
      label.textContent = kwAmount(q, to);
      bars(from, to);
      roll = null;
      el.classList.remove("rolling");
      el.classList.add(good ? "right" : "wrong");
      dots[k].classList.add(good ? "on" : "off");
      if (good && to === from) t.tip("Égalité ! Les deux réponses étaient justes.");
      const done = () => t.submit({ order: order.slice(), picks: picks.slice() });
      if (!good || k === order.length - 1) return t.after(good ? 120 : 260, done);
      kwStep(t, k + 1);
      t.after(560, () => {
        for (const b of keys) b.classList.remove("picked");
        next();
      });
    };
    t.frame((dt) => {
      if (!busy) return;
      // Le nombre défile : le chrono attend, ce temps n’appartient pas au joueur.
      if (run.tick != null) run.tick = performance.now();
      if (!roll) return;
      roll.at += dt;
      const u = cap(roll.at / (t.calm ? 1 : 950)),
        now = roll.from + (roll.to - roll.from) * (1 - (1 - u) ** 2.6);
      if (u === 1) return land();
      roll.label.textContent = kwAmount(q, +now.toFixed(digits));
      bars(roll.from, now);
      if (roll.at < roll.beat) return;
      roll.beat = roll.at + 70 + 90 * u;
      t.note((roll.to >= roll.from ? 12 : -12) * u, { level: 0.03, length: 0.07, type: "square" });
    });
    kwFinger(t, ".kw-ladder-keys button:not(:disabled)", { tap: (el) => choose(+el.dataset.v) });
    t.keys = (key) => {
      if (key === "ArrowUp" || key === "+") choose(1);
      else if (key === "ArrowDown" || key === "-") choose(-1);
      else return false;
      return true;
    };
    t.words = { order };
  },
  win: (q, value) =>
    !!value &&
    value.picks.length === value.order.length - 1 &&
    kwGaps(q, value.order).every((gap, k) => !gap || gap === value.picks[k]),
  solve(q) {
    const order = q.data.items.map((_, i) => i);
    return { order, picks: kwGaps(q, order).map((gap) => gap || 1) };
  },
  miss(q) {
    const order = q.data.items.map((_, i) => i),
      gaps = kwGaps(q, order),
      at = gaps.findIndex(Boolean);
    return at < 0 ? null : { order, picks: [...gaps.slice(0, at).map(() => 1), -gaps[at]] };
  },
  given: (q, value) =>
    value?.picks
      .map((v, k) => `${q.data.items[value.order[k + 1]][0]}\u00a0: ${v > 0 ? "plus" : "moins"}`)
      .join(", ") || "Aucune réponse",
  expected(q) {
    const list = q.data.items.slice().sort((a, b) => a[1] - b[1]);
    return list.map(([name, v]) => `${name} (${kwAmount(q, v)})`).join(", ");
  },
  // Toute la chaîne en barres : on voit d’un coup d’œil où elle a cassé.
  reveal(q, value, win, t) {
    const { items } = q.data,
      order = value?.order || t.words.order,
      gaps = kwGaps(q, order),
      low = Math.min(0, ...items.map(([, v]) => v)),
      high = Math.max(...items.map(([, v]) => v));
    t.host.innerHTML = `<ol class="kw-chain-list">${order
      .map((i, k) => {
        const pick = value?.picks[k - 1],
          state = !k ? "" : pick === undefined ? "calm" : !gaps[k - 1] || gaps[k - 1] === pick ? "right" : "wrong",
          mark = !k ? "" : ["downArrow", "equal", "upArrow"][gaps[k - 1] + 1],
          words = unbroken(items[i][0]).replace(/-/g, "- ").split(" ");
        return `<li class="${state}" style="--i:${k}"><b>${mark ? icon(mark, 18) : ""}</b><span style="--n:${Math.max(...words.map((word) => word.length))}">${esc(unbroken(items[i][0]))}</span><strong>${esc(kwAmount(q, items[i][1]))}</strong><i style="--w:${cap((items[i][1] - low) / (high - low || 1), 0.008)}"></i></li>`;
      })
      .join("")}</ol>`;
  },
  check(q) {
    const list = q.data?.items;
    if (!Array.isArray(list) || list.length < 3 || list.length > 6) return "Écris trois à six éléments.";
    if (list.some((item) => !String(item?.[0] ?? "").trim())) return "Un élément n’a pas de nom.";
    if (list.some((item) => typeof item[1] !== "number" || !Number.isFinite(item[1])))
      return "Un élément n’a pas de nombre.";
    return new Set(list.map((item) => item[1])).size < 2 ? "Tous les nombres sont identiques." : "";
  },
  demo(rand) {
    const theme = drawLots(kwChains, rand, 1)[0];
    if (typeof theme === "function") return theme(rand);
    const [text, unit, pool, info] = theme;
    return { text, info, data: { items: drawLots(pool, rand, 4 + Math.floor(rand() * 2)), unit } };
  },
});

/* ---- Les exemples du bouton « Essayer » ---- */
// [phrase, 1 si elle est vraie, explication]
const kwFacts = [
  [
    "La tour Eiffel a été construite pour l’Exposition universelle de 1889.",
    1,
    "Elle devait être démontée au bout de vingt ans.",
  ],
  ["Les araignées sont des insectes.", 0, "Elles ont huit pattes : ce sont des arachnides. Un insecte en a six."],
  ["La baleine bleue est un poisson.", 0, "C’est un mammifère : elle respire de l’air et allaite son petit."],
  ["Sydney est la capitale de l’Australie.", 0, "La capitale est Canberra."],
  ["En haute montagne, l’eau bout à moins de 100 °C.", 1, "L’air y appuie moins fort sur l’eau."],
  [
    "Sur une feuille plate, un triangle peut avoir deux angles droits.",
    0,
    "Ses trois angles font 180° en tout : il ne resterait rien pour le troisième.",
  ],
  ["Les chauves-souris sont des oiseaux.", 0, "Ce sont des mammifères, les seuls qui volent vraiment."],
  ["Le Groenland fait partie du royaume du Danemark.", 1, "C’est un territoire autonome du royaume."],
  ["Napoléon Bonaparte est né en Corse.", 1, "Il est né à Ajaccio, le 15 août 1769."],
  ["La Joconde est exposée au musée d’Orsay.", 0, "Elle se trouve au Louvre."],
  ["Le Danube se jette dans la mer Noire.", 1, "Il y arrive par un grand delta, surtout en Roumanie."],
  ["Un manchot sait voler.", 0, "C’est le pingouin qui vole. Le manchot, lui, nage."],
  ["Zéro est un nombre pair.", 1, "Il se divise par deux sans reste."],
  [
    "On voit la Grande Muraille de Chine à l’œil nu depuis la Lune.",
    0,
    "Elle est bien trop étroite pour être vue d’aussi loin.",
  ],
  ["Le sang de la pieuvre est bleu.", 1, "Il transporte l’oxygène avec du cuivre, et non avec du fer."],
  [
    "La Terre est la plus grande planète du système solaire.",
    0,
    "C’est Jupiter, environ onze fois plus large que la Terre.",
  ],
  ["Un violon a quatre cordes.", 1, "Sol, ré, la et mi."],
  ["Un octogone a dix côtés.", 0, "Il en a huit. Celui qui en a dix s’appelle un décagone."],
  ["Le son va plus vite que la lumière.", 0, "C’est pour cela que l’on voit l’éclair avant d’entendre le tonnerre."],
  ["La Norvège a une frontière avec la Russie.", 1, "Les deux pays se touchent tout au nord."],
  ["Pour un botaniste, la tomate est un fruit.", 1, "Elle vient d’une fleur et contient les graines de la plante."],
  ["Le cœur humain a trois cavités.", 0, "Il en a quatre : deux oreillettes et deux ventricules."],
  ["Le Soleil est une étoile.", 1, "C’est l’étoile la plus proche de nous."],
  ["Les trois mousquetaires de Dumas sont quatre avec d’Artagnan.", 1, "Athos, Porthos, Aramis et d’Artagnan."],
  ["Le Vatican est le plus petit État du monde.", 1, "Il mesure moins d’un demi-kilomètre carré."],
  ["L’hippocampe est un poisson.", 1, "Et c’est le mâle qui porte les œufs."],
  ["Mozart est né à Vienne.", 0, "Il est né à Salzbourg, en 1756."],
  ["Un litre d’eau pèse environ un kilogramme.", 1, "C’est même ainsi que le kilogramme a d’abord été défini."],
];
// [question, bonnes réponses, mauvaises réponses, explication]
const kwTicks = [
  [
    "Lesquels de ces pays ont un roi ou une reine ?",
    ["Danemark", "Suède", "Norvège", "Espagne", "Belgique", "Pays-Bas"],
    ["Finlande", "Islande", "France", "Italie", "Pologne"],
    "La Finlande, l’Islande, la France, l’Italie et la Pologne sont des républiques.",
  ],
  [
    "Quels nombres sont pairs ?",
    ["12", "30", "8", "56", "74", "90"],
    ["7", "45", "19", "33", "61"],
    "Un nombre pair se termine par 0, 2, 4, 6 ou 8.",
  ],
  [
    "Lesquelles de ces villes sont en Bretagne ?",
    ["Brest", "Quimper", "Vannes", "Lorient", "Saint-Malo"],
    ["Nantua", "Dieppe", "Dijon", "Annecy", "Rouen"],
    "Dieppe et Rouen sont en Normandie, Dijon en Bourgogne.",
  ],
  [
    "Lesquels de ces animaux pondent des œufs ?",
    ["Tortue", "Poule", "Saumon", "Grenouille", "Autruche", "Ornithorynque"],
    ["Baleine", "Lapin", "Chauve-souris", "Loup", "Dauphin"],
    "L’ornithorynque est un des rares mammifères qui pondent.",
  ],
  [
    "Lesquelles de ces planètes sont plus grandes que la Terre ?",
    ["Jupiter", "Saturne", "Uranus", "Neptune"],
    ["Mars", "Vénus", "Mercure"],
    "Les quatre géantes sont les plus éloignées du Soleil.",
  ],
  [
    "Lesquels de ces mots sont des palindromes ?",
    ["Kayak", "Radar", "Rotor", "Été", "Elle"],
    ["Canoë", "Moteur", "Hiver", "Avion"],
    "Un palindrome se lit aussi bien à l’envers.",
  ],
  [
    "Lesquels sont des multiples de 3 ?",
    ["9", "21", "27", "42", "51", "66"],
    ["13", "22", "35", "46", "58"],
    "La somme de leurs chiffres est elle aussi un multiple de 3.",
  ],
  [
    "Lesquelles de ces pièces sont de Molière ?",
    ["L’Avare", "Tartuffe", "Le Misanthrope", "Le Malade imaginaire", "Dom Juan"],
    ["Le Cid", "Phèdre", "Cyrano de Bergerac", "Hernani"],
    "Le Cid est de Corneille, Phèdre de Racine, Hernani de Victor Hugo.",
  ],
  [
    "Lesquels de ces pays touchent la France en Europe ?",
    ["Espagne", "Belgique", "Italie", "Suisse", "Allemagne", "Luxembourg"],
    ["Portugal", "Autriche", "Pays-Bas", "Danemark"],
    "En Europe, la France a aussi une frontière avec Monaco et Andorre.",
  ],
  [
    "Lesquels de ces instruments ont des cordes ?",
    ["Violon", "Harpe", "Guitare", "Piano", "Banjo"],
    ["Flûte", "Tuba", "Hautbois", "Triangle", "Cymbales"],
    "Dans un piano, de petits marteaux frappent les cordes.",
  ],
  [
    "Quels métaux un aimant attire-t-il ?",
    ["Fer", "Nickel", "Cobalt"],
    ["Or", "Cuivre", "Argent", "Plomb", "Zinc"],
    "L’acier aussi est attiré, car il est surtout fait de fer.",
  ],
  [
    "Lesquels de ces rois ont régné sur la France ?",
    ["Henri IV", "Louis XIV", "François Ier", "Charles VII", "Philippe Auguste"],
    ["Richard Cœur de Lion", "Charles Quint", "Gustave Vasa", "Pierre le Grand"],
    "Richard était roi d’Angleterre, Gustave Vasa roi de Suède.",
  ],
  [
    "Lesquels de ces oiseaux ne volent pas ?",
    ["Autruche", "Manchot", "Émeu", "Kiwi"],
    ["Cygne", "Hibou", "Cigogne", "Pingouin", "Aigle"],
    "Le petit pingouin du nord vole très bien, contrairement au manchot.",
  ],
];
// [question, paires à tirer, explication] ou une fonction qui fabrique la question
const kwCouples = [
  [
    "Relie chaque pays à sa capitale.",
    [
      ["France", "Paris"],
      ["Italie", "Rome"],
      ["Espagne", "Madrid"],
      ["Portugal", "Lisbonne"],
      ["Norvège", "Oslo"],
      ["Suède", "Stockholm"],
      ["Danemark", "Copenhague"],
      ["Finlande", "Helsinki"],
      ["Islande", "Reykjavik"],
      ["Grèce", "Athènes"],
      ["Pologne", "Varsovie"],
      ["Autriche", "Vienne"],
      ["Hongrie", "Budapest"],
      ["Géorgie", "Tbilissi"],
    ],
    "Toutes ces villes sont le siège du gouvernement de leur pays.",
  ],
  [
    "Relie chaque mère à son petit.",
    [
      ["La vache", "Le veau"],
      ["La jument", "Le poulain"],
      ["La brebis", "L’agneau"],
      ["La chèvre", "Le chevreau"],
      ["La poule", "Le poussin"],
      ["La truie", "Le porcelet"],
      ["La biche", "Le faon"],
      ["La laie", "Le marcassin"],
      ["La cane", "Le caneton"],
      ["L’oie", "L’oison"],
      ["La lapine", "Le lapereau"],
    ],
    "La laie est la femelle du sanglier.",
  ],
  [
    "Relie chaque animal à son cri.",
    [
      ["Le cheval", "hennit"],
      ["La vache", "meugle"],
      ["Le chien", "aboie"],
      ["Le loup", "hurle"],
      ["L’âne", "brait"],
      ["L’éléphant", "barrit"],
      ["Le mouton", "bêle"],
      ["La grenouille", "coasse"],
      ["Le corbeau", "croasse"],
      ["Le pigeon", "roucoule"],
      ["Le canard", "cancane"],
    ],
    "La grenouille coasse et le corbeau croasse : une seule lettre les sépare.",
  ],
  [
    "Relie chaque écrivain à son œuvre.",
    [
      ["Victor Hugo", "Les Misérables"],
      ["Jules Verne", "Vingt Mille Lieues sous les mers"],
      ["Molière", "L’Avare"],
      ["Cervantès", "Don Quichotte"],
      ["Shakespeare", "Hamlet"],
      ["Saint-Exupéry", "Le Petit Prince"],
      ["Alexandre Dumas", "Les Trois Mousquetaires"],
      ["Homère", "L’Odyssée"],
      ["Émile Zola", "Germinal"],
      ["Tolstoï", "Guerre et Paix"],
    ],
    "Don Quichotte a paru en 1605, presque trois siècles avant Germinal.",
  ],
  [
    "Relie chaque élément à son symbole.",
    [
      ["Or", "Au"],
      ["Argent", "Ag"],
      ["Fer", "Fe"],
      ["Cuivre", "Cu"],
      ["Oxygène", "O"],
      ["Hydrogène", "H"],
      ["Carbone", "C"],
      ["Sodium", "Na"],
      ["Plomb", "Pb"],
      ["Hélium", "He"],
      ["Azote", "N"],
    ],
    "Au vient du latin aurum, Ag d’argentum et Pb de plumbum.",
  ],
  [
    "Relie chaque monument à sa ville.",
    [
      ["Le Colisée", "Rome"],
      ["La tour Eiffel", "Paris"],
      ["Big Ben", "Londres"],
      ["La Sagrada Família", "Barcelone"],
      ["Le Parthénon", "Athènes"],
      ["La statue de la Liberté", "New York"],
      ["La Petite Sirène", "Copenhague"],
      ["L’Alhambra", "Grenade"],
      ["La porte de Brandebourg", "Berlin"],
      ["Le pont Charles", "Prague"],
    ],
    "La Petite Sirène, assise sur son rocher, ne mesure que 1,25 mètre.",
  ],
  [
    "Relie chaque peintre à son tableau.",
    [
      ["Léonard de Vinci", "La Joconde"],
      ["Vincent van Gogh", "La Nuit étoilée"],
      ["Pablo Picasso", "Guernica"],
      ["Edvard Munch", "Le Cri"],
      ["Claude Monet", "Impression, soleil levant"],
      ["Botticelli", "La Naissance de Vénus"],
      ["Vermeer", "La Jeune Fille à la perle"],
      ["Delacroix", "La Liberté guidant le peuple"],
      ["Rembrandt", "La Ronde de nuit"],
    ],
    "Le tableau de Monet a donné son nom à l’impressionnisme.",
  ],
  [
    "Relie chaque pays à sa monnaie.",
    [
      ["Japon", "Yen"],
      ["Royaume-Uni", "Livre sterling"],
      ["États-Unis", "Dollar"],
      ["Suisse", "Franc suisse"],
      ["Danemark", "Couronne danoise"],
      ["Pologne", "Zloty"],
      ["Inde", "Roupie"],
      ["Chine", "Yuan"],
      ["Allemagne", "Euro"],
      ["Hongrie", "Forint"],
      ["Géorgie", "Lari"],
    ],
    "Le Danemark est dans l’Union européenne, mais il a gardé sa couronne.",
  ],
  [
    "À chacun son outil.",
    [
      ["Le boulanger", "Le four"],
      ["Le bûcheron", "La hache"],
      ["Le peintre", "Le pinceau"],
      ["Le jardinier", "Le râteau"],
      ["Le forgeron", "L’enclume"],
      ["Le maçon", "La truelle"],
      ["La couturière", "L’aiguille"],
      ["Le chef d’orchestre", "La baguette"],
      ["Le médecin", "Le stéthoscope"],
      ["Le marin", "La boussole"],
    ],
    "Le forgeron frappe le fer chaud sur son enclume.",
  ],
  [
    "Relie chaque nom à sa découverte.",
    [
      ["Louis Pasteur", "Le vaccin contre la rage"],
      ["Marie Curie", "Le radium"],
      ["Alexander Fleming", "La pénicilline"],
      ["Isaac Newton", "La gravitation"],
      ["Alfred Nobel", "La dynamite"],
      ["Louis Braille", "L’alphabet en points"],
      ["Les frères Montgolfier", "Le ballon à air chaud"],
      ["Albert Einstein", "La relativité"],
    ],
    "Marie Curie a découvert le radium avec Pierre Curie, en 1898.",
  ],
  [
    "Quel cours d’eau traverse quelle ville ?",
    [
      ["La Seine", "Paris"],
      ["Le Tibre", "Rome"],
      ["La Tamise", "Londres"],
      ["Le Danube", "Vienne"],
      ["La Garonne", "Bordeaux"],
      ["Le Rhône", "Lyon"],
      ["La Loire", "Nantes"],
      ["La Vltava", "Prague"],
      ["Le Nil", "Le Caire"],
      ["La Spree", "Berlin"],
    ],
    "La Vltava et la Spree sont des rivières : elles rejoignent un plus grand cours d’eau.",
  ],
  [
    "Relie chaque dieu grec à son domaine.",
    [
      ["Zeus", "La foudre"],
      ["Poséidon", "La mer"],
      ["Arès", "La guerre"],
      ["Athéna", "La sagesse"],
      ["Aphrodite", "L’amour"],
      ["Hadès", "Le monde des morts"],
      ["Dionysos", "Le vin"],
      ["Artémis", "La chasse"],
    ],
    "Zeus, Poséidon et Hadès sont trois frères.",
  ],
  [
    "Relie chaque mot à son contraire.",
    [
      ["Épais", "Mince"],
      ["Avare", "Généreux"],
      ["Lent", "Rapide"],
      ["Ancien", "Récent"],
      ["Rugueux", "Lisse"],
      ["Humide", "Sec"],
      ["Obscur", "Clair"],
      ["Bruyant", "Silencieux"],
      ["Courageux", "Peureux"],
      ["Profond", "Superficiel"],
    ],
    "Deux mots de sens contraire s’appellent des antonymes.",
  ],
  [
    "Relie chaque lieu de Kástuva à ce qu’on y trouve.",
    [
      ["Dasteorguaska", "Le château du roi Franck"],
      ["Odse", "Le vieux village"],
      ["Göraudaya", "L’arène"],
      ["Destyarkazu", "La grande ville"],
      ["Vazur Garsbika", "L’hôtel au bord de la mer"],
      ["Östéka", "L’église aux bulbes colorés"],
    ],
    "Tu peux retrouver tous ces lieux sur la carte de Kástuva.",
  ],
  (rand) => {
    const seen = new Set(),
      pairs = [];
    while (pairs.length < 5) {
      const a = 3 + Math.floor(rand() * 9),
        b = 3 + Math.floor(rand() * 9);
      if (seen.has(a * b)) continue;
      seen.add(a * b);
      pairs.push([`${a} × ${b}`, String(a * b)]);
    }
    return {
      text: "Relie chaque calcul à son résultat.",
      info: "Un bon truc : 9 × 7, c’est 10 × 7 moins 7.",
      data: { pairs },
    };
  },
  (rand) => {
    const roman = (n) =>
      [
        [90, "XC"],
        [50, "L"],
        [40, "XL"],
        [10, "X"],
        [9, "IX"],
        [5, "V"],
        [4, "IV"],
        [1, "I"],
      ].reduce((text, [v, s]) => {
        while (n >= v) [text, n] = [text + s, n - v];
        return text;
      }, "");
    const pool = Array.from({ length: 93 }, (_, i) => i + 4);
    return {
      text: "Relie chaque nombre romain à sa valeur.",
      info: "Un petit signe placé devant un plus grand se retire : IX vaut 9, XL vaut 40.",
      data: { pairs: drawLots(pool, rand, 5).map((n) => [roman(n), String(n)]) },
    };
  },
];
// [question, paniers, une réserve par panier, explication] ou une fonction
const kwSorts = [
  [
    "Mammifère ou oiseau ?",
    ["Mammifères", "Oiseaux"],
    [
      ["Dauphin", "Chauve-souris", "Baleine", "Hérisson", "Loutre", "Phoque"],
      ["Manchot", "Autruche", "Chouette", "Pingouin", "Cygne", "Kiwi"],
    ],
    "La chauve-souris vole, mais elle allaite ses petits. Le manchot ne vole pas, mais il a des plumes.",
  ],
  [
    "Sur quel continent se trouvent ces pays ?",
    ["Europe", "Afrique", "Asie"],
    [
      ["Norvège", "Portugal", "Pologne", "Islande", "Grèce"],
      ["Kenya", "Sénégal", "Maroc", "Ghana", "Madagascar"],
      ["Japon", "Vietnam", "Inde", "Mongolie", "Népal"],
    ],
    "L’Afrique compte 54 pays membres de l’ONU, plus que tout autre continent.",
  ],
  [
    "Où est-ce que ça pousse ?",
    ["Sous la terre", "Sur un arbre"],
    [
      ["Carotte", "Radis", "Navet", "Betterave", "Pomme de terre"],
      ["Pomme", "Poire", "Cerise", "Prune", "Noix"],
    ],
    "La pomme de terre est une tige gonflée de réserves : un tubercule.",
  ],
  [
    "De quelle famille est cet instrument ?",
    ["Cordes", "Vents", "Percussions"],
    [
      ["Violon", "Guitare", "Harpe", "Violoncelle", "Banjo"],
      ["Flûte", "Trompette", "Clarinette", "Tuba", "Hautbois"],
      ["Tambour", "Cymbales", "Triangle", "Timbales", "Maracas"],
    ],
    "Dans un orchestre, les percussions sont presque toujours au fond.",
  ],
  [
    "Masculin ou féminin ?",
    ["Un", "Une"],
    [
      ["Pétale", "Haltère", "Astérisque", "Tentacule", "Hémisphère", "Obélisque"],
      ["Oasis", "Anagramme", "Orbite", "Stalactite", "Omoplate", "Épitaphe"],
    ],
    "On dit bien un pétale, un haltère et un tentacule.",
  ],
  [
    "Planète, étoile ou lune ?",
    ["Planètes", "Étoiles", "Lunes"],
    [
      ["Mars", "Vénus", "Saturne", "Neptune", "Mercure"],
      ["Sirius", "Véga", "Bételgeuse", "Le Soleil", "Aldébaran"],
      ["Titan", "Ganymède", "Io", "Callisto", "Triton"],
    ],
    "Titan tourne autour de Saturne et Triton autour de Neptune. Io, Ganymède et Callisto sont des lunes de Jupiter.",
  ],
  [
    "Avant ou après 1900 ?",
    ["Avant 1900", "Après 1900"],
    [
      ["Prise de la Bastille", "Tour Eiffel", "Téléphone de Bell", "Colomb en Amérique", "Bataille de Waterloo"],
      [
        "Premier pas sur la Lune",
        "Pénicilline",
        "Naufrage du Titanic",
        "Chute du mur de Berlin",
        "Avion des frères Wright",
      ],
    ],
    "Les frères Wright ont volé en décembre 1903. Le téléphone de Bell date de 1876.",
  ],
  [
    "De quel groupe est ce verbe ?",
    ["1er", "2e", "3e"],
    [
      ["Chanter", "Manger", "Jouer", "Parler", "Danser"],
      ["Finir", "Grandir", "Choisir", "Réussir", "Rougir"],
      ["Prendre", "Venir", "Partir", "Voir", "Boire"],
    ],
    "Un verbe en -ir est du 2e groupe si l’on peut dire « nous finissons ».",
  ],
  [
    "Solide, liquide ou gaz, à 20 °C ?",
    ["Solide", "Liquide", "Gaz"],
    [
      ["Fer", "Or", "Sel", "Cuivre", "Sucre"],
      ["Eau", "Mercure", "Huile d’olive", "Essence", "Vinaigre"],
      ["Oxygène", "Hélium", "Azote", "Hydrogène", "Néon"],
    ],
    "Le mercure est le seul métal pur liquide à 20 °C.",
  ],
  [
    "Musicien ou peintre ?",
    ["Musiciens", "Peintres"],
    [
      ["Mozart", "Beethoven", "Chopin", "Vivaldi", "Debussy", "Ravel"],
      ["Monet", "Van Gogh", "Picasso", "Rembrandt", "Renoir", "Vermeer"],
    ],
    "Monet et Debussy ont vécu à la même époque. On les dit tous deux impressionnistes.",
  ],
  [
    "Os ou muscle ?",
    ["Os", "Muscles"],
    [
      ["Fémur", "Tibia", "Clavicule", "Omoplate", "Rotule"],
      ["Biceps", "Triceps", "Quadriceps", "Deltoïde", "Diaphragme"],
    ],
    "Le diaphragme est le grand muscle de la respiration.",
  ],
  [
    "Atlantique ou Méditerranée ?",
    ["Atlantique", "Méditerranée"],
    [
      ["Biarritz", "La Rochelle", "Lorient", "Arcachon", "Royan"],
      ["Marseille", "Nice", "Toulon", "Sète", "Cannes"],
    ],
    "Toutes ces villes sont des ports ou des plages de France.",
  ],
  (rand) => {
    const by = drawLots([2, 3, 5], rand, 1)[0],
      pool = drawLots(
        Array.from({ length: 84 }, (_, i) => i + 12),
        rand,
      ),
      good = pool.filter((n) => n % by === 0).slice(0, 4),
      bad = pool.filter((n) => n % by).slice(0, 4);
    return {
      text: `Multiple de ${by}, ou non ?`,
      info: [
        ,
        ,
        "Un multiple de 2 se termine par 0, 2, 4, 6 ou 8.",
        "On additionne les chiffres : si la somme est un multiple de 3, le nombre aussi.",
        ,
        "Un multiple de 5 se termine par 0 ou par 5.",
      ][by],
      data: {
        boxes: ["Multiple", "Non"],
        items: [...good.map((n) => [String(n), 0]), ...bad.map((n) => [String(n), 1])],
      },
    };
  },
];
// [question, phrase, mots en trop, explication]
const kwPhrases = [
  [
    "Complète le proverbe.",
    "Pierre qui {roule} n’amasse pas {mousse}.",
    ["tombe", "poussière"],
    "Qui change sans cesse de vie ne s’enrichit guère.",
  ],
  [
    "Complète le proverbe.",
    "Qui vole un {œuf} vole un {bœuf}.",
    ["pain", "lapin"],
    "Un petit vol en annonce un grand.",
  ],
  [
    "Complète le proverbe.",
    "L’habit ne fait pas le {moine}.",
    ["prince", "soldat", "château"],
    "Il ne faut pas juger les gens sur leur apparence.",
  ],
  [
    "Complète le proverbe.",
    "Petit à petit, l’{oiseau} fait son {nid}.",
    ["écureuil", "chemin"],
    "Avec de la patience, on arrive au bout.",
  ],
  [
    "Complète la morale de La Fontaine.",
    "Rien ne sert de {courir} ; il faut {partir} à point.",
    ["dormir", "crier"],
    "Le Lièvre et la Tortue.",
  ],
  [
    "Complète le début de la fable.",
    "Maître {Corbeau}, sur un arbre perché, tenait en son bec un {fromage}.",
    ["Renard", "jambon"],
    "Le Corbeau et le Renard, de Jean de La Fontaine.",
  ],
  [
    "Complète la phrase.",
    "La {Terre} tourne autour du {Soleil} en un {an}.",
    ["jour", "Lune"],
    "Plus précisément, en 365 jours et un quart.",
  ],
  [
    "Place les bonnes températures.",
    "Au niveau de la mer, l’eau gèle à {0} °C et bout à {100} °C.",
    ["10", "50"],
    "L’échelle Celsius a été bâtie sur ces deux repères.",
  ],
  [
    "Remets la devise de la France dans l’ordre.",
    "{Liberté}, {Égalité}, {Fraternité}.",
    ["Justice"],
    "Elle est inscrite au fronton des mairies.",
  ],
  [
    "Complète l’histoire.",
    "En {1492}, Christophe {Colomb} traverse l’océan {Atlantique}.",
    ["1789", "Pacifique"],
    "Il croyait avoir atteint les Indes.",
  ],
  [
    "Complète le proverbe.",
    "Un tiens vaut mieux que deux tu l’{auras}.",
    ["aura", "avais", "aurai"],
    "Mieux vaut peu tout de suite que beaucoup plus tard, peut-être.",
  ],
  [
    "Complète le proverbe.",
    "Quand le {chat} n’est pas là, les {souris} dansent.",
    ["chien", "poules"],
    "Sans surveillance, chacun en profite.",
  ],
  [
    "Compte les côtés.",
    "Un triangle a {trois} côtés, un carré {quatre} et un hexagone {six}.",
    ["cinq", "huit"],
    "Les alvéoles des abeilles sont des hexagones.",
  ],
  [
    "Retrouve la devise des mousquetaires.",
    "Un pour {tous}, {tous} pour {un} !",
    ["moi", "rien"],
    "Elle vient du roman d’Alexandre Dumas.",
  ],
  [
    "Complète le proverbe.",
    "Il faut tourner sept fois sa {langue} dans sa {bouche} avant de parler.",
    ["clé", "poche"],
    "Réfléchis avant de répondre : ici aussi, ça aide !",
  ],
  [
    "Complète la phrase de Shakespeare.",
    "{Être} ou ne pas {être}, telle est la {question}.",
    ["avoir", "réponse"],
    "C’est le prince Hamlet qui parle.",
  ],
  [
    "Complète la phrase.",
    "Les {abeilles} vivent dans une {ruche} et fabriquent du {miel}.",
    ["fourmis", "toile"],
    "Une ruche peut compter plus de 40 000 abeilles en été.",
  ],
  [
    "Complète la comptine.",
    "Au clair de la {lune}, mon ami Pierrot, prête-moi ta {plume} pour écrire un {mot}.",
    ["lampe", "nuit"],
    "Une chanson que l’on chante depuis plus de deux siècles.",
  ],
];
// [la famille, les intrus avec leur raison, ce que la famille a en commun]
const kwStrangers = [
  [
    ["Mars", "Vénus", "Jupiter", "Saturne", "Neptune", "Uranus"],
    [
      ["Sirius", "Sirius est une étoile."],
      ["Titan", "Titan est une lune de Saturne."],
      ["Véga", "Véga est une étoile."],
    ],
    "Les autres sont des planètes.",
  ],
  [
    ["Paris", "Rome", "Madrid", "Lisbonne", "Oslo", "Vienne"],
    [
      ["New York", "La capitale des États-Unis est Washington."],
      ["Istanbul", "La capitale de la Turquie est Ankara."],
      ["Barcelone", "La capitale de l’Espagne est Madrid."],
      ["Sydney", "La capitale de l’Australie est Canberra."],
    ],
    "Les autres sont des capitales.",
  ],
  [
    ["Violon", "Guitare", "Harpe", "Violoncelle", "Banjo", "Contrebasse"],
    [
      ["Flûte", "La flûte se joue avec le souffle."],
      ["Trompette", "La trompette se joue avec le souffle."],
      ["Tambour", "Le tambour se frappe."],
    ],
    "Les autres ont des cordes.",
  ],
  [
    ["Dauphin", "Baleine", "Orque", "Phoque", "Morse", "Otarie"],
    [
      ["Requin", "Le requin est un poisson."],
      ["Thon", "Le thon est un poisson."],
      ["Espadon", "L’espadon est un poisson."],
    ],
    "Les autres sont des mammifères marins.",
  ],
  [
    ["Fourmi", "Abeille", "Papillon", "Coccinelle", "Libellule", "Guêpe"],
    [
      ["Araignée", "L’araignée a huit pattes."],
      ["Scorpion", "Le scorpion a huit pattes."],
      ["Mille-pattes", "Le mille-pattes en a bien plus que six."],
    ],
    "Les autres sont des insectes à six pattes.",
  ],
  [
    ["7", "11", "13", "17", "19", "23"],
    [
      ["15", "15, c’est 3 × 5."],
      ["21", "21, c’est 3 × 7."],
      ["27", "27, c’est 3 × 9."],
      ["9", "9, c’est 3 × 3."],
    ],
    "Les autres sont des nombres premiers.",
  ],
  [
    ["16", "25", "36", "49", "64", "81"],
    [
      ["50", "50 tombe entre 7 × 7 et 8 × 8."],
      ["30", "30 tombe entre 5 × 5 et 6 × 6."],
      ["72", "72 tombe entre 8 × 8 et 9 × 9."],
    ],
    "Les autres sont des carrés, comme 4 × 4.",
  ],
  [
    ["Français", "Italien", "Espagnol", "Portugais", "Roumain"],
    [
      ["Allemand", "L’allemand est une langue germanique."],
      ["Suédois", "Le suédois est une langue germanique."],
      ["Polonais", "Le polonais est une langue slave."],
    ],
    "Les autres langues viennent du latin.",
  ],
  [
    ["L’Avare", "Tartuffe", "Le Misanthrope", "Le Bourgeois gentilhomme", "Dom Juan"],
    [
      ["Le Cid", "Le Cid est de Corneille."],
      ["Phèdre", "Phèdre est de Racine."],
      ["Hernani", "Hernani est de Victor Hugo."],
    ],
    "Les autres pièces sont de Molière.",
  ],
  [
    ["Comté", "Roquefort", "Camembert", "Reblochon", "Brie"],
    [
      ["Gorgonzola", "Le gorgonzola vient d’Italie."],
      ["Feta", "La feta vient de Grèce."],
      ["Manchego", "Le manchego vient d’Espagne."],
    ],
    "Les autres fromages viennent de France.",
  ],
  [
    ["Fer", "Or", "Cuivre", "Argent", "Zinc", "Plomb"],
    [
      ["Oxygène", "L’oxygène est un gaz."],
      ["Carbone", "Le carbone n’est pas un métal."],
      ["Soufre", "Le soufre n’est pas un métal."],
    ],
    "Les autres sont des métaux.",
  ],
  [
    ["Sicile", "Crète", "Corse", "Islande", "Madagascar"],
    [
      ["Italie", "L’Italie est une presqu’île en forme de botte."],
      ["Floride", "La Floride est une presqu’île."],
      ["Bretagne", "La Bretagne est une presqu’île."],
    ],
    "Les autres sont des îles, entourées d’eau de tous côtés.",
  ],
  [
    ["Kayak", "Radar", "Rotor", "Été", "Ressasser"],
    [
      ["Canoë", "Canoë, à l’envers, donne « ëonac »."],
      ["Moteur", "Moteur, à l’envers, donne « ruetom »."],
    ],
    "Les autres mots se lisent aussi à l’envers.",
  ],
  [
    ["Louis XIV", "Henri IV", "François Ier", "Charles VII", "Louis XVI"],
    [
      ["Napoléon Ier", "Napoléon était empereur."],
      ["Jules César", "César gouvernait Rome."],
      ["Richelieu", "Richelieu était le ministre de Louis XIII."],
    ],
    "Les autres ont été rois de France.",
  ],
  [
    ["Aigle", "Cygne", "Hibou", "Mouette", "Moineau"],
    [
      ["Chauve-souris", "La chauve-souris est un mammifère."],
      ["Libellule", "La libellule est un insecte."],
    ],
    "Les autres sont des oiseaux.",
  ],
  [
    ["Fémur", "Tibia", "Radius", "Clavicule", "Rotule"],
    [
      ["Biceps", "Le biceps est un muscle."],
      ["Foie", "Le foie est un organe."],
    ],
    "Les autres sont des os.",
  ],
];
// [question, unité, éléments à tirer, explication] ou une fonction
const kwChains = [
  [
    "Quelle est la hauteur de ce monument ?",
    "m",
    [
      ["Burj Khalifa", 828],
      ["Tour Eiffel", 330],
      ["Statue de la Liberté, socle compris", 93],
      ["Arc de triomphe", 50],
      ["Tokyo Skytree", 634],
      ["Empire State Building, antenne comprise", 443],
      ["Tour de Pise", 56],
    ],
    "Le Burj Khalifa, à Dubaï, est le plus haut bâtiment du monde depuis 2010.",
  ],
  [
    "Quelle est l’altitude de ce sommet ?",
    "m",
    [
      ["Everest", 8849],
      ["K2", 8611],
      ["Aconcagua", 6961],
      ["Denali", 6190],
      ["Kilimandjaro", 5895],
      ["Elbrouz", 5642],
      ["Cervin", 4478],
      ["Mont Fuji", 3776],
      ["Ben Nevis", 1345],
    ],
    "Le mont Fuji et le Kilimandjaro sont des volcans.",
  ],
  [
    "Quelle est la longueur de ce fleuve ?",
    "km",
    [
      ["Volga", 3530],
      ["Danube", 2850],
      ["Rhin", 1230],
      ["Loire", 1006],
      ["Rhône", 812],
      ["Seine", 777],
      ["Tamise", 346],
    ],
    "Longueurs arrondies. La Volga est le plus long fleuve d’Europe.",
  ],
  [
    "En quelle année ? Plus tard, c’est plus.",
    "",
    [
      ["Découverte de l’Amérique par Colomb", 1492],
      ["Bataille de Marignan", 1515],
      ["Mort de Louis XIV", 1715],
      ["Prise de la Bastille", 1789],
      ["Sacre de Napoléon", 1804],
      ["Inauguration de la tour Eiffel", 1889],
      ["Naufrage du Titanic", 1912],
      ["Premier pas sur la Lune", 1969],
      ["Chute du mur de Berlin", 1989],
    ],
    "Une frise dans la tête, et les dates se rangent toutes seules.",
  ],
  [
    "Combien de pattes ?",
    "pattes",
    [
      ["Cheval", 4],
      ["Fourmi", 6],
      ["Araignée", 8],
      ["Crabe", 10],
      ["Poule", 2],
      ["Chat", 4],
      ["Scorpion", 8],
      ["Papillon", 6],
    ],
    "Les pinces du crabe comptent parmi ses dix pattes.",
  ],
  [
    "Combien d’habitants ?",
    "millions",
    [
      ["France", 68],
      ["Allemagne", 84],
      ["Italie", 59],
      ["Espagne", 49],
      ["Belgique", 12],
      ["Danemark", 6],
      ["Pologne", 37],
    ],
    "Nombres arrondis, vers 2024. L’Allemagne est le pays le plus peuplé de l’Union européenne.",
  ],
  [
    "Quelle est la superficie de ce pays ?",
    "millions de km²",
    [
      ["Russie", 17.1],
      ["Canada", 10],
      ["Chine", 9.6],
      ["Brésil", 8.5],
      ["Australie", 7.7],
      ["Inde", 3.3],
      ["Argentine", 2.8],
      ["Algérie", 2.4],
    ],
    "Nombres arrondis. La Russie couvre à elle seule onze fuseaux horaires.",
  ],
  [
    "Quel est le diamètre de cette planète ?",
    "km",
    [
      ["Jupiter", 142984],
      ["Saturne", 120536],
      ["Uranus", 51118],
      ["Neptune", 49528],
      ["Terre", 12756],
      ["Vénus", 12104],
      ["Mars", 6792],
      ["Mercure", 4879],
    ],
    "Diamètres mesurés à l’équateur.",
  ],
  [
    "À quelle distance du Soleil est cette planète ?",
    "millions de km",
    [
      ["Mercure", 58],
      ["Vénus", 108],
      ["Terre", 150],
      ["Mars", 228],
      ["Jupiter", 778],
      ["Uranus", 2870],
      ["Neptune", 4500],
    ],
    "Distances moyennes, arrondies. La lumière du Soleil met un peu plus de huit minutes à nous atteindre.",
  ],
  [
    "À quelle température fond ce métal ?",
    "°C",
    [
      ["Tungstène", 3422],
      ["Fer", 1538],
      ["Cuivre", 1085],
      ["Or", 1064],
      ["Argent", 962],
      ["Aluminium", 660],
      ["Plomb", 327],
      ["Étain", 232],
      ["Mercure", -39],
    ],
    "Le mercure est déjà liquide dans un thermomètre, même en hiver.",
  ],
  [
    "Combien de cordes a cet instrument ?",
    "cordes",
    [
      ["Violon", 4],
      ["Guitare classique", 6],
      ["Harpe de concert", 47],
      ["Mandoline", 8],
      ["Contrebasse", 4],
      ["Balalaïka", 3],
    ],
    "Les huit cordes de la mandoline vont deux par deux.",
  ],
  [
    "Combien de joueurs sur le terrain, par équipe ?",
    "joueurs",
    [
      ["Football", 11],
      ["Rugby à XV", 15],
      ["Basket", 5],
      ["Handball", 7],
      ["Volley", 6],
      ["Water-polo", 7],
      ["Hockey sur glace", 6],
      ["Curling", 4],
    ],
    "Au hockey, au handball et au water-polo, on compte le gardien.",
  ],
  [
    "Dans le corps d’un adulte, combien y en a-t-il ?",
    "",
    [
      ["Os", 206],
      ["Dents, sagesse comprise", 32],
      ["Côtes", 24],
      ["Doigts des mains", 10],
      ["Cavités du cœur", 4],
      ["Reins", 2],
    ],
    "Un bébé a bien plus d’os : certains se soudent en grandissant.",
  ],
  (rand) => {
    const items = new Map();
    while (items.size < 5) {
      const a = 6 + Math.floor(rand() * 9),
        b = 3 + Math.floor(rand() * 9);
      items.set(`${a} × ${b}`, a * b);
    }
    return {
      text: "Quel calcul donne le plus ?",
      info: "Arrondis un des deux nombres : tu sauras vite de quel côté penche la balance.",
      data: { items: [...items], unit: "" },
    };
  },
];
