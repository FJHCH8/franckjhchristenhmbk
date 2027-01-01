// Les types de questions. Chaque type dit comment il s’affiche, comment on répond et comment il se corrige.
// Les cinq premiers (« base ») vivent dans play.js. Les autres vivent dans les fichiers kinds-*.js.
const kinds = {};
function addKind(id, spec) {
  kinds[id] = { id, extra: 0, auto: false, ownsMedia: false, base: false, tip: () => "", ...spec };
}
addKind("choice", {
  base: true,
  group: "Classiques",
  name: "Choix multiple",
  glyph: "choice",
  rule: "Sélectionne la bonne réponse parmi deux à quatre propositions.",
});
addKind("text", {
  base: true,
  group: "Classiques",
  name: "Réponse écrite",
  glyph: "type",
  rule: "Écris ta réponse au clavier. Les majuscules sont ignorées. La question précise si les accents comptent.",
});
addKind("order", {
  base: true,
  group: "Classiques",
  name: "Dans l’ordre",
  glyph: "layers",
  rule: "Touche les éléments dans le bon ordre, puis valide la suite. Tu peux revenir sur tes choix.",
});
addKind("zone", {
  base: true,
  group: "Classiques",
  name: "Zone sur image",
  glyph: "pin",
  rule: "Touche la photo ou la carte pour poser ton repère. Tu peux le déplacer avant de valider.",
});
addKind("draw", {
  base: true,
  group: "Classiques",
  name: "Dessin",
  glyph: "pen",
  rule: "Dessine du bout du doigt, puis compare ton dessin au modèle ou aux consignes du créateur.",
});
const baseKinds = ["choice", "text", "order", "zone", "draw"];
const kindGroups = ["Classiques", "Savoir", "Mots et nombres", "Images", "Réflexes et mémoire"];
const kindList = () => Object.values(kinds).sort((a, b) => kindGroups.indexOf(a.group) - kindGroups.indexOf(b.group));
// Les jeux qui demandent des gestes laissent plus de temps en Chrono, Turbo, Sprint et Duel.
// Un extrait à écouter donne le temps de l’entendre.
const extraTime = (q) => ((kinds[q.kind]?.extra || 0) + (q.clip ? 25 : 0)) * 1000;

/* ---- Un tour de jeu : ce que reçoit chaque type pour vivre pendant la question ---- */
let turn = null;
function openTurn(q, ready) {
  const spec = kinds[q.kind],
    host = $("#response .kind");
  if (!host || spec.base) return (turn = null);
  const queue = [],
    painters = [];
  const t = {
    q,
    host,
    media: spec.ownsMedia ? ready?.media || null : null,
    rand: seeded(q.seed ?? Math.floor(Math.random() * 4294967296)),
    calm: motion.matches || run?.conf.effects === false,
    value: null,
    bonus: 0,
    time: 0,
    over: false,
    // La réponse en cours. Le bouton Valider s’allume quand elle est complète.
    set(value, complete = value !== null) {
      if (t.over) return;
      t.value = value;
      const button = $('[data-do="check-kind"]');
      if (button) button.disabled = !complete;
      buddy.mood("touch");
    },
    submit(value = t.value) {
      if (t.live()) answer(value);
    },
    live: () =>
      turn === t &&
      !t.over &&
      !!run &&
      !run.locked &&
      !run.listening &&
      screen === "game" &&
      !modal.open &&
      !document.hidden,
    // Le temps du tour s’arrête pendant une pause : frame, after et every aussi.
    frame: (fn) => painters.push(fn),
    after: (ms, fn) => queue.push({ at: t.time + ms, fn }),
    every(ms, fn) {
      const again = () => {
        if (fn() !== false) t.after(ms, again);
      };
      t.after(ms, again);
    },
    tip(text) {
      const line = $("#response .kind-tip");
      if (line) line.textContent = text;
    },
    sound: (name) => pop(name),
    note: (step, more) => chime([step], more),
  };
  turn = t;
  let last = 0;
  requestAnimationFrame(function beat(now) {
    if (turn !== t || t.over || !host.isConnected) return;
    const dt = last ? Math.min(60, now - last) : 16;
    last = now;
    if (t.live()) {
      t.time += dt;
      for (const job of queue.filter((j) => j.at <= t.time)) {
        queue.splice(queue.indexOf(job), 1);
        job.fn();
        if (t.over) return;
      }
      for (const paint of painters) {
        paint(dt, t.time);
        if (t.over) return;
      }
    }
    requestAnimationFrame(beat);
  });
  spec.mount(host, q, t);
  return t;
}
function closeTurn() {
  if (turn) turn.over = true;
}
// Ce qui se passe à l’écran pour une question d’un nouveau type.
function kindMarkup(q) {
  const spec = kinds[q.kind],
    tip = spec.tip(q);
  return `${tip ? `<p class="kind-tip">${esc(tip)}</p>` : ""}<div class="kind k-${q.kind}" data-play></div>
    ${spec.auto ? "" : '<button class="btn primary check" data-do="check-kind" disabled>Valider</button>'}`;
}
// Une courte animation après la réponse : fn reçoit l’avancement, de 0 à 1.
function glide(ms, fn, done) {
  if (calm() || run?.conf.effects === false) {
    fn(1);
    return done?.();
  }
  const start = performance.now(),
    session = run;
  (function step(now) {
    if (run !== session) return;
    const u = cap((now - start) / ms);
    fn(u);
    if (u < 1) requestAnimationFrame(step);
    else done?.();
  })(start);
}
// Ouvrir n’importe quel type sur trois exemples, sans score.
async function tryKind(id) {
  const spec = kinds[id];
  if (!spec?.demo) return;
  const rand = seeded(Math.floor(Math.random() * 4294967296)),
    list = [];
  for (let i = 0; list.length < 3 && i < 24; i++) {
    const q = { ...emptyAsk, kind: id, seed: Math.floor(rand() * 4294967296), ...spec.demo(rand) };
    if (!list.some((other) => other.text + JSON.stringify(other.data) === q.text + JSON.stringify(q.data)))
      list.push(q);
  }
  start({ title: spec.name, art: 0, cover: "melange", trying: id, published: false, questions: await dress(list) });
}
const kindTiles = () =>
  kindList()
    .map(
      (k) =>
        `<button data-do="format" data-kind="${k.id}"><i>${icon(k.glyph, 26)}</i><strong>${k.name}</strong></button>`,
    )
    .join("");
function kindDialog(id) {
  const k = kinds[id];
  openModal(
    `<div class="kind-head"><i>${icon(k.glyph, 34)}</i><div><small>${k.group}</small><h2 id="modal-title">${k.name}</h2></div></div><p>${k.rule}</p>
    <div id="error" role="alert"></div>
    ${id === "draw" ? '<button class="btn secondary full" data-do="practice-draw">Dessin libre</button>' : ""}
    ${k.demo ? `<button class="btn primary full" data-do="try-kind" data-kind="${id}">${icon("play", 18)}Essayer</button>` : ""}
    <button class="btn ${k.demo ? "secondary" : "primary"} full" data-do="dismiss">Compris</button>`,
    "kind-dialog",
  );
}

/* ---- Les règles du jeu ---- */
const siteLaws = JSON.parse($("#laws").textContent);
function rulesHTML() {
  return `<section class="rule-list"><h3>Règles du jeu</h3>
    <ol>
      <li class="strict"><strong>Changer de page : question perdue</strong><p>Autre onglet, autre application, écran verrouillé : dès que tu quittes la page, la question en cours compte comme une erreur. La pause ne la protège pas.</p></li>
      <li class="strict"><strong>Enregistrement : écoute-le en entier avant de répondre.</strong></li>
      <li><strong>Une question, une réponse</strong><p>Ta première réponse validée compte. Seul le mode Rebond donne un deuxième essai.</p></li>
      <li><strong>Le chrono attend les médias</strong><p>Il démarre quand la question est affichée en entier, après l’écoute s’il y a un enregistrement, et s’arrête pendant les corrections.</p></li>
      <li><strong>Une partie quittée n’est pas enregistrée</strong><p>Fermer la page avant les résultats fait perdre la partie entière.</p></li>
    </ol></section>
  <section class="rule-list"><h3>Les lois du site</h3><p>Elles s’appliquent ici comme sur tout le site : mêmes avertissements, mêmes bans.</p>
    <ol>${siteLaws.map(([name, text]) => `<li><strong>${esc(name)}</strong><p>${esc(unbroken(text))}</p></li>`).join("")}</ol></section>`;
}
