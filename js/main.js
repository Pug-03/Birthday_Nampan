/* ============================================================
   Nampan's 17th birthday — interactions
   (code + Firebase settings live in js/config.js)
   ============================================================ */

const CANDLE_COUNT = 17;
const UNLOCK_AT = new Date("2027-12-03T17:00:00Z"); // 4 Dec 2027, 00:00 Bangkok time
const WISH_MS = 6000;
const LOCAL_KEY = "nampan-letter-2026";

// Testing helper: open the site with ?reset to wipe the letter and draft
// stored in THIS browser (Firebase data is never touched).
if (new URLSearchParams(location.search).has("reset")) {
  try { localStorage.removeItem(LOCAL_KEY); localStorage.removeItem("nampan-letter-draft"); } catch {}
  history.replaceState(null, "", location.pathname);
}

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// Switch screens with a crossfade: the old screen is pinned exactly where it
// was on screen and fades out while the new one rises in, so nothing warps.
function show(id) {
  const next = $(id);
  const prev = document.querySelector(".screen.active");
  if (prev && prev !== next) {
    prev.style.top = -window.scrollY + "px";
    prev.classList.add("leaving");
    const done = () => { prev.classList.remove("leaving"); prev.style.top = ""; };
    prev.addEventListener("animationend", done, { once: true });
    setTimeout(done, 600); // in case animationend never fires
  }
  document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s === next));
  window.scrollTo(0, 0);
  if (typeof setAmbient === "function") setAmbient(id);
}

/* ============================================================
   Floating hearts & bursts (same recipe as the 3-months site)
   ============================================================ */
const TEXT_STYLE = "\uFE0E"; // line-art symbols instead of colour emoji
const SYMBOLS = ["♡", "❤", "✿", "✦", "❀", "♥"].map((s) => s + TEXT_STYLE);
const particleLayer = $("particles");
const burstLayer = $("particles-front");

// each screen gets its own atmosphere instead of the same rising hearts everywhere
const AMBIENT = {
  welcome:{ motion: "twinkle", every: 320, size: [8, 22],  dur: [2.4, 4.2], icons: ["✦", "✧", "♡"],        colors: ["#e8b96a", "#ff8fb8", "#ffffff"] },
  gate:   { motion: "bokeh",   every: 420, size: [12, 40], dur: [7, 12],  icons: ["●"],                       colors: ["#ffd1e3", "#ffc9dd", "#ffffff", "#f7d9a0"] },
  card:   { motion: "twinkle", every: 260, size: [8, 22],  dur: [2.2, 4], icons: ["✦", "✧", "⋆", "★"],       colors: ["#e8b96a", "#f7d9a0", "#ffffff", "#ff8fb8"] },
  cake:   { motion: "bokeh",   every: 380, size: [14, 46], dur: [7, 12],  icons: ["●"],                       colors: ["#ffd1e3", "#f7d9a0", "#ffffff", "#ffc9dd"] },
  letter: { motion: "fall",    every: 380, size: [14, 28], dur: [8, 14],  icons: ["❀", "✿", "❁"],             colors: ["#ff8fb8", "#ffaecd", "#e7779b", "#ffd1e3"] },
  sealed: { motion: "twinkle", every: 300, size: [8, 20],  dur: [2.5, 4.5], icons: ["✦", "✧", "⋆"],          colors: ["#c7a6e8", "#f7d9a0", "#ffffff", "#ff8fb8"] },
  read:   { motion: "fall",    every: 520, size: [12, 26], dur: [9, 15],  icons: ["♡", "❀", "✿"],             colors: ["#ff8fb8", "#e7779b", "#f7d9a0"] },
};
let ambient = AMBIENT.gate;
let ambientTimer = 0;
const rnd = (a, b) => a + Math.random() * (b - a);
const pickOne = (arr) => arr[(Math.random() * arr.length) | 0];

function spawnParticle() {
  const a = ambient;
  const p = document.createElement("span");
  p.className = "particle " + a.motion;
  p.textContent = pickOne(a.icons) + TEXT_STYLE;
  p.style.color = pickOne(a.colors);
  p.style.left = Math.random() * 100 + "vw";
  if (a.motion === "twinkle") p.style.top = Math.random() * 100 + "dvh";
  if (a.motion === "bokeh") p.style.filter = `blur(${rnd(1, 4).toFixed(1)}px)`;
  p.style.fontSize = rnd(...a.size) + "px";
  p.style.setProperty("--drift", rnd(-80, 80) + "px");
  p.style.setProperty("--max-opacity", rnd(a.motion === "bokeh" ? 0.25 : 0.4, a.motion === "bokeh" ? 0.55 : 0.9).toFixed(2));
  const dur = rnd(...a.dur);
  p.style.animationDuration = dur + "s";
  particleLayer.appendChild(p);
  setTimeout(() => p.remove(), dur * 1000 + 200);
}
function setAmbient(id) {
  const next = AMBIENT[id] || AMBIENT.gate;
  if (next === ambient && ambientTimer) return;
  ambient = next;
  clearInterval(ambientTimer);
  ambientTimer = setInterval(spawnParticle, ambient.every);
  for (let i = 0; i < 10; i++) setTimeout(spawnParticle, i * 150);
}
setAmbient("welcome");

function grandReveal(icons = ["♡", "❤", "✦", "✿", "❀", "★"], colors = ["#ff8fb8", "#e7779b", "#f7d9a0", "#ffaecd", "#ffffff"]) {
  const flash = document.createElement("div");
  flash.className = "flash";
  document.body.appendChild(flash);
  requestAnimationFrame(() => flash.classList.add("go"));
  setTimeout(() => flash.remove(), 1100);

  for (let r = 0; r < 4; r++) {
    setTimeout(() => {
      const ring = document.createElement("div");
      ring.className = "shockwave";
      document.body.appendChild(ring);
      requestAnimationFrame(() => ring.classList.add("go"));
      setTimeout(() => ring.remove(), 1200);
    }, r * 150);
  }

  const COLORS = colors;
  const ICONS = icons.map((s) => s + TEXT_STYLE);
  const reach = Math.max(innerWidth, innerHeight) * 0.62;
  const spawn = (i, total, spread) => {
    const c = document.createElement("span");
    c.className = "confetti";
    c.textContent = ICONS[(Math.random() * ICONS.length) | 0];
    const angle = (Math.PI * 2 * i) / total + (Math.random() * spread - spread / 2);
    const dist = reach * (0.35 + Math.random() * 0.75);
    c.style.setProperty("--tx", Math.cos(angle) * dist + "px");
    c.style.setProperty("--ty", Math.sin(angle) * dist + "px");
    c.style.setProperty("--rot", Math.random() * 720 - 360 + "deg");
    c.style.setProperty("--dur", (1 + Math.random() * 0.9).toFixed(2) + "s");
    c.style.color = COLORS[(Math.random() * COLORS.length) | 0];
    c.style.fontSize = 16 + Math.random() * 30 + "px";
    document.body.appendChild(c);
    requestAnimationFrame(() => c.classList.add("go"));
    setTimeout(() => c.remove(), 2100);
  };
  for (let i = 0; i < 160; i++) spawn(i, 160, 0.5);
  setTimeout(() => { for (let i = 0; i < 120; i++) spawn(i + Math.random(), 120, 0.9); }, 260);
}

// a burst of petals drifting down from the top, for the letter
function petalShower(count = 50) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const p = document.createElement("span");
      p.className = "particle fall";
      p.textContent = pickOne(["❀", "✿", "❁"]) + TEXT_STYLE;
      p.style.color = pickOne(["#ff8fb8", "#e7779b", "#ffc9dd", "#f7d9a0"]);
      p.style.left = rnd(5, 95) + "vw";
      p.style.fontSize = rnd(16, 34) + "px";
      p.style.setProperty("--drift", rnd(-120, 120) + "px");
      p.style.setProperty("--max-opacity", "0.95");
      const dur = rnd(3.5, 6.5);
      p.style.animationDuration = dur + "s";
      burstLayer.appendChild(p);
      setTimeout(() => p.remove(), dur * 1000 + 200);
    }, i * 30);
  }
}

// golden stars that twinkle in place around a point
function starBurst(count = 40, cx = innerWidth / 2, cy = innerHeight / 2, spread = 200) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const p = document.createElement("span");
      p.className = "particle twinkle";
      p.textContent = pickOne(["✦", "✧", "★"]) + TEXT_STYLE;
      p.style.color = pickOne(["#e8b96a", "#f7d9a0", "#ffffff", "#ff8fb8"]);
      p.style.left = cx + rnd(-spread, spread) + "px";
      p.style.top = cy + rnd(-spread * 0.8, spread * 0.8) + "px";
      p.style.fontSize = rnd(12, 30) + "px";
      p.style.setProperty("--max-opacity", "1");
      const dur = rnd(1.2, 2.4);
      p.style.animationDuration = dur + "s";
      burstLayer.appendChild(p);
      setTimeout(() => p.remove(), dur * 1000 + 200);
    }, i * 25);
  }
}

function heartBurst(count = 90) {
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const p = document.createElement("span");
      p.className = "particle";
      p.textContent = SYMBOLS[(Math.random() * SYMBOLS.length) | 0];
      p.style.left = 50 + (Math.random() * 70 - 35) + "vw";
      p.style.fontSize = 16 + Math.random() * 26 + "px";
      p.style.setProperty("--drift", Math.random() * 300 - 150 + "px");
      p.style.setProperty("--max-opacity", "0.95");
      const dur = 4 + Math.random() * 4;
      p.style.animationDuration = dur + "s";
      burstLayer.appendChild(p);
      setTimeout(() => p.remove(), dur * 1000 + 200);
    }, i * 18);
  }
}

/* ============================================================
   Canvas FX: fireworks, gold rain, embers
   ============================================================ */
const fx = (() => {
  const cv = $("fx");
  const ctx = cv.getContext("2d");
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let W = 0, H = 0, raf = 0;
  let parts = [];
  let emberSource = null; // element that emits embers while set
  const fit = () => {
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  addEventListener("resize", fit);
  fit();

  const FW = ["#ff8fb8", "#ffd1e3", "#f7d9a0", "#ffffff", "#e7779b", "#c7a6e8", "#ffe08a"];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (arr) => arr[(Math.random() * arr.length) | 0];

  let last = 0;
  function loop(now) {
    const dt = last ? Math.min(3, (now - last) / 16.67) : 1; // frame-rate independent
    last = now;
    ctx.clearRect(0, 0, W, H);
    if (emberSource && Math.random() < 0.5) {
      const r = emberSource.getBoundingClientRect();
      parts.push({ k: "ember", x: rnd(r.left + r.width * 0.2, r.right - r.width * 0.2), y: r.top + r.height * 0.3, vx: rnd(-0.3, 0.3), vy: rnd(-1.2, -0.5), life: 1, decay: rnd(0.006, 0.012), s: rnd(1, 2.4) });
    }
    const next = [];
    for (const p of parts) {
      if (p.k === "rocket") {
        p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 0.25 * dt;
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = "#fff2c8";
        ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, 7); ctx.fill();
        if (Math.random() < 0.8) next.push({ k: "trail", x: p.x, y: p.y, vx: rnd(-0.3, 0.3), vy: rnd(0, 0.6), life: 0.7, decay: 0.04, s: 1.6, c: "#ffd59a" });
        if (p.vy >= -0.5) explode(p.x, p.y, next); else next.push(p);
        continue;
      }
      p.life -= p.decay * dt;
      if (p.life <= 0) continue;
      if (p.k === "spark") {
        p.vx *= 0.975 ** dt; p.vy = p.vy * 0.975 ** dt + 0.05 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        ctx.globalCompositeOperation = p.dark ? "lighter" : "source-over";
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.c;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (0.6 + p.life * 0.6), 0, 7); ctx.fill();
        if (p.tw && Math.random() < 0.3) { ctx.globalAlpha = 1; ctx.fillStyle = "#fff"; ctx.fillRect(p.x, p.y, 1.5, 1.5); }
      } else if (p.k === "trail" || p.k === "ember") {
        p.x += p.vx * dt; p.y += p.vy * dt;
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = Math.max(0, p.life * 0.9);
        ctx.fillStyle = p.c || "#ffcf7a";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill();
      } else if (p.k === "confetti") {
        p.t += p.spin * dt; p.x += (p.vx + Math.sin(p.t) * 0.8) * dt; p.y += p.vy * dt;
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = Math.min(1, p.life * 2);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t);
        ctx.scale(1, Math.cos(p.t * 1.7));
        ctx.fillStyle = p.c;
        if (p.heart) { ctx.font = `${p.s * 2}px serif`; ctx.fillText("♥︎", -p.s, p.s); }
        else ctx.fillRect(-p.s, -p.s / 2.4, p.s * 2, p.s / 1.2);
        ctx.restore();
        if (p.y > H + 20) continue;
      }
      next.push(p);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    parts = next;
    raf = parts.length || emberSource ? requestAnimationFrame(loop) : 0;
    if (!raf) last = 0;
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  // glowing colours in the dark room, richer inks on the light pink page
  const FW_LIGHT = ["#e7779b", "#c9497a", "#e8b96a", "#b94d76", "#ff8fb8", "#a884d6", "#d9a650"];
  const isDark = () => document.body.classList.contains("lights-out");

  function explode(x, y, into) {
    const dark = isDark();
    const pal = dark ? FW : FW_LIGHT;
    const base = pick(pal), alt = pick(pal);
    const n = 110 + ((Math.random() * 50) | 0);
    const heart = Math.random() < 0.35;
    for (let i = 0; i < n; i++) {
      const a = (Math.PI * 2 * i) / n;
      let vx, vy;
      if (heart) { // heart-shaped burst
        const t = a;
        vx = 16 * Math.sin(t) ** 3 / 5.5;
        vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 5.5;
      } else {
        const sp = rnd(1.5, 6.5);
        vx = Math.cos(a) * sp; vy = Math.sin(a) * sp;
      }
      into.push({ k: "spark", x, y, vx, vy, life: 1, decay: rnd(0.009, 0.016), s: rnd(1.6, 3) * (dark ? 1 : 1.25), c: i % 3 ? base : alt, tw: dark && Math.random() < 0.3, dark });
    }
  }

  return {
    firework(x = rnd(W * 0.15, W * 0.85), y = rnd(H * 0.12, H * 0.4)) {
      const sx = x + rnd(-40, 40);
      const vy = -Math.sqrt(2 * 0.25 * (H + 10 - y));
      parts.push({ k: "rocket", x: sx, y: H + 10, vx: (x - sx) / (-vy / 0.25), vy });
      kick();
    },
    burstAt(x, y) { explode(x, y, parts); kick(); },
    rain(ms = 4500) {
      const cols = ["#f7d9a0", "#e8b96a", "#fff4dc", "#ff8fb8", "#ffd1e3", "#e7779b"];
      const end = performance.now() + ms;
      const drop = () => {
        for (let i = 0; i < 6; i++) {
          parts.push({ k: "confetti", x: rnd(0, W), y: rnd(-40, -10), vx: rnd(-0.6, 0.6), vy: rnd(1.6, 3.4), t: rnd(0, 6), spin: rnd(0.04, 0.12), s: rnd(4, 7), c: pick(cols), life: 1, decay: 0.002, heart: Math.random() < 0.18 });
        }
        kick();
        if (performance.now() < end) setTimeout(drop, 60);
      };
      drop();
    },
    embers(el) { emberSource = el; if (el) kick(); },
  };
})();

function popIn(btn) {
  btn.hidden = false;
  btn.classList.remove("pop-in");
  void btn.offsetWidth;
  btn.classList.add("pop-in");
}

/* ============================================================
   Storage: Firebase when configured, this browser otherwise
   ============================================================ */
const useFirebase = Boolean(window.FIREBASE_CONFIG && window.FIREBASE_CONFIG.apiKey);
let fbPromise;
function fb() {
  if (!fbPromise) {
    const v = "10.14.1";
    fbPromise = Promise.all([
      import(`https://www.gstatic.com/firebasejs/${v}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${v}/firebase-firestore.js`),
    ]).then(([app, fs]) => ({ db: fs.getFirestore(app.initializeApp(window.FIREBASE_CONFIG)), ...fs }));
  }
  return fbPromise;
}

const store = {
  async isSealed() {
    if (!useFirebase) return localStorage.getItem(LOCAL_KEY) !== null;
    const { db, doc, getDoc } = await fb();
    return (await getDoc(doc(db, "sealed", "nampan"))).exists();
  },
  async seal(answers) {
    if (!useFirebase) {
      localStorage.setItem(LOCAL_KEY, JSON.stringify({ answers, sealedAt: Date.now() }));
      return;
    }
    const { db, doc, writeBatch, serverTimestamp, Timestamp } = await fb();
    const batch = writeBatch(db);
    batch.set(doc(db, "letters", "nampan"), {
      answers,
      unlockAt: Timestamp.fromDate(UNLOCK_AT),
      sealedAt: serverTimestamp(),
    });
    batch.set(doc(db, "sealed", "nampan"), { at: serverTimestamp() });
    await batch.commit();
  },
  async read() {
    if (!useFirebase) {
      if (Date.now() < UNLOCK_AT.getTime()) throw new Error("locked");
      const d = JSON.parse(localStorage.getItem(LOCAL_KEY));
      return { answers: d.answers, sealedAt: new Date(d.sealedAt) };
    }
    const { db, doc, getDoc } = await fb();
    const snap = await getDoc(doc(db, "letters", "nampan")); // the server refuses this before the unlock date
    const d = snap.data();
    return { answers: d.answers, sealedAt: d.sealedAt.toDate() };
  },
};

/* ============================================================
   Music (optional: media/music.m4a)
   ============================================================ */
const music = $("bg-music");
const musicToggle = $("music-toggle");
let musicAvailable = true;
let musicOn = false;
let musicHeld = false; // paused just for the candles
music.addEventListener("error", () => { musicAvailable = false; musicToggle.hidden = true; });
function startMusic() {
  if (!musicAvailable || musicOn) return;
  music.volume = 0.5;
  music.play().then(() => {
    musicOn = true;
    musicToggle.hidden = false;
    musicToggle.classList.remove("muted");
  }).catch(() => {});
}
musicToggle.addEventListener("click", () => {
  if (musicOn) { music.pause(); musicOn = false; musicToggle.classList.add("muted"); }
  else { music.play().catch(() => {}); musicOn = true; musicToggle.classList.remove("muted"); }
});

// stop the screen dimming while she makes her wish
let wakeLock = null;
async function keepAwake() {
  try { if ("wakeLock" in navigator && !wakeLock) wakeLock = await navigator.wakeLock.request("screen"); } catch {}
}
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && wakeLock) { wakeLock = null; keepAwake(); }
});

/* ============================================================
   1. Password
   ============================================================ */
// The code is typed on our own keypad (no text field), so the iPhone keyboard
// never opens and iOS has no typing to offer "Undo/Redo Typing" for on shake.
let code = "";
const cells = [...document.querySelectorAll(".pin-cells span")];
function paintCells() {
  const n = code.length;
  cells.forEach((c, i) => {
    c.classList.toggle("filled", i < n);
    c.classList.toggle("current", i === Math.min(n, 5) && n < 6);
  });
  $("pin-count").textContent = `${n} of 6 digits`;
}
function pressKey(k) {
  if (gateBusy || !$("gate").classList.contains("active")) return;
  $("gate-error").hidden = true;
  if (k === "del") code = code.slice(0, -1);
  else if (code.length < 6) code += k;
  paintCells();
  if (code.length === 6) $("gate-form").requestSubmit();
}
$("keypad").addEventListener("click", (e) => {
  const key = e.target.closest(".key");
  if (key) pressKey(key.dataset.k);
});
// a computer keyboard works too
addEventListener("keydown", (e) => {
  if (!$("gate").classList.contains("active") || e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^[0-9]$/.test(e.key)) pressKey(e.key);
  else if (e.key === "Backspace") pressKey("del");
  else return;
  e.preventDefault();
  const btn = document.querySelector(`.key[data-k="${/^[0-9]$/.test(e.key) ? e.key : "del"}"]`);
  btn.classList.add("press");
  setTimeout(() => btn.classList.remove("press"), 120);
});
paintCells();

// Ask for the motion sensor on her very first tap on the code screen, so the
// iPhone permission pop-up is out of the way long before the candles.
// (iOS only allows this question from inside a tap.)
let motionState = "unknown";
function askMotion() {
  const D = window.DeviceMotionEvent;
  if (!D) return Promise.resolve((motionState = "unsupported"));
  if (typeof D.requestPermission !== "function") return Promise.resolve((motionState = "granted"));
  return D.requestPermission().then(
    (s) => (motionState = s),
    () => (motionState = "denied"),
  );
}
/* ---------- 0. Before we begin: she ticks each permission herself ---------- */
function setPerm(id, state, text) {
  const b = $(id);
  b.dataset.state = state;
  if (text) $(id + "-d").textContent = text;
}
function unlockAudio() {
  if (!musicAvailable || musicOn) return;
  music.muted = true;
  music.play().then(() => { if (!musicOn) music.pause(); music.muted = false; }, () => { music.muted = false; });
}
$("perm-sound").addEventListener("click", () => { unlockAudio(); setPerm("perm-sound", "on"); });
$("perm-motion").addEventListener("click", () => {
  if (motionState === "granted") return;
  askMotion().then((s) => s === "granted"
    ? setPerm("perm-motion", "on")
    : setPerm("perm-motion", "off", s === "unsupported" ? "no motion sensor here, you can tap instead" : "not allowed, that's okay, you can tap instead"));
});
// already allowed (e.g. Android)? tick it straight away
if (window.DeviceMotionEvent && typeof DeviceMotionEvent.requestPermission !== "function") { motionState = "granted"; setPerm("perm-motion", "on"); }
$("welcome-go").addEventListener("click", () => {
  unlockAudio();
  show("gate");
});

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

let gateBusy = false;
$("gate-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (gateBusy) return;
  gateBusy = true;
  const ok = (await sha256(code)) === window.PIN_HASH;
  if (!ok) gateBusy = false;
  if (!ok) {
    $("gate-error").hidden = false;
    const box = $("pin-box");
    box.classList.remove("wrong");
    void box.offsetWidth;
    box.classList.add("wrong");
    code = "";
    paintCells();
    return;
  }
  startMusic();
  heartBurst(50);
  let sealed = false;
  try { sealed = await store.isSealed(); } catch (err) { console.warn(err); }
  if (sealed) showSealed(false);
  else if (hasDraft()) resumeLetter();
  else startCard();
});

/* ============================================================
   2. The card — a stream of cards flies past, then yours lands
   ============================================================ */
const book = $("book");
let resolveCardKeepsake;
const cardKeepsakeReady = new Promise((r) => { resolveCardKeepsake = r; });
function startCard() {
  show("card");
  const layer = $("fly-layer");
  const palettes = [["#ffaecd", "#e7779b"], ["#fff5f8", "#ffc9dd"], ["#f7d9a0", "#e8b96a"], ["#ff8fb8", "#b94d76"]];
  const icons = ["♡", "✦", "❀", "♥", "✿"].map((s) => s + TEXT_STYLE);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement("div");
    c.className = "fly-card";
    const [c1, c2] = palettes[i % palettes.length];
    c.style.setProperty("--c1", c1);
    c.style.setProperty("--c2", c2);
    c.style.setProperty("--y", 8 + Math.random() * 78 + "%");
    c.style.setProperty("--arc", Math.random() * -120 + 20 + "px");
    c.style.setProperty("--d", 1.2 + Math.random() * 0.8 + "s");
    c.style.animationDelay = i * 0.09 + "s";
    c.textContent = icons[i % icons.length];
    layer.appendChild(c);
    setTimeout(() => c.remove(), 3500);
  }
  const wrap = document.querySelector(".book-wrap");
  wrap.style.visibility = "hidden";
  setTimeout(() => { wrap.style.visibility = ""; wrap.classList.add("enter"); }, 1100);
}

book.addEventListener("click", () => {
  if (book.classList.contains("lift")) return;
  // Freeze the floating pose first, so stopping the bob doesn't snap.
  book.style.transform = getComputedStyle(book).transform;
  book.style.animation = "none";
  void book.offsetWidth;
  book.style.transform = "";
  book.style.animation = "";
  // Lift and open in one continuous motion.
  book.classList.add("lift", "open");
  book.setAttribute("aria-label", "Your birthday card");
  $("card-hint").hidden = true;
  const r = book.getBoundingClientRect();
  setTimeout(() => {
    for (let i = 0; i < 3; i++) setTimeout(() => fx.burstAt(r.left + r.width * (0.2 + i * 0.3), r.top + r.height * 0.15), i * 220);
    starBurst(60, r.left + r.width / 2, r.top + r.height / 2, r.width * 0.8);
  }, 900);
  // reveal both buttons together so nothing jumps sideways
  setTimeout(async () => {
    await Promise.race([cardKeepsakeReady, wait(1500)]);
    if (keepsakes.card) popIn($("save-card"));
    popIn($("to-cake"));
  }, 2300);
});
$("to-cake").addEventListener("click", () => startCake());

/* ============================================================
   3. The cake
   ============================================================ */
const cake = $("cake-el");
const candles = [];
// Icing drips and pearl piping, placed along each tier's elliptical curve.
(function decorateCake() {
  const lengths = [9, 4, 14, 6, 11, 3, 16, 7, 12, 5];
  const arc = (x) => Math.sqrt(Math.max(0, 1 - (2 * x - 1) ** 2));
  const tiers = [["t3", 27.6, 30], ["t2", 28.3, 23], ["t1", 26.8, 17]];
  tiers.forEach(([name, e, pearls], ti) => {
    const tier = document.querySelector(`.tier.${name}`);
    const row = document.querySelector(`.pearls.p${name.slice(1)}`);
    for (let i = 0, n = 32; i <= n; i++) {
      const x = i / n;
      const d = document.createElement("span");
      d.className = "drip";
      d.style.left = `${x * 100}%`;
      d.style.width = `${3.4 + (i % 3) * 0.9}%`;
      d.style.height = `${e * arc(x) + 6 + lengths[(i + ti * 3) % lengths.length]}%`;
      tier.prepend(d);
    }
    for (let i = 0; i < pearls; i++) {
      const x = (i + 0.5) / pearls;
      const p = document.createElement("span");
      p.className = "pearl";
      p.style.left = `${x * 100}%`;
      p.style.top = `${100 - e + e * arc(x)}%`;
      row.append(p);
    }
  });
})();

(function buildCandles() {
  const box = $("candles");
  const colors = ["#f27aa5", "#e3b55f", "#b48fdc", "#e0608e", "#f5a3c0", "#9fc7ea"];
  // Every candle gets its own column across the oval top, and the depth
  // zigzags front/back, so no candle hides another. Positions are percentages
  // of the top face, so each base sits on the icing.
  const depth = [0.7, -0.6, 0.15, -0.85, 0.5, -0.25, 0.85, -0.5, 0, -0.75, 0.6, -0.15, 0.8, -0.65, 0.3, -0.4, 0.65];
  for (let k = 0; k < CANDLE_COUNT; k++) {
    const x = 11 + (k * 78) / (CANDLE_COUNT - 1);
    const room = 36 * Math.sqrt(Math.max(0, 1 - ((x - 50) / 47) ** 2)); // half-depth of the oval at this x
    const y = 50 + room * depth[k % depth.length];
    const c = document.createElement("div");
    c.className = "candle";
    c.style.left = x.toFixed(2) + "%";
    c.style.top = y.toFixed(2) + "%";
    c.style.zIndex = Math.round(y); // nearer candles draw in front
    c.style.setProperty("--c", colors[k % colors.length]);
    c.innerHTML = '<span class="halo"></span><span class="flame"></span>';
    box.appendChild(c);
    candles.push(c);
  }
})();

let phase = "idle"; // idle → lighting → wish → blowing → done
let replayMode = false;

function startCake() {
  phase = "idle";
  clearTimeout(relightTimer);
  relights = 0;
  candles.forEach((c) => c.classList.remove("lit", "out"));
  cake.classList.remove("lit", "celebrate");
  $("cake-stage").classList.remove("lit", "bright");
  $("cake-title").classList.remove("write", "shimmer");
  cake.style.setProperty("--wind", 0);
  $("cake-over").textContent = "Make it glow";
  $("cake-title").textContent = "Your Birthday Cake";
  $("cake-msg").textContent = "17 little candles, one for every year of you.";
  ["blow-btn", "mic-btn", "tap-btn", "to-letter"].forEach((id) => { $(id).hidden = true; });
  $("blow-note").hidden = true;
  $("wish-ring").hidden = true;
  $("light-btn").hidden = false;
  show("cake");
}

function sparkAt(candle) {
  for (let i = 0; i < 6; i++) {
    const s = document.createElement("span");
    s.className = "spark";
    s.style.left = "0px";
    s.style.bottom = "100%";
    s.style.setProperty("--sx", Math.random() * 40 - 20 + "px");
    s.style.setProperty("--sy", -10 - Math.random() * 25 + "px");
    candle.appendChild(s);
    setTimeout(() => s.remove(), 650);
  }
}

$("light-btn").addEventListener("click", async () => {
  if (phase !== "idle") return;
  phase = "lighting";
  keepAwake();
  $("light-btn").hidden = true;
  document.body.classList.add("lights-out");
  $("cake-over").textContent = "Lights off…";
  $("cake-msg").textContent = "";
  await wait(1400);
  // sweep left → right across the rows, like a match moving over the cake
  const order = [...candles].sort((a, b) => parseFloat(a.style.left) - parseFloat(b.style.left) || a.style.zIndex - b.style.zIndex);
  for (const [i, c] of order.entries()) {
    c.classList.add("lit");
    sparkAt(c);
    if (i === 2) { cake.classList.add("lit"); $("cake-stage").classList.add("lit"); }
    await wait(130);
  }
  fx.embers(cake);
  await wait(700);
  phase = "wish";
  $("cake-over").textContent = "Close your eyes";
  $("cake-title").textContent = "Make a Wish";
  $("cake-msg").textContent = "Make a wish for your 17th year, Nampan…";
  const ring = $("wish-ring");
  ring.hidden = false;
  const t0 = performance.now();
  await new Promise((done) => {
    const step = (t) => {
      const p = Math.min(1, (t - t0) / WISH_MS);
      ring.style.setProperty("--p", (p * 100).toFixed(1));
      p < 1 ? requestAnimationFrame(step) : done();
    };
    requestAnimationFrame(step);
  });
  ring.hidden = true;
  popIn($("blow-btn"));
});

/* --- blowing: shake the phone (primary), mic or tap as backups --- */
let motionOn = false;
let lastHit = 0;
let wind = 0;
let windRaf = 0;
let micStop = null;

function setWind(v) {
  wind = Math.max(-40, Math.min(40, v));
  cake.style.setProperty("--wind", wind.toFixed(1));
  if (!windRaf) {
    const decay = () => {
      wind *= 0.88;
      cake.style.setProperty("--wind", wind.toFixed(1));
      windRaf = Math.abs(wind) > 0.5 ? requestAnimationFrame(decay) : 0;
    };
    windRaf = requestAnimationFrame(decay);
  }
}

function onMotion(e) {
  if (phase !== "blowing") return;
  let a = e.acceleration;
  let mag;
  if (a && a.x != null) {
    mag = Math.hypot(a.x, a.y, a.z);
  } else {
    a = e.accelerationIncludingGravity;
    if (!a || a.x == null) return;
    mag = Math.abs(Math.hypot(a.x, a.y, a.z) - 9.81);
  }
  if (mag > 3) setWind((a.x || 0) * 3 + (Math.random() - 0.5) * 10);
  const now = performance.now();
  if (mag > 13 && now - lastHit > 160) {
    lastHit = now;
    blowOut(mag > 26 ? 3 : mag > 19 ? 2 : 1);
  }
}

function showNote(text) { $("blow-note").textContent = text; $("blow-note").hidden = false; }

$("blow-btn").addEventListener("click", () => {
  if (phase !== "wish") return;
  $("blow-btn").hidden = true;

  // Usually already allowed on the code screen; otherwise ask now (still inside a tap).
  const ask = motionState === "granted" || motionState === "unsupported" ? Promise.resolve(motionState) : askMotion();

  phase = "blowing";
  $("cake-over").textContent = "Now…";
  $("cake-title").textContent = "Blow Them Out!";
  $("cake-msg").textContent = "Shake your phone to blow out the candles!";

  // shake and blow both work at the same time
  const micOn = micState === "granted" ? startMic() : Promise.resolve(false);
  // a moment of quiet while she blows, so the song can't be heard as a breath
  if (micState === "granted" && musicOn) { music.pause(); musicHeld = true; }
  Promise.all([ask.catch(() => "denied"), micOn]).then(([state, mic]) => {
    if (state === "granted") {
      addEventListener("devicemotion", onMotion);
      motionOn = true;
    }
    if (state === "granted" && mic) $("cake-msg").textContent = "Shake your phone or blow into it!";
    else if (mic) $("cake-msg").textContent = "Blow into your phone to put them out!";
    if (state !== "granted" && !mic) {
      showNote(state === "unsupported"
        ? "This device has no motion sensor, so blow into the mic or tap instead."
        : "Motion access was turned off, so blow into the mic or tap instead.");
      popIn($("mic-btn"));
      popIn($("tap-btn"));
      return;
    }
    setTimeout(() => { if (phase === "blowing") popIn($("tap-btn")); }, 8000);
  });
});

$("tap-btn").addEventListener("click", () => { setWind(25); blowOut(3); });

// Listen to the mic: a strong breath blows candles out. The audio context is
// created right away so it still counts as part of the tap on iPhone.
function startMic() {
  if (micStop) return Promise.resolve(true);
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || !navigator.mediaDevices?.getUserMedia) return Promise.resolve(false);
  const ctx = new AC();
  ctx.resume(); // iPhone starts audio contexts suspended
  return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false } })
    .then((stream) => {
      const an = ctx.createAnalyser();
      an.fftSize = 1024;
      ctx.createMediaStreamSource(stream).connect(an);
      const data = new Uint8Array(an.fftSize);
      let raf, loud = 0;
      const tick = () => {
        an.getByteTimeDomainData(data);
        let sum = 0;
        for (const v of data) sum += (v - 128) * (v - 128);
        const rms = Math.sqrt(sum / data.length);
        if (rms > 12) setWind(rms * 0.8 * (Math.random() > 0.5 ? 1 : -1));
        const now = performance.now();
        // a real breath is loud for several frames in a row; talking or music isn't
        loud = rms > 26 ? loud + 1 : 0;
        if (loud >= 4 && now - lastHit > 220) { lastHit = now; blowOut(1); }
        raf = requestAnimationFrame(tick);
      };
      tick();
      micStop = () => { cancelAnimationFrame(raf); stream.getTracks().forEach((t) => t.stop()); ctx.close(); micStop = null; };
      return true;
    })
    .catch(() => { ctx.close(); return false; });
}
$("mic-btn").addEventListener("click", async () => {
  $("mic-btn").hidden = true;
  if (await startMic()) showNote("Blow gently into the bottom of your phone ♡");
  else showNote("Couldn't use the mic, so just tap to blow ♡");
});

// stop blowing before they're all out and the candles come back, like trick candles
const RELIGHT_MS = 2200;
let relightTimer = 0;
let relights = 0;
function scheduleRelight() {
  clearTimeout(relightTimer);
  relightTimer = setTimeout(relightAll, RELIGHT_MS);
}
function relightAll() {
  if (phase !== "blowing") return;
  const out = candles.filter((c) => c.classList.contains("out"));
  if (!out.length) return;
  relights++;
  $("cake-msg").textContent = relights === 1
    ? "Oh no, they came back! Blow them all out in one go ✦"
    : "Keep going without stopping, you can do it ♡";
  out.forEach((c, i) => setTimeout(() => {
    if (phase !== "blowing") return;
    c.classList.remove("out");
    c.classList.add("lit");
    sparkAt(c);
  }, i * 90));
}

function blowOut(n) {
  if (phase !== "blowing") return;
  const lit = candles.filter((c) => c.classList.contains("lit"));
  lit.sort(() => Math.random() - 0.5).slice(0, n).forEach((c) => {
    c.classList.remove("lit");
    c.classList.add("out");
    for (const extra of ["", " s2"]) {
      const s = document.createElement("span");
      s.className = "smoke" + extra;
      s.style.setProperty("--sx", (wind > 0 ? 1 : -1) * (6 + Math.random() * 16) + "px");
      c.appendChild(s);
      setTimeout(() => s.remove(), 2600);
    }
  });
  cake.classList.remove("wobble");
  void cake.offsetWidth;
  cake.classList.add("wobble");
  const left = candles.filter((c) => c.classList.contains("lit")).length;
  if (left > 0) {
    $("cake-msg").textContent = left === 1 ? "Just one more!" : `${left} candles left… keep going!`;
    scheduleRelight();
  } else {
    clearTimeout(relightTimer);
    allOut();
  }
}

async function allOut() {
  phase = "done";
  if (musicHeld) { musicHeld = false; setTimeout(() => music.play().catch(() => {}), 2600); } // the song returns with the fireworks
  if (motionOn) { removeEventListener("devicemotion", onMotion); motionOn = false; }
  if (micStop) { micStop(); micStop = null; }
  ["mic-btn", "tap-btn"].forEach((id) => { $(id).hidden = true; });
  $("blow-note").hidden = true;
  fx.embers(null);
  cake.classList.remove("lit");
  $("cake-stage").classList.remove("lit");
  $("cake-over").textContent = "";
  $("cake-title").textContent = "";
  $("cake-msg").textContent = "";

  // a breath of darkness while the smoke curls up…
  await wait(1300);

  // …fireworks light up the dark room…
  const shots = [[0.25, 0.2], [0.75, 0.16], [0.5, 0.1], [0.2, 0.3], [0.8, 0.28], [0.5, 0.22]];
  shots.forEach(([x, y], i) => setTimeout(() => fx.firework(innerWidth * x, innerHeight * y), i * 330));
  await wait(2600);

  // …then the light bursts out of the cake and the room turns bright
  const r = cake.getBoundingClientRect();
  const bloom = $("bloom");
  bloom.style.setProperty("--bx", r.left + r.width / 2 + "px");
  bloom.style.setProperty("--by", r.top + r.height * 0.3 + "px");
  bloom.classList.remove("go");
  void bloom.offsetWidth;
  bloom.classList.add("go");
  document.body.classList.add("fast-room");
  await wait(420);
  document.body.classList.remove("lights-out");
  setTimeout(() => document.body.classList.remove("fast-room"), 800);
  $("cake-stage").classList.add("bright");
  cake.classList.add("celebrate");
  grandReveal();
  setTimeout(() => heartBurst(120), 200);
  fx.rain(6500);
  setTimeout(() => { for (let i = 0; i < 5; i++) setTimeout(() => fx.firework(), i * 380); }, 1400);

  const title = $("cake-title");
  $("cake-over").textContent = "Your wish is on its way";
  title.textContent = "Happy 17th Birthday!";
  title.classList.add("shimmer");
  await wait(1200);
  $("cake-msg").textContent = "May every single wish come true, Nampan ♡";
  await wait(2200);
  $("to-letter").textContent = replayMode ? "Back to my letter ✉" : "One more surprise ✉";
  popIn($("to-letter"));
}

$("to-letter").addEventListener("click", () => {
  if (replayMode) showSealed(false);
  else startLetter();
});

/* ============================================================
   4. Letter to future self
   ============================================================ */
const envelope = $("envelope");
const form = $("letter-form");
let confirming = false;

// keep a draft on this phone so nothing is lost if the page closes before sealing
const DRAFT_KEY = "nampan-letter-draft";
const fields = ["q1", "q2", "q3", "q4", "q5"];
const timeNow = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
function setSaved(text) {
  const el = $("autosave");
  el.textContent = text;
  el.classList.add("flash");
  clearTimeout(setSaved.t);
  setSaved.t = setTimeout(() => el.classList.remove("flash"), 900);
}
function saveDraft() {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(Object.fromEntries(fields.map((id) => [id, $(id).value]))));
    setSaved(`Saved on this phone · ${timeNow()}`);
  } catch {
    $("autosave").textContent = "Couldn't save on this phone (private browsing?) — keep this page open";
  }
}
function readDraft() {
  try { return JSON.parse(localStorage.getItem(DRAFT_KEY) || "{}"); } catch { return {}; }
}
function hasDraft() { return fields.some((id) => (readDraft()[id] || "").trim()); }
function loadDraft() {
  const d = readDraft();
  fields.forEach((id) => { if (d[id]) $(id).value = d[id]; });
  if (hasDraft()) setSaved("Your letter is just as you left it ♡");
}
let draftTimer;
fields.forEach((id) => $(id).addEventListener("input", () => {
  clearTimeout(draftTimer);
  draftTimer = setTimeout(saveDraft, 400);
  draftDirty = true;
  clearTimeout(draftImageTimer);
  draftImageTimer = setTimeout(renderDraftImage, 1500);
}));
// iPhone can close the tab at any time once it's in the background
addEventListener("pagehide", () => { if (!form.hidden) saveDraft(); });
document.addEventListener("visibilitychange", () => { if (document.hidden && !form.hidden) saveDraft(); });

// a picture of the letter so far, re-drawn a moment after she stops typing
let draftDirty = true;
let draftImageTimer;
function letterSpec(answers, intro) {
  const titles = ["Who I am right now", "What I want to achieve this year", "My dreams for my life", "Something I never want to forget", "A message to 18-year-old me"];
  return {
    heading: "Dear Future Me,",
    intro,
    sections: titles.map((t, i) => [t, (answers[i] || "").trim()]).filter(([, txt]) => txt),
    sign: "— Nampan, age 17",
    footer: "Written on my 17th birthday · 4 December 2026",
  };
}
async function renderDraftImage() {
  if (form.hidden) return;
  draftDirty = false;
  await prepareKeepsake("draft", letterSpec(fields.map((id) => $(id).value), "To be opened on my 18th birthday, 4 December 2027."), "Nampan-letter-to-future-me.png");
}
$("save-draft").addEventListener("click", async () => {
  if (!fields.some((id) => $(id).value.trim())) {
    setSaved("Write a little first, then you can save a picture of it ♡");
    return;
  }
  if (draftDirty || !keepsakes.draft) { clearTimeout(draftImageTimer); await renderDraftImage(); }
  saveKeepsake("draft");
});

function startLetter() {
  loadDraft();
  show("letter");
}
// coming back after the page was closed mid-letter: skip straight to the paper
function resumeLetter() {
  loadDraft();
  envelope.classList.add("open");
  $("env-stage").hidden = true;
  $("env-hint").hidden = true;
  $("env-over").textContent = "Written on your 17th birthday";
  form.hidden = false;
  show("letter");
  renderDraftImage();
}

envelope.addEventListener("click", async () => {
  if (envelope.classList.contains("open") || phase === "sealing") return;
  // freeze the floating pose so stopping the bob doesn't snap
  envelope.style.transform = getComputedStyle(envelope).transform;
  envelope.style.animation = "none";
  void envelope.offsetWidth;
  envelope.style.transition = "transform .5s cubic-bezier(.22, 1, .36, 1)";
  envelope.style.transform = "";
  envelope.style.animation = "";
  envelope.classList.add("open");
  setTimeout(() => { envelope.style.transition = ""; }, 600);
  $("env-hint").hidden = true;
  petalShower(50);
  await wait(1700);
  $("env-stage").classList.add("leave");
  await wait(600);
  $("env-stage").hidden = true;
  $("env-over").textContent = "Written on your 17th birthday";
  form.hidden = false;
  form.classList.add("unfold");
  renderDraftImage();
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!confirming) {
    confirming = true;
    $("seal-warn").hidden = false;
    $("seal-cancel").hidden = false;
    $("save-draft").hidden = true;
    $("seal-btn").textContent = "Yes, seal it ♡";
    $("seal-warn").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  const btn = $("seal-btn");
  btn.disabled = true;
  btn.textContent = "Sealing…";
  $("letter-error").hidden = true;
  try {
    await store.seal({
      who: $("q1").value.trim(),
      goals: $("q2").value.trim(),
      dreams: $("q3").value.trim(),
      remember: $("q4").value.trim(),
      message: $("q5").value.trim(),
    });
  } catch (err) {
    console.error(err);
    $("letter-error").textContent = "Couldn't save your letter. Check the internet and try again — nothing was lost.";
    $("letter-error").hidden = false;
    btn.disabled = false;
    btn.textContent = "Try sealing again";
    return;
  }
  try { localStorage.removeItem(DRAFT_KEY); } catch {}
  clearTimeout(draftTimer);
  clearTimeout(draftImageTimer);
  await sealAnimation();
  // Drop the writing fields, so shaking the phone on a cake replay can't
  // bring up iOS's "Undo Typing" pop-up.
  form.remove();
  showSealed(true);
});

$("seal-cancel").addEventListener("click", () => {
  confirming = false;
  $("seal-warn").hidden = true;
  $("seal-cancel").hidden = true;
  $("save-draft").hidden = false;
  $("seal-btn").textContent = "Seal my letter";
});

async function sealAnimation() {
  phase = "sealing";
  // glide back to the top first, then close the letter like a card
  if (window.scrollY > 0) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    for (let i = 0; i < 30 && window.scrollY > 2; i++) await wait(50);
    window.scrollTo(0, 0);
  }
  form.classList.remove("unfold");
  form.classList.add("fold");
  await wait(1050);
  form.hidden = true;
  $("env-over").textContent = "Sealing it with love";
  const stage = $("env-stage");
  stage.classList.remove("leave");
  stage.hidden = false;
  stage.classList.add("return");
  await wait(700);
  envelope.classList.add("closing"); // 1. the letter slides down into the envelope
  await wait(800);
  envelope.classList.remove("open"); // 2. then the flap folds shut over it
  await wait(750);
  envelope.classList.add("stamp"); // 3. the wax seal is pressed on
  envelope.classList.remove("closing");
  { const r = envelope.getBoundingClientRect(); starBurst(36, r.left + r.width / 2, r.top + r.height / 2, r.width * 0.6); };
  await wait(900);
  envelope.classList.add("fly-away");
  await wait(1400);
}

/* ============================================================
   5. Sealed / countdown / open
   ============================================================ */
let countdownTimer;
function showSealed(justSealed) {
  show("sealed");
  replayMode = true;
  if (justSealed) grandReveal(["✦", "✧", "★", "⋆"], ["#c7a6e8", "#f7d9a0", "#e8b96a", "#ffffff", "#ff8fb8"]);
  const els = { d: $("c-days"), h: $("c-hours"), m: $("c-mins"), s: $("c-secs") };
  const bump = (el, val) => {
    if (el.textContent === val) return;
    el.textContent = val;
    el.classList.remove("pop");
    void el.offsetWidth;
    el.classList.add("pop");
  };
  const tick = () => {
    let diff = Math.floor((UNLOCK_AT.getTime() - Date.now()) / 1000);
    if (diff <= 0) {
      clearInterval(countdownTimer);
      $("counter").hidden = true;
      $("sealed-over").textContent = "Your letter is ready";
      $("sealed-title").textContent = "Happy 18th Birthday!";
      popIn($("open-letter"));
      return;
    }
    const d = Math.floor(diff / 86400); diff -= d * 86400;
    const h = Math.floor(diff / 3600); diff -= h * 3600;
    const m = Math.floor(diff / 60);
    const s = diff - m * 60;
    els.d.textContent = d;
    bump(els.h, String(h).padStart(2, "0"));
    bump(els.m, String(m).padStart(2, "0"));
    bump(els.s, String(s).padStart(2, "0"));
  };
  clearInterval(countdownTimer);
  tick();
  countdownTimer = setInterval(tick, 1000);
}

$("replay").addEventListener("click", () => { replayMode = true; startCake(); });

$("open-letter").addEventListener("click", async () => {
  $("sealed-error").hidden = true;
  const btn = $("open-letter");
  btn.disabled = true;
  try {
    const { answers: a, sealedAt } = await store.read();
    const body = $("read-body");
    body.replaceChildren();
    const h = document.createElement("h2");
    h.className = "script-title small";
    h.textContent = "Dear Future Me,";
    const intro = document.createElement("p");
    intro.className = "paper-intro";
    intro.textContent = `Written on ${sealedAt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}, when I turned 17.`;
    body.append(h, intro);
    [
      ["Who I was", a.who],
      ["What I wanted to achieve", a.goals],
      ["My dreams", a.dreams],
      ["What I never wanted to forget", a.remember],
      ["My message to you", a.message],
    ].filter(([, t]) => t).forEach(([title, text]) => {
      const h3 = document.createElement("h3");
      h3.textContent = title;
      const p = document.createElement("p");
      p.className = "answer";
      p.textContent = text; // plain text only, never HTML
      body.append(h3, p);
    });
    const sign = document.createElement("p");
    sign.className = "paper-sign";
    sign.textContent = "— Nampan, age 17";
    body.append(sign);
    show("read");
    grandReveal(["❀", "✿", "♡", "❁"], ["#ff8fb8", "#e7779b", "#f7d9a0", "#ffc9dd", "#ffffff"]);
  } catch (err) {
    console.error(err);
    $("sealed-error").textContent = "Your letter isn't ready yet, or the internet dropped. Try again in a moment.";
    $("sealed-error").hidden = false;
  } finally {
    btn.disabled = false;
  }
});

/* ============================================================
   Writing lines grow with the text (fallback for browsers
   without CSS field-sizing, e.g. older iPhones)
   ============================================================ */
if (!(window.CSS && CSS.supports("field-sizing", "content"))) {
  const grow = (ta) => { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + 2 + "px"; };
  document.querySelectorAll(".paper textarea").forEach((ta) => {
    ta.addEventListener("input", () => grow(ta));
    new ResizeObserver(() => grow(ta)).observe(ta.parentElement);
  });
  const regrowAll = () => document.querySelectorAll(".paper textarea").forEach(grow);
  $("letter-form").addEventListener("animationend", regrowAll);
  window.__regrow = regrowAll;
}

/* ============================================================
   Save to Photos — draws a keepsake picture, then opens the
   iPhone share sheet ("Save Image"). Falls back to a dialog
   where she can press-and-hold the picture.
   ============================================================ */
function drawHeart(c, x, y, s) {
  const k = s / 32; // same path as the SVG heart on the card (viewBox 32 x 29)
  c.save();
  c.translate(x, y); c.scale(k, k);
  c.fillStyle = "#d4568a";
  c.fill(new Path2D("M16 28.5C6.5 21.6 1 16.2 1 9.6 1 4.9 4.6 1.2 9.1 1.2c2.8 0 5.3 1.4 6.9 3.7 1.6-2.3 4.1-3.7 6.9-3.7C27.4 1.2 31 4.9 31 9.6c0 6.6-5.5 12-15 18.9z"));
  c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 1.8; c.lineCap = "round";
  c.stroke(new Path2D("M8.2 5.2c-2 .4-3.4 2.2-3.5 4.4"));
  c.restore();
}
async function drawKeepsake({ heading, intro, sections, sign, footer }) {
  await Promise.all([
    document.fonts.load('96px "Great Vibes"'),
    document.fonts.load('44px "Cormorant Garamond"'),
    document.fonts.load('italic 40px "Cormorant Garamond"'),
  ]).catch(() => {});
  const Wd = 1080, pad = 110, inner = Wd - pad * 2;
  const meas = document.createElement("canvas").getContext("2d");
  // Break into words with Intl.Segmenter (Thai is written without spaces),
  // and split anything still too wide character by character, so no line can
  // ever run off the picture.
  const seg = typeof Intl !== "undefined" && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: "word" }) : null;
  const pieces = (para) => seg ? [...seg.segment(para)].map((s) => s.segment) : para.split(/(\s+)/);
  const wrap = (text, font, width) => {
    meas.font = font;
    const fits = (s) => meas.measureText(s).width <= width;
    const out = [];
    for (const para of String(text).replace(/\r/g, "").split("\n")) {
      let line = "";
      for (const piece of pieces(para)) {
        if (fits(line + piece)) { line += piece; continue; }
        if (line.trim()) out.push(line.trimEnd());
        line = /^\s+$/.test(piece) ? "" : piece;
        while (!fits(line)) { // a single piece wider than the page
          let n = line.length - 1;
          while (n > 1 && !fits(line.slice(0, n))) n--;
          out.push(line.slice(0, n));
          line = line.slice(n);
        }
      }
      out.push(line.trimEnd());
    }
    return out;
  };
  const TH = '"Sukhumvit Set", Thonburi, "Noto Sans Thai", sans-serif'; // Thai letters fall back here
  const F = {
    head: `104px "Great Vibes", ${TH}`,
    intro: `italic 40px "Cormorant Garamond", ${TH}`,
    h: `70px "Great Vibes", ${TH}`,
    body: `44px "Cormorant Garamond", ${TH}`,
    sign: `72px "Great Vibes", ${TH}`,
    foot: `600 26px "Cormorant Garamond", ${TH}`,
  };
  // lay out first to know the height
  const blocks = [];
  let y = 250;
  blocks.push({ t: "center", font: F.head, color: "#c9497a", lines: [heading], lh: 120 }); y += 120;
  if (intro) { const l = wrap(intro, F.intro, inner); blocks.push({ t: "center", font: F.intro, color: "#7c4a63", lines: l, lh: 56 }); y += l.length * 56 + 30; }
  for (const [h, txt] of sections) {
    if (h) { blocks.push({ t: "left", font: F.h, color: "#b94d76", lines: [h], lh: 86, gap: 26 }); y += 112; }
    const l = wrap(txt, F.body, inner);
    blocks.push({ t: "left", font: F.body, color: "#5a3a49", lines: l, lh: 68 }); y += l.length * 68 + 18;
  }
  // a trailing ♥ is drawn as the same vector heart as on the card, not an emoji
  const heart = /\s*♥\s*$/.test(sign);
  const signLines = sign.replace(/\s*♥\s*$/, "").split("\n");
  blocks.push({ t: "right", font: F.sign, color: "#c9497a", lines: signLines, lh: 84, gap: 30, heart }); y += signLines.length * 84 + 30;
  // the picture is as tall as the words need (never shorter than 4:5), so the
  // card isn't stretched into a tall, half-empty page
  const Ht = Math.max(1350, y + 230);

  // iPhone refuses canvases above ~16.7 million pixels; shrink very long letters
  const k = Math.min(1, 14000 / Ht);
  const cv = document.createElement("canvas");
  cv.width = Math.round(Wd * k); cv.height = Math.round(Ht * k);
  const c = cv.getContext("2d");
  c.scale(k, k);
  const bg = c.createLinearGradient(0, 0, Wd, Ht);
  bg.addColorStop(0, "#ffe3ee"); bg.addColorStop(0.5, "#fff5f8"); bg.addColorStop(1, "#ffc9dd");
  c.fillStyle = bg; c.fillRect(0, 0, Wd, Ht);
  // scattered hearts
  c.font = '40px serif';
  for (let i = 0; i < 40; i++) {
    c.globalAlpha = 0.12 + Math.random() * 0.2;
    c.fillStyle = Math.random() < 0.5 ? "#ff8fb8" : "#e8b96a";
    c.font = `${24 + Math.random() * 40}px serif`;
    c.fillText(Math.random() < 0.7 ? "♥︎" : "✦", Math.random() * Wd, Math.random() * Ht);
  }
  c.globalAlpha = 1;
  // paper
  const px = 50, py = 120, pw = Wd - 100, ph = Ht - 240;
  c.save();
  c.shadowColor = "rgba(124,74,99,.28)"; c.shadowBlur = 50; c.shadowOffsetY = 18;
  c.fillStyle = "#fffaf6";
  c.beginPath(); c.roundRect(px, py, pw, ph, 36); c.fill();
  c.restore();
  c.strokeStyle = "rgba(232,185,106,.7)"; c.lineWidth = 3;
  c.beginPath(); c.roundRect(px + 22, py + 22, pw - 44, ph - 44, 22); c.stroke();
  // text
  y = 250;
  for (const b of blocks) {
    y += b.gap || 0;
    c.font = b.font; c.fillStyle = b.color;
    c.textAlign = b.t === "center" ? "center" : b.t === "right" ? "right" : "left";
    const x = b.t === "center" ? Wd / 2 : b.t === "right" ? Wd - pad : pad;
    b.lines.forEach((line, i) => {
      y += b.lh;
      const base = y - b.lh * 0.25;
      if (b.heart && i === b.lines.length - 1) {
        const s = 46; // heart size
        c.fillText(line, x - s - 14, base);
        drawHeart(c, x - s, base - s * 0.86, s);
      } else c.fillText(line, x, base);
    });
    if (b.t === "center" && b.font === F.intro) y += 30;
    else if (b.font === F.body) y += 18;
  }
  c.font = F.foot; c.fillStyle = "#7c4a63"; c.textAlign = "center";
  c.fillText(footer.toUpperCase().split("").join(" "), Wd / 2, Ht - 160);
  return new Promise((res) => cv.toBlob(res, "image/png"));
}

const keepsakes = {};
const keepsakeRuns = {};
async function prepareKeepsake(key, spec, filename) {
  const run = (keepsakeRuns[key] = (keepsakeRuns[key] || 0) + 1);
  try {
    const blob = await drawKeepsake(spec);
    if (!blob || run !== keepsakeRuns[key]) return; // a newer picture is on its way
    if (keepsakes[key]) URL.revokeObjectURL(keepsakes[key].url);
    keepsakes[key] = { blob, file: new File([blob], filename, { type: "image/png" }), url: URL.createObjectURL(blob) };
  } catch (err) { console.warn("keepsake", err); }
}

async function saveKeepsake(key) {
  const k = keepsakes[key];
  if (!k) return;
  // call share straight away so iPhone still counts it as part of the tap
  if (navigator.canShare && navigator.canShare({ files: [k.file] })) {
    try { await navigator.share({ files: [k.file] }); return; }
    catch (err) { if (err && err.name === "AbortError") return; }
  }
  $("save-img").src = k.url;
  $("save-download").href = k.url;
  $("save-download").download = k.file.name;
  $("save-dialog").showModal();
}
$("save-close").addEventListener("click", () => $("save-dialog").close());
$("save-dialog").addEventListener("click", (e) => { if (e.target === $("save-dialog")) $("save-dialog").close(); });

// the birthday card
function cardSpec() {
  const ps = [...document.querySelectorAll(".book-page p")];
  return {
    heading: "Happy Birthday",
    intro: "Nampan · 17",
    sections: [[ps[0].textContent.trim(), ps.slice(1, -1).map((p) => p.textContent.trim()).join("\n\n")]],
    sign: ps[ps.length - 1].innerText.trim() + " ♥",
    footer: "4 December 2026 · 8 months of us",
  };
}
$("save-card").addEventListener("click", () => saveKeepsake("card"));
// Render the card image only after the opening animation, so the heavy
// canvas work can't make the card stutter while it opens.
new MutationObserver((_, obs) => {
  if (!book.classList.contains("open")) return;
  obs.disconnect();
  setTimeout(() => {
    if (!keepsakes.card) resolveCardKeepsake(prepareKeepsake("card", cardSpec(), "Nampan-17th-birthday-card.png"));
  }, 1300);
}).observe(book, { attributes: true, attributeFilter: ["class"] });

// the letter, once it opens next year
$("save-letter").addEventListener("click", () => saveKeepsake("letter"));
new MutationObserver(() => {
  if ($("read").classList.contains("active") && !keepsakes.letter) {
    const body = $("read-body");
    const hs = [...body.querySelectorAll("h3")];
    prepareKeepsake("letter", {
      heading: "Dear Future Me,",
      intro: body.querySelector(".paper-intro")?.textContent || "",
      sections: hs.map((h) => [h.textContent, h.nextElementSibling.textContent]),
      sign: "— Nampan, age 17",
      footer: "Opened on my 18th birthday",
    }, "Nampan-letter-to-future-me.png").then(() => popIn($("save-letter")));
  }
}).observe($("read"), { attributes: true, attributeFilter: ["class"] });
