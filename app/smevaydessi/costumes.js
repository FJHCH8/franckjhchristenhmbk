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
    : `<div class="pp-cast">${mascot(evolution(peepo).gear, 0, win)}</div>`;
  return `<div class="applause pp-reaction ${run.conf.cabaret ? "pp-show" : ""}">
    ${avatar}<div>${words ? `<span class="pp-says">${words[0]}${run.conf.translate ? `<small>${words[1]}</small>` : ""}</span>` : ""}<h2>${msg}</h2></div></div>`;
}
