// Le ciel suit l'horloge de l'appareil. Le temps est simulé dans le domaine, sans localisation.
const timesOfDay = { local: "Heure locale", day: "Jour", sunset: "Crépuscule", night: "Nuit" };
const weathers = { auto: "Automatique", clear: "Ciel dégagé", rain: "Pluie", mist: "Brouillard", storm: "Orage" };
let skyChoice;
function climatePrefs() {
  if (!skyChoice) {
    const value = read("palaceSky", {});
    skyChoice = {
      time: Object.hasOwn(timesOfDay, value.time) ? value.time : "local",
      weather: Object.hasOwn(weathers, value.weather) ? value.weather : "auto",
      flashes: value.flashes !== false,
    };
  }
  return skyChoice;
}
function openClimate() {
  const pref = climatePrefs();
  const options = (type, items) =>
    Object.entries(items)
      .map(
        ([v, label]) =>
          `<button type="button" data-do="climate-set" data-group="${type}" data-value="${v}" aria-pressed="${pref[type] === v}">${label}</button>`,
      )
      .join("");
  openModal(
    `<h2 id="modal-title">Ciel du domaine</h2>
  <div class="sky-status"></div>
  <fieldset><legend>Lumière</legend><div class="sky-grid">${options("time", timesOfDay)}</div></fieldset>
  <fieldset><legend>Météo</legend><div class="sky-grid">${options("weather", weathers)}</div></fieldset>
  <label class="check"><input type="checkbox" class="lightning" ${pref.flashes && !motion.matches ? "checked" : ""} ${motion.matches ? "disabled" : ""}>Éclairs pendant les orages</label>
  <p class="note">L’heure locale suit ton appareil. Le temps change au fil de la journée dans les jardins. ${motion.matches ? "Les éclairs sont désactivés avec la réduction des animations." : ""}</p>
  <button class="btn primary full" data-do="climate-close">Retour à la visite ${icon("right", 18)}</button>`,
    "sky-dialog",
  );
  $(".lightning", modal).onchange = (e) => {
    pref.flashes = e.target.checked;
    save("palaceSky", pref);
    tour?.wake();
  };
  currentClimate(0, true);
}
function setClimate(button) {
  const { group, value } = button.dataset,
    pref = climatePrefs();
  pref[group] = value;
  save("palaceSky", pref);
  for (const b of $$('[data-group="' + group + '"]', modal)) b.setAttribute("aria-pressed", String(button === b));
  currentClimate(0, true);
  tour?.wake();
}
function weatherIcon(condition, day) {
  const path = {
    rain: "M7 15H6a4 4 0 0 1-.2-8A6 6 0 0 1 17 8a3.5 3.5 0 0 1 1 7h-1M8 18l-1 3m6-4-1 3m6-2-1 3",
    storm: "M6 16a4 4 0 0 1-1-8 6.4 6.4 0 0 1 12-1 4.5 4.5 0 0 1 1 9m-5-7-4 6h5l-4 7",
    mist: "M3 9h15M6 13h16M2 17h15M9 5h8",
    clear:
      day > 0.42
        ? "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0"
        : "M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z",
  }[condition];
  return `<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
}
let clockCheck = -1,
  lastWeather;
function currentClimate(t, still = false) {
  const now = Date.now(),
    pref = climatePrefs();
  const tick = Math.floor(now / 1000);
  if (!lastWeather || clockCheck !== tick || lastWeather.mode !== pref.time + pref.weather) {
    clockCheck = tick;
    const d = new Date(now),
      hour =
        { day: 12.5, sunset: 18.85, night: 0.5 }[pref.time] ??
        d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
    const position = ((hour - 7) * Math.PI) / 12;
    const sun = Math.sin(position),
      day = smoothStep(-0.18, 0.27, sun),
      amber = 1 - smoothStep(0.01, 0.37, Math.abs(sun + 0.01));
    const schedules = [
      "clear",
      "clear",
      "mist",
      "clear",
      "rain",
      "storm",
      "rain",
      "clear",
      "mist",
      "clear",
      "clear",
      "rain",
    ];
    const minutes = now / 60000,
      slot = minutes / 18,
      idx = Math.floor(slot);
    const get = (i) => (pref.weather === "auto" ? schedules[i % schedules.length] : pref.weather);
    const mode = get(idx),
      before = get(idx - 1),
      k = smoothStep(0, 0.075, slot - idx);
    const weight = (v) => lerp(Number(before === v), Number(mode === v), k);
    const storm = weight("storm"),
      rain = 0.58 * weight("rain") + storm,
      fog = weight("mist") * 0.86 + 0.31 * rain;
    const active = k < 0.5 ? before : mode;
    const at = [Math.floor(hour), Math.floor((hour * 60 + 0.0001) % 60)]
      .map((n) => String(n).padStart(2, "0"))
      .join(":");
    const x = 0.5 - 0.257 * Math.cos(position),
      y = 0.461 - 0.23 * Math.abs(sun);
    const key = [pref.time, pref.weather, day, amber, rain, fog, x, y]
      .map((n) => (typeof n === "number" ? Math.round(n * 48) : n))
      .join("-");
    lastWeather = { day, amber, fog, rain, storm, x, y, at, active, mode: pref.time + pref.weather, key };
  }
  const a = lastWeather;
  const btn = $(".climate-button");
  if (btn && btn.dataset.climate !== a.active + a.at + pref.time) {
    btn.dataset.climate = a.active + a.at + pref.time;
    $("time", btn).textContent = a.at;
    $(".sky-symbol", btn).innerHTML = weatherIcon(a.active, a.day);
    btn.title = "Heure et météo · " + weathers[a.active] + " · " + a.at;
  }
  const status = $(".sky-status", modal);
  if (status && status.dataset.status !== a.active + a.at) {
    status.dataset.status = a.active + a.at;
    status.innerHTML = weatherIcon(a.active, a.day) + `<span>${a.at} · ${weathers[a.active]}</span>`;
  }
  // Une décharge douce et isolée, sans rafale, interrompue en mode réduit.
  const strike = Math.floor((t + 7) / 13.9);
  const age = ((t + 7) % 13.9) - 4.7 - 2.8 * Math.sin(strike * 46.711);
  const flash = still || !pref.flashes || age < 0 ? 0 : a.storm * Math.exp(-age * 3.4) * smoothStep(0, 0.105, age);
  return { ...a, flash, strike };
}

// Ciel peint derrière les tours. La foudre ne traverse jamais les murs.
function makeFirmament(sky) {
  const ctx = sky.getContext("2d");
  let stamp = "",
    back,
    cleared = true;
  return (climate, aspect) => {
    const { key, flash, strike } = climate;
    const next = key + "." + Math.round(aspect * 16);
    if (stamp !== next) {
      stamp = next;
      back = skyDawn(aspect, climate);
      sky.width = back.width;
      sky.height = back.height;
      cleared = false;
    }
    if (cleared && flash < 0.015) return;
    ctx.drawImage(back, 0, 0);
    cleared = flash < 0.015;
    if (cleared) return;
    const w = sky.width,
      h = sky.height,
      x = w * (0.5 + 0.32 * Math.sin(strike * 1.72 + 3)),
      y = h * 0.31;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = flash;
    const g = ctx.createRadialGradient(x, y, 0, x, y, w * 0.55);
    g.addColorStop(0, "#c7daff");
    g.addColorStop(0.37, "#7493e5a0");
    g.addColorStop(1, "#495adc00");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    let seed = 341 + strike * 169;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    function bolt(x, y, n, width, drift) {
      ctx.lineWidth = width;
      ctx.strokeStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(x, y);
      const side = [];
      for (let i = 0; i < n; i++) {
        y += h * 0.006 * (rand() + 0.32);
        x += w * 0.014 * (rand() - 0.5 + drift);
        ctx.lineTo(x, y);
        if (width > 0.6 && rand() < 0.067) side.push([x, y]);
      }
      ctx.stroke();
      for (const [x, y] of side) bolt(x, y, 14, 0.32, rand() - 0.45);
    }
    bolt(x, y * 0.44, 114, 0.91, 0.08);
    ctx.restore();
  };
}

function precipitation(canvas) {
  const c = canvas.getContext("2d");
  let seed = 27;
  const r = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const drops = Array.from({ length: 1050 }, () => [r(), r(), r(), r()]);
  const cloud = document.createElement("canvas");
  cloud.width = 384;
  cloud.height = 120;
  const brush = cloud.getContext("2d");
  for (let i = 0; i < 94; i++) {
    const x = r() * 384,
      y = 44 + r() * 36;
    const g = brush.createRadialGradient(x, y, 1, x, y, 15 + 35 * r());
    g.addColorStop(0, "#d7e3ef43");
    g.addColorStop(1, "#d7e3ef00");
    brush.fillStyle = g;
    brush.fillRect(x - 50, y - 50, 100, 100);
  }
  let clean = false;
  return (cam, t, w, h) => {
    const a = cam.climate;
    const exposed = 1 - smoothStep(0.416, 0.514, cam.p);
    if (!exposed || (!a.fog && !a.rain)) {
      if (!clean) c.clearRect(0, 0, canvas.width, canvas.height);
      clean = true;
      return;
    }
    clean = false;
    if (w !== canvas.width || h !== canvas.height) {
      canvas.width = w;
      canvas.height = h;
    }
    c.clearRect(0, 0, w, h);
    const wind = 0.11 + 0.06 * Math.sin(t * 0.78) + a.storm * 0.15;
    if (a.fog > 0.01) {
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.013 + i * 0.44) % 1;
        c.globalAlpha = exposed * (0.13 + 0.14 * a.day) * a.fog;
        const y = h * (0.22 + i * 0.119 + 0.047 * Math.sin(t * 0.29 + i * 2.7));
        c.drawImage(cloud, (u - 1.2) * w, y, 1.43 * w, h * 0.31);
        c.drawImage(cloud, (u - 0.04) * w, y, 1.43 * w, h * 0.31);
      }
    }
    if (a.flash > 0.005) {
      c.globalAlpha = a.flash * exposed * 0.26;
      c.fillStyle = "#d3e2ff";
      c.fillRect(0, 0, w, h);
    }
    if (a.rain > 0.01) {
      c.lineCap = "round";
      const n = Math.floor(drops.length * a.rain * cap((w * h) / 535000, 0.47, 1));
      for (let j = 0; j < 3; j++) {
        c.strokeStyle = ["#bbd7e9", "#e6effc", "#eff7ff"][j];
        c.lineWidth = 0.49 + j * 0.36;
        c.globalAlpha = exposed * (0.21 - j * 0.034 + a.flash * 0.16);
        c.beginPath();
        for (let i = j; i < n; i += 3) {
          const [a0, b, d, f] = drops[i],
            v = 0.5 + j * 0.65 + d * 0.6;
          const phase = b + t * v;
          const x = ((a0 + phase * 0.068 + 0.02 * Math.sin(t * 0.73 + f * 6)) % 1) * w;
          const y = ((phase % 1) * 1.13 - 0.1) * h;
          const len = (0.004 + f * 0.008) * v * h;
          c.moveTo(x, y);
          c.lineTo(x + len * wind, y + len);
        }
        c.stroke();
      }
      if (cam.p > 0.13) {
        c.strokeStyle = "#ecf2ff";
        c.lineWidth = 0.85;
        for (let j = 0; j < n / 13; j++) {
          const [x, y, d, off] = drops[j],
            v = (t * 2.2 + off) % 1;
          const depth = y * 0.32;
          c.globalAlpha = exposed * 0.32 * (1 - v);
          const rad = (1 + v * 7) * (0.34 + depth * 2.3);
          c.beginPath();
          c.ellipse(w * (0.5 + (x - 0.5) * (0.24 + y * 0.74)), h * (0.68 + depth), rad, rad * 0.28, 0, 0, Math.PI * 2);
          c.stroke();
        }
      }
    }
    c.globalAlpha = 1;
  };
}

// Bruit de pluie filtré et tonnerre décalé dans le temps. Aucune piste à télécharger.
let stormAudio;
function silenceWeather() {
  if (!stormAudio) return;
  const { source, volume } = stormAudio;
  const end = audioCtx.currentTime;
  volume.gain.cancelScheduledValues(end);
  volume.gain.setTargetAtTime(0, end, 0.045);
  source.stop(end + 0.3);
  stormAudio = null;
}
function hearWeather(cam) {
  const a = cam.climate,
    power = (1 - smoothStep(0.32, 0.517, cam.p)) * a.rain;
  if (!sound || !audioCtx || audioCtx.state !== "running" || power < 0.004 || modal.open || document.hidden) {
    silenceWeather();
    return;
  }
  try {
    const ac = audioCtx,
      now = ac.currentTime;
    if (!stormAudio) {
      const source = ac.createBufferSource(),
        noise = ac.createBuffer(1, ac.sampleRate * 5, ac.sampleRate);
      const data = noise.getChannelData(0);
      let last = 0;
      for (let i = 0; i < data.length; i++) {
        last = last * 0.42 + (Math.random() - 0.5) * 0.81;
        data[i] = last;
      }
      source.buffer = noise;
      source.loop = true;
      const rain = ac.createBiquadFilter(),
        low = ac.createBiquadFilter(),
        volume = ac.createGain(),
        rumble = ac.createGain();
      rain.type = "lowpass";
      rain.frequency.value = 3780;
      rain.Q.value = 0.15;
      low.type = "lowpass";
      low.frequency.value = 159;
      low.Q.value = 0.93;
      volume.gain.value = 0;
      rumble.gain.value = 0;
      source.connect(rain).connect(volume);
      source.connect(low).connect(rumble).connect(volume);
      volume.connect(ac.destination);
      source.start();
      stormAudio = { volume, source, rumble, level: 0, strike: -1 };
    }
    const v = stormAudio;
    if (Math.abs(power - v.level) > 0.004) {
      v.volume.gain.setTargetAtTime(power * 0.115, now, 0.28);
      v.level = power;
    }
    if (a.flash > 0.17 && a.strike !== v.strike) {
      v.strike = a.strike;
      const t = now + 1.23 + 0.46 * Math.sin(a.strike * 6.92),
        g = v.rumble.gain;
      g.setValueAtTime(0.001, t);
      g.linearRampToValueAtTime(7.5, t + 0.09);
      g.exponentialRampToValueAtTime(3.2, t + 0.67);
      g.linearRampToValueAtTime(5, t + 0.96);
      g.exponentialRampToValueAtTime(0.001, t + 4.96);
    }
  } catch {
    silenceWeather();
  }
}
