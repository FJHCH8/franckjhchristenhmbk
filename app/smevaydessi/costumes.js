// Les accessoires sont des calques indépendants. La tête et l’uniforme de base
// utilisent le portrait du jeu à sa résolution d’origine.
const ppLayer = (paths, cls = "") =>
  `<svg class="${cls}" viewBox="0 0 40 48" shape-rendering="crispEdges" aria-hidden="true">${paths}</svg>`;
const ppSeal = [
  "M4 0h2v3h3v2H7v2h1v2L5 7 2 9V7h1V5H1V3h3z",
  "M4 0h2v1h1v2H6v1h2V3h2v4H6v3H4V7H0V3h2v1h2V3H3V1h1z",
  "M4 0h2v2h2v2h2v2H8v2H6v2H4V8H2V6H0V4h2V2h2z",
  "M1 0h8v6H8v1H7v1H6v1H4V8H3V7H2V6H1z",
  "M4 0h2v1h1v2h2v3H7v2H6v2H4V8H3V6H1V3h2V1h1z",
  "M0 1h2v2h1v1h1V1h2v3h1V3h1V1h2v5H9v2H1V6H0zM1 9h8v1H1z",
];
function sealIcon(index) {
  return `<svg aria-hidden="true" viewBox="0 0 10 10" shape-rendering="crispEdges"><path fill="currentColor" d="${ppSeal[index]}"/></svg>`;
}
const ppColors = (o) => `--shine:${o.color};--fabric:${o.cloth};--ink:${o.shade};--trim:${o.detail}`;
const ppBody = `<path fill="#101315" d="M10 22h20v2h3v2h2v4h2v5h-2v2h-4v-2h-1v6h-1v4h3v2H21V37h-2v10H8v-2h3v-4h-1v-6H9v2H5v-2H3v-5h2v-4h2v-2h3Z"/>
 <path fill="#338731" d="M11 23h18v2h3v2h2v4h2v4h-2v1h-2v-4h-3v8h-1v5h2v1h-8V36h-4v10h-8v-1h2v-6h-1v-7H8v4H6v-1H4v-4h2v-4h2v-2h3Z"/>
 <path fill="#50b848" d="M10 25h20v2h3v4h-3v-1h-2v5H12v-5H9v1H7v-4h3ZM13 36h5v7h-5ZM22 36h5v7h-5Z"/>
 <path fill="#a2d96d" d="M15 25h10v2h2v7H13v-7h2Z"/>
 <path fill="#c7e38e" d="M16 27h7v1h-7Z"/>`;
const ppTrousers = `<path fill="#101319" d="M9 33h22v8h-1v3h3v3H21V37h-2v10H7v-3h3v-3H9Z"/>
 <path fill="var(--ink)" d="M10 35h20v5h-1v3h-7v-7h-4v7h-7v-3h-1Z"/>
 <path fill="var(--fabric)" d="M13 36h4v6h-4Zm10 0h4v6h-4Z"/>
 <path fill="var(--trim)" d="M11 36h1v6h-1Zm17 0h1v6h-1ZM18 33h4v2h-4Z"/>
 <path fill="#4a494b" d="M9 44h7v1H9Zm15 0h7v1h-7Z"/>`;
const ppBoxers = `<path fill="#601e34" d="M9 33h22v6H21v-2h-2v2H9Z"/>
 <path fill="#ce4858" d="M10 33h20v5h-8v-2h-4v2h-8Z"/>
 <path fill="#ffefdf" d="M10 33h20v1H10Zm2 2h1v1h1v-1h1v2h-1v1h-1v-1h-1Zm13 0h1v1h1v-1h1v2h-1v1h-1v-1h-1Z"/>`;
const ppShirt = `<path fill="#121720" d="M8 23h24v2h2v2h2v4h-7v2H11v-2H4v-4h2v-2h2Z"/>
 <path fill="#bcbda9" d="M8 24h24v2h1v2h2v2h-7v3H12v-3H5v-2h2v-2h1Z"/>
 <path fill="#f3edda" d="M9 24h22v2h2v3h-5v-1h-1v5H13v-5h-1v1H7v-3h2Z"/>
 <path fill="#9eaa98" d="M15 24h10v1h-2v2h-2v1h-2v-1h-2v-2h-2ZM20 29h1v1h-1Zm0 2h1v1h-1Z"/>`;
const ppTie =
  '<path fill="var(--ink)" d="M17 24h6v2h-2v1h1v4h-1v1h-2v-1h-1v-4h1v-1h-2Z"/><path fill="var(--trim)" d="M19 26h2v1h-2Z"/>';
const ppCoat = `<path fill="#10131b" d="M5 23h9v2h2v2h2v2h4v-2h2v-2h2v-2h9v2h2v3h1v6h-7v2H9v-2H2v-6h1v-3h2Z"/>
 <path fill="var(--ink)" d="M6 24h7v1h2v2h2v2h1v1h4v-1h1v-2h2v-2h2v-1h7v2h2v2h1v5h-7v2H10v-2H3v-5h1v-2h2Z"/>
 <path fill="var(--fabric)" d="M6 26h5v-2h2v2h2v2h2v2h3v4H11v-6H9v4H4v-4h2Zm28 0h-5v-2h-2v2h-2v2h-2v2h-2v4h8v-6h2v4h5v-4h-2Z"/>
 <path fill="var(--trim)" d="M3 25h7v2H3Zm27 0h7v2h-7ZM5 28h1v2H5Zm29 0h1v2h-1ZM3 32h6v1H3Zm28 0h6v1h-6ZM19 30h2v1h-2Zm0 2h2v1h-2ZM10 34h20v1H10Z"/>
 <path fill="#fff1b1" d="M4 25h3v1H4Zm27 0h3v1h-3Z"/>`;
const ppDecor = [
  '<path fill="#d0aa4f" d="M12 29h5v1h-5Z"/><path fill="#bb3e48" d="M12 29h2v1h-2Z"/>',
  '<path fill="#a5ffd1" d="M12 26h1v2h2v1h1v2h-3v-1h-1Zm4 4h1v2h-1Zm8 0h-1v2h1Zm4-4h-1v2h-2v1h-1v2h3v-1h1Z"/>',
  '<path fill="#fff1c1" d="M11 26h3v1h2v1h2v1h2v1h2v1h3v1h2v2h-3v-1h-2v-1h-2v-1h-2v-1h-2v-1h-2v-1h-3Z"/>',
  '<path fill="var(--trim)" d="M12 26h2v1h2v1h-2v-1h-2ZM13 29h14v1H13Zm0 3h14v1H13Z"/><path fill="white" d="M16 28h1v3h-1Zm7 0h1v3h-1Z"/>',
  '<path fill="#bce6ff" d="M11 24h2v2h2v2h2v2h-2v-1h-2v-2h-2Zm18 0h-2v2h-2v2h-2v2h2v-1h2v-2h2ZM13 31h2v2h-2Zm12 0h2v2h-2Z"/>',
  '<path fill="#ffcc5e" d="M9 24h4v1h2v2h2v1h-3v-1h-3v-1H9Zm22 0h-4v1h-2v2h-2v1h3v-1h3v-1h2Zm-19 6h2v1h3v1h6v-1h3v-1h2v2h-2v1H14v-1h-2Z"/><path fill="#eb4354" d="M18 29h4v2h-4Z"/>',
];
const ppBack = `<path fill="#111411" d="M12 8h16v1h4v4h2v3h1v6h-3v2h-3v1h4v2h2v4h2v4h-2v2h-4v-3h-1v6h-1v5h3v2H21V39h-2v8H8v-2h3v-5h-1v-6H9v3H5v-2H3v-4h2v-4h2v-2h4v-1H8v-2H5v-6h1v-3h2V9h4Z"/>
 <path fill="#378c32" d="M12 9h16v1h3v4h2v2h1v5h-3v2h-4v2H13v-2H9v-2H6v-5h1v-2h2v-4h3Zm-3 17h22v1h2v4h3v4h-2v1h-2v-4h-3v7h-1v6h2v1h-8v-9h-4v9h-8v-1h2v-6h-1v-7H8v4H6v-1H4v-4h3v-4h2Z"/>
 <path fill="#53be47" d="M11 11h18v2h2v3h1v4h-2v1H10v-1H8v-4h1v-3h2Zm1 15h16v6H12zM12 33h6v1h1v3h-1v1h-6v-1h-1v-3h1Zm10 0h6v1h1v3h-1v1h-6v-1h-1v-3h1Z"/>
 <path fill="#8ad863" d="M13 12h5v1h-5Zm-2 2h2v1h-2Zm2 20h3v1h-3Zm10 0h3v1h-3Z"/>`;
const ppHeadTop = `<path fill="#14171b" d="M9 9h2V7h6v2h6V7h6v2h2v6H9Z"/><path fill="#4abd49" d="M10 10h2V8h4v2h8V8h4v2h2v5H10Z"/><path fill="#92d36e" d="M12 9h3v1h-3Zm13 0h2v1h-2Z"/>`;
const finalLine = "Òtobi apashi rabosó.";
// Une chorégraphie est calculée à partir des réussites, jamais de l'index
// de la question. Une erreur ou une pause ne rejoue pas le dernier mouvement.
const danceStyles = [
  [
    "Sur mesure",
    "Une pièce par réussite sur 2 à 6 questions. Au-delà, Peepo alterne gestes et retraits. Tout part d’un coup sur une question.",
  ],
  ["Suspense", "Peepo fait durer le spectacle. Un sans-faute et toute la tenue s’envole à la fin."],
  [
    "Rappels",
    "Un nouveau numéro toutes les six réussites. Peepo pioche dans tes tenues débloquées pour chaque rappel.",
  ],
  ["Fête", "Le final se débloque à 75 % de bonnes réponses, arrondi au supérieur. Ensuite, Peepo danse."],
];
const kits = [
  [1, 2, 3, 4, 5, 6],
  [1, 2, 3, 4, 5, 6],
  [2, 6],
  [2, 5, 6],
  [1, 2, 5, 6],
  [1, 2, 4, 5, 6],
  [1, 2, 3, 4, 5, 6],
];
const feints = [
  [],
  ["Il salue la foule", "Un doigt sur la visière", "Il redresse sa casquette", "Faux départ !"],
  ["Il lisse son revers", "Un bouton résiste", "Il ajuste sa veste", "Presque…"],
  ["Il attrape le nœud", "Il tire sur sa cravate", "Il la remet droite", "Encore un peu…"],
  ["Il retrousse sa manche", "Il tire sur son col", "Un bouton de moins", "Il prend la pose"],
  ["Il vérifie sa poche", "Les mains sur les hanches", "Un pas de côté", "Il prend son élan"],
  ["Il hésite…", "Il lève la main", "Un petit salut", "Roulement de tambour…"],
];
function choreography(correct, count, style = 0, win = true) {
  const goal = style === 3 ? Math.ceil(count * 0.75) : count;
  const round = style === 2 ? Math.floor(Math.max(0, correct - 1) / 6) : 0;
  const span = style === 2 ? Math.min(6, count - 6 * round) : goal;
  const n = Math.max(0, Math.min(span, correct - 6 * round));
  const kit = kits[style === 1 ? 6 : Math.min(6, span)];
  const beat = (x) => (style === 1 ? (x === span ? kit.length : 0) : Math.floor((kit.length * x) / span));
  const placed = beat(n),
    previous = beat(Math.max(0, n - 1));
  const step = kit[placed - 1] || 0;
  const toss = win && correct <= goal ? kit.slice(previous, placed) : [];
  const pose = win && n > 0 && !toss.length && step < 6 ? (style === 1 ? 1 + ((n - 1) % 6) : kit[placed]) : 0;
  const variant = (n - 1 + 4) % 4;
  const title = !win
    ? "Peepo attend la suite"
    : correct > goal
      ? "Tour d’honneur"
      : pose
        ? feints[pose][variant]
        : toss.length > 1
          ? "Tout d’un coup !"
          : showLabels[step];
  return { kit, step, toss, pose, variant, round, goal, title };
}
function stageCostume(gear, move) {
  return move.round ? (gear + move.round) % evolution(peepo).level : gear;
}
function handOnOutfit({ pose, variant }) {
  if (!pose) return "";
  const [x, y] = [
    [0, 0],
    [9, 9],
    [13, 26],
    [19, 27],
    [14, 25],
    [11, 33],
    [8, 28],
  ][pose];
  const sleeve = pose <= 2 ? "var(--fabric)" : pose <= 4 ? "#f3edda" : "#3f9936";
  const reach = pose === 1 ? "M6 29L1 24V20L9 10" : `M5 31L${x} ${y}`;
  const arm = `<g class="pp-elbow">
  <path d="${reach}" stroke="#11161b" stroke-linejoin="round" stroke-width="6"/><path d="${reach}" stroke="${sleeve}" stroke-linejoin="round" stroke-width="4"/>
  <g transform="translate(${x},${y})"><path d="M-3 -2h1v-1h5v5h-1v1h-5Z" fill="#121919"/><path fill="#5bc251" d="M-2 -1h1v-1h3v3h-1v1h-3Z"/><path fill="#b5ec7b" d="M0 -2h2v1H0Z"/></g></g>`;
  return ppLayer(
    `<g transform="${variant % 2 ? "translate(40 0) scale(-1 1)" : "translate(0 0)"}">${arm}</g>${variant === 3 && pose !== 3 ? arm : ""}`,
    "pp-hand",
  );
}
function mascot(gear = evolution(peepo).gear, step = 0, animate = false, move = null) {
  const o = peepoOutfits[gear];
  const kit = move?.kit || kits[6];
  const tossed = move?.toss || (animate && step ? [step] : []);
  const flying = (index) => tossed.includes(index);
  const showing = (index) => kit.includes(index) && (step < index || flying(index));
  const motionClass = (index) => (flying(index) ? " pp-away pp-fly-" + index : "");
  function layer(index, paths) {
    return showing(index) ? ppLayer(paths, motionClass(index)) : "";
  }
  const hat = showing(1);
  const med = peepo.medal;
  return `<span class="pp-actor ${step === 6 ? "pp-finale" : ""} ${animate ? "pp-salute" : ""} ${move?.pose ? "pp-feint v" + move.variant : ""} ${tossed.length > 1 ? "pp-burst" : ""}" role="img" aria-label="Peepo · ${step === 6 ? finalLine : step ? "Cabaret" : o.name}" style="${ppColors(o)}">
  <span class="pp-front">
   ${ppLayer(ppBody, move?.pose ? (move.variant === 3 && move.pose !== 3 ? "pp-both-up" : move.variant % 2 ? "pp-right-up" : "pp-left-up") : "")}
   ${layer(6, ppBoxers)}
   ${layer(5, ppTrousers)}
   ${layer(4, ppShirt)}
   ${layer(3, ppTie)}
   ${layer(2, ppCoat + ppDecor[gear])}
   ${ppLayer(ppHeadTop)}
   <span class="pp-mask"></span>
   ${hat ? `<span class="pp-cap ${motionClass(1)}"></span>` : ""}
   ${hat && gear > 0 ? layer(1, `<path fill="var(--ink)" d="M11 5h18v1h2v3H9V6h2Z"/><path fill="var(--fabric)" d="M11 5h16v1h3v2H10V6h1Z"/><path fill="var(--trim)" d="M10 8h20v1H10Zm9-2h2v4h-2Z"/>${gear === 5 ? '<path fill="#f5c753" d="M13 3h2v2h3V2h1V1h2v1h1v3h3V3h2v4H13Z"/><path fill="#cf4353" d="M19 4h2v2h-2Z"/>' : ""}`) : ""}
   ${move ? handOnOutfit(move) : ""}
   ${step < 2 && med >= 0 ? `<span class="pp-pin">${icon(awardList[med][2], 13)}</span>` : ""}
   ${step === 6 ? `<b class="pp-banner">${finalLine}</b>` : ""}
  </span>
  ${step === 6 ? ppLayer(ppBack, "pp-back") : ""}
 </span>`;
}
const showLabels = [
  "En piste !",
  "La casquette s’envole",
  "Au revoir, la veste",
  "La cravate aussi !",
  "Et la chemise !",
  "Dernier rempart",
  "Le grand final",
];
function cabaretView(correct, count, win, conf = run.conf) {
  const move = choreography(correct, count, conf.dance, win);
  const gear = stageCostume(evolution(peepo).gear, move);
  return `<div class="pp-cast">${mascot(gear, move.step, win, move)}
  <small>${move.title}</small><div class="act-meter" aria-label="${correct} bonnes réponses sur ${count}"><i><b style="width:${Math.min(100, (correct * 100) / move.goal)}%"></b></i>${correct} / ${count}</div></div>`;
}
function peepoReaction(win, msg) {
  const words = win
    ? ["Dharuares", "Je suis fier de toi."]
    : run.conf.snark
      ? ["Òbayved", "Tu es une grosse merde."]
      : null;
  const avatar = run.conf.cabaret
    ? cabaretView(run.correct, run.count, win)
    : dollhouse.castView(win, buddy.feeling() === "left");
  return `<div class="applause pp-reaction ${run.conf.cabaret ? "pp-show" : ""}">
    ${avatar}<div>${words ? `<span class="pp-says">${words[0]}${run.conf.translate ? `<small>${words[1]}</small>` : ""}</span>` : ""}<h2>${msg}</h2></div></div>`;
}

// L’atelier de Peepo : le pantin en pixels, ses costumes et ses numéros. Tout reste à l’intérieur,
// sauf ce que la partie, la malle et l’armoire utilisent.
const dollhouse = (() => {
  /* ---- Le pantin : Peepo en vrais pixels, articulé, pour la partie, la malle et l’armoire ---- */
  // Un dessin s’écrit rangée par rangée : une lettre = un pixel de cette couleur, un point = du vide.
  const dollInk = {
    a: "#16141c",
    h: "#1c2026",
    j: "#343a44",
    n: "#5d6673",
    N: "#98a3b3",
    v: "#d5dde6",
    W: "#ffffff",
    w: "#f0ecde",
    x: "#c9c2ac",
    r: "#7d1a26",
    R: "#d0363f",
    q: "#ff6d5e",
    o: "#a84a14",
    O: "#f0852b",
    z: "#ffb35c",
    y: "#966c22",
    d: "#e2b44a",
    f: "#ffe896",
    Y: "#ffd23f",
    g: "#1e6b34",
    G: "#3aa655",
    l: "#9fe07a",
    t: "#0f5c66",
    T: "#2bb3b0",
    b: "#1b2c5e",
    B: "#2e5fc7",
    c: "#7db8f5",
    C: "#cfeaff",
    p: "#4a2370",
    P: "#8a4fc9",
    u: "#c8a2f2",
    k: "#a23a70",
    K: "#f07bb4",
    s: "#5a3518",
    S: "#8f5a2a",
    m: "#c98f52",
    M: "#eac68f",
    // Le visage : les couleurs exactes du portrait.
    i: "#4cbf48",
    I: "#2f8f36",
    L: "#7fd86c",
    0: "#111111",
    1: "#ff5a26",
    2: "#c4381a",
    3: "#e8f0f0",
    4: "#5c1418",
    5: "#ff8f7a",
    // L’étoffe de la tenue portée : ombre, tissu, clair, garniture, deuxième tissu et son ombre.
    H: "#26341e",
    F: "#3e5434",
    E: "#546e44",
    D: "#e2b44a",
    X: "#f0ecde",
    Z: "#c9c2ac",
  };
  function pix(text, mirrored = false) {
    const rows = text.trim().split(/\s+/);
    const full = mirrored ? rows.map((row) => row + Array.from(row).reverse().join("")) : rows;
    return { rows: full, w: Math.max(...full.map((row) => row.length)), h: full.length, looks: new Map() };
  }
  // Les pièces symétriques n’écrivent que leur moitié gauche.
  const twin = (text) => pix(text, true);
  function newCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    return [c, g];
  }
  // Chaque dessin n’est peint qu’une fois par tenue, puis recopié.
  function tinted(sprite, dye) {
    const key = dye ? (dye.key ??= Object.entries(dye).flat().join()) : "";
    let image = sprite.looks.get(key);
    if (image) return image;
    const [c, g] = newCanvas(sprite.w, sprite.h);
    sprite.rows.forEach((row, y) => {
      for (let x = 0; x < row.length; ) {
        let n = x + 1;
        while (row[n] === row[x]) n++;
        const color = dye?.[row[x]] || dollInk[row[x]];
        if (color) {
          g.fillStyle = color;
          g.fillRect(x, y, n - x, 1);
        }
        x = n;
      }
    });
    sprite.looks.set(key, (image = c));
    return image;
  }
  let dollDye = null;
  function put(g, sprite, x, y, flip = false) {
    const image = tinted(sprite, dollDye);
    x = Math.round(x);
    y = Math.round(y);
    if (!flip) return g.drawImage(image, x, y);
    g.save();
    g.translate(x + sprite.w, y);
    g.scale(-1, 1);
    g.drawImage(image, 0, 0);
    g.restore();
  }
  function dot(g, color, x, y, w = 1, h = 1) {
    g.fillStyle = dollDye?.[color] || dollInk[color] || color;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  }
  function disc(g, color, x, y, r) {
    for (let dy = -Math.round(r); dy <= r; dy++) {
      const half = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy)));
      if (half) dot(g, color, x - half, y + dy, half * 2, 1);
    }
  }

  /* La tête : les pixels du portrait, avec le crâne sous la casquette et des yeux qui bougent. */
  const headSkin = twin(`
  .......aaaaaa...
  ......aiLLiiiaaa
  .....aiLiiiiiiii
  .....aiiiiiiiiii
  ....aiiiiiiiiiii
  ....aiiiiiiiiiii
  ....aiiiiiiiiiii
  ....aiiiiiiiiiii
  ...aIiiiiiiiiiii
  ...aIiiiiiiiiiii
  ...aIiiiiiiiiiii
  ...aIiiiiiiiiiii
  ...aIiiiiiiiiiii
  ...aIiiiiiiiiiii
  ...aIiiiiiiiiiii
  ....aIIIIIIIIIII
  .....aaIIIIIIIII
  .......aaaaaaaaa`);
  const headEdge = twin(`
  .......aaaaaa...
  ......a......aaa
  .....a..........
  .....a..........
  ....a...........
  ....a...........
  ....a...........
  ....a...........
  ...aI...........
  ...aI...........
  ...aI...........
  ...aI...........
  ...aI...........
  ...aI...........
  ...aI...........
  ....aI..........
  .....aa.........
  .......aaaaaaaaa`);
  const headBack = twin(`
  .......aaaaaa...
  ......aiLLiiiaaa
  .....aiLiiiiiiii
  .....aiiiiiiiiii
  ....aiiiiiiiiiii
  ....aiiiiiiiiiii
  ....aiiiiiiiiiii
  ....aiiiiiiiiiii
  ...aIiiiiiiiiiii
  ...aIiiiiiiiiiii
  ...aIIiiiiiiiiii
  ...aIIiiiiiiiiii
  ...aIIIiiiiiiiii
  ...aIIIIiiiiiiii
  ...aIIIIIIiiiiii
  ....aIIIIIIIIIII
  .....aaIIIIIIIII
  .......aaaaaaaaa`);
  // Un œil fait neuf pixels de large.
  const eyeWhite = pix("WWWWWWWWW WWWWWWWWW iWWWWWWWi");
  const eyeIris = pix("000000 003W30 000300");
  const eyeWide = pix("WWWWWWWWW WWWWWWWWW WWWWWWWWW .WWWWWWW.");
  const eyeWideIris = pix("0000 0330 0300 0000");
  const eyeShut = pix("iiiiiiiii iiiiiiiii aiiiiiiia .aaaaaaa.");
  const eyeGlad = pix("..aaaaa.. .aiiiiia. aiiiiiiia iiiiiiiii");
  const eyeDizzy = pix("WWWWWWWWW W0WWW0WWW WW0W0WWWW WWW0WWWWW WW0W0WWWW");
  const eyeCross = pix("i00iii00i ii00i00ii iii000iii ii00i00ii i00iii00i");
  const eyeHeart = pix("iRRiiiRRi RqRRiRRRR RRRRRRRRR iRRRRRRRi iiRRRRRii iiiiRiiii");
  // Les lèvres, du bord gauche du visage au bord droit (22 pixels), à partir de la rangée 13 de la tête.
  const lips = {
    calm: pix(`
    iiiiiiiiiiiiiiiLiiiiii 1iiiiiiiiiiLiiiiiiiii1 1111111111111111111111
    i11121121121121121111i iii2222222222222222iii`),
    smile: pix(`
    1iiiiiiiiiiiiiiLiiiii1 11iiiiiiiiiLiiiiiiii11 i11111111111111111111i
    ii1WWWWWWWWWWWWWWWW1ii iii1444444444444441iii IIII11111111111111IIII`),
    sad: pix(`
    iiiiiiiiiiiiiiiLiiiiii iiiiii1111111111iiiiii iii1111111111111111iii
    i11112211221122112111i 11iiii2222222222iiii11`),
    flat: pix(`
    iiiiiiiiiiiiiiiLiiiiii iiiiiiiiiiiLiiiiiiiiii i11111111111111111111i
    i22222222222222222222i iiiiiiiiiiiiiiiiiiiiii`),
    oh: pix(`
    iiiiiiiiiiiiiiiLiiiiii iiiiiiiii1111iiiiiiiii iiiiiiii114411iiiiiiii
    iiiiiiii144441iiiiiiii iiiiiiiii1111iiiiiiiii`),
    yawn: pix(`
    iiiiiii11111111iiiiiii iiiii111444444111iiiii iiiii144444444441iiiii
    iiiii144455554441iiiii iiiii111555555111iiiii IIIIIII11111111IIIIIII`),
    grit: pix(`
    iiiiiiiiiiiiiiiLiiiiii 1111111111111111111111 1WWaWWaWWaWWaWWaWWaWW1
    1WWaWWaWWaWWaWWaWWaWW1 i22222222222222222222i`),
  };
  const faceOnly = [null, null];
  function paintFace(g, x, y, face) {
    faceOnly[0] ?? ([faceOnly[0], faceOnly[1]] = newCanvas(32, 30));
    const [c, f] = faceOnly,
      { gx = 0, gy = 0, turn = 0, eyes = "", mouth = "calm", lid = 0 } = face;
    f.globalCompositeOperation = "source-over";
    f.clearRect(0, 0, 32, 30);
    put(f, headSkin, 0, 3);
    f.globalCompositeOperation = "source-atop";
    const special = { shut: eyeShut, glad: eyeGlad, dizzy: eyeDizzy, cross: eyeCross, heart: eyeHeart }[eyes];
    for (const side of [0, 1]) {
      const ex = (side ? 17 : 6) + turn;
      if (special) put(f, special, ex, eyes === "shut" ? 9 : 8);
      else if (eyes === "wide") {
        put(f, eyeWide, ex, 9);
        put(f, eyeWideIris, ex + 3 + gx, 9 + Math.max(0, gy));
      } else {
        put(f, eyeWhite, ex, 10);
        put(f, eyeIris, ex + cap(2 + gx, 0, 3), 10 + cap(gy, -1, 1));
        dot(f, "i", ex, 13, 9, 1);
        if (gy > 0 || lid) dot(f, "i", ex, 10, 9, 1);
        if (lid > 1) dot(f, "i", ex, 11, 9, 1);
        dot(f, "I", ex, 9 + cap(Math.max(gy, lid), 0, 2), 9, 1);
        if (gy < 0) dot(f, "I", ex, 9, 9, 1);
      }
    }
    put(f, lips[mouth] || lips.calm, 5 + turn, 13);
    f.globalCompositeOperation = "source-over";
    put(f, headEdge, 0, 3);
    g.drawImage(c, x, y);
  }

  /* Les membres : deux os de longueur fixe. Une main trop loin n’est pas atteinte, le bras ne s’étire jamais. */
  function bendLimb(ax, ay, tx, ty, bone, side) {
    const d = Math.max(0.01, Math.hypot(tx - ax, ty - ay)),
      reach = cap(d, 1.5, bone * 2 - 0.01),
      aim = Math.atan2(ty - ay, tx - ax),
      fold = Math.acos(cap(reach / (2 * bone), -1, 1)) * side;
    return [
      ax + Math.cos(aim + fold) * bone,
      ay + Math.sin(aim + fold) * bone,
      ax + Math.cos(aim) * reach,
      ay + Math.sin(aim) * reach,
    ];
  }
  function limb(g, ax, ay, [kx, ky, ex, ey], w, [dark, mid, light]) {
    const spots = [];
    for (const [x0, y0, x1, y1] of [
      [ax, ay, kx, ky],
      [kx, ky, ex, ey],
    ]) {
      const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 1.4);
      for (let i = 0; i <= n; i++)
        spots.push([Math.round(x0 + ((x1 - x0) * i) / n - w / 2), Math.round(y0 + ((y1 - y0) * i) / n - w / 2)]);
    }
    for (const [x, y] of spots) {
      dot(g, "a", x - 1, y, w + 2, w);
      dot(g, "a", x, y - 1, w, w + 2);
    }
    for (const [x, y] of spots) dot(g, dark, x, y, w, w);
    for (const [x, y] of spots) dot(g, mid, x, y, w - 1, w - 1);
    for (const [x, y] of spots) dot(g, light, x, y, 1, w - 2);
  }
  const handFist = pix(".aaaa. aLiiia aiiiia aiiiIa .aaaa.");
  const handOpen = pix(".a.a.a. aLaiaia aiiiiia aiiiiIa .aaaaa.");
  const bootPix = pix(".aaaaaaa ajnnnjja ahjjjjha aaaaaaaa");

  /* Une pose : tout se donne en pixels, à partir du point posé au sol entre les deux pieds. */
  const restPose = {
    x: 0, // décalage du corps entier
    y: 0, // saut (négatif : en l’air)
    bob: 0, // genoux pliés
    lean: 0, // épaules décalées
    hx: 0,
    hy: 0,
    tilt: 0, // tête penchée
    hat: 0, // chapeau soulevé (négatif) ou tombé (positif)
    turn: 0, // visage tourné
    gx: 0,
    gy: 0,
    lid: 0,
    eyes: "",
    mouth: "calm",
    L: [-13, -8], // mains
    R: [13, -8],
    l: [-5, 0], // pieds
    r: [5, 0],
    toe: [-1, 1], // sens des pieds
    over: "", // bras passés devant la tête : "L", "R" ou "LR"
    open: "", // mains ouvertes
    side: 0, // marche de profil : −1 ou 1
    spin: 0, // tours sur lui-même
    roll: 0, // couché : −1 ou 1
  };
  // Entre deux poses, tout ce qui se compte glisse ; le reste change d’un coup.
  function mixPose(from, to, u) {
    if (u >= 1) return to;
    const out = { ...to };
    for (const key of Object.keys(restPose)) {
      const a = from[key] ?? restPose[key],
        b = to[key] ?? restPose[key];
      if (Array.isArray(b)) out[key] = b.map((v, i) => a[i] + (v - a[i]) * u);
      else if (typeof b === "number" && !["spin", "roll", "side"].includes(key)) out[key] = a + (b - a) * u;
    }
    return out;
  }
  const dollStage = [null, null, null, null],
    dollW = 112,
    dollH = 104,
    dollX = 56,
    dollY = 88;
  function paintBody(g, look, pose, t) {
    const p = { ...restPose, ...pose },
      rear = Math.cos(p.spin * Math.PI * 2) < -0.01;
    dollDye = look.dye || null;
    const bob = Math.round(p.bob),
      x = dollX,
      y = dollY,
      lean = Math.round(p.lean),
      waist = y - 11 + bob,
      neck = [x + lean, y - 22 + bob],
      wide = p.side ? 7 : 9,
      sh = { L: [neck[0] - wide, neck[1] + 3], R: [neck[0] + wide, neck[1] + 3] },
      J = { x, y, t, p, look, neck, waist, rear, sh, L: null, R: null, l: null, r: null };
    J.head = [neck[0] - 16 + Math.round(p.hx), neck[1] - 20 + Math.round(p.hy)];
    const arms = {};
    for (const s of ["L", "R"]) {
      const sign = s === "L" ? -1 : 1,
        aim = p[s];
      arms[s] = bendLimb(...sh[s], x + aim[0] + lean, y + aim[1] + bob, 7, aim[2] ?? -sign);
      J[s] = [Math.round(arms[s][2]), Math.round(arms[s][3])];
    }
    const legs = {};
    for (const s of ["l", "r"]) {
      const sign = s === "l" ? -1 : 1,
        hip = [x + sign * (p.side ? 2 : 5), waist + 1],
        aim = p[s];
      legs[s] = [hip, bendLimb(...hip, x + aim[0], y + aim[1] - 2, 5, p.side ? -p.side : -sign)];
      J[s] = [Math.round(legs[s][1][2]), Math.round(legs[s][1][3])];
    }
    if (!rear) look.back?.(g, J, t);
    // Les jambes, celle du fond d’abord.
    const leg = look.leg || ["H", "F", "E"],
      boot = look.boot || bootPix;
    if (!look.noLegs)
      for (const s of p.side < 0 ? ["r", "l"] : ["l", "r"]) {
        limb(g, ...legs[s][0], legs[s][1], 5, leg);
        look.shin?.(g, J, s);
        const way = p.side || p.toe[s === "l" ? 0 : 1];
        if (boot)
          put(g, boot, J[s][0] - (way < 0 ? boot.w - 3 : 4) + (boot.dx || 0) * way, J[s][1] + 2 - boot.h, way < 0);
      }
    // Le buste, décalé rangée par rangée quand il se penche.
    const top = rear ? look.topBack || look.top : look.top;
    if (top) {
      const image = tinted(top, dollDye),
        ty = neck[1] - 1 + (look.topY || 0),
        tx = x - top.w / 2;
      if (!lean) g.drawImage(image, tx, ty);
      else
        for (let row = 0; row < top.h; row++)
          g.drawImage(image, 0, row, top.w, 1, tx + Math.round(lean * cap(1 - row / 13, 0, 1)), ty + row, top.w, 1);
    }
    if (!rear) look.mid?.(g, J, t);
    const sleeve = look.sleeve || ["H", "F", "E"];
    const drawArm = (s) => {
      if (look.noArms) return;
      const sign = s === "L" ? -1 : 1;
      limb(g, ...sh[s], arms[s], 4, sleeve);
      if (look.cuff) {
        const [kx, ky, ex, ey] = arms[s],
          n = Math.hypot(ex - kx, ey - ky) || 1,
          cx = Math.round(ex - ((ex - kx) / n) * 2.4 - 2),
          cy = Math.round(ey - ((ey - ky) / n) * 2.4 - 2);
        dot(g, look.cuff, cx, cy, 4, 4);
      }
      look.hold?.(g, J, s, t);
      const own = typeof look.hand === "function" ? look.hand(t, s) : look.hand,
        hand = own || (p.open.includes(s) ? handOpen : handFist);
      put(g, hand, J[s][0] - hand.w / 2, J[s][1] - hand.h / 2, sign > 0);
      if (!rear) look.grip?.(g, J, s, t);
    };
    for (const s of p.side < 0 ? ["R", "L"] : ["L", "R"]) if (!p.over.includes(s)) drawArm(s);
    look.collar?.(g, J, t);
    // La tête, décalée elle aussi rangée par rangée.
    paintHead(g, look, p, J, t, rear);
    for (const s of ["L", "R"]) if (p.over.includes(s)) drawArm(s);
    if (rear) look.back?.(g, J, t);
    if (!rear) look.front?.(g, J, t);
    return J;
  }
  function paintHead(g, look, p, J, t, rear) {
    const [hx, hy] = J.head;
    let target = g,
      ox = hx,
      oy = hy;
    const tilt = Math.round(p.tilt);
    if (tilt) {
      dollStage[2] ?? ([dollStage[2], dollStage[3]] = newCanvas(64, 64));
      target = dollStage[3];
      target.clearRect(0, 0, 64, 64);
      ox = 16;
      oy = 30;
    }
    look.behindHead?.(target, ox, oy, t, J);
    if (rear) put(target, headBack, ox, oy + 3);
    else paintFace(target, ox, oy, p);
    if (!rear) look.onFace?.(target, ox + Math.round(p.turn), oy, t, J);
    const hat = rear ? look.hatBack || look.hat : look.hat;
    // De dos, une capuche n’a plus d’ouverture.
    if (hat && rear && look.hood) for (let row = 8; row < 19; row++) dot(target, "F", ox + 3, oy + row, 26);
    if (hat) put(target, hat, ox + 16 - hat.w / 2 + (look.hatX || 0), oy + (look.hatY || 0) + Math.round(p.hat));
    look.onHat?.(target, ox, oy + Math.round(p.hat), t, J);
    if (tilt)
      for (let row = 0; row < 64; row++) {
        const shift = Math.round((tilt * (50 - row)) / 20);
        g.drawImage(dollStage[2], 0, row, 64, 1, hx - 16 + shift, hy - 30 + row, 64, 1);
      }
  }
  // Le pantin entier, avec ses sauts, ses tours sur lui-même et ses chutes.
  function paintDoll(g, x, y, look, pose = {}, t = 0) {
    dollStage[0] ?? ([dollStage[0], dollStage[1]] = newCanvas(dollW, dollH));
    const [c, s] = dollStage;
    s.clearRect(0, 0, dollW, dollH);
    const J = paintBody(s, look, pose, t);
    dollDye = null;
    const px = Math.round(x + (pose.x || 0)),
      py = Math.round(y + (pose.y || 0)),
      thin = Math.max(0.16, Math.abs(Math.cos((pose.spin || 0) * Math.PI * 2)));
    if (pose.roll) {
      // Couché : un quart de tour exact garde des pixels nets.
      g.save();
      g.translate(px, py - 12);
      g.rotate((pose.roll * Math.PI) / 2);
      g.drawImage(c, -dollX, -dollY + 22);
      g.restore();
    } else if (pose.spin && thin < 0.99) {
      const w = Math.round((dollW * thin) / 2) * 2;
      g.drawImage(c, 0, 0, dollW, dollH, px - w / 2, py - dollY, w, dollH);
    } else g.drawImage(c, px - dollX, py - dollY);
    J.dx = px - dollX;
    J.dy = py - dollY;
    return J;
  }

  /* ---- Les bustes de base : chaque costume les teint et pose ses détails dessus ---- */
  const bustCoat = twin(`
  aaaaaaaaaa aEFwwwwwah aEFFwwwwah aFFFEwwwah aFFFFEwwwh aFFFFFEwwa aFFFFFFEED
  aFFFFFFFFF aFFFFFFFFD aFFFFFFFFF ahhhhhhhDD aFFFFFFFFF aHHHHHHHHH .aaaaaaaaa`);
  const bustPlain = twin(`
  aaaaaaaaaa aEEFFFFFFF aEFFFFFFFF aEFFFFFFFF aFFFFFFFFF aFFFFFFFFF aFFFFFFFFF
  aFFFFFFFFF aFFFFFFFFF aFFFFFFFFF aFFFFFFFFF aFFFFFFFFF aHHHHHHHHH .aaaaaaaaa`);
  const bustJacket = twin(`
  aaaaaaaaaa aEEFFFFFFH aEFFFFFFFH aEFFFFFFFD aFFFFFFFFH aFFFFFFFFH aFFFFFFFFD
  aFFFFFFFFH aFFFFFFFFH aFFFFFFFFD aFFFFFFFFH aFFFFFFFFH aHHHHHHHHH .aaaaaaaaa`);
  const bustSuit = twin(`
  aaaaaaaaaa aEFwwwwwwa aEFFwwwwRR aFFFFwwwwR aFFHFFwwww aFFFHFwwwa aFFFFHFwww
  aFFFFFHFww aFFFFFFHFD aFFFFFFFFF aFFFFFFFFD aFFFFFFFFF aHHHHHHHHH .aaaaaaaaa`);
  const bustBib = twin(`
  aaaaaaaaaa aXFFXXXXXX aXFFXXXXXX aXXFFXXXXX aXXDFEEEEE aXXFFFFFFF aXXFFFHHHH
  aXXFFFHFFF aXFFFFHFFF aFFFFFHHHH aFFFFFFFFF aFFFFFFFFF aHHHHHHHHH .aaaaaaaaa`);
  const bustRear = twin(`
  aaaaaaaaaa aEEFFFFFFF aEFFFFFFFF aEFFFFFFFH aFFFFFFFFH aFFFFFFFFH aFFFFFFFFH
  aFFFFFFFFH aFFFFFFFFH aFFFFFFFFH aHHHHHHHHH aFFFFFFFFH aHHHHHHHHH .aaaaaaaaa`);

  /* ---- La tenue d’officier, aux couleurs de celle que le joueur porte ---- */
  const capTop = pix(`
  .......aaaaaaaaaaaaaaaaaa.......
  .....aaEEEEEEEEEEEEEEEEEFaa.....
  ....aEEFFFFFFFFFDDFFFFFFFFHa....
  ....aFFFFFFFFFFDffDFFFFFFHHa....
  .....aFFFFFFFFFDfDDFFFFFHHa.....
  ......aQQQQQQQQDDDDQQQQQQQa.....
  ......aDDDDDDDDDDDDDDDDDDDa.....
  .....ahhDhDDhDDhhDDhDDhDhhha....
  ....ahhhhhDDDDDDDDDDDDhhhhhha...
  ....aijjjjhhhhhhhhhhhhjjjjjia...`);
  const capBack = pix(`
  .......aaaaaaaaaaaaaaaaaa.......
  .....aaEEEEEEEEEEEEEEEEEFaa.....
  ....aEEFFFFFFFFFFFFFFFFFFFHa....
  ....aFFFFFFFFFFFFFFFFFFFFHHa....
  .....aFFFFFFFFFFFFFFFFFFHHa.....
  ......aQQQQQQQQQQQQQQQQQQQa.....
  ......ahhhhhhhhhhhhhhhhhhha.....
  ......aaaaaaaaaaaaaaaaaaaaa.....`);
  const capCrown = twin("..a..a .aDa.aD aDfDaDR aDDDDDD .aaaaaa");
  const epaulette = pix(".aaaaaa. aDfDfDDa aDDDDDDa ay.y.yya");
  const officerLooks = [];
  // La tenue d’officier d’un niveau donné, dessinée une seule fois.
  function officer(gear) {
    const o = peepoOutfits[gear];
    return (officerLooks[gear] ??= {
      name: o.name,
      dye: gear
        ? { F: o.cloth, H: o.shade, E: lighter(o.cloth, 0.2), D: o.detail, Q: lighter(o.shade, 0.16) }
        : { Q: "#96282a" },
      hat: capTop,
      hatBack: capBack,
      top: bustCoat,
      topBack: bustRear,
      mid(g, { x, neck: [, ny] }) {
        // Barrette de décorations à gauche, médaille à droite.
        dot(g, "R", x - 8, ny + 5, 1, 1);
        dot(g, "B", x - 7, ny + 5, 1, 1);
        dot(g, "D", x - 6, ny + 5, 1, 1);
        dot(g, "D", x - 8, ny + 6, 3, 1);
        dot(g, "D", x + 6, ny + 5, 2, 2);
        dot(g, "y", x + 7, ny + 7, 1, 1);
      },
      cuff: "D",
      collar(g, { sh, p }) {
        if (p.side) return put(g, epaulette, sh[p.side < 0 ? "L" : "R"][0] - 4, sh.L[1] - 3);
        put(g, epaulette, sh.L[0] - 5, sh.L[1] - 3);
        put(g, epaulette, sh.R[0] - 3, sh.R[1] - 3, true);
      },
      onHat: gear === 5 ? (g, x, y) => put(g, capCrown, x + 9, y - 4) : null,
    });
  }
  function lighter(hex, part) {
    const n = parseInt(hex.slice(1), 16);
    return (
      "#" +
      [16, 8, 0]
        .map((s) =>
          Math.round(((n >> s) & 255) * (1 - part) + 255 * part)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")
    );
  }
  const markBang = pix(".aaa. aYYYa aYYYa aYYYa .aYa. .aaa. aYYYa .aaa.");
  const markAsk = pix(".aaaaa. aWWWWWa aWaaaWa .a.aWWa ..aWWa. ..aaa.. ..aWa.. ..aaa..");
  const twinCape = twin(`
  ....aaaaaaaaaa ..aaEEFFFFFFFF .aEEFFFFFFFFFF aEEFFFFFFFFFFF aEFFFFFFFFFFFH aFFFFFFFFFFFHH aHHHHHHHHHHHHa
  .aaaaaaaaaaaa.`);
  // Une petite police de pixels (3 × 6) pour les bulles : juste les lettres utiles.
  const tinyType = {
    A: "757755",
    B: "657565",
    C: "744447",
    E: "746447",
    F: "746444",
    G: "745557",
    H: "557555",
    I: "722227",
    L: "444447",
    N: "9ddbb9",
    O: "755557",
    P: "757444",
    R: "757655",
    S: "747117",
    T: "722222",
    U: "555557",
    V: "555552",
    Z: "712447",
    0: "755557",
    Ù: "205557",
    "-": "000700",
    "!": "222202",
    "?": "713202",
    ".": "000001",
    " ": "0",
  };
  const letterWide = (c) => ({ " ": 1, ".": 1, N: 4 })[c] || 3;
  function letter(g, color, c, x, y) {
    const wide = letterWide(c);
    Array.from(tinyType[c] || "0").forEach((n, row) => {
      for (let b = 0; b < wide; b++) if ((parseInt(n, 16) >> (wide - 1 - b)) & 1) dot(g, color, x + b, y + row);
    });
  }
  function shout(g, text, x, y, color = "R") {
    const w = Array.from(text).reduce((n, c) => n + letterWide(c) + (c === " " ? 0 : 1), 0);
    x = Math.round(x);
    y = Math.round(y);
    dot(g, "a", x - 1, y - 1, w + 5, 12);
    dot(g, "W", x, y, w + 3, 10);
    dot(g, "a", x + 3, y + 10, 5, 3);
    dot(g, "W", x + 4, y + 9, 3, 3);
    let at = x + 2;
    for (const c of text) {
      letter(g, color, c, at, y + 2);
      at += letterWide(c) + (c === " " ? 0 : 1);
    }
  }

  /* ---- Petits dessins communs aux costumes et aux gestes ---- */
  const wave = (t, speed = 1, size = 1) => Math.sin(t * speed * Math.PI * 2) * size;
  const loop = (t, length) => (((t / length) % 1) + 1) % 1;
  // Une courbe qui monte puis redescend, comme un objet lancé.
  const toss = (u, height) => 4 * u * (1 - u) * height;
  const noteA = pix("..aaaaaa ..awwwwa ..awaawa ..awaawa aaawaawa awwwawwa awwwawwa .aaa.aa.".replace(/w/g, "c"));
  const noteB = pix("..aaa ..acc ..aca ..ac. aaac. accc. accc. .aaa.");
  const sparkBig = pix("...f... ...f... ..fWf.. ffWWWff ..fWf.. ...f... ...f...");
  const sparkTiny = pix(".f. fWf .f.");
  const fishPix = pix(`
  ....aaaaaa.....aa
  ..aacccccCaa..aca
  .aBBcccccccca.aca
  aWaBBccccccccacca
  aaWBBccccccccccca
  acCBBCCCCCCCcacca
  .aCCCCCCCCCca.aca
  ..aaCCCCCCaa..aca
  ....aaaaaa.....aa`);
  const envelope = pix("aaaaaaaaaaa aWWWWWWWWRa awwWWWWWwwa awwwxWxwwwa aWwwwxwwwWa aWWwwwwwWWa aaaaaaaaaaa");
  function spark(g, x, y, t, color = "f") {
    const u = loop(t, 1);
    if (u < 0.16 || (u > 0.5 && u < 0.64)) put(g, sparkTiny, x - 1, y - 1);
    else if (u < 0.5) put(g, sparkBig, x - 3, y - 3);
    else if (u < 0.78) dot(g, color, x, y);
  }
  function notes(g, x, y, t, n = 2) {
    for (let i = 0; i < n; i++) {
      const u = loop(t + i * 0.8, 1.6);
      if (u < 0.9) put(g, i % 2 ? noteB : noteA, x + (i ? 1 : -1) * (4 + u * 10) + wave(u, 1.5, 2) - 4, y - u * 22);
    }
  }
  function pole(g, color, x, y0, y1, light = color) {
    dot(g, "a", x - 1, y0 - 1, 4, y1 - y0 + 2);
    dot(g, color, x, y0, 2, y1 - y0);
    dot(g, light, x, y0, 1, y1 - y0);
  }
  // Un trait net d’un point à un autre, pixel par pixel.
  function line(g, color, x0, y0, x1, y1, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) dot(g, color, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, w, w);
  }
  // Une cape accrochée aux épaules, qui ondule. De dos, elle couvre tout le corps.
  function cape(g, { x, neck, waist, t, rear }, [dark, mid, lining], length = 21, flow = 1) {
    const top = neck[1] + 1;
    for (let r = 0; r < length; r++) {
      const swing = wave(t - r * 0.035, 0.7, flow) * (r / length) * 2,
        half = 10 + r * 0.26,
        left = Math.round(x - half + swing),
        wide = Math.round(half * 2);
      dot(g, "a", left - 1, top + r, wide + 2, 1);
      dot(g, rear ? mid : lining, left, top + r, wide, 1);
      if (rear) for (const at of [0.2, 0.5, 0.8]) dot(g, dark, left + wide * at, top + r, 2, 1);
      else {
        dot(g, mid, left, top + r, 3, 1);
        dot(g, mid, left + wide - 3, top + r, 3, 1);
        dot(g, dark, left + 3, top + r, 1, 1);
        dot(g, dark, left + wide - 4, top + r, 1, 1);
      }
    }
    const swing = wave(t - length * 0.035, 0.7, flow) * 2;
    dot(g, "a", x - 10 - length * 0.26 + swing, Math.max(top + length, waist), (10 + length * 0.26) * 2, 1);
  }

  /* ---- Les costumes de la malle. L’ordre ne change jamais : le rang sert de repère dans les sauvegardes. ---- */
  const hoodPix = twin(`
  ........aaaaaaaa .....aaaEEFFFFFF ....aEEFFFFFFFFF ...aEFFFFFFFFFFF ..aEFFFFFFFFFFFF ..aEFFFFFFFFFFFF
  .aEFFFFFFFFFFFFF .aFFFFFFHHHHHHHH .aFFFHHHaaaaaaaa .aFFHa.......... .aFFHa.......... .aFFHa..........
  .aFFHa.......... .aFFHa.......... .aFFHa.......... .aFFHa.......... .aFFHa.......... .aFFHHa.........
  .aFFFHHaa....... ..aFFFFHHHaaaaaa ..aHFFFFFFFHHHHH ...aaHHHHHHHHHHH .....aaaaaaaaaaa`);
  const bustRound = twin(`
  ...aaaaaaaaa .aaEFFFFFFFF aEEFFFFFFFFF aEFFFFFFFFFF aFFFFFFFFFFF aFFFFFFFFFFF aFFFFFFFFFFF aFFFFFFFFFFF
  aFFFFFFFFFFF aFFFFFFFFFFF aFFFFFFFFFFF aHFFFFFFFFFF aHHFFFFFFFFF .aHHHHHHHHHH ..aaHHHHHHHH ....aaaaaaaa`);
  const peakCap = twin(`
  ....aaaaaaaaa .aaaEEEEEEEEE aEEEFFFFFFFFF aEFFFFFFFFFFF aFFFFFFFFFFFF .aFFFFFFFFFFF ..aHHHHHHHHHH
  ..aDDDDDDDDDD .ahhhhhhhhhhh ahjjjjjhhhhhh`);
  const bootTall = pix("..aaaaa. ..aEFFa. ..aFFHa. .aEFFFaa aEFFFFHa aHHHHHHa aaaaaaaa");
  const bootDyed = pix(".aaaaaaa aEFFFFFa aHFFFFHa aaaaaaaa");
  const knot = twin("RRRRRRRRRR qRRRRRRRRR .rRRRRRRRR ...rrRRRRR ......rRRR");
  const costumeList = [
    {
      name: "Chef cuisinier",
      dye: { F: "#f4f1e8", H: "#bdb7a4", E: "#ffffff", D: "#343a44" },
      hat: twin(`
      ....aaaaaaaa ..aaWWWWWWWW .aWWWWWWWWWWW aWWWWxWWWWWW aWWWxWWWWxWW aWWWxWWWWxWW axWWxWWWWWxW .axWWWxWWWxW
      ..axWxWWxWWW .awwxWWxWWWx .awwwwwwwwww .awwwwwwwwww .axxxxxxxxxx ..aaaaaaaaaa`),
      hatY: -7,
      top: bustJacket,
      leg: ["j", "n", "N"],
      collar: (g, { x, neck }) => put(g, knot, x - 10, neck[1] - 1),
      pan: pix(`
      .....aaaaaaaaaaaaaaa.
      aaaaajjjjjjjjjjjjjjja
      aSSsahnnnnnnnnnnnnnha
      aaaaaahhhhhhhhhhhhha.
      ......aaaaaaaaaaaaa..`),
      cake: pix(".aaaaaaaaa. aMMMmMMMmMa amSmmmSmmma .aaaaaaaaa."),
      act(t) {
        const u = loop(t, 1.5),
          up = u > 0.12 && u < 0.88;
        return {
          R: [13, -17 - (u < 0.16 ? wave(u / 0.64, 1, 5) : 0)],
          L: [-11, -13, 1],
          turn: 1,
          gx: 1,
          gy: up && u < 0.7 ? -1 : 0,
          mouth: up ? "oh" : "smile",
          bob: u < 0.08 || u > 0.94 ? 1 : 0,
        };
      },
      grip(g, { R }, s, t) {
        if (s !== "R") return;
        const u = loop(t, 1.5),
          v = cap((u - 0.12) / 0.76);
        put(g, this.pan, R[0] - 1, R[1] - 2);
        put(g, this.cake, R[0] + 6, R[1] - 5 - toss(v, 30), v > 0.3 && v < 0.75);
      },
    },
    {
      name: "Scaphandrier",
      dye: { F: "#c98f52", H: "#8f5a2a", E: "#eac68f", D: "#e2b44a" },
      hat: twin(`
      ..........aaaaaaaa ......aaaaffffdddd ....aadfffdddddddd ...addfddddddddddd ..addfdddddddddddd .adddddddddyyyyyyy
      .addddddyyyaaaaaaa adddddyaaaCCCCCCCC adddyaa........... adfdya............ adddya............ adddya............
      adddya............ adfdya............ adddya............ adddya............ adddya............ adddya............
      adfdya............ adddya............ adddya............ adddyaa........... addddyaaa......... addddddyyyaaaaaaaa
      .ayyddddddyyyyyyyy ..aaayyyyyyyyyyyyy .....aaaaaaaaaaaaa`),
      hatY: -4,
      top: bustPlain,
      boot: pix(".aaaaaaaa adffdddda ayddddyya aaaaaaaaa"),
      leg: ["H", "F", "E"],
      hand: pix(".aaaa. aSSSSa aSSSSa assssa .aaaa."),
      cuff: "d",
      mid(g, { x, neck: [, ny] }) {
        dot(g, "a", x - 6, ny + 4, 12, 6);
        dot(g, "d", x - 5, ny + 5, 10, 4);
        dot(g, "f", x - 5, ny + 5, 10, 1);
        dot(g, "y", x - 1, ny + 5, 2, 4);
        dot(g, "s", x - 9, ny + 10, 18, 2);
        dot(g, "d", x - 2, ny + 10, 4, 2);
      },
      back(g, { x, head }, t) {
        for (let i = 0; i < 24; i++) {
          const sway = wave(t + i * 0.05, 0.4, i * 0.14);
          dot(g, "a", x - 2 + sway, head[1] - 4 - i, 5, 1);
          dot(g, i % 3 ? "N" : "n", x - 1 + sway, head[1] - 4 - i, 3, 1);
        }
        this.swim(g, t, x, head[1], false);
      },
      swim(g, t, x, y, front) {
        const u = loop(t, 5) * Math.PI * 2;
        if (Math.cos(u) > 0 !== front) return;
        put(g, fishPix, x + Math.sin(u) * 30 - 8, y + 4 + Math.sin(u * 2) * 5, front);
      },
      front(g, { x, head }, t) {
        for (let i = 0; i < 4; i++) {
          const u = loop(t + i * 0.7, 2.8),
            r = 1 + (i % 2);
          dot(g, "C", x + 17 + (i % 2) * 5 + wave(u, 2, 2), head[1] + 14 - u * 34, r + 1, r + 1);
        }
        this.swim(g, t, x, head[1], true);
      },
      act: (t) => ({
        y: -4 + wave(t, 0.35, 2.4),
        L: [-17, -17 + wave(t, 0.5, 5)],
        R: [17, -17 - wave(t, 0.5, 5)],
        l: [-6, wave(t, 0.5, 2) - 1],
        r: [6, -wave(t, 0.5, 2) - 1],
        gx: Math.round(Math.sin(loop(t, 5) * Math.PI * 2)),
        eyes: loop(t, 5) < 0.2 ? "wide" : "",
        turn: Math.round(Math.sin(loop(t, 5) * Math.PI * 2)),
      }),
    },
    {
      name: "Astronaute",
      dye: { F: "#eef2f6", H: "#a3aebd", E: "#ffffff", D: "#2e5fc7" },
      hat: twin(`
      ..........aaaaaaaa .......aaaCCCCCCCC .....aaCCC........ ....aCC........... ...aCC............ ..aCC.............
      ..aC.............. .aCC.............. .aC............... .aC............... .aC............... .aC...............
      .aC............... .aC............... .aC............... .aC............... .aC............... .aC...............
      .aC............... .aC............... .aC............... .aCC.............. ..aCC............. ..aWWWWWWWWWWWWWWW
      ..avvvvvvvvvvvvvvv ...aaaaaaaaaaaaaaa`),
      hatY: -5,
      top: bustPlain,
      leg: ["H", "F", "E"],
      boot: pix(".aaaaaaaa aWWWWWvva avvvvvvNa aaaaaaaaa"),
      hand: pix(".aaaa. aWWvva aWvvva avvvNa .aaaa."),
      cuff: "B",
      onHat(g, x, y) {
        line(g, "W", x + 2, y + 9, x + 6, y + 1);
        line(g, "W", x + 2, y + 12, x + 4, y + 8);
      },
      back(g, { x, neck: [, ny] }) {
        dot(g, "a", x - 14, ny + 1, 28, 14);
        dot(g, "N", x - 13, ny + 2, 26, 12);
        dot(g, "v", x - 13, ny + 2, 26, 2);
        dot(g, "n", x - 13, ny + 12, 26, 2);
      },
      mid(g, { x, neck: [, ny] }, t) {
        dot(g, "a", x - 6, ny + 4, 12, 7);
        dot(g, "n", x - 5, ny + 5, 10, 5);
        const on = Math.floor(t * 3) % 3;
        ["R", "Y", "G"].forEach((c, i) => dot(g, on === i ? c : "j", x - 4 + i * 3, ny + 6, 2, 2));
        dot(g, "c", x - 4, ny + 9, 8, 1);
      },
      hold(g, { R }, s, t) {
        if (s !== "R") return;
        pole(g, "N", R[0] - 1, R[1] - 24, R[1] + 10, "W");
        for (let i = 0; i < 13; i++) {
          const dy = Math.round(wave(t - i * 0.07, 1, 1.1));
          dot(g, "a", R[0] + 2 + i, R[1] - 25 + dy, 1, 11);
          dot(g, i % 13 < 4 ? "B" : "c", R[0] + 2 + i, R[1] - 24 + dy, 1, 9);
          if (i > 5 && i < 11) dot(g, "Y", R[0] + 2 + i, R[1] - 21 + dy, 1, i === 8 ? 4 : 2);
        }
        dot(g, "a", R[0] + 15, R[1] - 25 + Math.round(wave(t - 0.9, 1, 1.1)), 1, 11);
      },
      front(g, { x, head }, t) {
        spark(g, x - 29, head[1] + 2, t * 0.5);
        spark(g, x - 24, head[1] + 26, t * 0.5 + 0.4);
      },
      act: (t) => ({
        y: -Math.abs(wave(t, 0.28, 9)),
        L: [-17, -20 + wave(t, 0.28, 3)],
        R: [15, -18],
        l: [-6 - Math.abs(wave(t, 0.28, 2)), Math.abs(wave(t, 0.28, 2))],
        r: [6 + Math.abs(wave(t, 0.28, 2)), Math.abs(wave(t, 0.28, 1))],
        gy: -1,
        mouth: "smile",
        tilt: wave(t, 0.14, 1.6),
      }),
    },
    {
      name: "Pirate",
      dye: { F: "#a32a34", H: "#5e1420", E: "#cf5058", D: "#e2b44a", h: "#2c3040", j: "#4c5266" },
      hat: twin(`
      .........aaaaaaaa .......aahhhhhhhh aaa...ahhhhhhhhhh ajhaaahhhhhhhhhhh adjhhhhhhhhhhhhhh .adjhhhhhhhhhhhhh
      ..addjhhhhhhhhhhh ...adddjjhhhhhhhh ....aaddddddddddd ......aaaaaaaaaaa`),
      hatY: -2,
      skull: pix(".WWWWWW. WaaWWaaW WaaWWaaW WWWaaWWW .WWWWWW. .WaWWaW."),
      onHat(g, x, y) {
        put(g, this.skull, x + 12, y - 1);
      },
      onFace(g, x, y) {
        line(g, "a", x + 5, y + 7, x + 27, y + 10);
        dot(g, "a", x + 16, y + 9, 10, 4);
        dot(g, "h", x + 17, y + 9, 8, 3);
        dot(g, "j", x + 18, y + 9, 3, 1);
      },
      top: bustSuit,
      cuff: "d",
      leg: ["h", "j", "n"],
      mid(g, { x, neck: [, ny] }) {
        dot(g, "d", x - 9, ny + 9, 18, 2);
        dot(g, "f", x - 3, ny + 8, 6, 4);
        dot(g, "a", x - 1, ny + 9, 2, 2);
      },
      sabre: pix(`
      .......aa. ......avWa .....avWWa .....avWa. ....avWWa. ....avWa.. ...avWWa.. ...avWa... ..avWWa... ..avWa....
      ..avWa.... .aaaaaa... adddffda.. .aaSSaa... ...aaa....`),
      bird: pix(`
      ...aaaa.. ..aRRRRa. .daWaRRa. ddaaaRRa. .daRRRRa. ..aRRRRRa ..aYRRBBa ..aRRBBBa ..aRRBBBa ...aYBBa.
      ....aBBa. .....aBa. ......a..`),
      hold(g, { R }, s) {
        if (s === "R") put(g, this.sabre, R[0] - 4, R[1] - 13);
      },
      collar(g, { sh }, t) {
        const jump = loop(t, 2.4) < 0.2 ? 2 : 0;
        put(g, this.bird, sh.L[0] - 15, sh.L[1] - 11 - jump);
        if (jump) dot(g, "B", sh.L[0] - 9, sh.L[1] - 7, 5, 2);
      },
      act: (t) => ({
        R: [17, -23 + wave(t, 1.2, 4)],
        L: [-11, -13, 1],
        r: [7, 0],
        tilt: wave(t, 0.6, 1.5),
        mouth: loop(t, 2.4) < 0.5 ? "grit" : "smile",
        bob: wave(t, 1.2) > 0 ? 1 : 0,
      }),
    },
    {
      name: "Facteur",
      dye: { F: "#2c4a8c", H: "#1b2c5e", E: "#4f72bd", D: "#ffd23f" },
      hat: peakCap,
      onHat(g, x, y) {
        dot(g, "W", x + 12, y + 2, 8, 4);
        line(g, "n", x + 12, y + 2, x + 15, y + 4);
        line(g, "n", x + 19, y + 2, x + 16, y + 4);
      },
      top: bustJacket,
      cuff: "Y",
      mid(g, { x, neck: [, ny] }) {
        line(g, "s", x - 8, ny + 11, x + 8, ny + 1, 2);
        dot(g, "Y", x - 9, ny + 7, 18, 1);
      },
      bag: pix(`
      .aaaaaaaaaaaa.
      aWWWaMMMMMaWWa
      aSSSSSSSSSSSSa
      aSmmmmmmmmmmSa
      aSSSSSddSSSSSa
      aSSSSSddSSSSSa
      aSSSSSSSSSSSSa
      aSSSSSSSSSSSsa
      assssssssssssa
      .aaaaaaaaaaaa.`),
      front(g, { x, waist, R, head }, t) {
        put(g, this.bag, x - 20, waist - 3);
        const u = loop(t, 1.8);
        if (u < 0.3) put(g, envelope, R[0] - 5, R[1] - 8);
        else {
          // La lettre part, tourne, puis s’envole.
          const v = (u - 0.3) / 0.7;
          if (v < 0.92) put(g, envelope, R[0] - 2 + v * 20, head[1] + 12 - toss(v * 0.7, 26) + wave(v, 2, 2), v > 0.4);
        }
      },
      act(t) {
        const u = loop(t, 1.8);
        return {
          R: u < 0.3 ? [13 - u * 10, -20] : [17, -27 + u * 6],
          L: [-14, -13],
          open: u < 0.3 ? "" : "R",
          gx: 1,
          turn: 1,
          gy: u < 0.3 ? 1 : -1,
          mouth: "smile",
          l: [-5, 0],
          r: [5, 0],
        };
      },
    },
    {
      name: "Fermier",
      dye: { F: "#3c62a8", H: "#24406f", E: "#6f93d4", D: "#e2b44a", X: "#c9443f" },
      hat: twin(`
      ........aaaaaaaaaa .......affdffffdff .......afdffdffffd .......afffdffdfff .......adffffdffdf .......aRRRRRRRRRR
      ..aaaaaarrrrrrrrrr .affdfffdfffdffffd affffdffffdffffdff aydddyddddyddddydd .aaaaaaaaaaaaaaaaa`),
      hatY: -2,
      top: bustBib,
      sleeve: ["r", "X", "q"],
      onFace(g, x, y) {
        line(g, "Y", x + 21, y + 17, x + 29, y + 20);
        dot(g, "f", x + 29, y + 19, 2, 2);
      },
      hold(g, { R }, s) {
        if (s !== "R") return;
        pole(g, "S", R[0] - 1, R[1] - 15, R[1] + 17, "m");
        dot(g, "a", R[0] - 7, R[1] - 17, 14, 4);
        dot(g, "N", R[0] - 6, R[1] - 16, 12, 2);
        for (const dx of [-6, -1, 4]) {
          dot(g, "a", R[0] + dx - 1, R[1] - 26, 4, 10);
          dot(g, "N", R[0] + dx, R[1] - 25, 2, 9);
          dot(g, "W", R[0] + dx, R[1] - 25, 1, 9);
        }
      },
      hen: [
        pix(`
        ..aa......... .aRRa........ .aWWa.....aa. OaaWa....aWWa OOWWWaaaaWWWa .aRWWWWWWWWWa .aRWWxxWWWWa. ..aWWWxxWWa..
        ...aWWWWWa... ....aOaOa.... ...aOaOa.....`),
        pix(`
        .........aa. ........aWWa ..aaaaaaWWWa .aWWWWWWWWWa aWWWxxWWWWa. aaWWWxxWWa.. WWaWWWWWa... Raa.aOaOa... OOa.aOaOa...`),
      ],
      back(g, { x, y }, t) {
        const peck = loop(t, 1.1) > 0.62 && loop(t * 2, 0.5) > 0.4;
        const hen = this.hen[peck ? 1 : 0];
        put(g, hen, x - 33, y - hen.h);
      },
      act(t) {
        const tip = loop(t, 3.2) < 0.34;
        return {
          R: [16, -17],
          L: tip ? [-15, -32] : [-11, -13, 1],
          over: tip ? "L" : "",
          hat: tip ? -2 : 0,
          mouth: "smile",
          gx: loop(t, 3.2) > 0.6 ? -2 : 0,
          turn: loop(t, 3.2) > 0.6 ? -1 : 0,
          bob: wave(t, 0.5) > 0.4 ? 1 : 0,
        };
      },
    },
    {
      name: "Magicien",
      dye: { F: "#363b4e", H: "#1f222e", E: "#596179", D: "#ffffff", h: "#31364a", j: "#565e78" },
      hat: twin(`
      ....aaaaaaaaaaa ...ahhhhhhhhhhh ...ajjhhhhhhhhh ...ajhhhhhhhhhh ...ajhhhhhhhhhh ...ajhhhhhhhhhh ...ajhhhhhhhhhh
      ...ajhhhhhhhhhh ...aPPPPPPPPPPP ...apPPPPPPPPPP aaaajhhhhhhhhhh ahjjhhhhhhhhhhh .aaaaaaaaaaaaaa`),
      hatY: -4,
      top: bustSuit,
      rabbit: pix(`
      .aa....aa. aWWa..aWWa aWKa..aKWa aWKa..aKWa aWWaaaaWWa .aWWWWWWa. aWaWWWWaWa aWaWWWWaWa aWWWKKWWWa aWWWWWWWWa
      .aWWWWWWa.`),
      onFace(g, x, y, t) {
        const u = loop(t, 3.4),
          rise = cap((u - 0.22) * 9) * cap((0.82 - u) * 9);
        if (rise > 0.1) put(g, this.rabbit, x + 11, y + 4 - rise * 10);
      },
      back: (g, J) => cape(g, J, ["#3d1060", "p", "#b3263a"], 20),
      hold(g, { R }, s, t) {
        if (s !== "R") return;
        line(g, "a", R[0] - 1, R[1] - 1, R[0] + 7, R[1] - 13, 4);
        line(g, "j", R[0], R[1], R[0] + 8, R[1] - 12, 2);
        dot(g, "W", R[0] + 7, R[1] - 13, 3, 3);
        for (let i = 0; i < 3; i++) spark(g, R[0] + 9 + i * 4 - 3, R[1] - 17 - i * 4, t * 1.3 + i * 0.36);
      },
      act(t) {
        const u = loop(t, 3.4),
          up = cap((u - 0.14) * 8) * cap((0.9 - u) * 8);
        return {
          L: [-16, -24 - up * 11],
          over: "L",
          hat: -Math.round(up * 13),
          R: [16, -19 + wave(t, 1, 2)],
          eyes: up > 0.9 ? "glad" : "",
          mouth: "smile",
          tilt: 0,
        };
      },
    },
    {
      name: "Détective",
      dye: { F: "#c9a06a", H: "#8c6636", E: "#e8cd9e", D: "#5a3518" },
      hat: twin(`
      ............aaa ......aaaaaasSS ....aaSmSmSmSms ...aSmSmSmSmSms ..aSmSmSmSmSmms ..amSmSmSmSmSms ..aSmSmSmSmSmsS
      ..assssssssssss .aSSSSSSSSSSSSS aSmmmSSSSSSSSSS .aaaaaaaaaaaaaa`),
      hatY: -1,
      top: bustJacket,
      leg: ["s", "S", "m"],
      collar: (g, { x, neck }) => put(g, twinCape, x - 14, neck[1]),
      grip(g, { R }, s) {
        if (s !== "R") return;
        // La loupe : un œil énorme derrière le verre.
        const [x, y] = [R[0] - 3, R[1] - 11];
        dot(g, "a", R[0] - 2, R[1] - 5, 4, 4);
        dot(g, "S", R[0] - 1, R[1] - 5, 2, 4);
        disc(g, "a", x, y, 8.6);
        disc(g, "d", x, y, 7.6);
        disc(g, "C", x, y, 6.2);
        disc(g, "W", x, y + 1, 4.6);
        disc(g, "0", x + 1, y + 1, 3);
        dot(g, "W", x - 1, y - 1, 2, 2);
        dot(g, "W", x - 4, y - 4, 2, 1);
      },
      act(t) {
        const look = Math.round(wave(t, 0.22, 1.4));
        return {
          R: [9 + look, -17],
          over: "R",
          L: [-13, -12 + wave(t, 0.5, 1)],
          lean: look,
          x: wave(t, 0.22, 6),
          bob: 2,
          turn: look,
          gx: look,
          mouth: loop(t, 4.5) < 0.16 ? "oh" : "flat",
          l: [-6, 0],
          r: [6, 0],
        };
      },
      front(g, { x, head }, t) {
        if (loop(t, 4.5) < 0.16) put(g, markBang, x - 20, head[1] - 2);
      },
    },
    {
      name: "Roi",
      dye: { F: "#2e4fa8", H: "#1b2c5e", E: "#5c80d6", D: "#e2b44a" },
      hat: twin(`
      ...........a .a....a...aR afa..afa..aR adfaafdfa.ad addfadddfafd adddddddddfd adqddcdddGdd addddddddddd
      ayyyyyyyyyyy aWWxWWWWxWWW aaaaaaaaaaaa`),
      hatY: -5,
      top: bustPlain,
      leg: ["x", "w", "W"],
      boot: pix(".aaaaaaa aRRRddRa arrrrrra aaaaaaaa"),
      cuff: "W",
      back: (g, J) => cape(g, J, ["r", "R", "w"], 22),
      mid(g, { x, neck: [, ny] }) {
        dot(g, "d", x - 9, ny + 9, 18, 2);
        dot(g, "f", x - 2, ny + 9, 4, 2);
        dot(g, "d", x - 1, ny + 1, 2, 11);
      },
      collar(g, { x, neck }) {
        put(
          g,
          twin(`
          aWWaWWWWaWWWWW aWWWWWaWWWWWaW .aWaWWWWWWaWWW ..aWWWWaWWWWWW ...aaWWWWWaWWd .....aaaWWWWdd
          ........aaaadf ...........add`),
          x - 14,
          neck[1] - 1,
        );
      },
      hold(g, { R }, s, t) {
        if (s !== "R") return;
        pole(g, "d", R[0] - 1, R[1] - 13, R[1] + 12, "f");
        dot(g, "a", R[0] - 4, R[1] - 20, 8, 8);
        dot(g, "d", R[0] - 3, R[1] - 19, 6, 6);
        dot(g, "R", R[0] - 2, R[1] - 18, 4, 4);
        dot(g, "q", R[0] - 2, R[1] - 18, 2, 2);
        spark(g, R[0] + 5, R[1] - 21, t * 0.6);
      },
      act: (t) => ({
        R: [16, -17],
        L: [-18, -29 + wave(t, 1.1, 2.4), 1],
        open: "L",
        hy: -1,
        gy: 1,
        turn: Math.round(wave(t, 0.18, 1.4)),
        gx: Math.round(wave(t, 0.18, 1.4)),
        mouth: "calm",
      }),
    },
    {
      name: "Marin en ciré",
      dye: { F: "#ffd23f", H: "#c98d12", E: "#ffe896", D: "#5a3518" },
      hat: twin(`
      ........aaaaaaaaa ......aaEEFFFFFFF .....aEEFFFFFFFFH .....aEFFFFFFFFFH ....aEFFFFFFFFFFH ....aFFFFFFFFFFFH
      ....aFFFFFFFFFFFH ...aHHHHHHHHHHHHH ..aEEEFFFFFFFFFFF .aEFFFFFFFFFFFFFF aFFFFHHHHHHHHHHHH .aaaaaaaaaaaaaaaa`),
      hatY: -2,
      onFace(g, x, y) {
        for (const sx of [x + 3, x + 26]) {
          dot(g, "H", sx, y + 9, 3, 9);
          dot(g, "F", sx, y + 9, 2, 9);
        }
        dot(g, "s", x + 8, y + 19, 16, 1);
      },
      top: bustJacket,
      boot: bootTall,
      fish(g, x, y, t, flip) {
        put(g, fishPix, x - 8, y - 4 + Math.round(wave(t, 4, 0.9)), flip);
      },
      grip(g, { R, L, x, neck }, s, t) {
        if (s !== "R") return;
        // Le poisson saute des mains, et il faut le rattraper.
        const u = loop(t, 2.6),
          v = cap((u - 0.55) / 0.35),
          fx = (L[0] + R[0]) / 2,
          fy = (L[1] + R[1]) / 2 - 1;
        this.fish(g, fx, fy - toss(v, 34), t, v > 0.5);
        for (let i = 0; i < 3; i++) {
          const w = loop(t + i * 0.31, 0.9);
          dot(g, "c", fx - 7 + i * 7 + w * 3, fy - toss(v, 34) + 4 + w * 12, 1, 2);
        }
      },
      act(t) {
        const u = loop(t, 2.6),
          fly = u > 0.55 && u < 0.9,
          slip = fly ? 0 : wave(t, 4, 1);
        return {
          L: fly ? [-10, -22] : [-7, -13 + slip],
          R: fly ? [10, -22] : [7, -13 - slip],
          open: fly ? "LR" : "",
          gy: fly ? -1 : 1,
          eyes: fly ? "wide" : "",
          mouth: fly ? "oh" : "grit",
          bob: u > 0.9 ? 2 : 0,
          lean: fly ? 0 : slip,
        };
      },
    },
    {
      name: "Pompier",
      dye: { F: "#2f3a4d", H: "#1a2230", E: "#52607a", D: "#e2b44a" },
      hat: twin(`
      ............aaaa ........aaaafddd ......aaqRRRaddd .....aqRRRRRaddd ....aqRRRRRRaddd ....aqRRRRRafddd ....aRRRRRRafRRR
      ....aRRRRRRafRRR ....arRRRRRafddd ....arrrrrrraddd ..aaddddddddaddd .aqRRRRRRRRRaaaa aaaaaaaaaaaaaaaa`),
      hatY: -3,
      top: bustJacket,
      leg: ["H", "F", "E"],
      cuff: "Y",
      mid(g, { x, neck: [, ny] }) {
        for (const dy of [4, 9]) {
          dot(g, "Y", x - 9, ny + dy, 18, 1);
          dot(g, "v", x - 9, ny + dy + 1, 18, 1);
        }
      },
      back(g, { x, y, R }, t) {
        // Le tuyau passe sous le bras, derrière lui, puis traîne par terre.
        const spots = Array.from({ length: 36 }, (_, i) => {
          const u = i / 35,
            v = 1 - u;
          return [
            v * v * R[0] + 2 * u * v * (x - 6) + u * u * (x - 34),
            v * v * (R[1] - 2) + 2 * u * v * (y + 4) + u * u * (y - 3) + wave(u - t, 1, u * v * 4),
          ];
        });
        for (const [px, py] of spots) dot(g, "a", px - 1, Math.min(py, y - 3) - 1, 4, 4);
        spots.forEach(([px, py], i) => dot(g, i % 7 === 3 ? "R" : "x", px, Math.min(py, y - 3), 2, 2));
      },
      flame: [
        pix(
          "....a..... ...aOa.... ..aOOa.a.. .aOOOaOa.. aOOYOOOOa. aOYYYOOOa. aOYaYaYOa. aOYYYYYOa. .aOYYYOa.. ..aaaaa...",
        ),
        pix(".....a... ....aOa.. .a.aOOa.. aOaaOOOa. aOOOOYOOa aOOOYYYOa aOYaYaYOa aOYYYYYOa .aOYYYOa. ..aaaaa.."),
      ],
      grip(g, { x, y, R }, s, t) {
        if (s !== "R") return;
        dot(g, "a", R[0] - 1, R[1] - 4, 10, 5);
        dot(g, "d", R[0], R[1] - 3, 8, 3);
        dot(g, "f", R[0], R[1] - 3, 8, 1);
        const u = loop(t, 3.2),
          size = u < 0.7 ? 1 : 0;
        const f = this.flame[Math.floor(t * 8) % 2];
        if (size) put(g, f, x + 27, y - 11 + (u > 0.5 ? 3 : 0));
        else for (let i = 0; i < 3; i++) disc(g, "N", x + 31 + wave(t + i, 0.6, 2), y - 6 - (u - 0.7) * 40 - i * 4, 2);
        if (u > 0.78) return;
        for (let i = 0; i < 16; i++) {
          const v = loop(t * 1.4 + i / 16, 1),
            tx = x + 31 - (R[0] + 9);
          dot(g, i % 3 ? "c" : "C", R[0] + 9 + v * tx, R[1] - 3 - toss(v, 12) + v * (y - 4 - R[1]), 2, 2);
        }
      },
      act: (t) => ({
        R: [13, -19 + wave(t, 3, 0.6)],
        L: [3, -14],
        l: [-7, 0],
        r: [6, 0],
        lean: -1,
        gx: 1,
        gy: 1,
        turn: 1,
        mouth: loop(t, 3.2) > 0.72 ? "smile" : "grit",
      }),
    },
    {
      name: "Boulanger",
      dye: { F: "#f4f1e8", H: "#c9c2ac", E: "#ffffff", D: "#c98f52", X: "#6fa4dc" },
      hat: twin(`
      ....aaaaaaaaa ..aaWWWWWWWWW .aWWWWWWWWWWW .aWWWxWWWWxWW .axWWWWWWWWWW ..awwwwwwwwww ..axxxxxxxxxx
      ..aaaaaaaaaaa`),
      hatY: 0,
      top: bustBib,
      sleeve: ["B", "X", "C"],
      leg: ["n", "N", "v"],
      onFace(g, x, y) {
        dot(g, "W", x + 7, y + 14, 3, 1);
        dot(g, "W", x + 22, y + 13, 2, 1);
      },
      front(g, { x, neck: [, ny] }, t) {
        // Une baguette jouée comme une guitare.
        for (let i = 0; i < 34; i++) {
          const px = x - 17 + i,
            py = ny + 2 + Math.round(i * 0.26),
            h = i < 2 || i > 31 ? 3 : 5;
          dot(g, "a", px, py - (h === 5 ? 1 : 0), 1, h + 2);
          dot(g, "m", px, py + (h === 5 ? 0 : 1), 1, h);
          dot(g, "M", px, py + (h === 5 ? 0 : 1), 1, 1);
          dot(g, "S", px, py + (h === 5 ? 4 : 3), 1, 1);
          if (i % 6 === 3 || i % 6 === 4) dot(g, "M", px, py + 1 + (i % 6 === 3 ? 1 : 0), 1, 2);
        }
        const strum = wave(t, 2.6, 3);
        put(g, handFist, x + 4, ny + 7 + strum);
        put(g, handFist, x - 15 + (loop(t, 1.6) > 0.5 ? 3 : 0), ny + 3);
        notes(g, x + 20, ny - 4, t);
      },
      act: (t) => ({
        L: [-12 + (loop(t, 1.6) > 0.5 ? 3 : 0), -17, 1],
        R: [7, -12 + wave(t, 2.6, 3)],
        eyes: "glad",
        mouth: loop(t, 3) > 0.6 ? "yawn" : "smile",
        tilt: wave(t, 1.3, 2),
        bob: wave(t, 2.6) > 0 ? 1 : 0,
        r: [6, wave(t, 2.6) > 0 ? -2 : 0],
      }),
    },
    {
      name: "Chef d’orchestre",
      dye: { F: "#363b4e", H: "#1f222e", E: "#596179", D: "#ffffff" },
      hat: twin(`
      ......aa..aaaaaaaa ....aaWWaaWWvWWWWW ...aWWvWWWWWWvWWWW ..aWvWWWWvWWWWWWvW .aWWWWvWWWWWvWWWWW .aWvWWWWWWWWWWWvWW
      aWWWWWWvWWWWvWWWWW aWvWWWWWWWaaaaWWWW aWWWWvWWaa....aaaa .aWWWWWa.......... aWWvWWa........... aWWWWa............
      .aWvWa............ .aWWWa............ ..aWa............. ...a..............`),
      hatY: -3,
      top: bustSuit,
      back(g, { x, waist }) {
        // La queue-de-pie dépasse entre les jambes.
        dot(g, "a", x - 11, waist, 22, 10);
        dot(g, "F", x - 10, waist, 7, 9);
        dot(g, "F", x + 3, waist, 7, 9);
      },
      hold(g, { R }, s) {
        if (s !== "R") return;
        line(g, "W", R[0], R[1], R[0] + 9, R[1] - 11);
        dot(g, "S", R[0] - 1, R[1] - 1, 3, 3);
      },
      act(t) {
        const beat = loop(t, 1.6) * 4,
          path = [
            [13, -24],
            [7, -12],
            [17, -16],
            [15, -30],
            [13, -24],
          ],
          i = Math.floor(beat),
          u = beat - i,
          e = u * u * (3 - 2 * u),
          hand = [0, 1].map((n) => path[i][n] + (path[i + 1][n] - path[i][n]) * e);
        return {
          R: hand,
          L: [-hand[0] - 1, hand[1] + 1, 1],
          open: "L",
          eyes: loop(t, 3.2) < 0.6 ? "shut" : "wide",
          mouth: loop(t, 3.2) < 0.6 ? "flat" : "oh",
          tilt: wave(t, 0.625, 2.4),
          hy: i === 1 ? 1 : 0,
        };
      },
      front: (g, { x, head }, t) => notes(g, x - 24, head[1] + 14, t * 0.8, 2),
    },
    {
      name: "Footballeur",
      dye: { F: "#ffffff", H: "#c3ccd8", E: "#ffffff", D: "#2e5fc7" },
      hat: twin(".aaaaaaaaaaaa aBBBBBBBBBBBB aWWWWWWWWWWWW aBBBBBBBBBBBB .aaaaaaaaaaaa"),
      hatY: 4,
      top: bustPlain,
      sleeve: ["b", "B", "c"],
      cuff: "W",
      leg: ["N", "W", "W"],
      mid(g, { x, neck: [, ny] }) {
        for (const dx of [-8, -4, 2, 6]) dot(g, "B", x + dx, ny, 2, 12);
        dot(g, "W", x - 3, ny + 3, 6, 7);
        dot(g, "b", x - 2, ny + 4, 1, 5);
        dot(g, "b", x, ny + 4, 3, 5);
        dot(g, "W", x + 1, ny + 5, 1, 3);
      },
      shin(g, J, s) {
        const [fx, fy] = J[s];
        dot(g, "a", fx - 4, fy - 4, 8, 5);
        dot(g, "B", fx - 3, fy - 4, 6, 5);
        dot(g, "W", fx - 3, fy - 4, 6, 1);
      },
      ball: pix(`
      ...aaaa... .aavWWvaa. .aWWjjWWa. avWjjjjWva ajWjjjjWja ajWWjjWWja aWWWWWWWWa .avWWWWva. .aajWWjaa. ...aaaa...`),
      at(t) {
        // Deux coups de pied, puis un coup de tête.
        const u = loop(t, 2.4) * 3,
          i = Math.floor(u),
          v = u - i,
          spots = [
            [12, -9],
            [12, -9],
            [3, -47],
            [12, -9],
          ];
        const a = spots[i],
          b = spots[i + 1],
          lift = [26, 12, 8][i];
        return [a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v - toss(v, lift), i, v];
      },
      front(g, { x, y }, t) {
        const [bx, by] = this.at(t);
        put(g, this.ball, x + bx - 5, y + by - 5);
      },
      act(t) {
        const [bx, by, i, v] = this.at(t),
          kick = (i === 0 && v < 0.25) || (i === 1 && v < 0.25) || (i === 2 && v > 0.9) || (i === 0 && v > 0.88);
        return {
          r: kick ? [11, -4] : [5, 0],
          L: [-17, -19 + wave(t, 0.8, 2)],
          R: [17, -21 - wave(t, 0.8, 2)],
          open: "LR",
          gy: by < -30 ? -1 : by > -18 ? 1 : 0,
          gx: 1,
          turn: 1,
          hy: i === 1 && v > 0.9 ? -2 : 0,
          bob: kick ? 1 : 0,
          mouth: "smile",
          lean: kick ? -1 : 0,
        };
      },
    },
    {
      name: "Abeille",
      hood: true,
      dye: { F: "#ffd23f", H: "#c98d12", E: "#ffe896", D: "#16141c" },
      hat: hoodPix,
      hatY: 0,
      top: bustRound,
      topY: -1,
      sleeve: ["a", "h", "j"],
      leg: ["a", "h", "j"],
      hand: pix(".aaaa. ajjhha ajhhha ahhhha .aaaa."),
      onHat(g, x, y, t) {
        for (const s of [-1, 1]) {
          const tip = wave(t + s * 0.1, 1.6, 1.6);
          line(g, "j", x + 15 + s * 5, y, x + 15 + s * 9 + tip, y - 9, 2);
          disc(g, "a", x + 16 + s * 10 + tip, y - 11, 3.4);
          disc(g, "Y", x + 16 + s * 10 + tip, y - 11, 2.4);
        }
      },
      wing: pix(`
      ......aaaaa... ....aaCCCCCa.. ..aaCCCCCCCCa. .aCCCcCCCCCCa. aCCCcCCCcCCCCa aCCCCCCcCCCCCa .aCCCCCcCCCCa.
      ..aaCCCCCCaa.. ....aaaaaa....`),
      back(g, { x, neck: [, ny] }, t) {
        const up = Math.floor(t * 12) % 2 ? -3 : 2;
        for (const flip of [false, true]) {
          put(g, this.wing, flip ? x + 12 : x - 26, ny - 5 + up, flip);
          put(g, this.wing, flip ? x + 9 : x - 23, ny + 4 - up, flip);
        }
      },
      mid(g, { x, neck: [, ny] }) {
        for (const dy of [3, 8]) {
          dot(g, "a", x - 11, ny + dy, 22, 3);
          dot(g, "h", x - 10, ny + dy, 20, 1);
        }
      },
      act: (t) => ({
        x: wave(t, 0.3, 7),
        y: -9 + wave(t, 0.6, 3),
        L: [-12, -11 + wave(t, 2, 1)],
        R: [12, -11 - wave(t, 2, 1)],
        l: [-4, 2],
        r: [4, 2],
        turn: Math.round(Math.cos(t * 0.6 * Math.PI) * 1.4),
        tilt: Math.round(Math.cos(t * 0.6 * Math.PI) * 2),
        mouth: "smile",
      }),
    },
    {
      name: "Homard",
      hood: true,
      dye: { F: "#d9402f", H: "#8e1f22", E: "#ff8164", D: "#ffb35c" },
      boot: bootDyed,
      hat: hoodPix,
      hatY: 0,
      top: bustRound,
      topY: -1,
      onHat(g, x, y, t) {
        for (const s of [-1, 1]) {
          let px = x + 15 + s * 6,
            py = y + 2;
          for (let i = 1; i < 16; i++) {
            const nx = x + 15 + s * (6 + i * 1.1) + wave(t * 0.9 + i * 0.05 * s, 1, i * 0.16),
              ny = y + 2 - i * 1.1 + i * i * 0.05;
            line(g, "H", px, py, nx, ny, 2);
            px = nx;
            py = ny;
          }
          dot(g, "F", x + 14 + s * 5, y - 2, 4, 4);
          dot(g, "W", x + 14 + s * 5, y - 5, 4, 4);
          dot(g, "0", x + 15 + s * 5, y - 4, 2, 2);
        }
      },
      mid(g, { x, neck: [, ny] }) {
        for (const dy of [4, 8, 12]) dot(g, "H", x - 10, ny + dy, 20, 1);
        for (const dy of [5, 9]) dot(g, "E", x - 9, ny + dy, 5, 1);
      },
      claw: [
        pix(`
        ...aaaa..aa.. ..aEFFFa.aFa. .aEFFFa..aFFa aEFFFa...aFFa aFFFFa..aFFFa aFFFFFaaFFFHa aFFFFFFFFFFHa .aFFFFFFFFHa.
        ..aHFFFFHHa.. ...aaHHaa.... .....aa......`),
        pix(`
        ............. ...aaaaaaaa.. ..aEFFFaaFFa. .aEFFFFFaFFFa aEFFFFFFaFFHa aFFFFFFaaFFHa aFFFFFFFFFFHa .aFFFFFFFFHa.
        ..aHFFFFHHa.. ...aaHHaa.... .....aa......`),
      ],
      grip(g, { L, R }, s, t) {
        const [x, y] = s === "L" ? L : R,
          shut = loop(t + (s === "L" ? 0 : 0.4), 0.8) < 0.3;
        put(g, this.claw[shut ? 1 : 0], x - 6, y - 9, s === "L");
      },
      back(g, { x, y }) {
        // La queue en éventail, entre les jambes.
        for (let i = 0; i < 4; i++) {
          dot(g, "a", x - 7 + i, y - 10 + i * 2, 14 - i * 2, 3);
          dot(g, i % 2 ? "E" : "F", x - 6 + i, y - 10 + i * 2, 12 - i * 2, 2);
        }
      },
      act: (t) => ({
        x: wave(t, 0.35, 8),
        L: [-17, -21 - wave(t, 1.25, 3)],
        R: [17, -21 + wave(t, 1.25, 3)],
        l: [-7, wave(t, 2.5) > 0 ? -2 : 0],
        r: [7, wave(t, 2.5) > 0 ? 0 : -2],
        gx: Math.cos(t * 0.7 * Math.PI) > 0 ? 1 : -1,
        mouth: "grit",
        bob: 1,
      }),
    },
    {
      name: "Poulpe",
      hood: true,
      dye: { F: "#a765dd", H: "#5e2c94", E: "#d2a6f7", D: "#f07bb4" },
      hat: twin(`
      ...........aaaaaaa ........aaaEEEEEEE ......aaEEEFFFFFFF .....aEEFFFFFFFFFF ....aEFFFFDDFFFFFF ...aEFFFFFDDFFFFFF
      ..aEFFFFFFFFFFFFFF ..aEFFFFFFFFFFFFFF ..aFFDDFFFFFFFFFFF ..aFFDDFFFFFFFFDDF ..aFFFFFFFFFFFFDDF ..aFFFFFFFFFFFFFFF
      ..aFFFFFFFHHHHHHHH ..aFFFFHHHaaaaaaaa ..aFFHHa.......... ..aFFHa........... ..aFFHa........... ..aFFHa...........
      ..aFFHa........... ..aFFHa........... ..aFFHa........... ..aFFHa........... ..aFFHHa.......... ..aFFFHHaa........
      ...aFFFFHHHaaaaaaa ...aHFFFFFFFHHHHHH ....aaHHHHHHHHHHHH ......aaaaaaaaaaaa`),
      hatY: -5,
      noLegs: true,
      sleeve: ["H", "F", "E"],
      hand: pix(".aaaa. aEFFFa aFDDFa aHFFHa .aaaa."),
      top: twin(`
      ...aaaaaaaaa .aaEFFFFFFFF aEEFFFFFFFFF aEFFFFFFFFFF aFFFFFFFFFFF aFFFFFFFFFFF aFFFFFFFFFFF aHHHHHHHHHHH`),
      mid(g, { x, y, waist }, t) {
        // Six tentacules qui ondulent sous le corps.
        const arms = [-10, 10, -6, 6, -2, 2];
        for (const at of arms) {
          const spots = [];
          for (let i = 0; i <= 12; i++) {
            const u = i / 12;
            spots.push([
              x + at + at * u * 0.9 + wave(t + at * 0.13 + u * 0.5, 0.8, u * 2.4),
              Math.min(y - 3, waist - 7 + u * 16 + (u > 0.8 ? (0.8 - u) * 8 : 0)),
            ]);
          }
          for (const [a, b] of spots) dot(g, "a", a - 3, b - 1, 6, 5);
          spots.forEach(([a, b], i) => {
            dot(g, i % 3 ? "F" : "E", a - 2, b, 4, 3);
            if (i % 3 === 1) dot(g, "D", a, b + 1, 1, 1);
          });
        }
      },
      front(g, { x, head }, t) {
        // Il jongle avec trois balles.
        ["Y", "T", "K"].forEach((color, i) => {
          const u = loop(t / 1.5 + i / 3, 1),
            right = u < 0.5,
            v = (u * 2) % 1,
            bx = x + (right ? -19 + v * 38 : 19 - v * 38),
            by = head[1] + 14 - toss(v, 24);
          disc(g, "a", bx, by, 4.4);
          disc(g, color, bx, by, 3.3);
          dot(g, "W", bx - 2, by - 2, 2, 1);
        });
      },
      act: (t) => ({
        L: [-17, -23 + wave(t, 1.33, 3)],
        R: [17, -23 - wave(t, 1.33, 3)],
        gy: -1,
        gx: Math.round(wave(t, 1.33, 1.2)),
        mouth: "smile",
        bob: wave(t, 1.33) > 0 ? 0 : 1,
      }),
    },
    {
      name: "Fantôme à fleurs",
      dye: { F: "#f4f1e8", H: "#b9c4d6", E: "#ffffff", D: "#f07bb4" },
      hat: twin(`
      ..........aaaaaaaa ......aaaaEEEEEEEE ....aaEEEEFFFFFFFF ...aEEFFFFFFFFFFFF ..aEFFFFFFFFFFFFFF ..aEFFFFFFFFFFFFFF
      .aEFFFFFFFFFFFFFFF .aEFFFFFFFFFFFFFFF .aFFFFFaaaaaaaaaFF .aFFFFa.........aFF .aFFFFa.........aFF .aFFFFa.........aFF
      .aFFFFFa.......aFF .aFFFFFFaaaaaaaFFF .aFFFaaaaaaaaaaaaa .aFFa.............. .aFFa.............. .aFFa..............
      .aFFFa............ .aFFFFaaaaaaaaaaaa .aFFFFFFFFFFFFFFFF .aHFFFFFFFFFFFFFFF`),
      hatY: 1,
      noLegs: true,
      sleeve: ["H", "F", "E"],
      hand: pix(".aaaaa. aEFFFFa aFFFFFa aHFFFHa .aaaaa."),
      bloom: [pix(".KK. KYYK KYYK .KK."), pix(".cc. cYYc cYYc .cc."), pix(".l. lOl .l.")],
      onHat(g, x, y) {
        [
          [6, 3, 0],
          [18, 2, 1],
          [13, 5, 2],
          [25, 4, 0],
          [1, 12, 2],
          [28, 15, 1],
          [1, 19, 1],
          [22, 20, 0],
          [12, 20, 2],
        ].forEach(([a, b, n]) => put(g, this.bloom[n], x + a, y + b));
      },
      back(g, { x, y, neck, p }, t) {
        // Le drap tombe jusqu’au sol et son bord ondule.
        const top = neck[1] - 1,
          end = y - 1;
        for (let row = top; row < end + 3; row++) {
          const u = (row - top) / (end - top),
            half = 13 + u * 5,
            sway = wave(t - u * 0.5, 0.5, u * 2);
          for (let dx = -Math.round(half); dx < half; dx++) {
            const hem = end - 1 + Math.round(wave(dx / 11 + t * 0.5, 1, 1.6));
            if (row > hem) continue;
            const edge = dx <= -half + 1 || dx >= half - 1.5 || row === hem;
            dot(g, edge ? "a" : (dx + 40) % 9 < 2 && u > 0.35 ? "H" : "F", x + dx + sway, row, 1, 1);
          }
        }
        [
          [-11, 5, 1],
          [-4, 3, 0],
          [5, 6, 2],
          [9, 11, 0],
          [-9, 13, 2],
          [-2, 11, 1],
          [3, 15, 0],
          [-15, 17, 0],
          [12, 17, 1],
        ].forEach(([a, b, n]) => put(g, this.bloom[n], x + a + wave(t - b / 40, 0.5, b / 11), top + b));
      },
      front(g, { x, head }, t) {
        const u = loop(t, 2.8);
        if (u < 0.45) shout(g, "BOU !", x + 13 + u * 8, head[1] - 7 - u * 6);
      },
      act(t) {
        const boo = loop(t, 2.8) < 0.45;
        return {
          y: -5 + wave(t, 0.5, 2.4),
          x: wave(t, 0.25, 4),
          L: boo ? [-18, -27 + wave(t, 5, 1)] : [-14, -14 + wave(t, 0.5, 2)],
          R: boo ? [18, -27 - wave(t, 5, 1)] : [14, -14 - wave(t, 0.5, 2)],
          mouth: boo ? "oh" : "smile",
          eyes: boo ? "wide" : "",
          tilt: wave(t, 0.5, 1.4),
        };
      },
    },
    {
      name: "Chevalier",
      hood: true,
      dye: { F: "#98a3b3", H: "#5d6673", E: "#d5dde6", D: "#2e5fc7" },
      hat: hoodPix,
      top: bustPlain,
      leg: ["H", "F", "E"],
      boot: bootDyed,
      hand: pix(".aaaa. aEFFFa aFFFHa aFFHHa .aaaa."),
      visor: twin(`
      ......aaaaaaaaaa ....aaEEEEEEEEEE ...aEEFFFFFFFFFF ...aEFFaaaaaaaaa ...aFFFFFFFFFFFF ...aFFFaFFaFFaFF
      ...aFFFaFFaFFaFF ...aHFFFFFFFFFFF ....aHHHHHHHHHHH .....aaaaaaaaaaa`),
      drop: (t) => cap((loop(t, 4) - 0.5) * 14) * cap((0.82 - loop(t, 4)) * 10),
      onHat(g, x, y, t) {
        // Le plumet, puis la visière qui retombe toujours au mauvais moment.
        for (let i = 0; i < 17; i++) {
          const sway = wave(t - i * 0.04, 0.9, i * 0.13);
          dot(g, "a", x + 15 + i * 0.9 + sway, y - 7 + i * i * 0.035 - 1, 6, 8);
        }
        for (let i = 0; i < 17; i++) {
          const sway = wave(t - i * 0.04, 0.9, i * 0.13);
          dot(g, i % 4 ? "R" : "q", x + 16 + i * 0.9 + sway, y - 7 + i * i * 0.035, 4, 6);
        }
        put(g, this.visor, x, y - 1 + this.drop(t) * 9);
      },
      mid(g, { x, neck: [, ny] }) {
        dot(g, "a", x - 7, ny + 1, 14, 12);
        dot(g, "B", x - 6, ny + 1, 12, 11);
        dot(g, "c", x - 6, ny + 1, 1, 11);
        // Une tour d’or sur le tabard.
        dot(g, "d", x - 3, ny + 5, 6, 5);
        for (const dx of [-3, -1, 2]) dot(g, "d", x + dx, ny + 3, dx === -1 ? 2 : 1, 2);
        dot(g, "b", x - 1, ny + 7, 2, 3);
      },
      shield: pix(`
      aaaaaaaaaaaa aRRRRRaYYYYYa aRRRRRaYYYYYa aRRdRRaYYRYYa aRRRRRaYYYYYa aaaaaaaaaaaaa aYYYYYaRRRRRa aYYRYYaRRdRRa
      aYYYYYaRRRRRa .aYYYYaRRRRa. ..aYYYaRRRa.. ...aYYaRRa... ....aaaaa....`),
      hold(g, { R }, s) {
        if (s !== "R") return;
        dot(g, "a", R[0] - 2, R[1] - 23, 5, 22);
        dot(g, "v", R[0] - 1, R[1] - 22, 3, 20);
        dot(g, "W", R[0] - 1, R[1] - 22, 1, 20);
        dot(g, "a", R[0] - 5, R[1] - 4, 11, 4);
        dot(g, "d", R[0] - 4, R[1] - 3, 9, 2);
        dot(g, "s", R[0] - 1, R[1] - 1, 3, 5);
        dot(g, "d", R[0] - 1, R[1] + 4, 3, 2);
      },
      grip(g, { L }, s, t) {
        if (s === "L" && this.drop(t) < 0.5) put(g, this.shield, L[0] - 8, L[1] - 6);
      },
      act(t) {
        const down = this.drop(t);
        return {
          R: [16, -18 + (down ? 2 : 0)],
          L: down > 0.5 ? [-15, -28 + wave(t, 2, 2)] : [-14, -14],
          over: down > 0.5 ? "L" : "",
          mouth: "flat",
          hy: down > 0.9 && loop(t, 4) < 0.62 ? 1 : 0,
          tilt: down > 0.9 ? wave(t, 1.4, 1.6) : 0,
          gy: -1,
        };
      },
    },
    {
      name: "Explorateur",
      dye: { F: "#a89a63", H: "#6a5f38", E: "#cdc08a", D: "#5a3518" },
      hat: twin(`
      .........aaaaaaaaa ........aEEFFFFFFF .......aEFFFFFFFFH .......aFFFFFFFFHH .......aFFFFFFFFFF .......aSSSSSSSSSS
      ..aaaaaassssssssss .aEEFFFFFFFFFFFFFF aEFFFFFFFFFFFFFFFF aHHHHHHHHHHHHHHHHH .aaaaaaaaaaaaaaaaa`),
      hatY: -2,
      top: bustJacket,
      collar: (g, { x, neck }) => put(g, knot, x - 10, neck[1] - 1),
      mid(g, { x, neck: [, ny] }) {
        dot(g, "s", x - 8, ny + 1, 2, 12);
        dot(g, "s", x + 6, ny + 1, 2, 12);
        for (const dx of [-5, 2]) {
          dot(g, "H", x + dx, ny + 5, 4, 1);
          dot(g, "E", x + dx, ny + 6, 4, 2);
        }
        dot(g, "s", x - 9, ny + 10, 18, 2);
        dot(g, "d", x - 1, ny + 10, 2, 2);
      },
      back(g, { x, neck: [, ny] }) {
        dot(g, "a", x - 14, ny - 1, 28, 15);
        dot(g, "g", x - 13, ny, 26, 13);
        dot(g, "G", x - 13, ny, 26, 3);
        dot(g, "a", x - 17, ny - 5, 34, 6);
        dot(g, "O", x - 16, ny - 4, 32, 4);
        dot(g, "z", x - 16, ny - 4, 32, 1);
        dot(g, "o", x - 16, ny - 2, 2, 2);
        dot(g, "o", x + 14, ny - 2, 2, 2);
      },
      fly: [pix("PP...PP PuP.PuP .PuaPu. ..uau.. .PP.PP."), pix("..P.P.. ..PaP.. ..PaP.. ..PaP.. ..P.P..")],
      spot: (t) => [Math.sin(t * 1.5) * 24 + 4, -44 + Math.sin(t * 3.1) * 7],
      grip(g, { x, R, head }, s, t) {
        if (s !== "R") return;
        // Le filet poursuit le papillon, toujours en retard.
        const [bx, by] = this.spot(t - 0.3),
          a = Math.atan2(head[1] + 20 + by + 24 - R[1], x + bx - R[0]),
          tx = R[0] + Math.cos(a) * 15,
          ty = R[1] + Math.sin(a) * 15;
        line(g, "a", R[0] - 1, R[1] - 1, tx - 1, ty - 1, 4);
        line(g, "S", R[0], R[1], tx, ty, 2);
        disc(g, "a", tx + Math.cos(a) * 6, ty + Math.sin(a) * 6, 7.4);
        disc(g, "d", tx + Math.cos(a) * 6, ty + Math.sin(a) * 6, 6.4);
        const nx = Math.round(tx + Math.cos(a) * 6),
          ny = Math.round(ty + Math.sin(a) * 6);
        disc(g, "x", nx, ny, 5);
        for (let i = -4; i < 5; i++)
          for (let j = -4; j < 5; j++) if ((i + j) & 1 && i * i + j * j < 22) dot(g, "W", nx + i, ny + j);
      },
      front(g, { x, head }, t) {
        const [bx, by] = this.spot(t);
        put(g, this.fly[Math.floor(t * 9) % 2], x + bx - 3, head[1] + 20 + by + 20);
      },
      act(t) {
        const [bx, by] = this.spot(t - 0.2);
        return {
          R: [15 + bx * 0.1, -25 + (by + 44) * 0.5],
          over: "",
          L: [-16, -17 + wave(t, 0.5, 3)],
          gx: bx > 10 ? 1 : bx < -6 ? -2 : 0,
          gy: -1,
          turn: Math.round(bx / 16),
          mouth: "oh",
          bob: wave(t, 1) > 0 ? 1 : 0,
          r: [6, wave(t, 1) > 0.6 ? -2 : 0],
        };
      },
    },
    {
      name: "Jardinier",
      dye: { F: "#3aa655", H: "#1e6b34", E: "#9fe07a", D: "#e2b44a", X: "#e8dcc0" },
      hat: twin(`
      ..aaaaaaaaaaa .azzzOOOOOOOO .azOOOOOOOOOO .aooooooooooo ..aaaaaaaaaaa ...azOOOOOOOO ...azOOOOOOOO ...aOOOOOOOOO
      ....aOOOOOOOO ....aoooooooo ....aaaaaaaaa`),
      hatY: -3,
      top: bustBib,
      sleeve: ["x", "X", "W"],
      leg: ["b", "B", "c"],
      boot: bootTall,
      petals: pix(`
      ....aaaa.... .aaaYYYYaaa. aYYaYYYYaYYa aYYYSSSSYYYa .aaSSssSSaa. aYYSssssSYYa aYYSssssSYYa .aaSSssSSaa. aYYYSSSSYYYa
      aYYaYYYYaYYa .aaaYYYYaaa. ....aaaa....`),
      grow: (t) => cap(loop(t, 4) * 1.5) * cap((1 - loop(t, 4)) * 12),
      onHat(g, x, y, t) {
        const tall = 3 + Math.round(this.grow(t) * 13),
          sway = wave(t, 0.6, tall * 0.14);
        for (let i = 0; i < tall; i++) {
          const sx = x + 15 + sway * (i / tall);
          dot(g, "a", sx - 1, y - 4 - i, 4, 1);
          dot(g, "G", sx, y - 4 - i, 2, 1);
        }
        if (tall > 7) {
          dot(g, "G", x + 11 + sway * 0.5, y - 9, 4, 2);
          dot(g, "l", x + 17 + sway * 0.5, y - 12, 4, 2);
        }
        if (tall > 9) put(g, this.petals, x + 10 + sway, y - 7 - tall);
        else disc(g, "l", x + 16 + sway, y - 4 - tall, 2);
      },
      can: pix(`
      ......aaaaaaa.... .....aNaaaaaNa... aa..aaaaaaaaaaa.. ava.avvvvvvvvNa.. avNavTTTTTTTTNaaa .avvNTTTTTTTTNaNa ..avNTTTTTTTTNaaa
      ...aaTTTTTTTTNa.. ....attttttttta.. ....aaaaaaaaaaa..`),
      grip(g, { R, head }, s, t) {
        if (s !== "R") return;
        put(g, this.can, R[0] - 9, R[1] - 17);
        for (let i = 0; i < 6; i++) {
          const u = loop(t * 1.5 + i * 0.17, 1);
          dot(g, "c", R[0] - 10 - u * 6 - (i % 2), R[1] - 15 + u * u * 11, 1, 2);
        }
      },
      act: (t) => ({
        R: [18, -33 + wave(t, 0.8, 1)],
        L: [-11, -13, 1],
        gy: -1,
        mouth: loop(t, 4) > 0.6 ? "smile" : "calm",
        tilt: -1,
      }),
    },
    {
      name: "Peintre",
      dye: { F: "#f0ecde", H: "#c9c2ac", E: "#ffffff", D: "#5d6673" },
      hat: twin(`
      ...............a ..............aR ......aaaaaaRRRR ...aaaqqRRRRRRRR ..aqqqRRRRRRRRRR .aqRRRRRRRRRRRRR .aRRRRRRRRRRRRRR
      .arRRRRRRRRRRRRR ..arrrrrrrrrrrrr ....aaaaaaaaaaaa`),
      hatY: -2,
      top: bustPlain,
      leg: ["b", "B", "c"],
      mid(g, { x, neck: [, ny] }) {
        [
          ["T", -7, 4, 3, 2],
          ["Y", -3, 7, 2, 3],
          ["K", 4, 4, 3, 3],
          ["B", 6, 10, 2, 2],
          ["O", 0, 11, 3, 1],
          ["G", -8, 10, 2, 2],
        ].forEach(([c, dx, dy, w, h]) => dot(g, c, x + dx, ny + dy, w, h));
      },
      collar: (g, { x, neck }) => put(g, twin("bBBBBBBBBB .bBBBBBBBB ...bbBBBBB"), x - 10, neck[1] - 1),
      palette: pix(`
      ....aaaaaa... ..aaMMMMMMaa. .aMRRMYYMMMMa aMMRRMYYMTTMa aMMMMMMMMTTMa aMBBMMaaMMMMa .aBBMMaaMKKa. ..aaMMMMMKKa.
      ....aaaaaaa..`),
      grip(g, { L }, s) {
        if (s === "L") put(g, this.palette, L[0] - 9, L[1] - 7);
      },
      hold(g, { R }, s, t) {
        if (s !== "R") return;
        line(g, "a", R[0] - 1, R[1] - 1, R[0] + 4, R[1] - 9, 3);
        line(g, "S", R[0], R[1], R[0] + 5, R[1] - 9, 1);
        dot(g, ["R", "Y", "G", "B"][Math.floor(loop(t, 6.4) * 4)], R[0] + 4, R[1] - 13, 3, 4);
      },
      back(g, { x, head }, t) {
        // Il peint un arc-en-ciel en quatre coups de pinceau.
        const u = loop(t, 6.4) * 4;
        ["R", "Y", "G", "B"].forEach((c, i) => {
          const part = cap(u - i),
            r = 34 - i * 3;
          for (let a = 0; a < part * 1.25; a += 0.02)
            dot(g, c, x + Math.cos(a) * r * 0.98 - 2, head[1] + 24 - Math.sin(a) * r, 3, 3);
        });
      },
      act(t) {
        const u = (loop(t, 6.4) * 4) % 1;
        return {
          R: [18 - u * 4, -17 - u * 17],
          over: "",
          L: [-12, -14],
          gx: 1,
          turn: 1,
          gy: u > 0.5 ? -1 : 0,
          mouth: u > 0.8 ? "smile" : "flat",
          tilt: u * 2,
        };
      },
    },
    {
      name: "Skieur",
      dye: { F: "#2bb3b0", H: "#0f5c66", E: "#8fe6df", D: "#ffd23f" },
      hat: twin(`
      .........aaaaa ........aWWWWW ........aWWvWW ........axWWWW .....aaaaaaaaa ...aaRRWRRWRRW ..aRRRRRRRRRRR ..aRWRRWRRWRRW
      ..aRRRRRRRRRRR ..aWWxWWxWWxWW ..aWxWWxWWxWWx ..aaaaaaaaaaaa`),
      hatY: -8,
      onHat(g, x, y) {
        dot(g, "a", x + 4, y + 4, 24, 6);
        dot(g, "O", x + 6, y + 5, 20, 4);
        dot(g, "z", x + 7, y + 5, 8, 2);
        dot(g, "W", x + 8, y + 5, 3, 1);
        dot(g, "j", x + 15, y + 5, 2, 4);
      },
      top: bustJacket,
      sleeve: ["H", "F", "E"],
      leg: ["p", "P", "u"],
      boot: pix(".aaaaaaa aRRRRRRa arrrrrra aaaaaaaa"),
      mid(g, { x, neck: [, ny] }) {
        dot(g, "D", x - 9, ny + 6, 18, 2);
        dot(g, "K", x - 9, ny + 8, 18, 1);
      },
      hold(g, { L, R }, s) {
        const [x, y] = s === "L" ? L : R;
        line(g, "N", x, y - 1, x - 13, y + 9);
        dot(g, "n", x - 13, y + 7, 3, 3);
      },
      front(g, { x, y, p }, t) {
        // Les skis, la neige soulevée, puis les flocons qui filent.
        for (const dy of [0, 3]) {
          dot(g, "a", x - 17 + dy, y - 2 + dy - 1, 36, 3);
          dot(g, dy ? "Y" : "O", x - 16 + dy, y - 2 + dy, 34, 1);
          dot(g, dy ? "Y" : "O", x + 18 + dy, y - 4 + dy, 2, 2);
        }
        for (let i = 0; i < 7; i++) {
          const u = loop(t * 1.7 + i / 7, 1);
          dot(g, "W", x - 18 - u * 20, y - 1 - toss(u, 6 + (i % 3) * 3), 2, 2);
        }
        for (let i = 0; i < 6; i++) {
          const u = loop(t * 0.9 + i * 0.37, 1);
          dot(g, "C", x + 46 - u * 92, y - 46 + i * 7 + u * 9, i % 2 ? 2 : 3, 1);
        }
      },
      act(t) {
        const u = loop(t, 2.2),
          air = u > 0.6 ? toss((u - 0.6) / 0.4, 11) : 0;
        return {
          side: 1,
          y: -3 - air + (air ? 0 : wave(t, 2, 0.6)),
          bob: air ? 1 : 4,
          lean: 2,
          turn: 2,
          gx: 1,
          l: [-5, -1],
          r: [6, -1],
          L: [0, -14],
          R: [12, -15],
          mouth: air ? "yawn" : "grit",
        };
      },
    },
    {
      name: "Chauffeur de train",
      dye: { F: "#3c62a8", H: "#24406f", E: "#7e9fda", D: "#e2b44a", X: "#e8dcc0" },
      hat: twin(`
      ....aaaaaaaaaa ..aaBWBBWBBWBB .aBWBBWBBWBBWB .aBWBBWBBWBBWB .aBWBBWBBWBBWB ..abBbbBbbBbbB ..abBBBBBBBBBB ..abBBBBBBBBBB
      .abbbbbbbbbbbb .aaaaaaaaaaaaa`),
      hatY: -1,
      top: bustBib,
      sleeve: ["x", "X", "W"],
      collar: (g, { x, neck }) => put(g, knot, x - 10, neck[1] - 1),
      belt: true,
      front(g, { x, y, waist }, t) {
        // Une petite locomotive portée à la taille par deux bretelles.
        const top = waist - 5,
          chug = Math.floor(t * 8) % 2;
        for (let i = 0; i < 4; i++) {
          const u = loop(t * 0.8 + i / 4, 1),
            r = 1.6 + u * 3.6;
          disc(g, u > 0.6 ? "n" : "N", x + 19 - u * 14 + wave(u, 1.5, 2), top - 10 - u * 26, r);
          if (u < 0.7) disc(g, "v", x + 18 - u * 14 + wave(u, 1.5, 2), top - 11 - u * 26, r * 0.6);
        }
        dot(g, "a", x + 14, top - 9, 9, 10);
        dot(g, "R", x + 16, top - 6, 5, 8);
        dot(g, "d", x + 15, top - 8, 7, 2);
        dot(g, "a", x - 21, top - 1, 46, 14);
        dot(g, "R", x - 20, top, 44, 12);
        dot(g, "q", x - 20, top, 44, 2);
        dot(g, "r", x - 20, top + 9, 44, 3);
        dot(g, "d", x - 20, top + 7, 44, 1);
        dot(g, "a", x + 22, top + 2, 4, 6);
        dot(g, "Y", x + 23, top + 3, 2, 4);
        for (const dx of [-14, -1, 12]) {
          disc(g, "a", x + dx, top + 12, 6);
          disc(g, "d", x + dx, top + 12, 5);
          disc(g, "s", x + dx, top + 12, 3.4);
          if (chug) dot(g, "d", x + dx - 3, top + 12, 6, 1);
          else dot(g, "d", x + dx, top + 9, 1, 6);
        }
        dot(g, "v", x - 14, top + 11 + chug, 27, 2);
      },
      act: (t) => ({
        x: wave(t, 4, 0.8),
        bob: Math.floor(t * 8) % 2,
        L: [-16, -33 + Math.abs(wave(t, 0.5, 4))],
        over: "",
        R: [13, -15],
        l: [-5, Math.floor(t * 8) % 4 < 2 ? -2 : 0],
        r: [5, Math.floor(t * 8) % 4 < 2 ? 0 : -2],
        mouth: loop(t, 2) < 0.4 ? "yawn" : "smile",
        turn: 1,
        gx: 1,
      }),
      hold(g, { L, head }, s) {
        // La cordelette du sifflet.
        if (s === "L" && L[1] < head[1] + 16) dot(g, "x", L[0], head[1] - 14, 1, L[1] - head[1] + 14);
      },
    },
    {
      name: "Dinosaure",
      hood: true,
      dye: { F: "#f0852b", H: "#a84a14", E: "#ffb35c", D: "#2bb3b0" },
      boot: pix("..aaaaaa .aEFFFFa aEFFFFFa aaWaWaWa"),
      hat: hoodPix,
      top: bustRound,
      topY: -1,
      hand: pix(".a.a.a. aWaWaWa aFFFFFa aHFFFHa .aaaaa."),
      onHat(g, x, y) {
        // Les dents de la gueule, autour du visage, et la crête.
        for (let i = 0; i < 6; i++) {
          dot(g, "W", x + 7 + i * 3, y + 8, 2, 1);
          dot(g, "W", x + 7 + i * 3, y + 9, 1, 1);
        }
        for (const s of [0, 1]) {
          dot(g, "a", x + (s ? 21 : 6), y + 1, 5, 5);
          dot(g, "W", x + (s ? 22 : 7), y + 2, 3, 3);
          dot(g, "0", x + (s ? 23 : 8), y + 3, 1, 2);
        }
        for (const [dx, h] of [
          [10, 4],
          [14, 6],
          [18, 4],
        ])
          for (let i = 0; i < h; i++) dot(g, "D", x + dx + Math.floor(i / 2), y - i, Math.max(1, 5 - i), 1);
      },
      mid(g, { x, neck: [, ny] }) {
        dot(g, "f", x - 6, ny + 2, 12, 12);
        for (const dy of [4, 7, 10]) dot(g, "z", x - 6, ny + dy, 12, 1);
      },
      back(g, { x, y }, t) {
        // La queue balaie le sol.
        const sway = wave(t, 0.7);
        for (let i = 0; i < 24; i++) {
          const r = Math.max(1.4, 6.5 - i * 0.23),
            cx = x + sway * (6 + i * 1.05) + (sway < 0 ? -4 : 4),
            cy = y - 8 + i * 0.16;
          disc(g, "a", cx, cy, r + 1);
        }
        for (let i = 0; i < 24; i++) {
          const r = Math.max(1.4, 6.5 - i * 0.23),
            cx = x + sway * (6 + i * 1.05) + (sway < 0 ? -4 : 4),
            cy = y - 8 + i * 0.16;
          disc(g, i % 6 < 2 ? "D" : "F", cx, cy, r);
        }
      },
      front(g, { x, head }, t) {
        const u = loop(t, 2.4);
        if (u < 0.4) shout(g, "GRR !", x + 15 + u * 6, head[1] + 2 - u * 6);
      },
      act(t) {
        const roar = loop(t, 2.4) < 0.4,
          step = loop(t, 1.2);
        return {
          L: [-15, -21 - (roar ? 5 : 0) + wave(t, 1.6, 1)],
          R: [15, -21 - (roar ? 5 : 0) - wave(t, 1.6, 1)],
          open: "LR",
          mouth: roar ? "yawn" : "grit",
          eyes: roar ? "wide" : "",
          l: [-6, step < 0.25 ? -4 : 0],
          r: [6, step > 0.5 && step < 0.75 ? -4 : 0],
          lean: step < 0.5 ? 1 : -1,
          tilt: step < 0.5 ? 1 : -1,
        };
      },
    },
    {
      name: "Cactus",
      hood: true,
      noLegs: true,
      dye: { F: "#3a9e5c", H: "#1e6b3c", E: "#79cf8a", D: "#f07bb4" },
      hat: twin(`
      ............aaaa ........aaaaEEEF ......aaEEFFFFHF .....aEEFFHFFFHF ....aEFFFFHFFFHF ...aEFFHFFHFFFHF ..aEFFFHFFHFFFHF
      ..aFFFFHFFHFFFHF .aEFFHFHFFHFFFHF .aFFFHFHFFHFFFHF .aFFFHHHHHHHHHHHH .aFFHHaaaaaaaaaaa .aFFHa.......... .aFFHa..........
      .aFFHa.......... .aFFHa.......... .aFFHa.......... .aFFHa.......... .aFFHa.......... .aFFHa.......... .aFFHHa.........
      .aFFFHHaa....... .aFFFFFHHHaaaaaa .aFFFHFHFFHFFFHF .aFFFHFHFFHFFFHF`),
      hatY: -3,
      top: twin(`
      .aFFFHFHFFHFFFHF .aFFFHFHFFHFFFHF .aFFFHFHFFHFFFHF .aFFFHFHFFHFFFHF .aFFFHFHFFHFFFHF .aFFFHFHFFHFFFHF .aFFFHFHFFHFFFHF
      .aFFFHFHFFHFFFHF .aFFFHFHFFHFFFHF .aFFFHFHFFHFFFHF .aFFFHFHFFHFFFHF .aFFFHFHFFHFFFHF`),
      sleeve: ["H", "F", "E"],
      hand: pix(".aaaa. aEFFFa aEFHFa aFFHHa .aaaa."),
      flower: pix("..aaaa.. .aKKaKa. aKKKKKKa aaKYYKaa aKKYYKKa aKKKKKKa .aKaKKa. ..aaaa.."),
      onHat(g, x, y) {
        put(g, this.flower, x + 19, y - 7);
        for (const [a, b] of [
          [7, 2],
          [12, 4],
          [21, 3],
          [26, 6],
          [3, 11],
          [28, 14],
          [3, 17],
        ]) {
          dot(g, "W", x + a, y + b, 1, 1);
          dot(g, "W", x + a + 1, y + b - 1, 1, 1);
        }
      },
      mid(g, { x, neck: [, ny] }) {
        for (const [a, b] of [
          [-11, 2],
          [-4, 4],
          [5, 2],
          [10, 6],
          [-8, 8],
          [1, 8],
        ]) {
          dot(g, "W", x + a, ny + b, 1, 1);
          dot(g, "W", x + a + 1, ny + b - 1, 1, 1);
        }
      },
      belt: true,
      front(g, { x, y }) {
        // Le pot de terre cuite cache les pieds.
        dot(g, "a", x - 18, y - 13, 36, 6);
        dot(g, "O", x - 17, y - 12, 34, 4);
        dot(g, "z", x - 17, y - 12, 34, 1);
        for (let i = 0; i < 7; i++) {
          dot(g, "a", x - 16 + Math.floor(i / 2), y - 8 + i, 32 - Math.floor(i / 2) * 2, 2);
          dot(g, i < 1 ? "o" : "O", x - 15 + Math.floor(i / 2), y - 8 + i, 30 - Math.floor(i / 2) * 2, 1);
          dot(g, "z", x - 13 + Math.floor(i / 2), y - 8 + i, 2, 1);
        }
      },
      act(t) {
        const u = loop(t, 0.9);
        return {
          x: wave(t, 0.28, 7),
          y: -toss(u, 6),
          L: [-20, -27 + wave(t, 1.1, 2)],
          R: [20, -24 - wave(t, 1.1, 2)],
          tilt: Math.round(wave(t, 0.55, 2)),
          eyes: u < 0.14 ? "shut" : "",
          mouth: "smile",
        };
      },
    },
    {
      name: "Banane",
      hood: true,
      dye: { F: "#ffd23f", H: "#d99a1b", E: "#fff0a0", D: "#5a3518" },
      hat: twin(`
      ..............aaa .............aDDD .............aDDD ............aaDDD ............aHHHH ...........aEEFFF ..........aEEFFFF
      .........aEEFFFFF ........aEEFFFFFF .......aEEFFFFFFF ......aEEFFFFFFFF .....aEEFFFFFFFFF ....aEEFFFFFFHHHH ...aEEFFFHHHHaaaa
      ..aEEFFHHHaaa.... ..aEFFHHaa....... ..aEFFHa......... ..aEFFHa......... ..aEFFHa......... ..aEFFHa......... ..aEFFHa.........
      ..aEFFHa......... ..aEFFHa......... ..aEFFHa......... ..aEFFHHa........ ..aFFFFHHaa...... ..aFFFFFHHHaaaaaa ..aFFFFFFFFHHHHHH`),
      hatY: -9,
      top: twin(`
      aEFFFFFHFFFFFFH aEFFFFFHFFFFFFH aEFFFFFHFFFFFFH aEFFFFFHFFFFFFH aFFFFFFHFFFFFFH aFFFFFFHFFFFFFH .aFFFFFHFFFFFHH
      .aFFFFFFHFFFFFH ..aFFFFFHFFFFFH ...aHFFFFHFFFHH ....aaHHHHHHHHH ......aaaaaaaaa`),
      sleeve: ["H", "F", "E"],
      leg: ["H", "F", "E"],
      boot: pix(".aaaaaaa asSSSSSa assssssa aaaaaaaa"),
      act(t) {
        const beat = loop(t, 1.2),
          side = beat < 0.5 ? 1 : -1,
          kick = Math.abs(wave(t, 1 / 1.2));
        return {
          L: side > 0 ? [-16, -28] : [-15, -14],
          R: side > 0 ? [15, -14] : [16, -28],
          open: "LR",
          l: side < 0 ? [-9, -3 * kick] : [-5, 0],
          r: side > 0 ? [9, -3 * kick] : [5, 0],
          lean: side,
          tilt: side * 2,
          bob: kick > 0.5 ? 0 : 1,
          eyes: "glad",
          mouth: "smile",
        };
      },
      front: (g, { x, head }, t) => notes(g, x + 22, head[1] + 10, t, 2),
    },
    {
      name: "Robot en carton",
      hood: true,
      dye: { F: "#c98f52", H: "#8f5a2a", E: "#eac68f", D: "#98a3b3" },
      hat: twin(`
      aaaaaaaaaaaaaaaaa aEEEEEEEEEEEEEEEE aEFFFFFFFFFFFFFFF aEFFFFFFFFFFFFFFF aFFFFFFFFFFFFFFFF aFFFFFFFFFFFFFFFF aFFFaaaaaaaaaaaaa
      aFFHa............ aFFHa............ aFFHa............ aFFHa............ aFFHa............ aFFHa............ aFFHa............
      aFFHa............ aFFHa............ aFFHa............ aFFHaaaaaaaaaaaaa aFFFFFFFFFFFFFFFF aHHHHHHHHHHHHHHHH aaaaaaaaaaaaaaaaa`),
      hatY: 1,
      top: twin(`
      aaaaaaaaaaaaa aEEEEEEEEEEEE aEFFFFFFFFFFF aFFFFFFFFFFFF aFFFFFFFFFFFF aFFFFFFFFFFFF aFFFFFFFFFFFF aFFFFFFFFFFFF aFFFFFFFFFFFF
      aFFFFFFFFFFFF aFFFFFFFFFFFF aFFFFFFFFFFFF aHHHHHHHHHHHH aaaaaaaaaaaaa`),
      sleeve: ["n", "N", "v"],
      leg: ["n", "N", "v"],
      hand: pix(".aa.aa. avNavNa avNNNNa anNNNna .aaaaa."),
      boot: pix(".aaaaaaa aEFFFFFa aHHHHHHa aaaaaaaa"),
      onHat(g, x, y, t) {
        const on = loop(t, 0.8) < 0.5;
        dot(g, "a", x + 14, y - 6, 4, 7);
        dot(g, "N", x + 15, y - 5, 2, 6);
        disc(g, "a", x + 16, y - 8, 4);
        disc(g, on ? "R" : "r", x + 16, y - 8, 3);
        if (on) dot(g, "W", x + 14, y - 10, 2, 1);
        // Du ruban adhésif et deux boulons.
        dot(g, "x", x + 2, y + 3, 8, 2);
        for (const dx of [-3, 33]) {
          dot(g, "a", x + dx - 1, y + 9, 4, 6);
          dot(g, "N", x + dx, y + 10, 2, 4);
        }
      },
      mid(g, { x, neck: [, ny] }, t) {
        dot(g, "a", x - 9, ny + 3, 8, 6);
        dot(g, "C", x - 8, ny + 4, 6, 4);
        const a = wave(t, 0.8, 1.1) - Math.PI / 2;
        line(g, "R", x - 5, ny + 7, x - 5 + Math.cos(a) * 3, ny + 7 + Math.sin(a) * 3);
        ["R", "Y", "G"].forEach((c, i) => dot(g, Math.floor(t * 2.5) % 3 === i ? c : "s", x + 2 + i * 3, ny + 4, 2, 2));
        for (let i = 0; i < 3; i++) dot(g, "H", x + 2, ny + 8 + i * 2 - 1, 8, 1);
        dot(g, "x", x - 9, ny + 11, 7, 1);
      },
      act(t) {
        // Un robot bouge par à-coups.
        const k = Math.floor(t * 2.5) % 8,
          arms = [
            [
              [-20, -18],
              [20, -18],
            ],
            [
              [-20, -18],
              [16, -30],
            ],
            [
              [-16, -30],
              [16, -6],
            ],
            [
              [-16, -6],
              [16, -6],
            ],
          ][k % 4];
        return {
          L: arms[0],
          R: arms[1],
          hx: [0, 1, 0, -1][k % 4],
          turn: [0, 1, 0, -1][k % 4],
          gx: [0, 1, 0, -2][k % 4],
          l: [-6, k % 4 === 1 ? -2 : 0],
          r: [6, k % 4 === 3 ? -2 : 0],
          mouth: k % 2 ? "grit" : "flat",
        };
      },
    },
    {
      name: "Bonhomme de neige",
      hood: true,
      noLegs: true,
      dye: { F: "#f2f6fb", H: "#b9c8de", E: "#ffffff", D: "#d0363f" },
      hat: hoodPix,
      topper: twin(`
      ..aaaaaaaa ..ajjjjjjj ..anjjjjjj ..anjjjjjj ..anjjjjjj ..aRRRRRRR aaaaaaaaaa annjjjjjjj aaaaaaaaaa`),
      sleeve: ["s", "S", "m"],
      hand: pix(".aaaaa. aqRRRRa aRRRRRa arRRRra .aaaaa."),
      onHat(g, x, y) {
        put(g, this.topper, x + 6, y - 7);
      },
      onFace(g, x, y) {
        // Une petite carotte entre les yeux et la bouche.
        dot(g, "O", x + 15, y + 12, 3, 2);
        dot(g, "z", x + 15, y + 12, 3, 1);
        dot(g, "O", x + 18, y + 13, 3, 1);
      },
      mid(g, { x, y, neck: [, ny] }) {
        const r = 15,
          cy = y - 11;
        for (let dy = -r; dy < 11; dy++) {
          const half = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy)) * 1.14);
          dot(g, "a", x - half - 1, cy + dy, half * 2 + 2, 1);
          dot(g, "F", x - half, cy + dy, half * 2, 1);
          dot(g, "H", x + half - 4, cy + dy, 4, 1);
          dot(g, "E", x - half, cy + dy, 3, 1);
        }
        dot(g, "a", x - 15, y - 1, 30, 1);
        for (const dy of [8, 13, 18]) {
          dot(g, "a", x - 1, ny + dy, 3, 3);
          dot(g, "j", x - 1, ny + dy, 1, 1);
        }
      },
      collar(g, { x, neck: [, ny] }, t) {
        dot(g, "a", x - 13, ny - 1, 26, 6);
        dot(g, "R", x - 12, ny, 24, 4);
        for (let i = 0; i < 6; i++) dot(g, "W", x - 11 + i * 4, ny, 2, 4);
        const sway = wave(t, 0.8, 1.2);
        dot(g, "a", x + 5 + sway, ny + 3, 7, 11);
        dot(g, "R", x + 6 + sway, ny + 3, 5, 9);
        dot(g, "W", x + 6 + sway, ny + 6, 5, 2);
        dot(g, "W", x + 6 + sway, ny + 11, 5, 1);
      },
      belt: true,
      front(g, { x, y }, t) {
        for (let i = 0; i < 11; i++) {
          const u = loop(t * 0.28 + i * 0.37, 1),
            size = i % 3 ? 1 : 2;
          dot(g, "W", x - 34 + ((i * 29) % 68) + wave(t * 0.5 + i, 1, 2), y - 66 + u * 65, size, size);
        }
      },
      act: (t) => ({
        L: [-22, -27 + wave(t, 1, 3)],
        R: [21, -17 - wave(t, 0.5, 2)],
        tilt: Math.round(wave(t, 0.5, 2)),
        lean: Math.round(wave(t, 0.5, 1)),
        mouth: "smile",
        eyes: loop(t, 3) > 0.7 ? "glad" : "",
      }),
    },
    {
      name: "Savant fou",
      dye: { F: "#eef2f6", H: "#aab4c2", E: "#ffffff", D: "#2e5fc7" },
      hat: twin(`
      ...a.....a....aa. ..aCa...aCa..aCCa .aCCa..aCCaaaCCCa aaCCCa.aCCCaCCCCC aCaCCCaaCCCCCCcCC aCCCCcCCCcCCCCcCC .aCCcCCCCcCCCCCCC
      ..aCCCCCCCCCCCCcC aaCCCcCCaaaaCCCCC aCCCcCCa....aaaaa .aCCCCa.......... aCCcCCa.......... .aaCCa........... aCCCa............
      .aaCa............ ...a.............`),
      hatY: -5,
      onHat(g, x, y) {
        // Les lunettes de protection, relevées sur le front.
        for (const dx of [6, 17]) {
          disc(g, "a", x + dx + 5, y + 6, 5);
          disc(g, "N", x + dx + 5, y + 6, 4);
          disc(g, "T", x + dx + 5, y + 6, 2.6);
          dot(g, "W", x + dx + 3, y + 4, 2, 1);
        }
        dot(g, "s", x + 15, y + 6, 2, 2);
      },
      top: bustJacket,
      leg: ["j", "n", "N"],
      hand: pix(".aaaa. aTTTTa aTTTTa attTTa .aaaa."),
      mid(g, { x, neck: [, ny] }) {
        dot(g, "N", x + 3, ny + 5, 4, 1);
        dot(g, "R", x + 4, ny + 3, 1, 2);
        dot(g, "B", x + 6, ny + 3, 1, 2);
      },
      hue: (t) => ["G", "P", "O", "T"][Math.floor(loop(t, 6) * 4)],
      grip(g, { L, R, head }, s, t) {
        const color = this.hue(t);
        if (s === "L") {
          // La fiole ronde bouillonne.
          const [x, y] = [L[0] - 1, L[1] - 7];
          dot(g, "a", x - 3, y - 11, 6, 7);
          dot(g, "C", x - 2, y - 10, 4, 6);
          disc(g, "a", x, y, 6.6);
          disc(g, "C", x, y, 5.6);
          for (let dy = 0; dy < 6; dy++) {
            const half = Math.round(Math.sqrt(Math.max(0, 31 - dy * dy)));
            dot(g, color, x - half, y + dy, half * 2, 1);
          }
          dot(g, "W", x - 3, y - 3, 1, 3);
          for (let i = 0; i < 4; i++) {
            const u = loop(t + i * 0.45, 1.8);
            disc(g, color, x + wave(u + i, 2, 2), y - 10 - u * 18, 1 + (1 - u) * 1.6);
          }
        } else {
          dot(g, "a", R[0] - 2, R[1] - 12, 5, 12);
          dot(g, "C", R[0] - 1, R[1] - 11, 3, 10);
          dot(g, this.hue(t + 1.5), R[0] - 1, R[1] - 6, 3, 5);
        }
        const flash = loop(t, 1.5);
        if (s === "R" && flash < 0.1) for (const dx of [-26, 24]) put(g, sparkBig, head[0] + 16 + dx - 3, head[1] - 3);
      },
      act(t) {
        const pour = loop(t, 1.5) < 0.4;
        return {
          L: [-14, -17 + wave(t, 2, 0.8)],
          R: pour ? [12, -26] : [15, -20],
          gx: pour ? -1 : Math.round(wave(t, 0.7, 1.2)),
          eyes: "wide",
          mouth: loop(t, 3) > 0.5 ? "smile" : "grit",
          tilt: wave(t, 1.33, 1.8),
          hy: pour ? 1 : 0,
        };
      },
    },
    {
      name: "Cornet de frites",
      hood: true,
      dye: { F: "#e23b3b", H: "#98202a", E: "#ff8272", D: "#ffffff" },
      sleeve: ["y", "d", "f"],
      leg: ["y", "d", "f"],
      hand: pix(".aaaa. aWWWva aWWWva avvvva .aaaa."),
      cuff: "W",
      top: twin(`
      aEFFWWFFFWWFFF aEFFWWFFFWWFFF aFFFWWFFFWWFFF aFFFWWFFFWWFFF .aFFWWFFFWWFFF .aFFWWFFFWWFFF .aFFFWWFFWWFFF ..aFFWWFFWWFFF
      ..aFFWWFFWWFFF ..aFFWWFFWWFFF ...aFWWFFWWFFF ...aFFWFFWWFFF ...aHHHHHHHHHH ....aaaaaaaaaa`),
      topY: 0,
      // Chaque frite a sa place, sa hauteur et son propre saut.
      sticks: [-13, -10, -7, -4, -1, 2, 5, 8, 11].map((dx, i) => [dx, 10 + ((i * 7) % 8), i * 0.37]),
      behindHead(g, x, y, t) {
        for (const [dx, tall, late] of this.sticks) {
          const hop = Math.max(0, wave(t + late, 0.9, 4));
          dot(g, "a", x + 15 + dx, y + 7 - tall - hop, 5, tall + 14);
          dot(g, "d", x + 16 + dx, y + 8 - tall - hop, 3, tall + 12);
          dot(g, "f", x + 16 + dx, y + 8 - tall - hop, 1, tall + 12);
          dot(g, "Y", x + 16 + dx, y + 8 - tall - hop, 3, 1);
        }
      },
      onHat(g, x, y, t) {
        for (const [dx, tall, late] of [
          [-8, 5, 0.2],
          [-2, 7, 0.9],
          [4, 4, 0.5],
        ]) {
          const hop = Math.max(0, wave(t + late, 0.9, 3));
          dot(g, "a", x + 15 + dx, y + 2 - tall - hop, 5, tall + 5);
          dot(g, "d", x + 16 + dx, y + 3 - tall - hop, 3, tall + 3);
          dot(g, "f", x + 16 + dx, y + 3 - tall - hop, 1, tall + 3);
        }
      },
      act(t) {
        const up = wave(t, 1.1);
        return {
          L: [-17, -22 + wave(t, 1.1, 5)],
          R: [17, -22 - wave(t, 1.1, 5)],
          l: [-5, up > 0.3 ? -3 : 0],
          r: [5, up < -0.3 ? -3 : 0],
          tilt: Math.round(up * 1.6),
          mouth: "smile",
          eyes: loop(t, 2.7) < 0.3 ? "glad" : "",
        };
      },
    },
    {
      name: "Super-héros",
      dye: { F: "#2e5fc7", H: "#1b2c5e", E: "#7db8f5", D: "#ffd23f" },
      top: bustPlain,
      boot: pix(".aaaaaaa aqRRRRRa aRRRRRra aaaaaaaa"),
      hand: pix(".aaaa. aqRRRa aRRRRa arRRra .aaaa."),
      cuff: "R",
      onFace(g, x, y, t, { p }) {
        // Le loup du justicier laisse voir ses yeux.
        dot(g, "r", x + 4, y + 8, 24, 2);
        dot(g, "R", x + 4, y + 7, 24, 2);
        if (!p.eyes) {
          for (const dx of [4, 15, 26]) dot(g, "R", x + dx, y + 9, 2, 4);
          dot(g, "r", x + 5, y + 13, 10, 1);
          dot(g, "r", x + 17, y + 13, 10, 1);
        }
        dot(g, "R", x - 1, y + 9, 5, 2);
        dot(g, "r", x - 4, y + 10 + wave(t, 3, 1), 4, 2);
      },
      back: (g, J) => cape(g, J, ["r", "R", "r"], 20, 3.4),
      mid(g, { x, neck: [, ny] }) {
        put(g, this.crest, x - 6, ny + 2);
        dot(g, "d", x - 9, ny + 10, 18, 2);
        dot(g, "f", x - 2, ny + 10, 4, 2);
      },
      // L’écusson : un P, pour Peepo.
      crest: pix(
        "aaaaaaaaaaaa aYYRRRRRYYYa aYYRRYYRRYYa .aYRRYYRRYa. .aYRRRRRYYa. ..aRRYYYYa.. ...aRYYYa... ....aaaa....",
      ),
      front(g, { x, y }, t) {
        for (let i = 0; i < 5; i++) {
          const u = loop(t * 1.3 + i * 0.27, 1);
          dot(g, "C", x - 32 + ((i * 17) % 64), y - 64 + u * 66, 1, 6);
        }
      },
      act: (t) => ({
        y: -10 + wave(t, 0.5, 2.5),
        x: wave(t, 0.25, 4),
        R: [13, -36],
        over: "R",
        L: [-12, -12, 1],
        l: [-4, 4],
        r: [7, -2],
        tilt: 1,
        gy: -1,
        mouth: loop(t, 4) < 0.5 ? "grit" : "smile",
      }),
    },
  ];

  /* ---- À l’écran : une seule horloge à douze images par seconde pour tous les pantins de la page ---- */
  const cast = new Map();
  let castId = 0,
    castClock = 0,
    castBeat = 0;
  const ease = (u) => 1 - (1 - cap(u)) ** 3;
  const workshop = [newCanvas(1, 1), newCanvas(1, 1)];
  // Renvoie une toile à glisser dans une page : elle se branche toute seule une fois posée.
  function stage(w, h, draw, { k = 2, cls = "", still = 0 } = {}) {
    const doll = { w, h, k, draw, still, t: 0, age: 0, el: null, size: "", frozen: false };
    cast.set(++castId, doll);
    wake();
    return `<canvas class="doll ${cls}" data-doll="${castId}" style="width:${w * k}px;height:${h * k}px" aria-hidden="true"></canvas>`;
  }
  function wake() {
    castClock ||= setInterval(beat, 83);
    requestAnimationFrame(beat);
  }
  function beat() {
    const now = performance.now(),
      dt = Math.min(0.2, (now - castBeat) / 1000),
      still = calm();
    castBeat = now;
    if (document.hidden) return;
    let busy = false;
    for (const [id, doll] of cast) {
      doll.el ??= $(`[data-doll="${id}"]`);
      if (!doll.el) {
        if (++doll.age > 12) cast.delete(id);
        else busy = true;
        continue;
      }
      if (!doll.el.isConnected) {
        cast.delete(id);
        continue;
      }
      if (still) {
        // Mouvements réduits : une seule image, prise au meilleur moment du numéro.
        if (!doll.frozen) show(doll, doll.still);
        doll.frozen = true;
        continue;
      }
      busy = true;
      doll.frozen = false;
      if (doll.size) {
        // Sous une fenêtre ouverte ou hors de l’écran, le numéro attend d’être vu.
        if (modal.open && !modal.contains(doll.el)) continue;
        const box = doll.el.getBoundingClientRect();
        if (!box.width || box.bottom < 0 || box.top > innerHeight) continue;
        doll.t += dt;
      }
      show(doll, doll.t, dt);
    }
    if (!busy) {
      clearInterval(castClock);
      castClock = 0;
    }
  }
  // Une image fixe à refaire : Peepo vient de changer d’humeur, ou l’écran de taille.
  function refresh(el) {
    const doll = cast.get(Number(el?.dataset.doll));
    if (doll) doll.frozen = false;
    wake();
  }
  // Un pixel du dessin couvre un nombre entier de pixels de l’écran ; sinon on l’agrandit avant de l’adoucir.
  function show(doll, t, dt = 0) {
    const { el, w, h, k } = doll,
      zoom = k * (devicePixelRatio || 1),
      crisp = Math.abs(zoom - Math.round(zoom)) < 0.02,
      size = [w, h, k, zoom].join();
    if (doll.size !== size) {
      doll.size = size;
      el.width = crisp ? w : Math.round(w * zoom);
      el.height = crisp ? h : Math.round(h * zoom);
      el.style.width = w * k + "px";
      el.style.height = h * k + "px";
      doll.g = el.getContext("2d");
    }
    const g = doll.g;
    g.clearRect(0, 0, el.width, el.height);
    if (crisp) {
      g.imageSmoothingEnabled = false;
      return doll.draw(g, t, dt, doll);
    }
    const [[small, s], [large, l]] = workshop,
      grow = Math.ceil(zoom) + 1;
    small.width = w;
    small.height = h;
    s.imageSmoothingEnabled = false;
    doll.draw(s, t, dt, doll);
    large.width = w * grow;
    large.height = h * grow;
    l.imageSmoothingEnabled = false;
    l.drawImage(small, 0, 0, large.width, large.height);
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    g.drawImage(large, 0, 0, el.width, el.height);
  }
  // Les effets ont pu être remis dans les réglages : on relance l’horloge à la fermeture.
  modal.addEventListener("close", () => cast.size && wake());

  /* ---- Ce que Peepo porte en ce moment ---- */
  // Hors de son numéro, un costume garde son habit mais pose ses accessoires : Peepo a besoin de ses mains.
  const plainLook = (look) => ({ ...look, hold: null, grip: null, front: look.belt ? look.front : null });
  const wornLook = () => costumeList[peepo.costume] || officer(evolution(peepo).gear);
  const costumePose = (look, t) => look.act?.(t) || { L: [-12, -12, 1], R: [12, -12, 1], mouth: "smile" };
  // Vignettes fixes, dessinées une seule fois : le costume, ou son ombre tant qu’il n’est pas trouvé.
  const shots = new Map();
  function shot(look, { w = 64, h = 68, dx = 0, dy = 0, shadow = "", pose } = {}) {
    const key = [look.name, look.dye?.key, w, h, dx, dy, shadow].join();
    if (!shots.has(key)) {
      const [c, g] = newCanvas(w, h);
      paintDoll(g, w / 2 + dx, h - 6 + dy, look, pose || costumePose(look, 0.5), 0.5);
      if (shadow) {
        g.globalCompositeOperation = "source-in";
        g.fillStyle = shadow;
        g.fillRect(0, 0, w, h);
      }
      shots.set(key, c.toDataURL());
    }
    return shots.get(key);
  }

  /* ---- Les mouvements communs ---- */
  // La marche : chaque pied reste planté au sol pendant que le corps avance au-dessus de lui.
  function gait(phase, way, fast = 0) {
    const step = (u) => {
      const v = loop(u, 1);
      return v < 0.5
        ? [way * (5.5 - v * 22), 0]
        : [way * (-5.5 + (v - 0.5) * 22), -Math.sin((v - 0.5) * 2 * Math.PI) * (4 + fast)];
    };
    const swing = Math.cos(phase * Math.PI * 2);
    return {
      side: way,
      l: step(phase),
      r: step(phase + 0.5),
      L: [way * (1 - swing * 7), -10 - fast - Math.abs(swing)],
      R: [way * (1 + swing * 7), -10 - fast - Math.abs(swing)],
      bob: Math.abs(swing) > 0.6 ? 1 : 0,
      lean: way * (1 + fast),
      turn: way * 2,
      gx: way,
    };
  }
  const smoke = Array.from({ length: 13 }, (_, i) => [i * 2.4, 5 + ((i * 7) % 13), 5 + ((i * 5) % 6), (i % 4) * 0.07]);
  // Une bouffée de fumée en pixels : d’abord tous les contours, puis les gris, puis les blancs.
  function puff(g, x, y, u, size = 1) {
    if (u <= 0 || u >= 1) return;
    for (const [grow, color, shift] of [
      [1, "a", 0],
      [0, "v", 0],
      [-1.6, "W", -1],
    ])
      for (const [angle, far, r, late] of smoke) {
        const v = (u - late) / (1 - late);
        if (v <= 0 || v >= 1) continue;
        const wide = r * size * Math.sin(Math.PI * v ** 0.55) + grow,
          d = far * size * (0.4 + v);
        if (wide > 0.6)
          disc(g, color, x + Math.cos(angle) * d * 1.25 + shift, y + Math.sin(angle) * d - v * 7 + shift, wide);
      }
  }
  function confetti(g, x, y, t, n = 14) {
    if (t <= 0 || t > 1.5) return;
    for (let i = 0; i < n; i++) {
      const a = i * 2.4,
        speed = 24 + ((i * 13) % 26);
      dot(
        g,
        ["Y", "K", "T", "c", "l", "q"][i % 6],
        x + Math.cos(a) * speed * t * 1.5,
        y + Math.sin(a) * speed * t - 26 * t + 62 * t * t,
        2,
        Math.floor(t * 12 + i) % 2 ? 2 : 1,
      );
    }
  }
  function dizzyStars(g, x, y, t, n = 3) {
    for (let i = 0; i < n; i++) {
      const a = t * 5 + (i * Math.PI * 2) / n;
      put(g, starPix, x + Math.cos(a) * 14 - 2, y + Math.sin(a) * 4 - 2);
    }
  }
  const starPix = pix("..a.. .aYa. aYYYa .aYa. ..a..");

  /* ---- À la correction : un costume éclair si c’est gagné, une mésaventure sinon ---- */
  const castW = 124,
    castH = 104,
    castX = 62,
    castY = 96;
  const swapAt = 0.6,
    changeEnd = 1.1;
  function quickChange(g, x, y, t, from, to) {
    if (t >= changeEnd) paintDoll(g, x, y, to, costumePose(to, t - changeEnd), t - changeEnd);
    else if (t < 0.12) paintDoll(g, x, y, from, { bob: 3, mouth: "smile", eyes: "glad", L: [-15, -7], R: [15, -7] }, t);
    else {
      // Trois tours sur lui-même ; l’habit change au cœur de la fumée.
      const u = (t - 0.12) / (changeEnd - 0.12),
        look = t < swapAt ? from : to,
        pose = t < swapAt ? { L: [-17, -25], R: [17, -25], mouth: "smile", eyes: "glad" } : costumePose(to, 0);
      paintDoll(g, x, y, look, { ...pose, spin: 3 * (u * u * (3 - 2 * u)), y: (pose.y || 0) - toss(u, 8) }, t);
    }
    puff(g, x, y - 22, (t - swapAt + 0.24) / 0.95, 1.15);
    confetti(g, x, y - 30, t - swapAt);
  }
  const wardrobeBag = [];
  // Le sac se vide avant de recommencer : jamais deux fois le même costume à la suite.
  function nextCostume() {
    if (!wardrobeBag.length) wardrobeBag.push(...shuffle(costumeList.map((_, i) => i)));
    const at = wardrobeBag.findLastIndex((i) => i !== peepo.costume);
    return costumeList[wardrobeBag.splice(at, 1)[0] ?? 0];
  }
  const cloudPix = pix(`
  ...........aaaaaaa.............. .........aavvvvvvNaa............ ........avvvvvvvvNNNa..aaaaa.... ...aaaaavvvNNNNNNNNNNaaNNNNNaa..
  ..aNNNNNvNNNNNNNNNNNNNNNNNNNNNa. .aNNNNNNNNNNNNNNNNNNNNNNNNNNNNna aNNNNNNNNNNNnnNNNNNNNNnnNNNNNnna aNNnnNNNNNnnnnnnNNNNnnnnnnNNnnna
  annnnnnnnnnnnnnnnnnnnnnnnnnnnnna .annnnnnnnnnnnnnnnnnnnnnnnnnnna. ..aaaaaaaaaaaaaaaaaaaaaaaaaaaa..`);
  const peelPix = pix(`
  ......aa...... .....aSSa..... .....aYYa..... ....aYYYYa.... ...aYfYYYda... ..aYYYYYYdda.. .aYYaaYYaaYda. aYYa.aYYa.aYda aYa..aYYa..ada .a...aYda...a. ......aa......`);
  const pieceOfPie = pix(`
  .......aaaa....... ....aaaWWWWaaa.... ..aaWWWWWWWWWWaa.. .aWWWWWRRRRWWWWWa. aWWWWWRqRRRRWWWWWa aWWWWWWRRRRWWWWvWa aWWvWWWWWWWWWWvvWa .aavvWWvvvWWvvaaa.
  asmSmSmSmSmSmSmSsa .asmSmSmSmSmSmSsa. ..asSSSSSSSSSSsa.. ...aaaaaaaaaaaa...`);
  const cherryPix = pix("..g. .g.. aRRa aqRa .aa.");
  const creamPix = twin(`
  .....aaaaaaaa ...aaWWWWWWWW ..aWWWWWWWWWW .aWWWWWWWWWWW aWWWWWWWWWWWW aWWWWWWWWWWWW aWWWWWWWWWWWW aWWWWWWWWWWWv
  .aWWWWWWWWWWW .aWWWvWWWWWWW aWWWvavWWWvWW aWWva.aWWvavW .avva.avva.av ..aa...aa...a`);
  const birdPix = [
    pix("...aaaa... ..aBBBBa.. .aBBBBWaa. aaBBBBWaOa aBbbBBBaa. .abBBcca.. ..aaaaa... ...o.o...."),
    pix("..a.aaaa.. .abaBBBBa. abbaBBWaa. aabbBBWaOa .aBBBBBaa. ..aBccca.. ...aaaa... .........."),
  ];
  const gags = {
    // Sa casquette lui tombe sur les yeux. Il la remonte. Elle retombe.
    visor: {
      still: 0.9,
      capped: true,
      draw(g, x, y, t, look) {
        const u = loop(Math.max(0, t - 0.25), 2.6),
          drop = t < 0.25 ? 0 : u < 0.55 ? ease(u * 9) : 1 - ease((u - 0.55) * 7) * cap((0.8 - u) * 30),
          push = u > 0.4 && u < 0.78 && t > 0.25;
        paintDoll(
          g,
          x,
          y,
          look,
          {
            hat: Math.round(drop * 8),
            mouth: drop > 0.5 ? "sad" : "flat",
            L: push ? [-10, -33 - (1 - drop) * 3] : drop > 0.5 ? [-16, -14 + wave(t, 2.2, 2)] : [-13, -8],
            R: push ? [10, -33 - (1 - drop) * 3] : drop > 0.5 ? [16, -14 - wave(t, 2.2, 2)] : [13, -8],
            over: push ? "LR" : "",
            open: drop > 0.5 && !push ? "LR" : "",
            hx: drop > 0.5 && !push ? Math.round(wave(t, 1.1, 1.3)) : 0,
          },
          t,
        );
      },
    },
    // Un petit nuage, rien que pour lui. Il fait un pas de côté : le nuage le suit.
    rain: {
      still: 2,
      draw(g, x, y, t, look) {
        const spot = (at) => {
          const u = loop(Math.max(0, at - 1.4), 4.4);
          return (u < 0.12 ? ease(u / 0.12) : u < 0.5 ? 1 : u < 0.62 ? 1 - ease((u - 0.5) / 0.12) : 0) * 18 - 8;
        };
        const px = x + spot(t),
          cx = x + spot(t - 0.7),
          moving = Math.abs(spot(t) - spot(t - 0.12)) > 0.4,
          top = y - 64 + (1 - ease(t / 0.5)) * -22;
        dot(g, "B", cx - 14, y - 1, 28, 1);
        dot(g, "c", cx - 9, y - 1, 7, 1);
        paintDoll(
          g,
          px,
          y,
          look,
          {
            ...(moving ? gait(t * 1.8, spot(t) > spot(t - 0.12) ? 1 : -1) : { L: [-11, -7], R: [11, -7], bob: 1 }),
            hy: 1,
            lid: 2,
            gy: loop(t, 2.2) > 0.7 ? -1 : 0,
            mouth: "sad",
          },
          t,
        );
        if (t > 0.35)
          for (let i = 0; i < 11; i++) {
            const u = loop(t * 1.9 + i * 0.37, 1),
              dx = ((i * 11) % 25) - 12,
              floor = Math.abs(dx - (px - cx)) < 11 ? y - 46 : y - 2;
            const ry = top + 9 + u * 66;
            if (ry < floor) dot(g, i % 3 ? "c" : "C", cx + dx, ry, 1, 4);
            else if (ry < floor + 8) {
              dot(g, "C", cx + dx - 2, floor - 1);
              dot(g, "C", cx + dx + 2, floor - 2);
            }
          }
        put(g, cloudPix, cx - 16 + wave(t, 0.5, 1), top);
      },
    },
    // La peau de banane, puis la peau qui lui retombe dessus.
    peel: {
      still: 3,
      draw(g, x, y, t, look) {
        const slip = 0.85;
        if (t < slip) {
          put(g, peelPix, x + 4, y - 10);
          paintDoll(g, x - 36 + (t / slip) * 38, y, look, { ...gait(t * 2.4, 1), mouth: "smile", eyes: "glad" }, t);
          return;
        }
        const u = (t - slip) / 0.5;
        if (u < 1) {
          put(g, peelPix, x + 6 + u * 20, y - 12 - toss(u * 0.5, 62));
          paintDoll(
            g,
            x + 2 - u * 2,
            y - toss(u, 15),
            look,
            {
              l: [8 + u * 5, -5 - u * 8],
              r: [12, -3 - u * 6],
              L: [-17, -25],
              R: [14, -28],
              open: "LR",
              lean: -2,
              tilt: -3,
              eyes: "wide",
              mouth: "oh",
            },
            t,
          );
          return;
        }
        const late = t - slip - 0.5,
          land = cap(late / 0.7);
        paintDoll(
          g,
          x - 2,
          y,
          look,
          {
            roll: -1,
            eyes: late > 2.2 ? (loop(late, 2.6) < 0.1 ? "shut" : "") : "cross",
            mouth: late > 2.2 ? "flat" : "oh",
            L: [-14, -20],
            R: [16, -16],
            open: "LR",
            l: [-6, loop(late, 1.2) < 0.2 && late > 1 ? -3 : 0],
          },
          t,
        );
        puff(g, x - 4, y - 5, late / 0.7, 0.7);
        if (late < 2.2) dizzyStars(g, x - 30, y - 34, t);
        put(g, peelPix, x + 26 - land * 24, y - 36 - toss(0.5 + land * 0.5, 30) + land * 4);
      },
    },
    // La tarte à la crème.
    pie: {
      still: 1.1,
      draw(g, x, y, t, look) {
        const hit = 0.5,
          late = t - hit,
          slide = ease((late - 1) / 1.3) * 13,
          shock = late > 0 && late < 0.25;
        const J = paintDoll(
          g,
          x + (shock ? -3 : 0),
          y,
          look,
          late < 0
            ? { gx: 1, gy: -1, turn: 1, mouth: "oh", eyes: late > -0.3 ? "wide" : "", L: [-13, -9], R: [14, -12] }
            : {
                lean: shock ? -2 : 0,
                tilt: shock ? -3 : 0,
                L: shock ? [-17, -22] : late > 1.9 && late < 2.9 ? [-6, -27 + wave(t, 2, 1)] : [-13, -9],
                R: shock ? [15, -24] : [13, -9],
                over: late > 1.9 && late < 2.9 ? "L" : "",
                open: "LR",
                mouth: late > 1.9 ? "smile" : "flat",
                eyes: late > 2.4 ? (loop(t, 3) < 0.5 ? "glad" : "") : "",
              },
          t,
        );
        const hx = J.head[0] + J.dx,
          hy = J.head[1] + J.dy;
        if (late < 0) return put(g, pieceOfPie, x + 12 + -late * 110, hy + 8 - toss(-late / hit, 9));
        if (slide < 12.5) {
          g.save();
          g.beginPath();
          g.rect(0, 0, castW, hy + 26);
          g.clip();
          put(g, creamPix, hx + 3, hy + 6 + slide);
          // Deux yeux qui clignent dans la crème.
          if (slide < 4 && late > 0.45 && loop(late, 0.9) > 0.2)
            for (const dx of [9, 19]) {
              dot(g, "a", hx + dx, hy + 10 + slide, 5, 4);
              dot(g, "W", hx + dx + 1, hy + 11 + slide, 3, 2);
              dot(g, "0", hx + dx + 1 + (loop(late, 1.8) > 0.9 ? 1 : 0), hy + 11 + slide, 2, 2);
            }
          g.restore();
        }
        if (late > 0.9) {
          // Il en reste sur les joues, et la cerise sur la tête.
          dot(g, "W", hx + 6, hy + 15, 3, 3);
          dot(g, "W", hx + 24, hy + 14, 2, 4);
          dot(g, "W", hx + 14, hy + 9, 4, 1);
        }
        const red = cap(late / 0.9);
        put(g, cherryPix, hx + 15 + toss(red, 6), hy - 5 - toss(red, 22));
        for (let i = 0; i < 9 && late < 0.6; i++)
          dot(
            g,
            "W",
            x + Math.cos(i * 2.4) * late * 70,
            hy + 14 + Math.sin(i * 2.4) * late * 40 + late * late * 70,
            2,
            2,
          );
      },
    },
    // Il disparaît sous un carton. Personne ne l’a vu.
    box: {
      still: 2,
      draw(g, x, y, t, look) {
        const fall = cap((t - 0.2) / 0.3),
          late = t - 0.5,
          walk = late > 1.6,
          bx = x + wave(Math.max(0, late - 1.6), 1 / 7.2, 15),
          up = walk ? (loop(t, 0.36) < 0.5 ? 3 : 2) : 0;
        if (fall < 1) paintDoll(g, x, y, look, { gy: -1, mouth: "oh", bob: fall * 5, eyes: "wide" }, t);
        else
          for (const s of [-1, 1])
            put(g, bootPix, bx + s * 6 - 4, y - 4 + (up && loop(t, 0.36) < 0.5 === s > 0 ? -1 : 0), s < 0);
        const top = y - 40 - up + (1 - fall * fall) * -60 + (late > 0 && late < 0.1 ? 1 : 0);
        dot(g, "a", bx - 24, top, 48, 38);
        dot(g, "m", bx - 23, top + 1, 46, 36);
        dot(g, "M", bx - 23, top + 1, 46, 3);
        dot(g, "S", bx + 15, top + 4, 8, 33);
        dot(g, "x", bx - 3, top + 1, 6, 36);
        dot(g, "s", bx - 23, top + 35, 46, 2);
        for (const dx of [-16, -11]) {
          line(g, "s", bx + dx, top + 32, bx + dx, top + 25);
          dot(g, "s", bx + dx - 1, top + 26, 3, 1);
        }
        if (late > 0.5) {
          // La fente où brillent ses yeux.
          const look = [0, -2, 2, 0, 1][Math.floor(late * 1.4) % 5];
          dot(g, "a", bx - 15, top + 10, 30, 8);
          if (loop(late, 2.3) > 0.06)
            for (const dx of [-11, 3]) {
              dot(g, "W", bx + dx, top + 12, 8, 4);
              dot(g, "0", bx + dx + 3 + look, top + 12, 3, 4);
              dot(g, "W", bx + dx + 3 + look, top + 12);
            }
        }
        puff(g, x, y - 2, late / 0.6, 0.8);
        if (late > 1 && loop(late - 1, 5) < 0.3) shout(g, "CHUT !", bx + 10, top - 9);
      },
    },
    // La main sur le visage.
    palm: {
      still: 0.8,
      draw(g, x, y, t, look) {
        const u = loop(Math.max(0, t - 0.2), 4),
          on = t > 0.2 && u < 0.72;
        paintDoll(
          g,
          x,
          y,
          look,
          {
            R: on ? [5, -28 + (u < 0.04 ? 3 : 0)] : [14, -13],
            over: on ? "R" : "",
            open: on ? "" : "R",
            L: [-10, -12, 1],
            eyes: on ? "shut" : loop(t, 1.4) < 0.1 ? "shut" : "",
            lid: 1,
            mouth: on ? "sad" : "flat",
            hx: on ? Math.round(wave(t, 0.9, 1.6)) : 0,
            hy: on ? 2 : 0,
            bob: on ? 1 : 0,
          },
          t,
        );
        if (!on && t > 1) shout(g, "PFF...", x + 15, y - 52);
      },
    },
    // Le trombone qui pleure.
    horn: {
      still: 0.6,
      draw(g, x, y, t, look) {
        const u = loop(t, 2.4),
          blow = u < 0.72,
          note = Math.floor(u * 5.5),
          reach = blow ? 3 + note * 3 + wave(t, 5, 0.7) : 4;
        const J = paintDoll(
          g,
          x,
          y,
          look,
          {
            R: [10 + reach * 0.5, -25 + reach * 0.3],
            L: [-3, -24],
            over: "LR",
            mouth: blow ? "oh" : "sad",
            eyes: blow ? "shut" : "",
            tilt: blow ? -1 : 2,
            bob: blow ? note * 0.5 : 2,
            lid: 1,
          },
          t,
        );
        const hx = J.head[0] + J.dx + 17,
          hy = J.head[1] + J.dy + 17,
          end = hx + 22 + reach;
        // La coulisse, le pavillon, et les deux mains par-dessus.
        for (const [dy, x0] of [
          [0, hx],
          [5, hx - 12],
        ]) {
          dot(g, "a", x0 - 1, hy + dy - 1, end - x0 + 2, 4);
          dot(g, "d", x0, hy + dy, end - x0, 2);
        }
        dot(g, "a", end - 1, hy - 1, 4, 9);
        dot(g, "f", end, hy, 2, 7);
        for (let i = 0; i < 9; i++) {
          dot(g, "a", hx - 12 - i, hy + 4 - Math.floor(i * 0.7), 1, 4 + Math.floor(i * 0.7) * 2);
          if (i < 8)
            dot(g, i > 5 ? "f" : "d", hx - 12 - i, hy + 5 - Math.floor(i * 0.7), 1, 2 + Math.floor(i * 0.7) * 2);
        }
        for (const [dx, s] of [
          [-3, "L"],
          [10 + reach * 0.5, "R"],
        ])
          put(g, handFist, x + dx - 3, hy - 2, s === "R");
        if (blow) shout(g, "OUIN", x - 45 + note * 2, y - 59 + note * 4, "B");
      },
    },
    // Il se rend.
    truce: {
      still: 1,
      draw(g, x, y, t, look) {
        const up = ease((t - 0.1) / 0.4),
          sway = wave(t, 1.15, 4);
        const J = paintDoll(
          g,
          x,
          y,
          look,
          {
            R: [14 + sway * 0.6, -12 - up * 17],
            L: [-13, -8 - (loop(t, 3) > 0.75 ? 8 : 0)],
            bob: 2,
            lid: 1,
            mouth: "sad",
            tilt: sway * 0.3,
            gx: loop(t, 3) > 0.5 ? 1 : -1,
          },
          t,
        );
        const rx = J.R[0] + J.dx,
          ry = J.R[1] + J.dy,
          tip = [rx + sway * 1.6, ry - 27 * up];
        line(g, "a", rx - 1, ry + 5, tip[0] - 1, tip[1] - 1, 4);
        line(g, "m", rx, ry + 5, tip[0], tip[1], 2);
        for (let i = 0; i < 20 * up; i++) {
          const fy = tip[1] + 1 + wave(t * 1.3 - i * 0.05, 1, 1 + i * 0.13);
          dot(g, "a", tip[0] - 1 - i, fy - 1, 1, 15);
          dot(g, i % 7 > 4 ? "v" : "W", tip[0] - 1 - i, fy, 1, 13);
        }
        put(g, handFist, rx - 3, ry - 2, true);
      },
    },
    // La trappe : il reste en l’air le temps de comprendre.
    trap: {
      still: 3.2,
      draw(g, x, y, t, look) {
        const open = ease((t - 0.35) / 0.2),
          fall = Math.max(0, t - 1.15),
          back = ease((t - 2.5) / 0.5);
        const half = Math.round(20 * open);
        if (half) {
          dot(g, "n", x - half - 1, y - 2, half * 2 + 2, 7);
          dot(g, "#000", x - half, y - 1, half * 2, 5);
          for (const s of [-1, 1]) {
            dot(g, "a", x + s * (half + 3) - 3, y - 2, 6, 3 + 8 * open);
            dot(g, "S", x + s * (half + 3) - 2, y - 1, 4, 1 + 8 * open);
          }
        }
        g.save();
        g.beginPath();
        g.rect(0, 0, castW, y + 4);
        g.clip();
        if (t < 1.15)
          paintDoll(
            g,
            x,
            y,
            look,
            t < 0.35
              ? { mouth: "flat" }
              : t < 0.75
                ? { gy: 1, eyes: "wide", mouth: "flat", L: [-15, -12], R: [15, -12], open: "LR" }
                : { eyes: "wide", mouth: "flat", L: [-13, -9], R: [16, -25 + wave(t, 5, 2)], open: "LR" },
            t,
          );
        else if (!back)
          paintDoll(g, x, y + fall * fall * 260, look, {
            L: [-15, -36],
            R: [15, -36],
            open: "LR",
            eyes: "wide",
            mouth: "yawn",
          });
        else
          paintDoll(
            g,
            x,
            y + 46 - back * 22 + (loop(t, 3.4) > 0.8 ? 3 : 0),
            look,
            {
              gx: [0, -2, 1, 0][Math.floor(t * 1.2) % 4],
              turn: [0, -1, 1, 0][Math.floor(t * 1.2) % 4],
              eyes: loop(t, 2.1) < 0.07 ? "shut" : "",
              mouth: "flat",
            },
            t,
          );
        g.restore();
        if (back)
          for (const s of [-1, 1]) {
            put(g, handFist, x + s * 16 - 3, y - 2, s > 0);
            dot(g, "l", x + s * 16 - 1, y - 1);
          }
        if (fall > 0.35) puff(g, x, y - 2, (fall - 0.35) / 0.8, 0.8);
      },
    },
    // Les oiseaux le prennent pour un perchoir.
    birds: {
      still: 4,
      draw(g, x, y, t, look) {
        const J = paintDoll(
          g,
          x,
          y,
          look,
          {
            gy: -1,
            gx: t < 1 ? 1 : t < 2.3 ? 0 : -1,
            lid: t > 3.4 ? 1 : 0,
            mouth: t > 3.4 ? "sad" : "flat",
            L: [-15, -13],
            R: [15, -13],
            open: "LR",
            eyes: loop(t, 2.4) < 0.07 ? "shut" : "",
          },
          t,
        );
        const perch = [
          [x - 4, J.head[1] + J.dy - 6 + Math.min(0, look.hatY || 0), 0.9, 1],
          [J.R[0] + J.dx - 3, J.R[1] + J.dy - 9, 2.1, 1],
          [J.L[0] + J.dx - 7, J.L[1] + J.dy - 9, 3.3, -1],
        ];
        perch.forEach(([px, py, at, way], i) => {
          const u = cap((t - at + 0.8) / 0.8);
          if (!u) return;
          const flying = u < 1,
            far = (1 - u) * way,
            hop = !flying && loop(t + i * 0.7, 1.9) < 0.09 ? 2 : 0;
          put(
            g,
            birdPix[flying && Math.floor(t * 12) % 2 ? 1 : 0],
            px + far * 62,
            py - (1 - u) * 34 - hop - toss(u, 6),
            way > 0 ? flying : i === 2,
          );
          if (!flying && loop(t + i * 0.9, 2.8) < 0.3) put(g, noteB, px + 9, py - 9 - loop(t + i * 0.9, 2.8) * 12);
        });
      },
    },
    // Le râteau oublié dans l’allée.
    rake: {
      still: 1.4,
      draw(g, x, y, t, look) {
        const hit = 0.9,
          late = t - hit,
          swing = ease((late + 0.1) / 0.1),
          back = late > 0.4 ? ease((late - 0.4) / 0.35) : 0,
          angle = Math.PI * 0.5 * (swing - back);
        const px = late < 0 ? x - 38 + (t / hit) * 34 : x - 4 - (late < 0.25 ? late * 12 : 3);
        const J = paintDoll(
          g,
          px,
          y,
          look,
          late < 0
            ? { ...gait(t * 2.3, 1), mouth: "smile", eyes: "glad" }
            : {
                eyes: late < 0.3 ? "shut" : late < 3 ? "cross" : "",
                lid: 1,
                mouth: late < 0.6 ? "grit" : "flat",
                lean: late < 0.3 ? -2 : Math.round(wave(t, 0.6, 1.5)),
                tilt: late < 0.3 ? -4 : Math.round(wave(t, 0.6, 3)),
                L: late < 0.3 ? [-16, -20] : [-13, -8],
                R: late < 0.3 ? [15, -22] : [13, -8],
                open: "LR",
                l: [-6, 0],
                r: [7, 0],
              },
          t,
        );
        // Le manche part du pied et se redresse d’un coup.
        const fx = x + 8,
          tip = [fx + Math.cos(angle) * 38, y - 3 - Math.sin(angle) * 38];
        line(g, "a", fx - 1, y - 4, tip[0] - 1, tip[1] - 1, 4);
        line(g, "m", fx, y - 3, tip[0], tip[1], 2);
        dot(g, "a", fx - 8 + 8 * (angle / 1.6), y - 5, 9, 5);
        dot(g, "R", fx - 7 + 8 * (angle / 1.6), y - 4, 7, 3);
        const hx = J.head[0] + J.dx;
        if (late > 0 && late < 0.9) shout(g, "PAF !", hx + 2, y - 59);
        if (late > 0.5 && late < 3) dizzyStars(g, hx + 16, y - 47, t);
        if (late > 0.8) {
          // La bosse, avec son pansement.
          disc(g, "a", hx + 22, y - 41, 4);
          disc(g, "q", hx + 22, y - 41, 3);
        }
      },
    },
  };
  // Le joueur a quitté la page : Peepo le cherche partout.
  function seekPlayer(g, x, y, t, look) {
    const u = loop(t, 4.6),
      way = u < 0.34 ? -1 : 1;
    if (u < 0.68)
      paintDoll(
        g,
        x + way * 3,
        y,
        look,
        {
          [way < 0 ? "L" : "R"]: [way * 11, -33],
          [way < 0 ? "R" : "L"]: [way * -10, -12, way],
          over: way < 0 ? "L" : "R",
          turn: way * 3,
          gx: way < 0 ? -2 : 1,
          hx: way * 2,
          lean: way * 2,
          mouth: "flat",
          eyes: loop(t, 1.5) < 0.08 ? "shut" : "wide",
        },
        t,
      );
    else {
      paintDoll(
        g,
        x,
        y,
        look,
        { L: [-17, -19], R: [17, -19], open: "LR", mouth: "sad", eyes: "wide", tilt: wave(t, 0.8, 2) },
        t,
      );
      shout(g, "OÙ ES-TU ?", x + 2, y - 60, "B");
    }
  }
  const gagBag = [];
  function nextGag(look) {
    if (!gagBag.length) gagBag.push(...shuffle(Object.values(gags)));
    // Une capuche ou un casque ne peut pas glisser sur ses yeux.
    const at = gagBag.findLastIndex((gag) => !gag.capped || (!look.hood && !look.onHat && !look.hatY));
    return at < 0 ? gags.rain : gagBag.splice(at, 1)[0];
  }
  // La scène de la correction : à gauche du commentaire, la toile déborde de son cadre pour les grands gestes.
  function castView(win, left) {
    const look = wornLook();
    const play = (draw, still) => stage(castW, castH, draw, { still, cls: "pp-doll" });
    if (win) {
      const to = nextCostume();
      return `<div class="pp-cast pp-live">${play((g, t) => quickChange(g, castX, castY, t, look, to), changeEnd + 1.7)}<small class="pp-as">${to.name}</small></div>`;
    }
    const gag = left ? null : nextGag(look);
    return `<div class="pp-cast pp-live">${play(
      gag ? (g, t) => gag.draw(g, castX, castY, t, look) : (g, t) => seekPlayer(g, castX, castY, t, look),
      gag ? gag.still : 3.6,
    )}</div>`;
  }

  /* ---- La malle qui s’ouvre ---- */
  const chestBody = twin(`
  aaaaaaaaaaaaaaaaaaaaaaaaaa adffffffffffffffffffffffff aSdmmmmmmmmmmmmmmmmmmmmmmm aSdSSSSSSSSSSSSSSSSSSSaaaa aSdssssssssssssssssssadddd aSdmmmmmmmmmmmmmmmmmmadfff aSdSSSSSSSSSSSSSSSSSSaddaa aSdSSSSSSSSSSSSSSSSSSaddaa aSdssssssssssssssssssaddda aSdmmmmmmmmmmmmmmmmmmadddd aSdSSSSSSSSSSSSSSSSSSSaaaa aSdSSSSSSSSSSSSSSSSSSSSSSS addddddddddddddddddddddddd ayyyyyyyyyyyyyyyyyyyyyyyyy aaaaaaaaaaaaaaaaaaaaaaaaaa`);
  const chestLid = twin(`
  ....aaaaaaaaaaaaaaaaaaaaaa ..aadddddddddddddddddddddd .aSdMMMMMMMMMMMMMMMMMMMMMM aSdmmmmmmmmmmmmmmmmmmmmmmm aSdSSSSSSSSSSSSSSSSSSSSSSS aSdsssssssssssssssssssssss aSdmmmmmmmmmmmmmmmmmmmmmmm aSdSSSSSSSSSSSSSSSSSSSaaaa adfffffffffffffffffffadddd`);
  const chestInside = twin(`
  ...aaaaaaaaaaaaaaaaaaaaaaa ..addddddddddddddddddddddd .adrrrrrrrrrrrrrrrrrrrrrrr .adrRRRRRRRRRRRRRRRRRRRRRR .adrRRRRRRRRRRRRRRRRRRRRRR .adrRRRRRRRRRRRRRRRRRRRRRR .adrrrrrrrrrrrrrrrrrrrrrrr .adrrrrrrrrrrrrrrrrrrrrrrr .aaaaaaaaaaaaaaaaaaaaaaaaa`);
  function chestShow(g, x, y, t, look) {
    const open = ease((t - 0.75) / 0.25),
      rise = ease((t - 0.95) / 0.6),
      shake = t < 0.75 ? Math.round(wave(t, 6, 1.4)) : 0,
      top = y - 15;
    if (open) {
      // Des rayons d’or tournent derrière lui.
      const far = 46 * open;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6 + t * 0.35;
        for (let r = 12; r < far; r += 3)
          if (top - 18 + Math.sin(a) * r < y - 6)
            dot(
              g,
              i % 2 ? "#4a3a17" : "#33290f",
              x + Math.cos(a) * r,
              top - 18 + Math.sin(a) * r,
              2 + r / 14,
              2 + r / 14,
            );
      }
      put(g, chestInside, x - 26, top - 9 * open);
    }
    if (rise) {
      g.save();
      g.beginPath();
      g.rect(0, 0, castW, y - 2);
      g.clip();
      const late = Math.max(0, t - 1.55);
      paintDoll(
        g,
        x,
        y - 6 + (1 - rise) * 52,
        look,
        late ? costumePose(look, late) : { L: [-16, -28], R: [16, -28], open: "LR", mouth: "smile", eyes: "glad" },
        late,
      );
      g.restore();
    }
    put(g, chestBody, x - 26 + shake, top);
    if (open < 1) put(g, chestLid, x - 26 + shake, top - 8 - open * 7);
    puff(g, x, top - 4, (t - 0.72) / 0.8, 0.9);
    confetti(g, x, top - 14, t - 0.85, 20);
    if (t > 1.5)
      for (const [i, [dx, dy]] of [
        [-44, -40],
        [42, -52],
        [36, -14],
        [-38, -66],
      ].entries())
        if (loop(t + i * 0.55, 2.2) < 0.25) put(g, sparkBig, x + dx, y + dy);
  }
  const chestView = (look, wait = 0) =>
    stage(
      castW,
      castH,
      (g, t, dt, doll) => {
        // Le coffre s’ouvre : quatre notes claires, une seule fois.
        if (!doll.rung && !calm() && t - wait > 0.75) {
          doll.rung = true;
          chime([12, 16, 19, 24], { gap: 0.08, length: 0.5 });
        }
        chestShow(g, castX, castY, Math.max(0, t - wait), look);
      },
      {
        k: 1.5,
        still: 2.2 + wait,
        cls: "pp-doll",
      },
    );

  /* ---- Dans l’armoire : Peepo en costume sur la scène ---- */
  let cheer = -9;
  function wardrobeView(look) {
    return stage(
      castW,
      castH,
      (g, t, dt, doll) => {
        // Un salut demandé du doigt rejoue le changement de costume.
        if (doll.cheer !== cheer) {
          doll.cheer = cheer;
          doll.since = t;
        }
        quickChange(g, castX, castY - 2, t - doll.since, officer(evolution(peepo).gear), look);
      },
      { k: 2, still: changeEnd + 1.7, cls: "pp-doll" },
    );
  }
  const cheerUp = () => {
    cheer++;
  };

  /* ---- Ailleurs : l’accueil, la puce du menu et les vignettes ---- */
  const heroView = (look, k) =>
    stage(78, 62, (g, t) => paintDoll(g, 39, 73, look, { ...costumePose(look, t), x: 0, y: 0 }, t), {
      k,
      still: 0.5,
      cls: "pp-hero",
    });
  const prizeView = (look) =>
    stage(castW, castH, (g, t) => paintDoll(g, castX, castY, look, costumePose(look, t), t), { k: 1.5, still: 0.5 });
  const faceShot = (look) => shot(look, { w: 38, h: 36, dy: 27, pose: { mouth: "smile" } });

  return {
    put,
    dot,
    disc,
    line,
    pix,
    twin,
    paintDoll,
    mixPose,
    gait,
    puff,
    confetti,
    dizzyStars,
    ease,
    wave,
    loop,
    toss,
    notes,
    shout,
    letter,
    markAsk,
    markBang,
    stage,
    refresh,
    wornLook,
    plainLook,
    shot,
    faceShot,
    heroView,
    prizeView,
    castView,
    chestView,
    wardrobeView,
    cheerUp,
    costumeList,
  };
})();
const { costumeList } = dollhouse;
