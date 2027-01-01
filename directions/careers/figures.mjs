// The smaller figures. Each has a wide and a tall drawing; CSS shows one.
const svg = (kind, w, h, label, body) =>
  `<svg class="fig ${kind}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">${body}</svg>`;
const r = (v) => Math.round(v * 10) / 10;
const t = (x, y, s, c = "", a = "start") => `<text x="${r(x)}" y="${r(y)}" text-anchor="${a}"${c ? ` class="${c}"` : ""}>${s}</text>`;
const line = (x1, y1, x2, y2, c) => `<path d="M${r(x1)} ${r(y1)}L${r(x2)} ${r(y2)}" class="${c}"/>`;
const dot = (x, y, c, rad = 6) => `<circle cx="${r(x)}" cy="${r(y)}" r="${rad}" class="${c}"/>`;

// Study Runner: 1, 3, then x2.3 each time, capped at 180.
export const intervals = (() => {
  const out = [1, 3];
  while (out.at(-1) < 180) out.push(Math.min(180, out.at(-1) * 2.3));
  return out;
})();

export function schedule(kind) {
  const wide = kind === "wide";
  const total = intervals.reduce((a, b) => a + b);
  const W = wide ? 1376 : 350, x0 = wide ? 190 : 8, x1 = W - (wide ? 96 : 12);
  const X = (d) => x0 + (d / total) * (x1 - x0);
  const row = wide ? 38 : 48, top = wide ? 26 : 34;
  const nth = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th"];
  let day = 0, b = "";
  intervals.forEach((n, i) => {
    const y = top + i * row, from = X(day), to = X(day + n), days = Math.round(n);
    const text = `${days} day${days > 1 ? "s" : ""}${n === 180 ? ", the cap" : ""}`;
    if (i) b += line(from, y - row, from, y, "hair");
    b += line(from, y, to, y, "s1") + dot(to, y, "f1");
    if (wide) {
      b += t(0, y + 6, `${nth[i]} right answer`);
      const inside = to > W - 180;
      b += inside ? t((from + to) / 2, y - 10, text, "strong", "middle") : t(to + 14, y + 6, text, "strong");
    } else if (i < 5) b += t(to + 13, y + 5, `${nth[i]}: ${text}`, "strong");
    else b += t(to + 4, y - 13, `${nth[i]}: ${text}`, "strong", "end");
    day += n;
  });
  const y = top + intervals.length * row + (wide ? 12 : 6);
  b += line(X(0), y, X(1), y, "s2") + dot(X(1), y, "f2");
  if (wide) b += t(0, y + 6, "Any miss") + t(X(1) + 14, y + 6, "due the next day", "strong");
  else b += t(X(1) + 13, y + 5, "Any miss: due the next day", "strong");
  const ay = y + 26;
  b += line(X(0), ay, X(total), ay, "hair");
  for (let d = 0; d <= total; d += wide ? 30 : 100) b += line(X(d), ay, X(d), ay + 6, "hair") + t(X(d), ay + 24, !wide && d === 300 ? "300 days" : d, "soft", "middle");
  if (wide) b += t(0, ay + 24, "Days", "soft");
  return svg(kind, W, ay + 30, `Steps on a scale of days. Right answers in a row bring the card back after ${intervals.map(Math.round).join(", ")} days. Any miss makes it due the next day.`, b);
}

export function hitters() {
  let b = "";
  for (let i = 0; i < 14; i++) b += dot(18 + (i % 7) * 46, 20 + Math.floor(i / 7) * 46, i < 4 ? "fi" : "f0", 16);
  b += t(0, 118, "4 inducted", "strong") + t(104, 118, "10 not inducted", "soft");
  b += line(0, 148, 330, 148, "hair");
  b += t(0, 182, "All positions") + t(330, 182, "p = 0.004", "strong", "end");
  b += t(0, 214, "Without these 14") + t(330, 214, "p = 0.16", "strong", "end");
  return svg("both", 336, 224, "Fourteen dots for fourteen designated hitters, four of them inducted. Chi-square test for position: p = 0.004 with them, p = 0.16 without them.", b);
}

// VolunteerHub: stop = index of the gate that stops the attempt, 3 = saved.
const attempts = [
  ["Shift not completed", 0],
  ["Shift already reviewed", 0],
  ["Reviewed after the form opened", 1],
  ["Two at once, the second", 2],
  ["Two at once, the first", 3],
];
export function gates(kind) {
  const wide = kind === "wide";
  const W = wide ? 860 : 350, x0 = wide ? 262 : 8, end = wide ? 800 : 290;
  const G = wide ? [380, 530, 690] : [88, 176, 262];
  const top = wide ? 84 : 92, row = wide ? 42 : 58;
  const heads = wide
    ? [["Server check", "before the form opens"], ["Server check", "on submit"], ["Database", "uniqueness rule"]]
    : [["Check", "on open"], ["Check", "on submit"], ["Database", "rule"]];
  let b = "";
  const bottom = top + attempts.length * row - row / 2 + 4;
  G.forEach((g, i) => {
    b += t(g, 20, heads[i][0], "strong", "middle") + t(g, 41, heads[i][1], "soft", "middle") + line(g, 54, g, bottom, "ink");
  });
  attempts.forEach(([name, stop], i) => {
    const y = top + i * row, saved = stop === 3, x = saved ? end : G[stop] - 11;
    b += wide ? t(0, y + 6, name) : t(x0 - 8, y - 12, name, "halo");
    b += line(x0, y, x, y, saved ? "s1" : "s0") + dot(x, y, saved ? "f1" : "f0");
    if (saved) b += t(x + 12, y + 6, "saved", "strong");
  });
  return svg(kind, W, bottom + 6, "Five attempts to post a review. The server check before the form opens stops shifts that weren’t completed or already have a review. The check on submit stops a review that was posted after the form opened. If two are submitted at once, the database uniqueness rule saves one and stops the other.", b);
}

// Robot: right = speed + turn, left = speed - turn, each limited to -1..1.
export function drive(kind) {
  const wide = kind === "wide", speed = 0.5;
  const W = wide ? 760 : 350, H = wide ? 470 : 330, l = wide ? 48 : 34, rt = wide ? 70 : 12, tp = 34, bt = 54;
  const X = (v) => l + ((v + 1) / 2) * (W - l - rt), Y = (v) => tp + ((1 - v) / 2) * (H - tp - bt);
  const clamp = (v) => Math.max(-1, Math.min(1, v));
  const path = (f, c) => `<path class="${c}" d="M${[-1, -0.5, 0.5, 1].map((v) => `${r(X(v))} ${r(Y(clamp(f(v))))}`).join("L")}"/>`;
  let b = "";
  for (const v of [-1, 0, 1]) b += line(X(-1), Y(v), X(1), Y(v), v ? "grid" : "hair") + t(l - 10, Y(v) + 5, v < 0 ? "−1" : v, "soft", "end");
  for (const v of [-1, -0.5, 0, 0.5, 1]) b += t(X(v), H - bt + 24, String(v).replace("-", "−"), "soft", "middle");
  b += t(X(0), H - 6, "Turn", "", "middle") + t(0, 14, "Motor output", "soft");
  b += path((v) => speed - v, "s2") + path((v) => speed + v, "s1") + dot(X(0), Y(speed), "fi");
  b += t(X(wide ? 0.16 : 0.24), Y(speed) - 3, "No turn:", "strong") + t(X(wide ? 0.16 : 0.24), Y(speed) + 18, wide ? "both motors at 0.5" : "both at 0.5", "soft");
  b += t(X(-1), Y(-0.5) + 28, "Right motor", "t1 strong") + t(X(1), Y(-0.5) + 28, "Left motor", "t2 strong", "end");
  b += wide ? t(X(0.74), Y(1) - 10, "limited to 1", "soft", "middle") : t(X(0.76), Y(1) - 10, "limited to 1", "soft", "middle");
  return svg(kind, W, H, "Two straight lines that cross at turn 0, where both motors are at 0.5. Right output is speed plus turn and left is speed minus turn. Past a turn of 0.5 the outputs have opposite signs. Output is limited to between minus 1 and 1.", b);
}
