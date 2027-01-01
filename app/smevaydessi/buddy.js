// Peepo pendant la partie : il marche sur la barre de progression, puis vit sa vie pendant que tu réfléchis.
const buddy = (() => {
  const { put, dot, disc, line, pix, twin, paintDoll, mixPose, gait, puff, confetti, dizzyStars, ease } = dollhouse;
  const { wave, loop, toss, notes, shout, letter, markAsk, markBang, stage, refresh, wornLook, plainLook } = dollhouse;
  // La toile dépasse un peu de la barre : en bas pour ses jambes, sur les côtés pour ses gestes.
  const above = 72,
    below = 14,
    edge = 12;
  const castlePix = twin(`
    ....a............. ...aBa............ ..acBBa........... ..acBBa.........aa .acBBBBa.......acB .acBBBBa......acBB
    acBBBBBBa.....acBB abbbbbbba....acBBB .aaaaaaa.....acBBB .aWvvvNa....acBBBB .aWvvvNa....abbbbb .aWvaaNa....aaaaaa
    .aWvYYNa.....aWvvv .aWvYYNa.....aWvva .aWvvvNaaa.aaaWvaY .aWvvvNavaavavWvaY .aWvvvNavvvvvvWvvv .aWvvvNaNNNNNNWvvv
    .aWvvvNavvvvvvWvvv .aWvaaNavvvvvvWvaa .aWvYYNavvvvvvWaSS .aWvYYNavvvvvvWaSs .aWvvvNavvvvvvWaSS .aWvvvNavvvvvvWaSS
    .aWvvvNavvvvvvWaSS .aNNNNNaNNNNNNNaSS`);
  const bookPix = [
    pix(`
      aaaaaaaa.aaaaaaaa aWWWWWWWaWWWWWWWa aWnnnnWWaWWnnnnWa aWWWWWWWaWWWWWWWa aWnnnWWWaWWnnnnWa aWWWWWWWaWWWWWWWa
      aRRRRRRRaRRRRRRRa .aaaaaaaaaaaaaaa.`),
    pix(`
      aaaaaaaaaWaaaaaaa aWWWWWWaWWaWWWWWa aWnnnnWaWWaWnnnWa aWWWWWWaWWaWWWWWa aWnnnWWWaWaWnnnWa aWWWWWWWaaaWWWWWa
      aRRRRRRRaRRRRRRRa .aaaaaaaaaaaaaaa.`),
  ];
  const cupPix = pix(".aaaaaa.. aWWWWWaaa aWdWdWa.a aWWWWWaa. .avvva... ..aaa....");
  const dropPix = pix(".a. aCa aca .a.");
  let b = null;

  /* Chaque occupation : combien de temps, quelle pose, et ce qui se dessine par-dessus. */
  const akimbo = { L: [-10, -12, 1], R: [10, -12, -1] };
  const acts = {
    stand: { time: 1.6, pose: () => ({ mouth: "calm" }) },
    // Il lit la question, puis les réponses, de gauche à droite.
    study: {
      time: 3.4,
      pose: (t) => ({
        gy: 1,
        gx: Math.round(loop(t, 1.7) * 3.4 - 2),
        hy: 1,
        ...akimbo,
        mouth: "flat",
        lean: wave(t, 0.3),
      }),
    },
    think: {
      time: 3.6,
      pose: (t) => ({
        R: [4, -23 + (loop(t, 0.9) < 0.3 ? 1 : 0)],
        L: [3, -13],
        over: "R",
        gy: -1,
        gx: t < 1.8 ? 1 : -2,
        turn: t < 1.8 ? 1 : -1,
        tilt: 1,
        mouth: "flat",
      }),
      over(g, x, y, t) {
        if (t > 0.7) put(g, markAsk, x + 17, y - 50 + wave(t, 0.9, 1.2));
      },
    },
    scratch: {
      time: 2.6,
      pose: (t) => ({
        L: [-10, -36 + wave(t, 3.4, 2)],
        over: "L",
        tilt: 2,
        gy: -1,
        gx: 1,
        R: [10, -12, -1],
        mouth: "flat",
      }),
    },
    tap: {
      time: 3.2,
      pose: (t) => ({ ...akimbo, r: [7, loop(t, 0.5) < 0.5 ? -3 : 0], mouth: "flat", tilt: -1, lid: 1 }),
    },
    pace: {
      time: 4.6,
      move: (t) => {
        const u = t / 4.6;
        return u < 0.42 ? -u / 0.42 : u < 0.54 ? -1 : u < 0.96 ? (u - 0.54) / 0.42 - 1 : 0;
      },
      pose(t) {
        const u = t / 4.6,
          walks = u < 0.42 || (u > 0.54 && u < 0.96),
          way = u < 0.5 ? -1 : 1;
        if (!walks) return { ...akimbo, gy: -1, mouth: "flat" };
        // Les mains dans le dos, comme un général.
        return { ...stride(way), L: [-way * 6, -13], R: [-way * 6, -12], gy: 1, mouth: "flat" };
      },
    },
    sit: { time: 6, sat: true, pose: (t) => ({ ...perch(t), mouth: loop(t, 6) > 0.5 ? "smile" : "calm" }) },
    read: {
      time: 6.4,
      sat: true,
      pose: (t) => ({
        ...perch(t, 0.3),
        L: [-7, -17],
        R: [7 - (loop(t, 1.9) > 0.86 ? 5 : 0), -17],
        gy: 1,
        gx: Math.round(loop(t, 0.95) * 3 - 2),
        hy: 1,
        mouth: loop(t, 6.4) > 0.72 ? "smile" : "calm",
      }),
      over: (g, x, y, t) => put(g, bookPix[loop(t, 1.9) > 0.86 ? 1 : 0], x - 8, y - 14),
    },
    watch: {
      time: 2.8,
      pose: (t) => ({
        L: [-2, -18],
        R: t > 1.2 && loop(t, 0.5) < 0.5 ? [2, -19] : t > 1.2 ? [6, -21] : [10, -12, -1],
        gy: 1,
        gx: -1,
        hy: 1,
        r: [7, loop(t, 0.4) < 0.5 ? -2 : 0],
        mouth: "flat",
      }),
      over(g, x, y) {
        dot(g, "a", x - 6, y - 22, 6, 6);
        dot(g, "d", x - 5, y - 21, 4, 4);
        dot(g, "W", x - 4, y - 20, 2, 2);
      },
    },
    yawn: {
      time: 2.4,
      pose: (t) =>
        t < 1.7
          ? {
              L: [-16, -24 - 8 * ease(t)],
              R: [4, -24],
              over: "R",
              open: "L",
              eyes: "shut",
              mouth: "yawn",
              tilt: -2,
              hy: -1,
            }
          : { lid: 2, mouth: "flat", tilt: 1 },
    },
    doze: {
      time: 9,
      sat: true,
      pose: (t) => ({
        ...perch(t, 0),
        eyes: "shut",
        mouth: "flat",
        hy: 2 + Math.round(wave(t, 0.25)),
        tilt: 3,
        L: [-9, -11],
        R: [9, -11],
      }),
      over(g, x, y, t) {
        for (let i = 0; i < 3; i++) {
          const u = loop(t * 0.5 + i / 3, 1);
          if (u < 0.9) letter(g, u > 0.6 ? "n" : "C", "Z", x + 16 + u * 10 + wave(u, 1.5, 2), y - 34 - u * 22);
        }
      },
    },
    hum: {
      time: 4,
      pose: (t) => ({
        mouth: "oh",
        eyes: loop(t, 2) < 0.5 ? "glad" : "",
        tilt: wave(t, 0.8, 2),
        lean: Math.round(wave(t, 0.8, 1)),
        l: [-5, loop(t, 1.25) < 0.3 ? -2 : 0],
        L: [-12, -12 + wave(t, 1.6, 1)],
        R: [12, -12 - wave(t, 1.6, 1)],
      }),
      over: (g, x, y, t) => notes(g, x + 15, y - 32, t, 2),
    },
    // La longue-vue, pour surveiller les réponses.
    glass: {
      time: 3.8,
      pose: (t) => ({
        R: [14, -28],
        L: [-10, -12, 1],
        over: "R",
        turn: 2,
        gx: 1,
        gy: t > 1.9 ? 1 : 0,
        mouth: "flat",
        lean: 1,
      }),
      over(g, x, y, t) {
        const dip = t > 1.9 ? 6 : Math.round(wave(t, 0.5, 2));
        line(g, "a", x + 7, y - 33, x + 23, y - 33 + dip, 6);
        line(g, "d", x + 8, y - 32, x + 23, y - 32 + dip, 4);
        line(g, "f", x + 8, y - 32, x + 20, y - 32 + dip, 1);
        dot(g, "a", x + 25, y - 34 + dip, 4, 8);
        dot(g, loop(t, 1.3) < 0.2 ? "W" : "C", x + 26, y - 33 + dip, 2, 6);
      },
    },
    tea: {
      time: 5,
      pose: (t) =>
        loop(t, 2.5) > 0.55
          ? { R: [4, -23], over: "R", L: [-5, -14], eyes: "shut", mouth: "calm", tilt: -1 }
          : { R: [9, -17], L: [3, -14], mouth: loop(t, 2.5) < 0.2 ? "smile" : "calm", gy: loop(t, 2.5) > 0.3 ? 1 : 0 },
      over(g, x, y, t) {
        const sip = loop(t, 2.5) > 0.55,
          [cx, cy] = sip ? [x - 2, y - 29] : [x + 5, y - 23];
        put(g, cupPix, cx, cy);
        for (let i = 0; i < 2 && !sip; i++) {
          const u = loop(t * 0.7 + i * 0.5, 1);
          dot(g, u > 0.6 ? "n" : "v", cx + 2 + i * 2 + wave(u, 1.5, 1), cy - 2 - u * 9, 1, 2);
        }
      },
    },
    // Une mouche le nargue.
    gnat: {
      time: 4.6,
      at: (t) => [Math.sin(t * 2.3) * 17, -49 + Math.cos(t * 3.7) * 6],
      pose(t) {
        const [fx] = acts.gnat.at(t),
          clap = t > 2.7 && t < 3.1;
        return {
          gx: fx > 6 ? 1 : fx < -6 ? -2 : 0,
          gy: -1,
          turn: Math.round(fx / 9),
          L: clap ? [-3, -36] : t > 2 && t < 2.7 ? [-16, -30] : [-12, -11],
          R: clap ? [3, -36] : t > 2 && t < 2.7 ? [16, -30] : [12, -11],
          over: t > 2 && t < 3.1 ? "LR" : "",
          open: "LR",
          mouth: clap ? "grit" : t > 3.1 ? "sad" : "flat",
        };
      },
      over(g, x, y, t) {
        const [fx, fy] = acts.gnat.at(t + (t > 2.7 ? 1.4 : 0));
        dot(g, "N", x + fx, y + fy, 2, 2);
        dot(g, Math.floor(t * 12) % 2 ? "W" : "v", x + fx + (Math.floor(t * 12) % 2 ? -1 : 2), y + fy - 1, 1, 2);
      },
    },
    hello: {
      time: 2,
      pose: (t) => ({
        R: [17, -29 + wave(t, 2.6, 2.4)],
        open: "R",
        L: [-10, -12, 1],
        mouth: "smile",
        eyes: loop(t, 2) > 0.6 ? "glad" : "",
        tilt: 1,
      }),
    },
    // Plus que quelques secondes : il perd son calme.
    panic: {
      time: 60,
      pose: (t) => ({
        L: [-11, -34 + wave(t, 4, 1)],
        R: [11, -34 - wave(t, 4, 1)],
        over: "LR",
        eyes: "wide",
        mouth: loop(t, 1.6) < 0.5 ? "grit" : "oh",
        hx: Math.round(wave(t, 5, 1)),
        gx: loop(t, 0.8) < 0.5 ? -2 : 1,
        l: [-5, loop(t, 0.34) < 0.5 ? -4 : 0],
        r: [5, loop(t, 0.34) < 0.5 ? 0 : -4],
        bob: 1,
      }),
      over(g, x, y, t) {
        for (let i = 0; i < 4; i++) {
          const u = loop(t * 1.5 + i * 0.27, 1),
            way = i % 2 ? 1 : -1;
          put(g, dropPix, x + way * (15 + u * 10) - 1, y - 36 - toss(u * 0.7, 9) + u * 9);
        }
      },
    },
    startle: {
      time: 0.36,
      quick: true,
      pose: (t) => ({
        y: -toss(cap(t / 0.36), 9),
        eyes: "wide",
        mouth: "oh",
        hat: -3,
        L: [-17, -21],
        R: [17, -21],
        open: "LR",
        l: [-8, -2],
        r: [8, -2],
      }),
      over: (g, x, y) => put(g, markBang, x + 17, y - 56),
      next: "twirl",
    },
    twirl: {
      time: 0.66,
      quick: true,
      pose: (t) => ({
        spin: 2 * ease(t / 0.66),
        y: -toss(cap(t / 0.66), 7),
        L: [-18, -19],
        R: [18, -19],
        mouth: "smile",
        eyes: "glad",
      }),
      next: "salute",
    },
    salute: {
      time: 1.1,
      pose: () => ({ R: [12, -33], over: "R", L: [-11, -8], mouth: "smile", bob: 0 }),
    },
    dizzy: {
      time: 2.6,
      pose: (t) => ({
        eyes: "dizzy",
        mouth: "sad",
        tilt: wave(t, 0.9, 4),
        lean: wave(t, 0.9, 2),
        L: [-16, -16 + wave(t, 0.9, 4)],
        R: [16, -16 - wave(t, 0.9, 4)],
        open: "LR",
        bob: 1,
      }),
      over: (g, x, y, t) => dizzyStars(g, x, y - 48, t),
    },
    // Gagné : trois bonds, la casquette en l’air.
    joy: {
      time: 1.95,
      quick: true,
      pose(t) {
        const u = loop(t, 0.65),
          air = u > 0.18,
          v = (u - 0.18) / 0.82;
        return air
          ? {
              y: -toss(v, 15),
              L: [-17, -30],
              R: [17, -30],
              open: "LR",
              l: [-9, -4],
              r: [9, -4],
              hat: -Math.round(toss(v, 9)),
              eyes: "glad",
              mouth: "smile",
            }
          : { bob: 4, L: [-15, -7], R: [15, -7], eyes: "glad", mouth: "smile" };
      },
      over: (g, x, y, t) => confetti(g, x, y - 34, t, 16),
      next: "dance",
    },
    dance: {
      time: 60,
      pose(t) {
        const side = loop(t, 0.9) < 0.5 ? 1 : -1;
        return {
          L: side > 0 ? [-15, -28] : [-14, -13],
          R: side > 0 ? [14, -13] : [15, -28],
          l: [-6, side < 0 ? -3 : 0],
          r: [6, side > 0 ? -3 : 0],
          lean: side,
          tilt: side * 2,
          bob: loop(t, 0.45) < 0.5 ? 1 : 0,
          eyes: loop(t, 3.6) < 0.5 ? "glad" : "",
          mouth: "smile",
        };
      },
      over: (g, x, y, t) => notes(g, x + 16, y - 32, t, 2),
    },
    // Perdu : ses jambes le lâchent.
    fall: {
      time: 2.4,
      quick: true,
      pose: (t) =>
        t < 0.3
          ? { eyes: "wide", mouth: "oh", hat: -3, y: -2, L: [-16, -20], R: [16, -20], open: "LR" }
          : t < 0.66
            ? { bob: 2 + ease((t - 0.3) / 0.36) * 5, tilt: 3, eyes: "shut", mouth: "sad", L: [-11, -6], R: [11, -6] }
            : {
                roll: 1,
                eyes: "cross",
                mouth: "sad",
                L: [-15, -18],
                R: [14, -20],
                open: "LR",
                l: [-6, loop(t, 1.1) < 0.15 && t > 1.3 ? -3 : 0],
              },
      over(g, x, y, t) {
        puff(g, x + 4, y - 4, (t - 0.6) / 0.6, 0.6);
        if (t > 0.8) dizzyStars(g, x + 26, y - 30, t);
      },
      next: "mope",
    },
    mope: {
      time: 60,
      sat: true,
      pose: (t) => ({
        ...perch(t, 0.35),
        lid: 1,
        gy: 1,
        hy: 2,
        mouth: "sad",
        L: [-8, -12],
        R: [8, -12],
        tilt: loop(t, 5) > 0.5 ? 1 : -1,
      }),
      over(g, x, y, t) {
        if (loop(t, 5) > 0.72) shout(g, "PFF...", clampBubble(x + 14, 22), y - 56, "n");
      },
    },
    // Tu as quitté la page : il te cherche partout.
    seek: {
      time: 600,
      move(t) {
        const u = loop(t, 7);
        return u < 0.18
          ? -u / 0.18
          : u < 0.34
            ? -1
            : u < 0.6
              ? ((u - 0.34) / 0.26) * 2 - 1
              : u < 0.76
                ? 1
                : u < 0.9
                  ? 1 - (u - 0.76) / 0.14
                  : 0;
      },
      pose(t) {
        const u = loop(t, 7),
          way = u < 0.34 || (u >= 0.76 && u < 0.9) ? -1 : 1;
        if (u < 0.18 || (u >= 0.34 && u < 0.6) || (u >= 0.76 && u < 0.9))
          return { ...stride(way, 1), eyes: "wide", mouth: "oh" };
        // À gauche, à droite, puis sous la barre.
        if (u < 0.76)
          return {
            [way < 0 ? "L" : "R"]: [way * 11, -33],
            [way < 0 ? "R" : "L"]: [way * -10, -12, way],
            over: way < 0 ? "L" : "R",
            turn: way * 3,
            gx: way < 0 ? -2 : 1,
            hx: way * 2,
            lean: way * 2,
            eyes: "wide",
            mouth: "flat",
          };
        return { bob: 5, hy: 3, gy: 1, eyes: "wide", L: [-15, -3], R: [15, -3], mouth: "sad" };
      },
      over(g, x, y, t) {
        if (loop(t, 7) >= 0.88) shout(g, "OÙ ES-TU ?", clampBubble(x + 8, 40), y - 58, "B");
      },
    },
  };
  // Assis au bord de la barre, les jambes dans le vide.
  const perch = (t, speed = 0.7) => ({
    y: 9,
    l: [-5 + wave(t, speed, 2), -1],
    r: [5 - wave(t, speed, 2), -1],
    L: [-12, -10],
    R: [12, -10],
  });
  // La foulée suit le chemin parcouru : ses pieds ne glissent jamais.
  const stride = (way, fast = 0) => ({
    ...gait(b.trail / 22, way, fast),
    ...(b.look.noLegs ? { y: -Math.abs(Math.sin(b.trail / 7)) * 4 } : {}),
  });
  const clampBubble = (x, w) => cap(x, 3, b.wide - w - 8);

  function measure() {
    const width = b.host.clientWidth;
    b.k = innerHeight <= 600 ? 0.75 : 1;
    b.wide = Math.round((width + edge * 2) / b.k);
    b.start = edge / b.k + 12;
    b.gate = b.wide - edge / b.k - 18;
    b.home = along(b.to);
  }
  // Le bout de la partie remplie, sans jamais entrer dans le château.
  const along = (part) => cap((edge + part * b.host.clientWidth) / b.k, b.start, b.gate - 27);
  function begin(name) {
    b.act = name;
    b.at = 0;
    b.from = b.pose;
    b.anchor = b.x;
  }
  // Ce qu’il fait ensuite dépend du temps qui passe.
  function choose() {
    if (b.feeling) return begin({ win: "dance", lose: "mope", left: "seek" }[b.feeling]);
    if (b.act !== "stand" && !b.seen.length) b.seen.push(b.act);
    if (b.act !== "stand" && b.act !== "salute") return begin("stand");
    const pool = [
      ["study", 3],
      ["think", 3],
      ["scratch", 2],
      ["tap", 2],
      ["pace", 2],
      ["hum", 1.5],
      ["glass", 1.5],
      ["tea", 1.5],
      ["gnat", 1.5],
      ["hello", 1.2],
      ["sit", 1.6],
      ["read", b.age > 12 ? 2 : 0.4],
      ["watch", b.age > 15 ? 2 : run?.limitMs ? 1.5 : 0],
      ["yawn", b.age > 28 ? 2.5 : 0],
      ["doze", b.age > 75 ? 6 : 0],
    ].filter(([name]) => !b.seen.includes(name) && !(acts[name].sat && (b.look.noLegs || b.look.belt)));
    let pick = Math.random() * pool.reduce((sum, [, n]) => sum + n, 0);
    const [name] = pool.find(([, n]) => (pick -= n) < 0) || pool[0];
    b.seen = [name, ...b.seen].slice(0, 4);
    begin(name);
  }
  // Son regard suit ton doigt pendant quelques secondes.
  function follow(pose) {
    if (!b.finger || b.age - b.finger.at > 2.4 || pose.eyes || pose.side || pose.roll) return pose;
    const box = b.host.getBoundingClientRect(),
      dx = b.finger.x - (box.left - edge + b.x * b.k),
      dy = b.finger.y - (box.top - 30 * b.k);
    return {
      ...pose,
      gx: dx > 40 ? 1 : dx < -40 ? -2 : 0,
      gy: dy > 30 ? 1 : dy < -20 ? -1 : 0,
      turn: cap(Math.round(dx / 60), -2, 2),
    };
  }
  function castle(g, y, t) {
    const x = Math.round(b.gate),
      party = b.feeling === "win" && b.to > 0.99;
    dot(g, "N", x, y - 37, 1, 12);
    for (let i = 0; i < 9; i++) {
      const fy = y - 37 + Math.round(wave(t * (party ? 1.6 : 0.8) - i * 0.07, 1, i * 0.17));
      dot(g, i < 3 ? "f" : "d", x + 1 + i, fy, 1, 5);
      dot(g, "R", x + 1 + i, fy + 2, 1, 1);
    }
    put(g, castlePix, x - 18, y - 26);
    if (!party) return;
    // Au bout du chemin, le château tire un feu d’artifice.
    for (let i = 0; i < 3; i++) {
      const u = loop(t * 0.55 + i / 3, 1),
        fx = x - 22 + ((i * 17) % 34),
        color = ["Y", "K", "T"][i];
      if (u < 0.3) dot(g, "f", fx, y - 26 - u * 110, 1, 3);
      else
        for (let n = 0; n < 10; n++) {
          const r = ease((u - 0.3) / 0.5) * 10;
          if (u < 0.85 || n % 2)
            dot(
              g,
              color,
              fx + Math.cos(n * 0.628) * r,
              y - 58 + Math.sin(n * 0.628) * r + u * u * 5,
              u < 0.6 ? 2 : 1,
              u < 0.6 ? 2 : 1,
            );
        }
    }
  }
  function draw(g, t, dt, doll) {
    if (!b) return;
    measure();
    doll.w = b.wide;
    doll.k = b.k;
    const y = above;
    castle(g, y, t);
    if (calm()) {
      b.x = b.home;
      const still = { win: acts.joy.pose(0.4), lose: acts.mope.pose(1), left: acts.seek.pose(2) }[b.feeling];
      const sat = b.feeling === "lose" && !b.look.noLegs && !b.look.belt;
      paintDoll(g, b.x, y, b.look, { ...(still || { ...akimbo }), ...(still && !sat ? { y: 0 } : {}) }, 0.5);
      return touchPad();
    }
    b.age += dt;
    b.at += dt;
    const spare = run && !run.locked && run.limitMs ? (run.limitMs - run.elapsed) / 1000 : 99;
    if (b.act === "walk") {
      const way = Math.sign(b.home - b.x) || 1,
        pace = Math.max(46, Math.abs(b.home - b.startX) / 2.4) * (spare < 7 ? 1.5 : 1),
        move = Math.min(pace * dt, Math.abs(b.home - b.x));
      b.x += way * move;
      b.trail += move;
      if (Math.abs(b.home - b.x) < 0.5)
        begin(b.feeling ? { win: "joy", lose: "fall", left: "seek" }[b.feeling] : "study");
      b.pose = { ...stride(way), mouth: "smile" };
      paintDoll(g, b.x, y, b.look, b.pose, b.age);
      return touchPad();
    }
    if (!b.feeling && spare < 7 && !run.studying && b.act !== "panic" && !acts[b.act].quick) begin("panic");
    if (b.act === "panic" && spare > 8) begin("stand");
    let act = acts[b.act];
    if (b.at >= act.time) {
      if (act.next) begin(act.next);
      else choose();
      act = acts[b.act];
    }
    // Un costume sans jambes ne s’assoit pas.
    if (act.sat && (b.look.noLegs || b.look.belt)) act = b.feeling ? acts.sulk : acts.stand;
    // Il s’écarte de sa place puis y revient toujours.
    const span = Math.min(38, b.wide * 0.12),
      goal = b.home + (act.move ? act.move(b.at) * span * (b.act === "seek" ? 1.6 : 1) : 0),
      x = cap(goal, 16, b.wide - 16),
      step = Math.abs(x - b.x);
    b.trail += step;
    b.x = b.act === "pace" || b.act === "seek" ? x : b.x + cap(b.home - b.x, -90 * dt, 90 * dt);
    let pose = act.pose(b.at);
    if (!act.quick && !["panic", "doze", "fall", "dizzy"].includes(b.act)) {
      pose = follow(pose);
      if (!pose.eyes && loop(b.age, 2.9) < 0.04) pose = { ...pose, eyes: "shut" };
    }
    if (!act.quick && b.from && b.at < 0.25) pose = mixPose(b.from, pose, ease(b.at / 0.25));
    b.pose = pose;
    paintDoll(g, b.x, y, b.look, pose, b.age);
    act.over?.(g, Math.round(b.x), y + (pose.y > 0 ? Math.round(pose.y) : 0), b.at);
    touchPad();
  }
  acts.sulk = {
    time: 60,
    pose: () => ({ lid: 1, gy: 1, hy: 1, bob: 2, mouth: "sad", L: [-11, -7], R: [11, -7] }),
    over: acts.mope.over,
  };
  // La surface à toucher suit Peepo.
  function touchPad() {
    b.pad.style.transform = `translateX(${Math.round(b.x * b.k - edge)}px)`;
  }
  function poke() {
    if (!b) return;
    pop("tap");
    b.taps = b.taps.filter((at) => b.age - at < 3.5).concat(b.age);
    if (b.act === "walk") return;
    if (b.taps.length >= 4) {
      b.taps = [];
      return begin("dizzy");
    }
    if (b.act !== "startle") begin("startle");
  }
  const watchFinger = (e) => {
    if (b) b.finger = { x: e.clientX, y: e.clientY, at: b.age };
  };
  addEventListener("pointermove", watchFinger, { passive: true });
  addEventListener("pointerdown", watchFinger, { passive: true });
  // La toile a la largeur de la barre : elle est refaite quand l’écran tourne.
  function plant() {
    b.host.innerHTML = stage(b.wide, above + below, draw, { k: b.k, cls: "buddy" }) + '<span class="buddy-pad"></span>';
    b.pad = b.host.lastElementChild;
    b.pad.addEventListener("pointerdown", poke);
    touchPad();
  }
  addEventListener("resize", () => {
    if (!b) return;
    const { wide, k, x, start, home } = b;
    measure();
    if (wide === b.wide && k === b.k) return refresh($(".doll", b.host));
    const done = home > start ? cap((x - start) / (home - start)) : 1;
    b.x = b.start + done * (b.home - b.start);
    b.startX = b.anchor = b.x;
    plant();
  });
  return {
    // before et progress : où Peepo part et où il va sur la barre, de 0 à 1 (ou en pourcentage).
    mount(host, before = 0, progress = 0) {
      this.stop();
      if (!host) return;
      const part = (v) => cap(v > 1 ? v / 100 : v || 0);
      const look = plainLook(wornLook());
      b = {
        host,
        look,
        to: part(progress),
        act: "walk",
        at: 0,
        age: 0,
        trail: 0,
        pose: {},
        seen: [],
        taps: [],
        feeling: "",
      };
      measure();
      b.x = b.startX = along(part(before));
      plant();
    },
    mood(feeling) {
      if (!b) return;
      if (feeling === "touch") {
        // Le joueur a bougé quelque chose : fini la sieste, il regarde.
        if (["doze", "yawn", "read", "tea"].includes(b.act)) begin(b.act === "doze" ? "startle" : "stand");
        return;
      }
      b.feeling = feeling;
      if (b.act !== "walk") begin({ win: "joy", lose: "fall", left: "seek" }[feeling]);
      refresh($(".doll", b.host));
    },
    // Ce qu’il a ressenti à la dernière réponse : la scène de la correction s’en sert.
    feeling: () => b?.feeling || "",
    stop() {
      b?.pad.removeEventListener("pointerdown", poke);
      b?.host.replaceChildren();
      b = null;
    },
  };
})();

/* ---- La malle aux costumes ---- */
// Une partie finie à moitié juste rapporte un costume ; en Sans fin, un toutes les dix bonnes réponses.
function openTrunk(p, session) {
  if (session.trying || session.preview || session.practice || !session.published) return [];
  const gifts = session.endless
    ? Math.floor(session.correct / 10)
    : Number(session.correct * 2 >= session.source.questions.length);
  const missing = costumeList.map((_, i) => i).filter((i) => !p.trunk.includes(i));
  const found = shuffle(missing).slice(0, gifts);
  p.trunk = [...p.trunk, ...found];
  return found;
}
function trunkGift(i, rank = 0) {
  const costume = costumeList[i];
  if (!costume) return "";
  return `<article class="pp-gift">${dollhouse.chestView(costume, rank * 0.5)}
 <div><small>Nouveau costume\u00a0!</small><strong>${costume.name}</strong>
 <button type="button" class="btn secondary" data-do="pp-dress" data-i="${i}">${icon("tick", 15)}Le porter</button></div></article>`;
}
// Le profil est lu avant que la malle existe : avec « Malle pleine » épinglée, il serait refusé. On le relit.
queueMicrotask(() => {
  peepo = bootPeepo();
  refreshChip();
});
