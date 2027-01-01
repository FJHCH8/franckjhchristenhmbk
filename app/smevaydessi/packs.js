// Les collections : des quiz intégrés, composés ici, sans serveur. Ils s'ajoutent à ceux
// de Franck et ne les remplacent jamais. Les photos viennent d'Obaytar, le jeu du site.
const packId = (n) => "00000000-0000-4000-8000-0000000000" + String(n).padStart(2, "0");
const dailyId = packId(99);
const endlessId = packId(98);
Object.assign(glyphs, {
  star: '<path d="m12 2.6 2.9 6.2 6.7.8-5 4.6 1.4 6.7-6-3.4-6 3.4 1.4-6.7-5-4.6 6.7-.8Z"/>',
  calendar: '<path d="M3 5h18v16H3zM3 10h18M8 2v5m8-5v5m-8 7h2m4 0h2m-8 4h2"/>',
  shared: '<path d="M12 15V3m-5 5 5-5 5 5M5 12v9h14v-9"/>',
  seal: '<path d="m12 2 3 2.6 4-.2.9 3.9 3.1 2.4-1.7 3.5.6 3.9-3.8 1-2.3 3.1L12 20.6 8.2 22.2 5.9 19l-3.8-1 .6-3.9L1 10.7l3.1-2.4.9-3.9 4 .2Z"/><path d="m8.4 11.8 2.6 2.6 4.8-5"/>',
  spark: '<path d="M12 2v5m0 10v5M2 12h5m10 0h5M5 5l3.4 3.4m7.2 7.2L19 19M5 19l3.4-3.4m7.2-7.2L19 5"/>',
});

// Un tirage au sort que l'on peut rejouer à l'identique : c'est ce qui donne à tout le monde le même quiz du jour.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function drawLots(values, rand, n = values.length) {
  const copy = values.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}
const emptyAsk = { accepted: [], accents: false, options: [], right: 0, hint: "", info: "" };
// La bonne réponse est toujours écrite en premier dans les listes ci-dessous, puis mélangée.
function ask(rand, text, options, info = "", more = {}) {
  const order = drawLots(
    options.map((_, i) => i),
    rand,
  );
  return {
    ...emptyAsk,
    kind: "choice",
    text,
    options: order.map((i) => String(options[i])),
    right: order.indexOf(0),
    info,
    ...more,
  };
}
const write = (text, accepted, info = "", more = {}) => ({ ...emptyAsk, kind: "text", text, accepted, info, ...more });
const sort = (text, options, info = "", more = {}) => ({ ...emptyAsk, kind: "order", text, options, info, ...more });
const photo = (name) => ({ picture: name });
// Une question d’un nouveau type. La graine fixe le tirage : même quiz, même épreuve pour tout le monde.
const ofKind = (rand, kind, text, data, info = "", more = {}) => ({
  ...emptyAsk,
  kind,
  text,
  data,
  info,
  seed: Math.floor(rand() * 4294967296),
  ...more,
});
const four = (rand, good, all, text, info, more) =>
  ask(
    rand,
    text,
    [
      good,
      ...drawLots(
        all.filter((v) => v !== good),
        rand,
        3,
      ),
    ],
    info,
    more,
  );

/* ---- Kástuva sur la carte ---- */
const onMap = (x, y, r) => ({ x: (x + 2112) / 8320, y: (y + 64) / 8896, r });
const mapPlaces = [
  [
    "Pose ton repère sur Dasteorguaska, le château du roi Franck.",
    2080,
    3930,
    0.078,
    "Le château occupe le centre de Frangánk, au nord de l’île royale.",
    "Ses toits sont bleu royal.",
  ],
  [
    "Où se trouve Odse, le vieux village du roi ?",
    1650,
    5850,
    0.13,
    "Odse a sa place ronde, son puits, son grand marché et deux phares.",
    "Il est entouré d’eau sur trois côtés.",
  ],
  [
    "Trouve Göraudaya, l’arène.",
    1230,
    4640,
    0.05,
    "L’arène est juste au sud-ouest du château, au bord du chenal.",
    "Cherche un demi-cercle de gradins blancs et bleus.",
  ],
  [
    "Place Destyarkazu, la grande ville.",
    1530,
    1450,
    0.17,
    "Destyarkazu occupe l’île du nord, avec le quartier Koun.",
    "Elle est au nord de la carte.",
  ],
  [
    "Où est Vazur Garsbika, l’hôtel au bord de la mer ?",
    -1250,
    8240,
    0.06,
    "L’hôtel en U ouvre sa cour et sa piscine sur la mer, tout au sud-ouest.",
    "Cherche une piscine, tout en bas à gauche.",
  ],
  [
    "Montre le pont qui relie la ville à l’île royale.",
    900,
    3170,
    0.055,
    "C’est le seul passage par la route entre la ville et le domaine du roi.",
    "Il traverse le détroit, entre les deux îles.",
  ],
  [
    "Où se dresse le phare rouge et blanc d’Odse ?",
    2950,
    6300,
    0.045,
    "Le phare rouge garde l’est du village, le phare bleu garde l’ouest.",
    "Regarde à la pointe est du village.",
  ],
  [
    "Et le phare bleu et blanc ?",
    136,
    6300,
    0.045,
    "Le phare bleu garde l’ouest d’Odse.",
    "Il fait face au phare rouge.",
  ],
  [
    "Place Shlakaskáza, la grande terre du sud.",
    1900,
    7450,
    0.18,
    "Shlakaskáza longe tout le sud de Kástuva, jusqu’à la grande plaine de l’est.",
    "C’est la longue bande de terre en bas de la carte.",
  ],
  [
    "Où se trouve Östéka, l’église aux bulbes colorés ?",
    1865,
    1810,
    0.05,
    "Östéka est au centre de Destyarkazu, juste au sud-est du grand rond-point.",
    "Cherche un clocher coloré au milieu de la ville.",
  ],
  [
    "Trouve Tesheratshorskob, la maison des policiers de mer.",
    3448,
    4700,
    0.05,
    "La police de mer surveille le chenal, au sud-est du château.",
    "Elle est au bord de l’eau, à l’est du château.",
  ],
  [
    "Montre le lac de Destyarkazu.",
    580,
    1990,
    0.05,
    "Le lac et ses arbres sont à l’ouest de la ville.",
    "Il est dans la moitié ouest de la ville.",
  ],
];
const mapQuestions = () =>
  mapPlaces.map(([text, x, y, r, info, hint]) => ({
    ...emptyAsk,
    kind: "zone",
    text,
    zone: onMap(x, y, r),
    info,
    hint,
    ...photo("carte"),
  }));

/* ---- Dasteorguaska ---- */
const castleRooms = [
  ["trone", "La salle du trône", "Le roi Franck y reçoit entre deux rangées de gardes."],
  ["bal", "La salle de bal", "Un piano, une harpe et une grande rose des vents dans le parquet."],
  ["bibliotheque", "La bibliothèque", "Des murs de livres, un globe, un échiquier et une lunette."],
  ["serre", "La serre", "Le jardin d’hiver du château, avec sa pelouse et son bassin."],
  ["banquet", "La salle des banquets", "La cuisine est juste à côté : les plats arrivent chauds."],
];
function castleQuestions(rand) {
  const names = castleRooms.map((r) => r[1]).concat("La salle du trésor", "La chambre du roi");
  return [
    ...castleRooms.map(([file, name, info]) =>
      four(rand, name, names, "Quelle salle du château reconnais-tu ?", info, photo(file)),
    ),
    ask(
      rand,
      "Comment s’appelle ce château ?",
      ["Dasteorguaska", "Tsorskobyeka", "Galyankapulpys", "Yekalyosta"],
      "Dasteorguaska est le château du roi Franck.",
      photo("chateau"),
    ),
    ask(
      rand,
      "Dans quelle arène sommes-nous ?",
      ["Göraudaya", "Karyosheka", "Ragnarok", "Oskuega"],
      "Göraudaya est l’arène du domaine royal.",
      photo("arene"),
    ),
    write("Comment s’appelle le cheval blanc du roi ?", ["Òodse", "Oodse"], "Il s’appelle Òodse.", {
      hint: "Son nom ressemble à celui du village Odse.",
    }),
    ask(
      rand,
      "Quel animal garde le château ?",
      ["Le cheval", "L’ours", "Le dauphin", "Le renard"],
      "Tous les gardes du roi sont des chevaux.",
    ),
    ask(
      rand,
      "Que faut-il faire avant d’entrer dans le château ?",
      ["Donner ses armes aux gardes", "Payer l’entrée", "Chanter l’hymne", "Laisser ses chaussures"],
      "Les portes ne s’ouvrent qu’après avoir déposé toutes ses armes, même le couteau.",
    ),
    ask(
      rand,
      "Que veut dire FDTU, l’armée du roi ?",
      [
        "Frángank Daste Tezornu",
        "Fjord Daste Tungday Uskob",
        "Flipör Dasteka Tezor Ulgung",
        "Fivarkaz Daste Tersho Uma",
      ],
      "Frángank Daste Tezornu est le nom de l’armée du roi.",
    ),
    ask(
      rand,
      "Quel drapeau ne flotte pas dans le château ?",
      ["Le drapeau espagnol", "Le drapeau breton", "Le drapeau danois", "Le drapeau finnois"],
      "On y voit les drapeaux breton, danois, suédois, norvégien et finnois, le drapeau viking, le drapeau celte et celui du pays.",
    ),
    sort(
      "Remets la visite du château dans l’ordre, du jardin jusqu’au roi.",
      ["Les jardins royaux", "Le parvis", "Le vestibule", "La galerie des glaces", "La salle du trône"],
      "C’est le chemin de la visite en 3D, en haut de la page d’accueil.",
    ),
    ask(
      rand,
      "Comment s’appellent les deux casernes du château ?",
      ["Tsorskobyeka et Karyosheka", "Koun et Odse", "Skera et Ostiba", "Oskuega et Zórudrag"],
      "Tsorskobyeka est au sud-est, Karyosheka à l’est.",
    ),
  ];
}

/* ---- Obaytar ---- */
function gameQuestions(rand) {
  const police = ["Odsedzarma", "Òrzeydzarma", "Tesheratshorskob", "Kásaerak"];
  const jobs = ["Gorboz", "Batsú", "Tungday", "Isreza", "Dinzarus"];
  const places = ["Östéka", "Ragnarok", "Óskoda", "Yekalyosta", "Galyankapulpys", "Sharko Banga"];
  return [
    ask(
      rand,
      "Dans le logo d’Obaytar, quelle lettre est un viseur ?",
      ["Le O", "Le B", "Le Y", "Le R"],
      "Le O du titre est un viseur.",
    ),
    ask(
      rand,
      "Quel animal est Pibo Razgema ?",
      ["Une grenouille", "Un ours", "Une orque", "Un lapin"],
      "Pibo est la grenouille la plus gradée de l’île.",
    ),
    ask(
      rand,
      "Et Pazvik Òzyang, le chef de l’autre armée ?",
      ["Une orque", "Un requin", "Un dauphin", "Un cheval"],
      "Pazvik Òzyang est une orque.",
    ),
    ask(
      rand,
      "Quelle radio écoute-t-on sur toute l’île ?",
      ["Destyarkazuarkuan", "Radio Koun", "Kástuvaoshko", "Fivarkaz FM"],
      "Une seule radio, que l’on allume ou que l’on éteint : Destyarkazuarkuan.",
    ),
    four(
      rand,
      "Odsedzarma",
      police,
      "Quelle police veille sur le village d’Odse ?",
      "Ses voitures sont bleu et blanc.",
    ),
    four(
      rand,
      "Òrzeydzarma",
      police,
      "Quelle police parcourt la campagne du roi ?",
      "Ses voitures sont vert et blanc.",
    ),
    four(rand, "Tesheratshorskob", police, "Quelle police navigue autour de l’île royale ?", "Les policiers de mer."),
    ask(
      rand,
      "Que font les Kásaerak ?",
      ["Ils nettoient les rues", "Ils réparent les avions", "Ils vendent du poisson", "Ils gardent la prison"],
      "Ces équipes passent derrière chaque bataille.",
    ),
    four(rand, "Gorboz", jobs, "Qui tient la forge d’Odse ?", "Gorboz forge, Batsú cuit le pain."),
    four(rand, "Batsú", jobs, "Qui est boulanger à Odse ?", "Batsú tient la boulangerie."),
    four(rand, "Tungday", jobs, "Qui part pêcher à Odse ?", "Tungday connaît tous les bancs de poissons."),
    four(rand, "Isreza", jobs, "Qui tisse à Odse ?", "Isreza tient l’atelier de tissage."),
    four(rand, "Dinzarus", jobs, "Qui tient l’auberge d’Odse ?", "Dinzarus a toujours une chambre libre."),
    four(
      rand,
      "Östéka",
      places,
      "Quelle est cette église ?",
      "Östéka, avec ses bulbes et ses toits de bois.",
      photo("osteka"),
    ),
    four(rand, "Ragnarok", places, "Quel est ce temple ?", "Ragnarok, un temple de bois du Nord.", photo("ragnarok")),
    four(
      rand,
      "Yekalyosta",
      places,
      "Quel bâtiment porte cette coupole ?",
      "Yekalyosta est l’observatoire de la ville.",
      photo("observatoire"),
    ),
    ask(
      rand,
      "À quel hôtel est cette piscine ?",
      ["Vazur Garsbika", "Peeporn", "Noyel Roz", "Flipör"],
      "Vazur Garsbika, l’hôtel en U au bord de la mer.",
      photo("hotel"),
    ),
    ask(
      rand,
      "Un cochon doré sur la façade… Quel commerce est-ce ?",
      ["La boucherie d’Odse", "La boulangerie", "La banque", "L’école"],
      "La boucherie a même son fumoir et ses cochons.",
      photo("boucherie"),
    ),
    ask(
      rand,
      "Que vend Pól BRYÓGOK sur le marché ?",
      ["Du miel", "Des armes", "Des bateaux", "Des chapeaux"],
      "Pól est vendeur de miel.",
    ),
    write("Comment s’appelle toute l’île ?", ["Kástuva"], "Kástuva est le nom de l’île et de la commune.", {
      hint: "Sept lettres. Son train s’appelle Kástuvaoshko.",
    }),
    ask(
      rand,
      "Que trouve-t-on au milieu de la place ronde d’Odse ?",
      ["Un puits", "Une fontaine à vin", "Une statue de Pibo", "Un manège"],
      "Le puits, et juste à côté le grand chêne.",
      photo("place"),
    ),
  ];
}

/* ---- Drapeaux ---- */
const bands = (dir, ...colors) => ({ bands: colors, dir });
const cross = (arm, ground, main, inner) => ({ cross: true, arm, ground, main, inner });
const flagList = [
  ["France", bands("v", "#000091", "#ffffff", "#e1000f"), "Bleu, blanc, rouge depuis 1794."],
  ["Allemagne", bands("h", "#000000", "#dd0000", "#ffce00"), "Noir, rouge et or."],
  ["Italie", bands("v", "#009246", "#ffffff", "#ce2b37"), "Le « tricolore »."],
  ["Belgique", bands("v", "#000000", "#fdda24", "#ef3340"), "Ses couleurs viennent du duché de Brabant."],
  ["Pays-Bas", bands("h", "#ae1c28", "#ffffff", "#21468b"), "Le rouge était autrefois orange."],
  ["Luxembourg", bands("h", "#ed2939", "#ffffff", "#00a1de"), "Son bleu est plus clair que celui des Pays-Bas."],
  ["Irlande", bands("v", "#169b62", "#ffffff", "#ff883e"), "Le blanc y signifie la paix."],
  ["Autriche", bands("h", "#c8102e", "#ffffff", "#c8102e"), "L’un des plus vieux drapeaux du monde."],
  ["Hongrie", bands("h", "#ce2939", "#ffffff", "#477050"), "Rouge, blanc et vert."],
  ["Bulgarie", bands("h", "#ffffff", "#00966e", "#d62612"), "Blanc, vert et rouge."],
  ["Roumanie", bands("v", "#002b7f", "#fcd116", "#ce1126"), "Bleu, jaune et rouge."],
  ["Estonie", bands("h", "#0072ce", "#000000", "#ffffff"), "Le ciel, la terre et la neige."],
  ["Lituanie", bands("h", "#fdb913", "#006a44", "#c1272d"), "Jaune, vert et rouge."],
  [
    "Lettonie",
    { bands: ["#9e3039", "#9e3039", "#ffffff", "#9e3039", "#9e3039"], dir: "h" },
    "Un rouge sombre, presque brun.",
  ],
  ["Pologne", bands("h", "#ffffff", "#dc143c"), "Blanc en haut, rouge en bas."],
  ["Ukraine", bands("h", "#0057b7", "#ffd700"), "Le ciel au-dessus des champs de blé."],
  ["Danemark", cross(0.143, "#c8102e", "#ffffff"), "Le Dannebrog, la plus ancienne croix nordique."],
  ["Suède", cross(0.2, "#006aa7", "#fecc02"), "Une croix jaune sur fond bleu."],
  ["Finlande", cross(0.27, "#ffffff", "#002f6c"), "Le bleu des lacs et le blanc de la neige."],
  ["Norvège", cross(0.25, "#ba0c2f", "#ffffff", "#00205b"), "Rouge, blanc et bleu."],
  ["Islande", cross(0.222, "#02529c", "#ffffff", "#dc1e35"), "Le feu, la glace et l’océan."],
  ["Bretagne", { breton: true }, "Le Gwenn-ha-du : « blanc et noir » en breton."],
  ["Suisse", { swiss: true }, "Avec celui du Vatican, le seul drapeau national carré."],
  ["Grèce", { greek: true }, "Neuf bandes bleues et blanches."],
];
function paintFlag(shape) {
  const el = document.createElement("canvas"),
    ratio = shape.swiss ? 1 : 1.5;
  el.width = 720;
  el.height = 480;
  const c = el.getContext("2d"),
    h = 360,
    w = h * ratio,
    x0 = (720 - w) / 2,
    y0 = 60;
  c.fillStyle = "#0c0f17";
  c.fillRect(0, 0, 720, 480);
  const r = (color, x, y, a, b) => {
    c.fillStyle = color;
    c.fillRect(x0 + x * w, y0 + y * h, a * w, b * h);
  };
  if (shape.bands) {
    const n = shape.bands.length;
    shape.bands.forEach((color, i) =>
      shape.dir === "v" ? r(color, i / n, 0, 1 / n + 0.002, 1) : r(color, 0, i / n, 1, 1 / n + 0.002),
    );
  } else if (shape.cross) {
    const arm = shape.arm,
      thin = arm / 2,
      at = 0.37;
    r(shape.ground, 0, 0, 1, 1);
    r(shape.main, at - arm / 3, 0, (arm * 2) / 3, 1);
    r(shape.main, 0, 0.5 - arm / 2, 1, arm);
    if (shape.inner) {
      r(shape.inner, at - thin / 3, 0, (thin * 2) / 3, 1);
      r(shape.inner, 0, 0.5 - thin / 2, 1, thin);
    }
  } else if (shape.swiss) {
    r("#da291c", 0, 0, 1, 1);
    r("#ffffff", 0.405, 0.19, 0.19, 0.62);
    r("#ffffff", 0.19, 0.405, 0.62, 0.19);
  } else if (shape.greek) {
    for (let i = 0; i < 9; i++) r(i % 2 ? "#ffffff" : "#0d5eaf", 0, i / 9, 1, 1 / 9 + 0.002);
    r("#0d5eaf", 0, 0, 10 / 27, 5 / 9);
    r("#ffffff", 4 / 27, 0, 2 / 27, 5 / 9);
    r("#ffffff", 0, 2 / 9, 10 / 27, 1 / 9);
  } else if (shape.breton) {
    for (let i = 0; i < 9; i++) r(i % 2 ? "#ffffff" : "#000000", 0, i / 9, 1, 1 / 9 + 0.002);
    r("#ffffff", 0, 0, 0.42, 5 / 9);
    [4, 3, 4].forEach((n, row) => {
      for (let i = 0; i < n; i++) {
        const cx = x0 + w * ((0.42 * (i + 0.5 + (n === 3 ? 0.5 : 0))) / 4),
          cy = y0 + h * (0.098 + row * 0.18);
        c.fillStyle = "#000000";
        c.beginPath();
        c.moveTo(cx, cy - 14);
        c.quadraticCurveTo(cx + 3, cy + 7, cx + 13, cy + 21);
        c.lineTo(cx + 4, cy + 18);
        c.lineTo(cx, cy + 27);
        c.lineTo(cx - 4, cy + 18);
        c.lineTo(cx - 13, cy + 21);
        c.quadraticCurveTo(cx - 3, cy + 7, cx, cy - 14);
        c.fill();
        for (const [a, b] of [
          [-9, -16],
          [9, -16],
          [0, -24],
        ]) {
          c.beginPath();
          c.arc(cx + a, cy + b, 3.7, 0, 7);
          c.fill();
        }
      }
    });
  }
  c.strokeStyle = "#ffffff30";
  c.lineWidth = 2;
  c.strokeRect(x0, y0, w, h);
  return new Promise((done) => el.toBlob(done, "image/png"));
}
function flagQuestions(rand, n = 14) {
  const names = flagList.map((f) => f[0]);
  const near = {
    "Pays-Bas": ["Luxembourg"],
    Luxembourg: ["Pays-Bas"],
    Roumanie: ["Belgique"],
    Islande: ["Norvège"],
    Norvège: ["Islande"],
    Irlande: ["Italie"],
    Italie: ["Irlande"],
  };
  return drawLots(flagList, rand, n).map(([name, flag, info]) => {
    const wrong = drawLots(
      names.filter((v) => v !== name && !near[name]?.includes(v)),
      rand,
      3,
    );
    if (near[name]) wrong[0] = near[name][0];
    return ask(rand, "Quel drapeau est-ce ?", [name, ...wrong], `${name}. ${info}`, { flag });
  });
}
const drawFlag = {
  ...emptyAsk,
  kind: "draw",
  text: "Dessine de mémoire le drapeau du Danemark.",
  info: "Une croix blanche décalée vers la gauche, sur fond rouge.",
  drawnFlag: flagList.find((f) => f[0] === "Danemark")[1],
};

/* ---- Tavissiv, la langue de Franck : seulement les mots dont il a donné le sens ---- */
const words = [
  ["Hantaamis", "bienvenue"],
  ["Lassabu", "langue"],
  ["Abam", "contact"],
  ["Brey", "Bretagne"],
  ["Baashka", "e-mail"],
  ["Kaay", "retour"],
  ["Obaayaa", "paramètres"],
  ["Aspasas", "édition"],
  ["Vayak", "projets"],
  ["Oveksa", "accueil"],
  ["Maa eebit", "qui suis-je"],
  ["Am", "non"],
  ["Pániy", "mon cœur"],
  ["Lasso", "ça alors"],
  ["Baskada", "île"],
  ["Tayisarka", "trop de monde"],
  ["Varneskel", "fumigène"],
  ["Lasgan", "passer"],
  ["Élbat", "je suis blessé"],
];
function wordQuestions(rand, n = 12) {
  return drawLots(words, rand, n).map(([word, sense], i) =>
    i % 3 === 2
      ? four(
          rand,
          word,
          words.map((w) => w[0]),
          `Comment dit-on « ${sense} » en tavissiv ?`,
          `« ${word} » veut dire « ${sense} ».`,
        )
      : four(
          rand,
          sense,
          words.map((w) => w[1]),
          `Que veut dire « ${word} » ?`,
          `« ${word} » veut dire « ${sense} ».`,
        ),
  );
}

/* ---- Oreille royale : les airs sont joués ici même, note par note ---- */
// [titre, vitesse, "note durée …", précision]. Tous ces airs sont dans le domaine public.
const tunes = [
  [
    "Au clair de la lune",
    0.42,
    "C4 1 C4 1 C4 1 D4 1 E4 2 D4 2 C4 1 E4 1 D4 1 D4 1 C4 3",
    "Une chanson française du XVIIIᵉ siècle.",
  ],
  [
    "Frère Jacques",
    0.4,
    "C4 1 D4 1 E4 1 C4 1 C4 1 D4 1 E4 1 C4 1 E4 1 F4 1 G4 2 E4 1 F4 1 G4 2",
    "On la chante en canon dans le monde entier.",
  ],
  [
    "L’Ode à la joie",
    0.42,
    "E4 1 E4 1 F4 1 G4 1 G4 1 F4 1 E4 1 D4 1 C4 1 C4 1 D4 1 E4 1 E4 1.5 D4 .5 D4 2",
    "Beethoven, neuvième symphonie. C’est l’hymne de l’Europe.",
  ],
  [
    "Ah ! vous dirai-je, maman",
    0.42,
    "C4 1 C4 1 G4 1 G4 1 A4 1 A4 1 G4 2 F4 1 F4 1 E4 1 E4 1 D4 1 D4 1 C4 2",
    "Mozart en a écrit douze variations.",
  ],
  [
    "Vive le vent",
    0.34,
    "E4 1 E4 1 E4 2 E4 1 E4 1 E4 2 E4 1 G4 1 C4 1.5 D4 .5 E4 4",
    "L’air vient de Jingle Bells, 1857.",
  ],
  [
    "Douce nuit",
    0.46,
    "G4 1.5 A4 .5 G4 1 E4 3 G4 1.5 A4 .5 G4 1 E4 3 D5 2 D5 1 B4 3 C5 2 C5 1 G4 3",
    "Écrite en Autriche, jouée la première fois en 1818.",
  ],
  [
    "La Marseillaise",
    0.5,
    "D4 .25 D4 .75 D4 .25 G4 1 G4 1 A4 1 A4 1 D5 1.5 B4 .5 G4 .75 G4 .25 B4 .75 G4 .25 E4 1 C5 2 A4 .75 F#4 .25 G4 2",
    "Rouget de Lisle, 1792.",
  ],
  [
    "Greensleeves",
    0.26,
    "A4 1 C5 2 D5 1 E5 1.5 F5 .5 E5 1 D5 2 B4 1 G4 1.5 A4 .5 B4 1 C5 2 A4 1 A4 1.5 G#4 .5 A4 1 B4 2 G#4 1 E4 3",
    "Un air anglais du XVIᵉ siècle.",
  ],
  [
    "Korobeïniki",
    0.38,
    "E5 1 B4 .5 C5 .5 D5 1 C5 .5 B4 .5 A4 1 A4 .5 C5 .5 E5 1 D5 .5 C5 .5 B4 1.5 C5 .5 D5 1 E5 1 C5 1 A4 1 A4 2",
    "Une chanson russe de 1861, devenue célèbre avec un jeu de briques.",
  ],
  [
    "La Lettre à Élise",
    0.2,
    "E5 1 D#5 1 E5 1 D#5 1 E5 1 B4 1 D5 1 C5 1 A4 3 C4 1 E4 1 A4 1 B4 3 E4 1 G#4 1 B4 1 C5 3",
    "Beethoven, vers 1810.",
  ],
  [
    "La Petite Musique de nuit",
    0.36,
    "G4 1.5 D4 .5 G4 1.5 D4 .5 G4 .5 D4 .5 G4 .5 B4 .5 D5 2 C5 1.5 A4 .5 C5 1.5 A4 .5 C5 .5 A4 .5 F#4 .5 A4 .5 D4 2",
    "Mozart, 1787.",
  ],
  [
    "Sur le pont d’Avignon",
    0.32,
    "F4 1 F4 1 F4 2 G4 1 G4 1 G4 2 A4 1 A#4 1 C5 1 F4 1 E4 1 F4 1 G4 1 C4 1 F4 1 F4 1 F4 2",
    "Le vrai pont s’arrête au milieu du Rhône.",
  ],
  [
    "Le Printemps de Vivaldi",
    0.4,
    "E5 1 G#5 1 G#5 1 G#5 1 F#5 .5 E5 .5 B5 3 B5 .5 A5 .5 G#5 1 G#5 1 G#5 1 F#5 .5 E5 .5 B5 3",
    "La première des Quatre Saisons, publiée en 1725.",
  ],
];
const pitch = (name) => {
  const [, step, sharp, octave] = /^([A-G])(#?)(\d)$/.exec(name);
  const semitone = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[step] + (sharp ? 1 : 0) + 12 * (octave - 4);
  return 261.6256 * 2 ** (semitone / 12);
};
// Une petite harpe : cordes pincées, un peu de salle. Fichier WAV fabriqué dans l'appareil.
function playOut(notes) {
  const rate = 22050,
    end = notes.reduce((t, n) => Math.max(t, n[1]), 0) + 1.8;
  const out = new Float32Array(Math.ceil(end * rate));
  for (const [f, at, force = 1] of notes) {
    const from = Math.floor(at * rate),
      long = Math.min(out.length - from, Math.floor(rate * 1.7));
    for (let i = 0; i < long; i++) {
      const t = i / rate;
      let v = 0;
      for (let k = 1; k <= 6; k++)
        v += (Math.sin(6.28318 * f * k * t) * Math.exp(-t * (2.1 + k * 1.5))) / (k * (1 + 0.24 * k));
      out[from + i] += v * force * Math.min(1, i / 90);
    }
  }
  for (const [delay, gain] of [
    [0.043, 0.22],
    [0.071, 0.17],
    [0.113, 0.12],
  ]) {
    const d = Math.floor(delay * rate);
    for (let i = out.length - 1; i >= d; i--) out[i] += out[i - d] * gain;
  }
  let peak = 0.01;
  for (const v of out) peak = Math.max(peak, Math.abs(v));
  const data = new DataView(new ArrayBuffer(44 + out.length * 2));
  const text = (at, s) => [...s].forEach((ch, i) => data.setUint8(at + i, ch.charCodeAt(0)));
  text(0, "RIFF");
  data.setUint32(4, 36 + out.length * 2, true);
  text(8, "WAVEfmt ");
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true);
  data.setUint16(22, 1, true);
  data.setUint32(24, rate, true);
  data.setUint32(28, rate * 2, true);
  data.setUint16(32, 2, true);
  data.setUint16(34, 16, true);
  text(36, "data");
  data.setUint32(40, out.length * 2, true);
  const tail = out.length - rate * 0.25;
  for (let i = 0; i < out.length; i++) {
    const fade = i > tail ? (out.length - i) / (rate * 0.25) : 1;
    data.setInt16(44 + i * 2, (out[i] / peak) * 0.82 * fade * 32767, true);
  }
  return new Blob([data.buffer], { type: "audio/wav" });
}
function melody([, beat, line]) {
  const parts = line.split(" "),
    notes = [];
  let at = 0.08;
  for (let i = 0; i < parts.length; i += 2) {
    notes.push([pitch(parts[i]), at]);
    at += Number(parts[i + 1]) * beat;
  }
  return notes;
}
function earQuestions(rand, n = 12) {
  const titles = tunes.map((t) => t[0]);
  const list = drawLots(tunes, rand, Math.max(1, n - 4)).map((tune) =>
    four(rand, tune[0], titles, "Quel est cet air ?", `${tune[0]}. ${tune[3]}`, { notes: melody(tune) }),
  );
  const base = 262 * 2 ** (Math.floor(rand() * 8) / 12),
    up = rand() < 0.5;
  const gap = 2 ** ((2 + Math.floor(rand() * 3)) / 12);
  const count = 4 + Math.floor(rand() * 4);
  const steps = [0, 2, 4, 5, 7, 9, 11, 12];
  const happy = rand() < 0.5;
  const chord = (third, at) => [0, third, 7, 12].map((s, i) => [base * 2 ** (s / 12), at + i * 0.02, 0.8]);
  const extra = [
    ask(
      rand,
      "La deuxième note est-elle plus haute ou plus basse que la première ?",
      up ? ["Plus haute", "Plus basse"] : ["Plus basse", "Plus haute"],
      up ? "Elle monte." : "Elle descend.",
      {
        notes: [
          [base, 0.08],
          [up ? base * gap : base / gap, 1.1],
        ],
      },
    ),
    ask(rand, "Combien de notes entends-tu ?", [count, count + 1, count - 1, count + 2], `Il y en a ${count}.`, {
      notes: Array.from({ length: count }, (_, i) => [
        base * 2 ** (steps[Math.floor(rand() * steps.length)] / 12),
        0.08 + i * 0.27,
      ]),
    }),
    ask(
      rand,
      "Cet accord est-il majeur (lumineux) ou mineur (triste) ?",
      happy ? ["Majeur", "Mineur"] : ["Mineur", "Majeur"],
      happy ? "Majeur : la tierce est grande." : "Mineur : la tierce est petite.",
      { notes: [...chord(happy ? 4 : 3, 0.08), ...chord(happy ? 4 : 3, 1.3)] },
    ),
    ask(
      rand,
      "Quelle gamme entends-tu : elle monte ou elle descend ?",
      up
        ? ["Elle descend", "Elle monte", "Elle monte puis descend"]
        : ["Elle monte puis descend", "Elle monte", "Elle descend"],
      "",
      {
        notes: (up ? [12, 11, 9, 7, 5, 4, 2, 0] : [0, 2, 4, 5, 7, 5, 4, 2, 0]).map((s, i) => [
          base * 2 ** (s / 12),
          0.08 + i * 0.24,
        ]),
      },
    ),
  ];
  return drawLots([...list, ...extra], rand, n);
}

/* ---- Légendes du Nord et de Bretagne ---- */
function legendQuestions(rand) {
  return [
    ask(
      rand,
      "Comment s’appellent les deux corbeaux d’Odin ?",
      ["Hugin et Munin", "Geri et Freki", "Sköll et Hati", "Fafnir et Regin"],
      "Hugin est la pensée, Munin la mémoire. Geri et Freki sont ses loups.",
    ),
    ask(
      rand,
      "Quel est le nom du marteau de Thor ?",
      ["Mjöllnir", "Gungnir", "Gram", "Draupnir"],
      "Gungnir est la lance d’Odin.",
    ),
    ask(
      rand,
      "Quel arbre géant relie les neuf mondes ?",
      ["Yggdrasil", "Irminsul", "Brocéliande", "Mímir"],
      "Yggdrasil est un frêne.",
    ),
    ask(
      rand,
      "Combien de pattes a Sleipnir, le cheval d’Odin ?",
      ["Huit", "Six", "Quatre", "Dix"],
      "Huit pattes, et il galope sur la mer comme dans les airs.",
    ),
    ask(
      rand,
      "Qu’est-ce que le Bifröst ?",
      ["Un pont arc-en-ciel", "Un bateau", "Une épée", "Un hiver sans fin"],
      "Il relie le monde des hommes à celui des dieux.",
    ),
    ask(
      rand,
      "Par quel loup Odin sera-t-il dévoré à la fin du monde ?",
      ["Fenrir", "Garm", "Hati", "Geri"],
      "Fenrir est un fils de Loki.",
    ),
    ask(
      rand,
      "Quel serpent fait le tour du monde sous la mer ?",
      ["Jörmungandr", "Nidhögg", "Fafnir", "Kraken"],
      "Il se mord la queue.",
    ),
    ask(
      rand,
      "Quel jour de la semaine porte le nom de Thor ?",
      ["Jeudi", "Mardi", "Mercredi", "Samedi"],
      "Torsdag en danois, suédois et norvégien, Thursday en anglais.",
    ),
    ask(
      rand,
      "Quelle ville bretonne a été engloutie par la mer ?",
      ["Ys", "Vannes", "Carnac", "Quimper"],
      "La ville d’Ys, dans la baie de Douarnenez selon la légende.",
    ),
    ask(
      rand,
      "Qui était le roi de la ville d’Ys ?",
      ["Gradlon", "Arthur", "Marc", "Nominoë"],
      "Sa fille s’appelle Dahut.",
    ),
    ask(
      rand,
      "Qui enferme Merlin dans une prison d’air ?",
      ["Viviane", "Morgane", "Guenièvre", "Dahut"],
      "La fée Viviane, dans la forêt de Brocéliande.",
    ),
    ask(
      rand,
      "En Bretagne, qui passe la nuit avec sa charrette qui grince ?",
      ["L’Ankou", "Un korrigan", "Le Bugul-noz", "Merlin"],
      "L’Ankou vient chercher les morts.",
    ),
    ask(
      rand,
      "Qui danse la nuit autour des menhirs ?",
      ["Les korrigans", "Les Valkyries", "Les trolls", "Les elfes"],
      "Gare à celui qui entre dans leur ronde.",
    ),
    ask(
      rand,
      "Dans quel pays raconte-t-on le Kalevala ?",
      ["La Finlande", "L’Islande", "Le Danemark", "L’Irlande"],
      "Son héros Väinämöinen joue du kantele.",
    ),
    sort(
      "Range ces jours danois dans l’ordre de la semaine.",
      ["Tirsdag (Tyr)", "Onsdag (Odin)", "Torsdag (Thor)", "Fredag (Frigg ou Freyja)"],
      "En danois et en norvégien, quatre jours portent encore le nom des dieux.",
    ),
  ];
}

/* ---- Dire merci ---- */
const thanks = [
  ["danois", "Tak"],
  ["suédois", "Tack"],
  ["finnois", "Kiitos"],
  ["breton", "Trugarez"],
  ["allemand", "Danke"],
  ["polonais", "Dziękuję"],
  ["irlandais", "Go raibh maith agat"],
  ["portugais", "Obrigado"],
  ["letton", "Paldies"],
  ["lituanien", "Ačiū"],
  ["estonien", "Aitäh"],
  ["hongrois", "Köszönöm"],
  ["géorgien", "Madloba"],
  ["grec", "Efcharistó"],
  ["croate", "Hvala"],
  ["roumain", "Mulțumesc"],
  ["gallois", "Diolch"],
  ["basque", "Eskerrik asko"],
  ["catalan", "Gràcies"],
  ["russe", "Spassiba"],
  ["islandais", "Takk"],
];
function thanksQuestions(rand, n = 14) {
  return drawLots(thanks, rand, n).map(([lang, word], i) =>
    i % 2
      ? four(
          rand,
          "En " + lang,
          thanks.filter((t) => word !== "Takk" || !["danois", "suédois"].includes(t[0])).map((t) => "En " + t[0]),
          `« ${word} » : dans quelle langue dit-on merci ainsi ?`,
          `« ${word} », c’est merci en ${lang}.`,
        )
      : four(
          rand,
          word,
          thanks.map((t) => t[1]),
          `Comment dit-on merci en ${lang} ?`,
          `« ${word} », c’est merci en ${lang}.`,
        ),
  );
}

/* ---- Calcul éclair : jamais deux fois la même partie ---- */
function sums(rand, n = 15) {
  const int = (a, b) => a + Math.floor(rand() * (b - a + 1));
  const near = (v) => {
    const wrong = new Set();
    for (const d of drawLots([-10, -2, -1, 1, 2, 10, 3, -3], rand)) if (v + d > 0 && wrong.size < 3) wrong.add(v + d);
    return [v, ...wrong];
  };
  const makers = [
    () => {
      const a = int(17, 89),
        b = int(13, 78);
      return [`${a} + ${b} = ?`, a + b];
    },
    () => {
      const a = int(41, 99),
        b = int(12, 39);
      return [`${a} − ${b} = ?`, a - b];
    },
    () => {
      const a = int(3, 12),
        b = int(4, 12);
      return [`${a} × ${b} = ?`, a * b];
    },
    () => {
      const a = int(3, 12),
        b = int(4, 12);
      return [`${a * b} ÷ ${a} = ?`, b];
    },
    () => {
      const a = int(2, 9),
        d = int(3, 11);
      return [`${a}, ${a + d}, ${a + 2 * d}, ${a + 3 * d}… Et après ?`, a + 4 * d, `On ajoute ${d} à chaque fois.`];
    },
    () => {
      const a = int(2, 5);
      return [`${a}, ${a * 2}, ${a * 4}, ${a * 8}… Et après ?`, a * 16, "On double à chaque fois."];
    },
    () => {
      const p = drawLots([10, 20, 25, 50, 75], rand)[0],
        v = int(2, 12) * 20;
      return [`${p} % de ${v} = ?`, (p * v) / 100];
    },
    () => {
      const a = int(11, 20);
      return [`${a} × ${a} = ?`, a * a];
    },
  ];
  const already = new Set();
  return Array.from({ length: n }, (_, i) => {
    let sum;
    do sum = makers[i < makers.length ? i : int(0, makers.length - 1)]();
    while (already.has(sum[0]));
    const [text, value, info] = sum;
    already.add(text);
    return ask(rand, text, near(value), info || `La réponse est ${value}.`, { seconds: 20 });
  });
}

/* ---- Nouvel an ---- */
function newYearQuestions(rand) {
  return [
    ask(
      rand,
      "Que mange-t-on en Espagne aux douze coups de minuit ?",
      ["Douze grains de raisin", "Douze huîtres", "Des lentilles", "Un gâteau"],
      "Un grain à chaque coup de cloche.",
    ),
    ask(
      rand,
      "Que fait-on au Danemark à minuit pile ?",
      ["On saute d’une chaise", "On se jette à l’eau", "On casse un miroir", "On éteint tout"],
      "On saute dans la nouvelle année.",
    ),
    ask(
      rand,
      "Que casse-t-on devant la porte des amis au Danemark ?",
      ["De la vaisselle", "Des œufs", "Des bouteilles", "Des noix"],
      "Plus il y a d’assiettes cassées, plus on a d’amis.",
    ),
    ask(
      rand,
      "Comment s’appelle le réveillon en Écosse ?",
      ["Hogmanay", "Samhain", "Beltane", "Burns Night"],
      "On y chante Auld Lang Syne.",
    ),
    ask(
      rand,
      "Combien de coups de cloche sonnent les temples japonais ?",
      ["108", "12", "31", "365"],
      "Un pour chacune des 108 passions du bouddhisme.",
    ),
    ask(
      rand,
      "Quelle couleur porte-t-on au Brésil ce soir-là ?",
      ["Le blanc", "Le noir", "Le rouge", "Le violet"],
      "Le blanc appelle la paix. On saute aussi sept vagues.",
    ),
    ask(
      rand,
      "Quel pays entre le premier dans la nouvelle année ?",
      ["Les Kiribati", "Le Japon", "La Nouvelle-Zélande", "L’Islande"],
      "Ses îles de l’est sont quatorze heures en avance sur Londres.",
    ),
    ask(
      rand,
      "Que veut dire « Bloavezh mat » ?",
      ["Bonne année en breton", "Joyeux Noël en breton", "Bonne nuit en gallois", "Santé en irlandais"],
      "Bloavezh mat !",
    ),
    ask(
      rand,
      "Que cache-t-on dans la vassilopita, le gâteau grec du nouvel an ?",
      ["Une pièce", "Une fève", "Une bague", "Un clou de girofle"],
      "Celui qui la trouve aura de la chance toute l’année.",
    ),
    ask(
      rand,
      "Que veut dire « Gott nytt år » en suédois ?",
      ["Bonne année", "Bonne nuit", "Bon appétit", "Bon voyage"],
      "Godt nytår en danois, godt nytt år en norvégien.",
    ),
  ];
}

const packs = [
  {
    n: 1,
    title: "Kástuva sur la carte",
    cover: "carte",
    count: 12,
    about: "Pose ton repère sur l’île d’Obaytar vue du ciel.",
    make: mapQuestions,
  },
  {
    n: 2,
    title: "Dasteorguaska, le château du roi",
    cover: "chateau",
    count: 14,
    about: "Ses salles, son arène, ses gardes.",
    make: castleQuestions,
  },
  {
    n: 3,
    title: "Obaytar, le grand quiz",
    cover: "obaytar",
    count: 15,
    about: "Les armées, les polices et les habitants de Kástuva.",
    make: (r) => drawLots(gameQuestions(r), r, 15),
  },
  {
    n: 4,
    title: "Tavissiv, premiers mots",
    cover: "tavissiv",
    count: 12,
    about: "Les premiers mots de la langue de Franck.",
    make: wordQuestions,
  },
  {
    n: 5,
    title: "Oreille royale",
    cover: "oreille",
    count: 12,
    about: "Monte le son : des airs à reconnaître.",
    make: earQuestions,
  },
  {
    n: 6,
    title: "Drapeaux d’Europe",
    cover: "drapeaux",
    count: 15,
    about: "Quatorze drapeaux à reconnaître, un à dessiner.",
    make: (r) => [...flagQuestions(r), drawFlag],
  },
  {
    n: 7,
    title: "Légendes du Nord et de Bretagne",
    cover: "legendes",
    count: 15,
    about: "Odin, la ville d’Ys et les korrigans.",
    make: (r) => drawLots(legendQuestions(r), r),
  },
  {
    n: 8,
    title: "Dire merci en Europe",
    cover: "merci",
    count: 14,
    about: "Vingt et une façons de dire merci.",
    make: thanksQuestions,
  },
  {
    n: 9,
    title: "Calcul éclair",
    cover: "calcul",
    count: 15,
    about: "De nouveaux calculs à chaque partie.",
    make: sums,
  },
  {
    n: 10,
    title: "Nouvel an autour du monde",
    cover: "nouvelan",
    count: 10,
    about: "Raisins, vaisselle cassée et cent huit coups de cloche.",
    make: (r) => drawLots(newYearQuestions(r), r),
  },
  {
    n: 11,
    title: "Le grand mélange",
    cover: "melange",
    count: 20,
    about: "Vingt questions au hasard, prises partout.",
    make: (r) => mixPlus(r, 20),
  },
].map((p) => ({ ...p, id: packId(p.n), art: p.n % 6, builtin: true, published: true, locked: false }));

// Un peu de tout. Les questions de dessin restent dans leur collection.
function mixture(rand, n) {
  const pools = [
    mapQuestions(),
    castleQuestions(rand),
    gameQuestions(rand),
    wordQuestions(rand),
    earQuestions(rand, 6),
    flagQuestions(rand, 8),
    legendQuestions(rand),
    thanksQuestions(rand, 8),
    sums(rand, 8),
    newYearQuestions(rand),
  ].map((list) => drawLots(list, rand));
  const order = drawLots(
    pools.map((_, i) => i),
    rand,
  );
  return Array.from({ length: n }, (_, i) => pools[order[i % order.length]][Math.floor(i / order.length)]);
}
// Le quiz du jour : huit questions, les mêmes pour tout le monde, un seul score par jour.
const dailyQuiz = () => ({
  id: dailyId,
  title: "Quiz du jour",
  art: 0,
  count: 8,
  cover: "jour",
  builtin: true,
  daily: todayNumber(),
  published: true,
});
const dailyLog = () => peepo.jour;
const dailyDone = () => (dailyLog()?.day === todayNumber() ? dailyLog() : null);
function dailyStreak() {
  const log = dailyLog();
  return log && log.day >= todayNumber() - 1 ? Math.max(1, log.streak | 0) : 0;
}
const packOf = (id) =>
  id === dailyId ? dailyQuiz() : id === endlessId ? endlessQuiz() : packs.find((p) => p.id === id);

// Les images sont téléchargées seulement quand on joue, une fois chacune.
async function fetchPicture(name) {
  const r = await fetch(assets + "k-" + name + ".webp");
  if (!r.ok) throw new Error("Vérifie ta connexion puis réessaie.");
  const data = await r.arrayBuffer();
  return new Blob([data], { type: "image/webp" });
}
// Le même tirage redonne les mêmes questions : c’est ce qui permet de défier quelqu’un.
async function openPack(pack, draw) {
  const seed = pack.daily ? pack.daily * 7919 + 17 : (draw ?? Math.floor(Math.random() * 4294967296));
  const rand = seeded(seed);
  if (pack.endless) return openEndless(pack, seed);
  const questions = await dress(pack.daily ? mixPlus(rand, 8) : pack.make(rand));
  return {
    id: pack.id,
    title: pack.title,
    art: pack.art,
    cover: pack.cover,
    builtin: true,
    daily: pack.daily,
    n: pack.n,
    seed,
    published: true,
    questions,
  };
}
// Habille une liste de questions : photos, drapeaux et airs deviennent de vrais médias.
async function dress(list) {
  const pictures = new Map();
  for (const q of list) if (q.picture && !pictures.has(q.picture)) pictures.set(q.picture, fetchPicture(q.picture));
  return Promise.all(
    list.map(async ({ picture, flag, drawnFlag, notes, ...q }) => ({
      ...q,
      media: picture
        ? await pictures.get(picture)
        : flag
          ? await paintFlag(flag)
          : notes
            ? playOut(notes)
            : q.clip
              ? clipFile(q.clip)
              : null,
      ...(drawnFlag ? { model: await paintFlag(drawnFlag) } : {}),
    })),
  );
}
