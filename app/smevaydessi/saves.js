// Une sauvegarde de joueur contient des statistiques et les réglages locaux.
// Ne jamais sérialiser run, draft, les tickets d’accès ou les réponses.
const archiveKey = "avant-import";
const archiveId = "smevaydessi.solo.backup";
let stagedSave = null,
  transferId = 0;
function mustFit(ok) {
  if (!ok) throw new Error("Sauvegarde incomplète ou incompatible. Tes données restent intactes.");
}
function wholeNumber(value, high = Number.MAX_SAFE_INTEGER, low = 0) {
  mustFit(Number.isSafeInteger(value) && value >= low && value <= high);
  return value;
}
function checkProfile(raw) {
  mustFit(raw?.schema === 1);
  const p = freshPeepo();
  for (const key of Object.keys(p)) {
    if (typeof p[key] === "number" && !["medal", "uniform", "costume"].includes(key))
      p[key] = wholeNumber(["faithful", "endless"].includes(key) ? (raw[key] ?? 0) : raw[key], 1e13);
  }
  mustFit(p.correct <= p.attempts && p.perfect <= p.games && p.days <= p.longestDays);
  mustFit(
    Array.isArray(raw.kinds) &&
      raw.kinds.length <= 60 &&
      raw.kinds.every((k) => typeof k === "string" && k.length <= 12),
  );
  p.kinds = Array.from(new Set(raw.kinds)).filter((k) => Object.hasOwn(kinds, k));
  if (raw.victories !== undefined) {
    mustFit(
      Array.isArray(raw.victories) &&
        raw.victories.length <= trials.length &&
        raw.victories.every((id) => trials.some((item) => item[0] === id)),
    );
    p.victories = [...new Set(raw.victories)];
  }
  // Absents des sauvegardes d’avant les collections.
  if (raw.relics != null) {
    mustFit(Array.isArray(raw.relics) && raw.relics.length <= 6);
    p.relics = [...new Set(raw.relics.map((n) => wholeNumber(n, 5)))];
  }
  if (raw.stars != null) {
    mustFit(Array.isArray(raw.stars) && raw.stars.length <= 40);
    p.stars = raw.stars.map((n) => wholeNumber(n ?? 0, 3));
  }
  if (raw.trunk != null) {
    mustFit(Array.isArray(raw.trunk) && raw.trunk.length <= 80);
    p.trunk = [...new Set(raw.trunk.map((n) => wholeNumber(n, 79)))];
  }
  p.costume = raw.costume === undefined || !p.trunk.includes(raw.costume) ? -1 : raw.costume;
  if (raw.jour != null) {
    const { day, marks, streak } = raw.jour;
    mustFit(Array.isArray(marks) && marks.length === 8 && marks.every((v) => typeof v === "boolean"));
    p.jour = { day: wholeNumber(day, 1e6), marks: marks.slice(), streak: wholeNumber(streak, 1e6, 1) };
  }
  mustFit(Array.isArray(raw.dates) && raw.dates.length <= 7 && raw.daily);
  p.dates = raw.dates.map((n) => wholeNumber(n, 1e6));
  for (const k of Object.keys(p.daily)) p.daily[k] = wholeNumber(raw.daily[k], 1e9);
  p.uniform = wholeNumber(raw.uniform, evolution(p).level - 1, -1);
  p.medal = wholeNumber(raw.medal, awardList.length - 1, -1);
  mustFit(p.medal === -1 || awardList[p.medal][3](p));
  return p;
}
function checkFile(raw) {
  mustFit(raw?.app === archiveId && raw.version === 1);
  const profile = checkProfile(raw.profile);
  const savedAt = wholeNumber(raw.savedAt, 8640000000000000);
  const uuid = (v) => typeof v === "string" && /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(v);
  mustFit(
    Array.isArray(raw.scores) &&
      raw.scores.length <= 20 &&
      Array.isArray(raw.likes) &&
      raw.likes.length <= 5000 &&
      raw.likes.every(uuid),
  );
  const scores = raw.scores.map((r) => {
    mustFit(r && uuid(r.id) && typeof r.title === "string" && r.title.length <= 80 && (!r.version || uuid(r.version)));
    const count = wholeNumber(r.count, r.mode === "endless" ? 9999 : 30, 1);
    const rec = {
      id: r.id,
      title: r.title,
      art: wholeNumber(r.art, 5),
      date: wholeNumber(r.date, 8640000000000000),
      correct: wholeNumber(r.correct, count),
      count,
      total: wholeNumber(r.total, (r.mode === "combo" ? 5000 : 2250) * count),
      mode: modeInfo(r.mode).id,
    };
    for (const key of ["bank", "rival"])
      if (r[key] !== undefined) {
        mustFit(prefChoices[key].includes(r[key]));
        rec[key] = r[key];
      }
    if (r.version) rec.version = r.version;
    if (r.seconds !== undefined) rec.seconds = wholeNumber(r.seconds, 120, 1);
    if (r.lives !== undefined) rec.lives = wholeNumber(r.lives, 5, 1);
    return rec;
  });
  mustFit(raw.settings && typeof raw.audio === "boolean" && raw.palaceSky);
  const settings = { ...prefDefaults };
  for (const k of Object.keys(settings)) {
    if (!Object.hasOwn(raw.settings, k)) continue;
    const val = raw.settings[k];
    if (k === "mode") mustFit(modes.some((m) => m.id === val && !m.hidden));
    else if (typeof settings[k] === "boolean") mustFit(typeof val === "boolean");
    else mustFit(prefChoices[k]?.includes(val));
    settings[k] = val;
  }
  const { time, weather, flashes } = raw.palaceSky;
  mustFit(
    typeof time === "string" &&
      Object.hasOwn(timesOfDay, time) &&
      typeof weather === "string" &&
      Object.hasOwn(weathers, weather) &&
      typeof flashes === "boolean",
  );
  return {
    app: archiveId,
    version: 1,
    savedAt,
    profile,
    scores,
    likes: [...new Set(raw.likes)],
    settings,
    audio: raw.audio,
    palaceSky: { time, weather, flashes },
  };
}
function localSnapshot() {
  return checkFile({
    app: archiveId,
    version: 1,
    savedAt: Date.now(),
    profile: peepo,
    scores: records,
    likes,
    settings: preferences,
    audio: sound,
    palaceSky: climatePrefs(),
  });
}
function playerFile() {
  const file = localSnapshot();
  const blob = new Blob([JSON.stringify(file)], { type: "application/json" });
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.download = "Smevaydessi-" + new Date().toISOString().slice(0, 10) + ".json";
  a.href = url;
  modal.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  $("#pp-notice").textContent =
    "Garde le fichier .json dans Fichiers ou sur un autre appareil. Vérifie que le téléchargement est terminé.";
}
const backupRules = `<h3>Comment peux-tu perdre tes données ?</h3>
<p>Ton niveau, tes tenues, tes médailles, tes favoris et tes scores sont enregistrés dans ce navigateur sur cet appareil. La connexion à l’espace créateur ne les synchronise pas.</p>
<ul><li>Effacer les données du site, réinitialiser ton appareil ou supprimer le navigateur peut effacer ta progression. Le navigateur peut aussi libérer de l’espace.</li>
<li>En navigation privée, tes données peuvent disparaître dès la fermeture des onglets privés. Si le stockage est bloqué ou plein, les dernières parties peuvent ne pas être enregistrées.</li>
<li>Sur un autre appareil, profil ou navigateur, ou sur une autre adresse du site, tu retrouveras une progression différente. Reviens ici pour exporter la tienne.</li>
<li>Fermer la page avant les résultats fait perdre la partie en cours. Dans l’éditeur, le texte d’un quiz non enregistré reste sur cet appareil\u00a0: reprends-le dans «\u00a0Mes quiz\u00a0». Ses médias pas encore envoyés et son mot de passe sont à remettre.</li></ul>
<p>Exporte une copie après tes parties. Sans copie extérieure, les données locales effacées ne sont pas récupérables ici.</p>`;
function savePanel() {
  const prior = read(archiveKey, null);
  return `<section class="pp-data"><h3>Garder ma progression</h3>
  <p>Exporte tes statistiques, tenues, médailles, défis, favoris, réglages et tes 20 derniers résultats avec les titres des quiz.</p>
  <div class="pp-file-actions"><button class="btn primary" data-do="pp-export">${icon("download", 18)}Exporter</button>
  <button class="btn secondary" data-do="pp-file">${icon("upload", 18)}Importer</button>
  <input id="pp-json" type="file" accept=".json,application/json" hidden></div>
  <p id="pp-notice" role="status">${localIssue ? "Stockage indisponible. Exporte ta progression maintenant." : ""}</p>
  ${prior ? '<button class="minor" data-do="pp-undo">Revenir à la copie précédente</button>' : ""}
  <p>Le fichier ne contient ni mot de passe, ni question, ni réponse, ni média. Les quiz enregistrés et les brouillons du créateur restent sur le serveur.</p>
  <section class="pp-rules">${backupRules}</section></section>`;
}
function previewSave(raw) {
  const file = checkFile(raw),
    p = file.profile;
  stagedSave = file;
  openModal(
    `<h2 id="modal-title">Restaurer cette copie ?</h2>
  <p>${new Date(file.savedAt).toLocaleString("fr-FR")} · Niveau ${evolution(p).level} · ${fmt.format(p.xp)} XP · ${p.games} partie(s).</p>
  <p>Cette copie remplacera ta progression actuelle (${fmt.format(peepo.xp)} XP), tes favoris, tes scores et tes réglages sur ce navigateur. Une copie de retour sera gardée ici jusqu’à la prochaine restauration.</p>
  <p>${file.settings.cabaret ? "Cabaret activé. " : ""}${file.settings.snark ? "Répliques piquantes activées." : ""}</p>
  <p id="pp-notice" role="alert"></p>
  <div class="editor-buttons"><button class="btn secondary" data-do="pp-back">Annuler</button><button class="btn primary" data-do="pp-apply">Restaurer</button></div>`,
    "pp-confirm",
  );
}
modal.addEventListener("change", async (e) => {
  const input = e.target;
  if (input.id !== "pp-json" || !input.files[0]) return;
  const seq = ++transferId,
    file = input.files[0];
  input.value = "";
  try {
    mustFit(file.size > 0 && file.size <= 1024 * 1024);
    const payload = await file.text();
    if (seq !== transferId || !input.isConnected || !modal.open) return;
    previewSave(JSON.parse(payload));
  } catch {
    if (seq === transferId && input.isConnected)
      $("#pp-notice").textContent =
        "Fichier illisible ou incompatible. Choisis une sauvegarde JSON de Smevaydessi. Rien n’a été modifié.";
  }
});
function applyPlayerFile() {
  if (!stagedSave || !modal.classList.contains("pp-confirm")) return;
  const file = checkFile(stagedSave);
  const changes = {
    [archiveKey]: localSnapshot(),
    [profileKey]: file.profile,
    scores: file.scores,
    likes: file.likes,
    settings: file.settings,
    audio: file.audio,
    palaceSky: file.palaceSky,
  };
  const before = [];
  try {
    for (const [k, v] of Object.entries(changes)) {
      const key = prefix + k,
        prior = localStorage.getItem(key);
      localStorage.setItem(key, JSON.stringify(v));
      before.push([key, prior]);
    }
  } catch {
    for (const [key, value] of before.reverse()) {
      try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      } catch {}
    }
    throw new Error("Stockage indisponible ou plein. La restauration n’a pas abouti.");
  }
  peepo = file.profile;
  preferences = file.settings;
  records = file.scores;
  likes = file.likes;
  sound = file.audio;
  skyChoice = file.palaceSky;
  if (!sound) silenceWeather();
  localIssue = false;
  stagedSave = null;
  home();
  showPeepo("data");
  $("#pp-notice").textContent = "Progression restaurée sur cet appareil. Une copie de retour est disponible.";
}
function saveAction(a) {
  if (!["pp-file", "pp-export", "pp-undo", "pp-back", "pp-apply"].includes(a)) return false;
  try {
    if (a === "pp-export") playerFile();
    if (a === "pp-file") $("#pp-json").click();
    if (a === "pp-undo") previewSave(read(archiveKey, null));
    if (a === "pp-back") showPeepo("data");
    if (a === "pp-apply") applyPlayerFile();
  } catch (e) {
    const el = $("#pp-notice");
    if (el) el.textContent = e.message || "Opération impossible sur cet appareil.";
  }
  return true;
}
