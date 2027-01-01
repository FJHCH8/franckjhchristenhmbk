// La scène : la couverture de Franck qui prend vie. L'homme est découpé dans sa couverture (lui.webp), le cadran est
// redessiné aux mêmes couleurs et aux mêmes places. Tout est mesuré dans les points de la couverture (1323 × 1189).
const $ = (q, dans = document) => dans.querySelector(q),
  cap = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  motion = matchMedia("(prefers-reduced-motion: reduce)"),
  couche = matchMedia("(orientation: landscape)"),
  modal = $("#modal");
// Pour les lois du site (laws.js) : ici, toute la page est le jeu, taper vite n'est jamais une faute. « result » et
// non « game » : rien ne se perd à laisser l'écran s'éteindre, le téléphone garde sa veille habituelle.
let screen = "result";

const COULEURS = ["#767d9f", "#a1ab89", "#d9d7a4", "#ae7f69", "#825d56"],
  // l'encre lisible sur chaque couleur
  ENCRES = ["#ffffff", "#2b2a27", "#2b2a27", "#ffffff", "#ffffff"],
  TRAIT = "#5c5542",
  PEAU = "#d6cdb9",
  CX = 882,
  CY = 834,
  RAYON = 573,
  DE_LA_COUVERTURE = [43.3, 32.4, 30.8, 36.7, 36.8];

/** Un point du cadran : l'angle part de la gauche (0) et finit à droite (180). */
const point = (angle, r) => {
  const a = (angle * Math.PI) / 180;
  return [CX - r * Math.cos(a), CY - r * Math.sin(a)];
};
const part = (a, b, r = RAYON) => {
  const [x1, y1] = point(a, r),
    [x2, y2] = point(b, r);
  return `M${CX} ${CY}L${x1.toFixed(1)} ${y1.toFixed(1)}A${r} ${r} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}Z`;
};
const svg = (nom, attrs, dans) => {
  const e = document.createElementNS("http://www.w3.org/2000/svg", nom);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  dans?.append(e);
  return e;
};

// L'aiguille : une lame fine raccordée par deux congés à un collier rond, centré sur le pivot. Le collier est un
// disque : le pied garde la même silhouette à tous les angles, et le socle en cache toujours la moitié basse.
const AIGUILLE = (() => {
  const R = 104, // le collier
    F = 30, // les congés
    [ax, ay, bx, by] = [9, -322, 52, -94], // le bord droit de la lame, de la pointe vers le pied
    l = Math.hypot(bx - ax, by - ay),
    dx = (bx - ax) / l,
    dy = (by - ay) / l,
    c = dy * bx - dx * by, // la distance du bord au pivot
    s = Math.sqrt((R + F) ** 2 - (c + F) ** 2),
    // le centre du congé : à F du bord de la lame et à F du collier
    cx = (c + F) * dy - s * dx,
    cy = -(c + F) * dx - s * dy,
    [x1, y1] = [cx - F * dy, cy + F * dx], // où le congé quitte la lame
    [x2, y2] = [(cx * R) / (R + F), (cy * R) / (R + F)], // où il rejoint le collier
    p = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  return `M${p(-x2, y2)}A${F} ${F} 0 0 0 ${p(-x1, y1)}L${-ax} ${ay}Q0 -340 ${ax} ${ay}L${p(x1, y1)}A${F} ${F} 0 0 0 ${p(x2, y2)}A${R} ${R} 0 1 1 ${p(-x2, y2)}Z`;
})();
const OEIL_G = "M-30 283L0 285 45 299 108 306Q117 309 126 323 145 352 144 393 139 447 108 474 74 500 40 503L-30 500Z",
  OEIL_D =
    "M223 385Q232 378 243 366L262 340Q266 334 274 333L380 332Q390 333 397 341L409 354Q427 385 428 423 424 458 411 481 382 515 333 537 308 541 273 537 270 497 253 452 245 424 238 413Z",
  LEVRE = "M-30 684L0 683 60 681 140 682 172 686 240 689 316 690",
  MENTON = "M-30 885L0 875Q82 847 165 834 250 823 330 836 356 842 378 852";

$("#scene").innerHTML = `<svg id="dessin" preserveAspectRatio="none" role="img">
  <defs>
    <linearGradient id="g-anneau" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#454542"/><stop offset=".5" stop-color="#52524e"/><stop offset="1" stop-color="#474744"/></linearGradient>
    <radialGradient id="g-cadran" gradientUnits="userSpaceOnUse" cx="${CX}" cy="${CY}" r="${RAYON}"><stop offset=".2" stop-color="#fff" stop-opacity="0"/><stop offset=".94" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#2b2a27" stop-opacity=".2"/></radialGradient>
    <linearGradient id="g-aiguille" gradientUnits="userSpaceOnUse" x1="-340" y1="0" x2="340" y2="0"><stop offset="0" stop-color="#d6d6d2"/><stop offset=".5" stop-color="#cbcbc7"/><stop offset="1" stop-color="#bdbdb8"/></linearGradient>
    <clipPath id="c-oeil-g"><path d="${OEIL_G}"/></clipPath><clipPath id="c-oeil-d"><path d="${OEIL_D}"/></clipPath>
    <clipPath id="c-bouche"><path d="${LEVRE}L330 836Q250 823 165 834 82 847 0 875L-30 885Z"/></clipPath>
    <clipPath id="c-haut"><rect x="-3000" y="-3000" width="9000" height="3856"/></clipPath>
  </defs>
  <g id="cadran">
    <circle cx="${CX}" cy="${CY}" r="652" fill="url(#g-anneau)" clip-path="url(#c-haut)"/>
    <g id="parts"></g>
    <path d="${part(0, 180)}" fill="url(#g-cadran)"/>
    <path id="sous" fill="#fff" fill-opacity=".26"/>
    <g id="ecrits"></g>
    <path id="ombre" fill="#2b2a27" fill-opacity=".58" opacity="0"/>
    <g id="aiguille"><path d="${AIGUILLE}" fill="url(#g-aiguille)" stroke="${TRAIT}" stroke-width="7" stroke-linejoin="round"/></g>
    <ellipse cx="${CX}" cy="${CY + 2}" rx="76" ry="72" fill="#403f3d"/>
    <g id="socle" transform="rotate(.9 ${CX} ${CY})">
      <rect x="-3000" y="836" width="9000" height="43" fill="#403f3d"/><rect x="-3000" y="879" width="9000" height="50" fill="#e6e6e4"/>
      <rect x="-3000" y="929" width="9000" height="46" fill="#bcbcb9"/><rect x="-3000" y="975" width="9000" height="34" fill="#565551"/>
      <rect x="-3000" y="1009" width="9000" height="58" fill="#fff" fill-opacity=".34"/>
    </g>
  </g>
  <g id="lui">
    <image href="/media/choisir/lui.webp" x="0" y="0" width="720" height="1189"/>
    <g fill="none" stroke="${TRAIT}" stroke-width="8.6" stroke-linecap="round" stroke-linejoin="round">
      ${["g", "d"]
        .map(
          (
            c,
          ) => `<path d="${c === "g" ? OEIL_G : OEIL_D}" fill="${PEAU}" stroke="none"/><g clip-path="url(#c-oeil-${c})">
        <path id="blanc-${c}" fill="#e6e4df" stroke="none"/><g clip-path="url(#c-fente-${c})"><ellipse id="pupille-${c}" rx="24" ry="25" fill="#060606" stroke="none"/></g>
        <path id="lid-h-${c}"/><path id="lid-b-${c}"/></g><path d="${c === "g" ? OEIL_G : OEIL_D}"/>
        <clipPath id="c-fente-${c}"><path id="fente-${c}"/></clipPath>`,
        )
        .join("")}
      <g clip-path="url(#c-bouche)"><rect x="-30" y="660" width="420" height="240" fill="${PEAU}" stroke="none"/><path id="bouche" fill="#060606"/></g>
      <path d="${LEVRE}"/><path d="${MENTON}"/>
    </g>
  </g>
  <g id="ronfle" font-family="Etroit" font-weight="800" fill="#eceae4" opacity="0"></g>
</svg>`;
const dessin = $("#dessin"),
  lui = $("#lui"),
  aiguille = $("#aiguille"),
  lumiere = $("#g-aiguille"),
  ecrits = $("#ecrits"),
  sous = $("#sous"),
  ombre = $("#ombre");

/* ---- Le cadran : autant de parts que de choix, toutes égales ---- */
const cadran = {
  parts: [], // { t : sa taille, but : celle où elle va, c : sa couleur, n : son numéro, e : son dessin }
  genre: "couverture", // ce qui est écrit dessus : « couverture », « rien », « numeros » ou « noms »
  liste: [],
  bouge: true,
  // l'aiguille : au repos elle rejoint sa place en ralentissant, sans la dépasser ; un vrai tour quand elle choisit
  angle: 136.5,
  vitesse: 0,
  but: 136.5,
};
function poserParts(tailles) {
  const g = $("#parts");
  tailles.forEach((but, i) => {
    let p = cadran.parts[i];
    if (!p) {
      p = {
        t: 0,
        e: svg("path", { fill: COULEURS[i % 5], stroke: TRAIT, "stroke-width": 7, "stroke-linejoin": "round" }, g),
      };
      cadran.parts[i] = p;
    }
    p.but = but;
  });
  for (const p of cadran.parts.slice(tailles.length)) p.but = 0;
  cadran.bouge = true;
  sous.removeAttribute("d");
  ombre.setAttribute("opacity", 0);
}
/** Une seule part reste allumée. */
function allumer(i) {
  const [a, b] = bords(i);
  sous.removeAttribute("d");
  ombre.setAttribute("d", (a > 0.01 ? part(0, a) : "") + (b < 179.99 ? part(b, 180) : ""));
  ombre.setAttribute("opacity", 1);
}
function montrer(liste, genre) {
  cadran.liste = liste;
  cadran.genre = genre;
  poserParts(liste.length ? liste.map(() => 180 / liste.length) : DE_LA_COUVERTURE);
  ecrits.style.opacity = 0;
}
/** Les bords des parts une fois posées : pour l'aiguille et pour les mots. */
const bords = (i) => {
  const n = cadran.liste.length;
  return [(180 * i) / n, (180 * (i + 1)) / n];
};

/* ---- Les mots sur les parts ---- */
const regle = document.createElement("canvas").getContext("2d");
const largeur = (mot, taille) => {
  regle.font = "800 100px Etroit, sans-serif";
  return (regle.measureText(mot).width * taille) / 100;
};
/** Coupe un nom en lignes de longueurs voisines. */
function lignes(nom, n) {
  const mots = nom.split(/\s+/);
  if (n === 1 || mots.length < n) return n === 1 ? [mots.join(" ")] : null;
  const vise = nom.length / n,
    sortie = [""];
  for (const m of mots) {
    const l = sortie.at(-1);
    if (l && sortie.length < n && (l + " " + m).length > vise * 1.18) sortie.push(m);
    else sortie[sortie.length - 1] = l ? l + " " + m : m;
  }
  return sortie;
}
const dedans = (x, y, a, b) => {
  const r = Math.hypot(CX - x, CY - y),
    angle = (Math.atan2(CY - y, CX - x) * 180) / Math.PI,
    marge = (11 / Math.max(r, 60)) * 57.3;
  return r < RAYON - 16 && r > 118 && angle > a + marge && angle < b - marge && y < CY - 20;
};
/** La plus grande écriture bien droite qui tient dans la part, comme sur la couverture, au-delà de la pointe de
 *  l'aiguille : arrêtée sur cette part, elle ne passe pas sur le nom. */
function droit(nom, a, b) {
  const m = (a + b) / 2,
    POINTE = 350;
  for (let taille = 78; taille >= 38; taille -= 4)
    for (const n of [1, 2, 3]) {
      const l = lignes(nom, n);
      if (!l) continue;
      const w = Math.max(...l.map((x) => largeur(x, taille))) / 2,
        h = (l.length * taille * 0.92) / 2;
      for (let r = 480; r >= 260; r -= 20) {
        const [x, y] = point(m, r);
        if (
          Math.hypot(Math.max(0, Math.abs(x - CX) - w), Math.max(0, CY - y - h)) > POINTE &&
          [
            [-w, -h],
            [w, -h],
            [-w, h],
            [w, h],
            [0, -h],
            [0, h],
          ].every(([i, j]) => dedans(x + i, y + j, a, b))
        )
          return { l, taille, x, y };
      }
    }
  return null;
}
function texteSvg(mot, x, y, taille, couleur, tourne = 0) {
  const e = svg(
    "text",
    {
      x,
      y,
      "font-size": taille,
      fill: couleur,
      "text-anchor": "middle",
      "dominant-baseline": "central",
      transform: tourne ? `rotate(${tourne} ${x} ${y})` : "",
    },
    ecrits,
  );
  // l'hébreu et l'arabe s'écrivent de droite à gauche : leur ponctuation reste du bon côté
  if (/[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufefc]/.test(mot)) e.setAttribute("direction", "rtl");
  e.textContent = mot;
  return e;
}
function ecrire() {
  ecrits.replaceChildren();
  const { genre, liste } = cadran,
    n = liste.length;
  if (genre === "couverture") {
    texteSvg("Смева апаште", 1129, 509, 54, "#fff");
    texteSvg("Паайитта усле", 1186, 752, 49, "#fff");
  } else if (n && genre !== "rien")
    liste.forEach((nom, i) => {
      const [a, b] = bords(i),
        m = (a + b) / 2,
        encre = ENCRES[i % 5],
        corde = 2 * 455 * Math.sin(((b - a) * Math.PI) / 360);
      // au-delà de douze choix, ou de six sur un écran étroit, les noms seraient minuscules : leurs numéros
      if (genre === "numeros" || n > 12 || (n > 6 && dessin.clientWidth < 400)) {
        const grand = genre === "numeros" || n < 13,
          [x, y] = point(m, grand && n < 13 ? 425 : 505);
        return texteSvg(i + 1, x, y, Math.min(grand ? 104 : 46, corde * 0.78), encre);
      }
      const d = n < 7 && droit(nom, a, b);
      if (d)
        return d.l.forEach((l, k) =>
          texteSvg(l, d.x, d.y + (k - (d.l.length - 1) / 2) * d.taille * 0.92, d.taille, encre),
        );
      // sinon le nom suit le rayon, au-delà de la pointe de l'aiguille, et se lit toujours de gauche à droite
      let mot = nom,
        taille = Math.min(50, corde * 0.72);
      const long = 206;
      if (largeur(mot, taille) > long) taille = Math.max(Math.min(taille, 36), (taille * long) / largeur(mot, taille));
      while (mot.length > 2 && largeur(mot + "…", taille) > long && largeur(mot, taille) > long)
        mot = [...mot].slice(0, -1).join("").trimEnd(); // par lettre entière : jamais un demi-émoji
      const [x, y] = point(m, 452);
      texteSvg(mot === nom ? nom : mot + "…", x, y, taille, encre, m < 90 ? m : m - 180);
    });
  ecrits.style.opacity = 1;
}

/* ---- Lui : ses yeux, sa bouche ---- */
const visage = {
  ouvert: 1,
  ouvertBut: 1, // 1 : les yeux plissés de la couverture ; 0 : fermés ; 2 : grands ouverts
  x: 1,
  xBut: 1,
  y: 0,
  yBut: 0, // le regard : −1 à gauche, 1 à droite ; −1 en haut, 1 en bas
  bouche: 0,
  cligne: 2600,
  cligneT: -1,
  dort: false,
};
function dessinerYeux(t) {
  let o = visage.ouvert;
  if (visage.cligneT >= 0) {
    const k = (t - visage.cligneT) / 210;
    if (k >= 1) visage.cligneT = -1;
    else o *= k < 0.4 ? 1 - k / 0.4 : (k - 0.4) / 0.6;
  }
  // chaque œil : [bord gauche, bord droit, paupière du haut à gauche et à droite, celle du bas, centre et course de la pupille]
  for (const [c, x0, x1, hg, hd, bg, bd, cx, course] of [
    ["g", -30, 150, 330, 352, 375, 399, 72, 60],
    ["d", 215, 435, 367, 378, 409, 429, 326, 99],
  ]) {
    const plus = Math.max(0, o - 1),
      moins = Math.min(1, o),
      haut = (v, bas) => bas - (bas - v) * moins - plus * 42,
      bas = (v) => v + plus * 34,
      H = [haut(hg, bg), haut(hd, bd)],
      B = [bas(bg), bas(bd)],
      // grands ouverts, les paupières s'arrondissent ; fermées, elles tombent un peu
      courbe = plus * 30,
      tombe = (1 - moins) * 14,
      mx = (x0 + x1) / 2,
      h = `M${x0} ${H[0]}Q${mx} ${(H[0] + H[1]) / 2 - courbe + tombe} ${x1} ${H[1]}`,
      b = `M${x0} ${B[0]}Q${mx} ${(B[0] + B[1]) / 2 + courbe + tombe} ${x1} ${B[1]}`,
      fente = `${h}L${x1} ${B[1]}Q${mx} ${(B[0] + B[1]) / 2 + courbe + tombe} ${x0} ${B[0]}Z`,
      px = cx + visage.x * course,
      // sur la couverture, la pupille touche la paupière du bas
      milieu = (k) => H[0] + B[0] + (H[1] + B[1] - H[0] - B[0]) * k,
      py = milieu((px - x0) / (x1 - x0)) / 2 + 12 * moins * (1 - plus) + visage.y * (10 + plus * 40);
    $(`#blanc-${c}`).setAttribute("d", fente);
    $(`#fente-${c}`).setAttribute("d", fente);
    $(`#lid-h-${c}`).setAttribute("d", h);
    $(`#lid-b-${c}`).setAttribute("d", b);
    const p = $(`#pupille-${c}`);
    p.setAttribute("cx", px.toFixed(1));
    p.setAttribute("cy", py.toFixed(1));
  }
  // la bouche : le coin noir s'avance quand il parle
  const X = 168 + visage.bouche * 118;
  $("#bouche").setAttribute("d", `M-60 640L${X + 4} 640L${X + 4} 688Q${X - 10} 760 ${X + 1} 836L${X + 1} 920L-60 920Z`);
}

/* ---- La caméra : ce qu'on voit de la scène à chaque écran ---- */
// [gauche, droite, haut, bas] de ce qui doit se voir, et la hauteur où il se tient
const PLANS = {
  couverture: { v: [0, 1360, 6, 1189], y: 0 }, // 37 points de plus que la couverture, pour « Паайитта усле » en entier
  liste: { v: [-424, 1552, 150, 1040], y: 0 },
  tour: { v: [196, 1568, 168, 1600], y: 1062 },
};
const camera = { de: null, vers: "couverture", t0: -1e4, y: 0, v: [0, 1323, 1183] };
// En format couché la scène est une colonne haute : la liste et la réponse gardent la disposition du tour, le cadran
// au-dessus de lui, au lieu de laisser un grand mur vide.
const cadrage = () => (camera.vers === "liste" && couche.matches ? "tour" : camera.vers);
function cadrer(plan) {
  if (camera.vers === plan) return;
  camera.de = [...camera.v, camera.y];
  camera.vers = plan;
  camera.t0 = performance.now();
}
function filmer(t) {
  const W = dessin.clientWidth || 390,
    H = dessin.clientHeight || 350,
    nom = cadrage(),
    { v, y } = PLANS[nom],
    u = Math.max((v[1] - v[0]) / W, (v[3] - v[2]) / H), // points de la couverture par point de l'écran
    w = u * W,
    h = u * H,
    // le plan de la couverture garde l'homme au bord gauche ; les autres gardent le cadran au milieu
    vise = [
      nom === "couverture" ? 0 : (v[0] + v[1] - w) / 2,
      nom === "tour" ? v[2] - Math.max(0, h - (v[3] - v[2])) * 0.5 : v[3] - h,
      w,
    ],
    k = motion.matches ? 1 : 1 - (1 - cap((t - camera.t0) / 820)) ** 4,
    de = camera.de ?? [...vise, y];
  camera.v = vise.map((x, i) => de[i] + (x - de[i]) * k);
  camera.y = de[3] + (y - de[3]) * k;
  const [x0, y0, w0] = camera.v;
  dessin.setAttribute("viewBox", `${x0.toFixed(1)} ${y0.toFixed(1)} ${w0.toFixed(1)} ${((w0 * H) / W).toFixed(1)}`);
  // il reste toujours contre le bord gauche : on ne voit jamais où la couverture le coupait
  const souffle = motion.matches ? 0 : Math.sin(t / (visage.dort ? 1500 : 1150)) * (visage.dort ? 0.008 : 0.0032);
  lui.setAttribute(
    "transform",
    `translate(${(x0 - 1).toFixed(1)} ${(camera.y + 1189).toFixed(1)}) scale(1 ${(1 + souffle).toFixed(4)}) translate(0 -1189)`,
  );
}

/* ---- Chaque image ---- */
let avant = performance.now();
const suivis = new Set(); // ce qui demande à avancer à chaque image (la voix, le tour de l'aiguille)
function image(t) {
  const dt = Math.min(50, t - avant) / 1000;
  avant = t;
  for (const f of [...suivis]) if (f(t, dt) === false) suivis.delete(f);
  if (cadran.bouge) {
    let reste = 0,
      a = 0;
    const calme = motion.matches;
    for (const p of cadran.parts) {
      p.t += (p.but - p.t) * (calme ? 1 : 1 - Math.exp(-dt * 11));
      reste = Math.max(reste, Math.abs(p.but - p.t));
    }
    const somme = cadran.parts.reduce((s, p) => s + p.t, 0) || 1;
    cadran.parts = cadran.parts.filter((p, i) => {
      if (!p.but && p.t < 0.15) return (p.e.remove(), false);
      const b = a + (p.t / somme) * 180;
      p.e.setAttribute("d", part(a, b));
      p.e.setAttribute("fill", COULEURS[i % 5]);
      a = b;
      return true;
    });
    if (reste < 0.12) {
      cadran.bouge = false;
      ecrire();
    }
  }
  if (!cadran.tourne) {
    // au repos, l'aiguille tremble à peine, comme celle d'un vrai appareil ; quand elle a choisi, elle ne bouge plus
    const fixe = motion.matches || visage.dort || cadran.genre === "noms",
      but = cadran.but + (fixe ? 0 : Math.sin(t / 190) * 0.35 + Math.sin(t / 67) * 0.22),
      // un amortissement juste : elle ralentit jusqu'à sa place, sans la dépasser ni rebondir, quel que soit le pas
      FREIN = 12,
      ecart = cadran.angle - but,
      elan = (cadran.vitesse + FREIN * ecart) * dt,
      amorti = Math.exp(-FREIN * dt);
    cadran.vitesse = (cadran.vitesse - FREIN * elan) * amorti;
    cadran.angle = cap(but + (ecart + elan) * amorti, 1, 179);
  }
  aiguille.setAttribute("transform", `translate(${CX} ${CY}) rotate(${(cadran.angle - 90).toFixed(2)})`);
  // la lumière vient toujours de la gauche : le collier ne change pas de teinte quand la lame tourne
  lumiere.setAttribute("gradientTransform", `rotate(${(90 - cadran.angle).toFixed(2)})`);
  const doux = 1 - Math.exp(-dt * 13);
  visage.ouvert += (visage.ouvertBut - visage.ouvert) * doux;
  visage.x += (visage.xBut - visage.x) * doux * 1.2;
  visage.y += (visage.yBut - visage.y) * doux * 1.2;
  if (!visage.dort && t > visage.cligne) {
    visage.cligneT = t;
    visage.cligne = t + 2200 + Math.random() * 3600;
  }
  dessinerYeux(t);
  filmer(t);
  requestAnimationFrame(image);
}
/** Regarder : « cadran », « toi », ou un point précis. */
function regarder(ou, ouvert = 1) {
  // le cadran est à sa droite, ou au-dessus de lui pendant le tour
  const [x, y] = ou === "cadran" ? (cadrage() === "tour" ? [0.5, -1] : [1, 0]) : ou === "toi" ? [0.12, 0.1] : ou;
  visage.xBut = x;
  visage.yBut = y;
  visage.ouvertBut = ouvert;
}
montrer([], "couverture");
for (const p of cadran.parts) p.t = p.but;
document.fonts?.load("800 50px Etroit", "Смева ў").then(() => (cadran.bouge = true));
document.fonts?.load("800 50px Etroit", "Aé1");
document.fonts?.load("800 50px Etroit", "ө");
requestAnimationFrame(image);
