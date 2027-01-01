// Le jeu : il propose son aide, demande ce qu'il y gagne, aide quand même, puis va dormir. Les phrases sont de Franck.
const MAX = 30,
  LONG = 40,
  CLE_LISTE = "fjhc-choisir",
  MOTS = JSON.parse($("#mots").textContent),
  langue = (() => {
    try {
      const l = localStorage.getItem("fjch-lang");
      return MOTS[l] ? l : "fr";
    } catch {
      return "fr";
    }
  })(),
  t = (fr) => MOTS[langue]?.[fr] ?? fr,
  net = (s) => String(s).replace(/[&<>"]/g, (c) => `&${{ "&": "amp", "<": "lt", ">": "gt", '"': "quot" }[c]};`),
  panneau = $("#panneau"),
  comptoir = $("#comptoir");
document.documentElement.lang = langue;

let ecran = "",
  choix = [],
  minuteries = [];
const plusTard = (f, ms) => minuteries.push(setTimeout(f, ms));
try {
  const garde = JSON.parse(localStorage.getItem(CLE_LISTE) ?? "[]");
  if (Array.isArray(garde))
    choix = garde
      .filter((x) => typeof x === "string" && x.trim())
      .map((x) => x.trim().slice(0, LONG))
      .slice(0, MAX);
} catch {}
const garder = () => {
  try {
    localStorage.setItem(CLE_LISTE, JSON.stringify(choix));
  } catch {}
};
const ICONES = {
  son: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/></svg>',
  muet: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/></svg>',
  croix: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

/* ---- Le haut de la page ---- */
function boutonSon() {
  const b = $("#son");
  b.innerHTML = muet ? ICONES.muet : ICONES.son;
  b.setAttribute("aria-label", t(muet ? "Remettre le son" : "Couper le son"));
}
$("#sortir").setAttribute("aria-label", t("Retour au site"));
dessin.setAttribute("aria-label", t("Un homme surveille un cadran de toutes les couleurs."));
boutonSon();

/* ---- Une phrase : dans la langue de Franck, en cyrillique, puis dans la langue de celui qui joue ---- */
const phrase = (nom, petit = false) => {
  const [cyr, fr] = PHRASES[nom];
  return `<button type="button" class="dit${petit ? " petit" : ""}" data-dit="${nom}" aria-label="${net(`${cyr} ${t(fr)} ${t("Réécouter")}`)}">
    <span class="cyr" lang="x-tavissiv">${cyr
      .split(" ")
      .map((m) => `<span class="mot">${[...m].map((l) => `<i>${l}</i>`).join("")}</span>`)
      .join(" ")}</span>
    <span class="sens">${net(t(fr))}</span></button>`;
};
/** Il parle : les lettres s'écrivent au rythme de sa voix. */
function dire(nom) {
  const lettres = [...panneau.querySelectorAll(`[data-dit="${nom}"] .cyr i`)],
    bloc = $(`[data-dit="${nom}"]`, panneau);
  bloc?.classList.remove("su");
  parler(nom, (p) => {
    const n = Math.ceil(p * lettres.length);
    lettres.forEach((l, i) => l.classList.toggle("la", i < n));
    if (p > 0.55) bloc?.classList.add("su");
  });
}

/* ---- D'un écran à l'autre ---- */
function aller(nouveau, html, apres) {
  minuteries.forEach(clearTimeout);
  minuteries = [];
  enCours?.();
  const premier = !ecran;
  ecran = nouveau;
  document.body.dataset.ecran = nouveau;
  const poser = () => {
    panneau.innerHTML = html;
    panneau.className = "entre";
    scrollTo(0, 0);
    apres?.();
  };
  if (premier || motion.matches) return poser();
  panneau.className = "sort";
  plusTard(poser, 170);
}
/** Une couleur part d'un point de la scène et prend toute la page (ou se retire). */
function vague(couleur, encre, x, y) {
  const r = Math.hypot(innerWidth, document.documentElement.scrollHeight) + 40;
  for (const [id, boite] of [
    ["#vague-mur", document.body],
    ["#vague-comptoir", comptoir],
  ]) {
    const v = $(id),
      b = boite.getBoundingClientRect(),
      haut = id === "#vague-mur" ? 0 : b.top,
      p = `${(x - (id === "#vague-mur" ? 0 : b.left)).toFixed(0)}px ${(y - haut).toFixed(0)}px`;
    v.getAnimations().forEach((a) => a.cancel());
    v.style.background = couleur;
    v.style.clipPath = `circle(${r}px at ${p})`;
    if (!motion.matches)
      v.animate([{ clipPath: `circle(0px at ${p})` }, { clipPath: `circle(${r}px at ${p})` }], {
        duration: 900,
        easing: "cubic-bezier(.3,0,.2,1)",
      });
  }
  document.body.style.setProperty("--encre", encre);
  plusTard(() => $('meta[name="theme-color"]').setAttribute("content", couleur), 300);
}
function sansVague() {
  for (const v of document.querySelectorAll(".vague")) {
    if (!v.style.background) continue;
    v.getAnimations().forEach((a) => a.cancel());
    v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: "ease-out" }).onfinish = () =>
      (v.style.background = v.style.clipPath = "");
  }
  document.body.style.removeProperty("--encre");
  $('meta[name="theme-color"]').setAttribute("content", "#d5d4d2");
}
/** La place, à l'écran, d'un point de la couverture. */
const aLEcran = (x, y) => {
  const b = dessin.getBoundingClientRect(),
    u = b.width / camera.v[2];
  return [b.left + (x - camera.v[0]) * u, b.top + (y - camera.v[1]) * u];
};
const reveiller = () => {
  visage.dort = false;
  $("#ronfle").setAttribute("opacity", 0);
};

/* ---- 1. « Лагўар ебелатисган де? » ---- */
function accueil() {
  reveiller();
  sansVague();
  cadrer("couverture");
  if (cadran.genre !== "couverture") montrer([], "couverture");
  cadran.but = 136.5;
  regarder("cadran");
  aller(
    "accueil",
    `<h1 class="titre">${phrase("laguar")}</h1>
    <div class="boutons"><button type="button" class="plaque" data-va="oui">${net(t("Oui"))}</button><button type="button" class="plaque claire" data-va="non">${net(t("Non"))}</button></div>
    ${choix.length > 1 ? `<button type="button" class="lien" data-va="reprendre">${net(t("Reprendre ma liste"))} · ${choix.length}</button>` : ""}`,
    () => {
      plusTard(() => regarder("toi", 1.12), 500);
      plusTard(() => dire("laguar"), 620);
      plusTard(() => regarder("cadran"), 3600);
    },
  );
}
/* ---- 2. « Доо апаши ебелати с? » ---- */
function quoi() {
  regarder("toi", 0.82);
  aller(
    "quoi",
    `${phrase("apashi")}
    <div class="boutons trois">${["Un merci", "Du miel", "Rien du tout"]
      .map(
        (x, i) => `<button type="button" class="plaque${i ? " claire" : ""}" data-cadeau="${i}">${net(t(x))}</button>`,
      )
      .join("")}</div>`,
    () => plusTard(() => dire("apashi"), 260),
  );
}
// un merci : il ferme les yeux ; du miel : il les ouvre en grand ; rien : il regarde ailleurs
function cadeau(i) {
  if (i === 0) {
    visage.ouvertBut = 0;
    setTimeout(() => (visage.ouvertBut = 1.1), 380);
  } else if (i === 1) regarder("toi", 1.95);
  else regarder([-0.9, -0.7], 0.9);
  setTimeout(liste, i === 2 ? 720 : 620, true);
}
/* ---- 3. « О! Ебелатинаа карбос вес ода. » puis les choix ---- */
function liste(gentil = false) {
  reveiller();
  sansVague();
  cadrer("liste");
  montrer(choix, "numeros");
  cadran.but = choix.length ? 90 : 136.5;
  regarder("toi", 1.1);
  aller(
    "liste",
    `${gentil ? phrase("ebelatina", true) : ""}
    <form class="saisie" id="saisie" autocomplete="off">
      <input id="nouveau" type="text" enterkeyhint="done" maxlength="400" autocapitalize="sentences" placeholder="${net(t("Écris un choix"))}" aria-label="${net(t("Écris un choix"))}">
      <button type="submit" class="plaque">${net(t("Ajouter"))}</button>
    </form>
    <p class="note" id="note" role="status"></p>
    <div class="modeles" id="modeles"></div>
    <ol class="choix" id="choix"></ol>
    <div class="barre"><button type="button" class="plaque grande" id="choisir"><span>${net(t("Choisis pour moi"))}</span><b id="compte"></b></button></div>
    <button type="button" class="lien" data-va="vider" id="vider">${net(t("Tout effacer"))}</button>`,
    () => {
      remplir();
      if (gentil) plusTard(() => dire("ebelatina"), 240);
      plusTard(() => regarder("cadran", 1), gentil ? 3200 : 900);
    },
  );
}
const MODELES = [
  ["Oui ou non", () => [t("Oui"), t("Non")]],
  ["Pile ou face", () => [t("Pile"), t("Face")]],
  ["De 1 à 6", () => ["1", "2", "3", "4", "5", "6"]],
];
const rang = (i) =>
  `<li data-i="${i}"><span class="num" style="background:${COULEURS[i % 5]};color:${ENCRES[i % 5]}">${i + 1}</span>
  <input type="text" value="${net(choix[i])}" maxlength="${LONG}" enterkeyhint="done" aria-label="${i + 1}">
  <button type="button" class="retirer" aria-label="${net(`${t("Retirer")} ${choix[i]}`)}">${ICONES.croix}</button></li>`;
/** Les choix, le dernier écrit en haut, juste sous la saisie. */
function remplir(neufs = 0) {
  const ol = $("#choix");
  if (!ol) return;
  ol.innerHTML = choix
    .map((_, i) => rang(i))
    .reverse()
    .join("");
  [...ol.children].slice(0, neufs).forEach((li, k) => {
    li.classList.add("neuf");
    li.style.animationDelay = `${k * 45}ms`;
  });
  compter();
  $("#modeles").innerHTML = choix.length
    ? ""
    : MODELES.map(([nom], i) => `<button type="button" class="modele" data-modele="${i}">${net(t(nom))}</button>`).join(
        "",
      );
}
function compter() {
  $("#compte").textContent = `${choix.length}/${MAX}`;
  $("#choisir").classList.toggle("pas-encore", choix.length < 2);
  $("#vider").hidden = !choix.length;
  const n = $("#note");
  if (!n.dataset.dit) n.textContent = choix.length ? "" : t("Sépare-les par des virgules pour en mettre plusieurs.");
}
function noter(texte) {
  const n = $("#note");
  if (!n) return;
  n.textContent = t(texte);
  n.dataset.dit = "1";
  n.classList.remove("gronde");
  void n.offsetWidth;
  n.classList.add("gronde");
  regarder("toi", 0.7);
  clearTimeout(noter.fin);
  noter.fin = setTimeout(() => {
    delete n.dataset.dit;
    n.classList.remove("gronde");
    if (ecran === "liste") (compter(), regarder("cadran"));
  }, 2400);
}
const pareil = (a, b) => a.localeCompare(b, undefined, { sensitivity: "accent" }) === 0;
function ajouter(texte) {
  const noms = texte
    .split(/\s*[;\n]\s*|\s*,(?!\d)\s*/)
    .map((x) => x.replace(/\s+/g, " ").trim().slice(0, LONG).trim())
    .filter(Boolean);
  let neufs = 0,
    refus = "";
  for (const nom of noms) {
    if (choix.length >= MAX) {
      refus = "Trente choix, c’est le maximum.";
      break;
    }
    if (choix.some((c) => pareil(c, nom))) refus = "Ce choix est déjà dans la liste.";
    else (choix.push(nom), neufs++);
  }
  if (neufs) {
    garder();
    montrer(choix, "numeros");
    bruits.ajoute(choix.length);
    cadran.vitesse += 190; // l'appareil reçoit une part : l'aiguille saute
    cadran.but = 90;
    regarder("cadran", 1.5);
    plusTard(() => ecran === "liste" && regarder("cadran"), 700);
  }
  remplir(neufs);
  if (refus) noter(refus);
  return neufs > 0 || !noms.length;
}
function retirer(i) {
  const li = $(`#choix li[data-i="${i}"]`);
  choix.splice(i, 1);
  garder();
  bruits.retire();
  montrer(choix, "numeros");
  if (!choix.length) cadran.but = 136.5;
  const haut = li?.offsetHeight ?? 0;
  if (!li || motion.matches) return remplir();
  li.classList.add("part");
  li.animate(
    [
      { height: `${haut}px`, opacity: 1 },
      { height: "0px", opacity: 0 },
    ],
    { duration: 190, easing: "cubic-bezier(.4,0,.2,1)" },
  ).onfinish = () => remplir();
}

/* ---- 4. L'aiguille choisit ---- */
/** Un nombre au hasard de 0 à n − 1, tous avec exactement la même chance. */
function hasard(n) {
  const u = new Uint32Array(1),
    juste = Math.floor(2 ** 32 / n) * n;
  do crypto.getRandomValues(u);
  while (u[0] >= juste);
  return u[0] % n;
}
function tourner() {
  if (choix.length < 2) return (noter("Il faut au moins deux choix."), $("#nouveau")?.focus());
  document.activeElement?.blur();
  const noms = [...choix],
    n = noms.length,
    gagne = hasard(n);
  sansVague();
  cadrer("tour");
  montrer(noms, "noms");
  regarder([0.5, -1], 1.6);
  aller(
    "tour",
    `<p class="passe" id="passe" aria-hidden="true"></p><p class="chance">${net(t("Chaque choix a la même chance."))}</p>`,
  );
  plusTard(() => lancer(noms, gagne), motion.matches ? 300 : 980);
}
function lancer(noms, gagne) {
  const n = noms.length,
    [a, b] = [(180 * gagne) / n, (180 * (gagne + 1)) / n],
    au = hasard(1000) / 1000,
    fin = a + (b - a) * (0.2 + 0.6 * au),
    // l'aiguille va et vient comme un balancier : son angle est le cosinus d'une phase qui ralentit
    AMPLE = 89.6,
    phase = (angle) => Math.acos(cap((90 - angle) / AMPLE, -1, 1)),
    depart = phase(cap(cadran.angle, 1, 179)),
    tours = motion.matches ? 0 : 7,
    arrivee = (hasard(2) ? phase(fin) : 2 * Math.PI - phase(fin)) + tours * 2 * Math.PI,
    duree = motion.matches ? 700 : 6100 + au * 900,
    debut = performance.now(),
    passe = $("#passe");
  let dernier = -1,
    cran = 0;
  cadran.tourne = true;
  bruits.lance();
  suivis.add((t) => {
    const u = cap((t - debut) / duree),
      // un départ franc, puis un long ralenti
      p = 1 - (1 - u) ** 3.3,
      avantAngle = cadran.angle;
    cadran.angle = 90 - AMPLE * Math.cos(depart + (arrivee - depart) * p);
    const i = Math.min(n - 1, Math.floor((cadran.angle / 180) * n)),
      vite = cap(1 - u * 1.25);
    if (i !== dernier) {
      dernier = i;
      const [x, y] = bords(i);
      sous.setAttribute("d", part(x, y));
      if (passe) passe.textContent = noms[i];
      if (t - cran > 34) (bruits.cran(i, vite), (cran = t));
    }
    // ses yeux suivent la pointe ; à la fin il se méfie, comme sur la couverture
    visage.xBut = cap((cadran.angle - 62) / 78, -0.55, 1);
    visage.yBut = -1 + (0.35 * Math.abs(cadran.angle - 90)) / 90;
    visage.ouvertBut = u > 0.66 ? 1.6 - 0.85 * cap((u - 0.66) / 0.2) : 1.6;
    if (u < 1) return;
    cadran.angle = cadran.but = fin;
    cadran.vitesse = 0;
    cadran.tourne = false;
    plusTard(() => reponse(noms, gagne), motion.matches ? 100 : 420);
    return false;
  });
}
/* ---- 5. Le choix, puis « Лассхан хоостаан. » ---- */
function reponse(noms, gagne) {
  const nom = noms[gagne],
    [x, y] = aLEcran(...point(cadran.but, 330)),
    long = Math.max(nom.length * 0.62, ...nom.split(/\s+/).map((m) => m.length));
  bruits.choisi();
  cadrer("liste");
  regarder("toi", 1.9);
  allumer(gagne);
  aller(
    "reponse",
    `<p class="gagne" role="status" style="--long:${long}"><span>${net(nom)}</span></p>
    ${phrase("lasshan", true)}
    <div class="boutons"><button type="button" class="plaque" data-va="encore">${net(t("Encore"))}</button><button type="button" class="plaque claire" data-va="liste">${net(t("Changer la liste"))}</button></div>
    ${noms.length > 2 ? `<button type="button" class="lien" data-sans="${gagne}">${net(t("Enlever ce choix et relancer"))}</button>` : ""}
    <button type="button" class="plaque aro" data-va="aro"><span>Аро</span><small>${net(t("Au revoir.").replace(/\.$/, ""))}</small></button>`,
    () => {
      plusTard(() => (regarder("toi", 0.55), dire("lasshan")), 1500);
      plusTard(() => regarder("toi", 0.42), 4200);
    },
  );
  vague(COULEURS[gagne % 5], ENCRES[gagne % 5], x, y);
}
/* ---- 6. « Аро » : il dort ---- */
function dormir() {
  cadrer("couverture");
  sansVague();
  if (cadran.genre !== "couverture") montrer([], "couverture");
  cadran.but = 24;
  regarder([0.2, 0.6], 0.3);
  aller(
    "dodo",
    `${phrase("aro")}
    <div class="boutons"><button type="button" class="plaque" data-va="reveil">${net(t("Le réveiller"))}</button><a class="plaque claire" href="/outils">${net(t("Retour au site"))}</a></div>`,
    () => {
      plusTard(() => dire("aro"), 300);
      plusTard(() => {
        visage.ouvertBut = 0;
        visage.dort = true;
      }, 1250);
      plusTard(() => {
        bruits.lampe();
        vague("#23252f", "#eceae4", innerWidth * 0.7, 0);
        $("#ronfle").setAttribute("opacity", 1);
      }, 1700);
    },
  );
}
// il ronfle : trois lettres montent de sa bouche, l'une après l'autre
const zzz = [0, 1, 2].map((i) => {
  const e = svg("text", { "font-size": 60 + i * 26, "text-anchor": "middle" }, $("#ronfle"));
  e.textContent = "z";
  return e;
});
suivis.add((t) => {
  if (!visage.dort) return;
  zzz.forEach((e, i) => {
    const k = motion.matches ? 0.3 + i * 0.2 : (t / 4200 + i / 3) % 1;
    e.setAttribute(
      "transform",
      `translate(${(camera.v[0] + 395 + k * 150 + Math.sin(k * 9) * 16).toFixed(1)} ${(640 - k * 380).toFixed(1)}) rotate(${(Math.sin(k * 7) * 9).toFixed(1)})`,
    );
    e.setAttribute("opacity", Math.sin(k * Math.PI).toFixed(2));
  });
});

/* ---- Les gestes ---- */
const VA = {
  oui: quoi,
  non: dormir,
  reprendre: () => liste(true),
  liste: () => liste(),
  encore: tourner,
  aro: dormir,
  reveil: accueil,
  vider: () => {
    choix = [];
    garder();
    bruits.retire();
    montrer(choix, "numeros");
    cadran.but = 136.5;
    remplir();
  },
};
for (const nom of ["pointerdown", "touchend", "click", "keydown"])
  document.addEventListener(nom, () => preparerSon(), { passive: true, capture: true });
document.addEventListener("visibilitychange", () => document.hidden && enCours?.());
let dernierVa = 0;
document.addEventListener("click", (e) => {
  const b = e.target.closest("button, a");
  if (!b) return;
  if (b.id === "son") {
    couper(!muet);
    boutonSon();
    return bruits.tape();
  }
  if (b.dataset.dit) return dire(b.dataset.dit);
  if (b.classList.contains("retirer")) return retirer(+b.closest("li").dataset.i);
  if (b.dataset.modele) return (bruits.tape(), ajouter(MODELES[b.dataset.modele][1]().join(";")));
  // un écran qui s'en va ne répond plus
  if (panneau.className === "sort" || performance.now() - dernierVa < 260) return;
  const va = b.id === "choisir" ? tourner : VA[b.dataset.va];
  if (!va && !b.dataset.cadeau && !b.dataset.sans) return;
  dernierVa = performance.now();
  bruits.tape();
  if (b.dataset.cadeau) {
    if (panneau.dataset.recu) return;
    panneau.dataset.recu = "1";
    setTimeout(() => delete panneau.dataset.recu, 900);
    b.classList.add("pris");
    return cadeau(+b.dataset.cadeau);
  }
  if (b.dataset.sans) {
    choix.splice(+b.dataset.sans, 1);
    garder();
    return tourner();
  }
  va();
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const champ = $("#nouveau");
  if (!champ.value.trim()) return champ.focus();
  if (ajouter(champ.value)) champ.value = "";
  champ.focus();
});
document.addEventListener("input", (e) => {
  const li = e.target.closest("#choix li");
  if (!li) return;
  choix[li.dataset.i] = e.target.value.trim() || choix[li.dataset.i];
  garder();
});
// un choix vidé à la main s'en va ; sinon il reprend une écriture propre
document.addEventListener("focusout", (e) => {
  document.body.classList.remove("clavier");
  const li = e.target.closest?.("#choix li");
  if (!li) return;
  if (!e.target.value.trim()) retirer(+li.dataset.i);
  else e.target.value = choix[li.dataset.i];
});
document.addEventListener("focusin", (e) => document.body.classList.toggle("clavier", e.target.matches?.("input")));
document.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.closest?.("#choix li")) e.target.blur();
});
accueil();
