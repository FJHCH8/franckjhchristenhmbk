// Les statistiques sont indépendantes de la liste des vingt derniers résultats.
// Seules les parties terminées sur un quiz publié rapportent de l’expérience.
const peepoOutfits = [
  {
    cost: 0,
    name: "Uniforme du colonel",
    color: "#c8db94",
    cloth: "#425837",
    shade: "#26341e",
    detail: "#d9ad55",
    seal: "Étoile",
  },
  {
    cost: 60,
    name: "Garde des jardins",
    color: "#79efbf",
    cloth: "#14846d",
    shade: "#084039",
    detail: "#ffdc87",
    seal: "Trèfle",
  },
  {
    cost: 200,
    name: "Tenue du parvis",
    color: "#ffa994",
    cloth: "#b63b40",
    shade: "#651b30",
    detail: "#ffcf62",
    seal: "Soleil",
  },
  {
    cost: 450,
    name: "Habit de cérémonie",
    color: "#8cbbff",
    cloth: "#2450b2",
    shade: "#122960",
    detail: "#ebd795",
    seal: "Écu",
  },
  {
    cost: 850,
    name: "Habit des miroirs",
    color: "#d5b3ff",
    cloth: "#7746b2",
    shade: "#351955",
    detail: "#e5eafa",
    seal: "Cristal",
  },
  {
    cost: 1500,
    name: "Grand habit royal",
    color: "#fdda83",
    cloth: "#273682",
    shade: "#131541",
    detail: "#ffca50",
    seal: "Couronne",
  },
];
const roomTitles = ["Château", "Jardins royaux", "Parvis", "Vestibule", "Galerie des glaces", "Salle du trône"];
const awardList = [
  ["En chemin", "Terminer une partie", "play", (p) => p.games >= 1],
  ["Dharuares", "Faire un sans-faute", "medal", (p) => p.perfect >= 1],
  ["Étincelle", "Réussir trois réponses de suite", "bolt", (p) => p.combo >= 3],
  ["Inarrêtable", "Atteindre une série de dix", "bolt", (p) => p.combo >= 10],
  ["À la seconde", "Réussir une question en moins de 5 s en Chrono", "clock", (p) => p.fast > 0],
  ["Dernier souffle", "Finir Survie avec une seule vie", "heart", (p) => p.lastLife > 0],
  ["Explorateur", "Réussir une zone sur image", "pin", (p) => p.kinds.includes("zone")],
  ["Calligraphe", "Réussir un dessin", "pen", (p) => p.kinds.includes("draw")],
  ["Polyvalent", "Réussir les cinq types classiques", "layers", (p) => baseKinds.every((k) => p.kinds.includes(k))],
  ["Fidèle au poste", "Jouer trois jours de suite", "history", (p) => p.longestDays >= 3],
  ["Centurion", "Donner cent bonnes réponses", "cup", (p) => p.correct >= 100],
  ["Couronne de Daste", "Atteindre le niveau six", "crown", (p) => p.xp >= 1500],
  ...trials.map(([mode, name, desc, glyph]) => [name, desc, glyph, (p) => p.victories.includes(mode)]),
  // Les médailles sont repérées par leur rang : toujours ajouter les nouvelles à la fin.
  ["Garde des sceaux", "Trouver les six sceaux cachés dans le château", "seal", (p) => p.relics.length >= 6],
  ["Rendez-vous royal", "Jouer le quiz du jour sept jours de suite", "calendar", (p) => p.faithful >= 7],
  ["Constellation", "Gagner quinze étoiles dans les collections", "star", (p) => totalStars(p) >= 15],
  ["Touche-à-tout", "Réussir douze types de questions différents", "pad", (p) => p.kinds.length >= 12],
  ["Maître des jeux", "Réussir tous les types de questions", "crown", (p) => p.kinds.length >= kindList().length],
  ["Vingt-cinq sans fin", "Donner 25 bonnes réponses dans une partie Sans fin", "endless", (p) => p.endless >= 25],
  ["Centenaire", "Donner 100 bonnes réponses dans une partie Sans fin", "endless", (p) => p.endless >= 100],
  [
    "Malle pleine",
    "Trouver tous les costumes de la malle de Peepo",
    "cup",
    (p) => p.trunk.length >= costumeList.length,
  ],
];
glyphs.crown = '<path d="M4 17 2 6l6 5 4-8 4 8 6-5-2 11H4Zm1 4h14"/>';
glyphs.download = '<path d="M12 3v12m-5-5 5 5 5-5M4 15v6h16v-6"/>';
glyphs.upload = '<path d="M12 16V4M7 9l5-5 5 5M4 15v6h16v-6"/>';
glyphs.flame = '<path d="M12 22c5 0 8-4 8-8 0-5-3-7-5-9 0 3-1 4-2 5 0-4-3-7-5-8 1 5-4 8-4 12 0 4 3 8 8 8Z"/>';
const profileKey = "peepo-v1";
const todayNumber = (date = new Date()) =>
  Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
const emptyDay = (day) => ({ day, games: 0, wins: 0, combo: 0, perfect: 0, chrono: 0, survival: 0 });
function freshPeepo() {
  return {
    schema: 1,
    xp: 0,
    games: 0,
    attempts: 0,
    correct: 0,
    perfect: 0,
    seconds: 0,
    combo: 0,
    fast: 0,
    points: 0,
    lastLife: 0,
    quests: 0,
    faithful: 0,
    endless: 0,
    trunk: [],
    costume: -1,
    kinds: [],
    victories: [],
    relics: [],
    stars: [],
    jour: null,
    days: 0,
    longestDays: 0,
    dates: [],
    daily: emptyDay(todayNumber()),
    uniform: -1,
    medal: -1,
  };
}
function evolution(p) {
  const level = peepoOutfits.filter((o) => p.xp >= o.cost).length;
  const max = level === peepoOutfits.length;
  const stars = max ? Math.floor((p.xp - peepoOutfits[level - 1].cost) / 500) : 0;
  const base = peepoOutfits[level - 1].cost + stars * 500;
  const target = max ? base + 500 : peepoOutfits[level].cost;
  return {
    level,
    stars,
    target,
    max,
    progress: (100 * (p.xp - base)) / (target - base),
    gear: p.uniform < 0 ? level - 1 : p.uniform,
  };
}
function unlockedAwards(p) {
  return awardList.map((a, i) => (a[3](p) ? i : -1)).filter((i) => i >= 0);
}
function playedDays(p, day = todayNumber()) {
  const last = p.dates.at(-1);
  return last === day || last === day - 1 ? p.days : 0;
}
function markDay(p, day) {
  const last = p.dates.at(-1);
  if (last === day) return;
  p.days = last === day - 1 ? p.days + 1 : 1;
  p.longestDays = Math.max(p.longestDays, p.days);
  p.dates = [...p.dates.filter((n) => n < day && n >= day - 6), day];
}
function missions(day) {
  const third = [
    ["combo", 3, "Réussir trois réponses de suite"],
    ["chrono", 1, "Terminer une partie en Chrono"],
    ["perfect", 1, "Réussir un sans-faute"],
    ["survival", 1, "Jouer une partie en Survie"],
  ][day % 4];
  return [
    ["games", 1, "Terminer une partie", 15],
    ["wins", 5, "Donner cinq bonnes réponses", 20],
    [...third, 30],
  ];
}
function migratePeepo() {
  const p = freshPeepo();
  for (const r of (Array.isArray(records) ? records : []).slice(0, 20).reverse()) {
    if (
      !Number.isInteger(r?.correct) ||
      r.correct < 0 ||
      !Number.isInteger(r.count) ||
      r.count < 1 ||
      r.correct > r.count ||
      r.count > 30 ||
      r.mode === "review" ||
      !Number.isInteger(r.total) ||
      r.total < 0
    )
      continue;
    p.games++;
    p.correct += r.correct;
    p.attempts += r.count;
    p.points += r.total;
    if (r.correct === r.count && r.mode !== "rebound") p.perfect++;
    if (Number.isFinite(r.date)) markDay(p, todayNumber(new Date(r.date)));
  }
  p.xp = 10 * (p.games + p.correct) + 20 * p.perfect;
  return p;
}
function bootPeepo() {
  const saved = read(profileKey, null);
  if (saved) {
    try {
      return checkProfile(saved);
    } catch {
      return migratePeepo();
    }
  }
  const p = migratePeepo();
  if (p.games) save(profileKey, p);
  return p;
}
let peepo = bootPeepo();
let localIssue = false;
function commitPeepo(next) {
  peepo = next;
  localIssue = !save(profileKey, peepo);
}
function earnPeepo(session) {
  if (session.reward) return session.reward;
  if (session.preview || !session.published || session.practice) return null;
  const p = { ...peepo };
  const before = evolution(p),
    had = unlockedAwards(p);
  const today = todayNumber(),
    d = p.daily.day === today ? { ...p.daily } : emptyDay(today);
  // Sans fin s’arrête quand on veut : une seule bonne réponse n’y est pas un sans-faute.
  const perfect = !session.endless && session.correct === session.count && !session.firstErrors;
  const challenge = trials.find((item) => item[0] === session.mode);
  if (challenge && challenge[4](session) && !p.victories.includes(session.mode))
    p.victories = [...p.victories, session.mode];
  const base = 10 + session.correct * 10 + (perfect ? 20 : 0);
  p.games++;
  p.points += session.total;
  p.seconds += Math.round(session.duration / 1000);
  p.attempts += session.review.length;
  p.correct += session.correct;
  p.combo = Math.max(p.combo, session.longest);
  if (session.endless) p.endless = Math.max(p.endless, session.correct);
  p.perfect += Number(perfect);
  if (session.mode === "survival" && session.lives === 1 && session.review.length === session.count) p.lastLife++;
  if (session.mode === "chrono") p.fast += session.review.filter((item) => item.win && item.elapsed < 5000).length;
  p.kinds = Array.from(new Set([...p.kinds, ...session.review.filter((r) => r.win).map((r) => r.q.kind)]));
  markDay(p, today);
  const previous = { ...d };
  d.games++;
  if (session.mode === "chrono" || session.mode === "survival") d[session.mode]++;
  d.wins += session.correct;
  d.combo = Math.max(d.combo, session.longest);
  d.perfect += Number(perfect);
  const cleared = missions(today).filter(([key, n]) => previous[key] < n && d[key] >= n);
  const bonus = cleared.reduce((sum, m) => sum + m[3], 0);
  p.daily = d;
  p.quests += cleared.length;
  p.xp += base + bonus;
  keepPack(p, session);
  const costumes = openTrunk(p, session);
  const badges = unlockedAwards(p).filter((n) => !had.includes(n));
  commitPeepo(p);
  return (session.reward = { before, after: evolution(p), badges, cleared, bonus, base, costumes });
}
function xpMeter(profile, previous) {
  const { level, stars, max, target, progress } = evolution(profile);
  const from = previous?.target === target ? previous.progress : 0;
  return `<div class="pp-xp"><div><strong>Niveau ${level}${stars ? " · ★ " + stars : ""}</strong><span>${fmt.format(profile.xp)} / ${fmt.format(target)} XP</span></div>
 <div role="progressbar" aria-label="Expérience de Peepo" aria-valuenow="${Math.round(progress)}" aria-valuemin="0" aria-valuemax="100"><span style="--before:${from}%;width:${progress}%"></span></div>
 <small>Encore ${fmt.format(target - profile.xp)} XP ${max ? "pour la prochaine étoile" : "pour « " + peepoOutfits[level].name + " »"}</small></div>`;
}
function rewardView(reward) {
  if (!reward)
    return `<p class="pp-unranked">${run.practice ? "En Révision, tu gardes ton niveau et tes séries." : "Cet aperçu ne rapporte pas d’expérience."}</p>`;
  const { before, after, badges, bonus, base, cleared } = reward;
  const up = before.level !== after.level;
  return `<div class="pp-reward ${up ? "pp-up" : ""}">
 <div class="pp-pay"><span>${icon(up ? "crown" : "bolt", 18)}${up ? "Niveau " + after.level + " débloqué !" : after.stars > before.stars ? "Nouvelle étoile !" : "Expérience de Peepo"}</span><b>+${base + bonus} XP</b></div>
 ${
   up
     ? `<p>${peepoOutfits
         .slice(before.level, after.level)
         .map((o) => o.name)
         .join(" · ")}</p>`
     : ""
 }
 ${xpMeter(peepo, before)}
 ${cleared.map((m) => `<div class="pp-unlock">${icon("tick", 16)}${m[2]} <b>+${m[3]} XP</b></div>`).join("")}
 ${badges.map((i) => `<div class="pp-unlock">${icon("medal", 16)}Médaille · ${awardList[i][0]}</div>`).join("")}
 ${localIssue ? '<p role="alert">Stockage indisponible. Exporte ta progression avant de quitter.</p>' : ""}
 <button class="minor" data-do="peepo" data-tab="${up ? "style" : badges.length ? "awards" : "quests"}">Mon Peepo ${icon("right", 16)}</button></div>`;
}
