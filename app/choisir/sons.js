// Les sons : sa voix (cinq petits fichiers), et les bruits de l'appareil fabriqués sur place.
// Un navigateur ne laisse sortir un son qu'après un premier geste : les fichiers sont demandés dès l'arrivée, le reste
// se prépare à la première tape.
const CLE_SON = "fjhc-choisir-son",
  PHRASES = {
    laguar: ["Лагўар ебелатисган де?", "Tu veux que je t’aide à choisir ?", 1.63],
    apashi: ["Доо апаши ебелати с?", "J’ai quoi si je t’aide ?", 1.51],
    ebelatina: ["О! Ебелатинаа карбос вес ода.", "Alors ! Je vais t’aider parce que je suis gentil.", 2.23],
    lasshan: ["Лассхан хоостаан.", "Après ça, je vais dormir.", 2.11],
    aro: ["Аро", "Au revoir.", 0.64],
  };
let muet = false,
  ctx = null,
  sortieSon = null,
  enCours = null;
try {
  muet = localStorage.getItem(CLE_SON) === "0";
} catch {}
const voix = new Map(), // nom → { son, force : le volume toutes les 20 ms }
  octets = {}; // nom → son fichier, demandé sans attendre : la voix est prête dès la première tape
for (const nom of Object.keys(PHRASES))
  octets[nom] = fetch(`/media/choisir/${nom}.mp3`)
    .then((r) => (r.ok ? r.arrayBuffer() : null))
    .catch(() => null);

/** iPhone : sans cela le bouton silencieux coupe sa voix et tous les bruits. Son coupé, on laisse la musique du joueur. */
function sessionSon() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = muet ? "ambient" : "playback";
  } catch {}
}
function preparerSon() {
  if (ctx) return ctx.state === "suspended" || ctx.state === "interrupted" ? ctx.resume().catch(() => {}) : undefined;
  const Contexte = window.AudioContext ?? window.webkitAudioContext;
  if (!Contexte) return;
  sessionSon();
  ctx = new Contexte();
  sortieSon = ctx.createGain();
  sortieSon.gain.value = muet ? 0 : 1;
  sortieSon.connect(ctx.destination);
  ctx.resume?.().catch(() => {});
  for (const nom of Object.keys(PHRASES))
    octets[nom]
      .then((b) => b && new Promise((oui, non) => ctx.decodeAudioData(b, oui, non)))
      .then((son) => {
        if (!son) return;
        const x = son.getChannelData(0),
          pas = Math.round(son.sampleRate / 50),
          force = [];
        for (let i = 0; i < x.length; i += pas) {
          let s = 0;
          for (let j = i; j < Math.min(x.length, i + pas); j += 4) s += x[j] * x[j];
          force.push(Math.sqrt((s * 4) / pas));
        }
        const fort = Math.max(...force) || 1;
        voix.set(nom, { son, force: force.map((f) => f / fort) });
      })
      .catch(() => {});
}
function couper(oui) {
  muet = oui;
  try {
    localStorage.setItem(CLE_SON, oui ? "0" : "1");
  } catch {}
  sessionSon();
  if (sortieSon) sortieSon.gain.setTargetAtTime(oui ? 0 : 1, ctx.currentTime, 0.02);
}
/** Il dit une phrase : sa voix, sa bouche, et l'avancée de la phrase (0 à 1) pour l'écrire en même temps. */
function parler(nom, avance) {
  enCours?.();
  let v = voix.get(nom),
    source = null,
    fini = false;
  const duree = (v?.son.duration ?? PHRASES[nom][2]) * 1000,
    debut = performance.now(),
    // sa voix part dès qu'elle le peut, à l'endroit de la phrase où il en est : à la première tape elle finit juste
    // d'arriver, et au retour sur la page le son se réveille
    entendre = (depuis) => {
      if (source || fini || document.hidden || ctx?.state !== "running" || !(v ??= voix.get(nom))) return;
      try {
        source = ctx.createBufferSource();
        source.buffer = v.son;
        source.connect(sortieSon);
        source.start(0, Math.min(depuis, v.son.duration));
      } catch {}
    };
  entendre(0);
  const arreter = () => {
    if (fini) return;
    fini = true;
    visage.bouche = 0;
    try {
      source?.stop();
    } catch {}
    avance(1);
  };
  enCours = arreter;
  suivis.add((t) => {
    if (fini) return false;
    const p = (t - debut) / duree;
    if (p >= 1) return (arreter(), false);
    entendre((t - debut) / 1000);
    // sans la voix, la bouche suit les syllabes
    const f = v ? (v.force[Math.floor((t - debut) / 20)] ?? 0) : Math.abs(Math.sin((t - debut) / 95));
    visage.bouche += (cap(f * 1.15) - visage.bouche) * 0.45;
    avance(cap(p));
  });
}
function note(freq, duree, force, type = "sine", glisse = 0, quand = 0) {
  if (!ctx || muet || ctx.state !== "running" || document.hidden) return;
  const t = ctx.currentTime + quand,
    o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (glisse) o.frequency.exponentialRampToValueAtTime(glisse, t + duree);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(force, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g).connect(sortieSon);
  o.start(t);
  o.stop(t + duree + 0.02);
}
const bruits = {
  // l'aiguille passe d'une part à l'autre : un petit cliquet de métal
  cran: (i, vite) => {
    note(2100 + (i % 5) * 130, 0.028, 0.05 + 0.05 * (1 - vite), "triangle", 1300);
    note(310, 0.03, 0.09, "sine", 180);
  },
  tape: () => note(240, 0.07, 0.16, "sine", 120),
  ajoute: (n) => (note(330 + n * 14, 0.09, 0.12, "triangle"), note(160, 0.06, 0.16, "sine", 90)),
  retire: () => note(300, 0.11, 0.13, "triangle", 150),
  lance: () => note(90, 0.38, 0.22, "sine", 320),
  choisi: () =>
    [523.25, 659.25, 783.99, 1046.5].forEach(
      (f, i) => (note(f, 0.9, 0.11, "sine", 0, i * 0.085), note(f * 2.76, 0.22, 0.03, "sine", 0, i * 0.085)),
    ),
  lampe: () => (note(1500, 0.02, 0.1, "square", 700), note(120, 0.05, 0.14)),
};
