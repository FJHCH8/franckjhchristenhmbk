// Images : une image qui se dévoile, se gratte, se reconstruit ou se compare, une foule et des cartes.
Object.assign(glyphs, {
  mystery:
    '<path d="M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5"/><path d="M9 10a3 3 0 1 1 4.200 2.700c-.900.400-1.200.900-1.200 1.800M12 17.300v.200"/>',
  scratch: '<path d="M3 5h18v14H3z"/><path d="m6 15 4-6 1 5 4-6 1 5 2-3"/>',
  puzzle: '<path d="M4 8h5a2.500 2.500 0 1 1 5 0h6v5a2.500 2.500 0 1 0 0 5v3H4z"/>',
  differ:
    '<path d="M3 4h8v16H3zM13 4h8v16h-8z"/><circle cx="7" cy="9" r="1.500"/><path d="M15.500 7.500h3v3h-3zM5 16h4m6 0h4"/>',
  crowd:
    '<circle cx="6" cy="8" r="2.500"/><circle cx="18" cy="8" r="2.500"/><path d="M2 19v-2a4 4 0 0 1 5-3.900M22 19v-2a4 4 0 0 0-5-3.900"/><circle cx="12" cy="10" r="3" fill="currentColor"/><path d="M7 21v-2a5 5 0 0 1 10 0v2"/>',
  cards: '<path d="M8 4h13v13H8z"/><path d="M5 8H3v13h13v-2M14.500 7.500l3 3-3 3-3-3z"/>',
});

/* ---- Outils communs ---- */
function imCanvas(w, h, cls = "") {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  c.className = cls;
  return c;
}
const imScale = () => Math.min(2, window.devicePixelRatio || 1);
// Réduire par moitiés : d’un seul coup, l’image garderait des pixels pris au hasard.
function imShrink(src, w, h) {
  w = Math.max(1, Math.round(w));
  h = Math.max(1, Math.round(h));
  let from = src;
  while (from.width > 2 * w || from.height > 2 * h) {
    const next = imCanvas(Math.max(w, Math.ceil(from.width / 2)), Math.max(h, Math.ceil(from.height / 2)));
    next.getContext("2d").drawImage(from, 0, 0, next.width, next.height);
    from = next;
  }
  const last = imCanvas(w, h);
  last.getContext("2d").drawImage(from, 0, 0, w, h);
  return last;
}
const imData = (c) => c.getContext("2d").getImageData(0, 0, c.width, c.height);
// L’image de la question, recadrée entre deux proportions. Sans image (aperçu), un décor la remplace.
function imPicture(t, low, high, clever = false) {
  const own = t.media?.naturalWidth > 0 && t.media.naturalHeight > 0,
    src = own ? t.media : imTown(t.rand, 220, 165).ground,
    w = own ? src.naturalWidth : src.width,
    h = own ? src.naturalHeight : src.height,
    ratio = cap(w / h, low, high),
    cut = { x: 0, y: 0, w: Math.min(w, h * ratio), h: Math.min(h, w / ratio) };
  let across = 0.5,
    down = 0.45;
  if (clever && (cut.w < w * 0.97 || cut.h < h * 0.97)) {
    // On garde la partie de l’image où il se passe le plus de choses.
    const small = imCanvas(48, 48),
      ink = small.getContext("2d");
    ink.drawImage(src, 0, 0, 48, 48);
    const { data } = imData(small),
      rows = new Float64Array(48),
      cols = new Float64Array(48);
    for (let y = 1; y < 48; y++)
      for (let x = 1; x < 48; x++) {
        const i = (y * 48 + x) * 4;
        let e = 0;
        for (let k = 0; k < 3; k++)
          e += Math.abs(data[i + k] - data[i + k - 4]) + Math.abs(data[i + k] - data[i + k - 192]);
        rows[y] += e;
        cols[x] += e;
      }
    const richest = (sums, part) => {
      const n = Math.round(48 * part);
      let top = -1,
        at = 0;
      for (let s = 0; s <= 48 - n; s++) {
        const middle = 1 - Math.abs(s - (48 - n) / 2) / 160;
        const v = sums.slice(s, s + n).reduce((a, b) => a + b, 0) * middle;
        if (v > top) [top, at] = [v, s];
      }
      return n < 48 ? at / (48 - n) : 0.5;
    };
    across = richest(cols, cut.w / w);
    down = richest(rows, cut.h / h);
  }
  cut.x = (w - cut.w) * across;
  cut.y = (h - cut.h) * down;
  return { src, cut, ratio, big: Math.max(w, h) };
}
// L’image recadrée, dessinée une fois à la taille voulue.
function imSheet({ src, cut }, w, h, cls) {
  const c = imCanvas(w, h, cls),
    ink = c.getContext("2d");
  ink.imageSmoothingQuality = "high";
  ink.drawImage(src, cut.x, cut.y, cut.w, cut.h, 0, 0, c.width, c.height);
  return c;
}
const imStage = (ratio, inside = "", more = "") =>
  `<div class="im-stage" style="--r:${ratio.toFixed(4)}" ${more}>${inside}</div>`;
// La taille du dessin suit celle du cadre et la finesse de l’écran.
function imSize(stage) {
  const box = stage.getBoundingClientRect(),
    w = Math.round((box.width || 380) * imScale());
  return [w, Math.round((w * (box.height || 1)) / (box.width || 1)) || Math.round(w * 0.75)];
}
// Trame régulière 8 × 8 : l’ordre dans lequel les pixels d’un fondu changent.
const imWeave = Uint8Array.from({ length: 64 }, (_, i) => {
  const x = i & 7,
    y = i >> 3;
  let v = 0;
  for (let bit = 0; bit < 3; bit++)
    v |= ((((x ^ y) >> bit) & 1) << (5 - 2 * bit)) | (((y >> bit) & 1) << (4 - 2 * bit));
  return v;
});
const imInks = new Map();
function imInk(hex) {
  let v = imInks.get(hex);
  if (v === undefined) {
    const n = parseInt(hex.slice(1), 16);
    v = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    imInks.set(hex, v);
  }
  return v;
}
// Éclaircir (au-dessus de 1) ou assombrir (en dessous) une couleur.
const imShades = new Map();
function imShade(hex, k) {
  const key = hex + k;
  if (!imShades.has(key)) {
    const n = parseInt(hex.slice(1), 16);
    const mix = (c) => Math.round(k > 1 ? c + (255 - c) * (k - 1) : c * k);
    const v = (mix(n >> 16) << 16) | (mix((n >> 8) & 255) << 8) | mix(n & 255);
    imShades.set(key, "#" + v.toString(16).padStart(6, "0"));
  }
  return imShades.get(key);
}
// Petite toile en pixels : on pose des rectangles, puis le contour se trace tout seul.
function imGrid(w, h, ox = 0, oy = 0) {
  const cells = new Uint32Array(w * h);
  const g = {
    w,
    h,
    cells,
    box(x, y, bw, bh, hex) {
      const v = hex ? imInk(hex) : 0;
      for (let j = Math.max(0, y + oy); j < Math.min(h, y + oy + bh); j++)
        for (let i = Math.max(0, x + ox); i < Math.min(w, x + ox + bw); i++) cells[j * w + i] = v;
    },
    outline(hex = "#15131b") {
      const v = imInk(hex),
        solid = cells.slice();
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const i = y * w + x;
          if (solid[i]) continue;
          if ((x && solid[i - 1]) || (x < w - 1 && solid[i + 1]) || (y && solid[i - w]) || (y < h - 1 && solid[i + w]))
            cells[i] = v;
        }
      return g;
    },
    canvas(cls) {
      const c = imCanvas(w, h, cls);
      c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(cells.buffer), w, h), 0, 0);
      return c;
    },
  };
  return g;
}
// Un dessin écrit ligne par ligne : chaque lettre est une couleur de la palette.
function imRows(rows, colors, line) {
  const g = imGrid(rows[0].length + 2, rows.length + 2, 1, 1);
  rows.forEach((row, y) => [...row].forEach((c, x) => c !== "." && g.box(x, y, 1, 1, colors[c])));
  return line === null ? g : g.outline(line);
}

/* ---- Barre d’état : jauge, bonus et erreurs permises ---- */
const imBar = (label, value, gauge = true) =>
  `<div class="im-bar"><span class="im-label">${label}</span>${gauge ? '<i class="im-gauge" aria-hidden="true"><b></b></i>' : ""}<strong class="im-gain">${value}</strong></div>`;
const imGain = (n) => "+" + Math.max(0, Math.round(n / 5) * 5);
function imErrors(n) {
  return n > 1 ? `${n} erreurs permises` : n ? "1 erreur permise" : "Plus droit à l’erreur";
}
const imPips = (n) =>
  `<span class="im-pips" role="status" aria-label="${imErrors(n)}">${Array.from({ length: n }, () => `<i>${icon("cross", 12)}</i>`).join("")}</span>`;
function imSpendPip(host, left) {
  const line = $(".im-pips", host);
  if (!line) return;
  line.setAttribute("aria-label", imErrors(left));
  line.children[line.children.length - left - 1]?.classList.add("spent");
}
// Ce que le jeu garde pour sa correction. Rien si la question n’a jamais été ouverte.
const imKept = (t, q) => (t?.q === q && t.host.isConnected && t.im) || null;

/* ---- Réponses sous l’image ---- */
function imOptions(q, t) {
  const order = drawLots(
    q.data.options.map((_, i) => i),
    t.rand,
  );
  // Un mot très long ne doit jamais être coupé en deux : lettres plus petites, puis une seule colonne.
  const longest = Math.max(...q.data.options.flatMap((text) => text.split(/[\s-]+/).map((word) => word.length)));
  return `<div class="im-opts${longest > 12 ? " long" : ""}${longest > 16 ? " alone" : ""}">${order
    .map(
      (i, at) =>
        `<button type="button" class="option im-opt c${at}" data-i="${i}"><b>${"ABCD"[at]}</b><span>${esc(q.data.options[i])}</span></button>`,
    )
    .join("")}</div>`;
}
function imMarkOption(i, right) {
  const row = $(`#response .im-opt[data-i="${i}"]`);
  if (!row) return;
  row.disabled = true;
  row.classList.add(right ? "right" : "wrong");
  $("b", row).innerHTML = icon(right ? "tick" : "cross", 20);
}
function imMarkOptions(q, value) {
  for (const row of $$("#response .im-opt")) {
    row.disabled = true;
    if (+row.dataset.i !== q.data.right && +row.dataset.i !== value) row.classList.add("calm");
  }
  imMarkOption(q.data.right, true);
  if (value !== null && value !== undefined && value !== q.data.right) imMarkOption(value, false);
}
// Quatre des six types partagent les mêmes réponses à choisir.
const imChoiceKind = {
  win: (q, value) => value !== null && value === q.data.right,
  solve: (q) => q.data.right,
  miss: (q) => (q.data.right + 1) % q.data.options.length,
  given: (q, value) => q.data.options[value] ?? "Aucune réponse",
  expected: (q) => q.data.options[q.data.right],
};
const imNeedsPicture = (q) => (q.media || q.picture ? "" : "Ajoute une image : le jeu se joue avec elle.");
function imCheckOptions(q) {
  const list = q.data?.options || [];
  if (list.length < 2 || list.length > 4) return "Écris de deux à quatre réponses.";
  if (list.some((o) => typeof o !== "string" || !o.trim())) return "Une réponse est vide.";
  if (new Set(list.map(normal)).size < list.length) return "Deux réponses sont identiques.";
  if (!(q.data.right >= 0 && q.data.right < list.length)) return "Choisis la bonne réponse.";
  return imNeedsPicture(q);
}

/* ---- Image mystère ---- */
const imMysteryTime = 12000;
// Chaque voile reçoit l’image et rend une fonction : draw(u) l’ouvre de 0 (caché) à 1 (image entière).
const imVeils = {
  // De gros carrés. Chacun se coupe en quatre à son heure, jusqu’à l’image nette.
  pixels({ ink, full, w, h, rand }) {
    const cols = w >= h ? 6 : 4,
      rows = Math.max(3, Math.round((cols * h) / w)),
      deep = 4,
      starts = [0.05, 0.2, 0.4, 0.64, 0.84],
      spans = [0.2, 0.27, 0.3, 0.24, 0.15],
      tints = [],
      jobs = [];
    let small = imShrink(full, cols << deep, rows << deep);
    for (let level = deep; level >= 0; level--) {
      tints[level] = imData(small).data;
      if (level) small = imShrink(small, small.width / 2, small.height / 2);
    }
    const edge = (n, total, size) => Math.round((n * size) / total);
    function tile(level, x, y) {
      const nx = cols << level,
        ny = rows << level,
        x0 = edge(x, nx, w),
        y0 = edge(y, ny, h),
        x1 = edge(x + 1, nx, w),
        y1 = edge(y + 1, ny, h),
        i = (y * nx + x) * 4;
      if (level > deep) return ink.drawImage(full, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
      const c = tints[level];
      ink.fillStyle = `rgb(${c[i]},${c[i + 1]},${c[i + 2]})`;
      ink.fillRect(x0, y0, x1 - x0, y1 - y0);
      if (level > 2) return;
      // Un fil de lumière en haut, un fil d’ombre en bas : des carreaux, pas des aplats.
      const line = Math.max(1, Math.round((x1 - x0) / 26));
      ink.fillStyle = "rgba(255,255,255,.1)";
      ink.fillRect(x0, y0, x1 - x0, line);
      ink.fillStyle = "rgba(0,0,0,.16)";
      ink.fillRect(x0, y1 - line, x1 - x0, line);
      ink.fillRect(x1 - line, y0, line, y1 - y0);
    }
    function plan(level, x, y, after) {
      const at = Math.max(after + 0.012, starts[level] + rand() * spans[level]);
      jobs.push({ at: Math.min(at, 0.995), level, x, y });
      if (level === deep) return;
      for (let k = 0; k < 4; k++) plan(level + 1, 2 * x + (k & 1), 2 * y + (k >> 1), at);
    }
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        tile(0, x, y);
        plan(0, x, y, 0);
      }
    jobs.sort((a, b) => a.at - b.at || a.level - b.level);
    let next = 0;
    return (u) => {
      for (; next < jobs.length && jobs[next].at <= u; next++) {
        const { level, x, y } = jobs[next];
        // Au dernier niveau, le carreau laisse la place au vrai morceau d’image.
        if (level === deep) {
          const nx = cols << deep,
            ny = rows << deep,
            x0 = edge(x, nx, w),
            y0 = edge(y, ny, h),
            bw = edge(x + 1, nx, w) - x0,
            bh = edge(y + 1, ny, h) - y0;
          ink.drawImage(full, x0, y0, bw, bh, x0, y0, bw, bh);
        } else for (let k = 0; k < 4; k++) tile(level + 1, 2 * x + (k & 1), 2 * y + (k >> 1));
      }
      if (u >= 1) ink.drawImage(full, 0, 0);
    };
  },
  // Un très gros plan sur un détail, puis l’objectif recule.
  zoom({ ink, full, w, h, rand, picture, stage }) {
    const start = 8,
      room = Math.min(1500, Math.max(w, picture.cut.w)),
      scene = imSheet(picture, room, (room * h) / w),
      small = imShrink(full, 40, 40),
      { data } = imData(small),
      spots = [];
    for (let y = 8; y < 32; y++)
      for (let x = 8; x < 32; x++) {
        let sum = 0;
        for (let j = -2; j <= 2; j++)
          for (let i = -2; i <= 2; i++) {
            const at = ((y + j) * 40 + x + i) * 4;
            sum +=
              Math.abs(data[at] - data[at + 4]) +
              Math.abs(data[at + 1] - data[at + 161]) +
              Math.abs(data[at + 2] - data[at + 6]);
          }
        spots.push({ x: (x + 0.5) / 40, y: (y + 0.5) / 40, sum });
      }
    spots.sort((a, b) => b.sum - a.sum);
    const spot = spots[Math.floor(rand() * 50)];
    stage.insertAdjacentHTML("beforeend", '<span class="im-tag" aria-hidden="true"></span>');
    const tag = $(".im-tag", stage);
    return (u) => {
      const zoom = Math.exp(Math.log(start) * (1 - u) ** 1.25),
        sw = scene.width / zoom,
        sh = scene.height / zoom,
        x = cap(spot.x * scene.width - sw / 2, 0, scene.width - sw),
        y = cap(spot.y * scene.height - sh / 2, 0, scene.height - sh),
        grain = w / sw;
      ink.imageSmoothingEnabled = true;
      ink.imageSmoothingQuality = "medium";
      ink.drawImage(scene, x, y, sw, sh, 0, 0, w, h);
      // De très près, les pixels restent nets ; ils se fondent ensuite dans l’image.
      if (grain > 2) {
        ink.imageSmoothingEnabled = false;
        ink.globalAlpha = cap((grain - 2) / 1.5);
        ink.drawImage(scene, x, y, sw, sh, 0, 0, w, h);
        ink.globalAlpha = 1;
      }
      const text = u < 1 ? "×" + zoom.toFixed(1).replace(".", ",") : "";
      if (tag.textContent !== text) tag.textContent = text;
    };
  },
  // Une ombre chinoise : deux tons, puis quatre, puis les vraies couleurs, pixel par pixel.
  shadow({ ink, full, w, h }) {
    const cell = Math.max(2, Math.round(w / 200)),
      gw = Math.ceil(w / cell),
      gh = Math.ceil(h / cell),
      sharp = imData(imShrink(full, gw, gh)).data,
      haze = imCanvas(gw, gh),
      mist = imShrink(full, gw / 6, gh / 6),
      soft = haze.getContext("2d");
    soft.imageSmoothingQuality = "high";
    soft.drawImage(mist, 0, 0, gw, gh);
    const dim = imData(haze).data,
      light = (d, i) => 0.3 * d[i] + 0.59 * d[i + 1] + 0.11 * d[i + 2],
      n = gw * gh,
      flat = new Float32Array(n),
      fine = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      flat[i] = light(dim, i * 4);
      fine[i] = light(sharp, i * 4) * 0.8 + flat[i] * 0.2;
    }
    const sorted = flat.slice().sort(),
      grades = fine.slice().sort(),
      at = (list, part) => list[Math.floor(part * (n - 1))],
      half = at(sorted, 0.5),
      steps = [at(grades, 0.25), at(grades, 0.52), at(grades, 0.8)],
      ombre = ["#05070f", "#2b4684"].map(imInk),
      tones = ["#070b18", "#29437e", "#6b90d8", "#d3e2ff"].map(imInk),
      veil = imCanvas(gw, gh),
      paint = veil.getContext("2d"),
      frame = paint.createImageData(gw, gh),
      dots = new Uint32Array(frame.data.buffer);
    let last = -1;
    return (u) => {
      const stage = Math.floor(u * 170);
      if (stage === last) return;
      last = stage;
      const more = cap((u - 0.1) / 0.45) * 64,
        clear = u >= 1 ? 64 : cap((u - 0.5) / 0.48) * 64;
      for (let y = 0, i = 0; y < gh; y++)
        for (let x = 0; x < gw; x++, i++) {
          const m = imWeave[((y & 7) << 3) | (x & 7)];
          dots[i] =
            m < clear
              ? 0
              : m < more
                ? tones[(fine[i] > steps[0]) + (fine[i] > steps[1]) + (fine[i] > steps[2])]
                : ombre[+(flat[i] > half)];
        }
      paint.putImageData(frame, 0, 0);
      ink.drawImage(full, 0, 0);
      ink.imageSmoothingEnabled = false;
      ink.drawImage(veil, 0, 0, gw * cell, gh * cell);
    };
  },
  // Un store aux couleurs du royaume : chaque lamelle pivote, l’une après l’autre.
  strips({ ink, full, w, h, rand }) {
    const upright = rand() < 0.6,
      backwards = rand() < 0.5,
      n = upright ? Math.max(6, Math.round((w / h) * 7)) : 8,
      along = upright ? w : h,
      across = upright ? h : w,
      size = along / n,
      grain = Math.max(2, Math.round(size / 18)),
      tw = Math.round(size / grain),
      th = Math.ceil(across / grain),
      g = imGrid(tw, th);
    g.box(0, 0, tw, th, "#1c3a8c");
    g.box(1, 0, 2, th, "#2c55bf");
    g.box(tw - 3, 0, 2, th, "#142a68");
    g.box(0, 0, 1, th, "#e2b64a");
    g.box(tw - 1, 0, 1, th, "#9a7426");
    const middle = Math.floor(tw / 2);
    for (let y = 5; y < th; y += 14)
      for (let k = -3; k <= 3; k++) {
        const wide = 3 - Math.abs(k);
        g.box(middle - wide, y + k, 2 * wide + 1, 1, Math.abs(k) < 2 && wide > 1 ? "#ffd46b" : "#e2b64a");
      }
    const slat = g.canvas();
    return (u) => {
      ink.drawImage(full, 0, 0);
      if (u >= 1) return;
      ink.save();
      ink.imageSmoothingEnabled = false;
      if (!upright) ink.setTransform(0, 1, 1, 0, 0, 0);
      for (let i = 0; i < n; i++) {
        const turn = backwards ? n - 1 - i : i,
          open = cap((u - 0.01 - (turn / n) * 0.14) / 0.8) ** 0.8,
          half = (Math.cos((open * Math.PI) / 2) * size) / 2;
        if (half < 0.5) continue;
        const middle = (i + 0.5) * size;
        // L’ombre de la lamelle sur l’image, puis la lamelle vue de biais.
        ink.fillStyle = "rgba(0,0,0,.4)";
        ink.fillRect(middle - half + size * 0.1 * open, 0, half * 2 + 2, across);
        ink.drawImage(slat, 0, 0, tw, th, middle - half - 0.5, 0, half * 2 + 1, th * grain);
        ink.fillStyle = `rgba(3,6,18,${0.62 * open})`;
        ink.fillRect(middle - half - 0.5, 0, half * 2 + 1, across);
      }
      ink.restore();
    };
  },
};
addKind("mystery", {
  group: "Images",
  name: "Image mystère",
  glyph: "mystery",
  extra: 5,
  auto: true,
  ownsMedia: true,
  rule: "L’image se dévoile peu à peu. Réponds dès que tu la reconnais : le bonus fond avec le temps. Tu n’as qu’une réponse.",
  tip: () => "Plus tu réponds tôt, plus tu gagnes.",
  mount(host, q, t) {
    const picture = imPicture(t, 0.8, 1.8);
    host.innerHTML =
      imBar("Bonus", "+500") +
      imStage(picture.ratio, "", 'role="img" aria-label="Image qui se dévoile peu à peu"') +
      imOptions(q, t);
    const stage = $(".im-stage", host),
      [w, h] = imSize(stage),
      full = imSheet(picture, w, h),
      sheet = imCanvas(w, h, "im-sheet smooth"),
      ink = sheet.getContext("2d"),
      gauge = $(".im-gauge b", host),
      gain = $(".im-gain", host);
    stage.append(sheet);
    const draw = (imVeils[q.data.veil] || imVeils.pixels)({ ink, full, w, h, rand: t.rand, picture, stage });
    const kept = (t.im = { u: 0, draw });
    draw(0);
    t.bonus = 500;
    let hundred = 5;
    t.frame((_, time) => {
      kept.u = cap((time - 500) / imMysteryTime);
      draw(kept.u);
      t.bonus = 500 * (1 - kept.u);
      gauge.style.transform = `scaleX(${1 - kept.u})`;
      const text = kept.u < 1 ? imGain(t.bonus) : "Fini";
      if (gain.textContent !== text) gain.textContent = text;
      // Une note discrète à chaque centaine perdue.
      if (t.bonus < (hundred - 1) * 100) {
        hundred--;
        t.note(hundred * 2 - 12, { level: 0.022, length: 0.14 });
      }
    });
    host.onclick = (e) => {
      const row = e.target.closest(".im-opt");
      if (!row || row.disabled || !t.live()) return;
      t.sound("tap");
      t.submit(+row.dataset.i);
    };
  },
  retry: (q, value) => imMarkOption(value, false),
  ...imChoiceKind,
  reveal(q, value, win, t) {
    imMarkOptions(q, value);
    const kept = imKept(t, q);
    if (!kept) return;
    if (!win) $(".im-bar", t.host).classList.add("off");
    const from = kept.u;
    glide(850, (u) => kept.draw(from + (1 - from) * u * (2 - u)));
  },
  check: (q) => imCheckOptions(q) || (Object.hasOwn(imVeils, q.data.veil) ? "" : "Choisis comment l’image se dévoile."),
  demo(rand) {
    const [picture, text, options, info] = drawLots(imSights, rand, 1)[0];
    return {
      ...imShuffled(rand, options, { veil: drawLots(Object.keys(imVeils), rand, 1)[0] }),
      text,
      info,
      picture,
    };
  },
});
// Les exemples : les photos du site. La bonne réponse est écrite en premier, puis mélangée.
const imSights = [
  [
    "chateau",
    "Quel est ce château ?",
    ["Dasteorguaska", "Tsorskobyeka", "Galyankapulpys", "Ragnarok"],
    "Dasteorguaska est le château du roi Franck.",
  ],
  [
    "arene",
    "Où est-on ?",
    ["Dans l’arène Göraudaya", "Sur la place d’Odse", "Devant l’hôtel Vazur Garsbika", "Dans la serre"],
    "Göraudaya est l’arène du domaine royal.",
  ],
  [
    "trone",
    "Quelle salle du château est cachée ici ?",
    ["La salle du trône", "La salle de bal", "La bibliothèque", "La serre"],
    "Le roi Franck y reçoit entre deux rangées de gardes.",
  ],
  [
    "bal",
    "Quelle salle se dévoile ?",
    ["La salle de bal", "La salle du trône", "La salle des banquets", "La bibliothèque"],
    "Un piano, une harpe et une grande rose des vents dans le parquet.",
  ],
  [
    "bibliotheque",
    "Dans quelle pièce sommes-nous ?",
    ["La bibliothèque", "La serre", "La salle de bal", "La salle du trône"],
    "Un globe, une lunette et des murs de livres.",
  ],
  [
    "serre",
    "Quel endroit du château vois-tu ?",
    ["La serre", "La salle du trône", "La bibliothèque", "La salle de bal"],
    "C’est le jardin d’hiver, avec sa pelouse et son bassin.",
  ],
  [
    "banquet",
    "Où va-t-on passer à table ?",
    ["La salle des banquets", "La serre", "La bibliothèque", "La boucherie d’Odse"],
    "La cuisine est juste à côté : les plats arrivent chauds.",
  ],
  [
    "osteka",
    "Quelle est cette église ?",
    ["Östéka", "Óskoda", "Yekalyosta", "Karyosheka"],
    "Östéka, avec ses bulbes colorés et ses toits de bois.",
  ],
  [
    "ragnarok",
    "Quel est ce temple de bois ?",
    ["Ragnarok", "Göraudaya", "Östéka", "Sharko Banga"],
    "Ragnarok, un temple de bois du Nord.",
  ],
  [
    "observatoire",
    "Que cache cette image ?",
    ["Un observatoire", "Un igloo", "Un ballon", "Une cloche"],
    "Yekalyosta, l’observatoire, et sa coupole ouverte sur le ciel.",
  ],
  [
    "hotel",
    "Quel est ce lieu au bord de la mer ?",
    ["Un hôtel et sa piscine", "Un port de pêche", "Une gare", "Un marché"],
    "Vazur Garsbika, l’hôtel en U qui regarde la mer.",
  ],
  [
    "boucherie",
    "Quel commerce est-ce ?",
    ["Une boucherie", "Une banque", "Une librairie", "Une pharmacie"],
    "Un cochon doré orne la façade de la boucherie d’Odse.",
  ],
  [
    "place",
    "Que trouve-t-on au milieu de cette place ?",
    ["Un puits", "Une statue", "Un manège", "Un kiosque à musique"],
    "La place ronde d’Odse, son puits et son grand chêne.",
  ],
  [
    "moulin",
    "Qu’est-ce qui se cache là ?",
    ["Un moulin à vent", "Un phare", "Une église", "Un château d’eau"],
    "Le moulin et ses quatre ailes, au milieu des champs.",
  ],
  [
    "phare",
    "Quel bâtiment apparaît ?",
    ["Un phare", "Un moulin", "Une cheminée d’usine", "Un clocher"],
    "Le phare rouge et blanc d’Odse.",
  ],
  [
    "odse",
    "Quel village vois-tu du ciel ?",
    ["Odse", "Destyarkazu", "Koun", "Zórudrag"],
    "Odse, le vieux village du roi, au bord de l’eau.",
  ],
  [
    "carte",
    "Quelle île reconnais-tu sur cette carte ?",
    ["Kástuva", "La Corse", "L’Islande", "La Sicile"],
    "Kástuva, la ville au nord et l’île royale au centre.",
  ],
];
function imShuffled(rand, options, more = {}) {
  const order = drawLots(
    options.map((_, i) => i),
    rand,
  );
  return { data: { options: order.map((i) => options[i]), right: order.indexOf(0), ...more } };
}

/* ---- Carte à gratter ---- */
const imCoin = [
  "...ooooo...",
  ".ooyyyyyoo.",
  ".oyywwwyyo.",
  "oyywyyywyyo",
  "oywyyoyywdo",
  "oywyoooywdo",
  "oywyyoyyydo",
  "oyywyyywddo",
  ".oyywwwddo.",
  ".oodddddoo.",
  "...ooooo...",
];
// Un petit bruit de grattage : un souffle très court, jamais deux à la fois.
let imRustleAt = 0;
function imRustle() {
  if (!sound || performance.now() < imRustleAt) return;
  imRustleAt = performance.now() + 62;
  try {
    audioCtx ??= new AudioContext();
    if (audioCtx.state === "suspended") audioCtx.resume().catch(() => {});
    const rate = audioCtx.sampleRate,
      grains = audioCtx.createBuffer(1, Math.floor(rate * 0.06), rate),
      wave = grains.getChannelData(0);
    for (let i = 0; i < wave.length; i++) wave[i] = (Math.random() * 2 - 1) * (1 - i / wave.length) ** 2;
    const source = audioCtx.createBufferSource(),
      tone = audioCtx.createBiquadFilter(),
      gain = audioCtx.createGain();
    source.buffer = grains;
    tone.type = "bandpass";
    tone.frequency.value = 3200 + Math.random() * 1600;
    gain.gain.value = 0.05;
    source.connect(tone).connect(gain).connect(audioCtx.destination);
    source.start();
  } catch {
    /* Le jeu reste utilisable sans son. */
  }
}
// La pellicule : une petite image en pixels, avec l’épaisseur visible au bord des trous.
function imFoil(w, h, rand) {
  const greys = ["#79839a", "#98a3b8", "#b4bfd1", "#d0d9e8", "#eef3fc"].map(imInk),
    dark = imInk("#434c61"),
    bright = imInk("#ffffff"),
    base = new Uint32Array(w * h),
    gone = new Uint8Array(w * h),
    rough = Uint8Array.from({ length: w * h }, () => rand() * 256),
    c = imCanvas(w, h),
    ink = c.getContext("2d"),
    frame = ink.createImageData(w, h),
    dots = new Uint32Array(frame.data.buffer);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const weave = imWeave[((y & 7) << 3) | (x & 7)] / 64,
        glow = 2.1 + 1.25 * Math.sin((x + y * 0.7) * 0.062) + rough[y * w + x] / 700,
        rx = (((x - w / 2) % 16) + 24) % 16,
        ry = (((y - h / 2) % 12) + 18) % 12,
        gem = Math.abs(rx - 8) + Math.abs(ry - 6) * 1.34 < 2.6,
        rim = Math.min(x, y, w - 1 - x, h - 1 - y);
      let v = Math.floor(glow + weave);
      if (gem) v -= 1;
      if (rim === 0 || rim === 3) v = 0;
      else if (rim === 1) v = 4;
      base[y * w + x] = greys[cap(v, 0, 4)];
    }
  // L’invitation, gravée au milieu.
  const words = imCanvas(w, 20),
    pen = words.getContext("2d", { willReadFrequently: true });
  pen.font = '16px "VT323", monospace';
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  // Sur une image étroite, les deux mots ne tiendraient pas.
  const call = pen.measureText("GRATTE ICI").width + 16 < w ? "GRATTE ICI" : "GRATTE";
  pen.fillText(call, w / 2, 10);
  const wide = Math.ceil(pen.measureText(call).width / 2) + 6,
    letters = imData(words).data,
    top = Math.round(h / 2) - 10;
  for (let y = 1; y < 19; y++)
    for (let x = Math.round(w / 2) - wide; x < w / 2 + wide; x++) {
      const at = (top + y) * w + x;
      if (at < 0 || at >= base.length || x < 0 || x >= w) continue;
      base[at] = y === 1 || y === 18 ? greys[0] : greys[3];
      if (letters[(y * w + x) * 4 + 3] > 100) base[at] = dark;
    }
  function refresh(x0 = 0, y0 = 0, x1 = w, y1 = h) {
    x0 = Math.max(0, x0);
    y0 = Math.max(0, y0);
    x1 = Math.min(w, x1);
    y1 = Math.min(h, y1);
    if (x1 <= x0 || y1 <= y0) return;
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        const i = y * w + x;
        dots[i] = gone[i]
          ? (y && !gone[i - w]) || (x && !gone[i - 1])
            ? 0x66000000
            : 0
          : (y < h - 1 && gone[i + w]) || (x < w - 1 && gone[i + 1])
            ? dark
            : (y && gone[i - w]) || (x && gone[i - 1])
              ? bright
              : base[i];
      }
    ink.putImageData(frame, 0, 0, x0, y0, x1 - x0, y1 - y0);
  }
  refresh();
  let cleared = 0;
  return {
    canvas: c,
    color: (i) => base[i],
    part: () => cleared / (w * h),
    // Efface un rond au bord irrégulier. loose reçoit chaque grain enlevé.
    rub(cx, cy, r, loose) {
      let n = 0;
      for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(h - 1, cy + r); y++)
        for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(w - 1, cx + r); x++) {
          const i = y * w + x;
          if (gone[i] || Math.hypot(x - cx, y - cy) + (rough[i] / 255) * 1.9 > r) continue;
          gone[i] = 1;
          n++;
          loose?.(x, y, i);
        }
      if (n) {
        cleared += n;
        refresh(Math.floor(cx - r) - 2, Math.floor(cy - r) - 2, Math.ceil(cx + r) + 3, Math.ceil(cy + r) + 3);
      }
      return n;
    },
    // Pour la correction : tout part d’un bord à l’autre.
    sweep(u, loose) {
      const front = u * (w + h * 0.5 + 16);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < Math.min(w, front); x++) {
          const i = y * w + x;
          if (gone[i] || x + y * 0.5 + rough[i] / 18 > front) continue;
          gone[i] = 1;
          cleared++;
          if (!(i % 23)) loose?.(x, y, i);
        }
      refresh();
    },
  };
}
addKind("scratch", {
  group: "Images",
  name: "Carte à gratter",
  glyph: "scratch",
  extra: 8,
  auto: true,
  ownsMedia: true,
  rule: "Gratte la pellicule du bout du doigt pour découvrir l’image, puis choisis ta réponse. Moins tu grattes, plus le bonus est grand.",
  tip: () => "Moins tu grattes, plus tu gagnes.",
  mount(host, q, t) {
    const picture = imPicture(t, 0.8, 1.8);
    host.innerHTML =
      imBar("Gratté 0\u00a0%", "+500") +
      imStage(
        picture.ratio,
        "",
        'data-hold tabindex="0" role="img" aria-label="Carte à gratter. Au clavier, gratte avec les flèches."',
      ) +
      imOptions(q, t);
    const stage = $(".im-stage", host),
      [w, h] = imSize(stage),
      gw = Math.round((stage.clientWidth || 380) / 3),
      gh = Math.round((gw * h) / w),
      foil = imFoil(gw, gh, t.rand),
      film = imCanvas(gw, gh, "im-sheet"),
      ink = film.getContext("2d"),
      tall = gh + 26,
      dust = imCanvas(gw, tall, "im-dust"),
      spray = dust.getContext("2d"),
      coin = imRows(imCoin, { o: "#8a5f14", y: "#ffd46b", w: "#fff1bd", d: "#d99a34" }).canvas(),
      gauge = $(".im-gauge b", host),
      label = $(".im-label", host),
      gain = $(".im-gain", host),
      flecks = [],
      hand = { x: gw * 0.5, y: gh * 0.5 + 15, on: false, used: false };
    dust.style.height = (100 * tall) / gh + "%";
    stage.append(imSheet(picture, w, h, "im-sheet smooth"), film, dust);
    // Les paillettes viennent du hasard de l’écran : elles ne changent rien au jeu.
    const fly = (x, y, i) => {
      if (t.calm || flecks.length > 170 || Math.random() > 0.2) return;
      flecks.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 34,
        vy: -12 - Math.random() * 26,
        life: 0.5 + Math.random() * 0.5,
        c: foil.color(i),
      });
    };
    function paint(dt, time) {
      ink.clearRect(0, 0, gw, gh);
      ink.drawImage(foil.canvas, 0, 0);
      if (!t.calm) {
        // Un reflet traverse la pellicule de temps en temps.
        const x = ((time / 2600) % 1) * (gw + gh + 90) - 45;
        ink.globalCompositeOperation = "source-atop";
        for (const [shift, wide, light] of [
          [0, 15, 0.3],
          [20, 5, 0.22],
        ]) {
          ink.fillStyle = `rgba(255,255,255,${light})`;
          for (let y = 0; y < gh; y++) ink.fillRect(Math.round(x + shift - y), y, wide, 1);
        }
        ink.globalCompositeOperation = "source-over";
      }
      spray.clearRect(0, 0, gw, tall);
      const s = dt / 1000;
      for (let i = flecks.length - 1; i >= 0; i--) {
        const f = flecks[i];
        f.vy += 150 * s;
        f.x += f.vx * s;
        f.y += f.vy * s;
        f.life -= s;
        if (f.life <= 0 || f.y > tall) {
          flecks.splice(i, 1);
          continue;
        }
        spray.fillStyle = `rgba(${f.c & 255},${(f.c >> 8) & 255},${(f.c >> 16) & 255},${cap(f.life * 3)})`;
        spray.fillRect(Math.round(f.x), Math.round(f.y), 1, 1);
      }
      // Avant le premier geste, la pièce montre le mouvement.
      const sway = hand.used || t.calm ? 0 : Math.sin(time / 300) * 14 * cap(Math.sin(time / 1500) * 3);
      if (hand.on || !hand.used)
        spray.drawImage(coin, Math.round(hand.x + sway - 6), Math.round(hand.y - Math.abs(sway) * 0.12 - 6));
    }
    t.im = { foil, paint, fly, hand };
    t.bonus = 500;
    function tell() {
      const part = foil.part();
      t.bonus = 500 * (1 - cap(part / 0.75));
      label.textContent = `Gratté ${Math.round(part * 100)}\u00a0%`;
      gauge.style.transform = `scaleX(${1 - cap(part / 0.75)})`;
      gain.textContent = imGain(t.bonus);
    }
    let old = null;
    const spot = (e) => {
      const r = stage.getBoundingClientRect();
      return { x: ((e.clientX - r.left) / r.width) * gw, y: ((e.clientY - r.top) / r.height) * gh };
    };
    function stroke(to) {
      const from = old || to,
        steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 3));
      let n = 0;
      for (let i = 1; i <= steps; i++)
        n += foil.rub(from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps, 7.5, fly);
      Object.assign(hand, to, { used: true });
      old = to;
      if (!n) return;
      imRustle();
      tell();
    }
    stage.onpointerdown = (e) => {
      if (!t.live() || hand.on || e.button > 0) return;
      stage.setPointerCapture?.(e.pointerId);
      hand.on = true;
      hand.id = e.pointerId;
      old = null;
      stroke(spot(e));
    };
    stage.onpointermove = (e) => {
      if (!hand.on || e.pointerId !== hand.id) return;
      if (!t.live()) return (old = null);
      const path = e.getCoalescedEvents?.() || [];
      for (const step of path.length ? path : [e]) stroke(spot(step));
    };
    stage.onpointerup = stage.onpointercancel = (e) => {
      if (e.pointerId !== hand.id) return;
      hand.on = false;
      old = null;
    };
    stage.onkeydown = (e) => {
      const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!way || !t.live()) return;
      e.preventDefault();
      old = { x: hand.x, y: hand.y };
      stroke({ x: cap(hand.x + way[0] * 6, 0, gw), y: cap(hand.y + way[1] * 6, 0, gh) });
    };
    t.frame(paint);
    paint(0, 0);
    host.onclick = (e) => {
      const row = e.target.closest(".im-opt");
      if (!row || row.disabled || !t.live()) return;
      t.sound("tap");
      t.submit(+row.dataset.i);
    };
  },
  retry: (q, value) => imMarkOption(value, false),
  ...imChoiceKind,
  reveal(q, value, win, t) {
    imMarkOptions(q, value);
    const kept = imKept(t, q);
    if (!kept) return;
    if (!win) $(".im-bar", t.host).classList.add("off");
    kept.hand.on = false;
    kept.hand.used = true;
    let last = performance.now();
    glide(1500, (u) => {
      const now = performance.now();
      kept.foil.sweep(Math.min(1, u / 0.55), kept.fly);
      kept.paint(Math.min(60, now - last), 0);
      last = now;
    });
  },
  check: imCheckOptions,
  demo(rand) {
    const [picture, text, options, info] = drawLots(imSights, rand, 1)[0];
    return { ...imShuffled(rand, options), text, info, picture };
  },
});

/* ---- Puzzle ---- */
addKind("puzzle", {
  group: "Images",
  name: "Puzzle",
  glyph: "puzzle",
  extra: 30,
  auto: true,
  ownsMedia: true,
  rule: "Touche deux morceaux pour les échanger, ou glisse l’un sur l’autre. Un morceau bien placé se soude. Moins tu fais d’échanges, plus le bonus est grand.",
  tip: () => "Touche deux morceaux pour les échanger, ou glisse-les.",
  mount(host, q, t) {
    const n = q.data.size,
      count = n * n,
      picture = imPicture(t, 0.85, n > 3 ? 1.5 : 1.7, true);
    host.innerHTML = `<div class="im-bar"><span class="im-label">Échanges <b>0</b></span><strong class="im-gain">+500</strong><button type="button" class="im-look">${icon("eye", 18)}Voir l’image</button></div>
      ${imStage(picture.ratio, "", `data-hold role="group" aria-label="Puzzle de ${count} morceaux"`)}`;
    const stage = $(".im-stage", host);
    stage.classList.add("im-jigsaw");
    const [sw] = imSize(stage),
      pw = Math.round(sw / n),
      ph = Math.round(sw / picture.ratio / n),
      full = imSheet(picture, pw * n, ph * n, "im-sheet smooth"),
      alike = imAlike(full, n),
      order = imMix(alike, t.rand),
      place = (slot) => alike[order[slot]] === alike[slot],
      best = imSwapsLeft(order, alike),
      label = $(".im-label b", host),
      gain = $(".im-gain", host);
    let swaps = 0,
      looks = 0,
      picked = null,
      drag = null,
      busyUntil = 0;
    const pieces = order.map(() => null);
    for (let p = 0; p < count; p++) {
      const el = document.createElement("button"),
        c = imCanvas(pw, ph, "smooth");
      c.getContext("2d").drawImage(full, (p % n) * pw, Math.floor(p / n) * ph, pw, ph, 0, 0, pw, ph);
      el.type = "button";
      el.className = "im-piece";
      el.dataset.hold = "";
      el.dataset.p = p;
      el.append(c);
      pieces[p] = el;
    }
    stage.style.setProperty("--n", n);
    // Les morceaux arrivent dans l’ordre des cases : le clavier suit le regard.
    for (const p of order) stage.append(pieces[p]);
    const model = document.createElement("div");
    model.className = "im-model";
    model.append(full);
    stage.append(model);
    function lay(slot) {
      const el = pieces[order[slot]],
        done = place(slot);
      el.style.setProperty("--x", slot % n);
      el.style.setProperty("--y", Math.floor(slot / n));
      el.style.setProperty("--dx", "0px");
      el.style.setProperty("--dy", "0px");
      el.dataset.slot = slot;
      el.setAttribute("aria-label", `Case ${slot + 1}, ${done ? "morceau bien placé" : "morceau à déplacer"}`);
      el.setAttribute("aria-pressed", "false");
      el.classList.toggle("set", done);
      return done;
    }
    for (let s = 0; s < count; s++) lay(s);
    const settled = () => order.filter((_, s) => place(s)).length;
    const score = () => (t.bonus = Math.max(40, 500 - Math.max(0, swaps - best) * (n > 2 ? 35 : 90) - looks * 120));
    score();
    function pick(el) {
      if (picked) picked.setAttribute("aria-pressed", "false");
      picked = el;
      if (el) el.setAttribute("aria-pressed", "true");
    }
    function exchange(a, b) {
      pick(null);
      if (a === b) return lay(a);
      const before = settled();
      [order[a], order[b]] = [order[b], order[a]];
      swaps++;
      label.textContent = swaps;
      score();
      gain.textContent = imGain(t.bonus);
      const fresh = [a, b].filter((s) => {
        pieces[order[s]].classList.add("moving");
        return lay(s);
      });
      t.set({ order: order.slice(), swaps }, false);
      t.sound("tap");
      busyUntil = t.time + 200;
      t.after(260, () => {
        for (const s of [a, b]) pieces[order[s]].classList.remove("moving", "held");
        fresh.forEach((s, i) => {
          pieces[order[s]].classList.add("weld");
          t.note([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24, 26, 28, 31, 33, 36][before + i] - 5, { length: 0.3 });
        });
        if (settled() === count) t.submit({ order: order.map((_, i) => i), swaps });
      });
    }
    const slotAt = (e) => {
      const r = stage.getBoundingClientRect(),
        x = Math.floor(((e.clientX - r.left) / r.width) * n),
        y = Math.floor(((e.clientY - r.top) / r.height) * n);
      return x < 0 || y < 0 || x >= n || y >= n ? -1 : y * n + x;
    };
    function touch(el) {
      const slot = +el.dataset.slot;
      if (place(slot)) return pick(null);
      if (!picked) {
        t.sound("tick");
        return pick(el);
      }
      exchange(+picked.dataset.slot, slot);
    }
    stage.onpointerdown = (e) => {
      const el = e.target.closest(".im-piece");
      if (!el || drag || e.button > 0 || !t.live() || t.time < busyUntil) return;
      stage.setPointerCapture?.(e.pointerId);
      drag = { el, id: e.pointerId, x: e.clientX, y: e.clientY, far: false, fixed: place(+el.dataset.slot) };
    };
    stage.onpointermove = (e) => {
      if (!drag || e.pointerId !== drag.id || drag.fixed || !t.live()) return;
      const dx = e.clientX - drag.x,
        dy = e.clientY - drag.y;
      if (!drag.far && Math.hypot(dx, dy) < 9) return;
      if (!drag.far) {
        drag.far = true;
        pick(null);
        drag.el.classList.add("held");
      }
      drag.el.style.setProperty("--dx", dx.toFixed(1) + "px");
      drag.el.style.setProperty("--dy", dy.toFixed(1) + "px");
      const over = slotAt(e);
      if (over === drag.over) return;
      drag.over = over;
      for (const el of pieces) el.classList.toggle("aim", +el.dataset.slot === over && el !== drag.el && !place(over));
    };
    stage.onpointerup = stage.onpointercancel = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { el, far } = drag,
        from = +el.dataset.slot,
        to = e.type === "pointerup" && t.live() ? slotAt(e) : -1;
      drag = null;
      for (const piece of pieces) piece.classList.remove("aim");
      if (!far) return to >= 0 && touch(el);
      el.classList.remove("held");
      if (to < 0 || to === from || place(to)) {
        // Lâché nulle part : le morceau retourne à sa case.
        el.classList.add("moving");
        lay(from);
        t.after(260, () => el.classList.remove("moving"));
      } else exchange(from, to);
    };
    // Au clavier : flèches pour se déplacer, Entrée pour choisir.
    stage.onclick = (e) => {
      const el = e.target.closest(".im-piece");
      if (el && !e.detail && t.live()) touch(el);
    };
    stage.onkeydown = (e) => {
      const way = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -n, ArrowDown: n }[e.key],
        slot = +e.target.dataset.slot;
      if (!way || Number.isNaN(slot)) return;
      e.preventDefault();
      const to = slot + way;
      if (to < 0 || to >= count || (Math.abs(way) === 1 && Math.floor(to / n) !== Math.floor(slot / n))) return;
      pieces[order[to]].focus({ preventScroll: true });
    };
    $(".im-look", host).onclick = (e) => {
      if (!t.live() || model.classList.contains("on")) return;
      const button = e.currentTarget;
      looks++;
      score();
      gain.textContent = imGain(t.bonus);
      pick(null);
      t.sound("tick");
      model.classList.add("on");
      button.disabled = true;
      t.after(1900, () => {
        model.classList.remove("on");
        button.disabled = false;
      });
    };
    t.im = { stage, pieces, order, alike, n };
  },
  win: (q, value) => value?.order?.length === q.data.size ** 2 && value.order.every((p, i) => p === i),
  solve: (q) => ({ order: Array.from({ length: q.data.size ** 2 }, (_, i) => i), swaps: 1 }),
  miss: (q) => ({ order: Array.from({ length: q.data.size ** 2 }, (_, i) => (i < 2 ? 1 - i : i)), swaps: 1 }),
  given(q, value) {
    if (!value) return "Puzzle inachevé";
    const good = value.order.filter((p, i) => p === i).length,
      count = q.data.size ** 2;
    return good === count
      ? `Puzzle reconstitué en ${value.swaps} échange${value.swaps > 1 ? "s" : ""}`
      : `${good} morceau${good > 1 ? "x" : ""} sur ${count} en place`;
  },
  expected: (q) => `Les ${q.data.size ** 2} morceaux à leur place`,
  reveal(q, value, win, t) {
    const kept = imKept(t, q);
    if (!kept) return;
    const { stage, pieces, n } = kept;
    $(".im-bar", t.host).classList.add(win ? "calm" : "off");
    $(".im-model", stage)?.classList.remove("on");
    for (const el of pieces) {
      el.disabled = true;
      el.classList.remove("held", "aim", "moving");
      el.setAttribute("aria-pressed", "false");
    }
    // Chaque morceau rejoint sa case, puis une lumière passe sur l’image entière.
    pieces.forEach((el, p) => {
      el.style.transitionDelay = win ? "0s" : (p % n) * 0.05 + Math.floor(p / n) * 0.09 + "s";
      el.style.setProperty("--dx", "0px");
      el.style.setProperty("--dy", "0px");
      el.style.setProperty("--x", p % n);
      el.style.setProperty("--y", Math.floor(p / n));
    });
    stage.classList.add("whole", win ? "won" : "lost");
  },
  check: (q) =>
    [2, 3, 4].includes(q.data?.size) ? imNeedsPicture(q) : "Choisis un puzzle de 2, 3 ou 4 morceaux de côté.",
  demo(rand) {
    const [picture, text, info] = drawLots(imViews, rand, 1)[0];
    return { text: "Reconstitue " + text + ".", info, picture, data: { size: drawLots([2, 3, 3, 4], rand, 1)[0] } };
  },
});
// Deux morceaux impossibles à distinguer (ciel, mer) valent l’un pour l’autre : chacun porte le numéro du premier.
function imAlike(full, n) {
  const side = 6,
    { data } = imData(imShrink(full, n * side, n * side)),
    at = (p, k) => ((Math.floor(p / n) * side + Math.floor(k / side)) * n * side + (p % n) * side + (k % side)) * 4,
    twin = [];
  for (let p = 0; p < n * n; p++) {
    twin[p] = p;
    for (let other = 0; other < p && twin[p] === p; other++) {
      if (twin[other] !== other) continue;
      let sum = 0,
        most = 0;
      for (let k = 0; k < side * side; k++)
        for (let c = 0; c < 3; c++) {
          const d = Math.abs(data[at(p, k) + c] - data[at(other, k) + c]);
          sum += d;
          most = Math.max(most, d);
        }
      if (sum / (side * side * 3) < 5 && most < 22) twin[p] = other;
    }
  }
  return twin.every((v) => v === 0) ? twin.map((_, i) => i) : twin;
}
// Un mélange où presque rien n’est à sa place, et jamais le puzzle terminé.
function imMix(alike, rand) {
  const slots = alike.map((_, i) => i);
  let best = null,
    least = Infinity;
  for (let i = 0; i < 80 && least > 0; i++) {
    const mix = drawLots(slots, rand),
      good = mix.filter((p, s) => alike[p] === alike[s]).length;
    if (good < least) [best, least] = [mix, good];
  }
  return best;
}
// Le plus petit nombre d’échanges possible, ou presque quand des morceaux sont identiques.
function imSwapsLeft(order, alike) {
  const now = order.map((p) => alike[p]);
  let n = 0;
  for (let s = 0; s < now.length; s++) {
    if (now[s] === alike[s]) continue;
    let from = now.findIndex((v, i) => i > s && v === alike[s] && alike[i] === now[s]);
    if (from < 0) from = now.findIndex((v, i) => i > s && v === alike[s] && v !== alike[i]);
    [now[s], now[from]] = [now[from], now[s]];
    n++;
  }
  return n;
}
// Ce que montrent les photos, pour les puzzles et les différences.
const imViews = [
  ["chateau", "le château de Dasteorguaska", "Ses toits sont bleu royal."],
  ["arene", "l’arène Göraudaya", "Ses gradins sont blancs et bleus."],
  ["trone", "la salle du trône", "Deux rangées de gardes mènent jusqu’au roi."],
  ["bal", "la salle de bal", "Une rose des vents décore le parquet."],
  ["bibliotheque", "la bibliothèque du château", "On y trouve un globe et une lunette."],
  ["serre", "la serre du château", "Un jardin d’hiver avec son bassin."],
  ["banquet", "la salle des banquets", "La cuisine est juste à côté."],
  ["osteka", "l’église Östéka", "Ses bulbes sont de toutes les couleurs."],
  ["ragnarok", "le temple Ragnarok", "Un temple de bois du Nord."],
  ["hotel", "l’hôtel Vazur Garsbika", "Sa piscine s’ouvre sur la mer."],
  ["boucherie", "la boucherie d’Odse", "Un cochon doré orne sa façade."],
  ["place", "la place ronde d’Odse", "Le puits est au milieu, le grand chêne à côté."],
  ["moulin", "le moulin", "Ses quatre ailes tournent au milieu des champs."],
  ["phare", "le phare d’Odse", "Le rouge garde l’est du village, le bleu garde l’ouest."],
  ["odse", "le village d’Odse", "Le vieux village du roi, au bord de l’eau."],
];

/* ---- Les différences ---- */
// Fabrique les différences sur une copie de l’image : un détail effacé, ajouté, retourné ou repeint.
// Tout se mesure sur une petite version (4 fois plus petite) : pas de retouche dans une zone vide,
// et chaque découpe suit le chemin où l’image et la retouche se ressemblent le plus.
// Le travail est long pour un petit téléphone : il se fait par étapes (yield), entre deux images de l’écran.
function* imForge(full, count, rand) {
  const w = full.width,
    h = full.height,
    k = 4,
    sw = Math.floor(w / k),
    sh = Math.floor(h / k),
    src = imData(full).data,
    out = new Uint8ClampedArray(src),
    mini = imData(imShrink(full, sw, sh)).data,
    edges = new Float32Array(sw * sh),
    found = [],
    unit = Math.sqrt(sw * sh),
    turns = 48,
    rings = 13;
  const far = (a, i, b, j) =>
    Math.abs(a[i] - b[j]) * 0.9 + Math.abs(a[i + 1] - b[j + 1]) * 1.2 + Math.abs(a[i + 2] - b[j + 2]) * 0.9;
  for (let y = 1; y < sh - 1; y++)
    for (let x = 1; x < sw - 1; x++) {
      const i = (y * sw + x) * 4;
      edges[y * sw + x] = Math.min(130, far(mini, i, mini, i + 4) + far(mini, i, mini, i + sw * 4));
    }
  const around = Array.from({ length: turns }, (_, i) => [
    Math.cos((i * 2 * Math.PI) / turns),
    Math.sin((i * 2 * Math.PI) / turns),
  ]);
  const inside = (x, y, r) => x > r + 2 && y > r + 2 && x < sw - r - 3 && y < sh - r - 3;
  // Une retouche lit l’image ailleurs : au point (sx·x + ox, y + oy). sx vaut −1 pour un miroir.
  const spot = (x, y) => (cap(Math.round(y), 0, sh - 1) * sw + cap(Math.round(x), 0, sw - 1)) * 4;
  yield;
  // La richesse d’un endroit : ses contours, sans les zones lisses. Une table de sommes évite de tout relire.
  const sums = new Float64Array((sw + 1) * (sh + 1));
  for (let y = 0; y < sh; y++)
    for (let x = 0, line = 0; x < sw; x++) {
      const e = edges[y * sw + x];
      line += e < 14 ? 0 : e;
      sums[(y + 1) * (sw + 1) + x + 1] = sums[y * (sw + 1) + x + 1] + line;
    }
  function rich(x, y, r) {
    const d = Math.round(r * 0.88),
      left = Math.max(0, x - d),
      right = Math.min(sw, x + d + 1),
      top = Math.max(0, y - d) * (sw + 1),
      low = Math.min(sh, y + d + 1) * (sw + 1);
    return (sums[low + right] - sums[low + left] - sums[top + right] + sums[top + left]) / (2 * d + 1) ** 2;
  }
  // Le meilleur contour fermé autour d’un point : un rayon par angle, sans saut, là où la couture se voit le moins.
  function seam(x, y, r, { sx, ox, oy }) {
    const costs = new Float32Array(turns * rings),
      back = new Uint8Array(turns * rings),
      reach = (i) => r * (0.5 + (0.6 * i) / (rings - 1));
    for (let a = 0; a < turns; a++)
      for (let i = 0; i < rings; i++) {
        const px = x + around[a][0] * reach(i),
          py = y + around[a][1] * reach(i),
          v = far(mini, spot(px, py), mini, spot(sx * px + ox, py + oy));
        costs[a * rings + i] = v + (v * v) / 60;
      }
    let cost = Infinity,
      path = null,
      line = new Float32Array(rings),
      next = new Float32Array(rings);
    for (let start = 1; start < rings; start += 2) {
      line.fill(1e9);
      line[start] = costs[start];
      for (let a = 1; a < turns; a++) {
        for (let i = 0; i < rings; i++) {
          let j = i;
          if (i && line[i - 1] < line[j]) j = i - 1;
          if (i < rings - 1 && line[i + 1] < line[j]) j = i + 1;
          back[a * rings + i] = j;
          next[i] = line[j] + costs[a * rings + i];
        }
        [line, next] = [next, line];
      }
      for (let end = start - 1; end <= Math.min(rings - 1, start + 1); end++)
        if (line[end] < cost) {
          cost = line[end];
          path = [];
          for (let a = turns - 1, i = end; a >= 0; a--) {
            path[a] = reach(i);
            if (a) i = back[a * rings + i];
          }
        }
    }
    return { path, cost: cost / turns };
  }
  // Pose la retouche à l’intérieur du contour, en rattrapant les petites différences de lumière du bord.
  function sew(x, y, path, { sx, ox, oy }) {
    const read = (px, py) => (cap(Math.round(py), 0, h - 1) * w + cap(Math.round(px), 0, w - 1)) * 4,
      cx = (x + 0.5) * k,
      cy = (y + 0.5) * k,
      // Le même déplacement, à l’échelle de la grande image.
      mx = (sx * -0.5 + ox + 0.5) * k,
      my = oy * k,
      gaps = [];
    for (let a = 0; a < turns; a += 3) {
      const [ax, ay] = around[a],
        gap = [0, 0, 0];
      for (const d of [-3, 0, 3]) {
        const px = cx + ax * (path[a] * k + d),
          py = cy + ay * (path[a] * k + d),
          i = read(px, py),
          j = read(sx * px + mx, py + my);
        for (let c = 0; c < 3; c++) gap[c] += (src[i + c] - src[j + c]) / 3;
      }
      gaps.push([cx + ax * path[a] * k, cy + ay * path[a] * k, gap.map((v) => (Math.abs(v) < 40 ? v : 0))]);
    }
    const reach = Math.ceil(Math.max(...path) * k) + 2,
      fixes = new Map();
    // La correction change lentement : une valeur par carré de 4 points suffit.
    const fix = (px, py) => {
      const key = (py >> 2) * 4096 + (px >> 2);
      if (fixes.has(key)) return fixes.get(key);
      const add = [0, 0, 0];
      let weight = 0;
      for (const [gx, gy, gap] of gaps) {
        const v = 1 / ((px - gx) ** 2 + (py - gy) ** 2 + 40);
        weight += v;
        for (let c = 0; c < 3; c++) add[c] += gap[c] * v;
      }
      for (let c = 0; c < 3; c++) add[c] /= weight;
      fixes.set(key, add);
      return add;
    };
    for (let py = Math.max(0, Math.floor(cy - reach)); py < Math.min(h, cy + reach); py++)
      for (let px = Math.max(0, Math.floor(cx - reach)); px < Math.min(w, cx + reach); px++) {
        const at = ((Math.atan2(py - cy, px - cx) / (2 * Math.PI) + 1) % 1) * turns,
          a = Math.floor(at) % turns,
          edge = (path[a] + (path[(a + 1) % turns] - path[a]) * (at % 1)) * k,
          alpha = cap((edge - Math.hypot(px - cx, py - cy)) / 2.4 + 0.5);
        if (!alpha) continue;
        const i = (py * w + px) * 4,
          j = read(sx * px + mx, py + my),
          add = fix(px, py);
        for (let c = 0; c < 3; c++) out[i + c] = src[i + c] * (1 - alpha) + (src[j + c] + add[c]) * alpha;
      }
  }
  // Ce que changerait une retouche au cœur du disque.
  function shift(x, y, r, { sx, ox, oy }) {
    let sum = 0,
      n = 0;
    for (let a = 0; a < turns; a += 3)
      for (const part of [0.12, 0.35, 0.6]) {
        const px = x + around[a][0] * r * part,
          py = y + around[a][1] * r * part;
        sum += Math.min(240, far(mini, spot(px, py), mini, spot(sx * px + ox, py + oy)));
        n++;
      }
    return sum / n;
  }
  function rough(x, y, r, { sx, ox, oy }) {
    let sum = 0;
    for (let a = 0; a < turns; a += 3) {
      const px = x + around[a][0] * r * 0.85,
        py = y + around[a][1] * r * 0.85;
      sum += far(mini, spot(px, py), mini, spot(sx * px + ox, py + oy));
    }
    return sum / (turns / 3);
  }
  // Une idée de retouche : une note rapide, et le contour exact calculé seulement pour les meilleures.
  const patch = (x, y, r, from, mark, loose) => {
    const gain = shift(x, y, r, from);
    if (gain < 46 / loose) return null;
    return {
      x,
      y,
      r,
      mark: mark + Math.min(gain, 130) * 0.5 - rough(x, y, r, from) * 0.5,
      apply() {
        const { path, cost } = seam(x, y, r, from);
        if (cost > 42 * loose * loose) return false;
        sew(x, y, path, from);
        return true;
      },
    };
  };
  // Un décor voisin recouvre le détail (erase), ou un détail voisin vient se poser là (add).
  function clone(x, y, r, loose, erase) {
    const d = Math.round(r * 0.7),
      here = rich(x, y, d);
    let best = null;
    for (let ring = 0; ring < 6; ring++)
      for (let a = ring % 2; a < turns; a += 4) {
        const ox = Math.round(around[a][0] * r * (1.1 + ring * 0.55)),
          oy = Math.round(around[a][1] * r * (1.1 + ring * 0.55));
        if (!inside(x + ox, y + oy, r)) continue;
        const there = rich(x + ox, y + oy, d),
          more = erase ? here - there : there - here;
        if (more < 8 / loose) continue;
        const from = { sx: 1, ox, oy },
          mark = Math.min(more, 50) * 0.5 - rough(x, y, r, from);
        if (!best || mark > best.mark) best = { from, mark };
      }
    return best && patch(x, y, r, best.from, 0, loose);
  }
  const mirror = (x, y, r, loose) => patch(x, y, r, { sx: -1, ox: 2 * x, oy: 0 }, -24, loose);
  // Un objet d’une seule teinte en prend une autre, avec ses ombres. Il doit tenir dans le disque, sans déborder.
  const light = (a, i) => 0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2];
  const hueOf = (a, i) => {
    const l = light(a, i);
    return [a[i] - l, a[i + 1] - l, a[i + 2] - l];
  };
  const long = (v) => Math.hypot(v[0], v[1], v[2]);
  // Teinte, force de la teinte et lumière de chaque case, calculées une seule fois.
  const hues = new Float32Array(sw * sh * 5),
    stamp = new Int32Array(sw * sh);
  let mine = 0;
  for (let i = 0; i < sw * sh; i++) {
    const l = light(mini, i * 4),
      a = mini[i * 4] - l,
      b = mini[i * 4 + 1] - l,
      c = mini[i * 4 + 2] - l;
    hues[i * 5] = a;
    hues[i * 5 + 1] = b;
    hues[i * 5 + 2] = c;
    hues[i * 5 + 3] = Math.sqrt(a * a + b * b + c * c);
    hues[i * 5 + 4] = l;
  }
  yield;
  function paint(x, y, r, loose) {
    const reach = r * 1.35,
      area = Math.PI * r * r;
    let best = null;
    for (let i = 0; i < 7; i++) {
      const a = rand() * 6.283,
        d = rand() * r * 0.55,
        sx = Math.round(x + Math.cos(a) * d),
        sy = Math.round(y + Math.sin(a) * d),
        seed = (sy * sw + sx) * 5,
        [h0, h1, h2, strong, glow] = hues.subarray(seed, seed + 5);
      if (strong < Math.max(50, 62 / loose) || glow < 45 || glow > 178) continue;
      const queue = [sy * sw + sx],
        cells = [],
        mean = [0, 0, 0];
      let spill = 0,
        rim = 0,
        bright = 0,
        mx = 0,
        my = 0;
      stamp[queue[0]] = ++mine;
      while (queue.length && cells.length < area * 1.3) {
        const at = queue.pop(),
          px = at % sw,
          py = (at - px) / sw;
        cells.push(at);
        bright += hues[at * 5 + 4];
        mx += px;
        my += py;
        for (let c = 0; c < 3; c++) mean[c] += hues[at * 5 + c];
        for (let side = 0; side < 4; side++) {
          const qx = px + (side === 0) - (side === 1),
            qy = py + (side === 2) - (side === 3),
            q = qy * sw + qx;
          if (qx < 0 || qy < 0 || qx >= sw || qy >= sh) {
            spill++;
            continue;
          }
          if (stamp[q] === mine) continue;
          const size = hues[q * 5 + 3],
            turn = (hues[q * 5] * h0 + hues[q * 5 + 1] * h1 + hues[q * 5 + 2] * h2) / (size * strong + 1);
          if (turn < 0.87 || size < strong * 0.34 || size > strong * 1.9) {
            rim++;
            continue;
          }
          if (Math.hypot(qx - x, qy - y) > reach) {
            spill++;
            continue;
          }
          stamp[q] = mine;
          queue.push(q);
        }
      }
      const n = cells.length;
      if (
        n < area * 0.1 ||
        n > area * 1.2 ||
        spill > 1 + n * 0.008 * loose ||
        rim > Math.sqrt(n) * 9 * loose ||
        bright / n > 152
      )
        continue;
      mean.forEach((v, c) => (mean[c] = v / n));
      const mark = 40 + strong * 0.3 - (rim / Math.sqrt(n)) * 7 - spill * 3 + Math.min(1, (n / area) * 2) * 24;
      if (!best || mark > best.mark) best = { mark, cells, mean, x: Math.round(mx / n), y: Math.round(my / n) };
    }
    if (!best) return null;
    const { mean } = best,
      taken = new Set(best.cells),
      power = Math.max(62, long(mean)),
      // Une teinte, et la lumière qu’il lui faut : l’or paraît brun s’il reste aussi sombre que le bleu.
      dyes = [
        [196, 40, 36, 1.1],
        [36, 84, 206, 0.9],
        [226, 160, 24, 1.55],
        [40, 142, 62, 1],
        [150, 56, 186, 1.1],
      ].map((c) => [...hueOf(c, 0), c[3]]),
      like = (v) => (v[0] * mean[0] + v[1] * mean[1] + v[2] * mean[2]) / (long(v) * long(mean)),
      tint = drawLots(
        dyes.filter((v) => like(v) < 0.45),
        rand,
      )[0],
      dye = tint.slice(0, 3).map((v) => (v * power) / long(tint));
    return {
      x: best.x,
      y: best.y,
      r,
      mark: best.mark,
      apply() {
        const held = (px, py) => px >= 0 && py >= 0 && px < sw && py < sh && taken.has(py * sw + px),
          wide = Math.ceil(reach) + 2;
        for (let py = Math.max(0, (y - wide) * k); py < Math.min(h, (y + wide) * k); py++)
          for (let px = Math.max(0, (x - wide) * k); px < Math.min(w, (x + wide) * k); px++) {
            const ix = Math.floor(px / k),
              iy = Math.floor(py / k);
            if (!(held(ix, iy) || held(ix - 1, iy) || held(ix + 1, iy) || held(ix, iy - 1) || held(ix, iy + 1)))
              continue;
            const i = (py * w + px) * 4,
              own = hueOf(src, i),
              size = long(own),
              same = cap((like(own) - 0.72) / 0.14) * cap((size - power * 0.16) / 14);
            if (!same) continue;
            const l = light(src, i) * tint[3],
              s = Math.min(1.5, size / power);
            for (let c = 0; c < 3; c++) out[i + c] = src[i + c] * (1 - same) + (l + dye[c] * s) * same;
          }
        return true;
      },
    };
  }
  const tricks = {
    erase: (x, y, r, loose) => clone(x, y, r, loose, true),
    add: (x, y, r, loose) => clone(x, y, r, loose, false),
    paint,
    mirror,
  };
  function restore(x, y, reach) {
    const left = Math.max(0, (x - reach) * k),
      right = Math.min(w, (x + reach) * k);
    for (let py = Math.max(0, (y - reach) * k); py < Math.min(h, (y + reach) * k); py++)
      out.set(src.subarray((py * w + left) * 4, (py * w + right) * 4), (py * w + left) * 4);
  }
  // Ce qui a vraiment changé : surface, force, et cercle à toucher. On compare des carrés de 3 cases :
  // une texture à peine décalée ne compte pas, l’œil ne la voit pas.
  function measure(x, y, r) {
    const reach = Math.ceil(r * 1.6),
      left = Math.max(0, x - reach),
      top = Math.max(0, y - reach),
      wide = Math.min(sw, x + reach) - left,
      tall = Math.min(sh, y + reach) - top,
      gaps = new Float32Array(wide * tall * 3),
      cells = [];
    for (let j = 0; j < tall; j++)
      for (let i = 0; i < wide; i++)
        for (let b = 1; b < k; b += 2)
          for (let a = 1; a < k; a += 2) {
            const at = (((top + j) * k + b) * w + (left + i) * k + a) * 4;
            for (let c = 0; c < 3; c++) gaps[(j * wide + i) * 3 + c] += (out[at + c] - src[at + c]) / 4;
          }
    let force = 0,
      mx = 0,
      my = 0;
    for (let j = 1; j < tall - 1; j++)
      for (let i = 1; i < wide - 1; i++) {
        let d = 0;
        for (let c = 0; c < 3; c++) {
          let sum = 0;
          for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) sum += gaps[((j + b) * wide + i + a) * 3 + c];
          d += Math.abs(sum) / 9;
        }
        if (d < 62) continue;
        force += Math.min(d, 240);
        mx += i;
        my += j;
        cells.push([i, j, d]);
      }
    const n = cells.length;
    if (!n) return null;
    mx /= n;
    my /= n;
    const spread = cells.map(([i, j]) => Math.hypot(i - mx, j - my)).sort((a, b) => a - b)[Math.floor(n * 0.9)];
    const strong = cells.map((c) => c[2]).sort((a, b) => b - a)[Math.floor(n * 0.25)];
    return { x: left + mx, y: top + my, r: spread, part: n / (Math.PI * r * r), force: force / n, strong };
  }
  const plan = drawLots(["erase", "paint", "add", "erase", "paint"], rand);
  for (let round = 0; found.length < count && round < 7; round++) {
    const loose = 1 + round * 0.22,
      base = Math.max(8, Math.round(unit * 0.092)),
      name = plan[found.length % plan.length],
      names = round < 3 ? [name] : ["erase", "add", "paint", "mirror"],
      ideas = [];
    for (let i = 0; i < 80; i++) {
      if (i % 4 === 3) yield;
      const r = Math.round(base * (0.8 + rand() * 0.45)),
        x = Math.round(r + 4 + rand() * (sw - 2 * r - 8)),
        y = Math.round(r + 4 + rand() * (sh - 2 * r - 8)),
        kind = names[i % names.length];
      if (!inside(x, y, r) || found.some((f) => Math.hypot(f.x - x, f.y - y) < (f.r + r) * 1.3 + 4)) continue;
      if (rich(x, y, r) < (kind === "add" ? 5 : 15) / loose) continue;
      const idea = tricks[kind](x, y, r, loose);
      if (!idea) continue;
      // Chaque sorte de retouche déjà posée devient moins tentante.
      const again = found.filter((f) => f.name === kind).length;
      ideas.push({ ...idea, name: kind, mark: idea.mark - again * 18 });
    }
    ideas.sort((a, b) => b.mark - a.mark);
    for (const idea of ideas.slice(0, 9)) {
      yield;
      if (!idea.apply()) continue;
      const m = measure(idea.x, idea.y, idea.r);
      if (m && m.part > 0.15 / loose && m.strong > 165 / Math.sqrt(loose) && m.part * m.force > 22 / loose) {
        found.push({ x: m.x, y: m.y, r: Math.max(base * 0.62, m.r + 2), name: idea.name });
        // Chaque réussite repart des règles les plus exigeantes.
        round = -1;
        break;
      }
      restore(idea.x, idea.y, Math.ceil(idea.r * 1.7));
    }
  }
  // Image presque unie : on teinte quelques ronds, pour que la partie reste jouable.
  for (let i = 0; found.length < count && i < 400; i++) {
    const r = Math.round(0.07 * unit),
      x = Math.round(r + 3 + rand() * (sw - 2 * r - 6)),
      y = Math.round(r + 3 + rand() * (sh - 2 * r - 6));
    if (i < 380 && found.some((f) => Math.hypot(f.x - x, f.y - y) < f.r + r + 4)) continue;
    const gap = [60, -50, 40].map((v) => (rand() < 0.5 ? v : -v));
    for (let py = (y - r) * k; py < (y + r) * k; py++)
      for (let px = (x - r) * k; px < (x + r) * k; px++) {
        const at = (py * w + px) * 4,
          a = cap((r * k * 0.9 - Math.hypot(px - x * k, py - y * k)) / 5);
        if (at >= 0 && at < out.length) for (let c = 0; c < 3; c++) out[at + c] = src[at + c] + gap[c] * a;
      }
    found.push({ x, y, r, name: "tint" });
  }
  const copy = imCanvas(w, h);
  copy.getContext("2d").putImageData(new ImageData(out, w, h), 0, 0);
  return { copy, spots: found.map((f) => ({ x: (f.x + 0.5) / sw, y: (f.y + 0.5) / sh, r: f.r / sw, name: f.name })) };
}
// Un anneau ou une croix en pixels, posé sur une image à une place donnée (en fractions de l’image).
function imMark(sheet, { x, y, r }, ratio, color, cross = false) {
  const n = cross ? 13 : 25,
    c = imCanvas(n, n, "im-mark"),
    ink = c.getContext("2d"),
    dots = [];
  if (cross)
    for (let i = 0; i < n; i++)
      for (const j of [i, n - 1 - i])
        for (const d of [-1, 0, 1]) if (j + d >= 0 && j + d < n) dots.push([i, j + d, i / n]);
  if (!cross)
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const d = Math.hypot(i - 12, j - 12);
        if (d > 9.6 && d < 12.5) dots.push([i, j, (Math.atan2(i - 12, 12 - j) / 6.2832 + 1) % 1]);
      }
  c.style.cssText = `left:${100 * x}%;top:${100 * y}%;width:${200 * r}%;`;
  sheet.append(c);
  let drawn = 0;
  dots.sort((a, b) => a[2] - b[2]);
  glide(cross ? 180 : 420, (u) => {
    for (; drawn < dots.length * u; drawn++) {
      const [i, j] = dots[drawn];
      ink.fillStyle = color;
      ink.fillRect(i, j, 1, 1);
    }
  });
  return c;
}
addKind("differ", {
  group: "Images",
  name: "Les différences",
  glyph: "differ",
  extra: 40,
  auto: true,
  ownsMedia: true,
  rule: "Compare l’image et sa copie, puis touche chaque différence sur l’une ou l’autre. Tu as droit à 3 erreurs.",
  tip: () => "Touche ce qui a changé. 3 erreurs permises.",
  mount(host, q, t) {
    const own = t.media?.naturalWidth || 4,
      tall = (t.media?.naturalHeight || 3) > own * 0.95,
      picture = tall ? imPicture(t, 0.72, 0.95, true) : imPicture(t, 2.06, 2.24, true),
      w = tall ? 520 : 800,
      h = Math.round(w / picture.ratio),
      full = imSheet(picture, w, h, "smooth"),
      copy = imCanvas(w, h, "smooth"),
      cover = imCanvas(Math.round(w / 8), Math.round(h / 8)),
      forge = imForge(full, q.data.count, t.rand),
      hits = new Set(),
      spots = [];
    host.classList.toggle("tall", tall);
    host.innerHTML = `<div class="im-bar"><span class="im-label">Trouvées <b>0</b> / ${q.data.count}</span><span class="im-found" aria-hidden="true">${"<i></i>".repeat(q.data.count)}</span>${imPips(3)}</div>
      <div class="im-pair">${["Original", "Copie"]
        .map(
          (name) =>
            `<figure class="im-stage" style="--r:${picture.ratio.toFixed(4)}" tabindex="0" role="img" aria-label="${name}. Au clavier : flèches pour viser, Entrée pour toucher."><figcaption>${name}</figcaption></figure>`,
        )
        .join("")}</div>`;
    const sheets = $$(".im-stage", host);
    sheets[0].prepend(full);
    sheets[1].prepend(copy, cover);
    let errors = 0,
      wait = 0,
      step = 0,
      ready = null;
    // La copie se prépare derrière un voile de pixels, puis le voile se défait.
    const veil = cover.getContext("2d"),
      grain = Array.from({ length: cover.width * cover.height }, t.rand);
    function cloud(u) {
      veil.clearRect(0, 0, cover.width, cover.height);
      for (let y = 0; y < cover.height; y++)
        for (let x = 0; x < cover.width; x++) {
          const g = grain[y * cover.width + x];
          if (g < u) continue;
          veil.fillStyle = ["#10182e", "#16213f", "#1c2b52"][Math.floor(g * 97 + step / 9) % 3];
          veil.fillRect(x, y, 1, 1);
        }
    }
    function open(made) {
      copy.getContext("2d").drawImage(made.copy, 0, 0);
      spots.push(...made.spots);
      ready = t.time;
    }
    function work(budget) {
      const end = performance.now() + budget;
      while (ready === null && performance.now() < end) {
        const { done, value } = forge.next();
        if (done) open(value);
      }
    }
    cloud(0);
    if (t.calm) {
      work(Infinity);
      cover.remove();
    }
    t.frame((dt, time) => {
      if (!cover.isConnected) return;
      if (ready === null) work(9);
      if (step++ % 3 && ready === null) return;
      const u = ready === null ? 0 : cap((time - ready) / 450);
      cloud(u);
      if (u === 1) cover.remove();
    });
    const ring = (i, color) => {
      const s = spots[i],
        box = sheets[0].getBoundingClientRect(),
        r = Math.min(0.2, Math.max(s.r * 1.25, 15 / (box.width || 380)));
      return sheets.map((sheet) => imMark(sheet, { ...s, r }, picture.ratio, color));
    };
    function touch(x, y, sheet) {
      if (!t.live() || ready === null || t.time < wait) return;
      const box = sheet.getBoundingClientRect();
      let near = -1,
        least = Infinity;
      spots.forEach((s, i) => {
        const d = Math.hypot((s.x - x) * box.width, (s.y - y) * box.height),
          reach = Math.max(24, s.r * box.width * 1.3);
        if (d < reach && d < least) [near, least] = [i, d];
      });
      if (near >= 0 && hits.has(near)) return;
      if (near >= 0) {
        hits.add(near);
        ring(near, "#a1f0c1");
        $(".im-label b", host).textContent = hits.size;
        $$(".im-found i", host)[hits.size - 1].classList.add("on");
        [0, 4, 7].forEach((step, i) => t.after(i * 70, () => t.note(step + hits.size * 2, { length: 0.3 })));
      } else {
        errors++;
        wait = t.time + 320;
        t.sound("wrong");
        imSpendPip(host, 3 - errors);
        const marks = sheets.map((s) =>
          imMark(s, { x, y, r: 15 / (box.width || 380) }, picture.ratio, "#ff9f95", true),
        );
        t.after(900, () => marks.forEach((m) => m.remove()));
      }
      t.bonus = Math.max(0, 500 - errors * 150);
      const value = { found: hits.size, errors };
      t.set(value, false);
      if (hits.size === spots.length) t.after(380, () => t.submit(value));
      else if (errors > 3) t.submit(value);
    }
    for (const sheet of sheets) {
      sheet.onclick = (e) => {
        const r = sheet.getBoundingClientRect();
        touch((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, sheet);
      };
      imAim(sheet, t, (x, y) => touch(x, y, sheet));
    }
    t.im = { sheets, full, copy, spots, hits, ring, w, h };
    // Réponse avant la fin du travail (temps écoulé) : la correction le termine d’un coup.
    t.im.finish = () => {
      if (ready === null) work(Infinity);
      cover.remove();
    };
  },
  win: (q, value) => value?.found === q.data.count,
  solve: (q) => ({ found: q.data.count, errors: 0 }),
  miss: (q) => ({ found: q.data.count - 1, errors: 4 }),
  given: (q, value) =>
    `${value?.found || 0} différence${value?.found > 1 ? "s" : ""} trouvée${value?.found > 1 ? "s" : ""} sur ${q.data.count}`,
  expected: (q) => `Les ${q.data.count} différences entourées`,
  reveal(q, value, win, t) {
    const kept = imKept(t, q);
    if (!kept) return;
    kept.finish();
    const { sheets, full, copy, spots, hits, ring, w, h } = kept;
    $$(".im-mark", t.host).forEach((m) => m.dataset.cross && m.remove());
    spots.forEach((_, i) => hits.has(i) || ring(i, "#ffd46b"));
    // La copie redevient l’original, puis l’inverse : ce qui a changé saute aux yeux.
    const before = imCanvas(w, h),
      ink = copy.getContext("2d");
    before.getContext("2d").drawImage(copy, 0, 0);
    glide(
      3600,
      (u) => {
        ink.globalAlpha = 1;
        ink.drawImage(before, 0, 0);
        ink.globalAlpha = u < 1 ? 0.5 - 0.5 * Math.cos(u * Math.PI * 6) : 0;
        ink.drawImage(full, 0, 0);
        ink.globalAlpha = 1;
      },
      () => sheets[1].classList.add("seen"),
    );
  },
  check: (q) => ([3, 4, 5].includes(q.data?.count) ? imNeedsPicture(q) : "Choisis de 3 à 5 différences."),
  demo(rand) {
    const [picture, text, info] = drawLots(
      // Trop sombre ou trop pavé : les retouches s’y verraient mal.
      imViews.filter((v) => v[0] !== "ragnarok" && v[0] !== "place"),
      rand,
      1,
    )[0];
    const count = drawLots([3, 4, 5], rand, 1)[0];
    return { text: `Cherche ${count} différences : ${text}.`, info, picture, data: { count } };
  },
});
// Viser au clavier : un repère se déplace avec les flèches, Entrée touche.
function imAim(sheet, t, touch, push) {
  let at = null,
    cursor = null;
  sheet.addEventListener("keydown", (e) => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if ((!way && e.key !== "Enter" && e.key !== " ") || !t.live()) return;
    e.preventDefault();
    if (!cursor) {
      at = { x: 0.5, y: 0.5 };
      cursor = document.createElement("i");
      cursor.className = "im-aim";
      sheet.append(cursor);
    }
    if (way) {
      const x = at.x + way[0] * 0.04,
        y = at.y + way[1] * 0.05;
      // Au bord, c’est l’image qui avance.
      if (x < 0.06 || x > 0.94 || y < 0.06 || y > 0.94) push?.(...way);
      at.x = cap(x, 0.03, 0.97);
      at.y = cap(y, 0.03, 0.97);
      cursor.style.left = at.x * 100 + "%";
      cursor.style.top = at.y * 100 + "%";
    } else touch(at.x, at.y);
  });
}

/* ---- La foule ---- */
// Chaque habitant est peint en pixels : une espèce, une tenue, un chapeau, parfois un objet à la main.
const imFolkW = 28,
  imFolkH = 42;
const imCoats = {
  frog: [["#4cbf48", "#2f8f36", "#8ae06f"]],
  bear: [
    ["#9a6236", "#6f4223", "#dcb17c"],
    ["#6b4a37", "#452d20", "#bf966d"],
    ["#ece6da", "#b9b1a2", "#ffffff"],
    ["#c98d4c", "#945f2b", "#f2d3a0"],
  ],
  rabbit: [
    ["#f4f0e8", "#c6bdb0", "#ffffff"],
    ["#b89c7c", "#86694c", "#ecdcc3"],
    ["#8d93a3", "#636a7b", "#d9dde6"],
  ],
  dog: [
    ["#e6b76c", "#a06b35", "#fff2da"],
    ["#f2eee6", "#7c5434", "#ffffff"],
    ["#57504f", "#2f2a2b", "#d9a768"],
    ["#c9773f", "#874522", "#ffe6c7"],
  ],
  horse: [
    ["#a5683c", "#3b2417", "#e5c6a2"],
    ["#eeeade", "#99917f", "#d9d2c2"],
    ["#5b4134", "#1d1512", "#b0937f"],
    ["#d59e59", "#f1dfb2", "#fdeccb"],
  ],
  dolphin: [
    ["#6fa3d6", "#3f6d9f", "#eaf4fd"],
    ["#8a9cb3", "#56677e", "#eff4f9"],
    ["#4f8ccb", "#2c5b8f", "#dff0fd"],
  ],
};
const imCloth = [
  "#d8483f",
  "#3f74d8",
  "#e9b43c",
  "#8a5bc7",
  "#e5809c",
  "#f0ead9",
  "#3aa6a0",
  "#e07b39",
  "#c94f83",
  "#5b6b85",
];
const imPiboLook = {
  kind: "frog",
  fur: 0,
  top: "uniform",
  tint: "#3e5434",
  legs: "#2c3e27",
  hat: "officer",
  hatTint: "#3e5434",
  pibo: true,
};
// pose : 0 debout, 1 respire, 2 cligne des yeux, 3 lève le bras, 4 et 5 marche.
function imFolk(look, pose = 0) {
  const g = imGrid(imFolkW, imFolkH, 4, 11),
    [fur, dark, pale] = imCoats[look.kind][look.fur || 0],
    { box } = g,
    tint = look.tint,
    low = imShade(tint, 0.74),
    high = imShade(tint, 1.24),
    dip = pose === 1 ? 1 : 0,
    y = 7 + dip,
    robe = look.top === "dress" || look.top === "robe";
  // Jambes et chaussures.
  const lift = pose === 4 ? [1, 0] : pose === 5 ? [0, 1] : [0, 0];
  [6, 11].forEach((x, i) => {
    box(x, 25, 3, 4 - lift[i], robe ? fur : look.legs || "#39445e");
    box(x, 25, 1, 4 - lift[i], imShade(robe ? fur : look.legs || "#39445e", 0.78));
    box(x - (i ? 0 : 1), 28 - lift[i], 4, 2, look.shoes || "#2a2630");
  });
  // Bras : même longueur levé ou baissé.
  const raised = pose === 3,
    sleeve = look.top === "overall" || look.top === "apron" ? "#f0ead9" : look.top === "vest" ? "#f0ead9" : tint,
    cuff = imShade(sleeve, 0.74);
  box(3, 18, 2, 5, sleeve);
  box(3, 18, 1, 5, cuff);
  box(3, 23, 2, 2, fur);
  if (!raised) {
    box(15, 18, 2, 5, sleeve);
    box(16, 18, 1, 5, cuff);
    box(15, 23, 2, 2, fur);
  }
  // Buste.
  box(5, 17, 10, 8, tint);
  box(5, 23, 10, 2, low);
  box(6, 17, 3, 1, high);
  switch (look.top) {
    case "stripe":
      for (const row of [18, 20, 22, 24]) box(5, row, 10, 1, "#f4f0e6");
      break;
    case "dress":
    case "robe":
      box(4, 23, 12, 2, tint);
      box(3, 25, 14, 2, tint);
      box(3, 26, 14, 1, low);
      if (look.top === "robe") {
        box(3, 27, 14, 2, low);
        box(5, 17, 10, 2, high);
        box(7, 19, 1, 9, high);
        box(12, 19, 1, 9, high);
      } else {
        box(5, 21, 10, 1, "#ffe9a8");
        for (const x of [5, 9, 13]) box(x, 24, 1, 1, high);
      }
      break;
    case "apron":
      box(5, 17, 10, 8, "#f0ead9");
      box(6, 19, 8, 7, tint);
      box(7, 17, 1, 2, tint);
      box(12, 17, 1, 2, tint);
      box(8, 22, 4, 2, low);
      break;
    case "overall":
      box(5, 17, 10, 4, "#f0ead9");
      box(6, 19, 8, 6, tint);
      box(6, 17, 2, 2, tint);
      box(12, 17, 2, 2, tint);
      box(6, 19, 1, 1, "#ffd46b");
      box(13, 19, 1, 1, "#ffd46b");
      break;
    case "suit":
      box(8, 17, 4, 5, "#f4f1ea");
      box(9, 17, 2, 4, look.trim || "#b93a3a");
      box(7, 17, 1, 4, high);
      box(12, 17, 1, 4, high);
      break;
    case "vest":
      box(5, 17, 10, 8, tint);
      box(8, 17, 4, 7, "#f0ead9");
      box(9, 19, 2, 1, low);
      box(9, 22, 2, 1, low);
      break;
    case "coat":
      box(9, 17, 2, 8, low);
      box(8, 18, 1, 1, "#ffe9a8");
      box(8, 21, 1, 1, "#ffe9a8");
      box(5, 25, 10, 1, tint);
      break;
    case "uniform": {
      const gold = look.gold || "#e2b44a",
        shine = imShade(gold, 1.55);
      box(7, 17, 6, 1, "#f0ecde");
      box(8, 18, 4, 1, "#f0ecde");
      box(9, 17, 2, 2, "#181c22");
      box(9, 20, 2, 1, gold);
      box(9, 22, 2, 1, gold);
      box(5, 24, 10, 1, imShade(tint, 0.5));
      box(9, 24, 2, 1, gold);
      box(6, 20, 1, 1, "#d8483f");
      box(7, 20, 1, 1, "#3f74d8");
      box(6, 21, 2, 1, gold);
      box(12, 20, 2, 2, gold);
      box(13, 21, 1, 1, imShade(gold, 0.66));
      for (const x of [2, 15]) {
        if (x === 15 && raised) continue;
        box(x, 17, 3, 2, gold);
        box(x, 17, 3, 1, shine);
      }
      break;
    }
    default:
      box(8, 17, 4, 1, imShade(tint, 1.5));
  }
  if (look.scarf) {
    box(5, 16, 10, 2, look.scarf);
    box(5, 17, 10, 1, imShade(look.scarf, 0.74));
    box(11, 18, 2, 4, look.scarf);
  }
  // Tête.
  const shut = pose === 2,
    eye = (x, top, wide = 2) => {
      if (shut) return box(x, top + 1, wide, 1, dark);
      box(x, top, wide, 2, "#17141c");
      box(x, top, 1, 1, "#ffffff");
    };
  switch (look.kind) {
    case "frog": {
      box(3, y, 6, 4, fur);
      box(11, y, 6, 4, fur);
      box(2, y + 2, 16, 7, fur);
      box(2, y + 4, 1, 5, dark);
      box(17, y + 4, 1, 5, dark);
      box(3, y + 9, 14, 1, dark);
      box(4, y, 3, 1, pale);
      box(12, y, 3, 1, pale);
      for (const x of [4, 11]) {
        if (shut) {
          box(x, y + 2, 5, 1, dark);
          continue;
        }
        box(x, y + 1, 5, 2, "#ffffff");
        box(x + 1, y + 1, 3, 2, "#111111");
        box(x + 2, y + 1, 1, 1, "#e8f0f0");
      }
      box(3, y + 5, 1, 1, "#ff5a26");
      box(16, y + 5, 1, 1, "#ff5a26");
      box(3, y + 6, 14, 1, "#ff5a26");
      box(5, y + 7, 10, 1, "#c4381a");
      break;
    }
    case "bear":
      box(2, y - 1, 5, 4, fur);
      box(13, y - 1, 5, 4, fur);
      box(4, y, 2, 2, pale);
      box(14, y, 2, 2, pale);
      box(3, y + 1, 14, 9, fur);
      box(2, y + 3, 16, 5, fur);
      box(3, y + 9, 14, 1, dark);
      box(7, y + 5, 6, 4, pale);
      box(9, y + 5, 2, 2, "#241a18");
      box(8, y + 8, 4, 1, dark);
      eye(5, y + 4);
      eye(13, y + 4);
      break;
    case "rabbit":
      box(5, y - 7, 3, 9, fur);
      box(12, y - 7, 3, 9, fur);
      box(6, y - 6, 1, 7, "#f2a3b3");
      box(13, y - 6, 1, 7, "#f2a3b3");
      box(3, y + 1, 14, 9, fur);
      box(2, y + 4, 16, 4, fur);
      box(3, y + 9, 14, 1, dark);
      box(4, y + 7, 2, 1, "#f2a3b3");
      box(14, y + 7, 2, 1, "#f2a3b3");
      box(8, y + 6, 4, 3, pale);
      box(9, y + 6, 2, 1, "#e0718a");
      box(9, y + 8, 2, 1, dark);
      eye(5, y + 4);
      eye(13, y + 4);
      break;
    case "dog":
      box(4, y, 12, 10, fur);
      box(3, y + 2, 14, 7, fur);
      box(12, y + 2, 4, 4, look.fur === 1 ? dark : fur);
      box(1, y + 1, 3, 8, dark);
      box(16, y + 1, 3, 8, dark);
      box(4, y + 9, 12, 1, imShade(fur, 0.78));
      box(6, y + 5, 8, 4, pale);
      box(8, y + 5, 4, 2, "#241a18");
      box(9, y + 8, 2, 2, "#ff7d8c");
      eye(5, y + 3);
      eye(13, y + 3);
      break;
    case "horse":
      box(4, y - 2, 3, 4, fur);
      box(13, y - 2, 3, 4, fur);
      box(5, y - 1, 1, 2, pale);
      box(14, y - 1, 1, 2, pale);
      box(4, y + 1, 12, 7, fur);
      box(5, y + 7, 10, 4, pale);
      box(5, y + 10, 10, 1, imShade(pale, 0.8));
      box(9, y + 2, 2, 6, "#fbf6ea");
      box(7, y - 2, 6, 4, dark);
      box(8, y + 2, 2, 1, dark);
      box(16, y, 2, 9, dark);
      box(7, y + 8, 1, 1, "#3a2a26");
      box(12, y + 8, 1, 1, "#3a2a26");
      eye(5, y + 4);
      eye(13, y + 4);
      break;
    case "dolphin":
      box(9, y - 3, 3, 4, dark);
      box(11, y - 2, 2, 3, dark);
      box(4, y, 12, 10, fur);
      box(3, y + 2, 14, 7, fur);
      box(5, y, 6, 1, imShade(fur, 1.3));
      box(4, y + 8, 12, 2, pale);
      box(6, y + 5, 8, 4, imShade(fur, 1.2));
      box(6, y + 8, 8, 1, dark);
      box(5, y + 7, 1, 1, dark);
      box(14, y + 7, 1, 1, dark);
      box(7, y + 9, 6, 1, pale);
      eye(4, y + 3);
      eye(14, y + 3);
  }
  // Chapeau.
  const hat = look.hatTint || "#e9c46a",
    shade = imShade(hat, 0.72);
  switch (look.hat) {
    case "officer": {
      const gold = look.gold || "#e2b44a";
      box(3, y - 6, 14, 1, imShade(hat, 1.2));
      box(2, y - 5, 16, 3, hat);
      box(15, y - 5, 3, 3, shade);
      box(4, y - 2, 12, 1, look.band || "#96282a");
      box(4, y - 1, 12, 1, gold);
      box(8, y - 5, 4, 4, gold);
      box(9, y - 5, 2, 2, imShade(gold, 1.6));
      box(2, y, 16, 1, "#1c2026");
      box(3, y, 3, 1, "#454d5a");
      break;
    }
    case "straw":
      box(5, y - 4, 10, 4, hat);
      box(6, y - 5, 8, 1, imShade(hat, 1.3));
      box(5, y - 1, 10, 1, look.band || "#d8483f");
      box(1, y, 18, 1, hat);
      box(2, y + 1, 16, 1, shade);
      break;
    case "beret":
      box(4, y - 2, 13, 2, hat);
      box(6, y - 3, 9, 1, hat);
      box(10, y - 4, 1, 1, shade);
      box(4, y, 11, 1, shade);
      break;
    case "tall":
      box(5, y - 7, 10, 7, hat);
      box(5, y - 7, 2, 7, imShade(hat, 1.4));
      box(5, y - 2, 10, 1, look.band || "#d8483f");
      box(3, y, 14, 1, hat);
      break;
    case "beanie":
      box(4, y - 3, 12, 3, hat);
      box(6, y - 4, 8, 1, hat);
      box(8, y - 6, 4, 2, "#ffffff");
      box(3, y - 1, 14, 2, imShade(hat, 1.45));
      break;
    case "toque":
      box(4, y - 6, 12, 4, "#ffffff");
      box(5, y - 2, 10, 2, "#e4e0d6");
      box(7, y - 6, 1, 3, "#d3cec2");
      box(12, y - 6, 1, 3, "#d3cec2");
      break;
    case "cap":
      box(4, y - 3, 12, 3, hat);
      box(6, y - 4, 8, 1, imShade(hat, 1.25));
      box(2, y, 11, 1, shade);
      break;
    case "sailor":
      box(5, y - 3, 10, 2, "#ffffff");
      box(4, y - 1, 12, 1, "#2d4f9e");
      box(9, y - 4, 2, 1, "#d8483f");
      break;
    case "shawl":
      box(3, y - 1, 14, 2, hat);
      box(4, y - 2, 12, 1, hat);
      box(2, y + 1, 1, 6, hat);
      box(17, y + 1, 1, 6, hat);
      box(6, y - 1, 1, 1, "#ffffff");
      box(11, y - 1, 1, 1, "#ffffff");
      break;
    case "bow":
      box(12, y - 2, 2, 3, hat);
      box(15, y - 2, 2, 3, hat);
      box(14, y - 1, 1, 1, shade);
      break;
    case "crown":
      box(5, y - 2, 10, 2, "#ffd46b");
      for (const x of [5, 9, 14]) box(x, y - 4, x === 9 ? 2 : 1, 2, "#ffd46b");
      box(9, y - 1, 2, 1, "#d8483f");
  }
  // Bras levé, puis ce qu’il tient.
  if (raised) {
    box(15, 17, 4, 2, sleeve);
    box(15, 18, 4, 1, cuff);
    box(18, 13, 2, 5, sleeve);
    box(19, 13, 1, 5, cuff);
    box(18, 11, 2, 2, fur);
    if (look.top === "uniform") {
      box(14, 17, 3, 2, look.gold || "#e2b44a");
      box(14, 17, 3, 1, imShade(look.gold || "#e2b44a", 1.55));
    }
  }
  const tone = look.heldTint || "#d8483f";
  switch (raised ? "" : look.held) {
    case "basket":
      box(14, 23, 6, 1, "#8a5a34");
      box(14, 24, 6, 4, "#c98d4c");
      box(14, 26, 6, 1, "#9a6236");
      box(15, 23, 2, 1, "#d8483f");
      box(18, 23, 1, 1, "#4fb84a");
      break;
    case "bread":
      box(17, 15, 2, 10, "#d99a4e");
      box(17, 17, 1, 1, "#f6d79d");
      box(17, 20, 1, 1, "#f6d79d");
      break;
    case "ice":
      box(16, 20, 3, 2, "#ffe0ea");
      box(16, 19, 3, 1, tone);
      box(16, 22, 3, 1, "#d99a4e");
      box(17, 23, 1, 1, "#d99a4e");
      break;
    case "case":
      box(15, 24, 7, 5, tone);
      box(15, 26, 7, 1, imShade(tone, 0.7));
      box(17, 23, 3, 1, "#3a2a26");
      break;
    case "book":
      box(14, 20, 5, 6, tone);
      box(18, 20, 1, 6, "#f4f0e6");
      break;
    case "fish":
      box(16, 22, 2, 6, "#9fc4dc");
      box(15, 27, 4, 2, "#7ba3bf");
      box(17, 23, 1, 1, "#17141c");
      break;
    case "flower":
      box(17, 19, 1, 5, "#3f8f45");
      box(16, 17, 3, 3, tone);
      box(17, 18, 1, 1, "#ffe9a8");
      break;
    case "ring":
      box(3, 21, 14, 3, "#f4f0e6");
      for (const x of [3, 9, 15]) box(x, 21, 2, 3, tone);
      break;
    case "balloon":
      for (let k = 0; k < 16; k++) box(17 + Math.round(k / 8), 22 - k, 1, 1, "#e9e6df");
      box(17, -3, 6, 8, tone);
      box(16, -1, 8, 4, tone);
      box(18, -2, 2, 2, imShade(tone, 1.55));
      break;
  }
  return g.outline("#18141d");
}
// Une tenue au hasard, accordée au décor. Personne ne porte à la fois l’uniforme vert et la casquette d’officier.
function imDress(kind, place, rand, trap) {
  const one = (list) => list[Math.floor(rand() * list.length)],
    tint = one(imCloth),
    look = {
      kind,
      fur: Math.floor(rand() * imCoats[kind].length),
      tint,
      legs: one(["#39445e", "#5a4636", "#2f3440", "#7c8799", "#4b3a5e"]),
      shoes: one(["#2a2630", "#4a2f22", "#7c2f2f", "#e9e4da"]),
      hatTint: one(imCloth),
      heldTint: one(imCloth),
    };
  if (trap) {
    // Les sosies : il leur manque toujours quelque chose.
    const green = ["#3e5434", "#2c3e27"],
      other = one([
        ["#31497c", "#22335a"],
        ["#8c3434", "#5f2323"],
        ["#e7e1d2", "#b7ae9a"],
        ["#57406e", "#3c2b4e"],
      ]);
    return Object.assign(
      look,
      one([
        {
          top: "uniform",
          tint: other[0],
          legs: other[1],
          hat: "officer",
          hatTint: other[0],
          band: one(["#22335a", "#e7e1d2", "#96282a"]),
        },
        { top: "uniform", tint: green[0], legs: green[1], hat: one(["straw", "beret", "tall", "sailor", "beanie"]) },
        { top: "uniform", tint: green[0], legs: green[1], hat: one([null, "crown", "bow"]) },
        { top: one(["stripe", "suit", "overall", "apron"]), hat: "officer", hatTint: other[0], band: "#96282a" },
      ]),
    );
  }
  const sets = {
    village: [
      ["tee", "stripe", "dress", "apron", "suit", "vest", "overall", "coat", "robe"],
      ["straw", "beret", "tall", "cap", "shawl", "bow", null, null],
      ["basket", "bread", "book", "flower", "balloon", null, null],
    ],
    market: [
      ["apron", "overall", "dress", "tee", "vest", "stripe", "robe"],
      ["straw", "toque", "shawl", "cap", "beret", "bow", null],
      ["basket", "bread", "fish", "flower", "basket", null],
    ],
    beach: [
      ["stripe", "tee", "dress", "stripe", "tee", "overall"],
      ["straw", "straw", "sailor", "cap", "bow", null, null],
      ["ice", "ring", "balloon", "ring", "fish", "ice", null],
    ],
    station: [
      ["coat", "suit", "dress", "vest", "coat", "robe", "stripe"],
      ["tall", "beret", "cap", "straw", "shawl", null],
      ["case", "case", "book", "case", "bread", null, null],
    ],
    snow: [
      ["coat", "coat", "robe", "suit", "overall", "tee"],
      ["beanie", "beanie", "shawl", "tall", "beret", "beanie"],
      ["basket", "balloon", "book", "flower", null, null, null],
    ],
  }[place];
  Object.assign(look, { top: one(sets[0]), hat: one(sets[1]), held: one(sets[2]) });
  if (place === "snow" && rand() < 0.7) look.scarf = one(imCloth);
  if (
    (kind === "rabbit" || kind === "horse") &&
    ["tall", "toque", "beanie", "straw"].includes(look.hat) &&
    kind === "rabbit"
  )
    look.hat = one(["bow", null, "shawl"]);
  // Pas de grenouille habillée tout en vert sans le vouloir.
  if (look.hat === "straw") look.hatTint = "#e9c46a";
  return look;
}

/* ---- Les décors de la foule ---- */
function imDisc(g, cx, cy, rx, ry, hex) {
  for (let y = -ry; y <= ry; y++) {
    const half = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.4)) ** 2)));
    g.box(cx - half, cy + y, half * 2 + 1, 1, hex);
  }
}
const imProps = {
  well() {
    const g = imGrid(32, 46);
    g.box(5, 32, 22, 12, "#9a958c");
    for (let y = 32; y < 44; y += 4)
      for (let x = 5 + ((y / 4) % 2) * 3; x < 27; x += 6) {
        g.box(x, y, Math.min(5, 27 - x), 3, "#b9b3a6");
        g.box(x, y, Math.min(5, 27 - x), 1, "#d3cdbf");
      }
    g.box(4, 30, 24, 3, "#cfc8b9");
    g.box(7, 31, 18, 1, "#22303f");
    g.box(6, 14, 2, 17, "#7a4f2e");
    g.box(24, 14, 2, 17, "#5e3b22");
    g.box(8, 19, 16, 1, "#8f6340");
    g.box(15, 20, 1, 6, "#d8cbaa");
    g.box(13, 26, 5, 4, "#a3703f");
    g.box(13, 27, 5, 1, "#5d6a7c");
    for (let y = 0; y < 13; y++) {
      const half = Math.round(3 + y * 0.98);
      g.box(16 - half, 2 + y, half * 2, 1, y % 3 === 2 ? "#24407f" : "#2f56ad");
      g.box(16 - half, 2 + y, 2, 1, "#4a78d4");
    }
    return { g: g.outline("#1d1a22"), foot: [3, 26, 9] };
  },
  oak(rand) {
    const g = imGrid(46, 58);
    g.box(20, 38, 7, 18, "#6d472a");
    g.box(20, 38, 2, 18, "#8c6039");
    g.box(18, 53, 11, 3, "#5a3920");
    for (const [x, y, r, c] of [
      [23, 22, 20, "#2f6b36"],
      [14, 26, 12, "#2f6b36"],
      [32, 27, 12, "#2f6b36"],
      [22, 17, 16, "#418a42"],
      [13, 22, 8, "#418a42"],
      [31, 20, 9, "#418a42"],
      [18, 12, 9, "#5cab50"],
      [29, 14, 6, "#5cab50"],
    ])
      imDisc(g, x, y, r, Math.round(r * 0.82), c);
    for (let i = 0; i < 70; i++) {
      const x = 6 + Math.floor(rand() * 34),
        y = 5 + Math.floor(rand() * 32);
      if (g.cells[y * 46 + x]) g.box(x, y, 2, 1, rand() < 0.5 ? "#77c25f" : "#2a5e31");
    }
    return { g: g.outline("#16231a"), foot: [18, 11, 5] };
  },
  fir(rand) {
    const g = imGrid(34, 54);
    g.box(15, 44, 4, 9, "#5a3920");
    for (let k = 0; k < 4; k++)
      for (let y = 0; y < 13; y++) {
        const half = Math.round(2 + y * (0.55 + k * 0.17));
        g.box(17 - half, 4 + k * 9 + y, half * 2, 1, y > 10 ? "#1d4a33" : "#2c6b45");
        if (y < 4 || y === 12) g.box(17 - half, 4 + k * 9 + y, y < 4 ? half * 2 : 3, 1, "#eef5ff");
      }
    for (let i = 0; i < 18; i++) {
      const y = 10 + Math.floor(rand() * 34),
        x = 4 + Math.floor(rand() * 26);
      if (g.cells[y * 34 + x] && g.cells[y * 34 + x + 2]) g.box(x, y, 2, 2, ["#ffd46b", "#e2574c", "#7fb7ff"][i % 3]);
    }
    g.box(15, 1, 4, 3, "#ffd46b");
    g.box(16, 0, 2, 5, "#ffe9a8");
    return { g: g.outline("#12221c"), foot: [13, 8, 4] };
  },
  lamp() {
    const g = imGrid(12, 46);
    g.box(5, 12, 2, 32, "#2d3547");
    g.box(5, 12, 1, 32, "#56627c");
    g.box(3, 42, 6, 3, "#2d3547");
    g.box(3, 4, 6, 8, "#ffe08a");
    g.box(4, 5, 2, 5, "#fff6d2");
    g.box(2, 11, 8, 2, "#2d3547");
    g.box(2, 2, 8, 2, "#2d3547");
    g.box(5, 1, 2, 1, "#e2b64a");
    return { g: g.outline("#151822"), foot: [2, 8, 3] };
  },
  bench() {
    const g = imGrid(28, 17);
    g.box(2, 2, 24, 3, "#a8703f");
    g.box(2, 2, 24, 1, "#c98f58");
    g.box(2, 6, 24, 1, "#8a5730");
    g.box(1, 8, 26, 4, "#b87c47");
    g.box(1, 8, 26, 1, "#d79f66");
    g.box(3, 12, 2, 4, "#2d3547");
    g.box(23, 12, 2, 4, "#2d3547");
    return { g: g.outline("#1f1720"), foot: [1, 26, 6] };
  },
  barrel() {
    const g = imGrid(15, 19);
    g.box(3, 2, 9, 15, "#9c6a3b");
    g.box(2, 4, 11, 11, "#9c6a3b");
    g.box(3, 3, 2, 13, "#c08a52");
    g.box(10, 4, 2, 12, "#764b28");
    for (const y of [5, 12]) g.box(2, y, 11, 1, "#4b5568");
    g.box(4, 2, 7, 1, "#5d3a20");
    return { g: g.outline("#1f1720"), foot: [1, 13, 5] };
  },
  crate(rand) {
    const g = imGrid(21, 17),
      fruit = [
        ["#d8483f", "#f08a7f"],
        ["#ef9a32", "#ffcf7a"],
        ["#6fb844", "#b2e07c"],
        ["#8a4fae", "#c195dd"],
      ][Math.floor(rand() * 4)];
    for (let y = 0; y < 2; y++)
      for (let x = 0; x < 6; x++) {
        g.box(2 + x * 3, 2 + y * 2, 3, 3, fruit[0]);
        g.box(2 + x * 3, 2 + y * 2, 1, 1, fruit[1]);
      }
    g.box(1, 6, 19, 9, "#b8824c");
    g.box(1, 6, 19, 1, "#dcab72");
    g.box(1, 10, 19, 1, "#8c5d33");
    g.box(1, 6, 2, 9, "#8c5d33");
    g.box(18, 6, 2, 9, "#8c5d33");
    return { g: g.outline("#1f1720"), foot: [1, 19, 6] };
  },
  stall(rand) {
    const g = imGrid(50, 46),
      tone = ["#d8483f", "#3f74d8", "#3a9a6a", "#e9a52f"][Math.floor(rand() * 4)];
    g.box(4, 14, 2, 30, "#7a4f2e");
    g.box(44, 14, 2, 30, "#5e3b22");
    g.box(6, 16, 38, 14, "#3a2a2a");
    g.box(6, 16, 38, 2, "#2a1e20");
    for (let x = 0; x < 8; x++) g.box(3 + x * 5.5, 4, 6, 14, x % 2 ? "#f4f0e6" : tone);
    for (let i = 0; i < 9; i++) {
      const c = i % 2 ? "#f4f0e6" : tone,
        x = 2 + i * 5;
      g.box(x, 3, 5, 12, c);
      g.box(x, 3, 5, 2, imShade(c, 1.2));
      g.box(x, 13, 5, 2, imShade(c, 0.78));
      g.box(x + 1, 15, 3, 2, imShade(c, 0.78));
    }
    g.box(2, 30, 46, 14, "#a8703f");
    for (let x = 4; x < 48; x += 7) g.box(x, 32, 1, 12, "#7c4f2b");
    g.box(1, 28, 48, 3, "#d3a067");
    const goods = [
      ["#d8483f", "#ff9a8a"],
      ["#ef9a32", "#ffd287"],
      ["#6fb844", "#bde58a"],
      ["#e9c94a", "#fff0a8"],
      ["#8a4fae", "#c79be0"],
      ["#f0ead9", "#ffffff"],
    ];
    for (let i = 0; i < 4; i++) {
      const [c, l] = goods[Math.floor(rand() * goods.length)],
        x = 4 + i * 11;
      g.box(x, 26, 10, 3, "#8c5d33");
      for (let k = 0; k < 3; k++) {
        g.box(x + k * 3 + 1, 23, 3, 3, c);
        g.box(x + k * 3 + 1, 23, 1, 1, l);
      }
      g.box(x + 2, 21, 3, 2, c);
      g.box(x + 5, 21, 3, 2, c);
      g.box(x + 2, 21, 1, 1, l);
    }
    return { g: g.outline("#1f1720"), foot: [1, 48, 12] };
  },
  parasol(rand) {
    const g = imGrid(42, 42),
      tone = ["#d8483f", "#3f74d8", "#e9a52f", "#2f9c8c"][Math.floor(rand() * 4)];
    g.box(20, 14, 2, 26, "#f0ead9");
    g.box(21, 14, 1, 26, "#b7ae9a");
    for (let y = 0; y < 14; y++) {
      const half = Math.round(20 * Math.sqrt(1 - ((13 - y) / 13.6) ** 2));
      for (let x = -half; x < half; x++) {
        const part = Math.floor(((x / Math.max(1, half) + 1) / 2) * 7);
        g.box(21 + x, 2 + y, 1, 1, imShade(part % 2 ? "#f6f2e8" : tone, y > 10 ? 0.84 : x < -half * 0.3 ? 1.12 : 1));
      }
    }
    g.box(20, 0, 2, 2, "#ffd46b");
    return { g: g.outline("#1f1a22"), foot: [17, 8, 4] };
  },
  sandcastle() {
    const g = imGrid(27, 24);
    g.box(3, 13, 21, 9, "#d9b06a");
    for (const [x, t] of [
      [2, 8],
      [19, 8],
      [10, 4],
    ]) {
      g.box(x, t, 6, 22 - t, "#e6c17c");
      g.box(x, t, 2, 22 - t, "#f5d79a");
      for (const k of [0, 2, 4]) g.box(x + k, t - 2, 1 + (k === 4), 2, "#e6c17c");
    }
    g.box(11, 16, 4, 6, "#8f6a35");
    g.box(13, 0, 1, 3, "#7a4f2e");
    g.box(14, 0, 4, 2, "#d8483f");
    return { g: g.outline("#5f4523"), foot: [2, 23, 7] };
  },
  tower() {
    const g = imGrid(26, 46);
    g.box(4, 20, 2, 24, "#e6e0d2");
    g.box(20, 20, 2, 24, "#b7ae9a");
    for (const y of [26, 32, 38]) g.box(6, y, 14, 2, "#cfc7b5");
    g.box(3, 18, 20, 4, "#f4f0e6");
    g.box(5, 10, 3, 8, "#d8483f");
    g.box(5, 9, 16, 3, "#f4f0e6");
    g.box(18, 10, 3, 8, "#a43530");
    g.box(3, 3, 20, 6, "#d8483f");
    g.box(3, 3, 20, 2, "#f27c6f");
    g.box(8, 3, 4, 6, "#f4f0e6");
    g.box(16, 3, 4, 6, "#f4f0e6");
    return { g: g.outline("#1f1a22"), foot: [3, 20, 7] };
  },
  ball() {
    const g = imGrid(13, 13);
    imDisc(g, 6, 6, 5, 5, "#f6f2e8");
    g.box(5, 1, 3, 11, "#3f74d8");
    g.box(1, 5, 4, 4, "#d8483f");
    g.box(9, 4, 3, 5, "#e9b43c");
    g.box(4, 2, 1, 2, "#ffffff");
    return { g: g.outline("#1f1a22"), foot: [2, 9, 3] };
  },
  luggage(rand) {
    const g = imGrid(27, 25),
      tones = drawLots(["#a3522f", "#31497c", "#3a7a5f", "#8c3434", "#c98d4c"], rand, 3);
    [
      [2, 15, 22, 8],
      [4, 8, 17, 7],
      [6, 2, 12, 6],
    ].forEach(([x, y, w, h], i) => {
      g.box(x, y, w, h, tones[i]);
      g.box(x, y, w, 1, imShade(tones[i], 1.3));
      g.box(x, y + h - 1, w, 1, imShade(tones[i], 0.66));
      g.box(x + 3, y, 2, h, "#d9b06a");
      g.box(x + w - 5, y, 2, h, "#d9b06a");
    });
    return { g: g.outline("#1f1720"), foot: [1, 24, 7] };
  },
  clock() {
    const g = imGrid(20, 54);
    g.box(9, 18, 2, 34, "#2d3547");
    g.box(9, 18, 1, 34, "#56627c");
    g.box(6, 49, 8, 4, "#2d3547");
    imDisc(g, 10, 10, 8, 8, "#e2b64a");
    imDisc(g, 10, 10, 6, 6, "#f8f4e8");
    g.box(10, 5, 1, 6, "#1d2232");
    g.box(10, 10, 4, 1, "#1d2232");
    return { g: g.outline("#151822"), foot: [5, 10, 3] };
  },
  kiosk() {
    const g = imGrid(36, 50);
    g.box(4, 16, 28, 32, "#2f5a4c");
    g.box(4, 16, 3, 32, "#47806c");
    g.box(8, 20, 20, 12, "#ffe7a6");
    for (let i = 0; i < 5; i++)
      g.box(9 + i * 4, 21 + (i % 2), 3, 5, ["#d8483f", "#3f74d8", "#f0ead9", "#e9b43c", "#8a5bc7"][i]);
    for (let i = 0; i < 4; i++) g.box(9 + i * 5, 28, 4, 4, ["#f0ead9", "#e07b39", "#3aa6a0", "#d8483f"][i]);
    g.box(6, 32, 24, 3, "#c98d4c");
    g.box(8, 38, 20, 7, "#264a3f");
    for (let y = 0; y < 10; y++) g.box(17 - 6 - y, 4 + y, 14 + 2 * y, 1, y % 3 ? "#3d7362" : "#2a5447");
    g.box(1, 13, 34, 4, "#e2b64a");
    g.box(1, 16, 34, 1, "#9a7426");
    g.box(16, 1, 4, 3, "#e2b64a");
    return { g: g.outline("#131c1a"), foot: [3, 30, 9] };
  },
  tub(rand) {
    const g = imGrid(19, 19),
      c = ["#e5607a", "#f4f0e6", "#e9b43c", "#8a5bc7"][Math.floor(rand() * 4)];
    imDisc(g, 9, 7, 7, 5, "#3d7f42");
    for (const [x, y] of [
      [4, 5],
      [8, 3],
      [12, 5],
      [6, 8],
      [11, 9],
      [14, 8],
    ]) {
      g.box(x, y, 2, 2, c);
      g.box(x, y, 1, 1, "#ffffff");
    }
    g.box(4, 11, 11, 6, "#b9643c");
    g.box(4, 11, 11, 1, "#dd8d62");
    g.box(12, 12, 3, 5, "#8c4727");
    return { g: g.outline("#1c1d1c"), foot: [3, 13, 5] };
  },
  snowman() {
    const g = imGrid(22, 33);
    imDisc(g, 10, 24, 8, 7, "#f4f9ff");
    imDisc(g, 10, 13, 6, 5, "#ffffff");
    g.box(4, 27, 13, 2, "#cfe0f2");
    g.box(5, 7, 11, 2, "#2b2f3d");
    g.box(7, 1, 7, 7, "#2b2f3d");
    g.box(7, 5, 7, 1, "#d8483f");
    g.box(8, 11, 1, 2, "#17141c");
    g.box(12, 11, 1, 2, "#17141c");
    g.box(10, 13, 4, 1, "#ef8a32");
    g.box(5, 17, 11, 2, "#3f74d8");
    g.box(13, 19, 2, 4, "#3f74d8");
    g.box(10, 22, 1, 1, "#17141c");
    g.box(10, 26, 1, 1, "#17141c");
    return { g: g.outline("#33415c"), foot: [3, 16, 6] };
  },
};
// Une façade à colombages, avec son toit, ses volets et ses jardinières.
function imHouse(w, h, rand, snow) {
  const g = imGrid(w, h),
    roof = [
      ["#33508f", "#4a6fc0", "#263c6e"],
      ["#9c4433", "#c4664e", "#74301f"],
      ["#4b5468", "#6c778f", "#363d4d"],
    ][Math.floor(rand() * 3)],
    wall = ["#f0e4c8", "#e8d3b0", "#dfe3e6", "#f2d9c4"][Math.floor(rand() * 4)],
    wood = "#6a432a",
    top = Math.round(h * 0.42),
    shutter = ["#3f74d8", "#3a8a63", "#c94f4a", "#e0a63a"][Math.floor(rand() * 4)];
  g.box(3, top, w - 6, h - top, wall);
  g.box(3, top, w - 6, 2, imShade(wall, 0.72));
  g.box(3, top, 2, h - top, wood);
  g.box(w - 5, top, 2, h - top, wood);
  g.box(3, h - 15, w - 6, 2, wood);
  const pitched = rand() < 0.65;
  for (let y = 0; y < top; y++) {
    const inset = pitched ? Math.round((1 - y / top) * (w / 2 - 4)) : Math.round((1 - y / top) * 7);
    g.box(inset, 1 + y, w - 2 * inset, 1, y % 4 === 3 ? roof[2] : roof[0]);
    for (let x = inset + ((y >> 2) % 2) * 3; x < w - inset; x += 6) g.box(x, 1 + y, 1, 1, roof[y % 4 === 3 ? 2 : 1]);
    if (snow && (y < 5 || y > top - 4)) g.box(inset, 1 + y, w - 2 * inset, 1, y < 5 ? "#ffffff" : "#dce9f8");
  }
  const windows = w > 38 ? [0.24, 0.5, 0.76] : [0.3, 0.7];
  for (const at of windows) {
    const x = Math.round(w * at) - 2,
      y = h - 23;
    g.box(x - 3, y, 2, 6, shutter);
    g.box(x + 5, y, 2, 6, shutter);
    g.box(x - 1, y, 6, 6, rand() < 0.5 ? "#ffe39a" : "#7fa6c9");
    g.box(x + 2, y, 1, 6, wood);
    g.box(x - 2, y + 6, 8, 1, snow ? "#ffffff" : "#d8607a");
  }
  const door = Math.round(w * (rand() < 0.5 ? 0.3 : 0.62));
  g.box(door, h - 12, 8, 12, "#4a2f22");
  g.box(door + 1, h - 11, 6, 11, shutter);
  g.box(door + 5, h - 6, 1, 1, "#ffd46b");
  g.box(door + (door > w / 2 ? -11 : 11), h - 11, 8, 6, "#8fb6d6");
  g.box(door + (door > w / 2 ? -11 : 11), h - 11, 8, 1, wood);
  g.box(door + (door > w / 2 ? -11 : 11), h - 5, 8, 1, wood);
  return g.outline("#221a20").canvas();
}
// Le décor complet : sol peint une fois, objets triés avec la foule, petite vie à l’image.
function imTown(rand, w, h, name = drawLots(["village", "market", "beach", "station", "snow"], rand, 1)[0]) {
  const ground = imCanvas(w, h),
    ink = ground.getContext("2d"),
    props = [],
    area = (w * h) / 30000;
  const box = (x, y, bw, bh, c) => {
    ink.fillStyle = c;
    ink.fillRect(Math.round(x), Math.round(y), Math.round(bw), Math.round(bh));
  };
  const any = (list) => list[Math.floor(rand() * list.length)];
  let top = 58,
    live = null;
  function houses(low, snow) {
    for (let x = -6; x < w; ) {
      const hw = 34 + Math.floor(rand() * 16),
        hh = 42 + Math.floor(rand() * 11);
      ink.drawImage(imHouse(hw, hh, rand, snow), x, low - hh);
      x += hw - 2;
    }
  }
  function sky(colors, low) {
    const step = Math.ceil(low / colors.length);
    colors.forEach((c, i) => box(0, i * step, w, step, c));
  }
  function trees(low, c, light) {
    for (let x = -4; x < w + 8; x += 9 + rand() * 6) {
      const r = 8 + Math.floor(rand() * 7);
      for (let y = -r; y <= r; y++) {
        const half = Math.round(Math.sqrt(r * r - y * y));
        box(x - half, low + y, half * 2, 1, y < -r * 0.45 ? light : c);
      }
    }
  }
  // Des pavés décalés d’un rang sur l’autre ; shade donne la teinte selon la place.
  function paving(low, sx, sy, joint, shade) {
    box(0, low, w, h - low, joint);
    for (let y = low, row = 0; y < h; y += sy, row++)
      for (let x = row % 2 ? -Math.floor(sx / 2) : 0; x < w; x += sx) {
        const c = shade(x + sx / 2, y + sy / 2);
        box(x, y, sx - 1, sy - 1, c);
        box(x, y, sx - 1, 1, imShade(c, 1.12));
      }
  }
  function add(kind, x, y) {
    const { g, foot } = imProps[kind](rand),
      left = Math.round(x - g.w / 2),
      [fx, fw, depth] = foot;
    if (x < 4 || x > w - 4 || y > h - 2) return false;
    const mine = { x0: left + fx, x1: left + fx + fw, y0: y - depth, y1: y };
    if (
      props.some(
        ({ base: b }) => mine.x0 < b.x1 + 13 && mine.x1 > b.x0 - 13 && mine.y0 < b.y1 + 10 && mine.y1 > b.y0 - 10,
      )
    )
      return false;
    props.push({ img: g.canvas(), x: left, y: y - g.h + 1, w: g.w, h: g.h, feet: y, base: mine, kind });
    return true;
  }
  function scatter(kind, n, low = top + 14) {
    for (let i = 0, tries = 0; i < n && tries < 60; tries++)
      if (add(kind, Math.round(10 + rand() * (w - 20)), Math.round(low + rand() * (h - low - 4)))) i++;
  }
  const many = (n) => Math.max(1, Math.round(n * area));
  if (name === "village" || name === "snow") {
    const snow = name === "snow";
    sky(snow ? ["#5d7bb0", "#7c9ac6", "#a3bcdc"] : ["#77b2e8", "#94c6ef", "#b9dcf6"], 48);
    trees(26, snow ? "#4b6b72" : "#3d7a45", snow ? "#dfeaf6" : "#5b9c55");
    houses(54, snow);
    const cx = w / 2,
      cy = h * 0.66,
      stones = snow ? ["#dfe8f4", "#d3dfef", "#e9f0f9"] : ["#b7a488", "#c2b095", "#ad9a7e"];
    box(0, 54, w, 4, snow ? "#c3d1e4" : "#8f8472");
    paving(58, 8, 5, snow ? "#cad8ea" : "#8d7c64", (x, y) => {
      const ring = Math.hypot(x - cx, (y - cy) * 1.5);
      if (ring > 62 && ring < 69) return snow ? "#b9cbe2" : "#7f8fa8";
      if (ring < 14) return snow ? "#b9cbe2" : "#7f8fa8";
      return any(stones);
    });
    if (snow) {
      for (let i = 0; i < 50 * area; i++) {
        const x = rand() * w,
          y = 60 + rand() * (h - 60);
        box(x, y, 7 + rand() * 12, 2, "#f6faff");
        box(x + 2, y + 2, 6 + rand() * 8, 1, "#f6faff");
      }
      scatter("fir", many(2), 74);
      scatter("snowman", many(1));
    } else {
      add("well", Math.round(cx), Math.round(cy + 6));
      scatter("oak", many(0.8), 90);
      scatter("tub", many(1.6));
    }
    scatter("lamp", many(1.4));
    scatter("bench", many(1.2));
    // Des guirlandes d’une maison à l’autre.
    for (let x = 4; x < w; x += 46)
      for (let k = 0; k <= 46; k += 1) {
        const y = 27 + Math.round(Math.sin((k / 46) * Math.PI) * 6);
        box(x + k, y, 1, 1, "#2b2530");
        if (k % 6 === 3) {
          const c = any(["#d8483f", "#3f74d8", "#ffd46b", "#f4f0e6"]);
          box(x + k - 1, y + 1, 3, 2, c);
          box(x + k, y + 3, 1, 1, c);
        }
      }
    if (snow) {
      const flakes = Array.from({ length: Math.round(90 * area) }, () => [
        rand() * w,
        rand() * h,
        7 + rand() * 10,
        rand() * 6.3,
        rand() < 0.3 ? 2 : 1,
      ]);
      live = (out, cx0, cy0, time) => {
        out.fillStyle = "#ffffff";
        for (const [x, y, speed, phase, size] of flakes) {
          const px = Math.round(((x + Math.sin(time / 900 + phase) * 5 + w) % w) - cx0),
            py = Math.round(((y + (time / 1000) * speed) % h) - cy0);
          out.fillRect(px, py, size, size);
        }
      };
      live.over = true;
    }
  } else if (name === "market") {
    sky(["#f0b36b", "#f4c684", "#f8dba6"], 48);
    trees(28, "#4f7f45", "#74a558");
    houses(54, false);
    box(0, 54, w, 4, "#8a7358");
    const stones = ["#cdb38a", "#d6bd96", "#c2a77e"];
    paving(58, 7, 5, "#a38a66", () => any(stones));
    for (let y = 96; y < h - 2; y += 52)
      for (let x = 30 + rand() * 20; x < w - 24; x += 74 + rand() * 24)
        add("stall", Math.round(x), Math.round(y + rand() * 10));
    scatter("crate", many(2.4));
    scatter("barrel", many(2));
    scatter("tub", many(1));
  } else if (name === "beach") {
    top = 62;
    sky(["#6db6ee", "#8fcaf3", "#b8e0f8"], 18);
    for (let i = 0; i < 3 * area + 1; i++) {
      const x = rand() * w,
        y = 3 + rand() * 7;
      box(x, y, 16, 3, "#f4fbff");
      box(x + 4, y - 2, 8, 2, "#ffffff");
    }
    for (let y = 18; y < 48; y++) box(0, y, w, 1, y < 26 ? "#2a7fb8" : y < 36 ? "#3593c9" : "#49abd8");
    box(0, 18, w, 1, "#1f679b");
    // Au large : une voile et un phare.
    const sail = Math.round(w * (0.2 + rand() * 0.5));
    box(sail, 8, 1, 14, "#5a3920");
    for (let k = 0; k < 11; k++) box(sail + 1, 9 + k, Math.round(k * 0.8), 1, "#ffffff");
    for (let k = 0; k < 8; k++) box(sail - Math.round(k * 0.6), 11 + k, Math.round(k * 0.6), 1, "#ffd9a0");
    box(sail - 7, 21, 17, 2, "#a8432f");
    box(sail - 5, 23, 13, 2, "#7c2f22");
    const light = sail > w / 2 ? 20 : w - 26;
    for (let k = 0; k < 20; k++)
      box(light - Math.floor(k / 8), 4 + k, 5 + 2 * Math.floor(k / 8), 1, k % 8 < 4 ? "#d8483f" : "#f6f2e8");
    box(light, 1, 5, 3, "#ffe08a");
    box(light - 6, 24, 18, 3, "#6b6f74");
    box(0, 48, w, 14, "#d3ac6e");
    box(0, 56, w, h - 56, "#eccd8f");
    for (let i = 0; i < 900 * area; i++)
      box(rand() * w, 57 + rand() * (h - 57), rand() < 0.3 ? 2 : 1, 1, any(["#dcb877", "#f7e0ab", "#e3c182"]));
    for (let i = 0; i < 7 * area; i++) {
      const x = rand() * (w - 20),
        y = 72 + rand() * (h - 84),
        c = any(["#d8483f", "#3f74d8", "#3a9a8a", "#e07b39"]);
      box(x, y + 1, 24, 11, "#d3ac6e");
      box(x, y, 24, 11, c);
      for (let k = 2; k < 24; k += 5) box(x + k, y, 2, 11, "#f6f2e8");
      box(x, y + 10, 24, 1, imShade(c, 0.7));
    }
    for (let i = 0; i < 8 * area; i++) {
      const x = rand() * w,
        y = 66 + rand() * (h - 70);
      box(x, y, 3, 1, "#f29a7a");
      box(x + 1, y - 1, 1, 3, "#f29a7a");
    }
    scatter("parasol", many(2.4), 84);
    scatter("sandcastle", many(1.2), 80);
    scatter("ball", many(1.2));
    scatter("tower", many(0.5), 84);
    live = (out, cx0, cy0, time) => {
      const beat = Math.floor(time / 260);
      for (let y = 21; y < 46; y += 4)
        for (let x = ((y * 7 + beat * (y % 8 ? 1 : 2)) % 23) - 23; x < w; x += 23) {
          out.fillStyle = y < 32 ? "#5aa9d6" : "#8fd3ee";
          out.fillRect(Math.round(x - cx0), Math.round(y - cy0), 7, 1);
        }
      for (let x = -cx0 - ((-cx0 % 4) + 4); x < out.canvas.width; x += 4) {
        const at = x + cx0,
          y = 49 + Math.round(Math.sin(at / 11 + time / 1300) * 1.6 + Math.sin(time / 1700) * 2.2);
        out.fillStyle = "#49abd8";
        out.fillRect(Math.round(x), 46 - cy0, 4, y - 46);
        out.fillStyle = "#ffffff";
        out.fillRect(Math.round(x), y - cy0, 4, 2);
        out.fillStyle = "#a8875a";
        out.fillRect(Math.round(x), y + 2 - cy0, 4, 1);
      }
    };
  } else {
    top = 66;
    // Le mur de la gare et sa verrière.
    box(0, 0, w, 40, "#8f4a3a");
    for (let y = 0; y < 40; y += 3)
      for (let x = (y % 6 ? 3 : 0) - 6; x < w; x += 6) box(x, y, 5, 2, any(["#a35a46", "#9a5240", "#ab624d"]));
    for (let x = 12; x < w; x += 40) {
      box(x - 1, 5, 20, 30, "#e6dcc6");
      box(x + 1, 7, 16, 28, "#6fb0d8");
      box(x + 1, 7, 16, 4, "#a9d8f0");
      for (const k of [5, 11]) box(x + 1 + k, 7, 1, 28, "#e6dcc6");
      box(x + 1, 18, 16, 1, "#e6dcc6");
    }
    box(0, 0, w, 3, "#3b4254");
    // Voie, train à vapeur, bord du quai.
    box(0, 40, w, 20, "#4b4038");
    for (let x = 0; x < w; x += 7) box(x, 53, 4, 5, "#6d4f38");
    box(0, 53, w, 1, "#aab4c2");
    box(0, 57, w, 1, "#aab4c2");
    const engine = 8;
    for (let x = engine + 62, i = 0; x < w; x += 58, i++) {
      const c = i % 2 ? "#24407f" : "#2f56ad";
      box(x, 20, 54, 30, "#17141c");
      box(x + 1, 21, 52, 28, c);
      box(x + 1, 21, 52, 3, "#e2b64a");
      box(x + 1, 41, 52, 2, "#e2b64a");
      for (let k = 0; k < 4; k++) {
        box(x + 5 + k * 12, 27, 9, 10, "#17141c");
        box(x + 6 + k * 12, 28, 7, 8, "#ffe7a6");
        box(x + 6 + k * 12, 28, 7, 2, "#fff6d6");
      }
      box(x - 4, 45, 4, 2, "#17141c");
      for (const k of [7, 17, 35, 45]) {
        box(x + k, 47, 8, 8, "#17141c");
        box(x + k + 2, 49, 4, 4, "#8b95a8");
      }
    }
    box(engine, 30, 42, 18, "#17141c");
    box(engine + 1, 31, 40, 15, "#2b303d");
    box(engine + 1, 31, 40, 3, "#566077");
    for (const k of [10, 22, 34]) box(engine + k, 31, 2, 15, "#e2b64a");
    box(engine + 5, 19, 8, 12, "#17141c");
    box(engine + 3, 17, 12, 3, "#2b303d");
    box(engine + 24, 25, 7, 6, "#e2b64a");
    box(engine + 38, 16, 22, 32, "#17141c");
    box(engine + 39, 18, 20, 29, "#9c2f2f");
    box(engine + 36, 14, 26, 3, "#2b303d");
    box(engine + 43, 22, 11, 11, "#ffe7a6");
    box(engine - 6, 44, 8, 6, "#9c2f2f");
    box(engine - 2, 34, 3, 5, "#ffe08a");
    for (const [k, r] of [
      [4, 8],
      [15, 8],
      [28, 11],
      [43, 11],
    ]) {
      box(engine + k, 56 - r, r, r, "#17141c");
      box(engine + k + 2, 58 - r, r - 4, r - 4, "#c0392f");
    }
    box(0, 59, w, 3, "#2f2a2b");
    box(0, 61, w, 5, "#c9c3b6");
    box(0, 66, w, h - 66, "#a9adb8");
    paving(66, 17, 9, "#8b909e", () => any(["#b6bac5", "#bfc3cd", "#adb1bd"]));
    box(0, 66, w, 4, "#e9c33c");
    for (let x = 1; x < w; x += 4) box(x, 67, 2, 2, "#fff0a8");
    scatter("clock", many(0.7), 92);
    scatter("luggage", many(2), 84);
    scatter("bench", many(1.3), 84);
    scatter("kiosk", many(0.5), 112);
    scatter("lamp", many(1), 86);
    scatter("tub", many(0.8), 84);
    live = (out, cx0, cy0, time) => {
      for (let i = 0; i < 6; i++) {
        const age = ((time / 3600 + i / 6) % 1) * 6,
          r = Math.round(2 + age * 1.5),
          x = Math.round(engine + 9 + age * 7 - cx0),
          y = Math.round(16 - age * 3.4 - cy0);
        out.fillStyle = `rgba(240,244,250,${(0.8 - age * 0.12).toFixed(2)})`;
        out.fillRect(x - r, y - r + 1, r * 2, r * 2 - 2);
        out.fillRect(x - r + 1, y - r, r * 2 - 2, r * 2);
      }
    };
  }
  // L’ombre des objets, posée au sol.
  ink.fillStyle = "rgba(20,16,40,.26)";
  for (const { base } of props) ink.fillRect(base.x0 - 1, base.y1 - 2, base.x1 - base.x0 + 4, 4);
  return { name, ground, props, top, live, w, h };
}

/* ---- Où est Pibo ? ---- */
const imViewW = 200,
  imViewH = 150;
const imLevels = {
  1: { w: 200, h: 150, n: 30, traps: 4, walk: 3, slow: 30000 },
  2: { w: 340, h: 184, n: 76, traps: 13, walk: 8, slow: 50000 },
  3: { w: 460, h: 226, n: 138, traps: 32, walk: 14, slow: 75000 },
};
function imGather(level, rand) {
  const plan = imLevels[level] || imLevels[1],
    { w, h } = plan,
    town = imTown(rand, w, h),
    people = [],
    blocked = (x, y) => town.props.some(({ base: b }) => x > b.x0 - 8 && x < b.x1 + 8 && y > b.y0 - 3 && y < b.y1 + 3);
  // D’abord lui : jamais derrière un objet, et hors de la première vue quand l’image se déplace.
  let hero = null;
  for (let i = 0; i < 400 && !hero; i++) {
    const x = Math.round(14 + rand() * (w - 28)),
      y = Math.round(town.top + 26 + rand() * (h - town.top - 32)),
      seen = Math.abs(x - w / 2) < imViewW / 2 - 6 && Math.abs(y - h / 2) < imViewH / 2 + 10;
    if (blocked(x, y) || (level > 1 && seen && i < 200)) continue;
    if (town.props.some((p) => p.feet > y && p.x < x + 11 && p.x + p.w > x - 11 && p.y < y)) continue;
    hero = { x, y };
  }
  hero ??= { x: Math.round(w / 2), y: h - 8 };
  const veils = (x, y) => Math.abs(x - hero.x) < 20 && y > hero.y - 1 && y < hero.y + (level > 2 ? 24 : 32);
  const kinds = ["bear", "rabbit", "dog", "horse", "dolphin"];
  for (let i = 0, tries = 0; i < plan.n && tries < plan.n * 40; tries++) {
    const x = Math.round(8 + rand() * (w - 16)),
      y = Math.round(town.top + 8 + rand() * (h - town.top - 11)),
      walks = i < plan.walk,
      span = walks ? 14 + Math.round(rand() * 22) : 0;
    if (
      blocked(x, y) ||
      veils(x, y) ||
      (walks && (veils(x - span, y) || veils(x + span, y) || veils(x + span / 2, y) || veils(x - span / 2, y)))
    )
      continue;
    if (walks && (blocked(x - span, y) || blocked(x + span, y) || x - span < 8 || x + span > w - 8)) continue;
    if (Math.hypot((x - hero.x) / 15, (y - hero.y) / 7) < 1) continue;
    if (people.some((p) => Math.hypot((p.x - x) / (walks || p.span ? 17 : 14), (p.y - y) / 8) < 1)) continue;
    const trap = i >= plan.walk && i < plan.walk + plan.traps,
      frog = trap ? rand() < 0.62 : rand() < 0.07 + level * 0.03,
      kind = frog ? "frog" : kinds[Math.floor(rand() * kinds.length)],
      look = imDress(kind, town.name, rand, trap);
    // Aux niveaux 2 et 3, d’autres animaux empruntent toute sa tenue.
    if (trap && !frog && level > 1 && rand() < 0.6)
      Object.assign(look, { ...imPiboLook, kind, fur: look.fur, pibo: false });
    people.push({
      x,
      y,
      span,
      look,
      phase: rand() * 9000,
      waves: !walks && !look.held && rand() < 0.22,
      flip: rand() < 0.5,
      no: -1e6,
    });
    i++;
  }
  const pibo = { ...hero, span: 0, look: imPiboLook, phase: 1700, hero: true, no: -1e6 };
  people.push(pibo);
  // Tous les dessins tiennent sur une seule planche : six poses par personne.
  const perRow = 4,
    sheet = imCanvas(imFolkW * 6 * perRow, imFolkH * Math.ceil(people.length / perRow)),
    ink = sheet.getContext("2d");
  people.forEach((p, i) => {
    p.sx = (i % perRow) * 6 * imFolkW;
    p.sy = Math.floor(i / perRow) * imFolkH;
    for (let pose = 0; pose < 6; pose++) {
      if (p.span ? pose === 1 || pose === 3 : pose > 3) continue;
      const g = imFolk(p.look, pose);
      ink.putImageData(new ImageData(new Uint8ClampedArray(g.cells.buffer), g.w, g.h), p.sx + pose * imFolkW, p.sy);
    }
  });
  const cast = [
    ...people.map((p) => ({ feet: p.y, person: p })),
    ...town.props.map((p) => ({ feet: p.feet, prop: p })),
  ].sort((a, b) => a.feet - b.feet);
  return { ...town, plan, people, pibo, sheet, cast };
}
addKind("crowd", {
  group: "Images",
  name: "Où est Pibo ?",
  glyph: "crowd",
  extra: 25,
  auto: true,
  rule: "Retrouve la grenouille à l’uniforme vert et à la casquette d’officier, puis touche-la. Méfie-toi des sosies. Si l’image est plus grande que l’écran, fais-la glisser. Tu as droit à 3 erreurs.",
  tip: (q) =>
    q.data.level > 1
      ? "Fais glisser l’image pour explorer. 3 erreurs permises."
      : "Touche-le dès que tu le vois. 3 erreurs permises.",
  mount(host, q, t) {
    const town = imGather(q.data.level, t.rand),
      { w, h, pibo, plan } = town,
      wide = w > imViewW;
    host.innerHTML = `<div class="im-wanted"><i></i><div><strong>Trouve-le</strong><small>Uniforme vert, casquette d’officier</small></div>${imPips(3)}</div>
      ${imStage(imViewW / imViewH, "", `${wide ? "data-hold " : ""}tabindex="0" role="img" aria-label="Une foule d’animaux habillés. Au clavier : flèches pour viser, Entrée pour toucher."`)}`;
    const model = imCanvas(22, 23),
      pen = model.getContext("2d");
    pen.drawImage(town.sheet, pibo.sx + 3, pibo.sy + 10, 22, 23, 0, 0, 22, 23);
    $(".im-wanted i", host).append(model);
    const stage = $(".im-stage", host),
      view = imCanvas(imViewW + 2, imViewH + 2, "im-view"),
      ink = view.getContext("2d"),
      cam = { x: 0, y: (h - imViewH) / 2 },
      middle = { x: (w - imViewW) / 2, y: (h - imViewH) / 2 },
      speed = { x: 0, y: 0 };
    stage.append(view);
    let errors = 0,
      drag = null,
      intro = wide && !t.calm,
      iris = null,
      marks = [],
      map = null,
      skip = false;
    if (!intro) Object.assign(cam, middle);
    const clampCam = () => {
      cam.x = cap(cam.x, 0, w - imViewW);
      cam.y = cap(cam.y, 0, h - imViewH);
    };
    const where = (p, time) => {
      if (!p.span || t.calm) return { x: p.x, flip: p.flip, pose: 0 };
      // Un aller, une petite halte, un retour.
      const long = p.span * 95,
        at = (time + p.phase) % (2 * long + 2400),
        going = at < long ? at / long : at < long + 1200 ? 1 : at < 2 * long + 1200 ? 1 - (at - long - 1200) / long : 0,
        moving = at < long || (at > long + 1200 && at < 2 * long + 1200);
      return {
        x: Math.round(p.x - p.span + 2 * p.span * going),
        flip: at > long,
        pose: moving ? 4 + (Math.floor(time / 190 + p.phase) % 2) : 0,
      };
    };
    function pose(p, time) {
      if (t.calm) return p.hero && iris ? 3 : 0;
      if (p.hero && iris) return Math.floor(time / 420) % 4 === 3 ? 0 : 3;
      if ((time + p.phase) % 3900 < 130) return 2;
      if (p.waves && (time + p.phase) % 6100 < 1500) return Math.floor(time / 250) % 2 ? 3 : 0;
      return Math.floor((time + p.phase) / 620) % 2;
    }
    function paint(time) {
      const bx = Math.floor(cam.x),
        by = Math.floor(cam.y),
        ox = bx - 1,
        oy = by - 1,
        size = (stage.clientWidth || 380) / imViewW;
      view.style.transform = `translate3d(${((bx - cam.x) * size).toFixed(2)}px,${((by - cam.y) * size).toFixed(2)}px,0)`;
      ink.drawImage(town.ground, -ox, -oy);
      if (town.live && !town.live.over) town.live(ink, ox, oy, t.calm ? 0 : time);
      for (const { person: p, prop } of town.cast) {
        if (prop) {
          if (prop.x < ox + view.width && prop.x + prop.w > ox) ink.drawImage(prop.img, prop.x - ox, prop.y - oy);
          continue;
        }
        const now = where(p, time),
          x = now.x - ox - 14,
          y = p.y - oy - 40;
        if (x < -imFolkW || x > view.width || y < -imFolkH || y > view.height) continue;
        const upset = time - p.no < 1100,
          flip = upset ? Math.floor((time - p.no) / 140) % 2 === 0 : now.flip,
          frame = now.pose || (p.span ? 0 : pose(p, time));
        ink.fillStyle = "rgba(20,16,40,.28)";
        ink.fillRect(x + 7, y + 39, 14, 3);
        ink.fillRect(x + 5, y + 40, 18, 1);
        if (flip) {
          ink.setTransform(-1, 0, 0, 1, x + imFolkW, y);
          ink.drawImage(town.sheet, p.sx + frame * imFolkW, p.sy, imFolkW, imFolkH, 0, 0, imFolkW, imFolkH);
          ink.setTransform(1, 0, 0, 1, 0, 0);
        } else ink.drawImage(town.sheet, p.sx + frame * imFolkW, p.sy, imFolkW, imFolkH, x, y, imFolkW, imFolkH);
      }
      if (town.live?.over && !t.calm) town.live(ink, ox, oy, time);
      // Une bulle au-dessus de celui que l’on a touché par erreur.
      marks = marks.filter((m) => time - m.at < 1100);
      for (const { p } of marks) ink.drawImage(imBubble(), where(p, time).x - ox - 8, p.y - oy - 53);
      if (iris) {
        const cx = pibo.x - ox,
          cy = pibo.y - oy - 17,
          r = iris.r;
        ink.fillStyle = "rgba(4,6,14,.8)";
        for (let y = 0; y < view.height; y++) {
          const d = y - cy,
            half = Math.abs(d) < r ? Math.round(Math.sqrt(r * r - d * d)) : -1;
          if (half < 0) ink.fillRect(0, y, view.width, 1);
          else {
            ink.fillRect(0, y, Math.max(0, cx - half), 1);
            ink.fillRect(cx + half, y, view.width, 1);
          }
        }
        ink.fillStyle = iris.color;
        for (let a = 0; a < 6.2832; a += 0.5 / r)
          ink.fillRect(Math.round(cx + Math.cos(a) * r - 1), Math.round(cy + Math.sin(a) * r - 1), 2, 2);
      } else if (wide) {
        // Un plan miniature : où l’on regarde dans l’image entière.
        const mw = 44,
          mh = Math.round((mw * h) / w),
          x = view.width - mw - 6,
          y = 6;
        map ||= imShrink(town.ground, mw, mh);
        ink.fillStyle = "#05070e";
        ink.fillRect(x - 2, y - 2, mw + 4, mh + 4);
        ink.globalAlpha = 0.5;
        ink.drawImage(map, x, y);
        ink.globalAlpha = 1;
        const vw = Math.round((imViewW / w) * mw),
          vh = Math.round((imViewH / h) * mh),
          vx = Math.round(x + (cam.x / (w - imViewW)) * (mw - vw)),
          vy = Math.round(y + (cam.y / (h - imViewH || 1)) * (mh - vh));
        ink.drawImage(map, vx - x, vy - y, vw, vh, vx, vy, vw, vh);
        ink.strokeStyle = "#ffffff";
        ink.lineWidth = 1;
        ink.strokeRect(vx + 0.5, vy + 0.5, vw - 1, vh - 1);
      }
    }
    t.frame((dt, time) => {
      let moved = !!drag?.far;
      if (intro) {
        const u = cap((time - 250) / 1500);
        cam.x = middle.x * (1 - (1 - u) ** 3);
        moved = true;
        if (u >= 1) intro = false;
      } else if (!drag && (speed.x || speed.y)) {
        cam.x -= speed.x * dt;
        cam.y -= speed.y * dt;
        clampCam();
        const slow = Math.exp(-dt / 300);
        speed.x = Math.abs(speed.x * slow) < 0.004 ? 0 : speed.x * slow;
        speed.y = Math.abs(speed.y * slow) < 0.004 ? 0 : speed.y * slow;
        moved = true;
      }
      t.bonus = Math.max(0, 500 - 350 * cap((time - 2500) / plan.slow) - errors * 110);
      // Au repos, une image sur deux suffit.
      skip = !skip;
      if (moved || !skip) paint(time);
    });
    paint(0);
    function touch(px, py) {
      if (!t.live()) return;
      const x = cam.x + px * imViewW,
        y = cam.y + py * imViewH,
        ease = Math.max(3, 23 / ((stage.clientWidth || 380) / imViewW) - 9);
      if (Math.abs(x - pibo.x) < 9 + ease && y > pibo.y - 31 - ease && y < pibo.y + 2 + ease) {
        t.sound("tick");
        return t.submit({ found: true, errors });
      }
      const hit = town.cast
        .filter(({ person: p }) => p && Math.abs(where(p, t.time).x - x) < 10 && y > p.y - 32 && y < p.y + 2)
        .pop()?.person;
      // Toucher le sol ne coûte rien.
      if (!hit || t.time - hit.no < 1100) return;
      errors++;
      hit.no = t.time;
      marks.push({ p: hit, at: t.time });
      imSpendPip(host, 3 - errors);
      t.sound("wrong");
      t.set({ found: false, errors }, false);
      if (errors > 3) t.submit({ found: false, errors });
    }
    const spot = (e) => {
      const r = stage.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height];
    };
    if (wide) {
      stage.onpointerdown = (e) => {
        if (drag || e.button > 0 || !t.live()) return;
        stage.setPointerCapture?.(e.pointerId);
        intro = false;
        speed.x = speed.y = 0;
        drag = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          cx: cam.x,
          cy: cam.y,
          far: false,
          last: [[e.timeStamp, e.clientX, e.clientY]],
        };
      };
      stage.onpointermove = (e) => {
        if (!drag || e.pointerId !== drag.id || !t.live()) return;
        const size = stage.clientWidth / imViewW;
        if (!drag.far && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 9) return;
        drag.far = true;
        cam.x = drag.cx - (e.clientX - drag.x) / size;
        cam.y = drag.cy - (e.clientY - drag.y) / size;
        clampCam();
        drag.last.push([e.timeStamp, e.clientX, e.clientY]);
        if (drag.last.length > 6) drag.last.shift();
      };
      stage.onpointerup = stage.onpointercancel = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const { far, last } = drag,
          size = stage.clientWidth / imViewW,
          [t0, x0, y0] = last[0],
          span = e.timeStamp - t0;
        drag = null;
        if (!far) return e.type === "pointerup" && touch(...spot(e));
        // L’image garde son élan, puis s’arrête.
        if (span > 0 && span < 220) {
          speed.x = cap((e.clientX - x0) / span / size, -1.6, 1.6);
          speed.y = cap((e.clientY - y0) / span / size, -1.6, 1.6);
        }
      };
    } else stage.onclick = (e) => touch(...spot(e));
    imAim(stage, t, touch, (dx, dy) => {
      intro = false;
      cam.x += dx * 12;
      cam.y += dy * 10;
      clampCam();
    });
    t.im = {
      town,
      cam,
      finale(win) {
        const from = { ...cam },
          to = { x: cap(pibo.x - imViewW / 2, 0, w - imViewW), y: cap(pibo.y - 17 - imViewH / 2, 0, h - imViewH) },
          far = Math.hypot(to.x - from.x, to.y - from.y),
          travel = far < 3 ? 0.02 : 0.3,
          long = far < 3 ? 2400 : 3200,
          began = t.time;
        iris = { r: 150, color: win ? "#ffd46b" : "#a1f0c1" };
        glide(long, (u) => {
          const a = cap(u / travel),
            go = a * a * (3 - 2 * a),
            close = cap((u - travel * 0.7) / 0.34);
          cam.x = from.x + (to.x - from.x) * go;
          cam.y = from.y + (to.y - from.y) * go;
          iris.r = 30 + 130 * (1 - close) ** 3;
          paint(began + u * long);
        });
      },
    };
  },
  win: (q, value) => value?.found === true,
  solve: () => ({ found: true, errors: 0 }),
  miss: () => ({ found: false, errors: 4 }),
  given: (q, value) => (value?.found ? "Trouvé dans la foule" : "Pas trouvé dans la foule"),
  expected: () => "La grenouille en uniforme vert, avec la casquette d’officier",
  reveal(q, value, win, t) {
    const kept = imKept(t, q);
    if (!kept) return;
    $(".im-aim", t.host)?.remove();
    kept.finale(win);
  },
  check: (q) => ([1, 2, 3].includes(q.data?.level) ? "" : "Choisis un niveau de 1 à 3."),
  demo(rand) {
    const [text, info] = drawLots(
      [
        ["Où est passé le colonel ?", "Pibo Razgema est la grenouille la plus gradée de l’île."],
        ["Le colonel se promène incognito. Retrouve-le !", "Sa casquette d’officier le trahit toujours."],
        ["Un seul porte le vrai uniforme. Lequel ?", "Uniforme vert, épaulettes dorées, casquette d’officier."],
        ["Pibo s’est glissé dans la foule. Où est-il ?", "Il ne quitte jamais sa casquette."],
        ["Le roi cherche son colonel. Aide-le !", "Pibo n’est jamais bien loin."],
        ["Trouve la grenouille en uniforme vert.", "Les autres grenouilles sont des habitantes de l’île."],
        [
          "Gare aux sosies ! Où est le vrai colonel ?",
          "Il leur manque toujours quelque chose : la couleur, la casquette ou les pattes de grenouille.",
        ],
      ],
      rand,
      1,
    )[0];
    return { text, info, data: { level: drawLots([1, 2, 3], rand, 1)[0] } };
  },
});
// La bulle « non », dessinée une seule fois.
let imNope = null;
function imBubble() {
  if (imNope) return imNope;
  const g = imGrid(17, 15);
  g.box(2, 1, 13, 9, "#ffffff");
  g.box(1, 2, 15, 7, "#ffffff");
  g.box(7, 10, 3, 1, "#ffffff");
  g.box(8, 11, 1, 1, "#ffffff");
  for (let i = 0; i < 6; i++) {
    g.box(5 + i, 2 + i, 2, 2, "#d8483f");
    g.box(10 - i, 2 + i, 2, 2, "#d8483f");
  }
  return (imNope = g.outline("#18141d").canvas());
}

/* ---- Mémoire ---- */
const imMotifs = [
  [
    "couronne",
    "#f6d9d4",
    { y: "#f2b632", l: "#ffe08a", d: "#b97a16", r: "#d8403a", b: "#3f74d8", w: "#ffffff" },
    [
      "......rr......",
      "......yy......",
      ".r....yy....r.",
      ".y...lyyd...y.",
      ".yy..lyyd..yy.",
      ".lyy.lyyd.yyd.",
      ".lyyylyydyyyd.",
      ".lyyyyyyyyyyd.",
      ".lyyyyyyyyyyd.",
      ".dddddddddddd.",
      ".yrryybbyyrrd.",
      ".dddddddddddd.",
    ],
  ],
  [
    "ancre",
    "#d5e6f6",
    { b: "#31538f", l: "#6d93d6", d: "#1e3563", r: "#d9a05b" },
    [
      ".....lbb......",
      "....lb.bd.....",
      "....lb.bd.....",
      ".....lbd......",
      "..rrrlbdrrr...",
      "..rrrlbdrrr...",
      ".....lbd......",
      ".....lbd......",
      "lb...lbd...bd.",
      "lbb..lbd..bbd.",
      ".lbb.lbd.bbd..",
      "..lbblbdbbd...",
      "...lbbbbbd....",
      ".....bdd......",
    ],
  ],
  [
    "cloche",
    "#fbe6bf",
    { y: "#e08a2a", l: "#ffc36a", d: "#9c5414", r: "#3a6ad0", s: "#234592" },
    [
      "..rrr..rrr....",
      "..rsrrrrsr....",
      "...rrssrr.....",
      ".....lyd......",
      "....lyyyd.....",
      "...lyyyyyd....",
      "...lyyyyyd....",
      "...lyyyyyd....",
      "..llyyyyydd...",
      "..lyyyyyyyd...",
      ".llyyyyyyydd..",
      ".ddddddddddd..",
      "....lyyd......",
      ".....dd.......",
    ],
  ],
  [
    "moulin",
    "#dcefd2",
    { w: "#ffffff", g: "#b9c6d4", s: "#efe2c6", d: "#b39a72", b: "#2f56ad", k: "#5a3a24" },
    [
      "ww........ww..",
      "wgw......wgw..",
      ".wgw.bb.wgw...",
      "..wgkbbkgw....",
      "...wkkkkw.....",
      "...bkkkkb.....",
      "..wgkkkkgw....",
      ".wgwssssdwgw..",
      "wgw.ssssd.wgw.",
      "ww..ssssd..ww.",
      "...sssssdd....",
      "...sskksdd....",
      "...sskksdd....",
      "..ssskksddd...",
    ],
  ],
  [
    "cheval",
    "#e6dcf4",
    { n: "#a5683c", l: "#cf9058", d: "#6f4223", m: "#2e1c14", w: "#ffffff", k: "#17141c" },
    [
      ".....n.n......",
      "....mnnnn.....",
      "...mmnnnnl....",
      "..mmnnkwnnl...",
      "..mmnnnnnnnl..",
      ".mmnnnnnnnnnn.",
      ".mmnnnnldnnnk.",
      ".mmnnnnd.ddnn.",
      ".mmnnnnd......",
      ".mmnnnnl......",
      "..mnnnnnl.....",
      "..mnnnnnnl....",
      "..nnnnnnnnl...",
      "..dddddddddd..",
    ],
  ],
  [
    "clé",
    "#d0f0ea",
    { y: "#2f9c8c", l: "#7fe0cf", d: "#19645a" },
    [
      "..lyyy........",
      ".lyyyyy.......",
      "lyy..yyd......",
      "ly....yd......",
      "ly....yd......",
      "lyy..yyd......",
      ".lyyyyyyd.....",
      "..dyyydyyd....",
      "......dyyd....",
      ".......dyyd...",
      "........yyyd..",
      ".......yydyyd.",
      "........dyyyd.",
      "........yyd...",
    ],
  ],
  [
    "lune",
    "#232c56",
    { y: "#fff0b0", l: "#ffffff", d: "#e0bf63", s: "#9db8ff" },
    [
      "....lyyy......",
      "..lyyyy....s..",
      ".lyyyy....sss.",
      ".lyyy......s..",
      "lyyyy.........",
      "lyydy.........",
      "lyyyy....s....",
      "lyyyyy........",
      "lydyyyy.....y.",
      ".yyyyyyyyyyyd.",
      ".dyyyyydyyyd..",
      "..ddyyyyydd...",
      "....dddd......",
    ],
  ],
  [
    "poisson",
    "#cfe9fb",
    { o: "#ef7d2e", l: "#ffb25c", d: "#b84d14", w: "#ffffff", k: "#17141c" },
    [
      "......dd......",
      ".....dood.....",
      "...llllooo...o",
      "..lllwoooow.oo",
      ".lllowooowoood",
      ".lkloowooowood",
      "llllowoooowood",
      "ooooowooowoood",
      ".oooowooow.ood",
      "..oodwooow..od",
      "...dddoood...d",
      "......dd......",
    ],
  ],
  [
    "phare",
    "#fbe0dc",
    { r: "#d8403a", s: "#9c2626", w: "#ffffff", g: "#cfd6e2", y: "#ffd84f", b: "#2c3a55", k: "#77808f" },
    [
      "......bb......",
      ".....bbbb.....",
      "y....yyyy....y",
      "yy...yyyy...yy",
      "y....yyyy....y",
      "....bbbbbb....",
      ".....rrrs.....",
      ".....rrrs.....",
      ".....wwwg.....",
      "....wwwwgg....",
      "....rrrrss....",
      "....rrrrss....",
      "....wwbbgg....",
      "..kkkkkkkkkk..",
    ],
  ],
  [
    "pomme",
    "#e3f3cf",
    { r: "#d12f3a", l: "#ff8d8a", d: "#8f1b2c", g: "#57a63c", s: "#9bdc6c", n: "#5a3a24" },
    [
      "......n..gg...",
      "......n.ggs...",
      "......ngss....",
      "..rrr.nrrr....",
      ".rrrrrrrrrrr..",
      "rllrrrrrrrrd..",
      "rlrrrrrrrrrd..",
      "rlrrrrrrrrrd..",
      "rrrrrrrrrrrd..",
      "rrrrrrrrrrdd..",
      ".rrrrrrrrrd...",
      ".rrrrrrrrdd...",
      "..rrrrrrdd....",
      "...ddd.dd.....",
    ],
  ],
  [
    "trèfle",
    "#fdf3c4",
    { g: "#3d9a46", l: "#86d977", d: "#236a33" },
    [
      "....lgggg.....",
      "...lggggggd...",
      "...lggggggd...",
      "...gggggggd...",
      "....gggggd....",
      ".lgg.gggd.lgg.",
      "lgggg.gd.lgggg",
      "lggggggggggggd",
      "ggggggddgggggd",
      ".gggggddggggd.",
      "..ddd..d.ddd..",
      "......dg......",
      "......dg......",
      ".....dgd......",
    ],
  ],
  [
    "bateau",
    "#bfe3ea",
    { w: "#ffffff", g: "#d9dfe9", r: "#d8403a", n: "#8a5230", d: "#5c341d", b: "#2f6fb0", l: "#8cc8ec" },
    [
      "......r.......",
      "......rr......",
      "....g.n.w.....",
      "...gg.nwww....",
      "..ggg.nwwww...",
      ".gggg.nwwwww..",
      "ggggg.nwwwwww.",
      "......n.......",
      "nnnnnnnnnnnnnn",
      ".nnwnnwnnwnnd.",
      "..nnnnnnnnnd..",
      "bbddddddddddbb",
      "lbbblbbblbbblb",
    ],
  ],
  [
    "livre",
    "#efd8ee",
    { p: "#7d3f9c", l: "#b47fd0", d: "#4f2268", w: "#fbf4e2", g: "#d5c8a8", y: "#ffd46b" },
    [
      "..pppppppppp..",
      ".lpppppppppdw.",
      ".lppyyyyyppdw.",
      ".lppyppppypdw.",
      ".lpppyyyyppdw.",
      ".lppppyypppdw.",
      ".lppyyyyyypdw.",
      ".lpppppppppdw.",
      ".lppyyyyyppdw.",
      ".lpppppppppdw.",
      ".lpppppppppdg.",
      ".ldddddddddgw.",
      ".lwwwwwwwwwwg.",
      "..dddddddddd..",
    ],
  ],
  [
    "château",
    "#d9dcf7",
    { b: "#2f56ad", l: "#6f97e6", s: "#eef0f6", g: "#b6bccd", k: "#3a3340", y: "#ffd46b", r: "#d8403a" },
    [
      "......rrr.....",
      "......rr......",
      "......k.......",
      "..r..lbbb..r..",
      "..k.lbbbbb.k..",
      ".lbb.ssgg.lbb.",
      "lbbbbskkgbbbbb",
      "ssgg.ssgg.ssgg",
      "skgsssssssgskg",
      "ssgssskksssssg",
      "ssgsskkkkssssg",
      "skgsskyyksgskg",
      "ssgsskyykssssg",
      "gggggkkkkggggg",
    ],
  ],
];
const imMercy = { 4: 6, 6: 9, 8: 13 };
// Le dos des cartes : bleu roi, filets d’or et couronne.
function imBack() {
  const w = 24,
    h = 26,
    g = imGrid(w, h);
  g.box(0, 0, w, h, "#e2b64a");
  g.box(1, 1, w - 2, h - 2, "#132a68");
  g.box(2, 2, w - 4, h - 4, "#1f419c");
  for (let y = 3; y < h - 3; y++)
    for (let x = 3; x < w - 3; x++) {
      const k = (x + y) % 6,
        m = (x - y + 60) % 6;
      if (!k || !m) g.box(x, y, 1, 1, !k && !m ? "#6f97e6" : "#2b53bb");
    }
  for (const [x, y] of [
    [2, 2],
    [w - 4, 2],
    [2, h - 4],
    [w - 4, h - 4],
  ])
    g.box(x, y, 2, 2, "#ffd46b");
  for (let y = 7; y < 19; y++) {
    const half = y < 13 ? y - 4 : 20 - y;
    g.box(12 - half, y, half * 2, 1, "#132a68");
  }
  const crown = ["y..yy..y", "yy.yy.yy", "yyyyyyyy", "yryyyyry", "dddddddd"];
  crown.forEach((row, j) =>
    [...row].forEach(
      (c, i) => c !== "." && g.box(8 + i, 10 + j, 1, 1, { y: "#ffd46b", d: "#c58a24", r: "#d8403a" }[c]),
    ),
  );
  return g.canvas("im-pix");
}
function imFace([, tint, colors, rows]) {
  const w = 24,
    h = 26,
    g = imGrid(w, h);
  g.box(0, 0, w, h, "#fffaf0");
  g.box(1, 1, w - 2, h - 2, imShade(tint, 0.82));
  g.box(2, 2, w - 4, h - 4, tint);
  const art = imRows(rows, colors, "#1b1722"),
    c = g.canvas("im-pix");
  c.getContext("2d").drawImage(art.canvas(), Math.round((w - art.w) / 2), Math.round((h - art.h) / 2));
  return c;
}
// Sur un très petit écran, « permises » se cache.
const imLeft = (n) => imErrors(n).replace(/ (permises?)$/, "<span>\u00a0$1</span>");
addKind("cards", {
  group: "Images",
  name: "Mémoire",
  glyph: "cards",
  extra: 45,
  auto: true,
  rule: "Les cartes se montrent un instant, puis se retournent. Retrouve toutes les paires avant d’épuiser tes erreurs. Moins tu te trompes, plus le bonus est grand.",
  tip: (q) => `Retrouve les ${q.data.pairs} paires. ${imMercy[q.data.pairs] || 9} erreurs permises.`,
  mount(host, q, t) {
    const pairs = q.data.pairs,
      limit = imMercy[pairs],
      motifs = drawLots(imMotifs, t.rand, pairs),
      deck = drawLots(
        motifs.flatMap((_, i) => [i, i]),
        t.rand,
      );
    host.innerHTML = `<div class="im-bar"><span class="im-label">Paires <b>0</b> / ${pairs}</span><strong class="im-gain">+500</strong><span class="im-left" role="status">${imLeft(limit)}</span></div>
      <div class="im-deck n${pairs}">${deck
        .map(
          (m, i) =>
            `<button type="button" class="im-card" data-i="${i}" style="--i:${i}" aria-label="Carte ${i + 1}, cachée"><span class="im-turn"><i class="im-back"></i><i class="im-face"></i></span></button>`,
        )
        .join("")}</div>`;
    const cards = $$(".im-card", host),
      back = imBack();
    cards.forEach((card, i) => {
      const copy = imCanvas(back.width, back.height, "im-pix");
      copy.getContext("2d").drawImage(back, 0, 0);
      $(".im-back", card).append(copy);
      $(".im-face", card).append(imFace(motifs[deck[i]]));
    });
    let ready = false,
      open = [],
      errors = 0,
      closing = 0;
    const found = new Set();
    const name = (i) => motifs[deck[i]][0];
    function show(i, up) {
      cards[i].classList.toggle("up", up);
      cards[i].setAttribute("aria-label", `Carte ${i + 1}, ${up ? name(i) : "cachée"}`);
    }
    // Distribution, coup d’œil, puis tout se retourne.
    const look = t.calm ? 2600 : 900 + pairs * 330,
      gap = t.calm ? 0 : 45,
      dealt = t.calm ? 0 : 380 + deck.length * gap;
    cards.forEach((_, i) => {
      if (!t.calm) t.after(120 + i * gap, () => t.note(-12 + (i % 2), { level: 0.02, length: 0.06 }));
      t.after(dealt + i * gap, () => show(i, true));
      t.after(dealt + look + i * gap, () => show(i, false));
    });
    t.after(dealt + look + deck.length * gap + 200, () => {
      ready = true;
      $(".im-deck", host).classList.add("ready");
    });
    function closeOpen() {
      for (const i of open) {
        show(i, false);
        cards[i].classList.remove("bad");
      }
      open = [];
      closing++;
    }
    host.onclick = (e) => {
      const card = e.target.closest(".im-card");
      if (!card || !t.live()) return;
      const i = +card.dataset.i;
      if (!ready || found.has(deck[i])) return;
      if (open.length === 2) closeOpen();
      if (open.includes(i)) return;
      show(i, true);
      open.push(i);
      t.note([-5, 0][open.length - 1], { level: 0.05, length: 0.16 });
      if (open.length < 2) return;
      const [a, b] = open;
      if (deck[a] === deck[b]) {
        found.add(deck[a]);
        open = [];
        const n = found.size;
        $(".im-label b", host).textContent = n;
        t.set({ found: n, errors }, false);
        t.after(300, () => {
          for (const k of [a, b]) cards[k].classList.add("pair");
          [0, 4, 7].forEach((step, k) => t.after(k * 65, () => t.note(step + n, { length: 0.34 })));
        });
        if (n === pairs) t.after(820, () => t.submit({ found: n, errors }));
        return;
      }
      errors++;
      const left = limit - errors,
        line = $(".im-left", host);
      t.bonus = Math.max(0, 500 * (1 - errors / (limit + 1)));
      $(".im-gain", host).textContent = imGain(t.bonus);
      line.innerHTML = imLeft(Math.max(0, left));
      line.classList.toggle("low", left < 2);
      t.set({ found: found.size, errors }, false);
      t.after(340, () => {
        for (const k of open) if (k === a || k === b) cards[k].classList.add("bad");
        t.sound("wrong");
      });
      if (left < 0) return t.after(900, () => t.submit({ found: found.size, errors }));
      const turnNow = closing;
      t.after(1050, () => closing === turnNow && closeOpen());
    };
    // Au clavier : les flèches passent d’une carte à l’autre.
    host.onkeydown = (e) => {
      const at = cards.indexOf(e.target),
        perRow = cards.filter((c) => c.offsetTop === cards[0].offsetTop).length,
        way = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -perRow, ArrowDown: perRow }[e.key];
      if (at < 0 || !way || !cards[at + way]) return;
      e.preventDefault();
      cards[at + way].focus({ preventScroll: true });
    };
    t.bonus = 500;
    t.im = { cards, deck, found, show };
  },
  win: (q, value) => value?.found === q.data.pairs,
  solve: (q) => ({ found: q.data.pairs, errors: 2 }),
  miss: (q) => ({ found: q.data.pairs - 1, errors: (imMercy[q.data.pairs] || 9) + 1 }),
  given: (q, value) =>
    `${value?.found || 0} paire${value?.found > 1 ? "s" : ""} sur ${q.data.pairs}${value?.errors ? ` · ${value.errors} erreur${value.errors > 1 ? "s" : ""}` : ""}`,
  expected: (q) => `Les ${q.data.pairs} paires retrouvées`,
  reveal(q, value, win, t) {
    const kept = imKept(t, q);
    if (!kept) return;
    const { cards, deck, found, show } = kept;
    if (!win) $(".im-bar", t.host).classList.add("off");
    // Les paires manquées se dévoilent deux par deux.
    const order = [...new Set(deck)].filter((m) => !found.has(m));
    cards.forEach((card, i) => {
      card.disabled = true;
      card.classList.remove("bad");
      if (found.has(deck[i])) return card.classList.add("pair");
      const at = order.indexOf(deck[i]);
      $(".im-turn", card).style.transitionDelay = at * 0.16 + "s";
      card.style.setProperty("--wait", at * 0.16 + 0.35 + "s");
      card.classList.add("late");
      show(i, true);
    });
  },
  check: (q) => (imMercy[q.data?.pairs] ? "" : "Choisis 4, 6 ou 8 paires."),
  demo(rand) {
    const pairs = drawLots([4, 6, 8], rand, 1)[0];
    const [text, info] = drawLots(
      [
        ["Retrouve toutes les paires.", "Dis les noms à voix basse : on retient mieux."],
        ["Le jeu de cartes du roi est mélangé. Refais les paires !", "Le dos des cartes porte la couronne du royaume."],
        ["Regarde bien, puis retrouve les paires.", "Commence par les coins : on les retient plus vite."],
        ["As-tu une mémoire royale ?", "Une carte déjà vue est une carte à moitié gagnée."],
        ["Les cartes vont se cacher. Où sont les paires ?", "Repère les couleurs d’abord, les dessins ensuite."],
      ],
      rand,
      1,
    )[0];
    return { text, info, data: { pairs } };
  },
});
