// Les formulaires des nouveaux types de questions dans l’éditeur, et le sélecteur de type.
// kindForms[id] :
//   brief              une ligne pour le sélecteur
//   ask(data)          la question proposée quand le créateur n’a rien écrit ("" : à lui de l’écrire)
//   sample             exemple affiché dans le champ vide
//   help               une phrase au-dessus du formulaire
//   picture / draws    une photo est obligatoire / le jeu tire au sort une partie de l’épreuve
//   blank(q)           données de départ (reprend les réponses déjà écrites quand c’est possible)
//   fields(q) → HTML   read(form, q) → données en cours de saisie, lignes vides comprises
//   seal(data)         données prêtes à enregistrer : lignes vides retirées, nombres lus
//   trouble(data)      "" ou ce qui manque, en une phrase
//   live(form, q)      met à jour l’aperçu pendant la saisie
//   good(data)         phrase affichée quand tout est prêt
//   add(data, list) / cut(data, i, list)   lignes ajoutées et supprimées
const kindForms = {};
Object.assign(glyphs, {
  efPhoto: '<path d="M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5"/><path d="M15.500 8.500h1v1h-1z"/>',
  efPixels: '<path d="M3 3h6v6H3zM15 3h6v6h-6zM9 9h6v6H9zM3 15h6v6H3zM15 15h6v6h-6z"/>',
  efZoom: '<circle cx="10.500" cy="10.500" r="7"/><path d="m16 16 5 5M10.500 7.500v6m-3-3h6"/>',
  efShadow: '<path d="M4 21v-4l4-3V6l4-3 4 3v8l4 3v4Z" fill="currentColor"/>',
  efStrips: '<path d="M5 3v18M10 3v18M15 3v18M20 3v18"/>',
  efMinus: '<path d="M5 12h14"/>',
});

/* ---- Lire et écrire des valeurs ---- */
const efPlain = new Intl.NumberFormat("fr-FR", { useGrouping: false, maximumFractionDigits: 9 });
const efShow = (v) => (typeof v === "number" ? efPlain.format(v) : String(v ?? ""));
// « 12 500,5 » est un nombre ; un champ vide ou « 12 km » n’en est pas un.
function efNumber(v) {
  if (typeof v === "number") return v;
  const s = String(v ?? "")
    .replace(/\s/g, "")
    .replace(/[−–]/g, "-")
    .replace(",", ".");
  return /^-?\d{1,12}(\.\d{1,9})?$/.test(s) ? Number(s) : NaN;
}
const efLine = (v) =>
  String(v ?? "")
    .normalize("NFC")
    .replace(/[\s\p{Cc}]+/gu, " ")
    .trim();
// Comme dans les jeux : ni les accents ni les majuscules ne distinguent deux réponses.
const efTwins = (list) => new Set(list.map(normal)).size !== list.length;
const efAll = (form, name) => $$(`[name="${name}"]`, form).map((el) => el.value);
const efOne = (form, name) => $(`[name="${name}"]`, form)?.value ?? "";
const efChosen = (form, name) => $(`[name="${name}"]:checked`, form)?.value;
const efLetters = (word) => Array.from(efLine(word).toLocaleUpperCase("fr"));
const isPhoto = (file) => !!file?.type?.startsWith("image/");

/* ---- Briques communes ---- */
const efInput = (name, value, label, { max = 120, hint = "", mode = "", next = true } = {}) =>
  `<input name="${name}" maxlength="${max}" aria-label="${label}" placeholder="${esc(unbroken(hint))}" value="${esc(value)}" autocomplete="off" ${mode ? `inputmode="${mode}"` : ""} ${next ? 'enterkeyhint="next"' : ""}>`;
const efCut = (i, n, min, what, list = "") =>
  `<button type="button" class="ef-cut" data-do="ef-cut" data-i="${i}" data-list="${list}" aria-label="Supprimer : ${what} ${i + 1}" ${n <= min ? "disabled" : ""}>${icon("bin", 18)}</button>`;
const efAdd = (text, n, max, list = "") =>
  `<button type="button" class="ef-add" data-do="ef-add" data-list="${list}" ${n >= max ? "disabled" : ""}>${icon("plus", 17)}<span>${text}</span><b>${n}\u00a0/\u00a0${max}</b></button>`;
// Des cartes à choix unique : [valeur, titre, détail, dessin].
const efChoices = (name, value, label, list, cls = "") =>
  `<div class="ef-choices ${cls}" role="radiogroup" aria-label="${label}">${list
    .map(
      ([v, title, detail, art]) =>
        `<label><input type="radio" name="${name}" value="${v}" ${String(v) === String(value) ? "checked" : ""}><span>${art ? `<i>${art}</i>` : ""}<strong>${title}</strong>${detail ? `<small>${detail}</small>` : ""}</span></label>`,
    )
    .join("")}</div>`;
// Les réglages à deux boutons, moins et plus.
const efSteps = {
  hour: { min: 0, max: 11, wrap: true, label: "Heure", show: (v) => `${v || 12}\u00a0h` },
  minute: { min: 0, max: 55, step: 5, wrap: true, label: "Minutes", show: (v) => `${v}\u00a0min` },
  tries: { min: 4, max: 8, label: "Nombre d’essais", show: (v) => `${v}\u00a0essais` },
  bells: { min: 4, max: 8, label: "Nombre de cloches", show: (v) => `${v}\u00a0cloches` },
};
function efStep(name, value) {
  const s = efSteps[name];
  const button = (way, text, sign) =>
    `<button type="button" data-do="ef-${way}" aria-label="${text}\u00a0: ${s.label}" ${!s.wrap && value === (way === "less" ? s.min : s.max) ? "disabled" : ""}>${sign}</button>`;
  return `<div class="ef-step" role="group" aria-label="${s.label}">${button("less", "Moins", icon("efMinus", 20))}<output aria-live="polite">${s.show(value)}</output>${button("more", "Plus", icon("plus", 20))}<input type="hidden" name="${name}" value="${value}"></div>`;
}
function efStepMove(btn, way) {
  const box = btn.closest(".ef-step"),
    input = $("input", box),
    s = efSteps[input.name],
    step = s.step || 1;
  let v = Number(input.value) + way * step;
  if (s.wrap) v = v > s.max ? s.min : v < s.min ? s.max : v;
  v = cap(v, s.min, s.max);
  input.value = v;
  $("output", box).textContent = s.show(v);
  if (!s.wrap) {
    $('[data-do="ef-less"]', box).disabled = v === s.min;
    $('[data-do="ef-more"]', box).disabled = v === s.max;
  }
}
const efTiles = (word) =>
  efLetters(word)
    .map((c) => `<b>${esc(c)}</b>`)
    .join("") || "<b></b><b></b><b></b>";

/* ---- Une liste de réponses, avec une ou plusieurs bonnes ---- */
// Ce que le créateur a déjà écrit dans un autre type à réponses n’est pas à retaper.
function efCarry(q) {
  const from = q?.kind === "choice" ? q : q?.data?.options ? q.data : null;
  if (!from) return null;
  const options = from.options.filter((v) => v.trim());
  if (options.length < 2) return null;
  const right = options.indexOf(from.options[from.right ?? from.rights?.[0]]);
  return { options, right: Math.max(0, right) };
}
function efOptions({ min, max, start, many = false, mark, noun = "réponse", add = "Ajouter une réponse" }) {
  const Noun = noun[0].toUpperCase() + noun.slice(1);
  const empty = (n) => Array.from({ length: n }, () => "");
  return {
    blank(q) {
      const old = efCarry(q),
        options = (old?.options || []).slice(0, max);
      while (options.length < start) options.push("");
      return many
        ? { options, rights: old ? [Math.min(old.right, max - 1)] : [] }
        : { options, right: old && old.right < max ? old.right : 0 };
    },
    fields({ data }) {
      const on = (i) => (many ? data.rights.includes(i) : data.right === i);
      return `<div class="ef-rows">${data.options
        .map(
          (v, i) => `<div class="ef-row">
        <label class="ef-pick"><input type="${many ? "checkbox" : "radio"}" name="ef-right" value="${i}" ${on(i) ? "checked" : ""} aria-label="${mark}\u00a0: ${noun} ${i + 1}"><span>${icon("tick", 18)}</span></label>
        ${efInput("ef-opt", v, `${Noun} ${i + 1}`, { hint: `${Noun} ${i + 1}` })}${efCut(i, data.options.length, min, noun)}</div>`,
        )
        .join("")}</div>${efAdd(add, data.options.length, max)}`;
    },
    read(form) {
      const options = efAll(form, "ef-opt"),
        on = $$('[name="ef-right"]:checked', form).map((el) => Number(el.value));
      return many ? { options, rights: on } : { options, right: on[0] ?? 0 };
    },
    seal(data) {
      const kept = data.options.map((v, i) => [efLine(v), i]).filter(([v]) => v),
        options = kept.map(([v]) => v),
        place = (i) => kept.findIndex(([, at]) => at === i);
      return many
        ? { options, rights: data.rights.map(place).filter((i) => i >= 0) }
        : { options, right: place(data.right) };
    },
    trouble({ options, right, rights }) {
      if (options.length < min) return `Écris au moins ${["", "", "deux", "trois", "quatre"][min]} ${noun}s.`;
      if (efTwins(options)) return `Deux ${noun}s sont identiques.`;
      if (!many) return right < 0 ? `${mark}\u00a0: coche une ligne remplie.` : "";
      if (!rights.length) return "Coche au moins une bonne réponse.";
      return rights.length === options.length ? "Laisse au moins une mauvaise réponse." : "";
    },
    add: (data) => data.options.push(...empty(1)),
    cut(data, i) {
      data.options.splice(i, 1);
      const shift = (n) => (n > i ? n - 1 : n);
      if (many) data.rights = data.rights.filter((n) => n !== i).map(shift);
      else data.right = data.right === i ? 0 : shift(data.right);
    },
  };
}

/* ---- Savoir ---- */
kindForms.truth = {
  brief: "Une affirmation, deux réponses.",
  sample: "Ex. : Le dauphin est un poisson.",
  help: "Écris une affirmation dans la question, puis dis si elle est vraie ou fausse.",
  blank(q) {
    const old = efCarry(q);
    return { right: old && normal(old.options[old.right]) === "faux" ? 0 : 1 };
  },
  fields: ({ data }) =>
    efChoices(
      "ef-truth",
      data.right,
      "L’affirmation est",
      [
        [1, "Vrai", "", icon("tick", 26)],
        [0, "Faux", "", icon("cross", 26)],
      ],
      "two truth",
    ),
  read: (form) => ({ right: Number(efChosen(form, "ef-truth") ?? 1) }),
};
kindForms.multi = {
  brief: "Trois à huit choix, plusieurs bons.",
  sample: "Ex. : Lesquels de ces pays ont un roi ?",
  help: "Coche toutes les bonnes réponses. Le joueur ne sait pas combien il y en a.",
  ...efOptions({ min: 3, max: 8, start: 4, many: true, mark: "Bonne réponse" }),
  good: ({ rights, options }) => `${rights.length} bonne${rights.length > 1 ? "s" : ""} sur ${options.length}`,
};
kindForms.pairs = {
  brief: "Relier deux colonnes.",
  ask: () => "Relie chaque élément à sa paire.",
  sample: "Ex. : Relie chaque pays à sa capitale.",
  help: "Écris les paires ensemble. Le jeu mélange la deuxième colonne.",
  blank: () => ({
    pairs: [
      ["", ""],
      ["", ""],
      ["", ""],
      ["", ""],
    ],
  }),
  fields: ({ data }) =>
    `<div class="ef-rows">${data.pairs
      .map(
        ([a, b], i) => `<div class="ef-row ef-duo"><div>
      ${efInput("ef-a", a, `Paire ${i + 1}, à gauche`, { max: 60, hint: i ? "Élément" : "Ex. : Danemark" })}
      <i>${icon("link", 16)}</i>${efInput("ef-b", b, `Paire ${i + 1}, à droite`, { max: 60, hint: i ? "Sa paire" : "Ex. : Copenhague" })}
      </div>${efCut(i, data.pairs.length, 3, "paire")}</div>`,
      )
      .join("")}</div>${efAdd("Ajouter une paire", data.pairs.length, 6)}`,
  read(form) {
    const right = efAll(form, "ef-b");
    return { pairs: efAll(form, "ef-a").map((a, i) => [a, right[i]]) };
  },
  seal: (data) => ({ pairs: data.pairs.map((p) => p.map(efLine)).filter(([a, b]) => a || b) }),
  trouble({ pairs }) {
    const half = pairs.findIndex(([a, b]) => !a || !b);
    if (half >= 0) return `Il manque un côté à la paire « ${pairs[half][0] || pairs[half][1]} ».`;
    if (pairs.length < 3) return "Écris au moins trois paires.";
    return efTwins(pairs.map((p) => p.join("\n"))) ? "Deux paires sont identiques." : "";
  },
  good: ({ pairs }) => `${pairs.length} paires à relier`,
  add: (data) => data.pairs.push(["", ""]),
  cut: (data, i) => data.pairs.splice(i, 1),
};
// Les étiquettes s’écrivent panier par panier : plus simple que de choisir un panier pour chacune.
kindForms.groups = {
  brief: "Ranger chaque étiquette dans son panier.",
  ask: () => "Range chaque étiquette dans le bon panier.",
  help: "Donne un nom à chaque panier, puis écris ce qui va dedans. Le jeu mélange tout.",
  blank: () => ({ boxes: ["", ""], items: [0, 0, 1, 1].map((box) => ["", box]) }),
  fields({ data }) {
    const n = data.items.length,
      hints = [
        ["Ex. : Dans la mer", "Ex. : Dauphin"],
        ["Ex. : Sur la terre", "Ex. : Cheval"],
        ["Ex. : Dans le ciel", "Ex. : Mouette"],
      ];
    return `${data.boxes
      .map((name, box) => {
        const own = data.items.map((item, i) => [item[0], item[1], i]).filter((item) => item[1] === box);
        return `<fieldset class="ef-box" data-box="${box}"><legend>Panier ${box + 1}</legend>
        <div class="ef-row ef-name">${efInput("ef-box", name, `Nom du panier ${box + 1}`, { max: 40, hint: hints[box][0] })}${data.boxes.length > 2 ? efCut(box, 3, 2, "panier", "boxes") : ""}</div>
        <div class="ef-rows">${own
          .map(
            ([text, , i], at) =>
              `<div class="ef-row">${efInput("ef-item", text, `Panier ${box + 1}, étiquette ${at + 1}`, { max: 60, hint: at ? "Étiquette" : hints[box][1] })}${efCut(i, own.length, 1, "étiquette")}</div>`,
          )
          .join("")}</div>
        ${efAdd("Ajouter ici", n, 10, String(box))}</fieldset>`;
      })
      .join("")}
    ${data.boxes.length < 3 ? `<button type="button" class="ef-add" data-do="ef-add" data-list="boxes" ${n > 9 ? "disabled" : ""}>${icon("plus", 17)}<span>Ajouter un troisième panier</span></button>` : ""}`;
  },
  read: (form) => ({
    boxes: efAll(form, "ef-box"),
    items: $$("[data-box]", form).flatMap((box) => efAll(box, "ef-item").map((v) => [v, Number(box.dataset.box)])),
  }),
  seal: (data) => ({
    boxes: data.boxes.map(efLine),
    items: data.items.map(([v, box]) => [efLine(v), box]).filter(([v]) => v),
  }),
  trouble({ boxes, items }) {
    const nameless = boxes.findIndex((v) => !v),
      hollow = boxes.findIndex((_, i) => !items.some(([, box]) => box === i));
    if (nameless >= 0) return `Donne un nom au panier ${nameless + 1}.`;
    if (efTwins(boxes)) return "Deux paniers portent le même nom.";
    if (hollow >= 0) return `Le panier « ${boxes[hollow]} » est vide.`;
    if (items.length < 4) return "Écris au moins quatre étiquettes en tout.";
    return efTwins(items.map(([v]) => v)) ? "Deux étiquettes sont identiques." : "";
  },
  good: ({ boxes, items }) => `${items.length} étiquettes, ${boxes.length} paniers`,
  add(data, list) {
    if (list !== "boxes") return data.items.push(["", Number(list)]);
    data.boxes.push("");
    data.items.push(["", data.boxes.length - 1]);
  },
  cut(data, i, list) {
    if (list !== "boxes") return data.items.splice(i, 1);
    data.boxes.splice(i, 1);
    data.items = data.items.filter(([, box]) => box !== i).map(([v, box]) => [v, box > i ? box - 1 : box]);
  },
};

/* ---- Texte à trous : on écrit la phrase, puis on touche les mots à cacher ---- */
// L’apostrophe coupe (« l’ » puis « église »), sauf dans les quelques mots qui en contiennent une.
const efToken =
  /aujourd[’']hui|quelqu[’']une?|presqu[’']îles?|prud[’']hom\p{L}+|\p{N}+(?:[.,]\p{N}+)+|[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*[’']?/giu;
// « Le {roi} vit » → le texte sans accolades, et la place de chaque trou.
function efUnfold(phrase) {
  const holes = [];
  let text = "",
    at = 0;
  for (const m of String(phrase ?? "").matchAll(/\{([^{}]*)\}/g)) {
    text += phrase.slice(at, m.index);
    holes.push([text.length, text.length + m[1].length]);
    text += m[1];
    at = m.index + m[0].length;
  }
  return { text: text + String(phrase ?? "").slice(at), holes };
}
function efFold(text, holes) {
  let phrase = "",
    at = 0;
  for (const [a, b] of holes) {
    phrase += text.slice(at, a) + "{" + text.slice(a, b) + "}";
    at = b;
  }
  return phrase + text.slice(at);
}
// Les trous suivent leurs mots quand on retouche la phrase. Une frappe ne change qu’un endroit :
// ce qui est identique au début et à la fin n’a pas bougé.
function efFollow(before, after, holes) {
  const room = Math.min(before.length, after.length),
    delta = after.length - before.length;
  let head = 0,
    tail = 0;
  while (head < room && before[head] === after[head]) head++;
  while (tail < room - head && before[before.length - 1 - tail] === after[after.length - 1 - tail]) tail++;
  const end = before.length - tail,
    words = Array.from(after.matchAll(efToken), (m) => [m.index, m.index + m[0].length]);
  return holes
    .map(([a, b]) =>
      b <= head ? [a, b] : a >= end ? [a + delta, b + delta] : a <= head && b >= end ? [a, b + delta] : null,
    )
    .filter((hole) => hole && after.slice(...hole).trim())
    .map(([a, b]) => {
      const touched = words.filter(([from, to]) => to > a && from < b);
      return touched.length ? [Math.min(a, touched[0][0]), Math.max(b, touched.at(-1)[1])] : [a, b];
    })
    .filter(([a], i, list) => !i || a >= list[i - 1][1]);
}
function efWords(phrase) {
  const { text, holes } = efUnfold(phrase);
  if (!text.trim()) return '<span class="ef-empty">Ta phrase apparaîtra ici.</span>';
  const words = Array.from(text.matchAll(efToken), (m) => [m.index, m.index + m[0].length]).filter(
    ([a, b]) => !holes.some((h) => a < h[1] && b > h[0]),
  );
  const marks = [...words, ...holes.map((h) => [...h, true])].sort((x, y) => x[0] - y[0]);
  let html = "",
    at = 0;
  marks.forEach(([a, b, hole], i) => {
    // La ponctuation reste collée à son mot : jamais de virgule seule en début de ligne.
    const before = text.slice(at, a),
      open = before.match(/[«([“"]{1,2}[\u00a0\u202f]?$/)?.[0] ?? "",
      close = text.slice(b, marks[i + 1]?.[0]).match(/^[\u00a0\u202f]?[^\s«([“]{1,3}/)?.[0] ?? "";
    html += `${esc(before.slice(0, before.length - open.length))}<span>${esc(open)}<button type="button" data-do="ef-word" data-a="${a}" data-b="${b}" aria-pressed="${!!hole}">${esc(text.slice(a, b))}</button>${esc(close)}</span>`;
    at = b + close.length;
  });
  return html + esc(text.slice(at));
}
function efHole(q, a, b) {
  const { text, holes } = efUnfold(q.data.phrase),
    own = holes.findIndex((h) => h[0] === a);
  if (own >= 0) holes.splice(own, 1);
  else {
    // Deux mots voisins ne font qu’un trou : « Victor Hugo ».
    const near = holes.filter((h) => !text.slice(h[1], a).trim() && h[1] <= a),
      far = holes.filter((h) => !text.slice(b, h[0]).trim() && h[0] >= b);
    const from = near.at(-1)?.[0] ?? a,
      to = far[0]?.[1] ?? b,
      rest = holes.filter((h) => h[1] <= from || h[0] >= to);
    if (rest.length > 3) return toast("Quatre trous au maximum.");
    if (to - from > 24) return toast("Ce trou serait trop long\u00a0: 24 lettres au maximum.");
    holes.splice(0, holes.length, ...[...rest, [from, to]].sort((x, y) => x[0] - y[0]));
  }
  q.data.phrase = efFold(text, holes);
}
kindForms.blanks = {
  brief: "Remettre les mots à leur place.",
  ask: () => "Complète la phrase.",
  help: "Écris la phrase complète, puis touche les mots à cacher. Deux mots voisins font un seul trou.",
  blank: () => ({ phrase: "", extras: ["", ""] }),
  fields({ data }) {
    return `<label class="field">Phrase complète<textarea name="ef-phrase" rows="3" maxlength="280" placeholder="Ex.\u00a0: Le roi Franck vit au château.">${esc(efUnfold(data.phrase).text)}</textarea></label>
    <h4>Touche les mots à cacher</h4><p class="ef-words">${efWords(data.phrase)}</p>
    <h4>Mots en trop <small>facultatif</small></h4>
    <div class="ef-rows ef-short">${data.extras.map((v, i) => `<div class="ef-row">${efInput("ef-extra", v, `Mot en trop ${i + 1}`, { max: 24, hint: "Mot piège" })}${efCut(i, data.extras.length, 0, "mot en trop")}</div>`).join("")}</div>
    ${efAdd("Ajouter un mot piège", data.extras.length, 4)}`;
  },
  read(form, q) {
    const old = efUnfold(q.data.phrase),
      text = efOne(form, "ef-phrase").replace(/[{}]/g, "");
    return {
      phrase: text === old.text ? q.data.phrase : efFold(text, efFollow(old.text, text, old.holes)),
      extras: efAll(form, "ef-extra"),
    };
  },
  live(form, q) {
    $(".ef-words", form).innerHTML = efWords(q.data.phrase);
  },
  seal(data) {
    const phrase = efLine(data.phrase).replace(/\{\s*([^{}]*?)\s*\}/g, "{$1}");
    return { phrase, extras: data.extras.map(efLine).filter(Boolean) };
  },
  trouble({ phrase, extras }) {
    const { text, holes } = efUnfold(phrase),
      hidden = holes.map((h) => text.slice(...h).toLowerCase());
    if (!text) return "Écris la phrase complète.";
    if (!holes.length) return "Touche au moins un mot à cacher.";
    if (holes.length > 4) return "Quatre trous au maximum.";
    // « a » et « à » sont deux mots différents : c’est même un bon piège.
    if (new Set(extras.map((v) => v.toLowerCase())).size < extras.length) return "Deux mots en trop sont identiques.";
    if (!phrase.replace(/\{[^{}]*\}/g, "").trim()) return "Laisse des mots visibles autour des trous.";
    if (hidden.some((word) => word.length > 24)) return "Un mot caché dépasse 24 lettres.";
    const both = extras.find((v) => hidden.includes(v.toLowerCase()));
    if (both) return `« ${both} » est déjà un mot caché\u00a0: choisis un autre mot en trop.`;
    return new Set([...hidden, ...extras]).size < 2 ? "Un seul trou\u00a0: ajoute au moins un mot en trop." : "";
  },
  good({ phrase, extras }) {
    const n = efUnfold(phrase).holes.length;
    return `${n} trou${n > 1 ? "s" : ""}${extras.length ? ` et ${extras.length} mot${extras.length > 1 ? "s" : ""} en trop` : ""}`;
  },
  add: (data) => data.extras.push(""),
  cut: (data, i) => data.extras.splice(i, 1),
};
kindForms.odd = {
  brief: "Un seul élément ne va pas avec les autres.",
  ask: () => "Trouve l’intrus.",
  help: "Écris quatre à six éléments et coche celui qui ne va pas avec les autres.",
  ...efOptions({ min: 4, max: 6, start: 4, mark: "Intrus", noun: "élément", add: "Ajouter un élément" }),
  good: ({ options, right }) => `L’intrus est « ${options[right]} »`,
};
kindForms.versus = {
  brief: "Le suivant est-il plus grand ou plus petit ?",
  sample: "Ex. : Plus lourd ou moins lourd ?",
  help: "Le premier nombre est montré. Pour chaque ligne suivante, le joueur répond plus ou moins.",
  blank: () => ({
    items: [
      ["", ""],
      ["", ""],
      ["", ""],
      ["", ""],
    ],
    unit: "",
  }),
  fields: ({ data }) =>
    `<div class="ef-rows">${data.items
      .map(
        ([name, value], i) => `<div class="ef-row ef-duo"><div>
      ${efInput("ef-name", name, `Élément ${i + 1}`, { max: 60, hint: i ? `Élément ${i + 1}` : "Ex. : Cheval" })}
      <span class="ef-amount"><button type="button" data-do="ef-sign" aria-label="Changer le signe">±</button>${efInput("ef-value", efShow(value), `Nombre ${i + 1}`, { max: 16, hint: i ? "Nombre" : "Ex. : 500", mode: "decimal" })}</span>
      </div>${efCut(i, data.items.length, 3, "élément")}</div>`,
      )
      .join("")}</div>${efAdd("Ajouter un élément", data.items.length, 6)}
    <label class="field">Unité (facultatif)${efInput("ef-unit", data.unit, "Unité", { max: 16, hint: "Ex. : kg, km, habitants…", next: false })}</label>`,
  read(form) {
    const values = efAll(form, "ef-value");
    return { items: efAll(form, "ef-name").map((name, i) => [name, values[i]]), unit: efOne(form, "ef-unit") };
  },
  seal: (data) => ({
    items: data.items
      .filter(([name, value]) => efLine(name) || efShow(value).trim())
      .map(([name, value]) => [efLine(name), efNumber(value)]),
    unit: efLine(data.unit),
  }),
  trouble({ items }) {
    const bad = items.findIndex(([name, value]) => !name || !Number.isFinite(value));
    if (bad >= 0)
      return items[bad][0]
        ? `Écris un nombre pour « ${items[bad][0]} ».`
        : `Donne un nom à l’élément de ${efShow(items[bad][1])}.`;
    if (items.length < 3) return "Écris au moins trois éléments avec leur nombre.";
    if (efTwins(items.map(([name]) => name))) return "Deux éléments portent le même nom.";
    return new Set(items.map(([, v]) => v)).size < 2 ? "Tous les nombres sont identiques." : "";
  },
  good: ({ items, unit }) => `Départ\u00a0: ${items[0][0]}, ${efAmount(items[0][1], unit)}`,
  add: (data) => data.items.push(["", ""]),
  cut: (data, i) => data.items.splice(i, 1),
};

/* ---- Mots et nombres ---- */
const efWordForm = (max, help, more) => ({
  help,
  blank: () => ({ word: "" }),
  fields: ({ data }) =>
    `<label class="field">Mot à trouver<input name="ef-word" maxlength="${max + 6}" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="De 3 à ${max} lettres" value="${esc(data.word)}"></label>
    <p class="ef-tiles" aria-hidden="true">${efTiles(data.word)}</p>`,
  read: (form) => ({ word: efOne(form, "ef-word") }),
  live(form, q) {
    $(".ef-tiles", form).innerHTML = efTiles(q.data.word);
  },
  seal: (data) => ({ word: efLine(data.word) }),
  trouble({ word }) {
    const letters = Array.from(word);
    if (!word) return "Écris le mot à trouver.";
    if (!/^\p{L}+$/u.test(word)) return "Seulement des lettres\u00a0: pas d’espace, de tiret ni de chiffre.";
    if (letters.length < 3) return "Le mot doit avoir au moins 3 lettres.";
    if (max === 8 && /[œæ]/i.test(word) && letters.length === max)
      return "Le mot est trop long\u00a0: « œ » compte pour deux lettres.";
    if (letters.length > max) return `Le mot est trop long\u00a0: ${letters.length} lettres, ${max} au maximum.`;
    return new Set(word.toLowerCase()).size < 2 ? "Il faut au moins deux lettres différentes." : "";
  },
  good: ({ word }) => `${Array.from(word).length} lettres`,
  ...more,
});
kindForms.letters = efWordForm(12, "Écris le mot à l’endroit. Le jeu mélange les lettres.", {
  brief: "Un mot à reformer, lettre par lettre.",
  ask: () => "Remets les lettres dans l’ordre.",
  sample: "Ex. : Quel animal est mélangé ?",
});
kindForms.grid = efWordForm(8, "Écris le mot à cacher. Aide le joueur avec ta question\u00a0: il ne voit pas le mot.", {
  brief: "Un mot à repérer dans une grille de lettres.",
  ask: () => "Quel mot se cache dans la grille\u00a0?",
  sample: "Ex. : Quel animal se cache ici ?",
  draws: true,
});
const efHour = (time) => {
  const h = Math.floor(time / 60) || 12,
    m = time % 60;
  return `${h}\u00a0h${m ? "\u00a0" + String(m).padStart(2, "0") : ""}`;
};
function efClock(time) {
  const hand = (turn, length, width, color) =>
    `<path d="M60 ${60 + length * 0.18}V${60 - length}" stroke="${color}" stroke-width="${width}" transform="rotate(${turn} 60 60)"/>`;
  return `<svg viewBox="0 0 120 120" role="img" aria-label="Horloge réglée sur ${efHour(time)}"><circle cx="60" cy="60" r="56" fill="#0a0e18" stroke="#aecbff" stroke-width="3"/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M60 9v${i % 3 ? 6 : 11}" stroke="${i % 3 ? "#7d8aa5" : "#fff"}" stroke-width="${i % 3 ? 2 : 4}" transform="rotate(${i * 30} 60 60)"/>`).join("")}
    ${hand(time / 2, 27, 6, "#fff")}${hand((time % 60) * 6, 42, 3, "#aecbff")}<path d="M56 56h8v8h-8z" fill="#ffd46b"/></svg>`;
}
kindForms.dial = {
  brief: "Régler les aiguilles sur la bonne heure.",
  ask: ({ time }) => `Mets l’horloge à ${efHour(time)}.`,
  sample: "Ex. : Mets l’horloge à 3 h 25.",
  help: "Règle l’heure à trouver. La question doit permettre de la deviner.",
  blank: () => ({ time: 615 }),
  fields: ({ data }) => `<div class="ef-dial"><div class="ef-clock">${efClock(data.time)}</div>
    <div class="ef-stack">${efStep("hour", Math.floor(data.time / 60))}${efStep("minute", data.time % 60)}</div></div>`,
  read: (form) => ({ time: Number(efOne(form, "hour")) * 60 + Number(efOne(form, "minute")) }),
  live(form, q) {
    $(".ef-clock", form).innerHTML = efClock(q.data.time);
  },
  good: ({ time }) => `Heure attendue\u00a0: ${efHour(time)}`,
};
kindForms.code = {
  brief: "Un coffre, une combinaison, des indices.",
  ask: () => "Ouvre le coffre du roi.",
  sample: "Ex. : Le code est une année célèbre.",
  help: "À chaque essai, le coffre dit quels chiffres sont bien ou mal placés.",
  draws: true,
  blank: () => ({ code: null, own: "", tries: 6 }),
  fields: ({ data }) => `${efChoices(
    "ef-code",
    data.code === null ? "draw" : "own",
    "Combinaison du coffre",
    [
      ["draw", "Au hasard", "Le jeu choisit le code.", icon("dice", 24)],
      ["own", "Mon code", "Tu choisis les chiffres.", icon("lock", 24)],
    ],
    "two",
  )}
    <label class="field" data-own ${data.code === null ? "hidden" : ""}>Combinaison${efInput("ef-digits", data.code ?? data.own ?? "", "Combinaison", { max: 5, hint: "De 3 à 5 chiffres", mode: "numeric", next: false })}</label>
    <h4>Essais</h4>${efStep("tries", data.tries)}`,
  read(form) {
    const own = efOne(form, "ef-digits");
    return { code: efChosen(form, "ef-code") === "own" ? own : null, own, tries: Number(efOne(form, "tries")) };
  },
  live(form, q) {
    $("[data-own]", form).hidden = q.data.code === null;
    $(".ef-same", form).hidden = q.data.code !== null;
  },
  seal: (data) => ({ code: data.code === null ? null : data.code.replace(/\s/g, ""), tries: data.tries }),
  trouble: ({ code }) => (code === null || /^[0-9]{3,5}$/.test(code) ? "" : "Écris une combinaison de 3 à 5 chiffres."),
  good: ({ code, tries }) => (code === null ? `Code au hasard, ${tries} essais` : `Code ${code}, ${tries} essais`),
};

/* ---- Estimation : l’échelle du curseur se calcule toute seule ---- */
// Le nombre « rond » juste au-dessus : 733 → 800, 0,13 → 0,15.
function efRound(n, list = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
  const unit = 10 ** Math.floor(Math.log10(n));
  return Number((list.find((x) => x >= n / unit - 1e-9) * unit).toPrecision(6));
}
// La bonne réponse ne doit pas se trouver au milieu : c’est de là que le curseur démarre.
const efAside = (value, min, max, margin, room = 0.05) =>
  Math.abs((min + max) / 2 - value) > margin + (max - min) * room;
function efScale(value, unit) {
  const size = Math.abs(value),
    whole = Number.isInteger(value),
    // Un tirage stable : la même réponse donne toujours la même échelle.
    pick = (list) => list[Math.round(size * 7) % list.length];
  // Une année se cherche sur trois siècles, pas depuis l’an zéro.
  if (whole && !efLine(unit) && value >= 1000 && value <= 2100) {
    const starts = [1, 2, 3, 4, 5]
        .map((n) => (Math.floor(value / 50) - n) * 50)
        .filter((n) => efAside(value, n, n + 300, 5)),
      past = starts.filter((n) => n <= 1750);
    const min = pick(past.length ? past : starts);
    return { min, max: min + 300, step: 1, margin: 5 };
  }
  if (!size) return { min: -10, max: 20, step: 1, margin: 1 };
  const wide = whole && size < 10 ? 0 : size * 0.1,
    fine = whole ? 1 : 0.001;
  // Le plus grand pas « rond » qui tombe juste sur la réponse, avec 20 000 positions au plus.
  const pace = (end) =>
    [5e-2, 2e-2, 1e-2, 5e-3, 2e-3, 1e-3, 5e-4, 2e-4, 1e-4, 5e-5]
      .map((n) => Number((n * 10 ** Math.floor(Math.log10(end))).toPrecision(3)))
      .find((n) => n >= fine && end / n <= 20000 && Math.abs(size / n - Math.round(size / n)) < 1e-7);
  const ends = (room) =>
      [1.3, 1.5, 1.8, 2.2, 2.6, 3, 3.6]
        .map((n) => Math.max(efRound(size * n), whole ? 10 : 0.05))
        .filter((end) => efAside(size, 0, end, wide * 1.15, room)),
    good = [ends(0.05).filter(pace), ends(0).filter(pace), ends(0.05)].find((list) => list.length);
  let far = pick(good),
    step = pace(far),
    from = 0;
  // Aucun pas rond ne tombe juste : toute l’échelle se décale un peu.
  if (!step) {
    step = Math.max(fine, efRound(far / 200, [1, 2, 5, 10]));
    from = Number((size % step).toPrecision(9));
    far += from;
  }
  const margin = wide && Math.max(step, Math.round(wide / step) * step),
    tidy = (n) => Number(n.toPrecision(10));
  return value < 0
    ? { min: -tidy(far), max: -from || 0, step, margin: tidy(margin) }
    : { min: from, max: tidy(far), step, margin: tidy(margin) };
}
const efScaleKeys = ["min", "max", "step", "margin"];
// Une année s’écrit 1789, une distance 1 789 km.
const efAmount = (n, unit) =>
  n
    .toLocaleString("fr-FR", { useGrouping: !(!unit && n >= 1000 && n < 3000), maximumFractionDigits: 6 })
    .replace("-", "−") + (unit ? "\u00a0" + unit : "");
function efBand({ min, max, value, margin, unit }) {
  const at = (n) => 100 * cap((n - min) / (max - min));
  if (![min, max, value, margin].every(Number.isFinite) || min >= max) return "";
  const from = at(value - margin),
    text = (n) => esc(efAmount(n, unit));
  return `<div><i style="left:${from}%;width:${Math.max(1.2, at(value + margin) - from)}%"></i><b style="left:${at(value)}%"></b></div><p><span>${text(min)}</span><span>${text(max)}</span></p>`;
}
kindForms.estimate = {
  brief: "Placer un curseur assez près du bon nombre.",
  sample: "Ex. : Hauteur de la tour Eiffel ?",
  help: "Écris la bonne réponse\u00a0: le curseur se règle tout seul. La bande verte est acceptée.",
  blank: () => ({ value: "", unit: "", min: "", max: "", step: "", margin: "", auto: true }),
  fields({ data }) {
    const field = (name, label, hint) =>
      `<label class="field">${label}${efInput("ef-" + name, efShow(data[name]), label, { max: 16, hint, mode: "decimal" })}</label>`;
    return `<div class="ef-pair"><label class="field">Bonne réponse<span class="ef-amount"><button type="button" data-do="ef-sign" aria-label="Changer le signe">±</button>${efInput("ef-good", efShow(data.value), "Bonne réponse", { max: 16, hint: "330", mode: "decimal" })}</span></label>
      <label class="field">Unité${efInput("ef-unit", data.unit, "Unité", { max: 16, hint: "m, kg…", next: false })}</label></div>
    <div class="ef-band" aria-hidden="true">${efBand(kindForms.estimate.seal(data))}</div>
    <details class="ef-more" ${data.auto ? "" : "open"}><summary>Régler le curseur moi-même${icon("down", 17)}</summary>
      <div class="ef-pair">${field("min", "Début", "0")}${field("max", "Fin", "800")}</div>
      <div class="ef-pair">${field("margin", "Écart accepté", "30")}${field("step", "Pas du curseur", "5")}</div>
      <button type="button" class="ef-add" data-do="ef-scale">${icon("back", 16)}<span>Calculer à ma place</span></button>
    </details>`;
  },
  read(form, q) {
    const next = { value: efOne(form, "ef-good"), unit: efOne(form, "ef-unit"), auto: q.data.auto };
    for (const key of efScaleKeys) next[key] = efOne(form, "ef-" + key);
    if (next.auto && efScaleKeys.some((key) => next[key] !== efShow(q.data[key]))) next.auto = false;
    if (next.auto) efRescale(next);
    return next;
  },
  live(form, q) {
    $(".ef-band", form).innerHTML = efBand(kindForms.estimate.seal(q.data));
    if (q.data.auto) for (const key of efScaleKeys) $(`[name="ef-${key}"]`, form).value = efShow(q.data[key]);
  },
  seal: (data) => ({
    min: efNumber(data.min),
    max: efNumber(data.max),
    step: efNumber(data.step),
    value: efNumber(data.value),
    margin: efNumber(data.margin),
    unit: efLine(data.unit),
  }),
  trouble({ min, max, step, value, margin }) {
    if (!Number.isFinite(value)) return "Écris la bonne réponse en chiffres.";
    if (Number(value.toFixed(3)) !== value)
      return "Arrondis la réponse\u00a0: trois chiffres après la virgule au maximum.";
    if (![min, max, step, margin].every(Number.isFinite)) return "Un réglage du curseur n’est pas un nombre.";
    if (min >= max) return "Le début du curseur doit être plus petit que la fin.";
    if (value < min || value > max) return "La bonne réponse est en dehors du curseur.";
    if (step < 0.001 || (max - min) / step > 20000) return "Le pas du curseur est trop petit.";
    if ((max - min) / step < 10) return "Le pas du curseur est trop grand\u00a0: il faut au moins dix positions.";
    if (margin < 0) return "L’écart accepté ne peut pas être négatif.";
    if (margin > (max - min) * 0.3) return "L’écart accepté est trop grand\u00a0: ce serait gagné d’avance.";
    const nearest = Math.min(max, min + Math.round((value - min) / step) * step);
    return Math.abs(nearest - value) > 1e-6 ? "Le curseur saute par-dessus la bonne réponse\u00a0: change le pas." : "";
  },
  good({ min, max, value, margin, unit }) {
    const range = margin
      ? `Accepté de ${efAmount(Math.max(min, value - margin), unit)} à ${efAmount(Math.min(max, value + margin), unit)}`
      : `Accepté\u00a0: ${efAmount(value, unit)} exactement`;
    return Math.abs((min + max) / 2 - value) <= margin
      ? `${range}. Trop facile\u00a0: le curseur démarre juste dessus, change le début ou la fin.`
      : range;
  },
};
function efRescale(data) {
  const value = efNumber(data.value),
    scale = Number.isFinite(value) ? efScale(value, data.unit) : {};
  for (const key of efScaleKeys) data[key] = efShow(scale[key]);
  data.auto = true;
}

/* ---- Le compte est bon : chercher une solution avant le joueur ---- */
// Les groupes de quatre nombres au plus sont énumérés. Au-delà, on part du total et on cherche à l’envers :
// c’est immédiat, même sur un vieux téléphone.
function efSolve(numbers, target) {
  const all = (1 << numbers.length) - 1,
    reach = new Map(),
    size = (mask) => numbers.filter((_, i) => mask & (1 << i)).length,
    masks = Array.from({ length: all }, (_, i) => i + 1).sort((a, b) => size(a) - size(b));
  const halves = function* (mask) {
    for (let left = (mask - 1) & mask; left; left = (left - 1) & mask)
      if (size(left) <= size(mask ^ left)) yield [left, mask ^ left];
  };
  const line = (a, sign, b) => {
    const [high, low] = a < b ? [b, a] : [a, b];
    return `${high} ${sign} ${low} = ${sign === "+" ? high + low : sign === "×" ? high * low : sign === "−" ? high - low : high / low}`;
  };
  const write = (mask, value) => {
    const how = reach.get(mask).get(value);
    return how ? [...write(how[0], how[1]), ...write(how[3], how[4]), line(how[1], how[2], how[4])] : [];
  };
  function seek(mask, wanted) {
    if (reach.has(mask)) return reach.get(mask).has(wanted) ? write(mask, wanted) : null;
    for (const [left, right] of halves(mask))
      for (const a of reach.get(left).keys())
        for (const [b, sign] of [
          [wanted - a, "+"],
          [wanted / a, "×"],
          [a - wanted, "−"],
          [a + wanted, "−"],
          [a / wanted, "÷"],
          [a * wanted, "÷"],
        ]) {
          if (b <= 0 || !Number.isInteger(b)) continue;
          const rest = seek(right, b);
          if (rest) return [...write(left, a), ...rest, line(a, sign, b)];
        }
    return null;
  }
  for (const mask of masks.filter((m) => size(m) <= 4)) {
    const own = new Map();
    if (size(mask) === 1) own.set(numbers[Math.log2(mask)], null);
    else
      for (const [left, right] of halves(mask))
        for (const a of reach.get(left).keys())
          for (const b of reach.get(right).keys())
            for (const [value, sign] of [
              [a + b, "+"],
              [a * b, "×"],
              [Math.abs(a - b), "−"],
              [Math.max(a, b) / Math.min(a, b), "÷"],
            ])
              if (value > 0 && Number.isInteger(value) && !own.has(value)) own.set(value, [left, a, sign, right, b]);
    reach.set(mask, own);
  }
  for (const mask of masks) {
    const steps = seek(mask, target);
    if (steps) return steps;
  }
  return null;
}
// Un tirage à l’ancienne : des petits nombres, un ou deux grands, et un total que l’on sait atteindre.
function efDeal(size) {
  for (let i = 0; i < 400; i++) {
    const big = shuffle([25, 50, 75, 100]).slice(0, size > 4 ? 2 : 1),
      small = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).slice(0, size - big.length),
      numbers = shuffle([...big, ...small]);
    let pool = numbers.slice();
    while (pool.length > 1) {
      const [a, b, ...rest] = shuffle(pool);
      pool = [shuffle([a + b, Math.abs(a - b), a * b])[0] || a, ...rest];
    }
    const target = pool[0];
    if (target < 20 || target > 999 || numbers.includes(target)) continue;
    // Deux calculs suffisent ? C’est trop facile : on retire.
    if (efSolve(numbers, target).length > 2) return { numbers, target };
  }
  return { numbers: [25, 50, 3, 4, 7, 8].slice(0, size), target: 83 };
}
kindForms.count = {
  brief: "Atteindre un total avec des calculs.",
  ask(data) {
    const target = efNumber(data.target);
    return Number.isInteger(target) && target > 0
      ? `Fais ${fmt.format(target)} avec ces nombres.`
      : "Le compte est bon\u00a0?";
  },
  help: "Quatre à six nombres de 1 à 100, et le total à trouver. Chaque nombre sert une seule fois.",
  blank() {
    const { numbers, target } = efDeal(5);
    return { numbers: [...numbers, ""], target };
  },
  fields: ({
    data,
  }) => `<div class="ef-numbers" role="group" aria-label="Nombres">${Array.from({ length: 6 }, (_, i) => efInput("ef-n", efShow(data.numbers[i]), `Nombre ${i + 1}${i > 3 ? ", facultatif" : ""}`, { max: 3, hint: i > 3 ? "+" : "", mode: "numeric" })).join("")}</div>
    <div class="ef-goal"><label class="field">Total à trouver${efInput("ef-target", efShow(data.target), "Total à trouver", { max: 4, hint: "Ex. : 120", mode: "numeric", next: false })}</label>
    <button type="button" class="ef-add" data-do="ef-deal">${icon("dice", 20)}<span>Tirer au sort</span></button></div>`,
  read: (form) => ({ numbers: efAll(form, "ef-n"), target: efOne(form, "ef-target") }),
  seal: (data) => ({
    numbers: data.numbers.filter((v) => efShow(v).trim()).map(efNumber),
    target: efNumber(data.target),
  }),
  trouble({ numbers, target }) {
    if (numbers.length < 4) return "Écris au moins quatre nombres.";
    if (numbers.some((n) => !Number.isInteger(n) || n < 1 || n > 100))
      return "Chaque nombre va de 1 à 100, sans virgule.";
    if (!Number.isInteger(target) || target < 1 || target > 9999) return "Écris le total à trouver, de 1 à 9999.";
    if (numbers.includes(target)) return "Le total est déjà dans les nombres\u00a0: c’est trop facile.";
    return efAnswer(numbers, target) ? "" : "Aucune solution exacte avec ces nombres. Change un nombre ou le total.";
  },
  good: ({ numbers, target }) => `Une solution\u00a0: ${efAnswer(numbers, target).join(", puis ")}`,
};
// La même recherche sert deux fois de suite : on garde la dernière.
let efLast = null;
function efAnswer(numbers, target) {
  const key = numbers.join() + "=" + target;
  if (efLast?.key !== key) efLast = { key, steps: efSolve(numbers, target) };
  return efLast.steps;
}

/* ---- Images ---- */
const efPictureOptions = {
  ...efOptions({ min: 2, max: 4, start: 4, mark: "Bonne réponse" }),
  good: ({ options, right }) => `Bonne réponse\u00a0: « ${options[right]} »`,
};
kindForms.mystery = {
  brief: "L’image se dévoile peu à peu.",
  ask: () => "Que vois-tu sur l’image\u00a0?",
  sample: "Ex. : Quel monument se cache ici ?",
  help: "Choisis comment la photo se cache, puis écris les réponses et coche la bonne.",
  picture: true,
  ...efPictureOptions,
  blank: (q) => ({ ...efPictureOptions.blank(q), veil: "pixels" }),
  fields: (q) =>
    efChoices(
      "ef-veil",
      q.data.veil,
      "Comment l’image se cache",
      [
        ["pixels", "Gros pixels", "", icon("efPixels", 24)],
        ["zoom", "Gros plan", "", icon("efZoom", 24)],
        ["shadow", "Ombre", "", icon("efShadow", 24)],
        ["strips", "Bandes", "", icon("efStrips", 24)],
      ],
      "four",
    ) + efPictureOptions.fields(q),
  read: (form) => ({ ...efPictureOptions.read(form), veil: efChosen(form, "ef-veil") || "pixels" }),
  seal: (data) => ({ ...efPictureOptions.seal(data), veil: data.veil }),
};
kindForms.scratch = {
  brief: "Gratter le moins possible, puis répondre.",
  ask: () => "Que cache la carte à gratter\u00a0?",
  help: "Écris deux à quatre réponses et coche la bonne. Moins le joueur gratte, plus il gagne.",
  picture: true,
  ...efPictureOptions,
};
const efMesh = (n) =>
  `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 3h18v18H3z${Array.from({ length: n - 1 }, (_, i) => `M${3 + (18 * (i + 1)) / n} 3v18M3 ${3 + (18 * (i + 1)) / n}h18`).join("")}"/></svg>`;
kindForms.puzzle = {
  brief: "Remettre les morceaux à leur place.",
  ask: () => "Remets l’image en ordre.",
  help: "Une photo nette, avec des détails partout, donne le plus beau puzzle.",
  picture: true,
  draws: true,
  blank: () => ({ size: 3 }),
  fields: ({ data }) =>
    efChoices(
      "ef-size",
      data.size,
      "Nombre de morceaux",
      [
        [2, "4 morceaux", "Facile", efMesh(2)],
        [3, "9 morceaux", "Moyen", efMesh(3)],
        [4, "16 morceaux", "Difficile", efMesh(4)],
      ],
      "three",
    ),
  read: (form) => ({ size: Number(efChosen(form, "ef-size") || 3) }),
};
kindForms.differ = {
  brief: "Comparer l’image et sa copie modifiée.",
  ask: ({ count }) => `Trouve les ${count} différences.`,
  help: "Le jeu cache les différences dans une copie de ta photo. Prends une photo claire et détaillée.",
  picture: true,
  draws: true,
  blank: () => ({ count: 4 }),
  fields: ({ data }) =>
    efChoices(
      "ef-count",
      data.count,
      "Nombre de différences",
      [3, 4, 5].map((n) => [n, String(n), "différences"]),
      "three big",
    ),
  read: (form) => ({ count: Number(efChosen(form, "ef-count") || 4) }),
};

/* ---- Réflexes et mémoire ---- */
const efBars = (n) =>
  `<span class="ef-bars">${[1, 2, 3].map((i) => `<u class="${i <= n ? "on" : ""}"></u>`).join("")}</span>`;
const efLevel = (brief, ask, help) => ({
  brief,
  ask: () => ask,
  help,
  draws: true,
  blank: () => ({ level: 2 }),
  fields: ({ data }) =>
    efChoices(
      "ef-level",
      data.level,
      "Difficulté",
      ["Facile", "Moyen", "Difficile"].map((name, i) => [i + 1, name, "", efBars(i + 1)]),
      "three",
    ),
  read: (form) => ({ level: Number(efChosen(form, "ef-level") || 2) }),
});
kindForms.crowd = efLevel(
  "Trouver Pibo au milieu de la foule.",
  "Où est Pibo\u00a0?",
  "Le jeu dessine la foule. Plus c’est difficile, plus il y a de monde et de sosies.",
);
kindForms.cards = {
  brief: "Retourner les cartes deux par deux.",
  ask: () => "Retrouve toutes les paires.",
  help: "Les cartes se montrent un instant, puis se retournent. Les erreurs sont limitées.",
  draws: true,
  blank: () => ({ pairs: 6 }),
  fields: ({ data }) =>
    efChoices(
      "ef-pairs",
      data.pairs,
      "Nombre de cartes",
      [4, 6, 8].map((n) => [n, String(n * 2), "cartes"]),
      "three big",
    ),
  read: (form) => ({ pairs: Number(efChosen(form, "ef-pairs") || 6) }),
};
const efHorses = efLevel(
  "Compter les chevaux qui passent.",
  "",
  "Ils passent une seule fois, avec des moutons et des chiens. Choisis les chevaux à compter.",
);
const efHerds = { all: "chevaux", white: "chevaux blancs", brown: "chevaux bruns", black: "chevaux noirs" };
kindForms.gallop = {
  ...efHorses,
  ask: ({ what }) => `Combien de ${efHerds[what || "all"]} sont passés\u00a0?`,
  blank: () => ({ level: 2, what: "all" }),
  fields: (q) =>
    `${efHorses.fields(q)}<h4>À compter</h4>${efChoices(
      "ef-herd",
      q.data.what || "all",
      "Chevaux à compter",
      [
        ["all", "Tous"],
        ["white", "Blancs"],
        ["brown", "Bruns"],
        ["black", "Noirs"],
      ],
      "four low",
    )}`,
  read: (form) => ({ ...efHorses.read(form), what: efChosen(form, "ef-herd") || "all" }),
};
kindForms.melody = {
  brief: "Écouter les cloches, puis les rejouer.",
  ask: () => "Répète la suite de cloches.",
  help: "La suite s’allonge à chaque réussite. Une fausse note et c’est perdu.",
  draws: true,
  blank: () => ({ length: 5 }),
  fields: ({ data }) => `<h4>Longueur de la suite</h4>${efStep("bells", data.length)}`,
  read: (form) => ({ length: Number(efOne(form, "bells")) }),
};
kindForms.rhythm = efLevel(
  "Refaire le rythme de Pibo au tambour.",
  "Écoute Pibo, puis tape le même rythme.",
  "Pibo joue un rythme, le joueur le refait. En difficile, les repères disparaissent.",
);
kindForms.maze = efLevel(
  "Mener Pibo jusqu’au château.",
  "Mène Pibo au château.",
  "Le jeu dessine le labyrinthe. En difficile, il fait nuit et Pibo n’a qu’une lanterne.",
);
kindForms.archer = efLevel(
  "Toucher la cible malgré le vent.",
  "Touche la cible avec deux flèches sur trois.",
  "Trois flèches, deux dans la cible pour gagner. Plus c’est difficile, plus le vent souffle.",
);

/* ---- Le formulaire dans l’éditeur ---- */
const baseBriefs = {
  choice: "Deux à quatre choix, une bonne réponse.",
  text: "Le joueur écrit sa réponse au clavier.",
  order: "Remettre deux à quatre éléments dans l’ordre.",
  zone: "Toucher le bon endroit sur une photo.",
  draw: "Dessiner, puis comparer au modèle.",
};
const kindForm = (id) => (Object.hasOwn(kindForms, id) ? kindForms[id] : null);
const kindBrief = (id) => kindForm(id)?.brief || (Object.hasOwn(baseBriefs, id) ? baseBriefs[id] : "");
const kindIcon = (spec, size) => icon(spec && glyphs[spec.glyph] ? spec.glyph : "pad", size);
// Données prêtes à jouer, et ce qui manque encore.
function kindReady(q) {
  const form = kindForm(q.kind),
    spec = kinds[q.kind];
  if (!form || !spec) return { problem: "Ce type de question est indisponible ici. Recharge la page." };
  const data = form.seal ? form.seal(q.data) : { ...q.data };
  let problem = form.trouble?.(data) || "";
  if (!problem && form.picture && !isPhoto(q.media))
    problem = "Choisis une photo\u00a0: ce type de question en a besoin.";
  if (!problem)
    try {
      problem = spec.check?.({ ...emptyAsk, ...q, text: q.text.trim() || "?", data }) || "";
    } catch {
      /* Le serveur contrôle encore les données à l’enregistrement. */
    }
  return { data, problem };
}
function kindFields(q) {
  const form = kindForm(q.kind);
  if (!form) return '<p class="note">Ce type de question est indisponible ici. Recharge la page pour le modifier.</p>';
  return `<section class="ef" id="kind-form" data-kind="${q.kind}" data-play>
    <p class="note">${esc(unbroken(form.help))}</p>${form.fields(q)}
    ${form.draws ? `<label class="ef-same" ${q.data.code == null ? "" : "hidden"}><input type="checkbox" name="ef-seed" ${q.seed === undefined ? "" : "checked"}><span><strong>Même tirage à chaque partie</strong><small>Sinon, le jeu change à chaque fois.</small></span><b aria-hidden="true"></b></label>` : ""}
    <p class="ef-state"></p></section>`;
}
// Appelé par l’éditeur après chaque affichage.
let efTimer;
function mountKind(q) {
  const form = $("#kind-form", modal);
  if (!form) return;
  form.onkeydown = (e) => {
    // Entrée passe au champ suivant, puis ajoute une ligne. Jamais de publication par accident.
    if (e.key !== "Enter" || e.isComposing || !e.target.matches("input")) return;
    e.preventDefault();
    const list = $$("input:not([type=hidden], [type=radio], [type=checkbox]), textarea", form).filter(
        (el) => el.offsetParent,
      ),
      box = e.target.closest(".ef-box") || form,
      add = $('[data-do="ef-add"]:not([data-list="boxes"])', box),
      rows = $(".ef-rows", box),
      last = rows && $$("input:not([type=radio], [type=checkbox])", rows).at(-1) === e.target;
    if (last && add && !add.disabled && e.target.value.trim()) add.click();
    else if (list.indexOf(e.target) < list.length - 1) list[list.indexOf(e.target) + 1].focus();
    else e.target.blur();
  };
  kindState(q);
}
// Dit en direct ce qu’il reste à remplir.
function kindState(q) {
  clearTimeout(efTimer);
  const line = $("#kind-form .ef-state", modal);
  if (!line) return;
  const { data, problem: missing } = kindReady(q),
    problem = missing || (q.text.trim() ? "" : "Écris ta question, juste au-dessus.");
  line.classList.toggle("ok", !problem);
  line.innerHTML = `${icon(problem ? "info" : "tick", 17)}<span>${esc(unbroken(problem || kindForm(q.kind).good?.(data) || "Question prête"))}</span>`;
}
function syncKind(q) {
  const form = $("#kind-form", modal),
    spec = kindForm(q.kind);
  if (!form || !spec) return;
  const before = spec.ask?.(q.data);
  q.data = spec.read(form, q);
  if (spec.draws) {
    if (!$('[name="ef-seed"]', form).checked) delete q.seed;
    else q.seed ??= crypto.getRandomValues(new Uint32Array(1))[0];
  }
  // La question proposée suit le réglage, tant que le créateur ne l’a pas réécrite.
  const after = spec.ask?.(q.data);
  if (before && before !== after && q.text === before) {
    q.text = after;
    $('[name="text"]', modal).value = after;
  }
}
function liveKind(q) {
  const form = $("#kind-form", modal);
  if (!form) return;
  kindForm(q.kind)?.live?.(form, q);
  const shown = $("#error", form);
  if (shown) shown.textContent = "";
  clearTimeout(efTimer);
  efTimer = setTimeout(() => {
    if (draft?.questions[qIndex] === q) kindState(q);
  }, 260);
}
function redrawKind(q, focus) {
  const old = $("#kind-form", modal),
    shown = $("#error", old);
  if (shown) {
    shown.textContent = "";
    old.after(shown);
  }
  old.outerHTML = kindFields(q);
  const form = $("#kind-form", modal);
  form.classList.add("steady");
  mountKind(q);
  if (focus) $(focus, form)?.focus({ preventScroll: focus[0] === "." });
}
// Ce qui a été rempli dans un type est gardé : on peut en changer, puis revenir.
function switchKind(q, id) {
  if (q.kind === id) return;
  const next = kindForm(id),
    asked = kindForm(q.kind)?.ask?.(q.data),
    fresh = next?.blank(q);
  q.stash = { ...q.stash };
  if (q.data) q.stash[q.kind] = { data: q.data, seed: q.seed };
  q.kind = id;
  delete q.data;
  delete q.seed;
  if (!next) {
    if (asked && q.text === asked) q.text = "";
    return;
  }
  const kept = q.stash[id];
  q.data = kept ? kept.data : fresh;
  if (kept?.seed !== undefined) q.seed = kept.seed;
  if (!q.text.trim() || q.text === asked) q.text = next.ask?.(q.data) || "";
}
function kindFormAction(action, btn) {
  const q = draft.questions[qIndex],
    form = kindForm(q.kind),
    list = btn.dataset.list || "";
  switch (action) {
    case "pick-kind":
      kindSheet(q);
      return true;
    case "close-kinds":
      $(".kind-sheet", modal)?.close();
      return true;
    case "kind-jump":
      sheetJump(Number(btn.dataset.n));
      return true;
    case "kind-sample":
      working(() => kindSample(q.kind));
      return true;
  }
  if (!action.startsWith("ef-") || !form) return false;
  dirty = true;
  if (action === "ef-add") {
    form.add(q.data, list);
    const box = list === "boxes" ? q.data.boxes.length - 1 : list;
    redrawKind(
      q,
      list
        ? `[data-box="${box}"] ${list === "boxes" ? "input" : ".ef-rows > :last-child input"}`
        : "[class~=ef-rows] > :last-child input:not([type=radio], [type=checkbox])",
    );
  } else if (action === "ef-cut") {
    form.cut(q.data, Number(btn.dataset.i), list);
    redrawKind(q, ".ef-add");
  } else if (action === "ef-word") {
    efHole(q, Number(btn.dataset.a), Number(btn.dataset.b));
    liveKind(q);
  } else if (action === "ef-deal") {
    const size = Math.max(4, q.data.numbers.filter((v) => efShow(v).trim()).length),
      old = form.ask(q.data),
      { numbers, target } = efDeal(Math.min(6, size));
    q.data = { numbers: Array.from({ length: 6 }, (_, i) => numbers[i] ?? ""), target };
    if (q.text === old || !q.text.trim()) $('[name="text"]', modal).value = q.text = form.ask(q.data);
    redrawKind(q, '.ef-add[data-do="ef-deal"]');
  } else if (action === "ef-scale") {
    efRescale(q.data);
    redrawKind(q);
  } else {
    if (action === "ef-sign") {
      const input = $("input", btn.parentElement),
        v = input.value.trim();
      input.value = /^[-−]/.test(v) ? v.slice(1) : "-" + v;
      input.focus();
    } else efStepMove(btn, action === "ef-less" ? -1 : 1);
    syncKind(q);
    liveKind(q);
  }
  return true;
}
// Un exemple tout prêt, joué comme un aperçu : on revient ensuite à la question en cours.
async function kindSample(id) {
  const rand = seeded(Math.floor(Math.random() * 4294967296)),
    q = { ...emptyAsk, kind: id, seed: Math.floor(rand() * 4294967296), ...kinds[id].demo(rand) };
  start({
    title: "Exemple · " + kinds[id].name,
    art: draft.art,
    preview: true,
    position: modal.scrollTop,
    questions: await dress([q]),
  });
}

/* ---- Le sélecteur de type ---- */
function kindButton(q) {
  const spec = kinds[q.kind];
  return `<div class="kind-now"><button type="button" class="kind-pick" data-do="pick-kind" aria-haspopup="dialog">
    <i>${kindIcon(spec, 30)}</i><span><small>Type de question</small><strong>${spec?.name || "Type inconnu"}</strong><em>${unbroken(kindBrief(q.kind))}</em></span>${icon("down", 20)}</button>
    ${spec?.demo ? `<button type="button" class="kind-try" data-do="kind-sample">${icon("play", 14)}Voir un exemple</button>` : ""}</div>`;
}
function kindSheet(q) {
  const open = kindList().filter((k) => k.base || kindForm(k.id)),
    groups = kindGroups.filter((g) => open.some((k) => k.group === g)),
    sheet = document.createElement("dialog");
  sheet.className = "kind-sheet";
  sheet.setAttribute("aria-labelledby", "sheet-title");
  sheet.innerHTML = `<div class="ks-top"><h2 id="sheet-title">Type de question</h2>${circle("close-kinds", "cross", "Fermer")}</div>
    <div class="ks-tabs" role="group" aria-label="Groupes">${groups.map((g, i) => `<button type="button" data-do="kind-jump" data-n="${i}" aria-current="${!i}">${g}</button>`).join("")}</div>
    <div class="ks-list">${groups
      .map(
        (g) =>
          `<section aria-label="${g}"><h3>${g}</h3><div>${open
            .filter((k) => k.group === g)
            .map(
              (k) =>
                `<button type="button" data-do="type" data-value="${k.id}" aria-pressed="${k.id === q.kind}"><i>${kindIcon(k, 26)}</i><span><strong>${k.name}</strong><small>${unbroken(kindBrief(k.id))}</small></span></button>`,
            )
            .join("")}</div></section>`,
      )
      .join("")}</div>`;
  sheet.onclose = () => sheet.remove();
  sheet.onclick = (e) => {
    const r = sheet.getBoundingClientRect();
    if (e.target === sheet && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom))
      sheet.close();
  };
  modal.append(sheet);
  sheet.showModal();
  const list = $(".ks-list", sheet),
    now = $('[aria-pressed="true"]', list);
  if (now) {
    // Le titre du groupe reste visible quand le type choisi tient en dessous.
    const from = now.closest("section").offsetTop,
      whole = now.offsetTop + now.offsetHeight - from <= list.clientHeight + 24;
    list.scrollTop = whole ? from : now.offsetTop - list.clientHeight / 2 + now.offsetHeight / 2;
    now.focus({ preventScroll: true });
  }
  let waiting = false;
  list.onscroll = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      sheetTabs(sheet);
    });
  };
  sheetTabs(sheet);
}
// L’onglet allumé est celui du groupe que l’on voit en haut de la liste.
function sheetTabs(sheet) {
  const list = $(".ks-list", sheet),
    tabs = $$(".ks-tabs button", sheet),
    end = list.scrollTop + list.clientHeight >= list.scrollHeight - 4,
    seen = $$("section", list).filter((s) => s.offsetTop <= list.scrollTop + 60).length - 1,
    n = end && list.scrollTop > 0 ? tabs.length - 1 : Math.max(0, seen);
  if (tabs[n].getAttribute("aria-current") === "true" && sheet.dataset.tab === String(n)) return;
  sheet.dataset.tab = n;
  tabs.forEach((tab, i) => tab.setAttribute("aria-current", String(i === n)));
  const row = tabs[n].parentElement;
  row.scrollTo({
    left: tabs[n].offsetLeft - (row.clientWidth - tabs[n].offsetWidth) / 2,
    behavior: motion.matches ? "instant" : "smooth",
  });
}
function sheetJump(n) {
  const list = $(".kind-sheet .ks-list", modal),
    section = list && $$("section", list)[n];
  if (section) list.scrollTo({ top: section.offsetTop, behavior: motion.matches ? "instant" : "smooth" });
}
