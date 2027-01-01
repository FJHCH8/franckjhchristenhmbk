// Réflexes et mémoire : cinq petits jeux d’arcade dessinés en gros pixels.
Object.assign(glyphs, {
  gallop:
    '<path d="M7.500 21c0-4.500 1.200-7 4-9.500L7 13.500 3.500 10.500 7.500 5.500 10 3l1.500 2.500c5 .7 8.500 4.500 8.500 10V21ZM14.500 9.500c1.300 2 1.800 4 1.800 6.500M9.500 8.200v.1"/>',
  melody:
    '<path d="M12 2v2M6 17c1.500-1.500 1.500-3 1.500-6.500a4.500 5.500 0 0 1 9 0c0 3.500 0 5 1.500 6.500ZM10 20a2 2 0 0 0 4 0M3 7q-1.500 3 0 6M21 7q1.500 3 0 6"/>',
  rhythm:
    '<path d="M3 11.500a9 3.500 0 0 0 18 0a9 3.500 0 0 0-18 0v6a9 3.500 0 0 0 18 0v-6M8 14.800v5.800M16 14.800v5.800M3 2.500l7.500 8M21 2.500l-7.500 8"/>',
  maze: '<path d="M9 21H3V3h18v18h-6M7.200 17V7.200H16.800V17H11.500V11.500"/>',
  archer: '<path d="M5 3c9 1 15 7 16 16M5 3l4 12 12 4M3 21 20.500 3.500M15.500 3.500h5v5M6 18H2.500M6 18v3.500"/>',
});
// Un bloc pour ne laisser aucun nom dans la portée commune de la page.
{
  /* ---- Le peintre : chaque forme est testée au centre de chaque pixel, les bords restent nets ---- */
  const tints = new Map();
  const rgb = (hex) => {
    if (!tints.has(hex))
      tints.set(
        hex,
        [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)),
      );
    return tints.get(hex);
  };
  const mix = (a, b, u) => a + (b - a) * u;
  const sheetOf = (w, h) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    return canvas;
  };
  // Une forme répond null dehors, sinon sa hauteur de −1 (en haut) à 1 (en bas) pour choisir la teinte.
  const oval = (x, y, rx, ry = rx, a = 0) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return (px, py) => {
      const dx = px - x,
        dy = py - y,
        u = (dx * c + dy * s) / rx,
        v = (dy * c - dx * s) / ry;
      return u * u + v * v <= 1 ? dy / ry : null;
    };
  };
  const limb = (x1, y1, r1, x2, y2, r2 = r1) => {
    const dx = x2 - x1,
      dy = y2 - y1,
      size = dx * dx + dy * dy || 1;
    return (px, py) => {
      const u = cap(((px - x1) * dx + (py - y1) * dy) / size),
        r = mix(r1, r2, u),
        ey = py - y1 - dy * u;
      return Math.hypot(px - x1 - dx * u, ey) <= r ? ey / r : null;
    };
  };
  const poly = (...points) => {
    const ys = points.map((p) => p[1]),
      top = Math.min(...ys),
      size = Math.max(...ys) - top || 1;
    return (px, py) => {
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [xi, yi] = points[i],
          [xj, yj] = points[j];
        if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? ((py - top) / size) * 2 - 1 : null;
    };
  };
  const slab = (x, y, w, h) => (px, py) =>
    px >= x && px < x + w && py >= y && py < y + h ? ((py - y) / h) * 2 - 1 : null;
  // parts : [forme, teinte ou [clair, moyen, sombre]]. Les dernières passent devant. edge : couleur du contour.
  // zoom réduit le dessin sans le déformer : les formes sont recalculées, pas rétrécies.
  function sprite(wide, high, parts, edge, zoom = 1) {
    const w = Math.ceil(wide * zoom),
      h = Math.ceil(high * zoom),
      canvas = sheetOf(w, h),
      g = canvas.getContext("2d"),
      image = g.createImageData(w, h),
      full = new Uint8Array(w * h);
    const put = (at, hex) => {
      const [r, v, b] = rgb(hex);
      image.data.set([r, v, b, 255], at * 4);
    };
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        for (let i = parts.length - 1; i >= 0; i--) {
          const [shape, tone] = parts[i],
            v = shape((x + 0.5) / zoom, (y + 0.5) / zoom);
          if (v === null) continue;
          full[y * w + x] = 1;
          put(y * w + x, typeof tone === "string" ? tone : v < -0.3 ? tone[0] : v < 0.42 ? tone[1] : tone[2]);
          break;
        }
    if (edge)
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const at = y * w + x;
          if (full[at]) continue;
          if ((x && full[at - 1]) || (x < w - 1 && full[at + 1]) || (y && full[at - w]) || (y < h - 1 && full[at + w]))
            put(at, edge);
        }
    g.putImageData(image, 0, 0);
    return canvas;
  }
  // Un petit dessin écrit en lettres : une lettre par pixel, le point est vide.
  function letters(rows, colors) {
    const canvas = sheetOf(Math.max(...rows.map((r) => r.length)), rows.length),
      g = canvas.getContext("2d");
    rows.forEach((row, y) =>
      [...row].forEach((c, x) => {
        if (!colors[c]) return;
        g.fillStyle = colors[c];
        g.fillRect(x, y, 1, 1);
      }),
    );
    return canvas;
  }
  const dot = (g, color, x, y, w = 1, h = 1) => {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  };
  // Un trait en pixels, sans bord flou.
  function line(g, color, x1, y1, x2, y2, size = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
    for (let i = 0; i <= n; i++)
      dot(g, color, mix(x1, x2, i / n) - (size - 1) / 2, mix(y1, y2, i / n) - (size - 1) / 2, size, size);
  }
  // Un disque ou un anneau en pixels.
  function round(g, color, x, y, rx, ry = rx, hole = 0) {
    g.fillStyle = color;
    for (let j = Math.floor(-ry); j <= ry; j++) {
      const half = rx * Math.sqrt(Math.max(0, 1 - (j / ry) ** 2)),
        inner = hole && Math.abs(j) < ry * hole ? rx * hole * Math.sqrt(1 - (j / (ry * hole)) ** 2) : 0;
      const a = Math.round(half),
        b = Math.round(inner);
      if (b) {
        g.fillRect(Math.round(x) - a, Math.round(y) + j, a - b, 1);
        g.fillRect(Math.round(x) + b + 1, Math.round(y) + j, a - b, 1);
      } else g.fillRect(Math.round(x) - a, Math.round(y) + j, 2 * a + 1, 1);
    }
  }
  const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const speck = (x, y) => (bayer[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
  // Un dégradé tramé, comme sur une vieille console.
  function ramp(g, x, y, w, h, colors) {
    const image = g.createImageData(w, h);
    for (let j = 0; j < h; j++) {
      const at = (j / h) * (colors.length - 1),
        i = Math.floor(at),
        u = cap((at - i - 0.5) * 1.7 + 0.5);
      for (let k = 0; k < w; k++) {
        const [r, v, b] = rgb(colors[u > speck(k, j) ? i + 1 : i]);
        image.data.set([r, v, b, 255], (j * w + k) * 4);
      }
    }
    g.putImageData(image, x, y);
  }
  // Une lueur tramée : de plus en plus rare vers le bord. À n’utiliser que sur de petites surfaces.
  function glow(g, color, x, y, r, power = 1) {
    g.fillStyle = color;
    const cx = Math.round(x),
      cy = Math.round(y);
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) {
        const u = 1 - Math.hypot(i, j) / r;
        if (u > 0 && u * power > speck(cx + i, cy + j)) g.fillRect(cx + i, cy + j, 1, 1);
      }
  }
  // Deux os de longueur fixe : renvoie le coude et la main. La main est ramenée si elle est trop loin.
  function reach(x, y, tx, ty, a, b, side) {
    const far = Math.hypot(tx - x, ty - y) || 0.01,
      d = cap(far, Math.abs(a - b) + 0.01, a + b - 0.01),
      way = Math.atan2(ty - y, tx - x),
      bend = side * Math.acos(cap((a * a + d * d - b * b) / (2 * a * d), -1, 1));
    return [x + a * Math.cos(way + bend), y + a * Math.sin(way + bend), x + d * Math.cos(way), y + d * Math.sin(way)];
  }

  /* ---- Les animaux : des jambes à deux os de longueur fixe, six images de course ---- */
  const coats = {
    white: {
      tones: ["#ffffff", "#dfe5f3", "#a7b2cc"],
      far: ["#b9c3da", "#98a4c0", "#7f8ba9"],
      mane: ["#cfd7e8", "#929dba"],
      shin: ["#e7ecf7", "#c9d1e3", "#a7b2cc"],
      hoof: "#4b5168",
      edge: "#1d2438",
    },
    brown: {
      tones: ["#d0935a", "#a0643a", "#6e4026"],
      far: ["#7f4d2e", "#643a22", "#4e2c1b"],
      mane: ["#4a2c1f", "#2b1712"],
      shin: ["#5a3626", "#472a1e", "#33201a"],
      hoof: "#1d1210",
      edge: "#1e100c",
    },
    black: {
      tones: ["#5f6883", "#333849", "#1f222e"],
      far: ["#2c303f", "#232633", "#191b25"],
      mane: ["#3d4356", "#14161e"],
      shin: ["#3a4052", "#2a2e3c", "#1a1c26"],
      hoof: "#0c0d12",
      edge: "#07080c",
    },
  };
  // Où est le sabot pendant une foulée : poussée au sol, puis retour plié dans les airs.
  const stride = [
    [0, 9, 0],
    [0.28, -9, 0],
    [0.44, -14, -6],
    [0.62, -3, -11],
    [0.82, 12, -8],
    [1, 9, 0],
  ];
  function hoofAt(phase, size = 1) {
    const p = ((phase % 1) + 1) % 1,
      i = stride.findIndex((s) => s[0] > p),
      [a, x1, y1] = stride[i - 1],
      [b, x2, y2] = stride[i],
      u = (p - a) / (b - a);
    return [mix(x1, x2, u) * size, mix(y1, y2, u) * size];
  }
  const horseFrames = 6,
    horseWide = 76,
    horseTall = 50;
  function horse(coat, frame, zoom = 1) {
    const c = coats[coat],
      p = frame / horseFrames,
      turn = 2 * Math.PI * p,
      hipY = 23 + 1.6 * Math.sin(turn + 0.6),
      chestY = 22.5 - 1.6 * Math.sin(turn + 0.6),
      nod = -1.5 * Math.sin(turn + 1.4),
      ground = 46,
      parts = [];
    const leg = (x, y, phase, side, near) => {
      const [dx, dy] = hoofAt(p + phase),
        [kx, ky, fx, fy] = reach(x, y, x + dx, ground - 1 + dy, 10, 11.5, side),
        tones = near ? c.tones : c.far,
        shin = near ? c.shin : c.far,
        tilt = Math.atan2(fy - ky, fx - kx);
      parts.push(
        [limb(x, y, near ? 4.4 : 3.8, kx, ky, 2), tones],
        [limb(kx, ky, 1.9, fx, fy, 1.35), shin],
        [limb(fx, fy, 1.5, fx + 1.3 * Math.sin(tilt), fy + 1.1, 1.7), c.hoof],
      );
    };
    // La queue flotte derrière.
    const wave = (k) => 2.2 * Math.sin(turn - k * 1.3);
    parts.push(
      [limb(17, hipY - 5, 2.2, 10, hipY - 7 + wave(1), 2.6), c.mane[0]],
      [limb(10, hipY - 7 + wave(1), 2.6, 3.5, hipY - 4 + wave(2), 1.1), c.mane[1]],
      [limb(12, hipY - 5 + wave(1), 1.6, 5, hipY - 0.5 + wave(2), 0.8), c.mane[1]],
    );
    leg(24, hipY + 2, 0.12, 1, false);
    leg(46, chestY + 3, 0.56, -1, false);
    parts.push(
      [oval(24.5, hipY, 8.2, 7.6), c.tones],
      [limb(26, hipY + 0.3, 7, 44, chestY + 0.6, 6.6), c.tones],
      [oval(46, chestY, 7, 7), c.tones],
      [limb(47, chestY - 3, 5.6, 57.5, chestY - 14 + nod, 3.2), c.tones],
      [limb(58, chestY - 14.5 + nod, 3.5, 66, chestY - 8.5 + nod, 2.1), c.tones],
      [oval(59.5, chestY - 12.3 + nod, 3.3, 3.3), c.tones],
      [poly([55.8, chestY - 16 + nod], [57, chestY - 21.5 + nod], [59.3, chestY - 16.5 + nod]), c.tones[1]],
    );
    // La crinière vole vers l’arrière, mèche par mèche.
    for (let i = 0; i < 5; i++) {
      const u = i / 4,
        x = mix(56, 45, u),
        y = mix(chestY - 17 + nod, chestY - 8.5, u),
        lift = 1.4 * Math.sin(turn - i * 0.9);
      parts.push([limb(x, y, 2, x - 6.5, y - 0.5 + lift, 0.8), c.mane[i % 2]]);
    }
    parts.push([limb(57.5, chestY - 18 + nod, 1.2, 62, chestY - 16 + nod, 0.9), c.mane[0]]);
    leg(23, hipY + 2, 0, 1, true);
    leg(45.5, chestY + 3, 0.4, -1, true);
    const canvas = sprite(horseWide, horseTall, parts, c.edge, zoom),
      g = canvas.getContext("2d"),
      y = Math.round(chestY + nod);
    if (zoom < 1) return canvas;
    dot(g, c.edge, 61, y - 15, 2, 2);
    dot(g, "#ffffff", 61, y - 15);
    dot(g, c.edge, 66, y - 9);
    dot(g, c.far[1], 64, y - 7, 3, 1);
    return canvas;
  }
  function sheep(frame) {
    const turn = (2 * Math.PI * frame) / horseFrames,
      up = Math.round(1.4 * Math.abs(Math.sin(turn))),
      parts = [];
    const leg = (x, phase, tone) => {
      const [dx, dy] = hoofAt(frame / horseFrames + phase, 0.42),
        [kx, ky, fx, fy] = reach(x, 19 - up, x + dx, 27 + dy, 4, 5, 1);
      parts.push([limb(x, 19 - up, 1.3, kx, ky, 1.2), tone], [limb(kx, ky, 1.2, fx, fy, 1.1), tone]);
    };
    leg(13, 0.1, "#2c2a38");
    leg(24, 0.6, "#2c2a38");
    const wool = ["#ffffff", "#e9e4da", "#bdb5ae"];
    for (const [x, y, r] of [
      [11, 14, 5.5],
      [16, 11, 5.5],
      [21, 11, 5.5],
      [26, 13, 5],
      [14, 17, 5],
      [20, 17.5, 5],
      [25, 17, 4.5],
    ])
      parts.push([oval(x, y - up, r), wool]);
    parts.push(
      [oval(32, 11 - up, 4.2, 3.4, 0.5), ["#5a5568", "#413d50", "#2c2a38"]],
      [oval(28.5, 8.5 - up, 2.5, 2), wool],
      [oval(28.5, 11.5 - up, 2.2, 1.2, 0.7), "#2c2a38"],
    );
    leg(11, 0, "#413d50");
    leg(22, 0.5, "#413d50");
    const canvas = sprite(40, 30, parts, "#1c1a26"),
      g = canvas.getContext("2d");
    dot(g, "#ffffff", 32, 9 - up);
    for (const [x, y] of [
      [13, 10],
      [18, 14],
      [23, 10],
      [11, 16],
      [22, 17],
    ])
      dot(g, "#d2cabf", x, y - up, 2, 1);
    return canvas;
  }
  function dog(frame) {
    const p = frame / horseFrames,
      turn = 2 * Math.PI * p,
      hip = 15 + Math.sin(turn + 0.6),
      chest = 15 - Math.sin(turn + 0.6),
      coat = ["#e9a35c", "#c0733a", "#824821"],
      far = ["#8d5229", "#744120", "#5b3118"],
      parts = [];
    const leg = (x, y, phase, side, tones) => {
      const [dx, dy] = hoofAt(p + phase, 0.72),
        [kx, ky, fx, fy] = reach(x, y, x + dx, 28 + dy, 6.5, 7, side);
      parts.push(
        [limb(x, y, 2.6, kx, ky, 1.4), tones],
        [limb(kx, ky, 1.3, fx, fy, 1.2), tones === coat ? "#fff3df" : tones],
      );
    };
    parts.push([limb(10, hip - 2, 1.5, 3, hip - 8 + Math.sin(turn), 1.3), coat]);
    leg(13, hip + 1, 0.1, 1, far);
    leg(28, chest + 1, 0.55, -1, far);
    parts.push(
      [limb(13, hip, 4.3, 28, chest, 4.8), coat],
      [oval(30, chest + 2, 3.5, 4), "#fff3df"],
      [limb(30, chest - 2, 3.3, 34, chest - 7, 2.8), coat],
      [oval(36, chest - 8, 4, 3.6), coat],
      [limb(38, chest - 7, 2, 42.5, chest - 6, 1.4), ["#fff3df", "#f0dcbf", "#c9a983"]],
      [limb(33.5, chest - 10, 1.8, 30.5, chest - 7 + Math.sin(turn), 1.5), far],
      [limb(31, chest - 1, 1, 34, chest - 3, 1), "#c93b3f"],
    );
    leg(12, hip + 1, 0, 1, coat);
    leg(27.5, chest + 1, 0.45, -1, coat);
    const canvas = sprite(48, 32, parts, "#22120c"),
      g = canvas.getContext("2d"),
      y = Math.round(chest);
    dot(g, "#22120c", 37, y - 9);
    dot(g, "#22120c", 43, y - 7, 1, 1);
    return canvas;
  }
  const beasts = new Map();
  // Les images de course se dessinent une seule fois, au premier passage.
  // Une à la fois : les six d’un coup arrêteraient la course au départ.
  function beast(name, i) {
    const key = name + "/" + i;
    if (!beasts.has(key)) {
      const [coat, small] = name.split("-");
      beasts.set(key, name === "sheep" ? sheep(i) : name === "dog" ? dog(i) : horse(coat, i, small ? small / 100 : 1));
    }
    return beasts.get(key);
  }

  /* ---- Les décors du royaume ---- */
  const lands = {
    campagne: {
      sky: ["#4c9ae0", "#78bbee", "#aadcf6", "#dff2f0"],
      sun: ["#fffbe0", "#ffefa8"],
      cloud: ["#ffffff", "#e3f0fa", "#b5d2e8"],
      far: ["#9fc3d8", "#86aecb"],
      hills: ["#8cc070", "#6ca85a", "#548f4b"],
      grass: ["#8ecb5c", "#6fb34a", "#54963d", "#3f7a33"],
      track: ["#e8cb92", "#d1ad70", "#b08a52"],
      tree: ["#7cc25a", "#4c9440", "#2f6a33"],
      dust: ["#f4e3bd", "#dcc08c"],
      stone: ["#e9e6dc", "#c3c0bb", "#8f90a0"],
      roof: ["#7aa0e0", "#4b6fb8", "#2f4a88"],
      window: "#3a4668",
    },
    village: {
      sky: ["#f2a07a", "#f8c391", "#fbe0b4", "#fdf3d8"],
      sun: ["#fffdf0", "#ffe9b0"],
      cloud: ["#fff8ec", "#f9dcc4", "#e2ab9c"],
      far: ["#c9a5b6", "#b08fa8"],
      hills: ["#b9b46a", "#93a15a", "#6f8850"],
      grass: ["#a8bd5a", "#86a34a", "#688a40", "#4d6d36"],
      track: ["#e6c190", "#cb9f6d", "#a67a50"],
      tree: ["#d99a4a", "#b06a38", "#7b4530"],
      dust: ["#f6dfba", "#dcb98c"],
      stone: ["#f4e3c8", "#d4b797", "#a07e70"],
      roof: ["#d97a5a", "#ac4f42", "#763538"],
      window: "#5a3a3a",
    },
    mer: {
      sky: ["#2f86d8", "#5cb0ea", "#97d6f4", "#d8f4f4"],
      sun: ["#ffffff", "#fff2b8"],
      cloud: ["#ffffff", "#e0f1fb", "#a9d2ea"],
      far: ["#6db6d6", "#3f8fc2"],
      hills: ["#3c9cc8", "#2b7fb4", "#1f659c"],
      grass: ["#b9cf7c", "#93b75c", "#6f9a4c", "#517c40"],
      track: ["#f7e6b8", "#e6cd94", "#c8a96c"],
      tree: ["#8fc46a", "#5b9a4c", "#39703c"],
      dust: ["#fff6dc", "#ecd7a4"],
      stone: ["#ffffff", "#d9e2ea", "#9fb0c2"],
      roof: ["#ef7f74", "#c94b4c", "#8c3140"],
      window: "#33536e",
    },
    soir: {
      sky: ["#1b1c4a", "#4b2f74", "#9a4a80", "#e0766f", "#ffb870"],
      sun: ["#fff0b8", "#ffc46c"],
      cloud: ["#e88a86", "#a8568a", "#6a3c7c"],
      far: ["#8a4f80", "#6b3f78"],
      hills: ["#5d3f70", "#473365", "#352956"],
      grass: ["#6f5a78", "#54486c", "#40395c", "#2e2b4a"],
      track: ["#c78f86", "#a06f78", "#76536a"],
      tree: ["#56406e", "#3c2f5a", "#282244"],
      dust: ["#e8b4a0", "#b98590"],
      stone: ["#8a6a92", "#614a7c", "#443660"],
      roof: ["#5a4a86", "#3e3468", "#2a244c"],
      window: "#ffd874",
    },
    nuit: {
      sky: ["#070b22", "#0e1740", "#1d2f66", "#34508c"],
      sun: ["#ffffff", "#cfdcf8"],
      cloud: ["#4a669e", "#33497c", "#223262"],
      far: ["#2a4078", "#203262"],
      hills: ["#1f3a5c", "#193050", "#142644"],
      grass: ["#2f5c5c", "#244a50", "#1b3a44", "#142c38"],
      track: ["#7f86a0", "#636a88", "#484f6e"],
      tree: ["#27505a", "#1b3c4a", "#122a3a"],
      dust: ["#b4bcd4", "#7d86a6"],
      stone: ["#6f7fa8", "#4c5a84", "#333e62"],
      roof: ["#3c568e", "#2a3e70", "#1b2a50"],
      window: "#ffd874",
    },
  };
  // Une colline faite de deux vagues, avec une lisière claire.
  function ridge(g, W, base, high, tones, rand, steep = 1) {
    const a = rand() * 9,
      b = rand() * 9,
      f = (0.022 + rand() * 0.012) * steep,
      tops = [];
    for (let x = 0; x < W; x++) {
      const y = Math.round(
        base -
          high * (0.5 + 0.32 * Math.sin(x * f + a) + 0.18 * Math.sin(x * f * 2.7 + b)) -
          (steep > 1 ? (x % 3) * 0.4 : 0),
      );
      tops.push(y);
      dot(g, tones[0], x, y, 1, 2);
      dot(g, tones[1], x, y + 2, 1, base - y + 40);
    }
    return tops;
  }
  const trees = new Map();
  function tree(land, shape) {
    const key = land + shape;
    if (!trees.has(key)) {
      const tone = lands[land].tree,
        trunk = ["#8a5f42", "#664330", "#452d24"];
      const parts =
        shape === "poplar"
          ? [
              [slab(6, 30, 3, 8), trunk],
              [oval(7.5, 17, 5.5, 15), tone[1]],
              [oval(6.3, 15, 3.4, 12), tone[0]],
              [oval(10, 21, 2.6, 9), tone[2]],
            ]
          : [
              [slab(13, 20, 4, 11), trunk],
              [oval(15, 13, 11, 9), tone[2]],
              [oval(9, 15, 7, 6), tone[1]],
              [oval(19, 14, 8, 6.5), tone[1]],
              [oval(14, 9, 9, 7), tone[1]],
              [oval(11, 7, 5.5, 4), tone[0]],
              [oval(18, 10, 4, 3), tone[0]],
              [oval(7, 13, 3, 2.4), tone[0]],
            ];
      const canvas = sprite(shape === "poplar" ? 15 : 30, shape === "poplar" ? 38 : 32, parts),
        g = canvas.getContext("2d"),
        rand = seeded(shape.length * 7);
      for (let i = 0; i < 26; i++) {
        const x = 2 + rand() * (canvas.width - 5),
          y = 3 + rand() * (canvas.height - 14);
        if (g.getImageData(x, y, 1, 1).data[3]) dot(g, tone[i % 3], x, y, 1 + (i % 2), 1);
      }
      trees.set(key, canvas);
    }
    return trees.get(key);
  }
  // Une tour ronde : la lumière vient de la gauche. (x, y) est le milieu de sa base.
  function tower(g, x, y, w, h, land, { roof = 0, open = true } = {}) {
    const { stone, roof: tiles, window: glass } = land,
      left = Math.round(x - w / 2);
    for (let i = 0; i < w; i++) {
      const u = (i + 0.5) / w;
      dot(g, u < 0.28 ? stone[0] : u < 0.66 ? stone[1] : stone[2], left + i, y - h, 1, h);
    }
    for (let j = 4; j < h; j += 5)
      for (let i = (j % 2) + 1; i < w - 1; i += 5) dot(g, stone[2], left + i, y - h + j, 2, 1);
    if (roof) {
      for (let j = 0; j < roof; j++) {
        const half = ((j + 1) / roof) * (w / 2 + 1.5);
        for (let i = Math.ceil(-half); i < half; i++) {
          const u = (i + half) / (2 * half);
          dot(g, u < 0.34 ? tiles[0] : u < 0.7 ? tiles[1] : tiles[2], x + i, y - h - roof + j);
        }
      }
      dot(g, tiles[2], left - 1, y - h, w + 2, 1);
    } else {
      dot(g, stone[1], left - 1, y - h - 2, w + 2, 3);
      for (let i = -1; i < w + 1; i += 4) dot(g, i < w / 2 ? stone[0] : stone[1], left + i, y - h - 5, 2, 3);
      dot(g, stone[2], left - 1, y - h + 1, w + 2, 1);
    }
    if (open)
      for (let j = 7; j < h - 7; j += 13) {
        dot(g, stone[2], x - 2, y - h + j - 1, 4, 6);
        dot(g, glass, x - 1, y - h + j, 2, 5);
      }
  }
  // Le château : cinq tours, deux courtines et un grand porche. Les fanions sont animés à part.
  function castle(g, x, y, land) {
    const { stone } = land;
    tower(g, x - 13, y, 12, 44, land, { roof: 14 });
    tower(g, x + 14, y, 11, 39, land, { roof: 13 });
    tower(g, x, y, 18, 38, land);
    for (const side of [-1, 1]) {
      const from = side < 0 ? x - 34 : x + 8;
      dot(g, side < 0 ? stone[0] : stone[1], from, y - 20, 26, 20);
      for (let i = 0; i < 26; i += 4) dot(g, side < 0 ? stone[0] : stone[1], from + i, y - 23, 2, 3);
      dot(g, stone[2], from, y - 19, 26, 1);
      for (let j = 5; j < 20; j += 5)
        for (let i = j % 3; i < 24; i += 6) dot(g, stone[1 + (side > 0)], from + i, y - 20 + j, 2, 1);
    }
    tower(g, x - 36, y, 13, 30, land, { roof: 13 });
    tower(g, x + 36, y, 13, 30, land, { roof: 13 });
    // Le porche
    dot(g, stone[2], x - 6, y - 15, 12, 15);
    round(g, stone[2], x - 0.5, y - 14, 5, 5);
    dot(g, "#1c1626", x - 4, y - 12, 8, 12);
    round(g, "#1c1626", x - 0.5, y - 12, 3, 3);
    for (let i = -3; i < 4; i += 2) dot(g, "#4a3a44", x + i, y - 13, 1, 13);
    dot(g, "#4a3a44", x - 4, y - 8, 8, 1);
  }
  const flagPoles = [
    [-13, -58],
    [14, -52],
    [-36, -43],
    [36, -43],
  ];
  // Un fanion qui ondule : sa longueur ne change pas.
  function pennant(g, x, y, time, color, size = 9, dark = "#2a2440") {
    dot(g, dark, x, y - 9, 1, 10);
    for (let i = 0; i < size; i++) {
      const lift = Math.round(1.2 * Math.sin(time / 190 - i * 0.7) * (i / size));
      dot(g, color, x + 1 + i, y - 9 + lift + Math.floor(i / 4), 1, 5 - Math.floor(i / 2.4));
    }
  }
  function house(g, x, y, land, rand) {
    const { roof, stone, window: glass } = land,
      w = 22 + Math.floor(rand() * 8),
      h = 13 + Math.floor(rand() * 4),
      top = 9 + Math.floor(rand() * 4),
      wood = "#6b4534";
    dot(g, stone[0], x, y - h, w, h);
    dot(g, stone[1], x + Math.round(w * 0.68), y - h, Math.round(w * 0.32), h);
    dot(g, stone[2], x, y - 1, w, 1);
    for (const u of [0, 0.34, 0.68]) dot(g, wood, x + Math.round(u * w), y - h, 1, h);
    dot(g, wood, x + w - 1, y - h, 1, h);
    dot(g, wood, x, y - h + 6, w, 1);
    for (let j = 0; j < top; j++) {
      const inset = Math.round((1 - j / top) * 6) - 2;
      dot(g, roof[j < 2 ? 0 : 1], x + inset, y - h - top + j, w - 2 * inset, 1);
      if (j % 3 === 2)
        for (let i = inset + (j % 2); i < w - inset; i += 4) dot(g, roof[2], x + i, y - h - top + j, 2, 1);
    }
    dot(g, roof[2], x - 2, y - h, w + 4, 1);
    dot(g, stone[2], x + w - 9, y - h - top - 4, 4, 7);
    dot(g, wood, x + 2, y - 8, 5, 8);
    dot(g, "#ffd46b", x + 5, y - 4);
    for (const u of [0.45, 0.78]) {
      const at = x + Math.round(u * w);
      dot(g, wood, at - 1, y - h + 1, 5, 5);
      dot(g, glass, at, y - h + 2, 3, 3);
      dot(g, "#ffe9a8", at, y - h + 2, 1, 1);
    }
    return [x + w - 7, y - h - top - 5];
  }
  function cloudOf(land, rand) {
    const wide = 26 + Math.floor(rand() * 22),
      parts = [];
    for (let i = 0; i < 5; i++) {
      const u = (i + 0.5) / 5;
      parts.push([
        oval(4 + u * (wide - 8), 10 - 4 * Math.sin(u * 3) * (0.6 + rand() * 0.6), wide / 7 + 2, 4.5),
        lands[land].cloud,
      ]);
    }
    parts.push([slab(3, 10, wide - 6, 3), lands[land].cloud[2]]);
    return sprite(wide, 15, parts);
  }
  // Le paysage complet : un fond peint une seule fois et quelques détails vivants.
  // horizon : ligne du sol ; path : bande de terre [haut, bas] ou rien.
  function vista(W, H, name, seed, { horizon, path, castleAt, simple = false }) {
    const land = lands[name],
      rand = seeded(seed),
      back = sheetOf(W, H),
      g = back.getContext("2d"),
      alive = [];
    ramp(g, 0, 0, W, horizon + 2, land.sky);
    const sunX = Math.round(W * (0.16 + rand() * 0.2)),
      sunY = name === "soir" ? horizon - 26 : 16 + Math.floor(rand() * 8);
    if (name === "nuit") {
      for (let i = 0; i < W / 3; i++) dot(g, i % 4 ? "#7f9ad8" : "#ffffff", rand() * W, rand() * horizon * 0.8);
    }
    glow(g, land.sun[1], sunX, sunY, name === "soir" ? 30 : 20, 0.75);
    round(g, land.sun[1], sunX, sunY, 8);
    round(g, land.sun[0], sunX, sunY, 6.5);
    if (name === "nuit") {
      round(g, land.sun[1], sunX - 2, sunY - 2, 1.5);
      round(g, land.sun[1], sunX + 2, sunY + 2, 1);
    }
    const clouds = Array.from({ length: simple ? 2 : 4 }, (_, i) => ({
      look: cloudOf(name, rand),
      x: rand() * W,
      y: 3 + i * 9 + rand() * 5,
      speed: 0.0012 + rand() * 0.0018,
    }));
    const front = sheetOf(W, H),
      f = front.getContext("2d");
    if (name === "mer") {
      // La mer, son phare et ses voiles
      ramp(f, 0, horizon - 26, W, 30, [land.far[0], land.far[1], land.hills[1], land.hills[2]]);
      dot(f, "#d9f4fb", 0, horizon - 26, W, 1);
      const isle = W * (0.68 + rand() * 0.1);
      round(f, "#8a93a0", isle, horizon - 22, 24, 5);
      round(f, "#a6c06e", isle, horizon - 25, 21, 4);
      round(f, "#c4d98a", isle - 4, horizon - 27, 14, 2);
      const foot = horizon - 26;
      for (let j = 0; j < 30; j++) {
        const half = 3 + Math.round(j / 12),
          band = Math.floor(j / 6) % 2;
        dot(f, band ? "#f4f6fa" : "#d9554f", isle - half, foot - 30 + j, half * 2, 1);
        dot(f, band ? "#c4cddb" : "#a63a40", isle + half - 2, foot - 30 + j, 2, 1);
      }
      dot(f, "#3a4668", isle - 4, foot - 32, 8, 2);
      dot(f, "#ffe9a0", isle - 2, foot - 37, 4, 5);
      dot(f, "#c94b4c", isle - 3, foot - 39, 6, 2);
      dot(f, "#c94b4c", isle - 1, foot - 41, 2, 2);
      const boats = [0, 1].map((i) => ({ x: rand() * W, y: horizon - 18 + i * 8, size: 1 + i, way: i ? -1 : 1 }));
      alive.push((c, time) => {
        for (let i = 0; i < 22; i++) {
          const y = horizon - 22 + ((i * 37) % 24),
            x = (i * 61 + Math.floor(time / 260 + i * 0.7) * 3) % W;
          dot(c, i % 3 ? "#9fe0f2" : "#ffffff", x, y, 2 + (i % 4), 1);
        }
        for (const b of boats) {
          const x = ((((b.x + b.way * time * 0.0025 * b.size) % (W + 30)) + W + 30) % (W + 30)) - 15,
            y = b.y + Math.round(0.6 * Math.sin(time / 600 + b.x)),
            s = b.size;
          for (let j = 0; j < 8 * s; j++)
            dot(c, j % 8 < 7 ? "#ffffff" : "#c9dbe8", x - (b.way > 0 ? 0 : j / 2), y - 2 - 8 * s + j, 1 + j / 2, 1);
          dot(c, "#7a4a3a", x - 3 * s, y - 1, 6 * s + 1, 1);
          dot(c, "#54302a", x - 2 * s, y, 5 * s, 1);
        }
      });
    } else {
      ridge(f, W, horizon - 12, 24, land.far, rand, 1.7);
      ridge(f, W, horizon - 5, 17, [land.hills[0], land.hills[1]], rand);
    }
    const spotX = castleAt ?? Math.round(W * (0.62 + rand() * 0.16));
    if (castleAt !== undefined || name === "soir") {
      round(f, land.hills[1], spotX, horizon + 2, 62, 12);
      round(f, land.hills[0], spotX - 3, horizon - 1, 54, 8);
      round(f, land.hills[1], spotX, horizon + 3, 62, 11);
      castle(f, spotX, horizon - 5, land);
      alive.push((c, time) =>
        flagPoles.forEach(([x, y], i) =>
          pennant(c, spotX + x, horizon - 5 + y, time + i * 300, i % 2 ? "#ffd46b" : "#ff8a80", 8),
        ),
      );
    } else if (name === "campagne") {
      // Un moulin dont les ailes tournent
      const foot = horizon - 8;
      round(f, land.hills[1], spotX, horizon + 1, 46, 10);
      for (let j = 0; j < 26; j++) {
        const half = 5 + j / 6;
        for (let i = Math.ceil(-half); i < half; i++) {
          const u = (i + half) / (2 * half);
          dot(f, land.stone[u < 0.3 ? 0 : u < 0.68 ? 1 : 2], spotX + i, foot - 26 + j);
        }
      }
      for (let j = 0; j < 8; j++)
        dot(f, j < 3 ? "#d8775c" : "#a84c42", spotX - 2 - j * 0.6, foot - 34 + j, 4 + Math.round(j * 1.2), 1);
      dot(f, "#5a3c34", spotX - 2, foot - 8, 5, 8);
      dot(f, land.window, spotX - 1, foot - 18, 3, 4);
      alive.push((c, time) => {
        for (let i = 0; i < 4; i++) {
          const a = time / 1500 + (i * Math.PI) / 2,
            cx = spotX,
            cy = foot - 27,
            x = Math.cos(a),
            y = Math.sin(a);
          line(c, "#5a3c34", cx, cy, cx + 20 * x, cy + 20 * y);
          for (let k = 5; k < 20; k += 1)
            line(
              c,
              k % 4 ? "#fff8ea" : "#d8c8b0",
              cx + k * x - y,
              cy + k * y + x,
              cx + k * x - 4.5 * y,
              cy + k * y + 4.5 * x,
            );
        }
        dot(c, "#3a2622", spotX - 1, foot - 28, 3, 3);
      });
    }
    if (name === "village") {
      const pipes = [];
      for (let x = Math.round(W * 0.04); x < W - 24; x += 27 + Math.floor(rand() * 9))
        pipes.push(house(f, x, horizon + 1, land, rand));
      alive.push((c, time) =>
        pipes.forEach(([x, y], i) => {
          if (i % 2) return;
          for (let k = 0; k < 5; k++) {
            const u = (time / 2600 + k / 5 + i * 0.3) % 1;
            round(c, u < 0.5 ? "#fff4e4" : "#f3d8c0", x + 2 * Math.sin(u * 6 + i) + u * 9, y - u * 20, 1 + u * 2);
          }
        }),
      );
    }
    // Arbres et haies posés sur l’horizon
    if (name !== "mer")
      for (let x = -8; x < W; x += 14 + Math.floor(rand() * 20)) {
        if (Math.abs(x + 12 - spotX) < (name === "campagne" ? 24 : 50) && name !== "village") continue;
        if (name === "village" && rand() < 0.55) continue;
        const look = tree(name, rand() < 0.45 ? "poplar" : "round");
        f.drawImage(look, x, horizon + 2 - look.height + Math.floor(rand() * 3));
      }
    // Le pré, puis le chemin
    const grass = land.grass,
      deep = H - horizon;
    for (let y = horizon; y < H; y++) {
      const u = (y - horizon) / deep;
      for (let x = 0; x < W; x++)
        dot(f, grass[u > 0.2 + speck(x, y) * 0.16 ? (u > 0.7 + speck(x, y) * 0.16 ? 2 : 1) : 0], x, y);
    }
    dot(f, grass[0], 0, horizon, W, 1);
    const tuft = (x, y, tone) => {
      dot(f, tone, x, y - 2, 1, 2);
      dot(f, tone, x + 2, y - 3, 1, 3);
      dot(f, tone, x + 4, y - 2, 1, 2);
      dot(f, tone, x + 1, y - 1, 3, 1);
    };
    for (let i = 0; i < W / 5; i++)
      tuft(rand() * W, horizon + 4 + rand() * (deep - 4), rand() < 0.5 ? grass[3] : grass[0]);
    if (path) {
      const [top, bottom] = path;
      for (let x = 0; x < W; x++) {
        const a = Math.round(top + 1.3 * Math.sin(x * 0.13) + Math.sin(x * 0.041 + 2)),
          b = Math.round(bottom + 1.2 * Math.sin(x * 0.11 + 4));
        dot(f, grass[3], x, a - 1);
        for (let y = a; y < b; y++) dot(f, land.track[(y - a) / (b - a) > 0.5 + speck(x, y) * 0.3 ? 1 : 0], x, y);
        dot(f, land.track[2], x, a);
        dot(f, grass[0], x, b);
      }
      for (let i = 0; i < W / 2.2; i++) {
        const y = top + 4 + rand() * (bottom - top - 7);
        dot(f, land.track[rand() < 0.7 ? 2 : 1], rand() * W, y, 1 + Math.floor(rand() * 4), 1);
      }
      // La barrière derrière le chemin
      const fence =
        name === "soir" ? ["#8a6476", "#4c3a58"] : name === "nuit" ? ["#7c86a8", "#3a4366"] : ["#f7efe0", "#b59d84"];
      for (let x = 4; x < W; x += 18) {
        dot(f, fence[0], x, top - 11, 2, 11);
        dot(f, fence[1], x + 2, top - 10, 1, 10);
      }
      for (const y of [top - 9, top - 5]) {
        dot(f, fence[0], 0, y, W, 1);
        dot(f, fence[1], 0, y + 1, W, 1);
      }
      // Les fleurs du premier plan
      const petals = ["#ffffff", "#ffd46b", "#ff8a80", "#aecbff"];
      for (let i = 0; i < W / 9; i++) {
        const x = Math.floor(rand() * W),
          y = Math.floor(bottom + 4 + rand() * Math.max(1, H - bottom - 7));
        dot(f, grass[3], x, y, 1, 3);
        dot(f, petals[i % 4], x - 1, y, 3, 1);
        dot(f, petals[i % 4], x, y - 1, 1, 3);
        dot(f, "#e2b64a", x, y);
      }
    }
    return {
      land,
      draw(c, time, calm) {
        c.drawImage(back, 0, 0);
        for (const cloud of clouds) {
          const wide = W + cloud.look.width,
            x = (cloud.x + (calm ? 0 : time * cloud.speed)) % wide;
          c.drawImage(cloud.look, Math.round(x - cloud.look.width), Math.round(cloud.y));
        }
        c.drawImage(front, 0, 0);
        for (const part of alive) part(c, calm ? 0 : time);
      },
    };
  }

  // t.scene garde la scène du tour : la correction y lit ce que le joueur a fait.
  /* ---- La scène : un canvas où chaque pixel du dessin couvre un nombre entier de pixels de l’écran ---- */
  function stage(host, high, { least = 180, most = 330, hold = false, spare = 24 } = {}) {
    const box = document.createElement("div"),
      canvas = document.createElement("canvas"),
      sign = document.createElement("p");
    box.className = "rx-stage";
    if (hold) box.dataset.hold = "";
    canvas.setAttribute("aria-hidden", "true");
    sign.className = "rx-sign";
    sign.setAttribute("role", "status");
    box.append(canvas, sign);
    host.append(box);
    const s = {
      box,
      canvas,
      g: canvas.getContext("2d"),
      W: 0,
      H: high,
      // La taille a changé : build refait les fonds, paint redessine l’image courante.
      build() {},
      paint() {},
      say(text, tone = "") {
        // En partant, le panneau garde son texte jusqu’au bout du fondu.
        if (!text) return sign.classList.remove("on");
        if (sign.textContent !== text) sign.textContent = text;
        sign.className = "rx-sign on " + tone;
      },
      fit() {
        const sharp = Math.max(1, window.devicePixelRatio || 1),
          room = host.clientWidth * sharp;
        if (!room) return;
        // Téléphone couché : toute la scène tient dans la hauteur de l’écran.
        const size = Math.max(
            1,
            Math.floor(Math.min(room / least, (Math.max(200, innerHeight - spare) * sharp) / high)),
          ),
          wide = Math.min(most, Math.floor(room / size)),
          css = size / sharp;
        canvas.style.width = wide * css + "px";
        canvas.style.height = high * css + "px";
        box.style.width = wide * css + "px";
        if (wide === s.W) return;
        s.W = canvas.width = wide;
        canvas.height = high;
        s.g.imageSmoothingEnabled = false;
        s.build();
        s.paint();
      },
    };
    const eye = new ResizeObserver(() => (box.isConnected ? s.fit() : eye.disconnect()));
    eye.observe(host);
    return s;
  }
  // Montre la scène entière si elle dépasse en bas de l’écran (petit téléphone, téléphone couché).
  function bringUp(t, element, wait = 260) {
    t.after(wait, () => {
      const r = element.getBoundingClientRect(),
        scene = wait ? $(".rx-stage", t.host) : element,
        below = r.bottom + 10 - innerHeight;
      if (below > 0)
        window.scrollBy({
          top: Math.min(below, scene.getBoundingClientRect().top - 8),
          behavior: t.calm ? "instant" : "smooth",
        });
    });
  }
  // Le clavier, seulement pendant ce tour. L’écoute se retire d’elle-même à la fin.
  function listenKeys(t, fn) {
    const hear = (e) => {
      if (t.over || !t.host.isConnected) return document.removeEventListener("keydown", hear);
      if (!t.live() || e.ctrlKey || e.metaKey || e.altKey) return;
      if (fn(e)) e.preventDefault();
    };
    // Les écoutes des tours finis s’en vont ici, même sur un téléphone sans clavier.
    const ears = (listenKeys.ears ??= new Map());
    for (const [ear, old] of ears)
      if (old.over) {
        document.removeEventListener("keydown", ear);
        ears.delete(ear);
      }
    ears.set(hear, t);
    document.addEventListener("keydown", hear);
  }
  // Espace ou Entrée frappent le grand bouton, sauf si un autre bouton de la page a le focus.
  function strikeKeys(t, button, fn) {
    listenKeys(t, (e) => {
      const other = document.activeElement?.closest("button, a");
      if ((e.key !== " " && e.key !== "Enter") || (other && other !== button)) return false;
      if (!e.repeat) fn(e);
      return true;
    });
  }
  // Une pause vient de finir si l’horloge de la page a sauté.
  function pauseWatch() {
    let seen = performance.now();
    return () => {
      const now = performance.now(),
        back = now - seen > 450;
      seen = now;
      return back;
    };
  }
  // Une animation de correction qui s’arrête si la question a quitté l’écran.
  const replayIn = (box, ms, fn, done) =>
    glide(
      ms,
      (u) => box.isConnected && fn(u),
      () => box.isConnected && done?.(),
    );
  // Ce qui a été tiré au sort pour une question sans graine, pour la correction et le récapitulatif.
  const draws = new WeakMap();
  function drawn(q, make) {
    if (!draws.has(q)) draws.set(q, make(seeded(q.seed ?? 7)));
    return draws.get(q);
  }
  const pickOne = (list, rand) => list[Math.floor(rand() * list.length)];
  const between = (rand, a, b) => a + Math.floor(rand() * (b - a + 1));
  const badLevel = (q) => ([1, 2, 3].includes(q.data?.level) ? "" : "Choisis un niveau de 1 à 3.");
  const levelOf = (q) => cap(Math.round(q.data?.level) || 1, 1, 3);
  const coinSvg =
    '<svg aria-hidden="true" width="14" height="16" viewBox="0 0 7 8" shape-rendering="crispEdges"><path fill="#a5742a" d="M2 0h3v1h1v1h1v4H6v1H5v1H2V7H1V6H0V2h1V1h1z"/><path fill="#ffd46b" d="M2 1h3v1h1v4H5v1H2V6H1V2h1z"/><path fill="#fff6d0" d="M2 2h1v3H2z"/></svg>';

  /* ---- Au galop ---- */
  // q.data = { level: 1–3, what: "all" | "white" | "brown" | "black" } ; what est facultatif (tous les chevaux).
  const herdNames = {
    all: ["cheval", "chevaux"],
    white: ["cheval blanc", "chevaux blancs"],
    brown: ["cheval brun", "chevaux bruns"],
    black: ["cheval noir", "chevaux noirs"],
  };
  const herdOf = (q) => (Object.hasOwn(herdNames, q.data?.what ?? "all") ? (q.data?.what ?? "all") : "all");
  const horses = (n, what) => `${n} ${herdNames[what][n > 1 ? 1 : 0]}`;
  const coatNames = ["white", "brown", "black"];
  // Le défilé : qui passe, quand, sur quelle ligne et à quelle vitesse.
  function gather(q, rand) {
    const level = levelOf(q),
      what = herdOf(q),
      right = between(rand, [3, 5, 7][level - 1], [6, 8, 11][level - 1]) - (what === "all" ? 0 : level),
      cast = [];
    for (let i = 0; i < right; i++) cast.push({ look: what === "all" ? pickOne(coatNames, rand) : what, counts: true });
    if (what !== "all") {
      const others = coatNames.filter((c) => c !== what);
      for (let i = between(rand, 1 + level, 2 + level); i > 0; i--) cast.push({ look: pickOne(others, rand) });
    }
    for (let i = level === 1 ? between(rand, 0, 1) : between(rand, 1, level); i > 0; i--)
      cast.push({ look: rand() < 0.5 ? "sheep" : "dog" });
    const order = drawLots(cast, rand),
      both = level === 3,
      way = rand() < 0.5 ? 1 : -1;
    let at = 0,
      lane = between(rand, 0, 2);
    order.forEach((one, i) => {
      const small = one.look === "sheep" || one.look === "dog";
      if (i)
        at += mix(
          ...[
            [720, 1080],
            [470, 820],
            [300, 590],
          ][level - 1],
          rand(),
        );
      lane = (lane + 1 + Math.floor(rand() * 2)) % 3;
      Object.assign(one, {
        at,
        lane,
        small,
        way: both && rand() < 0.32 ? -way : way,
        last: [2700, 2250, 1850][level - 1] * (small ? 1.12 : 0.92 + rand() * 0.2),
      });
    });
    const last = Math.max(...order.map((one) => one.at + one.last));
    // Les nombres proposés se suivent ; la bonne réponse peut être à n’importe quelle place.
    const low = Math.max(0, right - between(rand, 1, 4));
    return {
      right,
      what,
      level,
      order,
      last,
      land: pickOne(["campagne", "village", "mer", "soir"], rand),
      seed: Math.floor(rand() * 1e9),
      numbers: Array.from({ length: 6 }, (_, i) => low + i),
    };
  }
  const parade = (q) => drawn(q, (rand) => gather(q, rand));
  const laneY = [107, 120, 133];
  function gallopStage(host, q) {
    const p = parade(q),
      s = stage(host, 142, { spare: 92 });
    s.plan = p;
    s.build = () => {
      s.land = vista(s.W, s.H, p.land, p.seed, { horizon: 74, path: [90, 135] });
    };
    return s;
  }
  function numberRow(host, p) {
    const row = document.createElement("div");
    row.className = "rx-numbers";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "Ta réponse");
    row.innerHTML = p.numbers
      .map((n) => `<button type="button" data-n="${n}" aria-pressed="false" disabled>${n}</button>`)
      .join("");
    host.append(row);
    return row;
  }
  addKind("gallop", {
    group: "Réflexes et mémoire",
    name: "Au galop",
    glyph: "gallop",
    extra: 15,
    rule: "Des chevaux traversent l’écran au galop. Compte bien ceux que la question demande : les moutons et les chiens sont là pour te tromper. Ensuite, touche ton nombre.",
    tip: () => "Regarde le défilé, puis touche ton nombre.",
    mount(host, q, t) {
      draws.set(q, gather(q, t.rand));
      const s = gallopStage(host, q),
        p = s.plan,
        row = numberRow(host, p),
        dust = [],
        back = pauseWatch();
      let clock = -1100,
        hold = 0,
        open = false,
        knock = 0,
        ended = 0;
      for (const one of p.order) one.step = -1;
      s.paint = () => {
        const { g, W } = s;
        s.land.draw(g, t.time, t.calm);
        for (const d of dust) if (!d.front) puff(g, d);
        for (const one of p.order
          .filter((o) => clock > o.at && clock < o.at + o.last)
          .sort((a, b) => a.lane - b.lane)) {
          const u = (clock - one.at) / one.last,
            x = one.way > 0 ? mix(-50, W + 50, u) : mix(W + 50, -50, u),
            y = laneY[one.lane],
            step = Math.floor((u * (W + 100)) / (one.small ? 5.5 : 10.5));
          runner(g, beast(one.look, step % horseFrames), x, y, one.way);
          if (step !== one.step) {
            one.step = step;
            if (!one.small && step % 3 === 0 && clock - knock > 70) {
              knock = clock;
              t.note([-3, 2, 5][(step / 3 + one.lane) % 3], { base: 150, length: 0.06, level: 0.05, type: "square" });
            }
            if (!t.calm && !one.small && step % horseFrames < 2)
              for (let i = 0; i < 2; i++)
                dust.push({
                  x: x - one.way * (14 - i * 30),
                  y: y - 1,
                  way: one.way,
                  life: 0,
                  size: 2 + ((i + step) % 2),
                  tint: i,
                });
          }
        }
        for (const d of dust) if (d.front) puff(g, d);
      };
      function puff(g, d) {
        const u = d.life / 520;
        if (u >= 1) return;
        round(
          g,
          s.land.land.dust[d.tint],
          d.x - d.way * u * 9,
          d.y - u * 7,
          d.size + u * 2.5,
          (d.size + u * 2) * (1 - u * 0.55),
        );
      }
      s.fit();
      t.scene = s;
      // Au deuxième essai, la ligne d’aide revient à son début.
      t.tip(this.tip(q));
      s.say("Regarde bien…");
      const check = $('[data-do="check-kind"]') || row;
      bringUp(t, check);
      t.frame((dt) => {
        if (back()) hold = 700;
        if (hold > 0) hold -= dt;
        else clock += dt;
        for (const d of dust) d.life += dt;
        while (dust.length && dust[0].life > 520) dust.shift();
        if (clock > -150 && clock < p.last) s.say("");
        if (!open && clock > p.last + 260) {
          open = true;
          ended = t.time;
          s.say("Combien ?", "ask");
          for (const b of $$("button", row)) b.disabled = false;
          row.classList.add("on");
          t.tip(`Combien de ${herdNames[p.what][1]} as-tu comptés ?`);
          t.sound("tick");
        }
        s.paint();
      });
      const choose = (b) => {
        if (!b || b.disabled || !t.live()) return;
        for (const other of $$("button", row)) other.setAttribute("aria-pressed", String(other === b));
        // L’assurance paie : un nombre choisi vite rapporte un peu plus.
        t.bonus = Math.round(300 * cap(1 - (t.time - ended - 1200) / 6000));
        t.sound("tick");
        t.set(+b.dataset.n, true);
        bringUp(t, check, 0);
      };
      row.onclick = (e) => choose(e.target.closest("button"));
      listenKeys(t, (e) => {
        const list = $$("button", row),
          on = list.findIndex((b) => b.getAttribute("aria-pressed") === "true"),
          step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (step && open) choose(list[on < 0 ? 2 : cap(on + step, 0, 5)]);
        else if (/^\d$/.test(e.key)) choose(list.find((b) => b.dataset.n === e.key));
        return !!step;
      });
    },
    win: (q, value) => value === parade(q).right,
    solve: (q) => parade(q).right,
    miss: (q) => parade(q).right + 1,
    given: (q, value) => (value === null || value === undefined ? "Aucune réponse" : horses(value, herdOf(q))),
    expected: (q) => horses(parade(q).right, herdOf(q)),
    // La correction aligne les chevaux à compter et les numérote un par un.
    reveal(q, value, win, t) {
      const host = $("#response .kind"),
        p = parade(q);
      host.replaceChildren();
      const s = gallopStage(host, q),
        row = numberRow(host, p),
        list = p.order.filter((one) => one.counts),
        lost = p.order.length - list.length;
      for (const b of $$("button", row)) {
        const n = +b.dataset.n;
        b.setAttribute("aria-pressed", String(n === value));
        b.className = n === p.right ? "right" : n === value ? "wrong" : "calm";
      }
      let shown = 0,
        beat = 0;
      s.paint = () => {
        const { g, W, H } = s;
        s.land.draw(g, 0, true);
        g.fillStyle = "#05070dc4";
        g.fillRect(0, 0, W, H);
        const n = list.length,
          columns = n > 6 ? 4 : n > 4 ? 3 : n > 3 ? 2 : n,
          rows = Math.ceil(n / columns),
          size = n > 6 ? 50 : n > 3 ? 70 : 80,
          wide = Math.min(size + 12, Math.floor((W - 6) / columns)),
          high = rows > 2 ? 38 : rows > 1 ? 52 : 60,
          top = 23 + Math.round((H - 25 - rows * high) / 2);
        list.slice(0, shown).forEach((one, i) => {
          const inRow = Math.min(columns, n - Math.floor(i / columns) * columns),
            x = W / 2 + ((i % columns) - (inRow - 1) / 2) * wide,
            y = top + Math.floor(i / columns) * high + high - 5,
            look = beast(one.look + "-" + size, (beat + i) % horseFrames);
          g.fillStyle = "#aecbff3a";
          g.fillRect(Math.round(x - wide * 0.36), Math.round(y), Math.round(wide * 0.72), 1);
          g.drawImage(look, Math.round(x - look.width / 2), Math.round(y - look.height + 2));
          digits(g, String(i + 1), x - wide * 0.3 + 8, y - high + 10, i === n - 1 ? "#a1f0c1" : "#ffd46b");
        });
      };
      s.fit();
      s.say(horses(p.right, p.what), win ? "good" : "bad");
      let heard = 0;
      replayIn(s.box, 500 + list.length * 190, (u) => {
        const now = u * (500 + list.length * 190);
        shown = u === 1 ? list.length : cap(Math.floor((now - 420) / 190) + 1, 0, list.length);
        beat = Math.floor(now / 75);
        if (shown > heard) {
          heard = shown;
          if (u < 1) t.note([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][heard - 1] ?? 24, { level: 0.05, length: 0.16 });
        }
        s.paint();
      });
      if (lost) {
        const note = document.createElement("p");
        note.className = "rx-note";
        note.textContent = lostText(p);
        host.append(note);
      }
    },
    check: (q) =>
      badLevel(q) ||
      (Object.hasOwn(herdNames, q.data.what ?? "all")
        ? ""
        : "Choisis les chevaux à compter : tous, blancs, bruns ou noirs."),
    demo(rand) {
      const level = between(rand, 1, 3),
        what = pickOne(["all", "all", "white", "brown", "black"], rand);
      return {
        text:
          what === "all"
            ? pickOne(
                [
                  "Combien de chevaux sont passés ?",
                  "Combien de chevaux as-tu vus galoper ?",
                  "Combien de chevaux ont traversé le royaume ?",
                ],
                rand,
              )
            : `Combien de ${herdNames[what][1]} sont passés ?`,
        info: pickOne(
          [
            "Au galop, il y a un court instant où les quatre sabots quittent le sol.",
            "Le galop est l’allure la plus rapide du cheval. Le pas est la plus lente.",
            "Entre le pas et le galop, il y a le trot\u00a0: les jambes avancent deux par deux, en diagonale.",
            "La femelle du cheval est la jument, et leur petit est le poulain.",
            "La taille d’un cheval se mesure au garrot, la bosse entre le cou et le dos.",
            "Un cheval brun à crinière noire a une robe «\u00a0baie\u00a0».",
            "La couleur du poil d’un cheval s’appelle sa robe.",
          ],
          rand,
        ),
        data: { level, what },
      };
    },
  });
  // Un coureur et son ombre. Les dessins regardent à droite : ils sont retournés pour aller à gauche.
  function runner(g, look, x, y, way) {
    g.fillStyle = "#1a102040";
    g.fillRect(Math.round(x - look.width * 0.32), Math.round(y - 1), Math.round(look.width * 0.62), 2);
    g.fillRect(Math.round(x - look.width * 0.24), Math.round(y + 1), Math.round(look.width * 0.46), 1);
    const top = Math.round(y - look.height + 2);
    if (way > 0) return g.drawImage(look, Math.round(x - look.width / 2), top);
    g.save();
    g.translate(Math.round(x + look.width / 2), top);
    g.scale(-1, 1);
    g.drawImage(look, 0, 0);
    g.restore();
  }
  // Ceux qui ne comptaient pas, en toutes lettres.
  function lostText(p) {
    const some = (n, one, many) => (n ? `${n}\u00a0${n > 1 ? many : one}` : ""),
      count = (test) => p.order.filter((one) => !one.counts && test(one)).length,
      parts = [
        some(
          count((one) => !one.small),
          "autre cheval",
          "autres chevaux",
        ),
        some(
          count((one) => one.look === "sheep"),
          "mouton",
          "moutons",
        ),
        some(
          count((one) => one.look === "dog"),
          "chien",
          "chiens",
        ),
      ].filter(Boolean),
      last = parts.pop(),
      all = parts.length ? parts.join(", ") + " et " + last : last,
      one = p.order.length - p.right === 1;
    return `${all} ${one ? "ne comptait" : "ne comptaient"} pas.`;
  }
  // Des chiffres de trois pixels sur cinq, pour écrire dans le décor.
  const digitRows = {
    0: "111101101101111",
    1: "010110010010111",
    2: "111001111100111",
    3: "111001111001111",
    4: "101101111001001",
    5: "111100111001111",
    6: "111100111101111",
    7: "111001010010010",
    8: "111101111101111",
    9: "111101111001111",
  };
  function digits(g, text, right, y, color) {
    let x = Math.round(right) - text.length * 4;
    for (const c of text) {
      for (const [dx, dy, tone] of [
        [1, 1, "#05070d"],
        [0, 0, color],
      ]) {
        g.fillStyle = tone;
        [...digitRows[c]].forEach(
          (on, i) => on === "1" && g.fillRect(x + (i % 3) + dx, Math.round(y) + Math.floor(i / 3) + dy, 1, 1),
        );
      }
      x += 4;
    }
  }

  /* ---- Suite royale ---- */
  const bells = [
    {
      name: "couronne",
      say: "Cloche bleue, couronne",
      step: 0,
      tones: ["#c3dcff", "#6fa8ff", "#3766c4"],
      lit: ["#2b4f9e", "#6fa8ff"],
      css: "#6fa8ff",
    },
    {
      name: "étoile",
      say: "Cloche dorée, étoile",
      step: 4,
      tones: ["#fff0b4", "#ffc94d", "#c0802a"],
      lit: ["#94601c", "#ffcf5a"],
      css: "#ffcf5a",
    },
    {
      name: "cœur",
      say: "Cloche rouge, cœur",
      step: 7,
      tones: ["#ffc4bb", "#f5706b", "#a93548"],
      lit: ["#8c2c40", "#ff8a80"],
      css: "#ff8a80",
    },
    {
      name: "trèfle",
      say: "Cloche verte, trèfle",
      step: 12,
      tones: ["#d2fbdd", "#69cf8e", "#2e8560"],
      lit: ["#216a4e", "#7fe3a6"],
      css: "#7fe3a6",
    },
  ];
  const signs = [
    ["#...#...#", "##.###.##", "#########", "#########", ".#######.", ".........", ".#######."],
    ["....#....", "....#....", "#########", ".#######.", "..#####..", ".###.###.", ".#.....#."],
    [".##...##.", "####.####", "#########", "#########", ".#######.", "..#####..", "....#...."],
    ["...###...", "...###...", ".###.###.", "#########", ".###.###.", "....#....", "...###..."],
  ];
  const signSvg = (i, size) =>
    `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="-0.5 -1.500 10 10" shape-rendering="crispEdges" fill="currentColor">${signs[
      i
    ]
      .map((row, y) =>
        [...row.matchAll(/#+/g)]
          .map((m) => `<rect x="${m.index}" y="${y}" width="${m[0].length}" height="1"/>`)
          .join(""),
      )
      .join("")}</svg>`;
  function stamp(g, i, x, y, color) {
    g.fillStyle = color;
    signs[i].forEach((row, j) =>
      [...row].forEach((c, k) => c === "#" && g.fillRect(Math.round(x) - 4 + k, Math.round(y) - 3 + j, 1, 1)),
    );
  }
  const bellLooks = new Map(),
    bellTurns = 4;
  // Une cloche penchée : le dessin tourne autour de son attache, sans se déformer.
  function bellLook(i, turn) {
    const key = i * 20 + turn;
    if (!bellLooks.has(key)) {
      const a = turn * 0.085,
        c = Math.cos(a),
        s = Math.sin(a),
        at = (shape) => (x, y) => shape((x - 22) * c + (y - 3) * s, (y - 3) * c - (x - 22) * s),
        half = (h) => (h < 0.2 ? 6.2 * Math.sqrt(1 - ((0.2 - h) / 0.2) ** 2) : 6.2 + 3 * (h - 0.2) + 5.4 * h ** 5),
        body = (from, to) =>
          at((x, y) => {
            const h = (y - 3) / 24;
            if (h < from || h > to || Math.abs(x) > half(h)) return null;
            return (x / half(h)) * 0.95 + 0.14;
          }),
        { tones } = bells[i],
        metal = ["#fff3cf", "#e2b64a", "#94652a"],
        look = sprite(
          44,
          40,
          [
            [at(oval(-Math.sin(a * 1.6) * 20, 27.5, 3, 3)), ["#dfe5f3", "#8b93a8", "#4b5168"]],
            [at(slab(-2, -2, 4, 6)), "#5c6276"],
            [body(0, 1), tones],
            [body(0.1, 0.15), metal],
            [body(0.74, 0.8), metal],
            [body(0.94, 1), [tones[1], tones[2], tones[2]]],
          ],
          "#0d1020",
          1.25,
        );
      const g = look.getContext("2d"),
        x = (22 - 16 * s) * 1.25,
        y = (3 + 16 * c) * 1.25;
      stamp(g, i, x + 1, y + 1, tones[2]);
      stamp(g, i, x, y, "#ffffff");
      bellLooks.set(key, look);
    }
    return bellLooks.get(key);
  }
  const bellSuite = (q) => drawn(q, (rand) => makeSuite(q, rand));
  function makeSuite(q, rand) {
    const size = cap(Math.round(q.data?.length) || 5, 4, 8),
      list = [];
    // Jamais trois fois la même cloche de suite : la mélodie chante mieux.
    while (list.length < size) {
      const next = Math.floor(rand() * 4);
      if (next !== list.at(-1) || next !== list.at(-2)) list.push(next);
    }
    return list;
  }
  function ringBell(t, i) {
    const { step } = bells[i];
    t.note(step, { length: 1.1, level: 0.11, type: "sine" });
    t.note(step + 12, { length: 0.55, level: 0.035 });
    t.note(step + 19, { length: 0.28, level: 0.018, type: "sine" });
  }
  // La façade du clocher : quatre niches, une cloche dans chacune.
  function belfry(host) {
    const s = stage(host, 152, { hold: false });
    s.box.classList.add("hub");
    s.rung = bells.map(() => -9999);
    s.now = 0;
    s.still = false;
    s.build = () => {
      const { W, H } = s,
        wide = Math.min(118, Math.floor((W - 25) / 2)),
        high = Math.floor((H - 27) / 2),
        left = Math.round(W / 2 - wide - 4.5),
        wall = (s.wall = sheetOf(W, H)),
        g = wall.getContext("2d"),
        rand = seeded(12);
      s.holes = bells.map((_, i) => ({
        x: left + (i % 2) * (wide + 9),
        y: 10 + Math.floor(i / 2) * (high + 9),
        w: wide,
        h: high,
      }));
      dot(g, "#4a5272", 0, 0, W, H);
      // Les pierres du mur, rang par rang
      for (let y = 0; y < H; y += 7)
        for (let x = -((y / 7) % 2) * 8; x < W; ) {
          const w = 11 + Math.floor(rand() * 8),
            tone = pickOne(["#5b6488", "#525b7e", "#616b90", "#4f5778"], rand);
          dot(g, tone, x + 1, y + 1, w - 1, 6);
          dot(g, "#7681a8", x + 1, y + 1, w - 1, 1);
          dot(g, "#3b4262", x + 1, y + 6, w, 1);
          if (rand() < 0.2) dot(g, "#454d6c", x + 3 + rand() * 5, y + 3, 3, 1);
          x += w;
        }
      // La corniche et ses créneaux
      dot(g, "#2a3050", 0, 0, W, 5);
      for (let x = 0; x < W; x += 12) dot(g, "#8791b8", x + 2, 0, 7, 4);
      dot(g, "#9aa5cc", 0, 4, W, 1);
      // Le lierre qui descend
      for (const [x, way] of [
        [0, 1],
        [W - 1, -1],
      ])
        for (let i = 0; i < 90; i++) {
          const y = rand() * H,
            reachIn = rand() * (7 - 3 * Math.sin(y / 13));
          dot(g, pickOne(["#3f8a58", "#2c6a4a", "#5cae6c", "#22503f"], rand), x + way * reachIn, y, 2, 2);
        }
      for (const h of s.holes) {
        for (let x = -3; x < h.w + 3; x++) {
          const top = archTop(h, x, 3);
          dot(g, x < h.w * 0.5 ? "#a9b3d6" : "#7e89b0", h.x + x, h.y + top - 3, 1, h.h - top + 3);
        }
        // Les joints des pierres de l’arche
        for (let k = 0; k <= 8; k++) {
          const a = Math.PI + (k * Math.PI) / 8,
            r = h.w / 2;
          line(
            g,
            "#4a5272",
            h.x + r + r * Math.cos(a),
            h.y + 18 + 18 * Math.sin(a),
            h.x + r + (r + 3) * Math.cos(a),
            h.y + 18 + 22 * Math.sin(a),
          );
        }
        dot(g, "#c3cceb", h.x - 5, h.y + h.h, h.w + 10, 2);
        dot(g, "#3b4262", h.x - 5, h.y + h.h + 2, h.w + 10, 1);
      }
      s.insides = s.holes.map((h, i) => [
        inside(h, ["#0a1130", "#16224e", "#2a3c74"], i),
        inside(h, [bells[i].lit[0], bells[i].lit[1], "#ffffff"], -1),
      ]);
    };
    // La hauteur du haut de l’arche, colonne par colonne
    const archTop = (h, x, more = 0) => {
      const r = h.w / 2 + more,
        u = (x + 0.5 - h.w / 2) / r;
      return Math.round(18 - (18 + more * 0.3) * Math.sqrt(Math.max(0, 1 - u * u)));
    };
    function inside(h, colors, sky) {
      const canvas = sheetOf(h.w, h.h),
        g = canvas.getContext("2d");
      ramp(g, 0, 0, h.w, h.h, colors);
      const rand = seeded(40 + sky);
      if (sky >= 0)
        for (let i = 0; i < 16; i++) dot(g, i % 3 ? "#8ea6de" : "#ffffff", rand() * h.w, rand() * h.h * 0.8);
      else
        for (let i = 0; i < 14; i++) {
          // Des rayons autour de la cloche qui sonne
          const a = (i * Math.PI) / 7;
          for (let r = 28; r < 72; r++)
            if (speck(Math.round(r * Math.cos(a) * 9), r) > (r - 24) / 60)
              dot(g, "#ffffff", h.w / 2 + r * Math.cos(a), h.h / 2 + r * Math.sin(a), 1, 1);
        }
      g.globalCompositeOperation = "destination-out";
      for (let x = 0; x < h.w; x++) g.fillRect(x, 0, 1, archTop(h, x));
      g.globalCompositeOperation = "source-over";
      return canvas;
    }
    s.paint = () => {
      const { g } = s;
      g.drawImage(s.wall, 0, 0);
      s.holes.forEach((h, i) => {
        const age = s.now - s.rung[i],
          lit = age >= 0 && age < 300;
        g.drawImage(s.insides[i][0], h.x, h.y);
        if (lit) g.drawImage(s.insides[i][1], h.x, h.y);
        const swing = s.still || age < 0 || age > 1700 ? 0 : 4.4 * Math.sin(age / 95) * Math.exp(-age / 520),
          x = h.x + Math.round(h.w / 2),
          y = h.y + 9;
        dot(g, "#6b4a38", h.x + 6, y, h.w - 12, 4);
        dot(g, "#a07452", h.x + 6, y, h.w - 12, 1);
        dot(g, "#3a2822", h.x + 6, y + 4, h.w - 12, 1);
        g.drawImage(bellLook(i, cap(Math.round(swing), -bellTurns, bellTurns)), x - 28, y + 1);
        // Les ondes du son
        if (!s.still && age > 40 && age < 620)
          for (const k of [0, 1]) {
            const r = 21 + (age - 40 - k * 120) / 17;
            if (r < 22 || r > 44) continue;
            for (const side of [-1, 1])
              for (let a = -0.5; a <= 0.5; a += 1.3 / r) {
                const px = x + side * r * Math.cos(a),
                  py = y + 23 + r * 0.8 * Math.sin(a);
                if (px > h.x && px < h.x + h.w && py < h.y + h.h) dot(g, lit ? "#ffffff" : bells[i].css, px, py);
              }
          }
      });
    };
    s.ring = (i) => {
      s.rung[i] = s.now;
    };
    return s;
  }
  // Les quatre vraies touches, posées sur les niches.
  function bellKeys(s) {
    const pad = document.createElement("div");
    pad.className = "rx-pads";
    pad.innerHTML = bells.map((b, i) => `<button type="button" data-i="${i}" aria-label="${b.say}"></button>`).join("");
    s.box.append(pad);
    const place = () =>
      $$("button", pad).forEach((b, i) => {
        const h = s.holes[i];
        b.style.cssText = `left:${((h.x - 4) / s.W) * 100}%;top:${((h.y - 5) / s.H) * 100}%;width:${((h.w + 8) / s.W) * 100}%;height:${((h.h + 8) / s.H) * 100}%`;
      });
    const build = s.build;
    s.build = () => {
      build();
      place();
    };
    return pad;
  }
  const keptBells = (n, size) =>
    n ? `${n} cloche${n > 1 ? "s" : ""} retenue${n > 1 ? "s" : ""} sur ${size}` : "Aucune cloche retenue";
  addKind("melody", {
    group: "Réflexes et mémoire",
    name: "Suite royale",
    glyph: "melody",
    extra: 40,
    auto: true,
    rule: "Écoute et regarde les cloches, puis rejoue-les dans le même ordre. À chaque réussite, la suite s’allonge. Une seule fausse note et c’est perdu.",
    tip: (q) => `Rejoue la suite, jusqu’à ${cap(Math.round(q.data?.length) || 5, 4, 8)} cloches.`,
    mount(host, q, t) {
      const suite = makeSuite(q, t.rand),
        s = belfry(host),
        pad = bellKeys(s),
        beads = document.createElement("div"),
        back = pauseWatch();
      draws.set(q, suite);
      t.scene = s;
      s.still = t.calm;
      beads.className = "rx-beads";
      beads.innerHTML = suite.map(() => "<i></i>").join("");
      host.append(beads);
      let size = suite.length > 5 ? 3 : 2,
        phase = "wait",
        at = 900,
        heard = 0,
        typed = 0,
        pace = 520,
        typedFrom = 0,
        kept = 0;
      t.fault = null;
      const count = (n, tone) =>
        $$("i", beads).forEach((b, i) => {
          b.className = (i < size ? "in " : "") + (i < n ? "on " + tone : "");
        });
      const listen = (delay) => {
        phase = "listen";
        heard = 0;
        typed = 0;
        at = t.time + delay;
        // Le rythme s’accélère à mesure que la suite s’allonge.
        pace = Math.max(330, 540 - size * 30);
        pad.classList.remove("on");
        s.say("Écoute…");
        count(0, "");
      };
      s.fit();
      s.say("Écoute…");
      count(0, "");
      bringUp(t, s.box);
      t.frame(() => {
        s.now = t.time;
        if (back() && phase === "listen") listen(700);
        if (phase === "wait" && t.time >= at) listen(0);
        if (phase === "listen" && t.time >= at) {
          if (heard < size) {
            s.ring(suite[heard]);
            ringBell(t, suite[heard]);
            count(++heard, "");
            at = t.time + pace;
          } else {
            phase = "play";
            typedFrom = t.time;
            s.say("À toi !", "gold");
            count(0, "");
            pad.classList.add("on");
          }
        }
        s.paint();
      });
      const press = (i) => {
        if (!t.live()) return;
        // Pendant l’écoute, toucher une cloche ne coûte rien.
        if (phase !== "play") return;
        s.now = t.time;
        s.ring(i);
        if (i !== suite[typed]) {
          phase = "over";
          t.fault = typed;
          t.value = kept;
          s.say("Fausse note", "bad");
          t.note(-9, { base: 220, length: 0.45, type: "sawtooth", level: 0.06 });
          pad.classList.remove("on");
          t.after(520, () => t.submit(kept));
          return;
        }
        ringBell(t, i);
        count(++typed, "gold");
        t.set(kept, true);
        if (typed < size) return;
        kept = size;
        const brisk = cap(1 - ((t.time - typedFrom) / size - 350) / 900);
        if (size === suite.length) {
          phase = "over";
          t.bonus = Math.round(150 + 350 * brisk);
          s.say("Suite complète !", "good");
          pad.classList.remove("on");
          t.after(620, () => t.submit(kept));
          return;
        }
        size++;
        phase = "pause";
        pad.classList.remove("on");
        s.say(pickOne(["Bravo !", "Parfait !", "Quelle oreille !", "Encore une de plus"], t.rand), "good");
        t.after(780, () => listen(260));
      };
      pad.onpointerdown = (e) => {
        const b = e.target.closest("button");
        if (b) press(+b.dataset.i);
      };
      // Au clavier, un clic arrive sans doigt (detail vaut 0).
      pad.onclick = (e) => {
        const b = e.target.closest("button");
        if (b && !e.detail) press(+b.dataset.i);
      };
      listenKeys(t, (e) => {
        if (!/^[1-4]$/.test(e.key) || e.repeat) return false;
        press(+e.key - 1);
        return true;
      });
    },
    win: (q, value) => typeof value === "number" && value >= bellSuite(q).length,
    solve: (q) => bellSuite(q).length,
    miss: (q) => bellSuite(q).length - 2,
    given: (q, value) =>
      value === null || value === undefined ? "Aucune réponse" : keptBells(value, bellSuite(q).length),
    expected: (q) =>
      bellSuite(q)
        .map((i) => bells[i].name)
        .join(", "),
    // La bonne suite est rejouée, cloche après cloche.
    reveal(q, value, win, t) {
      const host = $("#response .kind"),
        suite = bellSuite(q),
        fault = t?.host === host ? t.fault : null;
      host.replaceChildren();
      const s = belfry(host),
        row = document.createElement("div");
      row.className = "rx-suite";
      row.innerHTML = suite
        .map(
          (i, k) => `<i style="--c:${bells[i].css}"${!win && k === fault ? ' class="slip"' : ""}>${signSvg(i, 22)}</i>`,
        )
        .join("");
      host.append(row);
      s.still = true;
      s.fit();
      s.say(win ? "Suite complète !" : "La bonne suite", win ? "good" : "");
      if (win) return;
      const tiles = $$("i", row),
        pace = 380,
        whole = 900 + suite.length * pace + 400;
      let heard = 0;
      s.still = false;
      replayIn(
        s.box,
        whole,
        (u) => {
          if (u === 1) return tiles.forEach((tile) => tile.classList.add("on"));
          s.now = u * whole;
          while (heard < suite.length && s.now >= 900 + heard * pace) {
            s.ring(suite[heard]);
            ringBell(t || { note: (step, more) => chime([step], more) }, suite[heard]);
            tiles[heard++].classList.add("on");
          }
          s.paint();
        },
        () => {
          s.still = true;
          s.paint();
        },
      );
    },
    check: (q) =>
      Number.isInteger(q.data?.length) && q.data.length >= 4 && q.data.length <= 8
        ? ""
        : "Choisis une suite de 4 à 8 cloches.",
    demo: (rand) => ({
      text: pickOne(
        [
          "Rejoue la suite des cloches du château.",
          "Les cloches de Dasteorguaska sonnent. Sauras-tu les imiter ?",
          "Retiens la mélodie du clocher.",
          "Le sonneur du roi te lance un défi : répète après lui.",
        ],
        rand,
      ),
      info: pickOne(
        [
          "Big Ben est le surnom de la grande cloche de Londres, pas celui de la tour.",
          "La pièce qui frappe l’intérieur d’une cloche s’appelle le battant.",
          "Emmanuel, le grand bourdon de Notre-Dame de Paris, pèse environ treize tonnes.",
          "Plus une cloche est grosse, plus sa note est grave.",
          "Un instrument fait de nombreuses cloches accordées s’appelle un carillon.",
          "Les cloches sont en bronze, un mélange de cuivre et d’étain.",
        ],
        rand,
      ),
      data: { length: pickOne([4, 5, 5, 6, 6, 7, 8], rand) },
    }),
  });

  /* ---- Le tambour ---- */
  let piboFace;
  // Le portrait officiel de Pibo, 32 × 30 pixels. Le jeu tourne sans lui en attendant qu’il arrive.
  function piboAt(g, x, y) {
    if (!piboFace) {
      piboFace = new Image();
      piboFace.src = "/media/obaytar-46-peepo.webp";
    }
    if (piboFace.complete && piboFace.naturalWidth) g.drawImage(piboFace, Math.round(x - 16), Math.round(y), 32, 30);
  }
  const beatOf = (q) => [680, 600, 540][levelOf(q) - 1];
  const near = 160;
  // Le motif : des temps tirés au sort, notés en fractions de temps. Jamais deux silences de suite.
  function drumLine(q, rand) {
    const level = levelOf(q),
      beats = level === 1 ? 4 : 8,
      cells = [
        [[0], [0], [0, 0.5], [0.5]],
        [[0], [0, 0.5], [0, 0.5], [0.5], []],
        [[0], [0, 0.5], [0, 0.5], [0.5], [0.5], []],
      ][level - 1],
      [low, high] = [
        [4, 6],
        [8, 11],
        [9, 12],
      ][level - 1];
    let hits = [0, 1, 2, 2.5, 3];
    for (let guard = 0; guard < 80; guard++) {
      const line = [];
      let silent = false;
      for (let b = 0; b < beats; b++) {
        let cell = b ? pickOne(cells, rand) : pickOne([[0], [0, 0.5]], rand);
        if (silent && !cell.length) cell = [0];
        silent = !cell.length;
        line.push(...cell.map((part) => b + part));
      }
      const mixed = line.some((x) => x % 1) && line.some((x, i) => i && x - line[i - 1] >= 1);
      if (line.length >= low && line.length <= high && mixed) {
        hits = line;
        break;
      }
    }
    return { hits, beats };
  }
  const drumPlan = (q) => drawn(q, (rand) => drumLine(q, rand));
  // À chaque frappe du motif, la plus proche frappe du joueur, si elle tombe à moins de 160 ms.
  function judge(hits, taps, beat) {
    const free = taps.map((v, i) => ({ v, i }));
    return hits.map((h) => {
      let best = null;
      for (const tap of free) {
        const gap = (tap.v - h) * beat;
        if (!tap.used && Math.abs(gap) <= near && (!best || Math.abs(gap) < Math.abs(best.gap))) best = { tap, gap };
      }
      if (!best) return null;
      best.tap.used = true;
      return { at: best.tap.i, gap: best.gap };
    });
  }
  function boom(t, soft = 1) {
    t.note(0, { base: 132, length: 0.24, level: 0.2 * soft, type: "sine" });
    t.note(0, { base: 205, length: 0.1, level: 0.1 * soft });
    t.note(0, { base: 820, length: 0.03, level: 0.03 * soft, type: "square" });
  }
  const tock = (t, strong) => t.note(0, { base: strong ? 1560 : 1170, length: 0.05, level: 0.035, type: "square" });
  const folk = [
    ["#c65b52", "#f0c39a"],
    ["#4d78c4", "#d99e74"],
    ["#d9a441", "#8a5a3c"],
    ["#5f9a5b", "#f2cfa8"],
    ["#8a62b4", "#a8714c"],
    ["#d8d3c6", "#e6b287"],
  ];
  function courtyard(host, q) {
    const s = stage(host, 158, { hold: true }),
      tune = drumPlan(q);
    s.box.classList.add("drum");
    Object.assign(s, {
      tune,
      v: -99,
      beatNow: -1,
      struck: [-9999, -9999],
      now: 0,
      arm: 0,
      marks: [],
      taps: [],
      veiled: false,
      sparks: [],
    });
    s.build = () => {
      const { W, H } = s,
        back = (s.back = sheetOf(W, H)),
        g = back.getContext("2d"),
        rand = seeded(31);
      ramp(g, 0, 0, W, 70, ["#121240", "#241c54", "#3f2a6a", "#6a3a78", "#9a4f7c"]);
      for (let i = 0; i < 26; i++) dot(g, i % 3 ? "#9d93d6" : "#ffffff", rand() * W, rand() * 30);
      // Le mur du château
      dot(g, "#5d4f7e", 0, 58, W, 62);
      for (let x = -4; x < W; x += 16) {
        dot(g, "#5d4f7e", x, 50, 10, 9);
        dot(g, "#8273a6", x, 50, 10, 1);
      }
      for (let y = 60; y < 118; y += 7)
        for (let x = -((y / 7) % 2) * 6; x < W; ) {
          const w = 9 + Math.floor(rand() * 8);
          dot(g, pickOne(["#675889", "#5a4c7b", "#6f6093", "#534672"], rand), x + 1, y + 1, w - 1, 6);
          dot(g, "#7b6b9f", x + 1, y + 1, w - 1, 1);
          x += w;
        }
      // Deux tours et la grande porte
      for (const x of [13, W - 14]) tower(g, x, 120, 26, 84, lands.soir, { roof: 0, open: false });
      const mid = Math.round(W / 2);
      dot(g, "#3a2f57", mid - 24, 74, 48, 46);
      round(g, "#3a2f57", mid - 0.5, 76, 24, 13);
      dot(g, "#211a38", mid - 20, 76, 40, 44);
      round(g, "#211a38", mid - 0.5, 78, 20, 10);
      // Les étendards
      for (const x of [mid - 46, mid + 35]) {
        dot(g, "#3a2c4e", x - 1, 64, 13, 2);
        for (let j = 0; j < 30; j++) {
          const cut = Math.max(0, j - 24);
          dot(g, "#3f66c0", x, 66 + j, 11, 1);
          dot(g, "#ffd46b", x, 66 + j, 1, 1);
          dot(g, "#ffd46b", x + 10, 66 + j, 1, 1);
          if (cut) dot(g, "#5a4c7b", x + 5 - cut, 66 + j, cut * 2, 1);
        }
        stamp(g, 0, x + 5, 78, "#ffd46b");
      }
      // Le pavé
      ramp(g, 0, 118, W, H - 118, ["#4a3f66", "#5f5078", "#6f5d86"]);
      for (let y = 119, k = 0; y < H; y += 4 + k, k++)
        for (let x = -rand() * 12; x < W; x += 14 + k * 4) {
          dot(g, "#3f3558", x, y, 1, 4 + k);
          dot(g, "#3f3558", x, y + 4 + k, 14 + k * 4, 1);
        }
    };
    // Un os, un avant-bras et une mailloche : trois longueurs fixes.
    function armOf(g, side, u) {
      const mid = s.W / 2,
        x = mid + side * 13,
        y = 92,
        hx = mid + side * mix(22, 17, u),
        hy = mix(91, 104, u),
        [ex, ey, fx, fy] = reach(x, y, hx, hy, 9, 9, -side),
        a = mix(-1.64, 0.42, u),
        tx = fx - side * 15 * Math.cos(a),
        ty = fy + 15 * Math.sin(a);
      for (const [c, w] of [
        ["#14171b", 6],
        ["#3f5435", 4],
      ]) {
        line(g, c, x, y, ex, ey, w);
        line(g, c, ex, ey, fx, fy, w);
      }
      line(g, "#e2b64a", mix(ex, fx, 0.75), mix(ey, fy, 0.75), mix(ex, fx, 0.85), mix(ey, fy, 0.85), 4);
      line(g, "#3a2418", fx, fy, tx, ty, 3);
      line(g, "#e8bf83", fx, fy, tx, ty, 1);
      round(g, "#14171b", fx, fy, 3, 3);
      round(g, "#57c256", fx, fy, 2, 2);
      round(g, "#4b2a28", tx, ty, 3.5, 3);
      round(g, "#fff3df", tx, ty, 2.5, 2);
    }
    s.place = (v) => 13 + ((v + 0.45) / (tune.beats + 0.4)) * (s.W - 26);
    s.paint = () => {
      const { g, W } = s,
        mid = Math.round(W / 2),
        time = s.now;
      g.drawImage(s.back, 0, 0);
      // Les torches
      for (const x of [mid - 30, mid + 29]) {
        const f = s.still ? 1 : 1 + 0.16 * Math.sin(time / 70 + x) + 0.1 * Math.sin(time / 31);
        glow(g, "#ffb04d", x, 76, Math.round(13 * f), 0.5);
        dot(g, "#3a2418", x - 1, 80, 3, 9);
        round(g, "#ff8a3d", x, 77, 2.4, 3.6 * f);
        round(g, "#ffd46b", x, 78, 1.5, 2.2 * f);
      }
      // La foule bat la mesure
      const beat = s.beatNow >= 0 && !s.still ? Math.max(0, 1 - (s.v - Math.floor(s.v)) * 3) : 0;
      for (let i = 0; i < Math.ceil(W / 2 / 13); i++)
        for (const side of [-1, 1]) {
          const x = mid + side * (48 + i * 12);
          if (x < -6 || x > W + 6) continue;
          const [coat, skin] = folk[(i * 2 + (side > 0 ? 1 : 0)) % 6],
            y = 112 + (i % 2) * 4 - Math.round(beat * (((i + Math.floor(s.v)) % 2) + 1));
          round(g, "#221a36", x, y, 5, 5.5);
          round(g, skin, x, y, 4, 4.5);
          dot(g, coat, x - 4, y - 4, 9, 3);
          dot(g, "#ffffff55", x - 3, y - 4, 4, 1);
          dot(g, "#221a36", x - 2, y, 1, 2);
          dot(g, "#221a36", x + 2, y, 1, 2);
          dot(g, "#221a36", x - 6, y + 5, 13, 11);
          dot(g, coat, x - 5, y + 6, 11, 10);
        }
      piboAt(g, mid, 66 - Math.round(beat * 1.4));
      // Le tambour
      const since = time - Math.max(...s.struck),
        dip = since >= 0 && since < 110 ? 1 : 0,
        top = 113,
        foot = 145;
      round(g, "#1c153078", mid, foot + 4, 47, 6);
      for (let x = -40; x <= 40; x++) {
        const edge = Math.sqrt(1 - (x / 40.5) ** 2),
          y1 = top + Math.round(9 * edge),
          y2 = foot + Math.round(8 * edge) - 4,
          u = (x + 40) / 80;
        dot(g, u < 0.24 ? "#7fa9f2" : u < 0.68 ? "#4c78d2" : "#2f4f9e", mid + x, top, 1, y2 - top);
        for (const [y, tones] of [
          [y1, ["#fff0b4", "#e2b64a", "#a5742a"]],
          [y2, ["#fff0b4", "#e2b64a", "#a5742a"]],
        ])
          dot(g, tones[u < 0.24 ? 0 : u < 0.68 ? 1 : 2], mid + x, y - 1, 1, 4);
      }
      for (let k = -3; k < 3; k++) {
        const a = mid + k * 13,
          fall = (x) => Math.round(9 * Math.sqrt(1 - ((x - mid) / 40.5) ** 2));
        line(g, "#f6ead0", a, top + fall(a) + 3, a + 6, foot + fall(a + 6) - 6);
        line(g, "#f6ead0", a + 6, foot + fall(a + 6) - 6, a + 13, top + fall(a + 13) + 3);
      }
      stamp(g, 0, mid + 1, 135, "#243c78");
      stamp(g, 0, mid, 134, "#ffd46b");
      round(g, "#7c551f", mid, top, 41, 10);
      round(g, "#f2c868", mid, top - 1, 41, 9.5);
      round(g, "#b9a184", mid, top, 37, 7.6);
      round(g, dip ? "#fffdf2" : "#efe0c4", mid, top + 0.5 + dip, 36 - dip, 6.6 - dip);
      round(g, dip ? "#ffffff" : "#f8eed8", mid - 6, top - 1 + dip, 22, 3);
      // Les ondes sur la peau
      if (since >= 0 && since < 330 && !s.still)
        for (const k of [0, 1]) {
          const r = (since - k * 90) / 7.5;
          if (r > 4 && r < 34) round(g, "#d9b77a", mid, top + 1, r, r / 5.5, 0.93);
        }
      for (const i of [0, 1]) {
        const age = time - s.struck[i],
          u = age < 0 ? cap(1 + age / 70) : age < 50 ? 1 : cap(1 - (age - 50) / 190);
        armOf(g, i ? 1 : -1, s.struck[i] === -9999 ? 0 : u * u * (3 - 2 * u));
      }
      for (const p of s.sparks) {
        const u = (time - p.born) / 520;
        if (u < 0 || u > 1) continue;
        dot(
          g,
          u < 0.5 ? "#fff6d0" : "#ffd46b",
          mid + p.x * (0.3 + u),
          top - 4 - p.y * u + 26 * u * u,
          u < 0.6 ? 2 : 1,
          u < 0.6 ? 2 : 1,
        );
      }
      rail(g);
    };
    // La piste : les repères attendent le curseur.
    function rail(g) {
      const { W } = s,
        y = 21;
      dot(g, "#080b16", 4, 5, W - 8, 32);
      dot(g, "#e2b64a", 4, 5, W - 8, 1);
      dot(g, "#8a6a2c", 4, 36, W - 8, 1);
      dot(g, "#e2b64a", 4, 5, 1, 32);
      dot(g, "#8a6a2c", W - 5, 5, 1, 32);
      for (let b = 0; b <= tune.beats; b++) {
        const x = s.place(b);
        if (b < tune.beats) dot(g, b % 4 ? "#3d4a72" : "#7f95d0", x, y - 9, 1, 19);
        if (b < tune.beats) dot(g, "#242c48", s.place(b + 0.5), y - 4, 1, 9);
      }
      dot(g, "#56658f", 8, y, W - 16, 1);
      const size = tune.beats > 4 ? 4 : 5;
      tune.hits.forEach((h, i) => {
        const x = Math.round(s.place(h)),
          state = s.marks[i],
          age = s.now - (state?.born ?? -9999);
        if (s.veiled && !state) return;
        const [ring, heart] =
          state?.kind === "good"
            ? ["#a1f0c1", "#2c8a5c"]
            : state?.kind === "bad"
              ? ["#ff9f95", "#3a1418"]
              : state?.kind === "heard"
                ? ["#fff0b4", "#e2b64a"]
                : ["#aecbff", "#1c2c58"];
        if (age < 220 && !s.still) round(g, ring, x, y, size + age / 40, size + age / 40, 0.86);
        round(g, "#080b16", x, y, size + 1);
        round(g, ring, x, y, size);
        round(g, heart, x, y, size - 1.5);
        if (state?.kind === "bad") {
          line(g, "#ff9f95", x - 2, y - 2, x + 2, y + 2);
          line(g, "#ff9f95", x - 2, y + 2, x + 2, y - 2);
        } else if (state) dot(g, "#ffffff", x - 2, y - 2, 2, 2);
      });
      // Les frappes du joueur, sous la ligne
      for (const v of s.taps) {
        const x = Math.round(s.place(v));
        if (x < 6 || x > W - 7) continue;
        dot(g, "#ffffff", x, y + 9, 1, 4);
        dot(g, "#ffffff", x - 1, y + 11, 3, 2);
      }
      if (s.v > -0.45 && s.v < tune.beats) {
        const x = Math.round(s.place(s.v));
        dot(g, "#ffd46b55", x - 1, 7, 3, 29);
        dot(g, "#ffe9a8", x, 7, 1, 29);
        dot(g, "#ffd46b", x - 2, 6, 5, 2);
        dot(g, "#ffd46b", x - 1, 8, 3, 1);
      }
    }
    s.strike = (when = s.now) => {
      s.struck[(s.arm = 1 - s.arm)] = when;
    };
    return s;
  }
  addKind("rhythm", {
    group: "Réflexes et mémoire",
    name: "Le tambour",
    glyph: "rhythm",
    extra: 20,
    auto: true,
    rule: "Pibo joue un rythme sur son tambour. Après quatre temps, c’est à toi : tape sur le tambour chaque fois que le curseur passe sur un repère. Il faut 70 % de frappes justes. Au niveau 3, les repères disparaissent.",
    tip: (q) =>
      levelOf(q) === 3 ? "Écoute bien : les repères vont disparaître." : "Écoute, puis tape le même rythme.",
    mount(host, q, t) {
      draws.set(q, drumLine(q, t.rand));
      const s = courtyard(host, q),
        { hits, beats } = s.tune,
        beat = beatOf(q),
        taps = s.taps,
        back = pauseWatch(),
        // Quatre temps pour se mettre dedans, le motif, quatre temps, puis le joueur.
        own = 8 + beats;
      let v = -1.1,
        stop = null,
        ticked = -1,
        heard = 0,
        lastFrame = performance.now(),
        done = false;
      s.still = t.calm;
      t.scene = s;
      s.fit();
      s.say("Écoute…");
      bringUp(t, s.box);
      t.frame((dt) => {
        lastFrame = performance.now();
        // Après une pause, trois temps de métronome avant de reprendre au même endroit.
        if (back() && v > 0 && !done) {
          stop = Math.max(stop ?? 0, v);
          v -= 3;
          ticked = Math.floor(v);
        }
        v += dt / beat;
        if (stop !== null && v >= stop) stop = null;
        const ghost = stop !== null;
        s.now = t.time;
        const whole = Math.floor(v);
        if (whole > ticked && whole >= 0 && whole < own + beats) {
          ticked = whole;
          const inBar =
            whole < 4 ? whole : whole < 4 + beats ? whole - 4 : whole < own ? whole - 4 - beats : whole - own;
          tock(t, inBar % 4 === 0);
          if (ghost) s.say("On reprend…", "gold");
          else if (whole < 4) s.say("Écoute…");
          else if (whole < 4 + beats) s.say(whole < 6 ? "Écoute…" : "");
          else if (whole < own)
            s.say(["À toi dans 4", "À toi dans 3", "À toi dans 2", "À toi dans 1"][whole - 4 - beats], "gold");
          else s.say(whole < own + 1 ? "À toi !" : "", "gold");
        }
        s.beatNow = whole;
        // Pibo joue : la mailloche descend un peu avant, elle touche la peau pile sur la note.
        while (!ghost && heard < hits.length && v >= 4 + hits[heard] - 70 / beat) {
          const at = t.time + (4 + hits[heard] - v) * beat;
          s.strike(at);
          const mark = { kind: "heard", born: at },
            i = heard++;
          t.after(Math.max(0, at - t.time - 8), () => {
            boom(t);
            s.marks[i] = mark;
          });
        }
        s.v = v < 4 + beats + 0.2 ? v - 4 : v - own;
        if (v > own - 1.5 && heard && !s.turned) {
          s.turned = true;
          s.marks = [];
          s.veiled = levelOf(q) === 3;
        }
        if (v > own && !ghost) {
          const now = v - own;
          hits.forEach((h, i) => {
            if (!s.marks[i] && (now - h) * beat > near) s.marks[i] = { kind: "bad", born: -9999 };
          });
          if (!done && (v - own - beats) * beat > 120) {
            done = true;
            finishDrum();
          }
        }
        s.paint();
      });
      function finishDrum() {
        const matched = judge(hits, taps, beat),
          good = matched.filter(Boolean),
          score = Math.round((100 * good.length) / Math.max(hits.length, taps.length)),
          drift = good.reduce((sum, m) => sum + Math.abs(m.gap), 0) / (good.length || 1);
        // Plus les frappes sont proches du temps juste, plus le bonus est grand.
        t.bonus = Math.round(500 * cap(1 - (drift - 25) / 110) * (score / 100));
        s.say(score >= 70 ? "Quel rythme !" : "Presque…", score >= 70 ? "good" : "bad");
        t.after(700, () => t.submit(score));
      }
      const hit = (stamped) => {
        if (!t.live() || done) return;
        // L’heure exacte du doigt, pas celle de l’image suivante.
        const late = cap(performance.now() - lastFrame, 0, 50),
          delay = stamped ? cap(performance.now() - stamped, 0, 60) : 0,
          at = v + (late - delay) / beat - own;
        s.now = t.time;
        s.strike();
        s.struck[s.arm] = t.time;
        if (at * beat < -near || stop !== null) return boom(t, 0.35);
        boom(t);
        taps.push(at);
        t.set(0, false);
        const matched = judge(hits, taps, beat);
        let right = false;
        matched.forEach((m, i) => {
          if (!m || s.marks[i]?.kind === "good") return;
          s.marks[i] = { kind: "good", born: t.time };
          right = true;
        });
        if (right && !t.calm)
          for (let i = 0; i < 7; i++)
            s.sparks.push({ born: t.time, x: -30 + i * 10 + (i % 2) * 4, y: 24 + ((i * 7) % 5) * 5 });
        while (s.sparks.length > 60) s.sparks.shift();
      };
      const button = document.createElement("button");
      button.type = "button";
      button.className = "rx-drum";
      button.dataset.hold = "";
      button.setAttribute("aria-label", "Taper sur le tambour");
      s.box.append(button);
      button.onpointerdown = (e) => hit(e.timeStamp);
      button.onclick = (e) => !e.detail && hit(0);
      strikeKeys(t, button, (e) => hit(e.timeStamp));
    },
    win: (q, value) => typeof value === "number" && value >= 70,
    solve: () => 100,
    miss: () => 45,
    given: (q, value) => (value === null || value === undefined ? "Aucune réponse" : `${value} % de frappes justes`),
    expected(q) {
      const all = drumPlan(q).hits.length;
      return `${Math.ceil(all * 0.7)} frappes justes sur ${all}`;
    },
    // La correction garde tes frappes sous la ligne et rejoue le bon rythme.
    reveal(q, value, win, t) {
      const host = $("#response .kind"),
        beat = beatOf(q),
        mine = t?.host === host ? (t.scene?.taps ?? []) : [];
      host.replaceChildren();
      const s = courtyard(host, q),
        { hits, beats } = s.tune,
        note = document.createElement("p");
      s.taps = mine;
      s.still = true;
      const settle = () => {
        s.v = -9;
        s.beatNow = -1;
        const matched = judge(hits, mine, beat);
        s.marks = hits.map((_, i) => ({
          kind: win && !mine.length ? "good" : matched[i] ? "good" : "bad",
          born: -9999,
        }));
        s.struck = [-9999, -9999];
        s.paint();
      };
      s.fit();
      settle();
      s.say(win ? "Quel rythme !" : "Le bon rythme", win ? "good" : "");
      note.className = "rx-note";
      note.textContent = mine.length ? "En vert, tes frappes justes." : "Il fallait taper sur chaque repère.";
      host.append(note);
      if (win) return;
      const whole = 900 + (beats + 0.5) * beat,
        bell = t || { note: (step, more) => chime([step], more) };
      let heard = 0;
      replayIn(
        s.box,
        whole,
        (u) => {
          if (u === 1) return;
          const now = u * whole;
          if (now < 500) return;
          if (s.still) {
            s.still = false;
            s.marks = [];
          }
          s.now = now;
          s.v = (now - 900) / beat;
          s.beatNow = Math.floor(s.v);
          while (heard < hits.length && s.v >= hits[heard]) {
            s.strike(now);
            boom(bell, 0.8);
            s.marks[heard++] = { kind: "heard", born: now };
          }
          s.paint();
        },
        () => {
          s.still = true;
          settle();
        },
      );
    },
    check: badLevel,
    demo: (rand) => ({
      text: pickOne(
        [
          "Joue le même rythme que Pibo.",
          "Le tambour de la garde t’attend. Reproduis son rythme.",
          "Garde la cadence du défilé royal.",
          "Écoute le tambour du château, puis réponds-lui.",
          "Pibo frappe, la cour écoute. À toi de faire pareil.",
          "La garde marche au pas. Donne-lui le bon rythme.",
        ],
        rand,
      ),
      info: pickOne(
        [
          "À 60 battements par minute, il y a un battement par seconde.",
          "Dans une mesure à quatre temps, on compte\u00a0: un, deux, trois, quatre.",
          "Une croche dure deux fois moins longtemps qu’une noire.",
          "Autrefois, les tambours transmettaient les ordres aux soldats dans le bruit des batailles.",
          "Le métronome bat la mesure pour aider les musiciens à garder le tempo.",
          "Les deux baguettes à bout rond d’un gros tambour s’appellent des mailloches.",
          "Un silence fait partie de la musique\u00a0: il se compte comme une note.",
        ],
        rand,
      ),
      data: { level: between(rand, 1, 3) },
    }),
  });

  /* ---- Le labyrinthe ---- */
  const ways = { up: [0, -1, 1, 4], right: [1, 0, 2, 8], down: [0, 1, 4, 1], left: [-1, 0, 8, 2] };
  const back4 = { up: "down", down: "up", left: "right", right: "left" };
  const mazeSizes = [
    { cols: 7, rows: 5, path: 17, wall: 8, time: 40, coins: 3 },
    { cols: 9, rows: 7, path: 13, wall: 6, time: 50, coins: 4 },
    { cols: 11, rows: 8, path: 11, wall: 5, time: 60, coins: 5 },
  ];
  // On creuse au hasard à partir du départ : chaque case est atteinte, la sortie aussi.
  function digMaze(q, rand) {
    const level = levelOf(q),
      size = mazeSizes[level - 1],
      { cols, rows } = size,
      open = new Uint8Array(cols * rows),
      at = (x, y) => y * cols + x,
      start = at(0, rows - 1),
      trail = [start],
      seen = new Set(trail);
    const steps = (cell) =>
      Object.entries(ways)
        .map(([name, [dx, dy, bit, other]]) => ({
          name,
          x: (cell % cols) + dx,
          y: Math.floor(cell / cols) + dy,
          bit,
          other,
        }))
        .filter((s) => s.x >= 0 && s.y >= 0 && s.x < cols && s.y < rows)
        .map((s) => ({ ...s, cell: at(s.x, s.y) }));
    while (trail.length) {
      const here = trail.at(-1),
        free = steps(here).filter((s) => !seen.has(s.cell));
      if (!free.length) {
        trail.pop();
        continue;
      }
      const next = pickOne(free, rand);
      open[here] |= next.bit;
      open[next.cell] |= next.other;
      seen.add(next.cell);
      trail.push(next.cell);
    }
    // Quelques haies percées : il y a parfois deux chemins.
    for (let i = 0; i < [2, 2, 1][level - 1]; i++) {
      const cell = Math.floor(rand() * cols * rows),
        shut = steps(cell).filter((s) => !(open[cell] & s.bit));
      if (!shut.length) continue;
      const next = pickOne(shut, rand);
      open[cell] |= next.bit;
      open[next.cell] |= next.other;
    }
    const from = new Map([[start, null]]),
      line = [start];
    for (const cell of line)
      for (const s of steps(cell))
        if (open[cell] & s.bit && !from.has(s.cell)) {
          from.set(s.cell, cell);
          line.push(s.cell);
        }
    const road = (cell) => {
      const list = [];
      for (let c = cell; c !== null; c = from.get(c)) list.unshift(c);
      return list;
    };
    // La porte s’ouvre en haut, là où le chemin est long, mais jamais sous les compteurs des coins.
    const exit = Array.from({ length: cols - 4 }, (_, x) => at(x + 2, 0)).sort(
        (a, b) => road(b).length - road(a).length,
      )[Math.floor(rand() * 2)],
      path = road(exit),
      dead = drawLots(
        line.filter((c) => c !== start && c !== exit && [1, 2, 4, 8].includes(open[c])),
        rand,
      ),
      plain = drawLots(
        line.filter((c) => c !== start && c !== exit && !dead.includes(c)),
        rand,
      );
    return {
      ...size,
      level,
      open,
      start,
      exit,
      road: path,
      coins: [...dead, ...plain].slice(0, size.coins),
      seed: Math.floor(rand() * 1e9),
    };
  }
  const mazePlan = (q) => drawn(q, (rand) => digMaze(q, rand));
  const gardens = [
    {
      top: ["#8bd35f", "#62b04a", "#418a3c"],
      side: ["#2f6d34", "#1f4f2b"],
      sand: ["#f0dcae", "#e0c48c", "#c9a86c"],
      shade: "#a98a5a",
      petal: ["#ffffff", "#ff8a80", "#ffd46b"],
      stone: 0,
    },
    {
      top: ["#e0a050", "#bd7a3a", "#8f5630"],
      side: ["#6d3c28", "#4c2820"],
      sand: ["#ecd3c0", "#d8b6a4", "#bd9488"],
      shade: "#927068",
      petal: ["#ffe9a8", "#d9554f", "#fff3df"],
      stone: 1,
    },
    {
      top: ["#5c9a86", "#3f7a70", "#2a5a58"],
      side: ["#1d4246", "#122e36"],
      sand: ["#ffe2a0", "#eec67c", "#c99a5a"],
      shade: "#96703f",
      petal: ["#cfe0ff", "#aecbff", "#ffffff"],
      stone: 4,
    },
  ];
  const pibo = {
    K: "#14171b",
    G: "#4a6a3c",
    g: "#2f4529",
    Y: "#ffce5a",
    R: "#a8323a",
    F: "#5fc958",
    f: "#3a9438",
    W: "#ffffff",
    M: "#ff5f2a",
    B: "#23262e",
  };
  const steps3 = {
    down: [
      ["..KGGKGGK..", "..KBK.KBK.."],
      ["..KBKKGGK..", "...K..KBK.."],
      ["..KGGKKBK..", "..KBK..K..."],
    ],
    right: [
      ["..KGGKGGK..", "..KBBKBBK.."],
      ["..KGGGGGK..", ".KBBK.KBBK."],
      ["...KGGGK...", "...KBBBK..."],
    ],
  };
  const piboLook = new Map();
  function piboWalk(way, step) {
    const key = way + step;
    if (!piboLook.has(key)) {
      const side = way === "left" || way === "right",
        rows = side
          ? [
              "...KKKKK...",
              "..KGGGGYK..",
              ".KGGGGGYYK.",
              ".KRRRRRRYK.",
              ".KgYYYYYYYK",
              ".KFFFFFFFK.",
              ".KFFFFFWKFK",
              ".KFFFFFFFFK",
              ".KfffMMMMMK",
              "..KffffffK.",
              "..KYGGGYK..",
              "..KGGFFGK..",
            ]
          : way === "up"
            ? [
                "...KKKKK...",
                "..KGGGGGK..",
                ".KGGGGGGGK.",
                ".KRRRRRRRK.",
                ".KgggggggK.",
                "KFFFFFFFFFK",
                "KFfFFFFFfFK",
                "KFFFFFFFFFK",
                "KfFFFFFFFfK",
                ".KfffffffK.",
                ".KYGGGGGYK.",
                "KFKGGYGGKFK",
              ]
            : [
                "...KKKKK...",
                "..KGGYGGK..",
                ".KGGGYGGGK.",
                ".KRRRYRRRK.",
                ".KYYYYYYYK.",
                "KFFFFFFFFFK",
                "KFWKFFFWKFK",
                "KFFFFFFFFFK",
                "KfMMMMMMMfK",
                ".KfffffffK.",
                ".KYGGWGGYK.",
                "KFKGGYGGKFK",
              ],
        look = letters([...rows, ...steps3[side ? "right" : "down"][step]], pibo);
      if (way !== "left") piboLook.set(key, look);
      else {
        const turned = sheetOf(look.width, look.height),
          g = turned.getContext("2d");
        g.translate(look.width, 0);
        g.scale(-1, 1);
        g.drawImage(look, 0, 0);
        piboLook.set(key, turned);
      }
    }
    return piboLook.get(key);
  }
  const coinLooks = [];
  // Une pièce qui tourne sur elle-même : de face, de biais, de profil, de biais.
  function coinLook(turn) {
    coinLooks[turn] ??= letters(
      [
        ["..OOO..", ".OYYYO.", "OYLYYYO", "OYLYDYO", "OYLYDYO", "OYYDYYO", ".OYYYO.", "..OOO.."],
        ["...O...", "..OYO..", ".OLYYO.", ".OLYDO.", ".OLYDO.", ".OYYYO.", "..OYO..", "...O..."],
        ["...O...", "..OLO..", "..OLO..", "..OYO..", "..OYO..", "..OYO..", "..OYO..", "...O..."],
        ["...O...", "..OYO..", ".OYYLO.", ".ODYLO.", ".ODYLO.", ".OYYYO.", "..OYO..", "...O..."],
      ][turn],
      { O: "#7c4f14", Y: "#ffce4a", L: "#fff6d0", D: "#e0992e" },
    );
    return coinLooks[turn];
  }
  const doorBand = 17;
  function garden(host, q) {
    const s = stage(host, 160, { least: 184, most: 300, hold: true, spare: 76 }),
      m = mazePlan(q),
      look = gardens[m.level - 1],
      pitch = m.path + m.wall;
    s.box.classList.add("garden");
    Object.assign(s, {
      m,
      now: 0,
      coins: new Set(m.coins),
      lit: m.level < 3,
      trace: [],
      hero: null,
      opened: 0,
      seen: null,
      still: false,
    });
    // Le milieu d’une case, en pixels de la scène
    s.spot = (cell) => [
      s.left + m.wall + (cell % m.cols) * pitch + (m.path - 1) / 2,
      s.top + m.wall + Math.floor(cell / m.cols) * pitch + (m.path - 1) / 2,
    ];
    s.build = () => {
      const { W, H } = s,
        wide = m.cols * pitch + m.wall,
        high = m.rows * pitch + m.wall,
        map = (s.map = sheetOf(W, H)),
        g = map.getContext("2d"),
        rand = seeded(m.seed),
        free = new Uint8Array(W * H);
      s.left = Math.floor((W - wide) / 2);
      s.top = doorBand + Math.floor((H - doorBand - high) / 2);
      const clear = (x, y, w, h) => {
        for (let j = y; j < y + h; j++)
          for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < W && j < H) free[j * W + i] = 1;
      };
      m.open.forEach((bits, cell) => {
        const x = s.left + m.wall + (cell % m.cols) * pitch,
          y = s.top + m.wall + Math.floor(cell / m.cols) * pitch;
        clear(x, y, m.path, m.path);
        if (bits & 2) clear(x + m.path, y, m.wall, m.path);
        if (bits & 4) clear(x, y + m.path, m.path, m.wall);
      });
      const [doorX] = s.spot(m.exit),
        gateW = m.path;
      clear(Math.round(doorX - (gateW - 1) / 2), doorBand - 2, gateW, s.top + m.wall - doorBand + 4);
      const front = m.wall > 6 ? 5 : m.wall > 5 ? 4 : 3;
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          if (free[y * W + x]) {
            let above = 9;
            for (let k = 1; k < 4; k++) if (y - k >= 0 && !free[(y - k) * W + x]) above = Math.min(above, k);
            const leftWall = x && !free[y * W + x - 1];
            const r = rand();
            dot(
              g,
              above < 3
                ? look.shade
                : above < 4 || leftWall
                  ? look.sand[2]
                  : r < 0.025
                    ? look.sand[2]
                    : r < 0.09
                      ? look.sand[1]
                      : look.sand[0],
              x,
              y,
            );
            continue;
          }
          let down = 99;
          for (let k = 1; k <= front; k++) if (y + k < H && free[(y + k) * W + x]) down = Math.min(down, k);
          if (down <= front) dot(g, down === 1 ? "#10261c" : look.side[(x * 7 + y) % 5 < 2 ? 1 : 0], x, y);
          else {
            const rim = y && free[(y - 1) * W + x],
              r = rand();
            dot(g, rim ? look.top[0] : r < 0.24 ? look.top[0] : r < 0.68 ? look.top[1] : look.top[2], x, y);
          }
        }
      // Quelques fleurs sur les haies
      for (let i = 0; i < 46; i++) {
        const x = Math.floor(rand() * W),
          y = doorBand + Math.floor(rand() * (H - doorBand - 6));
        if (free[y * W + x] || free[(y + front) * W + x] || free[(y + 1) * W + x]) continue;
        dot(g, look.petal[i % 3], x, y, 2, 2);
      }
      // La muraille du château et sa porte
      const { stone } = [lands.campagne, lands.village, lands.nuit][m.level - 1];
      dot(g, stone[1], 0, 3, W, doorBand - 3);
      for (let x = 0; x < W; x += 10) {
        dot(g, stone[0], x, 0, 6, 5);
        dot(g, stone[1], x + 4, 1, 2, 4);
        dot(g, stone[2], x + 6, 0, 4, 3);
      }
      dot(g, stone[0], 0, 5, W, 1);
      for (let y = 7; y < doorBand - 1; y += 4) for (let x = (y % 8) * 2; x < W; x += 11) dot(g, stone[2], x, y, 6, 1);
      dot(g, stone[2], 0, doorBand - 1, W, 1);
      dot(g, "#00000038", 0, doorBand, W, 2);
      const dx = Math.round(doorX);
      dot(g, stone[2], dx - 8, 2, 17, doorBand - 2);
      dot(g, stone[0], dx - 8, 2, 17, 1);
      dot(g, "#2a1a14", dx - 6, 5, 13, doorBand - 5);
      // Le départ : un petit portillon en bois
      const [sx, sy] = s.spot(m.start),
        edge = Math.round(sy + (m.path - 1) / 2) + 1;
      for (let i = 0; i < m.path; i += 3)
        dot(g, i % 2 ? "#a5754c" : "#8a5f3e", sx - (m.path - 1) / 2 + i, edge - 1, 2, 5);
      dot(g, "#5f3f2a", sx - (m.path - 1) / 2, edge + 1, m.path, 1);
      if (m.level === 3) {
        // De nuit, on ne garde en mémoire que les allées déjà vues, en sombre.
        const dim = (s.dim = sheetOf(W, H)),
          d = dim.getContext("2d");
        d.drawImage(map, 0, 0);
        d.fillStyle = "#060a1cc8";
        d.fillRect(0, 0, W, H);
        const old = s.seen;
        s.seen = sheetOf(W, H);
        s.known ??= new Set();
        if (old) for (const cell of s.known) s.learn(cell, true);
        const hole = (s.hole = sheetOf(92, 92)),
          h = hole.getContext("2d");
        h.fillStyle = "#000";
        for (let y = 0; y < 92; y++)
          for (let x = 0; x < 92; x++)
            if ((45 - Math.hypot(x - 45.5, y - 45.5)) / 17 > speck(x, y)) h.fillRect(x, y, 1, 1);
        s.pool = sheetOf(92, 92);
      }
    };
    s.learn = (cell, again) => {
      if (!s.seen || (!again && s.known.has(cell))) return;
      s.known.add(cell);
      const x = s.left + (cell % m.cols) * pitch,
        y = s.top + Math.floor(cell / m.cols) * pitch,
        w = pitch + m.wall;
      s.seen.getContext("2d").drawImage(s.dim, x, y, w, w, x, y, w, w);
    };
    function things(g, near) {
      const { now } = s;
      for (const [i, cell] of s.trace.entries()) {
        const [x, y] = cell;
        round(g, "#14245c", x, y, 2.5);
        round(g, i % 2 ? "#5b8cff" : "#aecbff", x, y, 1.5);
      }
      for (const cell of s.coins) {
        const [x, y] = s.spot(cell);
        if (near && Math.hypot(x - near[0], y - near[1]) > 40) continue;
        const look = coinLook(s.still ? 0 : Math.floor(now / 130 + cell) % 4),
          lift = s.still ? 0 : Math.round(Math.sin(now / 260 + cell));
        dot(g, "#00000030", x - 2, y + 4, 5, 1);
        g.drawImage(look, Math.round(x - 3), Math.round(y - 4 + lift));
      }
    }
    // La porte s’ouvre quand Pibo arrive : la lumière de la cour tombe sur le sable.
    function door(g) {
      const [x] = s.spot(m.exit),
        dx = Math.round(x),
        gap = Math.round(6 * s.opened);
      dot(g, "#fff0b4", dx - 5, 6, 11, doorBand - 6);
      dot(g, "#ffd46b", dx - 5, 12, 11, doorBand - 12);
      for (const side of [-1, 1]) {
        const w = 6 - gap + (side < 0 ? 0 : -1),
          from = side < 0 ? dx - 5 : dx + 6 - Math.max(0, w);
        if (w <= 0) continue;
        dot(g, "#8a5a38", from, 6, w, doorBand - 6);
        dot(g, "#a8734a", from, 6, 1, doorBand - 6);
        dot(g, "#4f3222", from, 9, w, 1);
        dot(g, "#4f3222", from, 14, w, 1);
      }
      dot(g, "#ffd46b", dx - 1, 11, 1, 2);
      const f = s.still ? 0 : Math.floor(s.now / 110) % 3;
      for (const side of [-12, 12]) {
        dot(g, "#3a2418", dx + side, 8, 1, 4);
        dot(g, "#ff8a3d", dx + side - 1, 5 - (f === 1 ? 1 : 0), 3, 3 + (f === 1 ? 1 : 0));
        dot(g, "#ffe08a", dx + side, 6, 1, 2);
      }
      if (!s.still) glow(g, "#ffd46b", dx, doorBand + 3, 8 + (f ? 1 : 0), 0.42);
    }
    s.paint = () => {
      const { g, W, H, hero } = s;
      if (s.lit || !hero) {
        g.drawImage(s.map, 0, 0);
        things(g, null);
      } else {
        g.fillStyle = "#04060f";
        g.fillRect(0, 0, W, H);
        g.drawImage(s.dim, 0, 0, W, doorBand, 0, 0, W, doorBand);
        g.drawImage(s.seen, 0, 0);
        const p = s.pool.getContext("2d"),
          x = Math.round(hero.x) - 46,
          y = Math.round(hero.y) - 46 + (s.still ? 0 : Math.round(0.5 + 0.5 * Math.sin(s.now / 90)));
        p.globalCompositeOperation = "source-over";
        p.clearRect(0, 0, 92, 92);
        p.drawImage(s.map, -x, -y);
        p.globalCompositeOperation = "destination-in";
        p.drawImage(s.hole, 0, 0);
        g.drawImage(s.pool, x, y);
        things(g, [hero.x, hero.y]);
      }
      door(g);
      if (!hero || hero.gone) return;
      const body = piboWalk(hero.way, hero.step),
        x = Math.round(hero.x - 5),
        y = Math.round(hero.y + m.path / 2 - 15);
      dot(g, "#00000045", x + 1, y + 13, 9, 2);
      g.drawImage(body, x, y);
      if (m.level === 3) {
        // La lanterne, tenue à bout de bras
        const lx = x + (hero.way === "left" ? -2 : 10),
          ly = y + 9;
        dot(g, "#14171b", lx, ly, 3, 5);
        dot(g, "#ffe9a8", lx + 1, ly + 1, 1, 3);
        dot(g, "#ffb04d", lx, ly + 2, 1, 1);
        dot(g, "#ffb04d", lx + 2, ly + 2, 1, 1);
      }
    };
    return s;
  }
  addKind("maze", {
    group: "Réflexes et mémoire",
    name: "Le labyrinthe",
    glyph: "maze",
    extra: 45,
    auto: true,
    rule: "Glisse le doigt dans une direction : Pibo file jusqu’au croisement suivant. Les flèches marchent aussi. Rejoins la porte du château avant la fin du temps. Les pièces d’or rapportent un bonus.",
    tip: (q) =>
      levelOf(q) === 3
        ? "Il fait nuit : avance à la lanterne jusqu’à la porte."
        : "Glisse le doigt pour guider Pibo jusqu’à la porte.",
    mount(host, q, t) {
      draws.set(q, digMaze(q, t.rand));
      const s = garden(host, q),
        { m } = s,
        hud = document.createElement("div"),
        arrows = document.createElement("div");
      hud.className = "rx-hud";
      hud.innerHTML = `<span class="gold">${coinSvg}<b>0</b>/${m.coins.length}</span><span class="time">${icon("clock", 15)}<b>${m.time}</b></span>`;
      s.box.append(hud);
      arrows.className = "rx-arrows";
      arrows.innerHTML = [
        ["left", "left", "Aller à gauche"],
        ["up", "upArrow", "Aller en haut"],
        ["down", "downArrow", "Aller en bas"],
        ["right", "right", "Aller à droite"],
      ]
        .map(
          ([way, glyph, text]) =>
            `<button type="button" data-way="${way}" aria-label="${text}">${icon(glyph, 26)}</button>`,
        )
        .join("");
      host.append(arrows);
      const hero = { cell: m.start, next: null, u: 0, way: "up", step: 0, run: 0, x: 0, y: 0 };
      s.hero = hero;
      t.scene = s;
      s.still = t.calm;
      let want = null,
        left = m.time * 1000,
        won = 0,
        lost = false,
        told = m.time,
        moves = 0;
      const can = (cell, way) => !!(m.open[cell] & ways[way][2]),
        ahead = (cell, way) => cell + ways[way][0] + ways[way][1] * m.cols,
        clockText = $(".time b", hud),
        goldText = $(".gold b", hud);
      function go(way) {
        hero.way = way;
        hero.next = ahead(hero.cell, way);
        hero.u = 0;
      }
      function push(way) {
        if (!t.live() || won || lost) return;
        moves++;
        if (hero.next === null) {
          if (can(hero.cell, way)) {
            want = null;
            go(way);
          } else {
            hero.way = way;
            t.note(-12, { base: 190, length: 0.06, level: 0.04, type: "square" });
          }
        } else if (way === back4[hero.way]) {
          // Demi-tour immédiat
          [hero.cell, hero.next] = [hero.next, hero.cell];
          hero.u = 1 - hero.u;
          hero.way = way;
          want = null;
        } else want = way;
      }
      function arrive() {
        hero.cell = hero.next;
        hero.next = null;
        s.learn(hero.cell);
        for (const way in ways) if (can(hero.cell, way)) s.learn(ahead(hero.cell, way));
        if (s.coins.delete(hero.cell)) {
          goldText.textContent = m.coins.length - s.coins.size;
          t.note(12, { length: 0.09, level: 0.06, type: "square" });
          t.after(70, () => t.note(19, { length: 0.22, level: 0.06, type: "square" }));
        }
        if (hero.cell === m.exit) {
          won = t.time;
          hero.way = "up";
          s.say("La porte !", "good");
          t.note(0, { length: 0.5 });
          t.after(120, () => t.note(7, { length: 0.5 }));
          t.bonus = Math.round(
            ((m.coins.length - s.coins.size) / m.coins.length) * 300 + 200 * cap(left / (m.time * 700)),
          );
          return;
        }
        if (want && can(hero.cell, want)) {
          const way = want;
          want = null;
          return go(way);
        }
        const free = Object.keys(ways).filter((way) => way !== back4[hero.way] && can(hero.cell, way));
        // Dans une allée simple, Pibo suit le virage tout seul ; au croisement, il attend.
        if (free.length === 1) return go(free[0]);
        want = null;
      }
      const seat = () => {
        const [x1, y1] = s.spot(hero.cell),
          [x2, y2] = hero.next === null ? [x1, y1] : s.spot(hero.next);
        hero.x = mix(x1, x2, hero.u);
        hero.y = mix(y1, y2, hero.u);
      };
      s.fit();
      s.learn(m.start);
      for (const way in ways) if (can(m.start, way)) s.learn(ahead(m.start, way));
      hero.way = can(m.start, "up") ? "up" : "right";
      s.say(m.level === 3 ? "Trouve la porte dans le noir" : "Trouve la porte !", "gold");
      t.after(1500, () => !won && !lost && s.say(""));
      bringUp(t, arrows);
      const pace = [165, 130, 112][m.level - 1];
      t.frame((dt) => {
        s.now = t.time;
        if (won) {
          const u = (t.time - won) / 260;
          s.opened = cap(u);
          const [x, y] = s.spot(m.exit),
            rise = cap((t.time - won - 200) / 420);
          hero.x = x;
          hero.y = mix(y, doorBand - m.path / 2 + 1, rise);
          hero.step = rise < 1 ? 1 + (Math.floor(t.time / 90) % 2) : 0;
          hero.gone = rise === 1;
          s.paint();
          if (t.time - won > 900) t.submit("won");
          return;
        }
        if (!lost) {
          left -= dt;
          const seconds = Math.max(0, Math.ceil(left / 1000));
          if (seconds !== told) {
            told = seconds;
            clockText.textContent = seconds;
            clockText.parentElement.classList.toggle("low", seconds <= 10);
            if (seconds <= 5 && seconds) t.sound("tick");
          }
          if (left <= 0) {
            lost = true;
            s.say("Trop tard !", "bad");
            t.after(800, () => t.submit("lost"));
          }
        }
        if (hero.next !== null && !lost) {
          hero.u += dt / pace;
          hero.run += dt;
          hero.step = 1 + (Math.floor(hero.run / 95) % 2);
          while (hero.next !== null && hero.u >= 1) {
            const rest = hero.u - 1;
            arrive();
            hero.u = hero.next === null ? 0 : rest;
          }
        } else hero.step = 0;
        seat();
        if (moves) t.value ??= "lost";
        s.paint();
      });
      let anchor = null;
      s.box.onpointerdown = (e) => {
        if (!t.live()) return;
        anchor = { x: e.clientX, y: e.clientY, id: e.pointerId };
        s.box.setPointerCapture(e.pointerId);
      };
      s.box.onpointermove = (e) => {
        if (!anchor || e.pointerId !== anchor.id) return;
        const dx = e.clientX - anchor.x,
          dy = e.clientY - anchor.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
        anchor.x = e.clientX;
        anchor.y = e.clientY;
        const way = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up";
        if (way !== anchor.way || hero.next === null) push(way);
        anchor.way = way;
      };
      s.box.onpointerup = s.box.onpointercancel = () => (anchor = null);
      arrows.onpointerdown = (e) => {
        const b = e.target.closest("button");
        if (b) push(b.dataset.way);
      };
      arrows.onclick = (e) => {
        const b = e.target.closest("button");
        if (b && !e.detail) push(b.dataset.way);
      };
      listenKeys(t, (e) => {
        const way = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right" }[e.key];
        if (way && !e.repeat) push(way);
        return !!way;
      });
    },
    win: (q, value) => value === "won",
    solve: () => "won",
    miss: () => "lost",
    given: (q, value) =>
      value === "won" ? "Arrivé au château" : value === "lost" ? "Perdu dans le labyrinthe" : "Aucune réponse",
    expected: () => "Atteindre la porte du château",
    // La correction éclaire tout et Pibo parcourt le bon chemin.
    reveal(q, value, win) {
      const host = $("#response .kind");
      host.replaceChildren();
      const s = garden(host, q),
        { m } = s,
        note = document.createElement("p"),
        last = m.road.length - 1;
      s.lit = true;
      s.coins.clear();
      const show = (at) => {
        const dots = [];
        for (let k = 0; k <= at * 2; k++) {
          const i = Math.floor(k / 2),
            [x1, y1] = s.spot(m.road[i]),
            [x2, y2] = k % 2 && i < last ? s.spot(m.road[i + 1]) : [x1, y1];
          if (k <= last * 2) dots.push([(x1 + x2) / 2, (y1 + y2) / 2]);
        }
        s.trace = dots;
        const i = Math.min(last, Math.floor(at)),
          [x1, y1] = s.spot(m.road[i]),
          [x2, y2] = s.spot(m.road[Math.min(last, i + 1)]),
          moved = at >= last;
        s.hero = {
          x: mix(x1, x2, at - i),
          y: mix(y1, y2, at - i),
          way: moved ? "up" : x2 > x1 ? "right" : x2 < x1 ? "left" : y2 > y1 ? "down" : "up",
          step: moved ? 0 : 1 + (Math.floor(at * 1.6) % 2),
        };
        s.opened = cap(at - last + 2);
        s.still = moved;
        s.now = at * 120;
        s.at = at;
      };
      const paint = s.paint;
      s.paint = () => {
        show(s.at ?? 0);
        paint();
      };
      s.at = win ? last : 0;
      s.fit();
      s.say(win ? "Arrivé au château !" : "Le bon chemin", win ? "good" : "");
      note.className = "rx-note";
      note.textContent = win
        ? "En bleu, le chemin le plus court."
        : "Suis les pas bleus\u00a0: c’est le chemin le plus court.";
      host.append(note);
      if (win)
        return replayIn(
          s.box,
          1700,
          () => {},
          () => s.say(""),
        );
      replayIn(s.box, 700 + last * 105, (u) => {
        s.at = u === 1 ? last : Math.max(0, (u * (700 + last * 105) - 700) / 105);
        s.paint();
        if (u > 0.3) s.say("");
      });
    },
    check: badLevel,
    demo: (rand) => ({
      text: pickOne(
        [
          "Mène Pibo jusqu’à la porte du château.",
          "Les haies du roi sont hautes. Retrouve la sortie.",
          "Pibo s’est perdu dans les jardins. Aide-le à rentrer.",
          "Trouve ton chemin dans le labyrinthe royal.",
          "La porte du château est tout en haut. À toi de la rejoindre.",
          "Le jardinier du roi adore les impasses. Évite-les !",
        ],
        rand,
      ),
      info: pickOne(
        [
          "Dans la légende grecque, Ariane donne une pelote de fil à Thésée pour qu’il ressorte du labyrinthe.",
          "Le labyrinthe de haies de Hampton Court, près de Londres, date de la fin du XVIIᵉ siècle.",
          "Dans la légende, le labyrinthe de Crète est l’œuvre de Dédale. Un «\u00a0dédale\u00a0» est devenu un lieu où l’on se perd.",
          "Le buis et l’if gardent leurs feuilles toute l’année. On en fait souvent des haies de labyrinthe.",
          "Une impasse se reconnaît à ses trois murs\u00a0: il faut faire demi-tour.",
          "Dans un labyrinthe sans boucle, longer toujours le même mur finit par mener à la sortie.",
        ],
        rand,
      ),
      data: { level: between(rand, 1, 3) },
    }),
  });

  /* ---- Tir à l’arc ---- */
  const ranges = [
    { size: 30, speed: 2300, wind: 1, push: 6 },
    { size: 25, speed: 1850, wind: 2, push: 7 },
    { size: 21, speed: 1500, wind: 3, push: 7 },
  ];
  const windText = ["Pas de vent", "Vent léger", "Vent moyen", "Vent fort"];
  const shafts = ["#aecbff", "#ffd46b", "#ff8a80"];
  function breeze(q, rand) {
    const level = levelOf(q),
      { wind } = ranges[level - 1];
    return {
      level,
      ...ranges[level - 1],
      // Un vent par flèche. Il ne reste jamais le même trois fois.
      winds: drawLots(
        level === 1 ? [0, 1, -1, 1, 0, -1] : level === 2 ? [1, -1, 2, -2, 0] : [2, -2, 3, -3, 1],
        rand,
        3,
      ).map((w) => cap(w, -wind, wind)),
      phases: Array.from({ length: 6 }, () => rand()),
      land: pickOne(["campagne", "village", "soir"], rand),
      seed: Math.floor(rand() * 1e9),
    };
  }
  const rangePlan = (q) => drawn(q, (rand) => breeze(q, rand));
  // Aller et retour réguliers de −1 à 1, adoucis aux deux bouts.
  const swingAt = (u) => {
    const v = 1 - 4 * Math.abs((((u % 1) + 1) % 1) - 0.5);
    return v * (1.18 - 0.18 * v * v);
  };
  function targetLook(size) {
    const wide = Math.round(size * 2 + 9),
      c = sheetOf(wide, wide),
      g = c.getContext("2d"),
      mid = (wide - 1) / 2,
      rand = seeded(5);
    // La paille, en tresses rondes
    round(g, "#5b3a1e", mid, mid, size + 3);
    round(g, "#c8923f", mid, mid, size + 2);
    for (let r = size + 2; r > size - 3; r -= 2)
      for (let a = 0; a < 6.28; a += 2.4 / r)
        if (rand() < 0.5)
          dot(g, rand() < 0.5 ? "#f2cf7c" : "#a5702c", mid + r * Math.cos(a), mid + r * Math.sin(a), 2, 1);
    [
      ["#f5efe0", 1],
      ["#3f5fb4", 0.8],
      ["#e9503f", 0.56],
      ["#ffd24a", 0.3],
    ].forEach(([color, k]) => {
      round(g, "#4a3420", mid, mid, size * k);
      round(g, color, mid, mid, size * k - 0.8);
    });
    // Le grain de la paille sous la peinture, et l’ombre en bas à droite
    for (let i = 0; i < size * size * 0.55; i++) {
      const a = rand() * 6.28,
        r = Math.sqrt(rand()) * size;
      dot(g, rand() < 0.5 ? "#ffffff2e" : "#4a200026", mid + r * Math.cos(a), mid + r * Math.sin(a), 2, 1);
    }
    for (let y = 0; y < wide; y++)
      for (let x = 0; x < wide; x++) {
        const d = Math.hypot(x - mid, y - mid);
        if (d < size + 2 && Math.hypot(x - mid + 5, y - mid + 6) > size + 1 - speck(x, y) * 3)
          dot(g, "#2a14003c", x, y);
      }
    dot(g, "#7c2a20", mid - 1, mid, 3, 1);
    dot(g, "#7c2a20", mid, mid - 1, 1, 3);
    return c;
  }
  // Une flèche vue de derrière : la pointe est en (x, y), l’empennage revient vers l’archer.
  function arrowAt(g, x, y, angle, size, color, tip = false) {
    const tx = x + size * Math.cos(angle),
      ty = y + size * Math.sin(angle);
    line(g, "#2a1810", x, y, tx, ty, 3);
    line(g, "#f3dcae", x, y, tx, ty, 1);
    if (tip) round(g, "#e8eefc", x, y, 1.5);
    const nx = -Math.sin(angle),
      ny = Math.cos(angle),
      vane = Math.max(3, size * 0.42);
    for (let k = 0; k < vane; k++) {
      const u = 1 - k / size,
        px = mix(x, tx, u),
        py = mix(y, ty, u),
        w = k < 1 ? 1 : 2.2;
      line(g, k % 3 === 2 ? "#ffffff" : color, px - nx * w, py - ny * w, px + nx * w, py + ny * w);
    }
    line(g, "#2a1810", mix(x, tx, 0.55), mix(y, ty, 0.55), tx, ty);
  }
  const backTones = ["#67824f", "#48633a", "#2c3f26"];
  let archerBody;
  // Pibo vu de dos : casquette, nuque verte, épaulettes dorées.
  function bodyLook() {
    archerBody ??= sprite(
      40,
      58,
      [
        [limb(16, 42, 4, 15, 54, 3), ["#3d5534", "#2f4529", "#22331f"]],
        [limb(24, 42, 4, 25, 54, 3), ["#3d5534", "#2f4529", "#22331f"]],
        [oval(14.5, 55, 4.5, 2.6), ["#4b4f5c", "#23262e", "#14171b"]],
        [oval(25.5, 55, 4.5, 2.6), ["#4b4f5c", "#23262e", "#14171b"]],
        [poly([10, 25], [30, 25], [32, 45], [8, 45]), backTones],
        [oval(20, 27, 11, 5), backTones],
        [slab(8, 38, 24, 3), ["#8a5a38", "#6b4230", "#4b2a20"]],
        [slab(18, 38, 4, 3), "#ffd46b"],
        [slab(19.5, 28, 1, 10), backTones[2]],
        [slab(19.5, 41, 1, 5), backTones[2]],
        [oval(20, 15, 12.5, 9.5), ["#63cc5c", "#4bb348", "#338a36"]],
        [oval(9, 12, 4, 4.5), ["#63cc5c", "#4bb348", "#338a36"]],
        [oval(31, 12, 4, 4.5), ["#63cc5c", "#4bb348", "#338a36"]],
        [limb(12, 21, 2, 28, 21, 2), "#338a36"],
        [slab(8, 7, 24, 3), ["#c2444c", "#a8323a", "#7c222c"]],
        [slab(8, 9.5, 24, 1.5), ["#ffe08a", "#e2b64a", "#a5742a"]],
        [oval(20, 5.5, 13.5, 4.5), ["#7a9860", "#55724a", "#36502f"]],
        [slab(7, 25, 7, 3), ["#fff0b4", "#ffd46b", "#c08a2e"]],
        [slab(26, 25, 7, 3), ["#fff0b4", "#ffd46b", "#c08a2e"]],
        // Le carquois en travers du dos
        [limb(12, 42, 3, 17, 29, 3.4), ["#b0764a", "#8a5638", "#5f3826"]],
        [limb(15, 29, 1, 14, 24, 1), "#aecbff"],
        [limb(18, 28.5, 1, 18, 23.5, 1), "#ffd46b"],
        [limb(20.5, 29, 1, 21.5, 24.5, 1), "#ff8a80"],
      ],
      "#14171b",
    );
    return archerBody;
  }
  function field(host, q) {
    const s = stage(host, 158),
      r = rangePlan(q);
    s.box.classList.add("range");
    Object.assign(s, {
      r,
      now: 0,
      still: false,
      flying: null,
      stuck: [],
      aimY: null,
      aimX: null,
      draw: 0,
      wind: r.winds[0],
      gust: r.winds[0],
      marks: [],
      feathers: [],
    });
    s.build = () => {
      const { W, H } = s;
      s.land = vista(W, H, r.land, r.seed, { horizon: 56, castleAt: Math.round(W * 0.27), simple: true });
      s.cx = Math.round(W / 2 + Math.min(14, W * 0.04));
      s.cy = 79;
      s.target = targetLook(r.size);
      const front = (s.front = sheetOf(W, H)),
        g = front.getContext("2d"),
        rand = seeded(r.seed),
        night = r.land === "soir",
        wood = night ? ["#8a6478", "#6a4a66", "#48335a", "#2e2244"] : ["#c99562", "#a87448", "#7f5334", "#553422"],
        x0 = s.cx - 64,
        x1 = s.cx + 64;
      // La palissade arrête les flèches perdues
      dot(g, "#00000038", x0 - 3, 121, x1 - x0 + 6, 5);
      for (let x = x0; x < x1; x += 8) {
        const top = 31 + Math.floor(rand() * 3),
          tone = wood[rand() < 0.5 ? 0 : 1];
        dot(g, wood[3], x, top, 8, 123 - top);
        dot(g, tone, x, top + 2, 7, 120 - top);
        dot(g, tone, x + 2, top, 3, 2);
        dot(g, wood[0], x, top + 2, 1, 120 - top);
        for (let k = 0; k < 5; k++)
          dot(g, wood[2], x + 2 + Math.floor(rand() * 4), top + 8 + rand() * 76, 1, 4 + rand() * 9);
        if (rand() < 0.4) round(g, wood[2], x + 3, 46 + rand() * 60, 1.5, 1);
      }
      for (const y of [44, 110]) {
        dot(g, wood[2], x0 - 2, y, x1 - x0 + 3, 6);
        dot(g, wood[0], x0 - 2, y, x1 - x0 + 3, 1);
        dot(g, wood[3], x0 - 2, y + 5, x1 - x0 + 3, 1);
        for (let x = x0 + 3; x < x1; x += 8) dot(g, "#e8eefc", x, y + 2, 1, 1);
      }
      // Des ballots de paille au pied
      for (const [x, y, w] of [
        [x0 - 8, 126, 24],
        [x1 - 18, 127, 27],
        [x1 - 30, 130, 20],
      ]) {
        round(g, "#00000030", x + w / 2, y + 2, w / 2 + 2, 2);
        dot(g, "#6d4a20", x, y - 13, w, 14);
        dot(g, night ? "#b98a72" : "#e8bd62", x + 1, y - 12, w - 2, 12);
        for (let k = 0; k < 34; k++)
          dot(
            g,
            k % 2 ? (night ? "#8f6668" : "#c08f3a") : night ? "#d8ab86" : "#fbe09a",
            x + 1 + rand() * (w - 5),
            y - 12 + rand() * 11,
            3,
            1,
          );
        dot(g, "#6d4a20", x + 5, y - 13, 1, 14);
        dot(g, "#6d4a20", x + w - 6, y - 13, 1, 14);
      }
      // Les deux cordes qui tiennent la cible
      for (const side of [-1, 1])
        line(g, "#efe3c8", s.cx + side * r.size * 0.55, 33, s.cx + side * r.size * 0.7, s.cy - r.size * 0.7);
      g.drawImage(s.target, Math.round(s.cx - (s.target.width - 1) / 2), Math.round(s.cy - (s.target.width - 1) / 2));
      s.hx = Math.max(20, s.cx - 66);
      s.hy = 99;
      s.pole = Math.min(W - 22, s.cx + 72);
    };
    // La manche à air : des anneaux de longueur fixe qui se relèvent avec le vent.
    function sock(g) {
      const x = s.pole,
        power = Math.abs(s.gust),
        way = s.gust < 0 ? -1 : 1,
        top = 23;
      dot(g, "#2a2430", x, top - 5, 2, 107);
      dot(g, "#f4f5f9", x, top - 5, 1, 107);
      round(g, "#ffd46b", x + 0.5, top - 7, 2);
      let px = x + (way > 0 ? 2 : -1),
        py = top;
      for (let i = 0; i < 7; i++) {
        const lift = mix(1.45, 0.06, cap(power / 2.6)),
          a = lift + (s.still ? 0 : (0.1 + power * 0.05) * Math.sin(s.now / (230 - power * 40) - i * 0.8)),
          half = 4 - i * 0.3;
        for (let k = 0; k < 3; k++) {
          const nx = -Math.sin(a),
            ny = Math.cos(a) * way;
          line(g, i % 2 ? "#ffffff" : "#e9503f", px - nx * half, py - ny * half, px + nx * half, py + ny * half);
          line(
            g,
            "#00000030",
            px + nx * (half - 1) * way,
            py + Math.abs(ny) * (half - 1),
            px + nx * half * way,
            py + Math.abs(ny) * half,
          );
          px += Math.cos(a) * way;
          py += Math.sin(a);
        }
      }
    }
    function archerFigure(g) {
      const x = s.hx - 20,
        y = s.hy,
        u = s.draw,
        bow = u > 0.02 || s.flying,
        sx = x + 30,
        sy = y + 29;
      dot(g, "#00000045", x + 6, y + 55, 28, 4);
      // Le bras qui tient l’arc, tendu vers la cible
      const lift = s.aimY === null ? 0 : cap((s.cy - s.aimY) / 44, -1, 1) * 2,
        gx = mix(sx + 6, sx + 15, u),
        gy = mix(sy + 11, sy - 7, u) - lift,
        [ex, ey, hx, hy] = reach(sx, sy, gx, gy, 8.5, 8.5, 1);
      const sleeve = (ax, ay, bx, by, cx, cy) => {
        for (const [c, w] of [
          ["#14171b", 7],
          [backTones[1], 5],
        ]) {
          line(g, c, ax, ay, bx, by, w);
          line(g, c, bx, by, cx, cy, w);
        }
        line(g, backTones[0], ax, ay - 1, bx, by - 1, 1);
      };
      // La corde, la flèche, puis le bois de l’arc
      const tilt = mix(0.9, 0.06, u),
        nock = s.flying || !bow ? 0 : u,
        tipOf = (k) => {
          return [hx - 4 + Math.sin(tilt) * 20 * k - mix(1, 5, nock), hy - k * 20 * Math.cos(tilt)];
        },
        [t1x, t1y] = tipOf(1),
        [t2x, t2y] = tipOf(-1),
        px = x + 24,
        py = y + 19,
        mx = mix((t1x + t2x) / 2, px, nock),
        my = mix((t1y + t2y) / 2, py, nock);
      const body = bodyLook();
      const arrow = nock > 0.3 && !s.flying;
      g.drawImage(body, x, y);
      sleeve(sx, sy, ex, ey, hx, hy);
      line(g, "#f4f5f9", t1x, t1y, mx, my);
      line(g, "#f4f5f9", t2x, t2y, mx, my);
      for (let k = -1; k <= 1; k += 0.05) {
        const bend = (1 - k * k) * 7;
        const bx = mix((t1x + t2x) / 2, k > 0 ? t1x : t2x, Math.abs(k)) + bend * Math.cos(tilt) * 0.9,
          by = mix((t1y + t2y) / 2, k > 0 ? t1y : t2y, Math.abs(k)) + bend * Math.sin(tilt) * 0.9;
        round(g, "#3a2014", bx, by, 1.5);
      }
      for (let k = -0.95; k <= 0.95; k += 0.05) {
        const bend = (1 - k * k) * 7;
        const bx = mix((t1x + t2x) / 2, k > 0 ? t1x : t2x, Math.abs(k)) + bend * Math.cos(tilt) * 0.9,
          by = mix((t1y + t2y) / 2, k > 0 ? t1y : t2y, Math.abs(k)) + bend * Math.sin(tilt) * 0.9;
        dot(g, Math.abs(k) < 0.18 ? "#e2b64a" : "#b8743e", bx, by);
      }
      if (arrow) {
        line(g, "#2a1810", mx, my, hx + 7, hy - 3, 3);
        line(g, "#f3dcae", mx, my, hx + 7, hy - 3);
        dot(g, shafts[Math.min(2, s.stuck.length)], mx - 1, my - 2, 4, 4);
      }
      round(g, "#14171b", hx, hy, 3.5);
      round(g, "#63cc5c", hx, hy, 2.5);
      // Le bras qui tend la corde
      const ax = x + 9,
        ay = y + 29,
        qx = mix(ax + 1, nock ? mx : ax + 4, u),
        qy = mix(ay + 14, nock ? my : ay + 10, u),
        [fx, fy, kx, ky] = reach(ax, ay, qx, qy, 9.5, 9.5, 1);
      sleeve(ax, ay, fx, fy, kx, ky);
      round(g, "#14171b", kx, ky, 3.5);
      round(g, "#63cc5c", kx, ky, 2.5);
    }
    s.paint = () => {
      const { g, cx, cy } = s;
      s.land.draw(g, s.now, s.still);
      g.drawImage(s.front, 0, 0);
      sock(g);
      for (const a of s.stuck) {
        const age = s.now - a.born,
          shake = s.still || age > 700 ? 0 : 0.34 * Math.sin(age / 17) * Math.exp(-age / 170);
        arrowAt(g, cx + a.x, cy + a.y, -2.05 + shake, 14, a.color);
      }
      for (const m of s.marks) {
        // Là où tu visais, puis le vent jusqu’à la flèche
        const x = cx + m.x,
          y = cy + m.y;
        for (let k = 0; k < Math.abs(m.push); k += 3) dot(g, "#ffffff", x + k * Math.sign(m.push), y, 2, 1);
        round(g, "#05070d", x, y, 3.5);
        round(g, m.color, x, y, 2.5);
        dot(g, "#05070d", x, y);
      }
      // Les fils de visée
      if (s.aimY !== null) {
        const y = Math.round(cy + s.aimY),
          set = s.aimX !== null || s.lockY;
        for (let x = cx - 62; x < cx + 62; x++)
          if ((x + (set ? 0 : Math.floor(s.now / 60))) % 4 < 3 || set) dot(g, set ? "#ffd46b" : "#ffffff", x, y);
        dot(g, "#05070d80", cx - 62, y + 1, 124, 1);
        for (const side of [-1, 1])
          for (let k = 0; k < 4; k++) dot(g, set ? "#ffd46b" : "#ffffff", cx + side * (63 + k), y - k, 1, k * 2 + 1);
      }
      if (s.aimX !== null) {
        const x = Math.round(cx + s.aimX),
          set = s.lockX;
        for (let y = cy - 46; y < cy + 46; y++) dot(g, set ? "#ffd46b" : "#ffffff", x, y);
        dot(g, "#05070d80", x + 1, cy - 46, 1, 92);
        for (const side of [-1, 1])
          for (let k = 0; k < 4; k++) dot(g, set ? "#ffd46b" : "#ffffff", x - k, cy + side * (47 + k), k * 2 + 1, 1);
        round(g, "#05070d", x, cy + s.aimY, 5, 5, 0.75);
        round(g, set ? "#ffd46b" : "#ffffff", x, cy + s.aimY, 4, 4, 0.75);
      }
      if (s.flying) {
        const u = s.flying.u,
          [x0, y0] = [s.hx + 34, s.hy + 12],
          x1 = cx + s.flying.x,
          y1 = cy + s.flying.y,
          at = (k) => [
            mix(x0, x1, k) + s.flying.bend * (k * k - k),
            mix(y0, y1, k) - 26 * Math.sin(Math.PI * k) * (1 - k * 0.45),
          ],
          [ax, ay] = at(u),
          [bx, by] = at(Math.max(0, u - 0.06));
        arrowAt(g, ax, ay, Math.atan2(by - ay, bx - ax), mix(26, 14, u), s.flying.color, true);
      }
      archerFigure(g);
      for (const f of s.feathers) {
        const u = (s.now - f.born) / 620;
        if (u > 0 && u < 1)
          dot(g, f.color, cx + f.x + f.vx * u * 30, cy + f.y + f.vy * u * 30 + 24 * u * u, u < 0.6 ? 2 : 1, 1);
      }
    };
    return s;
  }
  const arrowsText = (n) => `${n} flèche${n > 1 ? "s" : ""} sur 3 dans la cible`;
  addKind("archer", {
    group: "Réflexes et mémoire",
    name: "Tir à l’arc",
    glyph: "archer",
    extra: 30,
    auto: true,
    rule: "Touche une fois pour fixer la hauteur, une fois pour fixer la direction. Regarde la manche à air : le vent pousse la flèche, vise un peu de l’autre côté. Trois flèches, deux dans la cible pour gagner.",
    tip: () => "Touche pour fixer la hauteur, puis la direction.",
    mount(host, q, t) {
      draws.set(q, breeze(q, t.rand));
      const s = field(host, q),
        { r } = s,
        hud = document.createElement("div"),
        tap = document.createElement("button"),
        hits = [];
      hud.className = "rx-hud";
      hud.innerHTML = `<span class="shots">${shafts.map(() => "<i></i>").join("")}</span><span class="wind"><b></b><em></em></span>`;
      tap.type = "button";
      tap.className = "rx-drum";
      tap.dataset.hold = "";
      tap.setAttribute("aria-label", "Fixer la visée");
      s.box.append(hud, tap);
      s.still = t.calm;
      t.scene = s;
      let phase = "ready",
        since = 0,
        shot = 0,
        aimed = 0;
      const shots = $$(".shots i", hud),
        showWind = () => {
          const w = s.wind;
          $(".wind b", hud).innerHTML = w
            ? `<svg aria-hidden="true" width="${10 + Math.abs(w) * 9}" height="14" viewBox="0 0 ${10 + Math.abs(w) * 9} 14" shape-rendering="crispEdges" style="transform:scaleX(${Math.sign(w)})"><path fill="currentColor" d="M0 5h${2 + Math.abs(w) * 9}V1h2v1h1v1h1v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-1v1h-1v1h-2V9H0z"/></svg>`
            : "";
          $(".wind em", hud).textContent = windText[Math.abs(w)];
        },
        start = () => {
          phase = "up";
          since = t.time;
          s.wind = r.winds[shot];
          s.aimY = s.aimX = null;
          s.lockY = s.lockX = false;
          shots[shot].className = "now";
          showWind();
          s.say(shot ? ["", "Flèche 2", "Dernière flèche"][shot] : "Fixe la hauteur", "gold");
          t.after(900, () => phase === "up" && s.say(""));
        };
      s.fit();
      showWind();
      bringUp(t, s.box);
      t.after(500, start);
      function press() {
        if (!t.live() || t.time - since < 140) return;
        if (phase === "up") {
          phase = "side";
          since = t.time;
          s.lockY = true;
          t.note(4, { length: 0.14, level: 0.06 });
          if (!shot) {
            s.say("Maintenant, la direction", "gold");
            t.after(1000, () => phase === "side" && s.say(""));
          } else s.say("");
        } else if (phase === "side") {
          phase = "loose";
          since = t.time;
          s.lockX = true;
          s.say("");
          t.note(9, { length: 0.14, level: 0.06 });
        }
      }
      // La palissade est large : même la pire flèche s’y plante, jamais dans le ciel.
      const impact = () => cap(s.aimX + s.wind * r.push, -61, 61);
      function land() {
        const color = shafts[shot],
          x = impact(),
          y = s.aimY,
          off = Math.hypot(x, y),
          good = off <= r.size + 1;
        s.stuck.push({ x, y, color, born: t.time });
        s.flying = null;
        hits.push(good);
        t.shots = [...(t.shots || []), { x: s.aimX, y, push: x - s.aimX, color, good }];
        aimed += good ? cap(1 - off / r.size) : 0;
        shots[shot].className = good ? "good" : "bad";
        // Le bruit mat de la paille, ou celui du bois
        t.note(0, { base: good ? 150 : 260, length: 0.13, level: 0.16, type: good ? "sine" : "square" });
        t.note(0, { base: good ? 92 : 410, length: 0.07, level: 0.07 });
        if (good) t.after(90, () => t.note(off < r.size * 0.3 ? 12 : 7, { length: 0.4, level: 0.08 }));
        if (!t.calm)
          for (let i = 0; i < 10; i++)
            s.feathers.push({
              born: t.time,
              x,
              y,
              vx: Math.cos(i * 0.63),
              vy: Math.sin(i * 0.63) - 0.5,
              color: good ? (i % 2 ? "#ffe9a8" : "#e8bd62") : "#a87448",
            });
        s.say(off < r.size * 0.3 ? "Dans le mille !" : good ? "Touché !" : "À côté", good ? "good" : "bad");
        const won = hits.filter(Boolean).length,
          lost = hits.length - won;
        shot++;
        t.set(won, false);
        phase = "wait";
        if (won === 2 || lost === 2 || shot === 3) {
          t.bonus = Math.round(220 * aimed + (lost ? 0 : 60));
          t.after(950, () => t.submit(won));
        } else t.after(1050, start);
      }
      t.frame((dt) => {
        s.now = t.time;
        s.gust += (s.wind - s.gust) * cap(dt / 260);
        const age = t.time - since,
          k = shot * 2;
        if (phase === "up") s.aimY = 42 * swingAt(age / r.speed + r.phases[k % 6] * 0.5 + 0.5);
        if (phase === "side") s.aimX = 54 * swingAt(age / (r.speed * 1.08) + r.phases[(k + 1) % 6] * 0.5 + 0.5);
        const want =
          phase === "up" || phase === "side" || (phase === "loose" && age < 170) ? 1 : phase === "loose" ? 0.75 : 0.15;
        s.draw += (want - s.draw) * cap(dt / 110);
        if (phase === "loose" && age >= 170) {
          if (!s.flying) {
            s.flying = { u: 0, x: impact(), y: s.aimY, color: shafts[shot], bend: s.wind * r.push * 1.1 };
            t.note(0, { base: 520, length: 0.12, level: 0.06, type: "sawtooth" });
            t.note(0, { base: 1320, length: 0.2, level: 0.02, type: "sine" });
          }
          s.flying.u = cap((age - 170) / 460);
          if (s.flying.u === 1) {
            s.paint();
            s.now = t.time;
            land();
            s.aimX = s.aimY = null;
          }
        }
        while (s.feathers.length && t.time - s.feathers[0].born > 640) s.feathers.shift();
        s.paint();
      });
      tap.onpointerdown = press;
      tap.onclick = (e) => !e.detail && press();
      strikeKeys(t, tap, press);
    },
    win: (q, value) => typeof value === "number" && value >= 2,
    solve: () => 2,
    miss: () => 1,
    given: (q, value) =>
      value === null || value === undefined
        ? "Aucune réponse"
        : value
          ? arrowsText(value)
          : "Aucune flèche dans la cible",
    expected: () => "Deux flèches dans la cible",
    // La correction montre où tu visais et de combien le vent a poussé chaque flèche.
    reveal(q, value, win, t) {
      const host = $("#response .kind"),
        mine = t?.host === host ? t.shots || [] : [];
      host.replaceChildren();
      const s = field(host, q),
        note = document.createElement("p"),
        { r } = s;
      s.still = true;
      s.stuck = mine.map((m) => ({ x: m.x + m.push, y: m.y, color: m.color, born: -9999 }));
      s.fit();
      note.className = "rx-note";
      host.append(note);
      const pushed = mine.some((m) => m.push);
      if (win) {
        s.say("Belle visée !", "good");
        note.textContent = pushed ? "Les ronds montrent où tu visais." : "Tu as gardé l’œil sur la cible.";
        s.marks = mine;
        return s.paint();
      }
      // Sans flèche à expliquer, on montre le tir idéal de la première flèche.
      const w = r.winds[Math.max(0, mine.length - 1)];
      s.wind = s.gust = w;
      s.say("Où viser ?");
      note.textContent = w
        ? `Le vent pousse vers la ${w > 0 ? "droite" : "gauche"}\u00a0: vise un peu à ${w > 0 ? "gauche" : "droite"}, sur le rond vert.`
        : "Sans vent, vise le centre, sur le rond vert.";
      const ideal = { x: -w * r.push, y: 0, push: w * r.push, color: "#a1f0c1" };
      s.marks = [...mine, ideal];
      s.paint();
      replayIn(s.box, 1500, (u) => {
        const k = cap((u * 1500 - 800) / 560);
        s.draw = u < 0.5 ? cap(u * 2.4) : 0.8;
        s.flying = k > 0 && k < 1 ? { u: k, x: 0, y: 0, color: "#a1f0c1", bend: w * r.push * 1.1 } : null;
        if (k === 1 && s.stuck.length === mine.length) s.stuck.push({ x: 0, y: 0, color: "#a1f0c1", born: -9999 });
        s.paint();
      });
    },
    check: badLevel,
    demo: (rand) => ({
      text: pickOne(
        [
          "Plante deux flèches dans la cible du roi.",
          "Le tournoi d’archers commence. Vise juste !",
          "Pibo bande son arc. Aide-le à viser.",
          "Montre à la garde comment on tire à l’arc.",
          "Le vent se lève sur le champ de tir. Garde ton calme.",
          "Trois flèches, une cible de paille. Tout le village te regarde.",
        ],
        rand,
      ),
      info: pickOne(
        [
          "Aux Jeux olympiques, les archers tirent sur une cible placée à 70 mètres.",
          "Les plumes à l’arrière d’une flèche s’appellent l’empennage. Elles la gardent bien droite.",
          "L’étui où l’archer range ses flèches s’appelle un carquois.",
          "La cible olympique mesure 122 centimètres de large. Son centre est jaune et vaut dix points.",
          "Le tir à l’arc est revenu aux Jeux olympiques en 1972, à Munich.",
          "Une manche à air indique d’où vient le vent et s’il souffle fort.",
        ],
        rand,
      ),
      data: { level: between(rand, 1, 3) },
    }),
  });
}
