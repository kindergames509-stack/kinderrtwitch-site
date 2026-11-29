function safeGet(key) {
  try {
    return window.localStorage.getItem(key);
  } catch (err) {
    return null;
  }
}

function safeSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch (err) {}
}

const prefersReduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const savedEffects = safeGet("effects");
const urlEffectsOff = window.location.hash.indexOf("fx-off") !== -1;
let effectsOn;
if (urlEffectsOff) {
  effectsOn = false;
} else if (savedEffects === "off") {
  effectsOn = false;
} else if (savedEffects === "on") {
  effectsOn = true;
} else {
  effectsOn = !prefersReduce;
}
const reduceMotion = !effectsOn;

const versionStamp = document.getElementById("site-version");
if (versionStamp) {
  versionStamp.textContent = "site v15 — all systems running ✅";
}

window.addEventListener("error", (event) => {
  if (versionStamp) {
    versionStamp.textContent = "site v15 — ERROR: " + event.message + " (line " + event.lineno + ")";
  }
});

function safeRun(name, fn) {
  try {
    fn();
  } catch (err) {
    if (versionStamp) {
      versionStamp.textContent = "site v15 — " + name + " failed: " + err.message;
    }
  }
}

function flashOverlay(text) {
  const flash = document.createElement("div");
  flash.textContent = text;
  flash.style.cssText = "position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:9999;background:rgba(13,27,46,0.95);color:#fff;font-weight:700;font-size:1.1rem;padding:16px 26px;border-radius:14px;pointer-events:none;";
  document.body.appendChild(flash);
  setTimeout(() => flash.remove(), 1200);
}

const toggle = document.querySelector(".nav-toggle");
const navLinks = document.querySelector(".nav-links");

const effectsBtn = document.getElementById("effects-toggle");

function applyEffects(on) {
  document.body.classList.toggle("fx-off", !on);
  document.body.classList.toggle("fx-on", on);
  const snow = document.getElementById("snow");
  const bulbs = document.querySelector(".bulbs");
  const trail = document.querySelector(".cursor-trail");
  [snow, bulbs, trail].forEach((el) => {
    if (el) el.style.display = on ? "" : "none";
  });
  if (effectsBtn) {
    effectsBtn.textContent = on ? "✨ Turn off effects" : "❄ Effects are off";
  }
}

applyEffects(effectsOn);

if (effectsBtn) {
  effectsBtn.addEventListener("click", () => {
    effectsOn = !effectsOn;
    safeSet("effects", effectsOn ? "on" : "off");
    applyEffects(effectsOn);
    flashOverlay(effectsOn ? "✨ Effects ON" : "❄ Effects OFF");
    setTimeout(() => {
      if (!effectsOn && window.location.hash.indexOf("fx-off") === -1) {
        window.location.hash = "fx-off";
      }
      if (effectsOn && window.location.hash.indexOf("fx-off") !== -1) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      location.reload();
    }, 400);
  });
}

safeRun("menu", () => {
if (toggle && navLinks) {
  toggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });

  navLinks.addEventListener("click", (event) => {
    if (event.target.tagName === "A") {
      navLinks.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}
});

document.querySelectorAll("[data-discord-user]").forEach((el) => {
  el.setAttribute("title", "Discord user: kinder_games871 — copy this username into Discord to add me");
});

const revealTargets = document.querySelectorAll(".section, .timeline-item, .countdown, .clip-card");

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealTargets.forEach((el) => el.classList.add("visible"));
} else {
  revealTargets.forEach((el) => el.classList.add("reveal"));
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((el) => observer.observe(el));
}

const snowLayer = document.getElementById("snow");
const flakeChars = ["❄", "❅", "❆", "•"];
const flakeCount = 70;

safeRun("snow", () => {
if (!reduceMotion) for (let i = 0; i < flakeCount; i++) {
  const flake = document.createElement("span");
  flake.className = "snowflake";
  flake.textContent = flakeChars[Math.floor(Math.random() * flakeChars.length)];
  flake.style.left = Math.random() * 100 + "vw";
  flake.style.fontSize = 8 + Math.random() * 16 + "px";
  flake.style.opacity = 0.3 + Math.random() * 0.7;
  flake.style.setProperty("--drift", (Math.random() * 80 - 40) + "px");
  flake.style.animationDuration = 6 + Math.random() * 10 + "s";
  flake.style.animationDelay = -(Math.random() * 16) + "s";
  snowLayer.appendChild(flake);
}

const bulbs = document.querySelector(".bulbs");
const bulbCount = 44;

if (!reduceMotion) for (let i = 0; i < bulbCount; i++) {
  const bulb = document.createElement("span");
  bulb.className = "bulb " + (i % 2 === 0 ? "red" : "green");
  bulb.style.left = ((i + 0.5) / bulbCount) * 100 + "%";
  bulb.style.animationDelay = (i % 5) * 0.32 + "s";
  bulbs.appendChild(bulb);
}
});

const trailLayer = document.createElement("div");
trailLayer.className = "cursor-trail";
trailLayer.setAttribute("aria-hidden", "true");
document.body.appendChild(trailLayer);

let lastTrail = 0;

function spawnTrailFlake(x, y) {
  if (document.body.classList.contains("fx-off")) return;
  const now = performance.now();
  if (now - lastTrail < 60 || trailLayer.childElementCount > 40) return;
  lastTrail = now;
  const flake = document.createElement("span");
  flake.className = "trail-flake";
  flake.textContent = flakeChars[Math.floor(Math.random() * 3)];
  flake.style.left = x + "px";
  flake.style.top = y + "px";
  flake.style.fontSize = 9 + Math.random() * 9 + "px";
  flake.style.setProperty("--drift", (Math.random() * 40 - 20) + "px");
  trailLayer.appendChild(flake);
  setTimeout(() => flake.remove(), 1000);
}

if (!reduceMotion) {
  window.addEventListener("mousemove", (e) => spawnTrailFlake(e.clientX, e.clientY), { passive: true });
  window.addEventListener("touchmove", (e) => {
    const touch = e.touches[0];
    if (touch) spawnTrailFlake(touch.clientX, touch.clientY);
  }, { passive: true });
}

const NEXT_STREAM = null;
const PLAYLIST_ID = "PLGrESoBDleEY";

let userInteracted = false;
["pointerdown", "keydown", "touchstart"].forEach((evt) =>
  window.addEventListener(evt, () => { userInteracted = true; }, { passive: true })
);

const musicWrap = document.getElementById("prestream-music");
const musicBtn = document.getElementById("music-play");
const musicFrame = document.getElementById("music-frame");
const musicTitle = document.getElementById("music-title");

function setMusicTitle(text) {
  if (musicTitle) musicTitle.textContent = text;
}

function loadPlaylistPlayer() {
  if (!musicFrame.hidden) return;
  musicBtn.hidden = true;
  musicFrame.hidden = false;
  const iframe = document.createElement("iframe");
  iframe.src = "https://www.youtube.com/embed/videoseries?list=" + PLAYLIST_ID + "&autoplay=1";
  iframe.title = "Pre-show music playlist";
  iframe.allow = "autoplay; encrypted-media";
  iframe.allowFullscreen = true;
  musicFrame.appendChild(iframe);
}

if (musicBtn) {
  musicBtn.addEventListener("click", loadPlaylistPlayer);
}

const countdownText = document.getElementById("countdown-text");

if (countdownText) {
  if (!NEXT_STREAM) {
    const banner = document.getElementById("countdown");
    if (banner) banner.hidden = true;
    if (musicWrap) {
      musicWrap.hidden = false;
      setMusicTitle("♫ Pre-show music \u2014 preview the playlist");
    }
  } else {
    const banner = document.getElementById("countdown");
    if (banner) banner.hidden = false;
    setMusicTitle("🔊 Stream starting soon \u2014 pre-show music");
    const LIVE_GRACE_MS = 3 * 60 * 60 * 1000;
    const pad = (n) => String(n).padStart(2, "0");

    function tickCountdown() {
      const diff = new Date(NEXT_STREAM).getTime() - Date.now();
      if (diff <= 0 && diff > -LIVE_GRACE_MS) {
        countdownText.innerHTML = "🔴 I'M LIVE RIGHT NOW — go watch!";
        if (musicWrap) {
          musicWrap.hidden = false;
          if (userInteracted) loadPlaylistPlayer();
        }
        return;
      }
      if (diff <= 0) {
        countdownText.textContent = "Stream has ended — see you next time!";
        return;
      }
      const days = Math.floor(diff / 86400000);
      const hours = Math.floor(diff / 3600000) % 24;
      const mins = Math.floor(diff / 60000) % 60;
      const secs = Math.floor(diff / 1000) % 60;
      countdownText.textContent =
        "🔴 Going live in " +
        (days > 0 ? days + "d " : "") +
        pad(hours) + "h " + pad(mins) + "m " + pad(secs) + "s";
      if (musicWrap) musicWrap.hidden = false;
    }

    tickCountdown();
    setInterval(tickCountdown, 1000);
  }
}

const jingleBtn = document.getElementById("jingle");
let jingleOn = false;
let audioCtx = null;
let masterGain = null;
let loopTimer = null;

const MELODY = [
  [659.25, 1], [659.25, 1], [659.25, 2],
  [659.25, 1], [659.25, 1], [659.25, 2],
  [659.25, 1], [783.99, 1], [523.25, 1], [587.33, 1], [659.25, 4],
  [698.46, 1], [698.46, 1], [698.46, 1], [698.46, 1],
  [698.46, 1], [659.25, 1], [659.25, 1], [659.25, 2],
  [587.33, 1], [587.33, 1], [659.25, 1], [587.33, 2], [783.99, 2]
];
const BEAT = 0.22;

function playNote(freq, start, dur) {
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.18, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + dur * BEAT * 0.95);
  osc.connect(gain).connect(masterGain);
  osc.start(start);
  osc.stop(start + dur * BEAT);
}

function scheduleLoop() {
  if (!jingleOn || !audioCtx) return;
  let t = audioCtx.currentTime + 0.05;
  const t0 = t;
  for (const [freq, dur] of MELODY) {
    playNote(freq, t, dur);
    t += dur * BEAT;
  }
  const loopMs = (t - t0) * 1000;
  loopTimer = setTimeout(scheduleLoop, loopMs - 100);
}

safeRun("jingle", () => {
if (jingleBtn) jingleBtn.addEventListener("click", () => {
  jingleOn = !jingleOn;
  jingleBtn.textContent = jingleOn ? "🔔" : "🔕";
  jingleBtn.setAttribute("aria-pressed", String(jingleOn));

  if (jingleOn) {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = 1;
      masterGain.connect(audioCtx.destination);
    }
    audioCtx.resume();
    scheduleLoop();
  } else {
    clearTimeout(loopTimer);
    if (audioCtx) {
      masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
      masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
      const ctx = audioCtx;
      setTimeout(() => ctx.close().catch(() => {}), 150);
      audioCtx = null;
      masterGain = null;
    }
  }
});
});

safeRun("serviceworker", () => {
  if ("serviceWorker" in navigator && navigator.serviceWorker && navigator.serviceWorker.register) {
    navigator.serviceWorker.register("sw.js")
      .then((reg) => reg.update().catch(() => {}))
      .catch(() => {});
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      let reloaded = false;
      try {
        reloaded = !!sessionStorage.getItem("sw-reloaded");
        sessionStorage.setItem("sw-reloaded", "1");
      } catch (err) {}
      if (reloaded) return;
      location.reload();
    });
  }
});
