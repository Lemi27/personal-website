import { MAX, axisFor, solve, width } from "./fit.js";

const root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
root.classList.add("js");

/* ---------- The elastic name ----------
   Each letter's width is a spring. All springs are identical and every target adds up to the same
   total, so the line keeps its length on every frame, not only at rest. */
const h1 = document.querySelector("h1");
const rows = [...h1.querySelectorAll(".word")].map(word => {
  const letters = [...word.children].map(el => ({
    el, t: JSON.parse(el.dataset.t), lsb: el.dataset.l === "0" ? [0, 0, 0] : JSON.parse(el.dataset.l),
    rest: +el.dataset.w, left: parseFloat(el.style.left), v: 0,
  }));
  const t = letters.map(l => l.t), rest = letters.map(l => l.rest);
  const total = letters.reduce((s, l) => s + (l.w = width(l.t, l.rest)), 0);

  // Widths with the stretch centred on letter `at` (may fall between two letters).
  const pose = (at, pull) => {
    const near = letters.map((_, i) => Math.exp(-((i - at) ** 2) / .42));
    const goal = near.map((g, i) => {
      const side = Math.exp(-((Math.abs(i - at) - 1) ** 2) / .5) * (1 - g);
      const a = rest[i] + (MAX - rest[i]) * g;
      return rest[i] + ((a + (58 - a) * side) - rest[i]) * pull;
    });
    return solve(t, goal, total, near.map(g => 1 - g * .96 * pull), 50,
      near.map(g => MAX - 24 * (1 - g) * pull)) // the rest stop short of full width, so one letter always leads
      .map((a, i) => width(t[i], a));
  };
  // Where each letter's middle ends up once it is the stretched one, so the pointer always sits on it.
  const centres = letters.map((_, i) => {
    const w = pose(i, 1);
    return w.slice(0, i).reduce((a, b) => a + b, 0) + w[i] / 2;
  });
  const indexAt = x => {
    if (x <= centres[0]) return 0;
    for (let i = 1; i < centres.length; i++)
      if (x < centres[i]) return i - 1 + (x - centres[i - 1]) / (centres[i] - centres[i - 1]);
    return centres.length - 1;
  };
  const row = { letters, total, pose, indexAt, home: letters.map(l => l.w) };
  row.goal = row.home;
  return row;
});

function draw() {
  for (const { letters } of rows) {
    let x = 0;
    for (const l of letters) {
      const a = axisFor(l.t, l.w);
      l.el.style.setProperty("--w", a.toFixed(2));
      l.el.style.transform = `translateX(${(x - l.left - width(l.lsb, a) + width(l.lsb, l.rest)).toFixed(4)}em)`;
      x += l.w;
    }
  }
}

let frame = 0, last = 0;
const STIFF = 190, DAMP = 21; // a little under critical: it settles with one soft overshoot
function tick(now) {
  let dt = Math.min(.05, (now - last) / 1000 || .016), moving = false;
  last = now;
  for (; dt > 0; dt -= .008) {
    const h = Math.min(dt, .008);
    for (const r of rows) r.letters.forEach((l, i) => {
      l.v += ((r.goal[i] - l.w) * STIFF - l.v * DAMP) * h;
      l.w += l.v * h;
    });
  }
  for (const r of rows) {
    // An overshoot past the font's range is handed to the other letters, never to the line.
    let spare = 0;
    for (const l of r.letters) {
      const w = clamp(l.w, l.t[0], l.t[2]);
      if (w !== l.w) { spare += l.w - w; l.w = w; l.v = 0; }
    }
    for (const l of r.letters) {
      if (!spare) break;
      const w = clamp(l.w + spare, l.t[0], l.t[2]);
      spare -= w - l.w; l.w = w;
    }
    r.letters.forEach((l, i) => { if (Math.abs(l.v) > .002 || Math.abs(r.goal[i] - l.w) > .0005) moving = true; });
  }
  if (!moving) for (const r of rows) r.letters.forEach((l, i) => { l.w = r.goal[i]; l.v = 0; });
  draw();
  frame = moving ? requestAnimationFrame(tick) : 0;
}
function go() {
  if (calm.matches) {
    for (const r of rows) r.letters.forEach((l, i) => { l.w = r.goal[i]; l.v = 0; });
    return draw();
  }
  if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
}
function rest() { for (const r of rows) r.goal = r.home; go(); }

const count = rows.reduce((s, r) => s + r.letters.length, 0);
const pull = document.createElement("div");
pull.className = "pull";
pull.tabIndex = 0;
pull.setAttribute("role", "slider");
pull.setAttribute("aria-label", "Stretch a letter of my name");
pull.setAttribute("aria-valuemin", 1);
pull.setAttribute("aria-valuemax", count);
h1.after(pull);
const stage = document.createElement("div");
stage.className = "stage";
h1.before(stage);
stage.append(h1, pull);

let key = 0;
const locate = k => { let r = 0; while (k >= rows[r].letters.length) k -= rows[r++].letters.length; return [r, k]; };
const label = () => {
  const [r, i] = locate(key);
  pull.setAttribute("aria-valuenow", key + 1);
  pull.setAttribute("aria-valuetext", rows[r].letters[i].el.textContent);
};
label();
function stretchKey() {
  const [r, i] = locate(key);
  rows.forEach((row, n) => { row.goal = n === r ? row.pose(i, 1) : row.home; });
  label(); go();
}
pull.addEventListener("keydown", e => {
  const next = { ArrowLeft: key - 1, ArrowRight: key + 1, Home: 0, End: count - 1 }[e.key];
  if (next === undefined || e.ctrlKey || e.metaKey || e.altKey) return;
  e.preventDefault();
  key = clamp(next, 0, count - 1);
  stretchKey();
});
pull.addEventListener("focus", () => { if (pull.matches(":focus-visible")) stretchKey(); });
pull.addEventListener("blur", rest);

function follow(e) {
  // With reduced motion the name answers presses and keys, not passing movement.
  if (calm.matches && e.type === "pointermove" && !e.buttons) return;
  const box = h1.getBoundingClientRect(), em = box.width / rows[0].total;
  const x = clamp((e.clientX - box.left) / em, 0, rows[0].total);
  const y = clamp((e.clientY - box.top) / box.height, 0, 1) * rows.length - .5;
  rows.forEach((row, n) => {
    const s = clamp(1.5 - 2 * Math.abs(y - n), 0, 1); // hands over smoothly between the lines
    row.goal = row.pose(row.indexAt(x), s * s * (3 - 2 * s));
  });
  go();
}
pull.addEventListener("pointerdown", follow);
pull.addEventListener("pointermove", follow);
const release = () => (pull.matches(":focus-visible") ? stretchKey() : rest());
pull.addEventListener("pointerleave", release);
pull.addEventListener("pointercancel", release);
pull.addEventListener("pointerup", e => { if (e.pointerType !== "mouse" || calm.matches) release(); });

// One small tug when the page opens, so it shows that the name moves.
document.fonts.load("900 100px Anybody").then(() => {
  if (calm.matches || scrollY > 200) return;
  const tug = rows.map(r => r.pose(r.letters.length - 1, .7));
  rows.forEach((r, i) => { if (r.goal === r.home) r.goal = tug[i]; });
  go();
  setTimeout(() => { rows.forEach((r, i) => { if (r.goal === tug[i]) r.goal = r.home; }); go(); }, 240);
});

/* ---------- Panels ---------- */
const panels = [...document.querySelectorAll(".panel")];
const heights = new ResizeObserver(list => {
  for (const { target } of list) target.style.setProperty("--h", `${target.offsetHeight}px`);
  arrive();
});
panels.forEach(p => heights.observe(p));

// Project names open from narrow to their fitted width while the panel travels up the screen.
const names = panels.map(p => [...p.querySelectorAll("h3 .fit-line")].map(el => ({ el, w: +el.dataset.w, lsb: JSON.parse(el.dataset.l), now: -1 })));
let queued = false;
function arrive() {
  queued = false;
  panels.forEach((p, i) => {
    const t = clamp((innerHeight * 1.02 - p.getBoundingClientRect().top) / (innerHeight * .62), 0, 1);
    const k = calm.matches ? 1 : 1 - (1 - t) ** 2;
    for (const n of names[i]) {
      const w = 50 + (n.w - 50) * k;
      if (Math.abs(w - n.now) < .05) continue;
      n.now = w;
      n.el.style.setProperty("--w", w.toFixed(2));
      n.el.style.setProperty("--l", width(n.lsb, w).toFixed(4));
    }
  });
}
const queue = () => { if (!queued) { queued = true; requestAnimationFrame(arrive); } };
addEventListener("scroll", queue, { passive: true });
addEventListener("resize", queue);
calm.addEventListener("change", () => { arrive(); rest(); });
arrive();

// Tabbing back into a panel that a later one covers brings it out again.
document.querySelector(".stack").addEventListener("focusin", e => {
  const i = panels.findIndex(p => p.contains(e.target)), after = panels[i + 1];
  const box = e.target.getBoundingClientRect();
  if (!after || after.getBoundingClientRect().top >= box.bottom) return;
  const p = panels[i];
  const inside = box.top - p.getBoundingClientRect().top;
  const start = p.previousElementSibling.getBoundingClientRect().top + scrollY;
  const pinned = parseFloat(getComputedStyle(p).top);
  scrollTo({ top: Math.min(start - pinned, start + inside - 140), behavior: "instant" });
});
