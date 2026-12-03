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
  book.classList.add("lift"); // the card rises toward her first…
  book.setAttribute("aria-label", "Your birthday card");
  $("card-hint").hidden = true;
  setTimeout(() => {
    book.classList.add("open"); // …then the cover swings open
    const r = book.getBoundingClientRect();
    setTimeout(() => {
      for (let i = 0; i < 3; i++) setTimeout(() => fx.burstAt(r.left + r.width * (0.2 + i * 0.3), r.top + r.height * 0.15), i * 220);
      heartBurst(60);
    }, 500);
  }, 380);
  // reveal both buttons together so nothing jumps sideways
  setTimeout(async () => {
    await Promise.race([cardKeepsakeReady, wait(1500)]);
    if (keepsakes.card) popIn($("save-card"));
    popIn($("to-cake"));
  }, 2900);
});
$("to-cake").addEventListener("click", () => startCake());
