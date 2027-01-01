// Study gate direction. Units: on desktop 1u = 1/100 of the page width, so the road, pencils and game image stay aligned.
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const C = { sun: "#ffb703", coral: "#ff4d6d", blue: "#2d7dff", violet: "#7c4dff", green: "#2fae7d" };

// ---- pencils ----
const tip = `<svg class="tip" viewBox="0 0 26 34" aria-hidden="true"><path d="M13 0 26 34H0z" fill="#f3d3a0"/><path d="M13 0 17.6 12H8.4z" fill="#1d2450"/></svg>`;
const pencil = (color, grow = 1) =>
  `<div class="pencil" style="--c:${color};flex-grow:${grow}">${tip}<div class="barrel"></div><div class="ferrule"></div><div class="eraser"></div></div>`;
const edges = (left, right) => `
<div class="edge edge-l" aria-hidden="true">${left.map((p) => pencil(...p)).join("")}</div>
<div class="edge edge-r" aria-hidden="true">${right.map((p) => pencil(...p)).join("")}</div>`;

// A pencil between two points, tip at the first. Used where the road is not vertical.
function laidPencil(x1, y1, x2, y2, w, color) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI - 90;
  const h = w / 2, t = w * 1.3, f = len - w * 1.35, e = len - w * 0.8;
  return `<g transform="translate(${x1.toFixed(2)} ${y1.toFixed(2)}) rotate(${angle.toFixed(2)})">
<path d="M0 0 ${h} ${t}H${-h}z" fill="#f3d3a0"/><path d="M0 0 ${h * 0.35} ${t * 0.35}H${-h * 0.35}z" fill="#1d2450"/>
<rect x="${-h}" y="${t}" width="${w}" height="${f - t}" fill="${color}"/>
<rect x="${-h}" y="${t}" width="${w * 0.27}" height="${f - t}" fill="#fff" opacity=".28"/>
<rect x="${h - w * 0.27}" y="${t}" width="${w * 0.27}" height="${f - t}" fill="#1d2450" opacity=".2"/>
<rect x="${-h}" y="${f}" width="${w}" height="${e - f}" fill="#b9c4d0"/>
<rect x="${-h}" y="${e}" width="${w}" height="${len - e}" fill="#f78fa7"/></g>`;
}

// ---- the road changing sides ----
const RIGHT = 40, LEFT = 7, ROAD = 53, H = 20, GAP = 2.2, SLANT = 1.75, PW = 2.6;
const doodles = {
  star: `<path d="M0-4 2.4 3.3-3.9-1.2H3.9L-2.4 3.3z" stroke="#ff9aa8"/>`,
  face: `<circle r="3.6" stroke="#a9cff2"/><path d="M-1.3-1.2v.9M1.3-1.2v.9M-1.8 1c.9 1.3 2.7 1.3 3.6 0" stroke="#a9cff2"/>`,
  tick: `<path d="M-3.4.4-1 2.8 3.6-2.6" stroke="#ff9aa8"/>`,
  box: `<path d="M-3.4-2.2h6.8v4.4h-6.8zM-3.4-2.2 3.4 2.2" stroke="#a9cff2"/>`,
};
function bend(from, to, [c1, c2], doodle) {
  const dx = to - from, len = Math.hypot(dx, H), out = (SLANT * len) / H;
  const line = (x0, side) => {
    // where the offset slanted line meets the vertical pencils above and below
    const y = (px, base) => ((px - (base + side * out)) * H) / dx;
    const a = x0 + side * GAP, b = a + dx;
    // on the inside of the lower corner, stop short so the next pencil's point stays visible
    const cut = side * dx < 0 ? 3 : 0.3;
    return [a, y(a, x0), b - (dx / len) * cut, y(b, x0) - (H / len) * cut];
  };
  const red = (x) => `<path d="M${x} 0 ${x + dx} ${H}" stroke="#ff6b7d" stroke-width=".22" fill="none"/>`;
  return `<div class="bend" aria-hidden="true">
<div class="bend-paper" style="clip-path:polygon(${from - 0.8}% 0,${from + ROAD + 0.8}% 0,${to + ROAD + 0.8}% 100%,${to - 0.8}% 100%)"></div>
<svg viewBox="0 0 100 ${H}" preserveAspectRatio="none">${red(from)}${red(from + ROAD)}
<g transform="translate(${from + dx / 2 + ROAD / 2} ${H / 2}) rotate(-8)" fill="none" stroke-width=".4" stroke-linejoin="round" stroke-linecap="round">${doodles[doodle]}</g>
${laidPencil(...line(from, -1), PW, c1)}${laidPencil(...line(from + ROAD, 1), PW, c2)}</svg></div>`;
}

// ---- study gate ----
const books = (shift) => {
  const cs = ["#1f9d76", "#2d7dff", "#f0668a", "#e8c53a", "#f08a35", "#1f9d76", "#6a3fd6"];
  return `<svg class="books" viewBox="0 0 28 224" preserveAspectRatio="none" aria-hidden="true">${cs
    .map((_, i) => `<rect y="${i * 32}" width="28" height="32" fill="${cs[(i + shift) % 7]}"/><rect y="${i * 32 + 29}" width="28" height="3" fill="#1d2450" opacity=".3"/><rect x="8" y="${i * 32 + 11}" width="12" height="7" fill="#fffdf5"/>`)
    .join("")}</svg>`;
};
const gate = ({ id, q, options, right, why }) => `
<form class="gate" id="gate-${id}" autocomplete="off">
<fieldset>
<legend class="sign">${esc(q)}</legend>
<div class="doors">
${options
  .map(
    ([text, note, short], i) => `${books(i * 2)}<label class="door door-${"abc"[i]}${i === right ? " right" : ""}">
<input type="radio" name="${id}" value="${"abc"[i]}">
<span class="behind"><b>${esc(short || text)}</b><span>${esc(note || (i === right ? "Yes, this one." : "Not this one."))}</span></span>
<span class="leaf"><span class="letter" aria-hidden="true">${"ABC"[i]}</span><span class="ans">${esc(text)}</span></span>
</label>`
  )
  .join("\n")}${books(6)}
</div>
<div class="step"><p class="hint">Pick a door. Any door gets you the answer.</p><p class="why"><strong>${esc(options[right][2] || options[right][0])}.</strong> ${esc(why)}</p></div>
</fieldset>
<p class="sr" role="status"></p>
</form>`;

const links = (p, primary) =>
  p.links.length
    ? `<p class="links">${p.links.map((l, i) => `<a class="${primary && i === 0 ? "btn" : "link"}" href="${esc(l.href)}">${esc(l.label)}</a>`).join("")}</p>`
    : "";

// ---- figures ----
function chart(careers) {
  const rows = [];
  for (const [s, n, inducted] of careers.counts) {
    const k = Math.min(s, 10);
    rows[k] ??= { k: k === 10 ? "10+" : String(k), n: 0, inducted: 0 };
    rows[k].n += n;
    rows[k].inducted += inducted;
  }
  const W = 560, top = 34, base = 330, x0 = 48, step = (W - x0) / rows.length, y = (v) => base - (base - top) * v;
  const bars = rows
    .map((r, i) => {
      const v = r.inducted / r.n, x = x0 + i * step + 5, w = step - 10, pct = Math.round(v * 100);
      const show = [3, 5, 7, 10].includes(i);
      return `<g><title>${r.k} selections: ${r.inducted} of ${r.n} inducted (${pct}%)</title><rect x="${x0 + i * step}" y="${top}" width="${step}" height="${base - top}" fill="transparent"/>
<rect class="bar" x="${x}" y="${y(v).toFixed(1)}" width="${w}" height="${Math.max(base - y(v), 2).toFixed(1)}"/>
${show ? `<text class="val" x="${x + w / 2}" y="${(y(v) - 9).toFixed(1)}" text-anchor="middle">${pct}%</text>` : ""}
<text x="${x + w / 2}" y="${base + 27}" text-anchor="middle">${r.k}</text></g>`;
    })
    .join("");
  const grid = [0.5, 1].map((v) => `<path d="M${x0} ${y(v)}H${W}" class="grid"/><text x="${x0 - 8}" y="${y(v) + 6}" text-anchor="end">${v * 100}%</text>`).join("");
  return `<figure class="chart"><p class="fig-title" id="chart-t">Share of players voted in, by All-Star selections</p>
<svg viewBox="0 0 ${W} 364" role="img" aria-labelledby="chart-t" aria-describedby="chart-d">${grid}${bars}<path d="M${x0} ${base}H${W}" class="axis"/></svg>
<figcaption id="chart-d">Below three selections, almost nobody gets in. From seven up, most do. All 2,110 careers.</figcaption>
<table class="sr"><caption>Players inducted by number of All-Star selections</caption><tr><th>Selections</th><th>Players</th><th>Inducted</th></tr>${rows
    .map((r) => `<tr><td>${r.k}</td><td>${r.n}</td><td>${r.inducted}</td></tr>`)
    .join("")}</table></figure>`;
}

const wheel = (x) => `<rect x="${x}" y="84" width="34" height="172" fill="#1d2450"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${x} ${98 + i * 29}h34" stroke="#5d668f" stroke-width="5"/>`).join("")}`;
const arrow = (x, up) => `<path class="force" d="${up ? `M${x} 236V120M${x - 20} 142 ${x} 116 ${x + 20} 142` : `M${x} 104V220M${x - 20} 198 ${x} 224 ${x + 20} 198`}" fill="none" stroke="#fffdf5" stroke-width="11"/>`;
const robotFigure = (code) => `<figure class="robot">
<svg viewBox="0 14 560 342" role="img" aria-label="Top view of a joystick pushed sideways, next to a robot with one motor on its left side and one on its right.">
<g><rect x="12" y="94" width="152" height="152" fill="#1d2450"/><circle cx="88" cy="170" r="52" fill="#0f5a3d"/><circle cx="88" cy="170" r="13" fill="#b9c4d0"/><path d="M88 170H36" stroke="#b9c4d0" stroke-width="18"/><circle cx="34" cy="170" r="30" fill="#ff4d6d"/><circle cx="34" cy="170" r="16" fill="none" stroke="#fffdf5" stroke-width="5"/></g>
<text x="88" y="282" text-anchor="middle">joystick</text>
<g class="bot">${wheel(262)}${wheel(464)}<rect x="296" y="72" width="168" height="196" fill="#ffb703"/><rect x="296" y="72" width="168" height="26" fill="#fffdf5"/><rect x="330" y="128" width="100" height="92" fill="none" stroke="#1d2450" stroke-width="7"/><path d="M380 204v-54M362 166l18-20 18 20" fill="none" stroke="#1d2450" stroke-width="7"/></g>
${arrow(232, false)}${arrow(528, true)}
<text x="279" y="348" text-anchor="middle">left</text><text x="481" y="348" text-anchor="middle">right</text></svg>
<pre tabindex="0" aria-label="Drive code"><code>${code.map(esc).join("\n")}</code></pre></figure>`;

const shot = (src, w, h, alt, cap) => `<figure class="shot"><img src="assets/img/${src}.webp" width="${w}" height="${h}" alt="${esc(alt)}"><figcaption>${esc(cap)}</figcaption></figure>`;

const notes = (...ps) => `<div class="notes">${ps.map((t) => `<p>${t}</p>`).join("")}</div>`;

const stretch = ({ id, side, left, right, figure, body, cls = "" }) => `
<section class="stretch on-${side} ${cls}" id="${id}" aria-labelledby="${id}-h">
<div class="road">${edges(left, right)}${body}</div>
<div class="mat"><div class="mat-in">${figure}</div></div>
</section>`;

export default ({ site, careers }) => {
  const P = Object.fromEntries(site.projects.map((p) => [p.id, p]));
  const sr = P["study-runner"], hof = P["hall-of-fame"], vh = P.volunteerhub, rb = P.robot, cc = P["campus-connect"];
  const me = site.person;
  const head = (p, credit = p.team, when = p.when) => `<div class="top"><h2 id="${p.id}-h">${esc(p.name)}</h2>
<p class="lead">${esc(p.oneLine)}</p>
<p class="credit">${esc(credit)} ${esc(when).replace(/ (\d{4})$/, "&nbsp;$1")}.</p>${links(p, p.id === "study-runner")}</div>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Lemi Miyu, Software Engineering student at Guelph</title>
<meta name="description" content="${esc(me.line)}">
<meta name="theme-color" content="#16734f">
<link rel="preload" href="assets/fonts/aileron-900i.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script src="main.js" defer></script>
</head>
<body>
<a class="skip" href="#study-runner">Skip to projects</a>
<div class="wrap"><div class="page">
<header class="hero">
<img class="game" src="assets/img/study-runner-gate.webp" width="1100" height="700" fetchpriority="high" alt="Study Runner gameplay: a pink eraser character runs along a ruled-paper road towards a study gate with three doors, A, B and C.">
<svg class="long-pencil" viewBox="0 0 100 51" aria-hidden="true">${laidPencil(49.3, -3, 37.8, 51, 2.9, C.sun)}</svg>
<div class="intro">
<nav aria-label="Page"><a href="#study-runner">Projects</a><a href="#experience">Experience</a><a href="#contact">Contact</a></nav>
<h1>${esc(me.name).replace(" ", " <br>")}</h1>
<p>${esc(me.line)}</p>
<a class="btn btn-sun" href="${esc(sr.links[0].href)}">Play my game, Study Runner</a>
</div>
</header>
<main>
${stretch({
    id: sr.id, side: "r", cls: "first",
    left: [[C.coral, 2], [C.blue, 3]], right: [[C.violet, 3], [C.sun, 2]],
    body: `${head(sr, "Solo project,")}
${gate({ id: "sr", q: "You miss a card. What happens to it?", options: [["It’s gone for this run"], ["It comes straight back"], ["It comes back a few questions later", "", "It comes back"]], right: 2, why: "A miss costs one of three lives and the card comes back a few questions later." })}
${notes(`${esc(sr.did)}`, `The game rules run without the graphics, so a test bot can play 400 generated runs with no screen and check that each one can be finished.`)}`,
    figure: shot("study-runner-question", 1100, 700, "A study gate in the game asking 7 + 5, with the answers 14, 15 and 12 on a red, a yellow and a blue door.", "In the game, the questions come from your own deck. The demo needs no account."),
  })}
${bend(RIGHT, LEFT, [C.sun, C.green], "star")}
${stretch({
    id: hof.id, side: "l",
    left: [[C.violet, 2], [C.coral, 3]], right: [[C.blue, 3], [C.sun, 2]],
    body: `${head(hof, hof.team, hof.when)}
${gate({ id: "hof", q: "Among hitters, which had the strongest link to getting voted in?", options: [["All-Star selections", "r = 0.72"], ["Hits", "r = 0.53"], ["Runs scored", "r = 0.55"]], right: 0, why: "They had the strongest link to induction among hitters (r = 0.72), and later turned out to be the largest coefficient in the team’s final model." })}
${notes(`${esc(hof.did)}`, `I also re-tested my own significant result. A player’s position seemed to matter (p&nbsp;=&nbsp;0.004), but more than half of that came from 14 designated hitters. Without them the effect was gone (p&nbsp;=&nbsp;0.16).`)}`,
    figure: chart(careers) + `<p class="source">${esc(hof.credit).replace("CC BY-SA 3.0", '<span class="nb">CC BY-SA 3.0</span>')}</p>`,
  })}
${bend(LEFT, RIGHT, [C.blue, C.violet], "face")}
${stretch({
    id: vh.id, side: "r",
    left: [[C.sun, 3], [C.green, 2]], right: [[C.coral, 2], [C.blue, 3]],
    body: `${head(vh)}
${gate({ id: "vh", q: "Two identical reviews are sent at the same moment. How many are saved?", options: [["None"], ["One"], ["Both"]], right: 1, why: "The database has a uniqueness rule on volunteer and shift, so even two submissions at once can’t both be saved." })}
${notes(`${esc(vh.did)}`, `We showed the client three demos, with input from more than nine community organizations. The code is on the university’s private GitLab, so there’s no public link.`)}`,
    figure: shot("volunteerhub-completed", 900, 560, "VolunteerHub’s completed shifts page. One shift is marked Reviewed, the other has a Write Review button.", "The volunteer’s completed shifts. Each one can be reviewed once."),
  })}
${bend(RIGHT, LEFT, [C.coral, C.sun], "tick")}
${stretch({
    id: rb.id, side: "l",
    left: [[C.blue, 2], [C.sun, 3]], right: [[C.violet, 2], [C.coral, 3]],
    body: `${head(rb, rb.team, `${rb.formalName.replace(" (2022)", "")}, 2022`)}
${gate({ id: "rb", q: "The joystick is pushed straight sideways. What does the robot do?", options: [["Drives forward"], ["Spins on the spot"], ["Nothing"]], right: 1, why: "Add the turn to one side and subtract it from the other. Push sideways and the wheels fight, so the robot spins." })}
${notes(`${esc(rb.did)}`, `${esc(rb.result)}`)}`,
    figure: robotFigure(rb.code),
  })}
${bend(LEFT, RIGHT, [C.green, C.blue], "box")}
${stretch({
    id: "experience", side: "r", cls: "last",
    left: [[C.violet, 1]], right: [[C.sun, 1]],
    body: `<div class="top"><h2 id="experience-h">Experience</h2></div>
<div class="notes">${site.experience.map((e) => `<h3>${esc(e.role)}, ${esc(e.org)}</h3>
<p class="credit">${esc(e.when)}. ${esc(e.place)}.</p>
<p>${esc(e.what)}</p>`).join("\n")}</div>
<div class="top h-about"><h2>About</h2></div>
<div class="notes"><p>I’m studying for a ${esc(me.degree)}, at the ${esc(me.school)}. I graduate in ${esc(me.graduates)}.</p>
<p>${esc(me.interests)}</p>
<p>Also: <a class="inline" href="${esc(cc.links[0].href)}">${esc(cc.name)}</a>. ${esc(cc.oneLine)}</p></div>`,
    figure: `<div id="contact"><h2>Hiring for summer 2027?</h2>
<p>I’m looking for a software or data internship.</p>
<ul><li><a href="${esc(me.links.linkedin)}">LinkedIn</a></li><li><a href="${esc(me.links.github)}">GitHub</a></li></ul></div>`,
  })}
</main>
</div></div>
</body>
</html>`;
};
