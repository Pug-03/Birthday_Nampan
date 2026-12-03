/* ============================================================
   Nampan's 17th birthday — interactions
   (code + Firebase settings live in js/config.js)
   ============================================================ */

const CANDLE_COUNT = 17;
const UNLOCK_AT = new Date("2027-12-03T17:00:00Z"); // 4 Dec 2027, 00:00 Bangkok time
const WISH_MS = 6000;
const LOCAL_KEY = "nampan-letter-2026";

const $ = (id) => document.getElementById(id);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function show(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
  window.scrollTo(0, 0);
}

/* ============================================================
   Floating hearts & bursts (same recipe as the 3-months site)
   ============================================================ */
const TEXT_STYLE = "\uFE0E"; // line-art symbols instead of colour emoji
const SYMBOLS = ["♡", "❤", "✿", "✦", "❀", "♥"].map((s) => s + TEXT_STYLE);
const particleLayer = $("particles");
const burstLayer = $("particles-front");

function spawnParticle() {
  const p = document.createElement("span");
  p.className = "particle";
  p.textContent = SYMBOLS[(Math.random() * SYMBOLS.length) | 0];
  p.style.left = Math.random() * 100 + "vw";
  p.style.fontSize = 12 + Math.random() * 22 + "px";
  p.style.setProperty("--drift", Math.random() * 160 - 80 + "px");
  p.style.setProperty("--max-opacity", (0.4 + Math.random() * 0.5).toFixed(2));
  const dur = 9 + Math.random() * 8;
  p.style.animationDuration = dur + "s";
  particleLayer.appendChild(p);
  setTimeout(() => p.remove(), dur * 1000 + 200);
}
setInterval(spawnParticle, 420);
for (let i = 0; i < 14; i++) setTimeout(spawnParticle, i * 200);

function grandReveal() {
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

  const COLORS = ["#ff8fb8", "#e7779b", "#f7d9a0", "#ffaecd", "#ffffff"];
  const ICONS = ["♡", "❤", "✦", "✿", "❀", "★"].map((s) => s + TEXT_STYLE);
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

/* ============================================================
   1. Password
   ============================================================ */
const pin = $("pin");
const cells = [...document.querySelectorAll(".pin-cells span")];
function paintCells() {
  const n = pin.value.length;
  cells.forEach((c, i) => {
    c.classList.toggle("filled", i < n);
    c.classList.toggle("current", i === Math.min(n, 5));
  });
}
pin.addEventListener("input", () => {
  pin.value = pin.value.replace(/\D/g, "").slice(0, 6);
  $("gate-error").hidden = true;
  paintCells();
  if (pin.value.length === 6) $("gate-form").requestSubmit();
});
pin.addEventListener("focus", paintCells);

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

let gateBusy = false;
$("gate-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  if (gateBusy) return;
  gateBusy = true;
  const ok = (await sha256(pin.value)) === window.PIN_HASH;
  if (!ok) gateBusy = false;
  if (!ok) {
    $("gate-error").hidden = false;
    const box = $("pin-box");
    box.classList.remove("wrong");
    void box.offsetWidth;
    box.classList.add("wrong");
    pin.value = "";
    paintCells();
    pin.focus();
    return;
  }
  pin.blur();
  startMusic();
  heartBurst(50);
  let sealed = false;
  try { sealed = await store.isSealed(); } catch (err) { console.warn(err); }
  if (sealed) showSealed(false);
  else startCard();
});
