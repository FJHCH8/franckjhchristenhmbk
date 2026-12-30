// Extrait du plan de jeu d'Obaytar 6.5 (CH57, DOM55, PL57, MAT57, MB57, DOR84).
// Dans le repère du château, x = abscisse du jeu - 2080, z = ordonnée - 4220.
// y est la hauteur reconstruite. La promenade suit l'axe du portail sud jusqu'au trône.
const routeRooms = [
  ["Dasteguarska", 0, 2080, 4220],
  ["Dastésparasu", 0.207, 2080, 4599],
  ["Ostiba", 0.365, 2080, 4330],
  ["Skera", 0.56, 2080, 4166],
  ["Skera", 0.747, 2080, 3988],
  ["Daste", 1, 2080, 3682],
];
function buildPalace(materials) {
  const { PI, sin, cos, sqrt, max, min, abs, hypot } = Math,
    T = 2 * PI;
  let seed = 1560;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const { index: I } = materials;
  let data = new Float32Array(2400000),
    n = 0,
    mode = 0,
    indoor = false;
  const lights = [],
    ranges = [];
  let start = 0;
  function range(near, far) {
    ranges.push({ near, far, first: start / 10, count: (n - start) / 10 });
    start = n;
  }
  const light = (x, y, z, s = 3, v = 1) => lights.push([x, y, z, s, v]);
  function vertex(p, u, v, m, k) {
    if (data.length < n + 10) {
      let tmp = new Float32Array(data.length * 2);
      tmp.set(data);
      data = tmp;
    }
    const [x, y, z] = p;
    let r = k,
      g = k,
      b = k;
    if (m === I.window || m === I.glass) {
      r = k * 1.15;
      g = k * 1.034;
      b = k * 0.95;
    } else if (indoor) {
      // Éclairage indirect des lustres, des torchères et des fenêtres hautes.
      const edge = abs(x),
        dz = z < -355 ? z + 450 : z < -107 ? z + 240 : z + 60;
      const nearWall = 1 - min(1, abs((z < -360 ? 207 : z < -107 ? 92 : 207) - edge) / 35);
      const lift = 0.43 + 0.24 * min(1, (y + 1) / 26) + 0.08 * cos(dz * 0.047) - 0.21 * nearWall;
      const lamp = 0.38 / (1 + (edge - 64) ** 2 / 900 + (y - 38) ** 2 / 1800);
      const blue = 0.52 / (1 + (z + 550) ** 2 / 2000 + (edge - 136) ** 2 / 7000);
      const rim = 0.25 / (1 + (x * x) / 1600 + (z + 527) ** 2 / 2200);
      const shade = 0.84 - 0.17 * min(1, max(0, (-z - 350) / 170));
      r = k * (lift + 0.07 + lamp + rim + blue * 0.38) * shade;
      g = k * (lift * 0.87 + 0.04 + lamp * 0.54 + blue * 0.75 + rim * 0.84) * shade;
      b = k * (lift * 0.89 + 0.04 + lamp * 0.16 + blue + rim * 0.6) * shade;
      if (m === I.damask || m === I.carpet || m === I.panel) {
        b *= 1.33;
        g *= 1.14;
      }
    } else {
      let oc = 0.48 + 0.31 * min(1, max(0, y / 105)),
        fill = 1 - 0.29 * min(1, max(0, x / 520));
      if (y < 0.3) oc = 0.61;
      if (m === I.slate) oc *= 0.78;
      let gilding = m === I.gold || m === I.gilt ? 1.32 : 1;
      r = k * 0.72 * oc * fill * gilding;
      g = k * 0.81 * oc * gilding;
      b = k * oc * 1.06 * gilding;
    }
    if (m === I.gold || m === I.gilt) {
      r *= 1.23;
      g *= 1.075;
      b *= 0.86;
    }
    if (mode === 4) {
      r = k * 1.8;
      g = k * 1.17;
      b = k * 0.54;
    }
    data[n++] = x;
    data[n++] = y;
    data[n++] = z;
    data[n++] = u;
    data[n++] = v;
    data[n++] = m;
    data[n++] = r;
    data[n++] = g;
    data[n++] = b;
    data[n++] = mode;
  }
  // Les quatre coins sont donnés en haut à gauche, en haut à droite, puis dans le sens horaire.
  function face(a, b, c, d, mat, k = 1, u = 1, v = 1, lo = 1, right = 1) {
    const m = I[mat];
    vertex(a, 0, 0, m, k);
    vertex(b, u, 0, m, k * right);
    vertex(c, u, v, m, k * lo * right);
    vertex(a, 0, 0, m, k);
    vertex(c, u, v, m, k * lo * right);
    vertex(d, 0, v, m, k * lo);
  }
  function wall(x, y, z, w, h, m, k = 1, u = 1, v = 1, lo = 1) {
    const l = x - w * 0.5,
      r = l + w;
    face([l, y + h, z], [r, y + h, z], [r, y, z], [l, y, z], m, k, u, v, lo);
  }
  function side(x, y, z, w, h, m, k = 1, u = 1, v = 1, lo = 1) {
    const a = z - w / 2,
      b = z + w / 2;
    face([x, y + h, a], [x, y + h, b], [x, y, b], [x, y, a], m, k, u, v, lo);
  }
  function slab(x, y, z, w, d, m, k = 1, u = 1, v = 1, lo = 1) {
    const a = x - w / 2,
      b = x + w / 2,
      c = z - d / 2,
      e = z + d / 2;
    face([a, y, c], [b, y, c], [b, y, e], [a, y, e], m, k, u, v, lo);
  }
  function box(x, y, z, w, h, d, m = "stone", k = 1, u = 1, v = 1) {
    const f = z + d / 2;
    wall(x, y, f, w, h, m, k, u, v, 0.86);
    wall(x, y, z - d / 2, w, h, m, k * 0.65, u, v);
    side(x - w / 2, y, z, d, h, m, k * 1.24, u, v, 0.8);
    side(x + w / 2, y, z, d, h, m, k * 0.62, u, v, 0.8);
    slab(x, y + h, z, w, d, m, k * 1.25, u, v);
    slab(x, y, z, w, d, m, k * 0.51, u, v);
  }
  function round(x, z, level, ring, y, r, m = "stone", k = 1, segs = 16, u = 1, v = 1, stretch = 1) {
    const step = T / segs,
      top = (i, R, H) => [x + R * sin(i * step), H, z + R * cos(i * step) * stretch];
    for (let i = 0; i < segs; i++) {
      const sun = (a) => 0.49 + 0.72 * max(0, cos(a + 1.07)) + 0.09 * cos(a * 0.0 + 2 * a);
      const s0 = sun(i * step),
        s1 = sun((i + 1) * step),
        t = (i * u) / segs,
        b = ((i + 1) * u) / segs;
      const a0 = top(i, r, y),
        a1 = top(i + 1, r, y),
        a2 = top(i + 1, ring, level),
        a3 = top(i, ring, level);
      const id = I[m],
        f = k * (ring > r * 1.3 ? 1.18 : 1);
      vertex(a0, t, 0, id, f * s0);
      vertex(a1, b, 0, id, f * s1);
      vertex(a2, b, v, id, f * s1 * 0.92);
      vertex(a0, t, 0, id, f * s0);
      vertex(a2, b, v, id, f * s1 * 0.92);
      vertex(a3, t, v, id, f * s0 * 0.92);
    }
  }
  function profile(x, z, list, seg = 16, k = 1) {
    for (let i = 1; i < list.length; i++) {
      const [y0, r0] = list[i - 1],
        [y, r, m = "stone", s = 1, u = 1, v = 1] = list[i];
      round(x, z, y0, r0, y, r, m, k * s, seg, u, v);
    }
  }
  function orb(x, y, z, r, h = r, m = "gold", k = 1, seg = 10, stretch = 1) {
    let q = 0,
      H = y - h;
    for (let j = 1; j <= 6; j++) {
      const a = (j * PI) / 6,
        R = r * sin(a),
        Y = y - h * cos(a);
      round(x, z, H, q, Y, R, m, k * (0.7 + (0.42 * j) / 6), seg, 1, 0.3, stretch);
      q = R;
      H = Y;
    }
  }
  function rod(a, b, w, m = "gold", k = 1) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = hypot(dx, dy) || 1;
    let A = [(w * dy) / l, (-w * dx) / l, 0],
      B = [0, 0, w];
    if (!dx && !dy) {
      A = [w, 0, 0];
      B = [0, w, 0];
    }
    const add = (p, v, t) => p.map((q, j) => q + t * v[j]);
    for (let v of [A, B]) face(add(a, v, -1), add(a, v, 1), add(b, v, 1), add(b, v, -1), m, k);
  }
  function arch(x, y, z, r, t, m, k = 1, segments = 22, d = 0) {
    const at = (a, w, h) => [x + w * cos(a), y + w * sin(a), z + h];
    for (let j = 0; j < segments; j++) {
      let a = (j * PI) / segments,
        b = ((j + 1) * PI) / segments;
      face(at(b, r + t, 0), at(a, r + t, 0), at(a, r, 0), at(b, r, 0), m, k * (0.83 + sin(a) * 0.23), 1, 1, 0.74);
      if (d) face(at(b, r, -d), at(a, r, -d), at(a, r, 0), at(b, r, 0), m, k * 0.48);
    }
  }
  function gate(x, z, r, h, H, span, m = "stone", k = 1) {
    for (const i of [-1, 1]) box(x + (i * (r + span)) / 2, 0, z - 3, span - r, H, 6, m, k, (span - r) / 65, H / 65);
    const p = (t) => [x + t, h + sqrt(max(0, r * r - t * t)), z];
    for (let j = 0; j < 24; j++) {
      let a = p(r * cos((PI * j) / 24)),
        b = p(r * cos((PI * (j + 1)) / 24));
      face([b[0], H, z], [a[0], H, z], a, b, m, k, 0.09, 1, 0.68);
    }
    for (const i of [-1, 1]) {
      box(x + i * (r + 4), 0, z + 1, 8, h, 6, "marble", 1.14, 1, h / 28);
      box(x + i * (r + 1), 0, z + 4, 2, h, 2, "gold", 1.19);
      box(x + i * (r + 4), h - 2, z + 2, 12, 3, 9, "gilt", 1.2);
    }
    arch(x, h, z + 4, r, 8, "marble", 1.21, 26, 10);
    arch(x, h, z + 4.4, r, 1.8, "gold", 1.45);
    arch(x, h, z + 4.6, r + 7, 2, "gilt", 1.16);
  }
  function flag(x, y, z, i, w) {
    round(x, z, y - 8, 1.1, y + w * 0.95, 0.8, "gold", 1.3, 6);
    orb(x, y + w * 0.95, z, 2, 2.4, "gold", 1, 6);
    mode = 3;
    for (let j = 0; j < 10; j++) {
      const u = j / 10,
        v = (j + 1) / 10,
        id = I["flag" + i],
        point = (r, b) => [x + r * w, y + w * (0.89 - b * 0.55), z];
      for (let [s, t] of [
        [u, 0],
        [v, 0],
        [v, 1],
        [u, 0],
        [v, 1],
        [u, 1],
      ])
        vertex(point(s, t), s, t, id, 1.03);
    }
    mode = 0;
  }
  function lantern(x, y, z, s = 1) {
    profile(
      x,
      z,
      [
        [y, 4 * s],
        [y + s * 6, 3 * s, "gilt"],
        [y + s * 8, 1.1 * s, "gold"],
        [y + s * 31, s * 0.8, "slate"],
        [y + s * 34, 3 * s, "gold"],
      ],
      8,
    );
    mode = 4;
    round(x, z, y + 34 * s, 2.7 * s, y + 41 * s, 3.8 * s, "ivory", 1.35, 6);
    mode = 0;
    profile(
      x,
      z,
      [
        [y + s * 41, 4.8 * s],
        [y + s * 45, 1.1 * s, "gold"],
        [y + s * 46, 0, "gold"],
      ],
      8,
    );
    light(x, y + 38 * s, z + 1, 23 * s, 1.15);
  }
  function column(x, z, h, r = 8) {
    box(x, 0, z, r * 2.7, 4, r * 2.7, "marble");
    profile(
      x,
      z,
      [
        [3, r * 1.35],
        [6, r * 1.25, "gold"],
        [8, r * 1.32, "gilt"],
        [10, r, "marble"],
        [12, r * 1.06, "gold"],
        [h - 14, r * 0.81, "flute", 1, 2, 1],
        [h - 13, r * 0.9, "gold"],
        [h - 10, r, "marble"],
        [h - 7, r * 1.36, "gold"],
        [h - 4, r * 1.4, "gilt"],
        [h - 2, r * 1.43, "marble"],
      ],
      14,
    );

    box(x, h - 3, z, r * 3.1, 3, r * 3.1, "gilt", 1.32);
    for (let s of [-1, 1]) {
      orb(x + s * r * 0.82, h - 7, z + r * 0.91, r * 0.35, r * 0.35, "gold", 1.37, 7, 0.6);
      rod([x + s * r * 0.25, h - 11, z + r * 0.98], [x + s * r * 0.79, h - 7, z + r * 0.98], 0.62, "gold", 1.1);
    }
  }
  function emitWindow(x, y, z, w, h, k = 1) {
    box(x, y - 2, z, w + 7, 2.6, 4, "marble", 1.2);
    wall(x, y, z + 0.45, w, h, "window", k);
    for (const d of [-1, 1]) box(x + d * (w / 2 + 1.2), y, z + 1, 1.9, h - w * 0.5, 2, "marble", 1.2);
    arch(x, y + h - w / 2, z + 2, w / 2, 2.5, "marble", 1.4, 8);
    box(x, y + h - 1, z + 2, 3, 5, 2.4, "gold", 1.3);
    if (k > 0.87) light(x, y + h * 0.54, z + 3, w * 1.9, k * 0.27);
  }
  // Les rangs de lucarnes, les tourelles et le lanternon sont des volumes distincts.
  function roof(x, y, z, w, h, d) {
    const l = x - w / 2,
      r = x + w / 2,
      a = z - d / 2,
      b = z + d / 2,
      s = min(44, w * 0.22);
    face([l + s, y + h, z], [r - s, y + h, z], [r, y, b], [l, y, b], "slate", 1.24, w / 66, 1.7);
    face([r - s, y + h, z], [l + s, y + h, z], [l, y, a], [r, y, a], "slate", 0.82, w / 66, 1.7);
    for (let e of [-1, 1]) {
      const P = [x + e * (w / 2 - s), y + h, z];
      face(P, P, [x + (e * w) / 2, y, b], [x + (e * w) / 2, y, a], "slate", e < 0 ? 1.65 : 0.82, 2, 2);
      rod(P, [x + (e * w) / 2, y, b], 1.3);
    }
    box(x, y + h, z, w - s * 2 + 3, 2, 3, "gold");
    box(x, y - 4, z, w + 2, 5, d + 3, "gilt", 1, w / 40, 1);
  }
  function tower(x, z, r, h, crown, id) {
    profile(
      x,
      z,
      [
        [0, r * 1.07],
        [12, r * 1.07, "stone"],
        [17, r, "marble"],
        [h - 26, r, "stone", 0.99, 5, h / 58],
        [h - 23, r * 1.07, "gold"],
        [h - 20, r * 1.07, "marble"],
        [h - 11, r, "stone"],
        [h - 8, r * 1.09, "gold"],
        [h - 4, r * 1.15, "marble"],
        [h, r * 1.18, "gilt", 1.2, 6],
        [h + 11, r * 1.24, "slate", 1.1, 6, 0.22],
        [h + crown * 0.41, r * 0.64, "slate", 1.32, 5, 1.3],
        [h + crown - 6, 2, "slate", 1.22, 3, 1.6],
        [h + crown + 1, 2, "gold"],
      ],
      24,
    );
    for (let v of [h * 0.32, h * 0.67]) round(x, z, v, r * 1.014, v + 3, r * 1.014, "gilt", 1.15, 24, 5);
    for (let j = 0; j < 10; j++) {
      const a = (T * j) / 10 + PI * 0.03,
        p = (t, y) => [x + sin(a) * (r + 1) + cos(a) * t, y, z + cos(a) * (r + 1) - sin(a) * t];
      for (let y of [h * 0.104, h * 0.404, h * 0.733]) {
        let w = r * 0.185;
        face(p(-w, y + h * 0.159), p(w, y + h * 0.159), p(w, y), p(-w, y), "window", 0.45 + rand() * 0.65);
      }
    }
    let end = h + crown;
    orb(x, end, z, 4.3, 6, "gold", 1.65);
    round(x, z, end, 1.8, end + 18, 0, "gold", 2, 5);
    if (id !== undefined) flag(x, end + 6, z, id, 40);
  }
  function dome() {
    const z = -435;
    profile(
      0,
      z,
      [
        [158, 132],
        [234, 132, "stone", 1.15, 10, 1],
        [242, 139, "gilt", 1.4, 10],
        [254, 132, "marble"],
        [315, 132, "stone", 1.16, 12],
        [324, 139, "gilt", 1.2, 8],
        [332, 141, "marble"],
        [335, 141, "gold"],
      ],
      32,
    );
    for (let i = 0; i < 26; i++) {
      let a = (i * T) / 26;
      const point = (d, y, r = 134) => [r * sin(a) + d * cos(a), y, z + r * cos(a) - d * sin(a)];
      face(point(-10, 307), point(10, 307), point(10, 263), point(-10, 263), "window", 0.87);
    }
    for (let j = 0; j < 12; j++) {
      const point = (a, t) => [141 * cos(t) * sin(a), 335 + 151 * sin(t), z + 141 * cos(t) * cos(a)];
      let t = j * 0.117,
        t2 = t + 0.117;
      round(0, z, 335 + 151 * sin(t), 141 * cos(t), 335 + 151 * sin(t2), 141 * cos(t2), "slate", 1.5, 40, 9, 0.257);
      for (let i = 0; i < 20; i++) {
        let a = (T * i) / 20;
        rod(point(a, t), point(a, t2), 2, "gold", 1.8);
      }
    }
    profile(
      0,
      z,
      [
        [478, 27],
        [487, 26, "gold"],
        [490, 19, "stone"],
        [516, 19, "window"],
        [519, 23, "gold"],
        [532, 16, "gold", 1.35],
        [541, 4, "gold", 1.4],
        [552, 1.4, "gold", 1.5],
      ],
      18,
    );
    flag(0, 542, z, 0, 65);
  }
  function facade() {
    dome();
    for (const s of [-1, 1]) {
      box(s * 338, 0, -85, 353, 134, 170, "stone", 1, 5, 2);
      box(s * 454, 0, -324, 121, 128, 389, "stone", 1, 1, 3);
      roof(s * 450, 127, -334, 152, 78, 420);
      roof(s * 334, 138, -76, 368, 86, 180);
      for (let i = 0; i < 6; i++) {
        let x = (209 + i * 46.5) * s;
        emitWindow(x, 17, 1, 23, 37, 0.71 + rand() * 0.41);
        emitWindow(x, 82, 1, 23, 34, 0.5 + rand() * 0.59);
        box(x, 143, 4, 19, 23, 33, "stone", 1.15);
        roof(x, 166, 5, 25, 15, 37);
        wall(x, 144, 21, 12, 19, "window", 0.66 + rand() * 0.42);
      }
      for (let i = 0; i < 7; i++) box((186 + i * 46.5) * s, 4, 2, 6, 128, 4, "marble", 0.91, 1, 5);
      for (let [y, h, d, m] of [
        [0, 11, 8, "stone"],
        [62, 4, 6, "marble"],
        [66, 1.4, 7, "gold"],
        [121, 2, 8, "gold"],
        [125, 8, 11, "marble"],
      ])
        box(s * 331, y, 3, 363, h, d, m, 1.1, 6);
      for (let x of [256, 422]) {
        box(x * s, 184, -82, 14, 65, 21, "stone", 1.18);
        box(x * s, 248, -82, 17, 5, 26, "gilt");
      }
      tower(500 * s, -515, 47, 218, 162, s === 1 ? 4 : 3);
      tower(231 * s, -522, 44, 274, 155, s === 1 ? 2 : 1);
      tower(500 * s, -20, 43, 207, 146, s === 1 ? 6 : 5);
      tower(162 * s, -5, 36, 207, 131, s < 0 ? 7 : undefined);
    }
    // Grande entrée sud, ouverture de 68 unités à x=2080.
    gate(0, 0, 34, 51, 172, 162);
    for (let s of [-1, 1]) {
      for (let x of [54, 103]) {
        column(x * s, 19, 92, 7);
        box(x * s, 0, 9, 14, 91, 20, "marble", 0.81);
      }
      for (let x of [79, 128]) emitWindow(s * x, 17, 1, 21, 48, 0.84);
      for (let x of [33, 66, 100]) emitWindow(s * x, 107, 1, 22, 47, 1.03);
      lantern(s * 48, 0, 26, 1);
      wall(s * 116, 90, 3, 16, 76, "damask", 1.24, 1, 1);
    }
    emitWindow(0, 107, 1, 22, 47, 1.05);
    box(0, 91, 13, 228, 7, 40, "marble", 1.23, 6);
    box(0, 98, 13, 239, 3, 45, "gilt", 1.2, 8);

    for (let i = 0; i < 31; i++) {
      if (i % 5 === 0) box((i - 15) * 7.1, 101, 32, 4.2, 10, 5, "marble", 1.08);
      else
        profile(
          (i - 15) * 7.1,
          32,
          [
            [101, 1.67],
            [103, 1.3, "gold"],
            [106, 1.64, "marble"],
            [110, 1.04, "marble"],
          ],
          6,
          1.2,
        );
    }
    box(0, 110, 32, 224, 1.45, 7, "gilt", 1.2, 10);
    box(0, 111, 32, 224, 1.1, 7.2, "marble", 1.26, 7);
    wall(0, 88.8, 36, 115, 12, "name", 1.65);
    roof(0, 171, -116, 301, 93, 260);
    for (let j = 0; j < 8; j++) {
      const w = 302 - 37 * j;
      box(0, 163 + j * 13, 1, w, 14, 5, "stone", 1.14, w / 70, 0.24);
      for (const s of [-1, 1]) box(s * (w / 2 - 9), 174 + j * 13, 2, 21, 4, 7, "gilt", 1.4);
    }
    box(0, 166, 3, 293, 5, 8, "gilt", 1.16, 6);
    wall(0, 177, 6, 53, 56, "shield", 1.55);
    orb(0, 267, 3, 4, 5, "gold", 2);
    for (const s of [-1, 1]) {
      mode = s === -1 ? 1 : 2;
      box(s * 17, 0, -3.6, 34, 86, 4, "door", 1.06);
      for (let j of [9, 40, 71]) box(s * 17, j, -1, 33, 1.9, 0.65, "gilt", 1.2);
      for (let j of [2, 32]) box(s * j, 0.4, -1, 1.8, 84, 1, "gold");
      orb(6 * s, 33, 0.3, 1.6, 1.7, "gold", 1.6);
      mode = 0;
    }
  }
  facade();
  range(-8, 4000);

  // Les parterres et la fontaine conservent leurs emplacements de la carte.
  // Tessellation des sols pour les dégradés de lumière entre les lanternes.
  function pavement(x, y, z, w, d, m, k, repeatX, repeatY, step = 22) {
    const countX = Math.ceil(w / step),
      countY = Math.ceil(d / step);
    function point(i, j) {
      const u = i / countX,
        v = j / countY;
      const X = x + (u - 0.5) * w,
        Z = z + (v - 0.5) * d,
        a = abs(X);
      const edge = indoor ? min(w * (0.5 - abs(u - 0.5)), d * (0.5 - abs(v - 0.5))) : Z;
      let shade = 0.57 + 0.43 * min(1, max(0, edge / 18));
      if (indoor) {
        const narrow = Z > -360 && Z < -105;
        const lamp = narrow
          ? min(abs(Z + 145), abs(Z + 205), abs(Z + 258), abs(Z + 319))
          : min(abs(Z + 534), abs(Z + 504));
        const distance = hypot(a - (narrow ? 74 : 64), lamp);
        const glow = 1 / (1 + (distance * distance) / 190);
        shade *= (0.96 + 0.12 * cos(Z * 0.066)) * (0.36 + 0.64 * min(1, distance / 9));
        if (narrow) shade *= 0.49 + 0.51 * min(1, hypot(a - 82, min(abs(Z + 128), abs(Z + 232), abs(Z + 334))) / 19);
        return [X, y, Z, u * repeatX, v * repeatY, shade, glow];
      }
      const pool = hypot(X, Z - 379);
      shade *= 0.52 + 0.48 * min(1, max(0, (pool - 56) / 23));
      shade *= 0.42 + 0.58 * min(1, hypot(a - 54, Z - 19) / 16);
      if (a > 75 && a < 159) shade *= 0.57 + 0.43 * min(1, abs(((Z - 11) % 194) - 119) / 30);
      const lamp = hypot(
        a - 110,
        min(
          abs(Z - 40),
          abs(Z - 122),
          abs(Z - 207),
          abs(Z - 268),
          abs(Z - 345),
          abs(Z - 460),
          abs(Z - 581),
          abs(Z - 686),
        ),
      );
      const door = hypot(a - 48, Z - 26);
      const glow = 1 / (1 + (lamp * lamp) / 360) + 1 / (1 + (door * door) / 225);
      return [X, y, Z, u * repeatX, v * repeatY, shade, glow];
    }
    function push(p) {
      vertex(p, p[3], p[4], I[m], p[5] * k);
      data[n - 4] += p[6] * 0.79;
      data[n - 3] += p[6] * 0.4;
      data[n - 2] += p[6] * 0.11;
    }
    let row = Array.from({ length: countX + 1 }, (_, i) => point(i, 0));
    for (let j = 1; j <= countY; j++) {
      let next = Array.from({ length: countX + 1 }, (_, i) => point(i, j));
      for (let i = 0; i < countX; i++) {
        push(row[i]);
        push(row[i + 1]);
        push(next[i + 1]);
        push(row[i]);
        push(next[i + 1]);
        push(next[i]);
      }
      row = next;
    }
  }
  function grounds() {
    slab(0, -1.4, 330, 2850, 2510, "grass", 1.17, 31, 34);
    // Bassin en contrebas et ses deux pavillons sur le quai sud de la carte.
    pavement(0, -0.87, 561, 84, 112, "paving", 1.18, 1, 2, 16);
    pavement(0, -0.69, 679, 506, 167, "paving", 1.14, 8, 3, 22);
    round(0, 679, -0.52, 159, 1.4, 159, "marble", 1.32, 52, 16, 1, 0.4);
    round(0, 679, 1.4, 159, 1.4, 149, "gilt", 1.62, 52, 32, 1, 0.4);
    round(0, 679, 1.4, 149, 0.17, 148, "slate", 1.4, 52, 32, 1, 0.4);
    round(0, 679, 0.15, 148, 0.15, 0, "pool", 1.35, 52, 12, 4, 0.4);
    for (const s of [-1, 1]) {
      const x = 201 * s;
      profile(
        x,
        679,
        [
          [-1, 39],
          [3, 39, "marble"],
          [4, 36, "gilt"],
          [6, 34, "marble"],
          [6, 0, "slate"],
        ],
        24,
        1.35,
      );
      for (let j = 0; j < 8; j++) {
        const u = x + 27 * sin((j * T) / 8),
          v = 679 + 27 * cos((j * T) / 8);
        profile(
          u,
          v,
          [
            [6, 4],
            [10, 4, "gilt"],
            [11, 2.4, "marble"],
            [53, 2.1, "flute"],
            [56, 4, "gold"],
          ],
          8,
          1.53,
        );
      }
      profile(
        x,
        679,
        [
          [55, 34],
          [58, 36, "gilt"],
          [61, 36, "slate"],
          [63, 35, "gold"],
          [74, 31, "slate", 1.3, 6],
          [82, 24, "slate", 1.4, 5],
          [90, 13, "slate", 1.31, 4],
          [92, 5, "gilt"],
          [99, 0, "gold"],
        ],
        24,
        1.25,
      );
      for (let i = 0; i < 8; i++) {
        const a = (i * T) / 8;
        let old;
        for (const [h, r] of [
          [63, 35.6],
          [74, 31.8],
          [82, 24.8],
          [90, 13.7],
          [92, 5.4],
        ]) {
          const pt = [x + r * cos(a), h, 679 + r * sin(a)];
          if (old) rod(old, pt, 0.66, "gold", 1.84);
          old = pt;
        }
      }
      orb(x, 45, 679, 4, 8, "window", 1.83, 7);
      light(x, 46, 679, 62, 0.93);
      for (let i = 0; i < 6; i++) lantern(s * (12 + 29 * i), 0, 754, 0.67);
      for (const z of [530, 557, 584]) box(s * 43, 0, z, 4, 5, 21, "hedge", 1.38);
    }
    pavement(0, -0.8, 253, 189, 505, "paving", 1.22, 2, 6, 12);
    pavement(0, -0.65, 66, 800, 132, "paving", 1.18, 13, 2, 11);
    pavement(0, -0.44, 170, 1550, 75, "paving", 0.78, 22, 1, 16);
    for (let x of [-84, 84]) {
      slab(x, -0.34, 215, 5, 430, "ornament", 1, 1, 18);
      slab(x + 4, -0.31, 215, 1, 430, "gold", 1, 1, 22);
    }
    slab(0, -0.28, 71, 92, 92, "compass", 1.58);
    slab(0, -0.23, 379, 316, 160, "scrollbed", 1.44);
    for (let s of [-1, 1]) {
      for (let [x, z, w, h] of [
        [372, 283, 236, 110],
        [372, 452, 236, 100],
        [500, 86, 187, 94],
      ]) {
        let a = x * s;
        slab(a, 0, z, w - 4, h - 4, "parterre", 1.55);
        for (let j of [-1, 1]) {
          box(a + (j * w) / 2, -1, z, 6, 9, h, "hedge", 1.12, 3);
          box(a, -1, z + (j * h) / 2, w, 9, 6, "hedge", 1.1, 4);
          for (let i = 0; i < 16; i++) {
            let x0 = a + j * (w / 4) + cos((i * PI) / 8) * w * 0.19,
              z0 = z + sin((i * PI) / 8) * h * 0.34;
            orb(x0, 1.3, z0, 6.6, 4.7, "hedge", 1.37, 5);
          }
        }
      }
      for (const z of [40, 122, 207, 268, 345, 460, 581]) {
        lantern(110 * s, 0, z, 1.08);
        box(110 * s, -1, z, 12, 4, 12, "stone");
      }
      for (let x of [112, 166, 222, 372, 412]) {
        const z = 24;
        profile(
          s * x,
          z,
          [
            [0, 8],
            [1.4, 9, "gold"],
            [11, 11, "slate", 1.7],
            [12, 11, "gold"],
            [16, 13, "gilt"],
            [17, 4, "hedge"],
            [23, 3, "wood"],
          ],
          8,
        );
        orb(s * x, 29, z, 11, 15, "hedge", 1, 9);
      }
      for (const u of [56, 151, 248, 363]) {
        profile(
          s * u,
          119,
          [
            [0, 5],
            [2, 6, "gold"],
            [10, 7, "marble"],
            [11, 8, "gilt"],
          ],
          9,
        );
        for (let j = 0; j < 3; j++) orb(u * s, 16 + j * 7, 119, 7.3 - j * 1.51, 7.2, "hedge", 1.45, 8);
      }
      for (let x = 162; x <= 800; x += 77) lantern(s * x, 0, 208, 0.88);
      for (const z of [310, 505]) {
        box(s * 182, 0, z, 37, 11, 41, "marble");
        box(s * 182, 11, z, 40, 3, 44, "gilt");
        orb(s * 182, 26, z, 16, 19, "hedge");
      }
      for (let i = 0; i < 135; i++) {
        let x = s * (570 + rand() * 505),
          z = -750 + rand() * 1320;
        tree(x, z, 76 + rand() * 138, rand() > 0.42);
      }
      for (let i = 0; i < 14; i++) {
        tree(s * (208 + rand() * 40 + (i > 10 ? 105 : 0)), 226 + i * 36, 58 + rand() * 40, true);
        tree(s * (488 + rand() * 65), 172 + i * 48, 80 + rand() * 82, rand() > 0.4);
      }
      for (let i = 0; i < 14; i++) {
        const x = s * (300 + rand() * 640),
          z = 595 + rand() * 225;
        tree(x, z, 98 + rand() * 162, rand() > 0.56);
      }
      for (let i = 0; i < 3; i++) {
        const z = 260 + i * 90;
        for (let j = 0; j < 4; j++)
          orb(s * (184 + sin(j * 3.73) * 8), 12 + cos(j * 1.3) * 2, z + j * 13, 12, 16, "hedge", 1, 7);
      }
      // Petites guérites du parvis.
      const x = 66 * s;
      box(x, 0, 26, 17, 32, 14, "ornament");
      roof(x, 32, 26, 24, 17, 20);
      wall(x, 1, 33.2, 12, 29, "wood", 0.76);
      wall(x, 20, 33.4, 7, 8, "window", 0.85);
    }
    const z = 379;
    profile(
      0,
      z,
      [
        [-1, 62],
        [2, 62, "marble"],
        [4, 58, "gold"],
        [9, 58, "stone"],
        [11, 60, "gilt"],
        [14, 59, "marble"],
        [14, 52, "marble"],
        [12, 52, "slate"],
        [12, 0, "glass", 0.65],
      ],
      32,
    );
    profile(
      0,
      z,
      [
        [10, 16],
        [22, 9, "marble"],
        [30, 25, "gold"],
        [34, 26, "marble"],
        [36, 9, "gold"],
        [47, 7, "marble"],
        [52, 16, "gold"],
        [55, 17, "marble"],
        [55, 0, "marble"],
      ],
      18,
    );
    for (let j = 0; j < 12; j++) {
      let a = (j * PI) / 6;
      for (let i = 0; i < 8; i++) {
        const p = (u) => [(13 + u * 36) * sin(a), 54 + 26 * u - 68 * u * u, z + (13 + u * 36) * cos(a)];
        rod(p(i / 8), p((i + 1) / 8), 0.6, "glass", 1.45);
      }
    }
    // Chevaux cabrés sur les socles d'origine.
    function horse(x, h, z, s, m) {
      const at = (u, v, w) => [x + u * s, h + v, z + w];
      const part = (u, v, w, a, b, d) => orb(...at(u, v, w), a, b, m, 1.55, 9, d / a);
      part(0, 22, 0, 9, 11, 6);
      part(-4, 30, 0, 7, 9, 5);
      part(4, 16, 0, 7, 7, 6);
      part(-4, 39, 0, 5, 10, 4);
      part(-9, 44, 0, 7.5, 4.7, 3.8);
      part(-15, 41, 0, 4, 3.2, 3);
      for (const f of [-1, 1]) {
        const limb = (a, b, c, d, e, l = 2) => rod(at(a, b, e), at(c, d, e), l, m, 1.45);
        limb(4, 18, 8, 7, f * 3, 3);
        limb(8, 7, 4, 0, f * 3, 1.9);
        limb(-4, 28, -15, 29 + f * 2, 4 * f, 2.4);
        limb(-15, 29 + f * 2, -18, 22 + f * 2, 4 * f, 1.7);
        limb(-6, 46, -7, 51, f * 2, 1.6);
        part(5, 1, f * 3, 2, 1.5, 2);
        part(-18, 22 + f * 2, f * 4, 2, 2, 2);
      }
      rod(at(7, 19, 0), at(16, 11, 0), 2.6, m);
      rod(at(16, 11, 0), at(25, 6, 0), 2.1, m);
    }
    horse(0, 55, z, 1, "marble");
    for (let s of [-1, 1])
      for (let [x, z] of [
        [300, 106],
        [132, 320],
        [132, 514],
      ]) {
        box(s * x, -1, z, 55, 26, 34, "marble");
        box(s * x, 25, z, 57, 3, 36, "gilt");
        box(s * x, 28, z, 60, 4, 38, "marble");
        horse(s * x, 32, z, s, "gold");
        wall(s * x, 6, z + 17.15, 12, 14, "shield", 1.56);
      }
  }
  function tree(x, z, h, fir) {
    const w = h * (fir ? 0.57 : 1.04),
      a = rand() * PI;
    mode = 5;
    for (let i = 0; i < 3; i++) {
      const dx = w * 0.5 * sin(a + (i * PI) / 3),
        dz = w * 0.5 * cos(a + (i * PI) / 3);
      face(
        [x - dx, h, z - dz],
        [x + dx, h, z + dz],
        [x + dx, -3, z + dz],
        [x - dx, -3, z - dz],
        fir ? "pine" : "oak",
        0.69 + rand() * 0.32,
        1,
        1,
        0.46,
      );
    }
    mode = 0;
  }
  // Ombres des tours et des corniches. La grille de profondeur est calculée une seule fois
  // au chargement du plan, selon la direction rasante de la lumière extérieure.
  function bakeSun(limit) {
    const w = 768,
      scale = 0.55,
      altitude = new Float32Array(w * w);
    const X = (i) => (data[i] + data[i + 1] * 0.78) * scale + w * 0.5;
    const Z = (i) => (data[i + 2] - data[i + 1] * 0.39) * scale + w * 0.5;
    for (let i = 0; i < limit; i += 30) {
      if (data[i + 9] !== 0 || data[i + 5] === I.window) continue;
      let h = data[i + 1],
        b = data[i + 11] - h,
        c = data[i + 21] - h;
      if (h + max(0, b, c) < 1) continue;
      let x = X(i),
        z = Z(i),
        x2 = X(i + 10),
        x3 = X(i + 20),
        z2 = Z(i + 10),
        z3 = Z(i + 20);
      const area = (x2 - x) * (z3 - z) - (x3 - x) * (z2 - z);
      if (abs(area) < 0.16) continue;
      const l = max(0, Math.ceil(min(x, x2, x3))),
        r = min(w - 1, Math.floor(max(x, x2, x3)));
      const u = max(0, Math.ceil(min(z, z2, z3))),
        d = min(w - 1, Math.floor(max(z, z2, z3)));
      const dx = (z3 - z) / area,
        dz = (x - x3) / area,
        ex = (z - z2) / area,
        ez = (x2 - x) / area;
      for (let v = u; v <= d; v++) {
        let s = (l - x) * dx + (v - z) * dz,
          t = (l - x) * ex + (v - z) * ez;
        for (let p = v * w + l, e = v * w + r; p <= e; p++, s += dx, t += ex) {
          if (s >= 0 && t >= 0 && s + t <= 1) altitude[p] = max(altitude[p], h + b * s + c * t);
        }
      }
    }
    for (let i = 0; i < limit; i += 10) {
      if (data[i + 9] || data[i + 5] === I.window || data[i + 5] === I.glass || data[i + 5] === I.name) continue;
      const x = Math.round(X(i)),
        z = Math.round(Z(i)),
        h = data[i + 1] + 3.6;
      if (x <= 1 || x >= w - 2 || z <= 1 || z >= w - 2) continue;
      let occ = 0;
      for (let k = -1; k <= 1; k++)
        for (let j = -1; j <= 1; j++) {
          if (altitude[(z + k) * w + x + j] > h) occ++;
        }
      data[i + 6] *= 1.1 - 0.049 * occ;
      data[i + 7] *= 1.05 - 0.036 * occ;
      data[i + 8] *= 1.0 - 0.019 * occ;
    }
  }
  grounds();
  bakeSun(n);
  range(6, 4000);
  indoor = true;
  function chandelier(x, z, r, h, ceiling) {
    rod([x, h, z], [x, ceiling, z], 0.6, "gold", 1.3);
    profile(
      x,
      z,
      [
        [h - 9, 0],
        [h - 6, 3, "gold"],
        [h - 4, 2, "gilt"],
        [h - 1, 4, "gold"],
        [h + 3, 3, "gold"],
        [h + 7, 2, "gilt"],
        [h + 10, 1, "gold"],
      ],
      10,
      1.5,
    );
    for (let i = 0; i < 12; i++) {
      let a = (i * PI) / 6;
      const at = (d, k) => [x + sin(a) * d, h + k, z + cos(a) * d];
      const p = at(r, -2),
        q = at(r, 4);
      rod(at(0, 0), at(r * 0.72, -5), 0.67, "gold", 1.5);
      rod(at(r * 0.72, -5), p, 0.56, "gold", 1.7);
      rod(p, q, 0.82, "ivory", 1.5);
      rod(at(0.1, 10), p, 0.25, "gilt", 1.58);
      orb(...at(r * 0.75, -7), 0.76, 1.7, "glass", 1.7, 5);
      mode = 4;
      orb(...q, 0.69, 1.46, "ivory", 1.86, 5);
      mode = 0;
      light(...q, 6.6, 0.88);
    }
    light(x, h, z, 38, 0.44);
  }
  function room(x1, x2, z1, z2, h, width) {
    const x = (x1 + x2) / 2,
      z = (z1 + z2) / 2,
      w = x2 - x1,
      d = z2 - z1;
    pavement(x, 0, z, w, d, "floor", 1.13, w / 53, d / 53, 11);
    pavement(x, 0.12, z, width, d, "carpet", 1.42, 1, d / 53, 10);
    slab(x, h + 0.1, z, w + 1, d + 1, "wood", 0.89, Math.round(w / 48), Math.round(d / 47));
    for (let i = 0; i <= 4; i++) box(x, h - 2, z1 + i * d * 0.25, w, 2, 3, "gilt", 0.97, w / 45);
    for (const s of [-1, 1]) {
      const u = (s * w) / 2;
      side(u, 0, z, d, h, "damask", 1.27, d / 37, h / 40);
      for (let [v, k, b, m] of [
        [0, 5, 2, "marble"],
        [5, 15, 1, "wood"],
        [20, 2, 2, "gold"],
        [h - 12, 2, 2, "gold"],
        [h - 10, 4, 4, "marble"],
        [h - 6, 3, 6, "gilt"],
      ])
        box(u - s * b * 0.45, v, z, b, k, d, m, 1.1, Math.round(d / 25), 1);
      let count = Math.max(2, Math.round(d / 40));
      for (let i = 0; i < count; i++) {
        let a = z1 + ((i + 0.5) * d) / count;
        side(u - s * 0.22, 23, a, d / count - 4, h - 37, "panel", 1.12);
        if (w < 200) {
          side(u - s * 0.32, 30, a, d / count - 10, h - 50, "glass", 0.81);
          side(u - s * 0.4, 30, a, d / count - 10, 3, "gilt", 1.36);
        }
      }
    }
  }
  function portico(z, r, span, h) {
    gate(0, z, r, 49, h, span, "damask", 1.26);
    box(0, h - 4, z + 1, 2 * span, 3, 6, "gilt", 1.37, Math.round(span / 18));
    for (let s of [-1, 1]) {
      column(s * (r + 12), z + 8, h, 7);
      for (let x = r + 36; x < span - 5; x += 32) {
        wall(x * s, 7, z + 0.5, 28, h - 18, "panel", 1.04);
        if (x < span - 28) lantern(s * x, 0, z + 4, 0.82);
      }
    }
  }
  // Chambre d'entrée de 414 × 95 et galerie de 184 × 251.
  room(-207, 207, -107, -0.5, 110, 48);
  portico(-102, 42, 207, 110);
  slab(0, 0.17, -54, 78, 78, "compass", 1.22);
  for (let s of [-1, 1]) {
    for (let z of [-18, -70]) column(s * 128, z, 110, 8);
    box(96 * s, 0, -94, 44, 19, 12, "wood");
    box(s * 96, 19, -94, 48, 3, 15, "marble");
    lantern(96 * s, 22, -94, 0.58);
  }
  chandelier(0, -54, 18, 73, 110);
  range(-108, 1500);
  room(-92, 92, -363, -102, 108, 52);
  portico(-358, 32, 92, 109);
  for (let z of [-128, -232, -334]) {
    for (let s of [-1, 1]) column(s * 82, z, 108, 7.8);
    arch(0, 43, z + 2, 71, 6, "marble", 1.04, 30, 6);
    arch(0, 43, z + 2.25, 71, 1, "gold", 1.44, 30);
  }
  // Paires de pavillons dans l'ordre des travées de la carte.
  function standard(x, y, z, idx) {
    const s = x > 0 ? 1 : -1;
    rod([x + s * 17, y + 18, z], [x - s * 15, y + 18, z], 0.74, "gold", 1.54);
    orb(x - s * 16, y + 18, z, 1.4, 1.4, "gold", 1.74, 7);
    wall(x, y, z, 29, 17, "flag" + idx, 1.56);
    wall(x, y - 0.88, z, 29, 1.11, "gilt", 1.51);
    for (let j = -2; j <= 2; j++) rod([x + 6 * j, y, z], [x + 6 * j, y - 2, z], 0.25, "gold", 1.32);
  }
  for (const s of [-1, 1]) {
    standard(59 * s, 43, -154, s < 0 ? 6 : 7);
    standard(59 * s, 43, -244, s < 0 ? 4 : 5);
    standard(59 * s, 43, -340, s < 0 ? 2 : 3);
  }
  for (let z of [-205, -258, -145, -319]) for (let s of [-1, 1]) lantern(s * 74, 0, z, 1.25);
  for (let z of [-180, -290]) chandelier(0, z, 17, 71, 108);
  range(-364, 550);
  room(-207, 207, -573, -358, 136, 56);
  wall(0, 0, -573, 414, 137, "damask", 1.25, 11, 4);
  for (let i of [-1, 1]) {
    for (let x of [120, 175]) {
      wall(i * x, 11, -572, x === 120 ? 36 : 32, 113, "panel", 1.25);
      wall(i * x, 19, -571, 24, 94, "glass", 1.27);
      light(i * x, 63, -567, 89, 0.54);
    }
    for (let z of [-514, -430]) {
      column(i * 175, z, 136, 9);
      column(i * 90, z + 10, 136, 9);
    }
    slab(i * 135, 0.2, -420, 76, 86, "compass", 1.15);
    standard(70 * i, 54, -515, i < 0 ? 0 : 1);
    chandelier(i * 135, -420, 24, 82, 136);
    for (let j = -1; j < 2; j++) {
      box(135 * i + j * 20, 0, -554, 19, 13, 24, "wood");
      box(135 * i + j * 20, 12, -565, 19, 30, 4, "panel");
    }
    for (let z of [-534, -504]) lantern(64 * i, 0, z, 1.28);
  }
  for (let j = 0; j < 3; j++) {
    const w = 172 - 24 * j,
      z = -486 - j * 8,
      d = z + 573;
    box(0, 4 * j, -573 + d / 2, w, 4, d, "marble", 1.29, 6, 1);
    box(0, j * 4 + 3.1, z, w + 2, 1.14, 1.2, "gilt", 1.71, 7);
    slab(0, j * 4 + 4.18, -573 + d / 2, 80, d, "carpet", 1.04, 1, 1.8);
  }
  // Dais, tentures et trône en velours bleu au point (2080, 3682).
  for (let i = -20; i <= 20; i++) {
    let x = i * 4;
    wall(x, 10, -565 + sin(x * 0.5) * 2, 4.6, 119, "damask", 0.84 + sin(i * 1.6) * 0.36, 0.1, 3);
  }
  for (let s of [-1, 1]) {
    column(79 * s, -549, 136, 8);
    column(44 * s, -557, 136, 5);
    box(53 * s, 12, -556, 10, 30, 10, "marble");
    orb(53 * s, 47, -556, 6, 8, "gold", 1.4);
  }

  box(0, 120, -537, 170, 5, 54, "gilt", 1.38, 4);
  slab(0, 119.8, -537, 164, 50, "wood", 0.66, 6, 2);
  for (let i = -9; i <= 9; i++) {
    let x = i * 8.6;
    rod([x, 110, -508.5], [x, 106 + cos(i * 1.1), -508.5], 0.33, "gold", 1.82);
    orb(x, 105.5 + cos(i * 1.1), -508.5, 1.1, 1.9, "gold", 1.62, 6);
  }
  for (let s of [-1, 1])
    for (let i = 0; i < 7; i++) {
      let x = s * (79 - i * 3.3),
        slack = 16 * sin(i * 0.36);
      rod([x, 110, -515], [s * 73, 70 - slack, -525], 3.7, "damask", 1.26 - 0.5 * cos(i * 2.7));
      rod([s * 73, 70 - slack, -525], [x, 12, -522], 3.7, "damask", 1.24 - 0.6 * cos(i * 2.7));
      rod([s * 67, 54, -520], [s * 79, 57, -520], 1.53, "gold", 1.25);
    }
  wall(0, 109, -509, 171, 13, "ornament", 1.09, 6, 1);
  wall(0, 94, -559, 24, 24, "shield", 1.42);
  // Couronne du trône avec fleurons en or.
  profile(
    0,
    -549,
    [
      [79, 11],
      [81, 12, "gilt"],
      [82, 11, "gold"],
      [84, 11, "gold"],
    ],
    20,
    1.5,
  );
  for (let i = 0; i < 12; i++) {
    const a = (i * T) / 12,
      x = 11 * cos(a),
      z = -549 + 11 * sin(a),
      h = 88 + (i % 2) * 3;
    rod([x, 82, z], [x * 1.21, h, z + (z + 549) * 0.2], 1.23, "gold", 1.45);
    orb(x * 1.21, h, z + (z + 549) * 0.2, 1.32, 1.82, "gold", 1.78, 7);
  }

  box(0, 13, -538, 36, 13, 24, "wood");
  box(0, 13, -538, 39, 2, 27, "gilt", 1.22);
  box(0, 24, -538, 39, 3, 27, "gilt", 1.42);
  wall(0, 15, -525.5, 35, 9, "ornament", 1.45, 3, 1);
  for (let i of [-1, 1])
    for (let z of [-526, -549]) {
      profile(
        i * 18,
        z,
        [
          [12, 3],
          [14, 2, "gold"],
          [16, 2.4, "gilt"],
          [22, 1.5, "gold"],
          [26, 2.3, "gold"],
        ],
        12,
        1.3,
      );
    }
  box(0, 26, -537, 37, 5, 26, "damask", 1.81);
  box(0, 28, -549, 36, 49, 6, "gilt", 1.4);
  wall(0, 31, -545.5, 31, 44, "panel", 1.7);
  wall(0, 34, -545, 27, 38, "damask", 1.83, 1, 1);
  for (let j = 0; j < 7; j++)
    for (let i = -1; i <= 1; i++) orb(i * 7 + (j % 2 ? 3 : 0), 37 + 5 * j, -544.7, 0.53, 0.53, "gold", 1.85, 5);
  for (let j = 0; j < 5; j++) box(0, 73 + j * 1.35, -549, 39 - j * 4, 2, 8, "gilt", 1.4);
  for (let i of [-1, 1]) {
    box(i * 18, 27, -536, 5, 10, 24, "gold", 1.25);
    box(i * 18, 18, -548, 3, 62, 4, "gold", 1.5);
    orb(i * 18, 81, -548, 3, 5, "gold", 1.64);
    orb(i * 17, 38, -524, 3, 3, "gold", 1.45);
  }
  for (let i = -3; i <= 3; i++) {
    const y = 85 - abs(i) * 2.6;
    round(i * 4, -549, 77, 2.5, y, 1, "gold", 1.6, 6);
    orb(i * 4, y, -549, 1.5, 1.5, "ivory", 1.46, 6);
  }
  light(0, 83, -543, 32, 0.39);
  range(-585, 230);
  return { vertices: data.subarray(0, n), lights, ranges };
}
