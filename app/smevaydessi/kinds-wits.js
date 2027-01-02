// Mots et nombres : lettres mélangées, mot caché, horloge, coffre du roi, estimation et compte est bon.
Object.assign(glyphs, {
  witLetters:
    '<path d="M3 3h8v8H3zM13 13h8v8h-8zM15 5h2.500a2 2 0 0 1 2 2v2.500M17.500 7.800l2 2 2-2M9 19H6.500a2 2 0 0 1-2-2v-2.500M6.500 16.200l-2-2-2 2"/>',
  witGrid:
    '<path stroke-width="5.500" stroke-opacity=".45" d="M5 5l14 14"/><path stroke-width="2.800" d="M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01"/>',
  witDial: '<path d="M3 3h18v18H3z"/><circle cx="12" cy="12" r="6"/><path d="M12 8.300V12l2.500 1.700"/>',
  witCode:
    '<path d="M3 3h18v15.500H3zM6 18.500V21m12-2.500V21M6 7.500v2m0 3v2"/><circle cx="13" cy="10.800" r="3.200"/><path d="M13 5.800v1.800m0 6.400v1.800M18 10.800h-1.800M9.800 10.800H8"/>',
  witEstimate: '<path d="M2 14h20v6.500H2zM6 14v3m4-3v2m4-2v3m4-3v2M12 11 8.500 5h7z"/>',
  witCount:
    '<path d="M12 3v18M3 12h18M7 4v5.500M4.300 6.800h5.400M14.500 6.800H20M5 15l4 4m0-4-4 4M14.500 17H20M17.300 14.500h.01M17.300 19.500h.01"/>',
  witMix:
    '<path d="M3 6h3.500c5 0 6 12 11 12H21M3 18h3.500c1.800 0 3-1.600 4-3.600M14 8.400C15 7 16 6 17.500 6H21M18 3l3 3-3 3M18 15l3 3-3 3"/>',
  witMinus: '<path d="M5 12h14"/>',
  witOver: '<path d="M5 12h14M12 5.500h.01M12 18.500h.01" stroke-width="3"/>',
  witFlag: '<path d="M5 21V4h12l-2.500 4L17 12H5"/>',
  witUndo: '<path d="M8 4.500 3.500 9 8 13.500M3.500 9H15a5.500 5.500 0 0 1 0 11h-5"/>',
  witUp: '<path d="m5 15 7-7 7 7"/>',
});

/* ---- Outils communs à ce groupe ---- */
const witMod = (a, n) => ((a % n) + n) % n;
const witPlain = (text) =>
  normal(String(text ?? ""))
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .toUpperCase();
const witPick = (list, rand) => list[Math.floor(rand() * list.length)];
// Gamme de cinq notes : quel que soit l’enchaînement, ça sonne juste.
const witScale = (i) => 12 * Math.floor(i / 5) + [0, 2, 4, 7, 9][witMod(i, 5)];
const witKnock = (t, step = 0, level = 0.05) => t.note(step, { length: 0.045, level, base: 330, type: "square" });
// Le bonus de rapidité : entier jusqu’à full secondes, nul à partir de none secondes.
function witHaste(t, most, full, none) {
  t.bonus = most;
  t.frame((_, time) => {
    t.bonus = most * cap((none - time / 1000) / (none - full));
  });
}
// Un seul doigt à la fois. Le geste se termine toujours, même si une pause arrive au milieu.
function witDrag(el, t, { down, move, up }) {
  let finger = null;
  // Sans cela, un geste rapide laisse un élan au navigateur, qui avale le toucher suivant.
  el.addEventListener("touchstart", (e) => e.cancelable && e.preventDefault(), { passive: false });
  el.addEventListener("pointerdown", (e) => {
    if (finger !== null || e.button > 0 || !t.live() || down(e) === false) return;
    finger = e.pointerId;
    try {
      el.setPointerCapture(finger);
    } catch {
      /* Le doigt est déjà levé. */
    }
  });
  el.addEventListener("pointermove", (e) => {
    if (e.pointerId === finger && t.live()) move(e);
  });
  const end = (e) => {
    if (e.pointerId !== finger) return;
    finger = null;
    up?.(e, e.type !== "pointerup" || !t.live());
  };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", end);
  el.addEventListener("lostpointercapture", end);
}
// Un bouton que l’on peut garder enfoncé : un pas, puis des pas de plus en plus grands.
function witHold(button, t, step) {
  let since = null,
    count = 0;
  button.addEventListener("pointerdown", (e) => {
    if (e.button > 0 || since !== null || !t.live()) return;
    since = t.time + 380;
    count = 0;
    step(1);
  });
  for (const name of ["pointerup", "pointercancel", "pointerleave"])
    button.addEventListener(name, () => (since = null));
  button.addEventListener("click", (e) => {
    if (!e.detail && t.live()) step(1);
  });
  t.frame((_, time) => {
    if (since === null || time < since) return;
    since = time + 75;
    step(++count > 14 ? 10 : 1);
  });
}
// Le clavier de l’ordinateur. Cet écouteur passe avant ceux du site : la touche P sert aussi à écrire.
let witEar = null;
function witKeys(t, play) {
  if (witEar) removeEventListener("keydown", witEar, true);
  const ear = (e) => {
    if (t.over || !t.host.isConnected) {
      removeEventListener("keydown", ear, true);
      if (witEar === ear) witEar = null;
      return;
    }
    if (!t.live() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.closest?.("button,input") && (e.key === "Enter" || e.key === " ")) return;
    if (!play(e)) return;
    e.preventDefault();
    e.stopPropagation();
  };
  witEar = ear;
  addEventListener("keydown", ear, true);
}
// Redessine quand la largeur change (rotation du téléphone), et s’arrête avec le jeu.
function witFit(host, draw) {
  const eye = new ResizeObserver(() => (host.isConnected ? draw() : eye.disconnect()));
  eye.observe(host);
  draw();
}
// La correction doit marcher même si le jeu n’a jamais été monté (page quittée pendant la mémorisation).
function witBoard(q, t) {
  if (t?.q === q && t.wit && t.host.isConnected) return t.wit;
  const nothing = () => {},
    still = { q, host: $("#response .kind"), calm: true, over: true, time: 0, bonus: 0, value: null };
  for (const name of ["set", "submit", "frame", "after", "every", "tip", "sound", "note"]) still[name] = nothing;
  still.live = () => false;
  still.rand = seeded(q.seed ?? 1);
  kinds[q.kind].mount(still.host, q, still);
  return still.wit;
}
const witFinish = (q, value, win, t) => witBoard(q, t).finish(value, win);
const witAgain = (q, value, t) => t.wit.again(value);
// Appelle fn(0), fn(1)… à intervalle régulier pendant la correction, puis done.
function witCascade(n, ms, fn, done) {
  let k = 0;
  glide(
    Math.max(1, n * ms),
    (u) => {
      while (k < n && u * n >= k) fn(k++);
    },
    done,
  );
}
// Dessin en gros points : une toile petite, agrandie sans lissage.
function witInk(canvas, w, h) {
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  return (x, y, dx, dy, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, dx, dy);
  };
}
function witSprite(ink, rows, colors, x, y) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) if (colors[row[i]]) ink(x + i, y + j, 1, 1, colors[row[i]]);
  });
}
const witGolds = ["#2a1704", "#4a2a08", "#7c4e12", "#ac741c", "#d6a030", "#f0c654", "#ffe594", "#fffbe0"];
const witCrown = [
  "o.....o.....o",
  "a.....b.....a",
  "ba...bab...ab",
  "bba.bbabb.abb",
  "bbbbbbabbbbbb",
  "cbbbbbabbbbbc",
  "ccccccccccccc",
  "cregercregerc",
  "ddddddddddddd",
];
const witCrowned = (ink, x, y, k) =>
  witSprite((a, b, dx, dy, color) => ink(x + a * k, y + b * k, k, k, color), witCrown, witCrownInks, 0, 0);
const witCrownInks = {
  o: "#fffbe0",
  a: "#ffe594",
  b: "#f0c654",
  c: "#d6a030",
  d: "#7c4e12",
  r: "#e0525a",
  e: "#ac741c",
  g: "#4a72dc",
};

/* ---- Mot en désordre ---- */
const witLetters = (word) => Array.from(String(word).normalize("NFC").toLocaleUpperCase("fr"));
// Jamais déjà dans l’ordre, accents compris ou non.
function witJumble(word, rand) {
  const goal = witPlain(word.join(""));
  let lots = word;
  for (let i = 0; i < 40; i++) {
    lots = drawLots(word, rand);
    if (witPlain(lots.join("")) !== goal) return lots;
  }
  for (let i = 1; i < word.length; i++) {
    lots = [...word.slice(i), ...word.slice(0, i)];
    if (witPlain(lots.join("")) !== goal) return lots;
  }
  return lots;
}
const witTool = (name, glyph, label) =>
  `<button type="button" class="wt-tool" data-tool="${name}">${icon(glyph, 17)}<span>${label}</span></button>`;
addKind("letters", {
  group: "Mots et nombres",
  name: "Mot en désordre",
  glyph: "witLetters",
  extra: 10,
  rule: "Touche les lettres une à une pour écrire le mot. Touche une lettre posée pour la reprendre. Plus tu es rapide, plus le bonus est gros.",
  tip: (q) => `${Array.from(q.data.word).length} lettres à remettre dans l’ordre.`,
  mount(host, q, t) {
    const word = witLetters(q.data.word),
      n = word.length,
      lots = witJumble(word, t.rand),
      homes = lots.map((_, i) => i),
      placed = Array(n).fill(null);
    let front = 3;
    host.innerHTML = `<div class="wl-stage">
      ${word.map((_, i) => `<i class="wl-slot" style="--i:${i}"></i>`).join("")}<i class="wl-shelf"></i>
      ${lots.map((c, i) => `<button type="button" class="wl-tile ${/[A-ZŒÆ]/.test(c) ? "" : "marked"}" style="--i:${i}"><b>${esc(c)}</b></button>`).join("")}</div>
      <div class="wt-tools">${witTool("mix", "witMix", "Mélanger")}${witTool("clear", "back", "Tout reprendre")}</div>
      <p class="wt-note" hidden></p>`;
    const stage = $(".wl-stage", host),
      slots = $$(".wl-slot", host),
      tiles = $$(".wl-tile", host),
      shelf = $(".wl-shelf", host),
      note = $(".wt-note", host);
    const place = (el, [x, y]) => (el.style.transform = `translate(${x}px,${y}px)`);
    let spot = () => [0, 0],
      drop = 0;
    const layout = () => {
      const room = host.clientWidth;
      if (!room) return;
      const gap = room < 330 ? 5 : 7,
        fit = Math.floor((room + gap) / (41 + gap)),
        cols = n <= fit ? n : Math.ceil(n / 2),
        rows = Math.ceil(n / cols),
        w = Math.min(64, Math.floor((room - gap * (cols - 1)) / cols)),
        h = Math.round(cap(w * 1.12, 48, innerHeight < 500 ? 54 : 68));
      drop = rows * (h + gap) - gap + 34;
      spot = (k, top) => {
        const row = Math.floor(k / cols),
          count = row < rows - 1 ? cols : n - cols * (rows - 1);
        return [Math.round((room - count * (w + gap) + gap) / 2) + (k % cols) * (w + gap), top + row * (h + gap)];
      };
      stage.style.cssText = `--w:${w}px;--h:${h}px;height:${stage.classList.contains("closed") ? drop - 34 : drop * 2 - 20}px`;
      shelf.style.top = drop * 2 - 34 + 6 + "px";
      slots.forEach((el, k) => place(el, spot(k, 0)));
      // Téléphone tourné : tout se range d’un coup, sans traverser l’écran.
      stage.classList.add("still");
      arrange();
      void stage.offsetWidth;
      stage.classList.remove("still");
    };
    const arrange = () => {
      tiles.forEach((el, i) => {
        const k = placed.indexOf(i);
        place(el, k < 0 ? spot(homes[i], drop) : spot(k, 0));
        el.classList.toggle("up", k >= 0);
        el.setAttribute(
          "aria-label",
          k < 0 ? `Poser la lettre ${lots[i]}` : `Reprendre la lettre ${lots[i]}, place ${k + 1}`,
        );
      });
      const next = placed.indexOf(null);
      slots.forEach((el, k) => el.classList.toggle("next", k === next));
      stage.classList.toggle("full", next < 0);
    };
    const update = () => {
      arrange();
      const full = !placed.includes(null);
      t.set(full ? placed.map((i) => lots[i]).join("") : null, full);
    };
    // Une tuile en vol passe devant les autres, mais ne leur vole pas le toucher suivant.
    const raise = (i) => {
      tiles[i].style.zIndex = ++front;
      tiles[i].classList.add("fly");
      t.after(170, () => tiles[i].classList.remove("fly"));
    };
    const add = (i) => {
      const k = placed.indexOf(null);
      if (k < 0) return;
      placed[k] = i;
      raise(i);
      t.note(witScale(k), { length: 0.24, level: 0.07 });
      update();
    };
    const remove = (k) => {
      raise(placed[k]);
      placed[k] = null;
      t.sound("tick");
      update();
    };
    const mix = () => {
      const free = homes.map((_, i) => i).filter((i) => !placed.includes(i)),
        spots = free.map((i) => homes[i]);
      if (free.length < 2) return;
      let lot = spots;
      while (lot.every((s, i) => s === spots[i])) lot = drawLots(spots, t.rand);
      free.forEach((i, k) => {
        homes[i] = lot[k];
        raise(i);
      });
      [0, 1, 2].forEach((k) => t.after(k * 45, () => witKnock(t, k * 3)));
      arrange();
    };
    stage.onclick = (e) => {
      const i = tiles.indexOf(e.target.closest(".wl-tile"));
      if (i < 0 || !t.live()) return;
      const k = placed.indexOf(i);
      if (k < 0) add(i);
      else remove(k);
    };
    $(".wt-tools", host).onclick = (e) => {
      const tool = e.target.closest("button")?.dataset.tool;
      if (!tool || !t.live()) return;
      if (tool === "mix") return mix();
      if (placed.every((i) => i === null)) return;
      placed.fill(null);
      t.sound("tick");
      update();
    };
    witKeys(t, (e) => {
      if (e.key === "Backspace") {
        const k = placed.reduce((last, i, j) => (i === null ? last : j), -1);
        if (k >= 0) remove(k);
        return true;
      }
      if (e.key.length > 1) return false;
      const i = lots.findIndex((c, j) => !placed.includes(j) && witPlain(c) === witPlain(e.key));
      if (i >= 0) add(i);
      return i >= 0 || /\p{L}/u.test(e.key);
    });
    witFit(host, layout);
    witHaste(t, 400, 4 + n, 14 + n * 3);
    // Range chaque tuile à sa vraie place. Deux lettres identiques s’échangent sans se croiser.
    const solution = () => {
      const free = new Set(lots.keys()),
        goal = word.map((c, k) =>
          placed[k] !== null && lots[placed[k]] === c && free.delete(placed[k]) ? placed[k] : null,
        );
      return goal.map((i, k) => {
        if (i !== null) return i;
        const found = [...free].find((j) => lots[j] === word[k]);
        free.delete(found);
        return found;
      });
    };
    t.wit = {
      again() {
        // Deuxième essai : les lettres bien placées restent posées.
        placed.forEach((i, k) => {
          if (i !== null && witPlain(lots[i]) !== witPlain(word[k])) placed[k] = null;
        });
        update();
        t.tip(
          placed.some((i) => i !== null)
            ? "Les lettres bien placées sont restées."
            : "Aucune lettre n’était à sa place.",
        );
      },
      finish(value, win) {
        if (value && placed.includes(null)) {
          const free = [...lots.keys()];
          placed.splice(
            0,
            n,
            ...Array.from(
              value,
              (c) =>
                free.splice(
                  free.findIndex((i) => lots[i] === c),
                  1,
                )[0],
            ),
          );
        }
        const goal = solution(),
          mine = placed.map((i) => (i === null ? "·" : lots[i])).join("");
        $(".wt-tools", host).hidden = true;
        tiles.forEach((el) => (el.disabled = true));
        stage.classList.add("closed");
        stage.style.height = drop - 34 + "px";
        const settle = () => {
          goal.forEach((i, k) => (placed[k] = i));
          arrange();
          witCascade(n, win ? 55 : 95, (k) => {
            tiles[goal[k]].classList.remove("wrong");
            tiles[goal[k]].classList.add("right");
            if (!win) t.note(witScale(k), { length: 0.24, level: 0.05 });
          });
        };
        if (win) return settle();
        if (placed.some((i) => i !== null)) {
          note.hidden = false;
          note.innerHTML = `Toi : <b>${esc(mine)}</b>`;
        }
        if (!value) return settle();
        placed.forEach((i, k) => {
          if (lots[i] !== word[k]) tiles[i].classList.add("wrong");
        });
        glide(850, () => {}, settle);
      },
    };
  },
  win: (q, value) => !!value && witPlain(value) === witPlain(q.data.word),
  solve: (q) => witLetters(q.data.word).join(""),
  miss: (q) => witJumble(witLetters(q.data.word), seeded((q.seed ?? 1) + 1)).join(""),
  given: (q, value) => value || "Aucune réponse",
  expected: (q) => witLetters(q.data.word).join(""),
  reveal: witFinish,
  retry: witAgain,
  check(q) {
    const word = String(q.data?.word ?? "").normalize("NFC");
    if (!/^\p{L}{3,12}$/u.test(word)) return "Écris un seul mot de 3 à 12 lettres, sans espace ni tiret.";
    return new Set(witPlain(word)).size < 2 ? "Il faut au moins deux lettres différentes." : "";
  },
  demo: (rand) =>
    witPick(
      [
        ["Quelle est la capitale du Danemark ?", "COPENHAGUE", "Copenhague est un port, face à la Suède."],
        ["Quelle est la capitale de l’Islande ?", "REYKJAVIK", "C’est la capitale la plus au nord de l’Europe."],
        ["Quel animal construit des barrages ?", "CASTOR", "Ses dents de devant poussent toute sa vie."],
        [
          "Quel grand instrument a 47 cordes que l’on pince à deux mains ?",
          "HARPE",
          "Ses pédales changent la hauteur des notes.",
        ],
        ["Quelle planète est la plus proche du Soleil ?", "MERCURE", "Elle fait le tour du Soleil en 88 jours."],
        [
          "Quel oiseau du grand Sud nage très bien, mais ne vole pas ?",
          "MANCHOT",
          "Le pingouin, lui, vit au nord et sait voler.",
        ],
        [
          "Dans quelle salle du château range-t-on les livres ?",
          "BIBLIOTHÈQUE",
          "Le mot vient du grec : une boîte à livres.",
        ],
        [
          "Que porte un chevalier pour se protéger ?",
          "ARMURE",
          "Une armure complète pesait souvent entre 15 et 25 kilos.",
        ],
        ["Quel objet montre le nord ?", "BOUSSOLE", "Son aiguille est un petit aimant."],
        ["Quel est le plus gros animal du monde ?", "BALEINE", "La baleine bleue peut dépasser 30 mètres."],
        [
          "Quelle lumière danse dans le ciel du Nord ? Une … boréale.",
          "AURORE",
          "Elle naît quand le vent du Soleil touche l’air, très haut.",
        ],
        ["Quel abri rond construit-on avec des blocs de neige ?", "IGLOO", "La neige protège très bien du froid."],
        ["Quel fruit porte une couronne de feuilles ?", "ANANAS", "Trois A et deux N : certaines lettres se valent !"],
        [
          "Quel artisan travaille le fer rouge sur une enclume ?",
          "FORGERON",
          "Il chauffe le fer pour pouvoir le plier.",
        ],
        ["Dans quel jeu met-on le roi en danger ?", "ÉCHECS", "« Échec et mat » met fin à la partie."],
        [
          "Dans quelle voiture tirée par des chevaux voyage un roi ?",
          "CARROSSE",
          "La galerie des carrosses de Versailles en garde de magnifiques.",
        ],
        ["Quelle montagne crache de la lave ?", "VOLCAN", "Le mot vient de Vulcain, le dieu romain du feu."],
        ["Comment s’appelle le petit de la jument ?", "POULAIN", "Il se met debout peu de temps après sa naissance."],
        ["Quel est le plus grand pays du monde ?", "RUSSIE", "Elle s’étend sur onze fuseaux horaires."],
        ["Quelle tour guide les bateaux la nuit ?", "PHARE", "Chaque phare a son propre rythme de lumière."],
        ["Qui est aux commandes d’un avion ?", "PILOTE", "À ses côtés, le copilote sait tout faire aussi."],
        ["Quelle saison suit l’hiver ?", "PRINTEMPS", "Il commence autour du 20 mars."],
      ].map(([text, word, info]) => ({ text, info, data: { word } })),
      rand,
    ),
});

/* ---- Mot caché ---- */
const witWays = [
  [1, 0],
  [0, 1],
  [1, 1],
  [1, -1],
];
// Petits mots que le hasard ne doit pas écrire dans la grille.
const witRude = /CON|CUL|PUT|NAZ|SEX|BIT|VIOL|PD|PIPI|CACA|MERD|TUE|SALOP/;
function witLines(size) {
  const lines = [];
  for (const [dx, dy] of witWays)
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const px = x - dx,
          py = y - dy;
        if (px >= 0 && py >= 0 && px < size && py < size) continue;
        const line = [];
        for (let a = x, b = y; a >= 0 && b >= 0 && a < size && b < size; a += dx, b += dy) line.push(b * size + a);
        if (line.length > 2) lines.push(line);
      }
  return lines;
}
// La grille d’une question : toujours la même pour un même tirage. Le mot n’y figure qu’une fois.
function witSoup(word, rand) {
  const n = word.length,
    size = { 3: 6, 4: 6, 5: 7, 6: 8, 7: 8 }[n] || 9,
    lines = witLines(size),
    back = [...word].reverse().join(""),
    common = "EEEEEEEAAAAAIIIISSSSNNNNRRRRTTTTOOOLLLUUUDDCCMMPPGBVHFQYJ";
  for (let round = 0; ; round++) {
    const [dx, dy] = witPick(witWays, rand),
      x = Math.floor(rand() * (size - dx * (n - 1))),
      y = Math.floor(rand() * (size - Math.abs(dy) * (n - 1))) + (dy < 0 ? n - 1 : 0),
      path = Array.from({ length: n }, (_, i) => (y + dy * i) * size + x + dx * i);
    // Des lettres du mot un peu partout, pour tromper l’œil. Après trop d’échecs, des lettres qui n’y sont pas.
    const pool = round < 50 ? common : [..."EAISNRTOLUDCMPGBVHF"].filter((c) => !word.includes(c)).join(""),
      cells = Array.from({ length: size * size }, () =>
        round < 50 && rand() < 0.3 ? witPick(word, rand) : witPick(pool, rand),
      );
    path.forEach((cell, i) => (cells[cell] = word[i]));
    let found = 0,
      rude = false;
    for (const line of lines) {
      const text = line.map((i) => cells[i]).join("");
      for (let i = 0; i + n <= text.length; i++) {
        const part = text.slice(i, i + n);
        if (part === word || part === back) found++;
      }
      rude ||= witRude.test(text.replace(word, "#")) || witRude.test([...text].reverse().join("").replace(word, "#"));
    }
    if (found === 1 && (!rude || round > 40)) return { size, cells, path };
  }
}
const witGiveUp = (label) =>
  `<button type="button" class="wt-tool wt-help" data-tool="help">${icon("info", 17)}<span>${label}</span></button>`;
addKind("grid", {
  group: "Mots et nombres",
  name: "Mot caché",
  glyph: "witGrid",
  extra: 15,
  auto: true,
  rule: "Le mot se cache dans la grille, en ligne, en colonne ou en diagonale. Glisse ton doigt de sa première à sa dernière lettre. Tu as autant d’essais que tu veux, mais la rapidité paie.",
  tip: (q) => `${witPlain(q.data.word).length} lettres à relier d’un seul trait.`,
  mount(host, q, t) {
    const word = witPlain(q.data.word),
      n = word.length,
      { size, cells, path } = witSoup(word, t.rand),
      at = (i) => [i % size, Math.floor(i / size)];
    host.innerHTML = `<div class="wg-top"><div class="wg-word" aria-live="polite">${[...word].map(() => "<i></i>").join("")}</div>${witGiveUp("Indice")}</div>
      <div class="wg-grid" data-hold tabindex="0" role="application" aria-label="Grille de ${size} lignes. Flèches pour te déplacer, Entrée pour poser le début puis la fin du mot." style="--n:${size}">
      <svg viewBox="0 0 ${size} ${size}" aria-hidden="true"><line class="glow"/><line class="core"/></svg>
      ${cells.map((c, i) => `<b style="--i:${(i % size) + Math.floor(i / size)}">${c}</b>`).join("")}<u hidden></u></div>`;
    const grid = $(".wg-grid", host),
      boxes = $$(".wg-word i", host),
      letters = $$("b", grid),
      lines = $$("line", grid),
      cursor = $("u", grid),
      help = $(".wt-help", host);
    let from = null,
      picked = [],
      mark = null,
      hinted = false,
      token = 0;
    const draw = (list, mood = "") => {
      picked = list;
      grid.dataset.mood = mood;
      const [x1, y1] = at(list[0] ?? 0),
        [x2, y2] = at(list.at(-1) ?? 0);
      for (const line of lines) {
        line.style.opacity = list.length ? "" : 0;
        line.setAttribute("x1", x1 + 0.5);
        line.setAttribute("y1", y1 + 0.5);
        line.setAttribute("x2", x2 + 0.501);
        line.setAttribute("y2", y2 + 0.5);
      }
      letters.forEach((el, i) => el.classList.toggle("on", list.includes(i)));
      const text = list.map((i) => cells[i]).join("");
      boxes.forEach((el, k) => {
        el.textContent = text[k] || "";
        el.classList.toggle("on", !!text[k]);
      });
      host.classList.toggle("long", text.length > n);
    };
    // Le ruban suit le doigt, mais reste toujours sur une ligne, une colonne ou une diagonale.
    const aim = (start, x, y) => {
      const [a, b] = at(start),
        dx = x - a - 0.5,
        dy = y - b - 0.5,
        turn = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)),
        sx = Math.sign(Math.round(Math.cos((turn * Math.PI) / 4) * 10)),
        sy = Math.sign(Math.round(Math.sin((turn * Math.PI) / 4) * 10)),
        far = sx && sy ? (Math.abs(dx) + Math.abs(dy)) / 2 : Math.max(Math.abs(dx), Math.abs(dy)),
        list = [start];
      for (let i = 1; i <= Math.round(far); i++) {
        const u = a + sx * i,
          v = b + sy * i;
        if (u < 0 || v < 0 || u >= size || v >= size) break;
        list.push(v * size + u);
      }
      return list;
    };
    const stretch = (list) => {
      if (list.length === picked.length && list.at(-1) === picked.at(-1)) return;
      if (list.length !== picked.length) t.note(witScale(list.length - 1), { length: 0.16, level: 0.055 });
      token++;
      draw(list);
    };
    const release = () => {
      const text = picked.map((i) => cells[i]).join("");
      if (text === word || [...text].reverse().join("") === word) return t.submit(word);
      if (picked.length < 2) return draw([]);
      const close = picked.filter((i) => path.includes(i)).length,
        mine = ++token;
      t.note(-8, { length: 0.16, level: 0.07, base: 330 });
      t.tip(close > 1 ? "Tu brûles ! Regarde bien autour." : `« ${text.slice(0, 9)} » n’est pas le mot.`);
      t.set(null);
      draw(picked, "no");
      t.after(480, () => mine === token && draw([]));
    };
    const spot = (e) => {
      const r = grid.getBoundingClientRect();
      return [((e.clientX - r.left) / r.width) * size, ((e.clientY - r.top) / r.height) * size];
    };
    witDrag(grid, t, {
      down(e) {
        const [x, y] = spot(e);
        if (x < 0 || y < 0 || x >= size || y >= size) return false;
        from = Math.floor(y) * size + Math.floor(x);
        cursor.hidden = true;
        mark = null;
        picked = [];
        stretch([from]);
      },
      move: (e) => stretch(aim(from, ...spot(e))),
      up: (_, lost) => (lost ? draw([]) : release()),
    });
    const hint = () => {
      hinted = true;
      letters[path[0]].classList.add("hint");
      t.tip("La première lettre est allumée.");
      t.note(12, { length: 0.4 });
      help.disabled = true;
      // Le même bouton sert ensuite à passer : un délai évite de passer sans le vouloir.
      t.after(3500, () => {
        help.disabled = false;
        help.innerHTML = icon("witFlag", 17) + "<span>Je passe</span>";
      });
    };
    help.onclick = () => {
      if (!t.live()) return;
      if (hinted) t.submit("");
      else hint();
    };
    let spotAt = Math.floor(size / 2) * (size + 1);
    witKeys(t, (e) => {
      if (document.activeElement !== grid) return false;
      const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (step) {
        const [x, y] = at(spotAt);
        spotAt = cap(y + step[1], 0, size - 1) * size + cap(x + step[0], 0, size - 1);
      } else if (e.key === "Enter" || e.key === " ") {
        if (mark === null) {
          mark = spotAt;
          picked = [];
        } else {
          mark = null;
          cursor.hidden = false;
          release();
          return true;
        }
      } else if (e.key === "Escape" && mark !== null) {
        mark = null;
        draw([]);
      } else return false;
      const [x, y] = at(spotAt);
      cursor.hidden = false;
      cursor.style.transform = `translate(${x * 100}%,${y * 100}%)`;
      if (mark !== null) stretch(aim(mark, x + 0.5, y + 0.5));
      return true;
    });
    draw([]);
    t.frame((_, time) => {
      t.bonus = (hinted ? 200 : 500) * cap((60 - time / 1000) / 54);
    });
    t.wit = {
      again() {
        draw([]);
        if (!hinted) hint();
      },
      finish(value, win) {
        cursor.hidden = help.hidden = true;
        grid.classList.add("closed");
        letters[path[0]].classList.remove("hint");
        if (win) draw(path, "yes");
        witCascade(
          n,
          win ? 50 : 130,
          (k) => {
            if (!win) {
              draw(path.slice(0, k + 1), "yes");
              t.note(witScale(k), { length: 0.24, level: 0.05 });
            }
            letters[path[k]].classList.add("lit");
            boxes[k].classList.add("lit");
          },
          () => draw(path, "yes"),
        );
      },
    };
  },
  win: (q, value) => !!value && witPlain(value) === witPlain(q.data.word),
  solve: (q) => witPlain(q.data.word),
  miss: () => "",
  given: (q, value) => value || "Mot non trouvé",
  expected: (q) => witPlain(q.data.word),
  reveal: witFinish,
  retry: witAgain,
  check(q) {
    const word = witPlain(q.data?.word);
    if (!/^[A-Z]{3,8}$/.test(word)) return "Écris un seul mot de 3 à 8 lettres, sans espace ni tiret.";
    return new Set(word).size < 2 ? "Il faut au moins deux lettres différentes." : "";
  },
  demo: (rand) =>
    witPick(
      [
        ["Trouve la capitale de la Norvège.", "OSLO", "Oslo est au fond d’un long fjord."],
        ["Trouve la capitale de la Finlande.", "HELSINKI", "Helsinki est au bord de la mer Baltique."],
        ["Trouve le nom de la monnaie danoise.", "COURONNE", "La Suède et la Norvège ont aussi leur couronne."],
        ["Trouve le roi des animaux.", "LION", "Le lion rugit si fort qu’on l’entend à des kilomètres."],
        ["Trouve l’animal du drapeau breton.", "HERMINE", "Le drapeau breton porte onze mouchetures d’hermine."],
        ["Trouve la planète célèbre pour ses anneaux.", "SATURNE", "Ses anneaux sont faits surtout de glace."],
        ["Trouve le métal liquide des vieux thermomètres.", "MERCURE", "Il reste liquide à température ambiante."],
        ["Trouve la capitale du Portugal.", "LISBONNE", "Lisbonne est bâtie sur des collines, près de l’océan."],
        ["Trouve la petite cornemuse bretonne.", "BINIOU", "On la joue souvent avec la bombarde."],
        ["Trouve un oiseau de nuit aux grandes aigrettes.", "HIBOU", "La chouette, elle, n’a pas d’aigrettes."],
        ["Trouve l’arbre qui porte des glands.", "CHÊNE", "Certains chênes vivent plus de mille ans."],
        ["Trouve le fleuve qui traverse Paris.", "SEINE", "Elle se jette dans la Manche, au Havre."],
        [
          "Trouve le nom français du bateau viking.",
          "DRAKKAR",
          "Les Vikings, eux, disaient plutôt « skeid » ou « snekkja ».",
        ],
        ["Trouve la plus haute montagne du monde.", "EVEREST", "Son sommet dépasse 8 800 mètres."],
        ["Trouve l’astre qui tourne autour de la Terre.", "LUNE", "Elle nous montre toujours la même face."],
        ["Trouve le nombre qui ne change rien quand on l’ajoute.", "ZÉRO", "Cinq plus zéro font toujours cinq."],
        ["Trouve la capitale de l’Italie.", "ROME", "On la surnomme la Ville éternelle."],
        [
          "Trouve le fromage à gros trous… qui vient de Suisse.",
          "EMMENTAL",
          "Les trous viennent du gaz formé pendant l’affinage.",
        ],
        [
          "Trouve la pièce la plus puissante des échecs.",
          "DAME",
          "Elle va aussi loin qu’elle veut, dans tous les sens.",
        ],
        ["Trouve l’abri des navires.", "PORT", "La rade de Brest est l’un des plus vastes abris naturels d’Europe."],
      ].map(([text, word, info]) => ({ text, info, data: { word } })),
      rand,
    ),
});

/* ---- L’horloge ---- */
// Chiffres de 6 points sur 9 : une valeur par ligne, le point de gauche vaut 32.
const witDigitRows = [
  [30, 51, 51, 51, 51, 51, 51, 51, 30],
  [12, 28, 60, 12, 12, 12, 12, 12, 63],
  [30, 51, 3, 3, 6, 12, 24, 48, 63],
  [30, 51, 3, 3, 14, 3, 3, 51, 30],
  [6, 14, 30, 54, 54, 63, 6, 6, 6],
  [63, 48, 48, 62, 3, 3, 3, 51, 30],
  [30, 51, 48, 48, 62, 51, 51, 51, 30],
  [63, 3, 3, 6, 6, 12, 12, 12, 12],
  [30, 51, 51, 51, 30, 51, 51, 51, 30],
  [30, 51, 51, 51, 31, 3, 3, 51, 30],
];
const witDialSize = 144;
const witInks = (list) => list.map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
let witFace = null;
// Le cadran ne change jamais : il est peint une seule fois, point par point.
function witDialFace() {
  if (witFace) return witFace;
  const size = witDialSize,
    c = size / 2 - 0.5,
    px = new Uint8ClampedArray(size * size * 4),
    gold = witInks(witGolds),
    blue = witInks(["#070b22", "#0a1030", "#0e1740", "#132053", "#1a2c6b", "#233a86"]),
    dot = (x, y, color) => px.set([...color, 255], (y * size + x) * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const dx = x - c,
        dy = y - c,
        r = Math.hypot(dx, dy),
        a = Math.atan2(dx, -dy),
        light = -(dx + dy) / (r || 1) / Math.SQRT2,
        grain = (x + y) % 2 ? 0.16 : -0.16;
      if (r > 71.5) continue;
      if (r > 70.2 || (r > 58.4 && r < 59.6)) dot(x, y, gold[0]);
      else if (r >= 59.6) {
        // L’anneau d’or : bombé, éclairé par en haut à gauche.
        const bend = r > 67.5 ? light : r < 62 ? -light : light * 0.25;
        dot(x, y, gold[Math.round(cap(4.3 + bend * 2.5 + grain, 1, 7))]);
      } else {
        const star = Math.abs(Math.cos(a * 4)) ** 14 * (Math.round((a * 4) / Math.PI) % 2 ? 17 : 29) + 4,
          half = Math.sin(a * 4) * Math.cos(a * 4) > 0;
        const tone = r < star ? (half ? 5 : 4) : cap(3.4 - r / 24 + grain * 2, 0.6, 3);
        dot(x, y, blue[Math.round(tone)]);
      }
    }
  const pale = [226, 236, 255],
    dim = [108, 138, 205];
  for (let m = 0; m < 60; m++) {
    const a = (m * Math.PI) / 30,
      big = m % 5 === 0;
    for (let r = big ? 52 : 55; r <= 56; r += 0.5)
      for (const side of big ? [-0.5, 0.5] : [0])
        dot(
          Math.round(c + Math.sin(a) * r + Math.cos(a) * side),
          Math.round(c - Math.cos(a) * r + Math.sin(a) * side),
          big ? pale : dim,
        );
    if (!big) continue;
    // Un clou brillant par heure sur l’anneau.
    const x = Math.round(c + Math.sin(a) * 65 - 1),
      y = Math.round(c - Math.cos(a) * 65 - 1);
    for (let j = -1; j < 4; j++)
      for (let i = -1; i < 4; i++) {
        const edge = i < 0 || j < 0 || i > 2 || j > 2;
        if (!edge || (i >= 0 && i < 3) || (j >= 0 && j < 3))
          dot(x + i, y + j, edge ? gold[1] : i + j < 2 ? gold[7] : gold[5]);
      }
  }
  for (let h = 1; h <= 12; h++) {
    const a = (h * Math.PI) / 6,
      text = String(h),
      w = text.length * 7 - 1,
      x = Math.round(c + Math.sin(a) * 43 - w / 2 + 0.5),
      y = Math.round(c - Math.cos(a) * 43 - 4);
    for (const [ox, oy, color] of [
      [1, 1, blue[0]],
      [0, 0, pale],
    ])
      [...text].forEach((d, k) =>
        witDigitRows[d].forEach((row, j) => {
          for (let i = 0; i < 6; i++) if (row & (32 >> i)) dot(x + k * 7 + i + ox, y + j + oy, color);
        }),
      );
  }
  return (witFace = px);
}
// La demi-largeur d’une aiguille à la distance u du centre. 0 = rien.
const witMinuteShape = (u) => (u < -11 || u > 53 ? 0 : u < 0 ? 2.3 : u < 38 ? 1.5 + u * 0.045 : (53 - u) * 0.215);
const witHourShape = (u) =>
  u < -9 || u > 34 ? 0 : u < 0 ? 2.8 : u < 15 ? 2.1 : u < 21 ? 2.1 + (u - 15) * 0.5 : (34 - u) * 0.395;
function witHand(px, angle, shape, [light, dark], sparse) {
  const size = witDialSize,
    c = size / 2 - 0.5,
    sin = Math.sin(angle),
    cos = Math.cos(angle),
    lit = -(cos + sin),
    ink = [4, 6, 16];
  const put = (x, y, color, strength) => {
    const k = (y * size + x) * 4;
    for (let i = 0; i < 3; i++) px[k + i] += (color[i] - px[k + i]) * strength;
  };
  const inside = (dx, dy, grow) => {
    const u = dx * sin - dy * cos,
      v = dx * cos + dy * sin,
      w = shape(u) || (grow && (shape(u - grow) || shape(u + grow)));
    return w > 0 && Math.abs(v) <= w + grow ? (v * lit > 0 ? 1 : 2) : 0;
  };
  for (let y = 14; y < size - 14; y++)
    for (let x = 14; x < size - 14; x++) {
      const dx = x - c,
        dy = y - c;
      // Trop loin de l’axe de l’aiguille : rien à peindre.
      if (Math.abs(dx * cos + dy * sin) > 10) continue;
      const side = inside(dx, dy, 0);
      if (side) {
        if (!sparse || (x + y) % 2) put(x, y, side === 1 ? light : dark, 1);
      } else if (sparse) continue;
      else if (inside(dx, dy, 1)) put(x, y, ink, 1);
      else if (inside(dx - 2, dy - 2, 1)) put(x, y, ink, 0.45);
    }
}
const witHands = {
  play: [witInks(["#fffbe0", "#f0c654"]), witInks(["#ffffff", "#aecbff"])],
  good: [witInks(["#eafff2", "#7fd9a8"]), witInks(["#d8ffe9", "#5fbf8c"])],
  bad: [witInks(["#ffb3ab", "#e0685f"]), witInks(["#ffb3ab", "#e0685f"])],
};
// layers : [minutes depuis midi, couleurs, tramé ou non], du fond vers le devant.
function witDrawDial(ctx, layers) {
  const image = new ImageData(new Uint8ClampedArray(witDialFace()), witDialSize, witDialSize);
  for (const [time, tone, sparse] of layers) {
    witHand(image.data, (time * Math.PI) / 360, witHourShape, witHands[tone][0], sparse);
    witHand(image.data, (time * Math.PI) / 30, witMinuteShape, witHands[tone][1], sparse);
  }
  ctx.putImageData(image, 0, 0);
  const dot = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  dot(68, 69, 8, 6, witGolds[0]);
  dot(69, 68, 6, 8, witGolds[0]);
  dot(69, 69, 6, 6, witGolds[5]);
  dot(69, 69, 4, 3, witGolds[7]);
}
const witTime = (v) => `${Math.floor(witMod(v, 720) / 60) || 12}\u00a0h\u00a0${String(witMod(v, 60)).padStart(2, "0")}`;
const witNumbers =
  "zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf vingt".split(
    " ",
  );
const witSpell = (n) =>
  n <= 20
    ? witNumbers[n]
    : ["", "", "vingt", "trente", "quarante", "cinquante"][Math.floor(n / 10)] +
      (n % 10 ? "-" + witNumbers[n % 10] : "");
// Toutes les façons courantes de dire une heure.
function witTellings(v) {
  const h = Math.floor(witMod(v, 720) / 60) || 12,
    m = witMod(v, 60),
    hour = (x) => (x === 1 ? "une heure" : witSpell(x) + " heures"),
    after = (h % 12) + 1,
    list = [hour(h) + (m ? " " + witSpell(m) : "")];
  if (m === 15) list.push(hour(h) + " et quart");
  if (m === 30) list.push(hour(h) + " et demie");
  if (m === 45) list.push(hour(after) + " moins le quart");
  if (m > 30 && m !== 45) list.push(hour(after) + " moins " + witSpell(60 - m));
  return list;
}
// Quand l’énoncé donne déjà l’heure, l’affichage en chiffres rendrait la question trop facile : il reste caché.
function witTold(q) {
  const text = normal(q.text);
  const digits = [...text.matchAll(/(\d{1,2}) ?(?:h|:)(?: ?(\d{2}))?/g)].some(
    ([, h, m]) => witMod(h * 60 + Number(m || 0) - q.data.time, 720) === 0,
  );
  return (
    digits ||
    witTellings(q.data.time).some((say) =>
      new RegExp(normal(say) + "(?![a-z -]*(quart|demi|moins|cinq|dix|vingt|trente|quarante))").test(text),
    )
  );
}
const witStepper = (
  unit,
  label,
) => `<div class="wd-step"><button type="button" class="wt-key" data-hold data-move="${unit}" aria-label="Avancer ${label}">${icon("plus", 20)}</button>
  <span><b></b><small>${unit === 60 ? "h" : "min"}</small></span>
  <button type="button" class="wt-key" data-hold data-move="-${unit}" aria-label="Reculer ${label}">${icon("witMinus", 20)}</button></div>`;
addKind("dial", {
  group: "Mots et nombres",
  name: "L’horloge",
  glyph: "witDial",
  extra: 8,
  rule: "Tourne la grande aiguille du bout du doigt : la petite suit, comme sur une vraie montre. Tu peux aussi attraper la petite, ou utiliser les boutons − et +.",
  tip: () => "Tourne les aiguilles du bout du doigt.",
  mount(host, q, t) {
    const told = witTold(q);
    // Le départ est tiré au hasard, à une heure au moins de la réponse.
    let goal = witMod(q.data.time + 60 + 5 * Math.floor(t.rand() * 121), 720),
      shown = goal,
      touched = false,
      hour = false,
      quiet = 0,
      stale = true;
    host.innerHTML = `${witStepper(60, "d’une heure")}<div class="wd-clock" data-hold tabindex="0" role="slider" aria-label="Horloge" aria-valuemin="0" aria-valuemax="719"><canvas width="${witDialSize}" height="${witDialSize}"></canvas></div>${witStepper(5, "de cinq minutes")}`;
    const clock = $(".wd-clock", host),
      ctx = $("canvas", host).getContext("2d"),
      [hours, minutes] = $$(".wd-step b", host);
    const show = (v, open = !told) => {
      hours.textContent = open ? Math.floor(witMod(v, 720) / 60) || 12 : "··";
      minutes.textContent = open ? String(witMod(v, 60)).padStart(2, "0") : "··";
    };
    const turn = (by) => {
      if (!by) return;
      const before = Math.floor(goal / 60);
      goal += by;
      touched = stale = true;
      const v = witMod(goal, 720);
      show(v);
      clock.setAttribute("aria-valuenow", v);
      clock.setAttribute("aria-valuetext", witTime(v));
      if (t.time > quiet) {
        quiet = t.time + 34;
        if (Math.floor(goal / 60) !== before) t.note(12, { length: 0.42, level: 0.04 });
        else witKnock(t, witMod(goal, 60) / 5);
      }
      t.set(v, true);
    };
    const point = (e) => {
      const r = clock.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width - 0.5,
        y = (e.clientY - r.top) / r.height - 0.5;
      return { turn: witMod(Math.atan2(x, -y) / (2 * Math.PI), 1), far: Math.hypot(x, y) };
    };
    const gap = (a, b) => Math.abs(witMod(a - b + 0.5, 1) - 0.5);
    const follow = (e) => {
      const p = point(e);
      if (p.far < 0.05) return;
      if (hour) return turn(60 * Math.round((witMod(p.turn * 720 - goal + 360, 720) - 360) / 60));
      turn(witMod(Math.round(p.turn * 12) * 5 - goal + 30, 60) - 30);
    };
    witDrag(clock, t, {
      down(e) {
        const p = point(e);
        // Près du centre et du côté de la petite aiguille : c’est elle que l’on attrape.
        hour = p.far < 0.27 && gap(p.turn, goal / 720) < 0.07 && gap(p.turn, goal / 720) < gap(p.turn, goal / 60);
        follow(e);
      },
      move: follow,
    });
    for (const button of $$("[data-move]", host)) witHold(button, t, () => turn(Number(button.dataset.move)));
    witKeys(t, (e) => {
      const by = { ArrowRight: 5, ArrowLeft: -5, ArrowUp: 60, ArrowDown: -60 }[e.key];
      if (by) turn(by);
      return !!by;
    });
    const draw = () => witDrawDial(ctx, [[shown, "play"]]);
    t.frame((dt, time) => {
      const gapLeft = goal - shown;
      if (!touched && !t.calm) {
        // Tant que personne n’a touché l’horloge, l’aiguille avance et recule doucement : elle invite à la tourner.
        const sway = Math.sin(Math.PI * cap(((time % 3000) - 700) / 1200)) ** 2 * 3.5;
        stale = shown !== goal + sway;
        shown = goal + sway;
      } else if (gapLeft) {
        shown = t.calm || Math.abs(gapLeft) < 0.04 ? goal : shown + gapLeft * (1 - Math.exp(-dt / 65));
        stale = true;
      }
      if (stale) draw();
      stale = false;
    });
    show(goal);
    clock.setAttribute("aria-valuetext", witTime(goal));
    draw();
    witHaste(t, 400, 4, 30);
    t.wit = {
      again(value) {
        t.tip(value === null ? "Règle les aiguilles, puis valide." : `Ce n’était pas ${witTime(value)}.`);
        t.set(null);
      },
      finish(value, win) {
        const from = value ?? goal,
          way = witMod(q.data.time - from + 360, 720) - 360;
        host.classList.add("told");
        const paint = (v) => {
          const layers = [[v, "good"]];
          if (!win && value !== null && way) layers.unshift([from, "bad", true]);
          witDrawDial(ctx, layers);
          show(Math.round(v), true);
        };
        if (win) return paint(q.data.time);
        let last = null;
        glide(500 + Math.abs(way) * 4.2, (u) => {
          const v = from + way * (u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2),
            step = Math.floor(v / 15);
          if (last !== null && step !== last) witKnock(t, witMod(step, 12), 0.025);
          last = step;
          paint(v);
        });
      },
    };
  },
  win: (q, value) => typeof value === "number" && witMod(Math.round(value) - q.data.time, 720) === 0,
  solve: (q) => q.data.time,
  miss: (q) => witMod(q.data.time + 65, 720),
  given: (q, value) => (value === null || value === undefined ? "Aucune réponse" : witTime(value)),
  expected: (q) => witTime(q.data.time),
  reveal: witFinish,
  retry: witAgain,
  check(q) {
    const { time } = q.data || {};
    return Number.isInteger(time) && time >= 0 && time < 720 && time % 5 === 0
      ? ""
      : "Choisis une heure entre 0 h 00 et 11 h 55, de cinq en cinq minutes.";
  },
  demo(rand) {
    const at = (h, m = 0) => h * 60 + m,
      say = (v) => `${Math.floor(v / 60)}\u00a0h${v % 60 ? "\u00a0" + String(v % 60).padStart(2, "0") : ""}`,
      long = (d) => (d < 60 ? `${d}\u00a0min` : say(d)),
      five = (a, b) => a + 5 * Math.floor(rand() * ((b - a) / 5 + 1));
    const kind = Math.floor(rand() * 8);
    if (kind < 2) {
      const time = five(0, 715),
        tell = witTellings(time).at(-1);
      return {
        text: `Mets l’horloge à l’heure : ${tell}.`,
        info: `En chiffres, cela s’écrit ${witTime(time)}.`,
        data: { time },
      };
    }
    if (kind < 5) {
      const d = five(35, 175),
        from = five(at(7), at(20)),
        [text, back] = witPick(
          [
            ["Le train part à {a} et roule {d}. Quand arrive-t-il ?"],
            ["Le gâteau entre au four à {a} pour {d}. Quand est-il prêt ?"],
            ["Le film commence à {a} et dure {d}. Quand finit-il ?"],
            ["Le bateau arrive à {a} après {d} de mer. Quand est-il parti ?", true],
            ["Le match est à {a}. Tu pars {d} avant. À quelle heure ?", true],
            ["Le roi part à cheval à {a} et rentre {d} plus tard. À quelle heure ?"],
          ],
          rand,
        ),
        end = back ? from - d : from + d;
      return {
        text: text.replace("{a}", say(from)).replace("{d}", long(d)),
        info: `${say(from)} ${back ? "moins" : "plus"} ${long(d)}, cela fait ${say(witMod(end, 1440))}.`,
        data: { time: witMod(end, 720) },
      };
    }
    const [text, time, info] = witPick(
      [
        ["À quelle heure pile les deux aiguilles sont-elles l’une sur l’autre ?", 0, "C’est à midi et à minuit."],
        [
          "À quelle heure pile les deux aiguilles forment-elles une ligne droite ?",
          at(6),
          "À 6\u00a0h, l’une est tout en haut, l’autre tout en bas.",
        ],
        [
          "Le Titanic a sombré le 15 avril 1912. À quelle heure, à l’horloge du bord ?",
          at(2, 20),
          "Il avait heurté l’iceberg à 23\u00a0h\u00a040, la veille.",
        ],
        [
          "Le 11 novembre 1918, à quelle heure les combats se sont-ils arrêtés ?",
          at(11),
          "La onzième heure du onzième jour du onzième mois.",
        ],
        [
          "Il est 18\u00a0h à Paris. Quelle heure est-il à Londres ?",
          at(5),
          "Londres a toujours une heure de moins que Paris.",
        ],
        [
          "Il est 9\u00a0h à Paris. Quelle heure est-il à Helsinki ?",
          at(10),
          "Helsinki a toujours une heure de plus que Paris.",
        ],
        [
          "En hiver, il est midi à Paris. Quelle heure est-il à Tokyo ?",
          at(8),
          "Il y a huit heures d’écart : là-bas, il est 20\u00a0h.",
        ],
        [
          "En hiver, il est 20\u00a0h à Paris. Quelle heure est-il à Reykjavik ?",
          at(7),
          "L’Islande garde la même heure toute l’année.",
        ],
        [
          "Tu te couches à 22\u00a0h\u00a015 et tu dors 8\u00a0h. À quelle heure te réveilles-tu ?",
          at(6, 15),
          "1\u00a0h\u00a045 jusqu’à minuit, puis encore 6\u00a0h\u00a015.",
        ],
        ["Il est 3\u00a0h. Dans un quart de jour, quelle heure sera-t-il ?", at(9), "Un quart de jour dure 6 heures."],
        [
          "Il est 10\u00a0h\u00a010. Quelle heure était-il il y a une demi-journée ?",
          at(10, 10),
          "Douze heures plus tôt, les aiguilles étaient au même endroit.",
        ],
        [
          "La montre avance de dix minutes et indique 8\u00a0h\u00a005. Quelle est la vraie heure ?",
          at(7, 55),
          "Une montre qui avance montre une heure trop tardive.",
        ],
        [
          "La montre retarde d’un quart d’heure et indique 4\u00a0h\u00a050. Quelle est la vraie heure ?",
          at(5, 5),
          "Une montre qui retarde montre une heure déjà passée.",
        ],
        [
          "Le clocher sonne sept coups, puis une demi-heure passe. Quelle heure est-il ?",
          at(7, 30),
          "Un coup par heure : il était 7\u00a0h.",
        ],
      ],
      rand,
    );
    return { text, info, data: { time } };
  },
});

/* ---- Le coffre du roi ---- */
const witSecrets = new WeakMap();
const witSecretSize = (q) => (q.data.tries >= 7 ? 4 : 3);
const witDigits = (rand, n) => drawLots([..."0123456789"], rand, n).join("");
// Le code d’une question : écrit par le créateur, ou tiré de la graine, ou gardé en mémoire pour ce tour.
function witCode(q) {
  if (q.data.code) return String(q.data.code);
  if (q.seed !== undefined && q.seed !== null) return witDigits(seeded(q.seed), witSecretSize(q));
  if (!witSecrets.has(q)) witSecrets.set(q, witDigits(seeded(Math.floor(performance.now() * 1000)), witSecretSize(q)));
  return witSecrets.get(q);
}
// [bien placés, mal placés]
function witPegs(guess, code) {
  const exact = [...guess].filter((c, i) => c === code[i]).length,
    shared = [..."0123456789"].reduce((sum, d) => sum + Math.min(guess.split(d).length, code.split(d).length) - 1, 0);
  return [exact, shared - exact];
}
// side : largeur libre de chaque côté des molettes.
function witPaintDoor(canvas, w, h, side) {
  const ink = witInk(canvas, w, h),
    rand = seeded(5),
    g = witGolds;
  for (let y = 0; y < h; y++) ink(0, y, w, 1, g[y < h * 0.14 ? 5 : y < h * 0.62 ? 4 : 3]);
  // L’or brossé : de petites rayures, et deux reflets en biais.
  for (let i = 0; i < w * 0.7; i++) {
    const y = Math.floor(rand() * h);
    ink(
      Math.floor(rand() * w),
      y,
      3 + Math.floor(rand() * 14),
      1,
      g[y < h * 0.14 ? 6 : y < h * 0.62 ? (rand() < 0.5 ? 5 : 3) : rand() < 0.5 ? 4 : 2],
    );
  }
  for (const [at, wide] of [
    [0.2, 7],
    [0.27, 2],
    [0.78, 5],
  ])
    for (let y = 0; y < h; y++) ink(Math.round(w * at + (h - y) * 0.45), y, wide, 1, y < h * 0.62 ? g[6] : g[5]);
  const frame = (x, y, dx, dy, light, dark) => {
    ink(x, y, dx, 1, light);
    ink(x, y, 1, dy, light);
    ink(x, y + dy - 1, dx, 1, dark);
    ink(x + dx - 1, y, 1, dy, dark);
  };
  frame(0, 0, w, h, g[0], g[0]);
  frame(1, 1, w - 2, h - 2, g[7], g[1]);
  frame(2, 2, w - 4, h - 4, g[6], g[2]);
  frame(7, 7, w - 14, h - 14, g[1], g[6]);
  frame(8, 8, w - 16, h - 16, g[2], g[5]);
  const rivet = (x, y) => {
    ink(x, y, 3, 3, g[1]);
    ink(x, y, 2, 2, g[7]);
    ink(x + 1, y + 1, 1, 1, g[5]);
  };
  const across = Math.max(4, Math.round((w - 12) / 22)),
    down = Math.max(3, Math.round((h - 12) / 20));
  for (let i = 0; i <= across; i++) for (const y of [3, h - 6]) rivet(Math.round(3 + (i * (w - 9)) / across), y);
  for (let i = 1; i < down; i++) for (const x of [3, w - 6]) rivet(x, Math.round(3 + (i * (h - 9)) / down));
  // Une couronne gravée de chaque côté, si la place le permet.
  const k = side > 48 ? 2 : side > 33 ? 1 : 0;
  if (!k) return;
  const wide = 13 * k + 6,
    tall = 9 * k + 6,
    y = Math.round((h - tall) / 2);
  for (const mid of [(9 + side) / 2, w - (9 + side) / 2]) {
    const x = Math.round(mid - wide / 2);
    ink(x, y, wide, tall, g[1]);
    frame(x, y, wide, tall, g[0], g[6]);
    witCrowned(ink, x + 3, y + 3, k);
  }
}
function witPaintTreasure(canvas, w, h) {
  const ink = witInk(canvas, w, h),
    rand = seeded(11),
    g = witGolds;
  ink(0, 0, w, h, "#0b0604");
  // La lumière du trésor monte du tas d’or, en paliers tramés.
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const glow =
          1.25 - Math.hypot((x - w / 2) / (w * 0.56), (y - h * 0.95) / (h * 1.05)) + ((x + y) % 2 ? 0.05 : -0.05),
        tone = ["", "#1d0f05", "#331b08", "#52300c", "#7c4e12"][Math.floor(cap(glow) * 4.99)];
      if (tone) ink(x, y, 1, 1, tone);
    }
  for (let i = 0; i < 4; i++) ink(0, Math.round(h * 0.16) + i * 13, w, 1, "#00000055");
  const top = (x) => h * (0.84 - 0.44 * Math.exp(-(((x - w / 2) / (w * 0.27)) ** 2)) - 0.06 * Math.sin(x * 0.21));
  const coins = [];
  for (let i = 0; i < w * 5; i++) {
    const x = rand() * (w + 8) - 4,
      y = top(x) + rand() ** 1.4 * (h - top(x) + 4);
    coins.push([Math.round(x), Math.round(y)]);
  }
  coins.sort((a, b) => a[1] - b[1]);
  for (const [x, y] of coins) {
    const k = Math.floor(rand() * 3);
    ink(x + 1, y, 5, 1, g[6 - (k > 1)]);
    ink(x, y + 1, 7, 1, g[5]);
    ink(x + 2, y + 1, 2, 1, g[7 - (k > 0)]);
    ink(x + 1, y + 2, 5, 1, g[3]);
    ink(x + 1, y + 3, 5, 1, g[1]);
  }
  for (let i = 0; i < Math.round(w / 20); i++) {
    const x = Math.round(w * (0.1 + 0.8 * rand())),
      y = Math.round(top(x) + 6 + rand() * (h - top(x) - 14)),
      [light, mid, dark] = witPick(
        [
          ["#ffd0d0", "#e0525a", "#7a1c2e"],
          ["#d4e4ff", "#4a72dc", "#13236c"],
          ["#d9ffe9", "#3fae78", "#0f4a34"],
        ],
        rand,
      );
    ink(x + 1, y, 4, 1, light);
    ink(x, y + 1, 6, 2, mid);
    ink(x + 1, y + 1, 2, 1, light);
    ink(x + 1, y + 3, 4, 1, mid);
    ink(x + 2, y + 4, 2, 1, dark);
    ink(x + 4, y + 2, 2, 1, dark);
  }
  // La couronne du roi, deux fois plus grosse, posée sur le tas.
  witCrowned(ink, Math.round(w / 2 - 13), Math.round(top(w / 2) - 15), 2);
}
addKind("code", {
  group: "Mots et nombres",
  name: "Le coffre du roi",
  glyph: "witCode",
  extra: 60,
  auto: true,
  rule: "Règle les molettes, puis essaie le code. Une pastille pleine : un chiffre est bien placé. Une pastille vide : un chiffre est dans le code, mais ailleurs. Ouvre le coffre avant d’avoir épuisé tes essais.",
  tip(q) {
    const code = witCode(q);
    return `${code.length} chiffres, ${new Set(code).size === code.length ? "tous différents" : "et au moins un revient"}.`;
  },
  mount(host, q, t) {
    // Sans graine, le code change à chaque partie mais reste le même pendant tout le tour.
    if (!q.data.code && (q.seed === undefined || q.seed === null))
      witSecrets.set(q, witDigits(t.rand, witSecretSize(q)));
    const code = witCode(q),
      n = code.length,
      guesses = [],
      wheels = Array.from({ length: n }, () => ({ at: 0, goal: 0, held: false, speed: 0 }));
    let tries = q.data.tries,
      size = "";
    host.innerHTML = `<div class="wv-safe"><canvas class="wv-gold" aria-hidden="true"></canvas>
      <div class="wv-stars" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i style="--i:${i}"></i>`).join("")}</div>
      <div class="wv-door"><canvas aria-hidden="true"></canvas><i class="wv-bolt"></i><i class="wv-bolt"></i><div class="wv-wheels">${wheels
        .map(
          (
            _,
            i,
          ) => `<div class="wv-wheel" data-w="${i}"><button type="button" data-by="1" aria-label="Molette ${i + 1} : chiffre suivant">${icon("witUp", 20)}</button>
          <div class="wv-drum" data-hold tabindex="0" role="spinbutton" aria-label="Molette ${i + 1}" aria-valuemin="0" aria-valuemax="9" aria-valuenow="0">${[..."0123456789"].map((d) => `<b>${d}</b>`).join("")}</div>
          <button type="button" data-by="-1" aria-label="Molette ${i + 1} : chiffre précédent">${icon("down", 20)}</button></div>`,
        )
        .join("")}</div></div></div>
      <div class="wv-side"><button type="button" class="btn primary wv-try">${icon("witCode", 19)}Essayer</button>
      <p class="wv-legend"><span><i class="full"></i>bien placé</span><span><i></i>mal placé</span></p>
      <ol class="wv-log" aria-live="polite"></ol></div>`;
    const drums = $$(".wv-drum", host),
      safe = $(".wv-safe", host),
      log = $(".wv-log", host),
      button = $(".wv-try", host);
    const rows = () => {
      log.style.setProperty("--n", n);
      log.innerHTML = Array.from({ length: tries }, (_, i) => {
        const guess = guesses[i];
        if (!guess) return `<li class="${i === guesses.length ? "now" : ""}"><small>${i + 1}</small></li>`;
        const [good, near] = witPegs(guess, code),
          last = i === guesses.length - 1;
        return `<li class="tried ${last ? "last" : ""}" aria-label="Essai ${i + 1} : ${[...guess].join(" ")}. ${good} bien placé${good > 1 ? "s" : ""}, ${near} mal placé${near > 1 ? "s" : ""}."><small>${i + 1}</small><b>${guess}</b><span>${Array.from({ length: n }, (_, k) => `<i style="--k:${k}" class="${k < good ? "full" : k < good + near ? "near" : ""}"></i>`).join("")}</span></li>`;
      }).join("");
    };
    const roll = (i) => {
      const { at } = wheels[i];
      [...drums[i].children].forEach((el, d) => {
        const gap = witMod(d - at + 5, 10) - 5;
        el.style.transform = `translateY(${gap * 100}%)`;
        el.style.opacity = Math.abs(gap) < 1.6 ? 1 : 0;
      });
    };
    const settle = (i, goal) => {
      const wheel = wheels[i];
      if (wheel.goal === goal) return;
      wheel.goal = goal;
      drums[i].setAttribute("aria-valuenow", witMod(goal, 10));
      if (t.time > (wheel.quiet || 0)) witKnock(t, witMod(goal, 10), 0.04);
      wheel.quiet = t.time + 30;
    };
    drums.forEach((drum, i) => {
      const wheel = wheels[i];
      let y0, at0, yLast, tLast;
      witDrag(drum, t, {
        down(e) {
          [y0, at0, yLast, tLast] = [e.clientY, wheel.at, e.clientY, e.timeStamp];
          wheel.held = true;
          wheel.speed = 0;
        },
        move(e) {
          const tall = drum.clientHeight;
          if (e.timeStamp > tLast)
            wheel.speed = wheel.speed * 0.5 + ((yLast - e.clientY) / tall / (e.timeStamp - tLast)) * 0.5;
          [yLast, tLast] = [e.clientY, e.timeStamp];
          wheel.at = at0 + (y0 - e.clientY) / tall;
          settle(i, Math.round(wheel.at));
          roll(i);
        },
        up(e, lost) {
          wheel.held = false;
          // Un geste lancé fait encore avancer la molette de quelques crans.
          if (!lost && e.timeStamp - tLast < 60) settle(i, Math.round(wheel.at + cap(wheel.speed * 170, -4, 4)));
        },
      });
    });
    $(".wv-wheels", host).addEventListener("click", (e) => {
      const arrow = e.target.closest("[data-by]");
      if (!arrow || !t.live()) return;
      const i = Number(arrow.parentNode.dataset.w);
      settle(i, wheels[i].goal + Number(arrow.dataset.by));
    });
    t.frame((dt) => {
      wheels.forEach((wheel, i) => {
        if (wheel.held || wheel.at === wheel.goal) return;
        const gap = wheel.goal - wheel.at;
        wheel.at = t.calm || Math.abs(gap) < 0.01 ? wheel.goal : wheel.at + gap * (1 - Math.exp(-dt / 62));
        roll(i);
      });
    });
    const test = () => {
      const guess = wheels.map((w) => witMod(w.goal, 10)).join("");
      if (guesses.includes(guess)) {
        t.tip(`Tu as déjà essayé ${guess}.`);
        return t.sound("tick");
      }
      guesses.push(guess);
      rows();
      const [good, near] = witPegs(guess, code),
        left = tries - guesses.length;
      t.bonus = tries > 1 ? (500 * left) / (tries - 1) : 500;
      if (guess === code || !left) return t.submit(guess);
      t.set(null);
      for (let k = 0; k < good + near; k++)
        t.after(120 + k * 90, () => t.note(k < good ? 12 + witScale(k) : witScale(k), { length: 0.22, level: 0.06 }));
      if (!good && !near) t.note(-10, { length: 0.16, level: 0.06 });
      t.tip(left === 1 ? "Dernier essai : réfléchis bien !" : `Encore ${left} essais.`);
    };
    button.onclick = () => t.live() && test();
    witKeys(t, (e) => {
      const i = Math.max(0, drums.indexOf(document.activeElement)),
        by = { ArrowUp: 1, ArrowDown: -1 }[e.key],
        side = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (by) settle(i, wheels[i].goal + by);
      else if (side) drums[cap(i + side, 0, n - 1)].focus();
      else if (/^\d$/.test(e.key)) {
        const now = wheels[i].goal;
        settle(i, now + witMod(Number(e.key) - now + 5, 10) - 5);
        drums[Math.min(i + 1, n - 1)].focus();
      } else if (e.key === "Enter") test();
      else return false;
      return true;
    });
    witFit(host, () => {
      const w = Math.ceil(safe.clientWidth / 2),
        h = Math.ceil(safe.clientHeight / 2);
      if (!w || size === `${w},${h}`) return;
      size = `${w},${h}`;
      witPaintDoor($(".wv-door canvas", host), w, h, ($(".wv-wheel", host).offsetLeft + 18) / 2);
      witPaintTreasure($(".wv-gold", host), w, h);
    });
    wheels.forEach((_, i) => roll(i));
    rows();
    t.wit = {
      again() {
        tries = Math.max(guesses.length, tries) + 2;
        rows();
        t.set(null);
        t.tip("Le roi t’accorde deux essais de plus.");
      },
      finish(value, win) {
        button.hidden = true;
        host.classList.add("closed");
        tries = guesses.length;
        rows();
        $(".wv-legend", host).hidden = !tries;
        if (win) {
          safe.dataset.code = code;
          wheels.forEach((w, i) => {
            w.at = Number(code[i]);
            roll(i);
          });
          // Dans l’ordre : les chiffres s’allument, les verrous se retirent, la porte pivote.
          witCascade(
            n,
            70,
            (i) => drums[i].classList.add("right"),
            () => {
              safe.classList.add("free");
              witKnock(t, -12, 0.08);
              glide(
                260,
                () => {},
                () => {
                  safe.classList.add("open");
                  [0, 4, 7, 12, 16].forEach((s, i) =>
                    glide(
                      140 + i * 95,
                      () => {},
                      () => t.note(s, { length: 0.5, level: 0.045 }),
                    ),
                  );
                },
              );
            },
          );
          return;
        }
        const from = wheels.map((w) => w.at),
          way = from.map((at, i) => witMod(Number(code[i]) - at, 10) + 10);
        let done = 0;
        glide(900 + n * 260, (u) => {
          wheels.forEach((w, i) => {
            const v = cap(u / ((900 + (i + 1) * 260) / (900 + n * 260)));
            w.at = v === 1 ? Number(code[i]) : from[i] + way[i] * (1 - (1 - v) ** 3);
            roll(i);
            if (v === 1 && done === i) {
              done++;
              drums[i].classList.add("right");
              t.note(witScale(i), { length: 0.24, level: 0.05 });
            }
          });
        });
      },
    };
  },
  win: (q, value) => !!value && value === witCode(q),
  solve: witCode,
  miss: (q) => [...witCode(q)].map((d) => (Number(d) + 1) % 10).join(""),
  given: (q, value) => value || "Coffre resté fermé",
  expected: witCode,
  reveal: witFinish,
  retry: witAgain,
  check(q) {
    const { code, tries } = q.data || {};
    if (code !== null && code !== undefined && !/^\d{3,5}$/.test(code)) return "Le code doit avoir 3 à 5 chiffres.";
    return Number.isInteger(tries) && tries >= 4 && tries <= 8 ? "" : "Prévois entre 4 et 8 essais.";
  },
  demo(rand) {
    if (rand() < 0.4) {
      const [text, tries] = witPick(
        [
          ["Le roi a oublié son code. Trouve-le !", 8],
          ["Ouvre le coffre du roi.", 8],
          ["Petit coffre, gros trésor. Quel est le code ?", 6],
          ["Le garde dort. Trouve le code avant la relève.", 6],
          ["Quatre molettes, un seul code. À toi !", 7],
        ],
        rand,
      );
      return { text, info: "Le code a été tiré au sort : il change à chaque partie.", data: { code: null, tries } };
    }
    const [text, code, tries, info] = witPick(
      [
        ["Le code est l’année de la prise de la Bastille.", "1789", 5, "C’était le 14 juillet 1789."],
        [
          "Le code est l’année où Christophe Colomb a atteint l’Amérique.",
          "1492",
          5,
          "Il a touché terre le 12 octobre 1492.",
        ],
        ["Le code est l’année de la bataille de Marignan.", "1515", 5, "François Ier venait de devenir roi."],
        [
          "Le code est l’année des premiers pas sur la Lune.",
          "1969",
          5,
          "Neil Armstrong y a marché le 21 juillet, heure de Paris.",
        ],
        [
          "Le code est l’année de la chute du mur de Berlin.",
          "1989",
          5,
          "Le Mur s’est ouvert dans la nuit du 9 novembre.",
        ],
        [
          "Le code est l’année où Charlemagne est devenu empereur.",
          "800",
          5,
          "Il a été couronné à Rome, le jour de Noël.",
        ],
        [
          "Le code est l’année de la bataille d’Hastings.",
          "1066",
          5,
          "Guillaume de Normandie est devenu roi d’Angleterre.",
        ],
        [
          "Le code est l’année d’ouverture de la tour Eiffel.",
          "1889",
          5,
          "Elle a été construite pour l’Exposition universelle.",
        ],
        ["Le code est l’année de la bataille de Waterloo.", "1815", 5, "Napoléon y a perdu le 18 juin 1815."],
        ["Le code est l’année du sacre de Napoléon.", "1804", 5, "La cérémonie a eu lieu à Notre-Dame de Paris."],
        ["Le code est le nombre de jours d’une année bissextile.", "366", 4, "Le jour en plus est le 29 février."],
        ["Le code est le nombre de minutes dans une journée.", "1440", 4, "24 heures de 60 minutes : 24 × 60 = 1 440."],
        [
          "Le code est le nombre de secondes dans une heure.",
          "3600",
          4,
          "60 minutes de 60 secondes : 60 × 60 = 3 600.",
        ],
        ["Le code : les quatre premiers chiffres de pi.", "3141", 4, "Pi commence par 3,141 59…"],
        ["Le code est le résultat de 12 × 12.", "144", 4, "Une douzaine de douzaines s’appelle une grosse."],
        ["Le code est le nombre de degrés d’un tour complet.", "360", 4, "Un quart de tour fait 90 degrés."],
      ],
      rand,
    );
    return { text, info, data: { code, tries } };
  },
});

/* ---- Estimation ---- */
function witAmount(q, value, bare = false) {
  const { min, max, step, unit } = q.data,
    digits = (String(step).split(".")[1] || "").length,
    // Une année s’écrit sans espace au milieu.
    year = !unit && min >= 1000 && max < 3000;
  const text = value.toLocaleString("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
    useGrouping: !year,
  });
  return bare || !unit ? text : `${text}\u00a0${unit}`;
}
function witSnap(q, value) {
  const { min, max, step } = q.data;
  return Number(cap(min + Math.round((value - min) / step) * step, min, max).toFixed(6));
}
addKind("estimate", {
  group: "Mots et nombres",
  name: "Estimation",
  glyph: "witEstimate",
  extra: 8,
  rule: "Glisse l’aiguille jusqu’au nombre qui te semble juste, puis affine avec − et +. Une petite marge est acceptée : plus tu es près, plus le bonus est gros.",
  tip: () => "Glisse l’aiguille, puis affine avec − et +.",
  mount(host, q, t) {
    const { min, max, step, value: truth, margin } = q.data,
      middle = witSnap(q, (min + max) / 2);
    let value = middle,
      touched = false,
      bar = -1,
      room = 0,
      ctx;
    host.innerHTML = `<div class="we-top"><button type="button" class="wt-key" data-hold data-move="-1" aria-label="Diminuer">${icon("witMinus", 22)}</button>
      <p class="we-value"><b>?</b><small>${esc(q.data.unit)}</small></p>
      <button type="button" class="wt-key" data-hold data-move="1" aria-label="Augmenter">${icon("plus", 22)}</button></div>
      <div class="we-rule" data-hold tabindex="0" role="slider" aria-label="Ton estimation" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${middle}"><canvas></canvas>
      <i class="we-needle"></i><i class="we-needle truth" hidden></i></div>
      <div class="we-scale" aria-hidden="true"><span>${witAmount(q, min, true)}</span><span>${witAmount(q, middle, true)}</span><span>${witAmount(q, max, true)}</span></div>
      <p class="wt-note" hidden></p>`;
    const rule = $(".we-rule", host),
      canvas = $("canvas", host),
      [mine, right] = $$(".we-needle", host),
      big = $(".we-value b", host),
      note = $(".wt-note", host),
      edge = 20,
      tall = 96;
    const at = (v) => edge + ((room - 2 * edge) * (v - min)) / (max - min);
    const count = () => Math.max(20, Math.floor((room - 2 * edge) / 9));
    // Un escalier de barres : allumées jusqu’à l’aiguille, vertes dans la zone acceptée.
    const draw = (lit, zone = 0) => {
      if (!room) return;
      const n = count(),
        ink = (x, y, w, h, color) => {
          ctx.fillStyle = color;
          ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
        };
      ctx.clearRect(0, 0, room, tall);
      const reach = zone * Math.max(margin, (max - min) / 160),
        [left, end] = [cap(truth - reach, min, max), cap(truth + reach, min, max)].map(at);
      if (zone) ink(left - 2, 0, end - left + 4, tall, "#a1f0c129");
      for (let i = 0; i <= n; i++) {
        const x = at(min + ((max - min) * i) / n),
          u = i / n,
          h = 14 + 58 * u ** 1.35,
          on = x <= at(lit) + 0.5,
          good = zone && x >= left - 3 && x <= end + 3;
        ink(
          x - 2.5,
          tall - 14 - h,
          5,
          h,
          good ? "#7fd9a8" : on ? `hsl(${222 - 6 * u} ${64 + 30 * u}% ${50 + 28 * u}%)` : "#262c3a",
        );
        ink(x - 2.5, tall - 14 - h, 5, 3, good ? "#eafff2" : on ? "#ffffff" : "#454d60");
      }
      ink(edge - 3, tall - 11, room - 2 * edge + 6, 2, "#8c98b3");
      for (let i = 0; i <= 20; i++)
        ink(at(min + ((max - min) * i) / 20) - 1, tall - 9, 2, i % 10 === 0 ? 9 : i % 5 === 0 ? 7 : 4, "#8c98b3");
      if (zone) ink(left - 2, tall - 12, end - left + 4, 4, "#a1f0c1");
    };
    const needle = (el, v) => (el.style.transform = `translateX(${at(v)}px)`);
    const show = (v) => {
      const text = witAmount(q, v, true);
      big.textContent = text;
      big.parentNode.style.setProperty("--n", text.length);
    };
    const choose = (v) => {
      const first = !touched;
      v = witSnap(q, v);
      if (v === value && !first) return;
      value = v;
      touched = true;
      host.classList.add("set");
      show(v);
      needle(mine, v);
      draw(v);
      rule.setAttribute("aria-valuenow", v);
      rule.setAttribute("aria-valuetext", witAmount(q, v));
      // Une note par barre franchie : la gamme monte avec le nombre.
      const now = Math.round((count() * (v - min)) / (max - min));
      if (now !== bar) t.note(witScale(Math.round((now / count()) * 15)) - 5, { length: 0.13, level: 0.045 });
      bar = now;
      const miss = Math.abs(v - truth);
      t.bonus = miss ? (margin ? 450 * cap(1 - miss / margin) : 0) : 500;
      t.set(v, true);
    };
    const follow = (e) => {
      const r = rule.getBoundingClientRect();
      choose(min + ((e.clientX - r.left - edge) / (r.width - 2 * edge)) * (max - min));
    };
    witDrag(rule, t, { down: follow, move: follow });
    for (const button of $$("[data-move]", host))
      witHold(button, t, (n) => choose(value + n * Number(button.dataset.move) * step));
    witKeys(t, (e) => {
      const big = Math.max(1, Math.round((max - min) / step / 20)),
        by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: big, PageDown: -big }[e.key];
      if (by) choose(value + by * step);
      else if (e.key === "Home") choose(min);
      else if (e.key === "End") choose(max);
      else return false;
      return true;
    });
    witFit(host, () => {
      if (!host.clientWidth || room === host.clientWidth) return;
      room = host.clientWidth;
      const sharp = Math.min(3, devicePixelRatio || 1);
      canvas.width = Math.round(room * sharp);
      canvas.height = tall * sharp;
      ctx = canvas.getContext("2d");
      ctx.scale(sharp, sharp);
      draw(touched ? value : 2 * min - max, host.classList.contains("told") ? 1 : 0);
      needle(mine, value);
      needle(right, truth);
    });
    t.wit = {
      again(guess) {
        t.tip(
          guess === null
            ? "Place l’aiguille, puis valide."
            : guess < truth
              ? "C’est plus que ça !"
              : "C’est moins que ça !",
        );
        t.set(null);
      },
      finish(guess, win) {
        const from = guess ?? min;
        host.classList.add("told");
        mine.hidden = guess === null;
        mine.classList.add(win ? "near" : "far");
        right.hidden = false;
        note.hidden = false;
        const miss = Math.abs((guess ?? 0) - truth);
        note.innerHTML =
          guess === null
            ? "Tu n’as rien choisi."
            : miss
              ? `<span>Toi : <b>${esc(witAmount(q, guess))}</b></span> · <span>écart : <b>${esc(witAmount(q, Number(miss.toFixed(6))))}</b></span>`
              : "Pile dessus !";
        const lit = guess ?? 2 * min - max;
        let last = -1;
        glide(
          win ? 600 : 1150,
          (u) => {
            const v = from + (truth - from) * (1 - (1 - u) ** 3),
              now = Math.round((count() * (v - min)) / (max - min));
            needle(right, v);
            show(u === 1 ? truth : witSnap(q, v));
            draw(lit);
            if (!win && now !== last && now % 2)
              t.note(witScale(Math.round((now / count()) * 15)) - 5, { length: 0.1, level: 0.02 });
            last = now;
          },
          () => glide(420, (u) => draw(lit, 1 - (1 - u) ** 3)),
        );
      },
    };
  },
  win: (q, value) => typeof value === "number" && Math.abs(value - q.data.value) <= q.data.margin + 1e-9,
  solve: (q) => q.data.value,
  miss: (q) => (q.data.value - q.data.min > q.data.max - q.data.value ? q.data.min : q.data.max),
  given: (q, value) => (typeof value === "number" ? witAmount(q, value) : "Aucune réponse"),
  expected: (q) => witAmount(q, q.data.value),
  reveal: witFinish,
  retry: witAgain,
  check(q) {
    const { min, max, step, value, margin, unit } = q.data || {};
    if (![min, max, step, value, margin].every(Number.isFinite)) return "Remplis tous les nombres.";
    if (min >= max) return "Le minimum doit être plus petit que le maximum.";
    if (step <= 0 || (max - min) / step < 10) return "Le pas est trop grand : il faut au moins dix positions.";
    if ((max - min) / step > 20000) return "Le pas est trop petit pour cette échelle.";
    if (value < min || value > max) return "La réponse doit se trouver entre le minimum et le maximum.";
    if (Math.abs(witSnap(q, value) - value) > 1e-6) return "La réponse doit tomber sur une graduation : change le pas.";
    if (margin < 0 || margin * 2 > (max - min) * 0.6)
      return "La marge est trop grande : la question serait gagnée d’avance.";
    return String(unit ?? "").length > 20 ? "L’unité est trop longue." : "";
  },
  demo: (rand) =>
    witPick(
      [
        [
          "Combien de marches la tour Eiffel compte-t-elle, du sol au sommet ?",
          [500, 3000, 5, 1665, 150, "marches"],
          "Presque tout le monde prend l’ascenseur avant la fin !",
        ],
        [
          "Quelle est la hauteur de la tour Eiffel, antennes comprises ?",
          [100, 600, 5, 330, 25, "m"],
          "Elle a gagné 6 mètres en 2022 avec une nouvelle antenne.",
        ],
        [
          "Combien d’os compte le squelette d’un adulte ?",
          [100, 400, 1, 206, 15, "os"],
          "Un bébé en a davantage : certains se soudent en grandissant.",
        ],
        [
          "Combien de touches compte un piano moderne ?",
          [40, 140, 1, 88, 5, "touches"],
          "52 touches blanches et 36 touches noires.",
        ],
        [
          "En quelle année Christophe Colomb a-t-il atteint l’Amérique ?",
          [1300, 1700, 1, 1492, 15, ""],
          "Il a touché terre le 12 octobre 1492.",
        ],
        [
          "Quelle est l’altitude du mont Blanc ?",
          [3000, 6000, 1, 4807, 130, "m"],
          "Elle change un peu avec l’épaisseur de la neige au sommet.",
        ],
        [
          "À quelle distance moyenne se trouve la Lune ?",
          [100000, 800000, 100, 384400, 35000, "km"],
          "La lumière met un peu plus d’une seconde pour en venir.",
        ],
        [
          "Combien de secondes y a-t-il dans une journée ?",
          [20000, 200000, 100, 86400, 6000, "s"],
          "24 heures de 3 600 secondes.",
        ],
        [
          "Combien la France compte-t-elle de départements ?",
          [50, 150, 1, 101, 4, "départements"],
          "96 en métropole et 5 outre-mer.",
        ],
        ["Quelle distance parcourt-on pendant un marathon ?", [20, 80, 0.1, 42.2, 1.5, "km"], "Exactement 42,195 km."],
        [
          "Quelle est la longueur de la Loire ?",
          [300, 2000, 2, 1006, 90, "km"],
          "C’est le plus long fleuve de France.",
        ],
        [
          "Combien de dents un adulte a-t-il, dents de sagesse comprises ?",
          [16, 48, 1, 32, 1, "dents"],
          "Huit incisives, quatre canines, huit prémolaires et douze molaires.",
        ],
        [
          "Combien de minutes la lumière du Soleil met-elle pour arriver ici ?",
          [1, 30, 0.1, 8.3, 1, "min"],
          "Un peu plus de 8 minutes, à 300 000 km par seconde.",
        ],
        ["Combien de cartes compte un jeu de tarot ?", [30, 130, 1, 78, 4, "cartes"], "Dont 21 atouts et l’Excuse."],
        [
          "Quelle distance sépare Paris de Brest à vol d’oiseau ?",
          [150, 1200, 5, 505, 45, "km"],
          "Brest est à la pointe de la Bretagne.",
        ],
        [
          "En quelle année la tour Eiffel a-t-elle ouvert ?",
          [1750, 1950, 1, 1889, 6, ""],
          "Elle a été construite pour l’Exposition universelle.",
        ],
        [
          "Quelle est l’altitude de l’Everest ?",
          [5000, 12000, 1, 8849, 250, "m"],
          "La Chine et le Népal ont refait la mesure en 2020.",
        ],
        ["Combien de cases compte un échiquier ?", [30, 130, 1, 64, 2, "cases"], "Huit rangées de huit cases."],
      ].map(([text, [min, max, step, value, margin, unit], info]) => ({
        text,
        info,
        data: { min, max, step, value, margin, unit },
      })),
      rand,
    ),
});

/* ---- Le compte est bon ---- */
// Le résultat d’une opération, ou la raison pour laquelle elle est refusée.
function witCompute(a, op, b) {
  if (op === "+") return a + b;
  if (op === "×") return a * b;
  if (op === "−")
    return a > b
      ? a - b
      : a === b
        ? "Ça ferait zéro : inutile."
        : "Commence par le plus grand : pas de nombre négatif.";
  return b && a % b === 0 ? a / b : `${a} ne se divise pas exactement par ${b}.`;
}
const witTrails = new Map();
// La solution la plus courte, sous forme d’étapes [a, opération, b, résultat]. null si la cible est impossible.
function witTrail(numbers, target) {
  const key = numbers.join() + ">" + target;
  if (witTrails.has(key)) return witTrails.get(key);
  const moves = (a, b) => [
    ["+", a + b],
    ["×", b > 1 ? a * b : 0],
    ["−", a - b],
    ["÷", b > 1 && a % b === 0 ? a / b : 0],
  ];
  const dig = (list, left, seen) => {
    if (!left) return null;
    const name = list.join() + "/" + left;
    if (seen.has(name)) return null;
    seen.add(name);
    for (let i = 0; i < list.length; i++)
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i],
          b = list[j];
        if (left === 1) {
          // Dernière opération : inutile de ranger les nombres, on regarde seulement si la cible tombe.
          const last = moves(a, b).find(([, r]) => r === target);
          if (last) return [[a, last[0], b, target]];
          continue;
        }
        for (const [op, r] of moves(a, b)) {
          if (r < 1) continue;
          const rest = list.filter((_, k) => k !== i && k !== j);
          rest.splice(rest.findIndex((x) => x < r) < 0 ? rest.length : rest.findIndex((x) => x < r), 0, r);
          const end = dig(rest, left - 1, seen);
          if (end) return [[a, op, b, r], ...end];
        }
      }
    return null;
  };
  const sorted = numbers.slice().sort((a, b) => b - a);
  let trail = numbers.includes(target) ? [] : null;
  for (let depth = 1; depth < numbers.length && !trail; depth++) trail = dig(sorted, depth, new Set());
  if (witTrails.size > 200) witTrails.clear();
  witTrails.set(key, trail);
  return trail;
}
// Refait les opérations une à une. Rend les nombres restants, ou null si une étape triche.
function witReplay(q, steps) {
  const left = q.data.numbers.slice();
  for (const [a, op, b, r] of steps) {
    for (const x of [a, b]) {
      const k = left.indexOf(x);
      if (k < 0) return null;
      left.splice(k, 1);
    }
    if (witCompute(a, op, b) !== r) return null;
    left.push(r);
  }
  return left;
}
const witSum = ([a, op, b, r]) => `${fmt.format(a)} ${op} ${fmt.format(b)} = ${fmt.format(r)}`;
// Les signes de la police en pixels ressemblent à des lettres : ils prennent celle du texte.
const witSigned = (text) => text.replace(/[+−×÷=]/g, "<em>$&</em>");
addKind("count", {
  group: "Mots et nombres",
  name: "Le compte est bon",
  glyph: "witCount",
  extra: 45,
  auto: true,
  rule: "Touche un nombre, une opération, puis un autre nombre : le résultat devient un nouveau nombre. Atteins la cible. Chaque nombre sert une seule fois, et tu n’es pas obligé de tous les utiliser.",
  tip: () => "Un nombre, une opération, un nombre.",
  mount(host, q, t) {
    const { numbers, target } = q.data;
    let cells = numbers.map((value) => ({ value, made: false })),
      steps = [],
      past = [],
      first = null,
      op = null,
      passing = false;
    host.innerHTML = `<div class="wc-head"><p class="wc-goal"><small>Cible</small><b>${fmt.format(target)}</b></p><ol class="wc-steps" aria-live="polite"></ol></div>
      <div class="wc-cells n${numbers.length}">${numbers.map((_, i) => `<span class="wc-cell" style="--i:${i}"><button type="button" data-i="${i}"><b></b></button></span>`).join("")}</div>
      <div class="wc-ops">${[
        ["+", "Plus", "plus"],
        ["−", "Moins", "witMinus"],
        ["×", "Fois", "cross"],
        ["÷", "Divisé par", "witOver"],
      ]
        .map(
          ([sign, name, glyph]) =>
            `<button type="button" data-op="${sign}" aria-label="${name}" aria-pressed="false">${icon(glyph, 26)}</button>`,
        )
        .join("")}</div>
      <div class="wt-tools">${witTool("undo", "witUndo", "Annuler")}${witTool("reset", "back", "Recommencer")}<button type="button" class="wt-tool wt-help" data-tool="pass" disabled>${icon("witFlag", 17)}<span>Je passe</span></button></div>`;
    const buttons = $$(".wc-cell button", host),
      ops = $$("[data-op]", host),
      list = $(".wc-steps", host),
      tools = Object.fromEntries($$("[data-tool]", host).map((el) => [el.dataset.tool, el]));
    const draw = () => {
      buttons.forEach((el, i) => {
        const cell = cells[i],
          a = first === null ? null : cells[first].value,
          stuck = cell && op && i !== first && typeof witCompute(a, op, cell.value) === "string";
        el.hidden = !cell;
        el.setAttribute("aria-pressed", String(i === first));
        if (!cell) return;
        const text = fmt.format(cell.value);
        $("b", el).textContent = text;
        el.style.setProperty("--n", Math.max(2, text.length));
        el.classList.toggle("made", cell.made);
        el.classList.toggle("stuck", !!stuck);
      });
      for (const el of ops) {
        el.setAttribute("aria-pressed", String(el.dataset.op === op));
        el.classList.toggle("idle", first === null);
      }
      const now =
        first !== null ? `<li class="now">${fmt.format(cells[first].value)} ${witSigned(op || "")}<i></i></li>` : "";
      list.innerHTML = steps.map((s) => `<li>${witSigned(witSum(s))}</li>`).join("") + now;
      tools.undo.disabled = !past.length && first === null;
      tools.reset.disabled = !past.length;
      tools.pass.disabled = !passing;
    };
    // Le nombre choisi rejoint l’autre et disparaît dessous.
    const merge = (from, to) => {
      if (t.calm || !host.animate) return;
      const a = buttons[from].parentNode,
        b = buttons[to].parentNode,
        ghost = buttons[from].cloneNode(true);
      ghost.hidden = false;
      ghost.setAttribute("aria-hidden", "true");
      ghost.className = "wc-ghost " + buttons[from].className;
      a.append(ghost);
      ghost.animate(
        [
          { transform: "none", opacity: 1 },
          { transform: `translate(${b.offsetLeft - a.offsetLeft}px,${b.offsetTop - a.offsetTop}px)`, opacity: 0.2 },
        ],
        { duration: 230, easing: "cubic-bezier(0.16,1,0.3,1)" },
      ).onfinish = () => ghost.remove();
      $("b", buttons[to]).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
    };
    const pick = (i) => {
      if (!cells[i]) return;
      if (first === i) {
        // Toucher de nouveau le même nombre le repose.
        if (op) op = null;
        else first = null;
        t.sound("tick");
        return draw();
      }
      if (first === null || !op) {
        first = i;
        t.note(witScale(i), { length: 0.16, level: 0.06 });
        return draw();
      }
      const a = cells[first].value,
        b = cells[i].value,
        r = witCompute(a, op, b);
      if (typeof r === "string") {
        t.tip(r);
        t.note(-10, { length: 0.14, level: 0.06 });
        buttons[i].classList.add("no");
        t.after(420, () => buttons[i].classList.remove("no"));
        return;
      }
      merge(first, i);
      past.push({ cells: cells.slice(), steps: steps.slice() });
      steps.push([a, op, b, r]);
      cells[i] = { value: r, made: true };
      cells[first] = null;
      first = i;
      op = null;
      draw();
      t.set(null);
      if (r === target) return t.submit(steps.slice());
      t.note(witScale(4 + steps.length), { length: 0.3, level: 0.07 });
      const far = Math.abs(r - target),
        left = cells.filter(Boolean).length;
      if (left === 1) {
        first = null;
        draw();
      }
      t.tip(
        left === 1
          ? `Plus rien à combiner. Annule ou recommence.`
          : far <= 10
            ? `Tout près : ${far} d’écart !`
            : "Continue, ou annule si tu changes d’avis.",
      );
    };
    const sign = (s) => {
      if (first === null) return t.tip("Touche d’abord un nombre.");
      op = op === s ? null : s;
      t.sound("tick");
      draw();
    };
    const undo = () => {
      if (op) op = null;
      else if (first !== null && !(past.length && cells[first]?.made)) first = null;
      else if (past.length) {
        ({ cells, steps } = past.pop());
        first = null;
      } else return;
      t.sound("tick");
      draw();
    };
    host.onclick = (e) => {
      const el = e.target.closest("button");
      if (!el || !t.live()) return;
      if (el.dataset.i) pick(Number(el.dataset.i));
      else if (el.dataset.op) sign(el.dataset.op);
      else if (el.dataset.tool === "undo") undo();
      else if (el.dataset.tool === "pass") t.submit(steps.slice());
      else if (el.dataset.tool === "reset") {
        ({ cells, steps } = past[0]);
        past = [];
        first = op = null;
        t.sound("tick");
        draw();
      }
    };
    witKeys(t, (e) => {
      const s = { "+": "+", "-": "−", "*": "×", x: "×", "/": "÷", ":": "÷" }[e.key];
      if (s) sign(s);
      else if (/^[1-6]$/.test(e.key)) pick(Number(e.key) - 1);
      else if (e.key === "Backspace") undo();
      else return false;
      return true;
    });
    draw();
    witHaste(t, 500, 12, 100);
    t.after(15000, () => {
      passing = true;
      tools.pass.disabled = false;
    });
    t.wit = {
      again() {
        const trail = witTrail(numbers, target);
        if (past.length) ({ cells, steps } = past[0]);
        past = [];
        first = op = null;
        draw();
        t.set(null);
        if (trail?.length) t.tip(`Un coup de pouce : commence par ${witSum(trail[0]).split(" =")[0]}.`);
      },
      finish(value, win) {
        host.classList.add("closed");
        for (const el of [$(".wc-ops", host), $(".wt-tools", host)]) el.hidden = true;
        first = op = null;
        draw();
        if (win) {
          for (const el of buttons) if (!el.hidden && el.textContent === fmt.format(target)) el.classList.add("right");
          $(".wc-goal", host).classList.add("right");
          return;
        }
        $(".wc-cells", host).hidden = true;
        list.hidden = true;
        $(".wc-goal", host).classList.add("alone");
        const trail = witTrail(numbers, target) || [];
        const part = (x, k) =>
          `<b class="${numbers.includes(x) && !trail.slice(0, k).some((s) => s[3] === x) ? "" : "made"}">${fmt.format(x)}</b>`;
        host.insertAdjacentHTML(
          "beforeend",
          `<ol class="wc-trail">${trail
            .map(
              ([a, sign, b, r], k) =>
                `<li>${part(a, k)}<i>${sign}</i>${part(b, k)}<i>=</i><b class="${r === target ? "right" : "made"}">${fmt.format(r)}</b></li>`,
            )
            .join("")}</ol>`,
        );
        const rows = $$(".wc-trail li", host);
        witCascade(rows.length, 620, (k) => {
          rows[k].classList.add("on");
          t.note(witScale(k * 2), { length: 0.3, level: 0.05 });
          if (k === rows.length - 1) $(".wc-goal", host).classList.add("right");
        });
      },
    };
  },
  win(q, value) {
    const left = Array.isArray(value) ? witReplay(q, value) : null;
    return !!left && left.includes(q.data.target);
  },
  solve: (q) => witTrail(q.data.numbers, q.data.target),
  miss(q) {
    const [a, b] = q.data.numbers;
    return a + b === q.data.target ? [[a, "×", b, a * b]] : [[a, "+", b, a + b]];
  },
  given: (q, value) => (value?.length ? value.map(witSum).join(", ") : "Aucun calcul"),
  expected: (q) => (witTrail(q.data.numbers, q.data.target) || []).map(witSum).join(", ") || String(q.data.target),
  reveal: witFinish,
  retry: witAgain,
  check(q) {
    const { numbers, target } = q.data || {};
    if (!Array.isArray(numbers) || numbers.length < 4 || numbers.length > 6) return "Il faut entre 4 et 6 nombres.";
    if (!numbers.every((n) => Number.isInteger(n) && n >= 1 && n <= 100))
      return "Chaque nombre doit être un entier entre 1 et 100.";
    if (!Number.isInteger(target) || target < 1 || target > 9999)
      return "La cible doit être un entier entre 1 et 9 999.";
    if (numbers.includes(target)) return "La cible est déjà dans les nombres de départ.";
    return witTrail(numbers, target) ? "" : "Cette cible est impossible à atteindre avec ces nombres.";
  },
  demo(rand) {
    for (;;) {
      const size = witPick([4, 5, 5, 5, 6], rand),
        large = size === 6 ? 2 : 1,
        numbers = [
          ...drawLots([10, 20, 25, 50, 75, 100], rand, large),
          ...drawLots([1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9], rand, size - large),
        ];
      // La cible vient d’un vrai calcul : elle est toujours possible.
      const pool = drawLots(numbers, rand),
        goes = size - 1 - Math.floor(rand() * 2);
      let now = pool.pop();
      for (let i = 0; i < goes; i++) {
        const x = pool.pop(),
          op = witPick(["+", "×", "−", "×", "+"], rand),
          r = witCompute(Math.max(now, x), op, Math.min(now, x));
        now = typeof r === "string" ? now + x : r;
      }
      const trail = now >= 20 && now <= 400 && !numbers.includes(now) ? witTrail(numbers, now) : null;
      if (!trail || trail.length < (size > 4 ? 3 : 2)) continue;
      return {
        text: witPick(
          [
            "Le compte est bon : atteins {n}.",
            "Combine ces nombres pour obtenir {n}.",
            "Le roi veut {n}, pas un de plus. À toi de compter !",
            "Fabrique le nombre {n}.",
          ],
          rand,
        ).replace("{n}", fmt.format(now)),
        info: "Il existe souvent plusieurs solutions.",
        data: { numbers, target: now },
      };
    }
  },
});
