import { closeSync, existsSync, openSync, readFileSync, readSync } from "node:fs";
import { basename } from "node:path";
import { solve, width } from "./static/fit.js";

const metrics = JSON.parse(readFileSync(new URL("./metrics.json", import.meta.url), "utf8"));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const n3 = v => +v.toFixed(3);
const NUM = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
const count = n => NUM[n] ?? String(n);

/* ---------- type fitting ---------- */

// One [50, 100, 150] table per letter, in em, trimmed so the ink (not the side bearing) meets both edges.
function tables(text) {
  const raw = [...text].map(c => (metrics[c] ?? metrics.n).map(v => v / 1000));
  const t = raw.map(m => m.slice(0, 3));
  t[0] = t[0].map((v, i) => v - raw[0][3 + i]);
  const last = raw.length - 1;
  t[last] = t[last].map((v, i) => v - raw[last][6 + i]);
  return { t, lsb: raw[0].slice(3, 6) };
}
const lineTable = text => tables(text).t.reduce((s, t) => s.map((v, i) => v + t[i]), [0, 0, 0]);

// Every way to break words into n lines.
function breaks(words, n) {
  if (n === 1) return [[words.join(" ")]];
  const out = [];
  for (let i = 1; i <= words.length - n + 1; i++)
    for (const rest of breaks(words.slice(i), n - 1)) out.push([words.slice(0, i).join(" "), ...rest]);
  return out;
}

// Break a text and pick the type size so that each line fills the same width on its own wdth value.
// boxRatio is the box's width divided by the tallest the block may be.
function fit(lineSets, { boxRatio, pitch = 0.95, min = 56, max = 150 }) {
  let best;
  for (const lines of lineSets) {
    const ts = lines.map(lineTable);
    const lo = Math.max(...ts.map(t => width(t, min)), lines.length * pitch * boxRatio);
    const hi = Math.min(...ts.map(t => width(t, max)));
    for (let k = 0; k <= 24; k++) {
      // When no common size exists, the longest line still decides and short lines stop at max.
      const ratio = hi > lo ? lo + (hi - lo) * k / 24 : lo;
      const axes = ts.map(t => solve([t], [100], ratio, [1], min)[0]);
      const strain = axes.reduce((s, a) => s + Math.log(a / 96) ** 2, 0) / axes.length;
      const miss = ts.reduce((s, t, i) => s + Math.max(0, ratio - width(t, axes[i])) / ratio, 0);
      const score = Math.log(ratio) + strain * 0.9 + miss * 8;
      if (!best || score < best.score) best = { score, lines, axes, ratio };
      if (hi <= lo) break;
    }
  }
  return best;
}
const lineSets = (name, most) => {
  const words = name.split(/\s+/);
  return Array.from({ length: Math.min(words.length, most) }, (_, i) => breaks(words, i + 1)).flat();
};

// Lines sit tight, and open up only where a descender would run into a tall letter below it.
function gap(a, aAxis, b, bAxis) {
  const spans = (line, axis, re) => {
    const { t } = tables(line);
    let x = 0;
    return [...line].flatMap((c, i) => { const from = x; x += width(t[i], axis); return re.test(c) ? [[from, x]] : []; });
  };
  const hits = re => spans(a, aAxis, /[gjpqyQ,;]/).some(([l, r]) => spans(b, bAxis, re).some(([m, s]) => m < r + 0.05 && s > l - 0.05));
  return hits(/[bdfhijklt]/) ? 0.41 : hits(/[A-Z0-9?!]/) ? 0.31 : hits(/./) ? 0.26 : 0.19;
}

const fitted = ({ lines, axes, ratio }, cls) =>
  `<span class="fit ${cls}" style="--r:${n3(ratio)}${/[gjpqyQ,;]/.test(lines.at(-1)) ? ";--d:.25" : ""}" aria-hidden="true">${lines.map((l, i) => {
    const lsb = tables(l).lsb;
    const g = i ? gap(lines[i - 1], axes[i - 1], l, axes[i]) : 0;
    return `<span class="fit-line" data-w="${n3(axes[i])}" data-l="[${lsb.map(n3)}]" style="--w:${n3(axes[i])};--l:${n3(width(lsb, axes[i]))}${g ? `;--g:${g}` : ""}">${esc(l)}</span>`;
  }).join("")}</span>`;

/* ---------- the name ---------- */

const RATIO = 2.8; // line width divided by type size
const REST = [[56, 142, 74, 108], [118, 70, 138, 62]]; // the uneven resting widths, before fitting

function wordmark(name) {
  const words = name.split(/\s+/);
  let html = "", indent = 0;
  words.forEach((word, row) => {
    const { t, lsb } = tables(word);
    const pattern = REST[row % 2];
    const axes = solve(t, t.map((_, i) => pattern[i % pattern.length]), RATIO);
    let x = 0;
    const letters = [...word].map((c, i) => {
      if (row === words.length - 1 && i === 1) indent = x + metrics[c][4] / 1000;
      const w = width(t[i], axes[i]);
      const data = JSON.stringify(t[i].map(n3));
      const s = `<span class="letter" data-t="${data}" data-l="${i ? 0 : JSON.stringify(lsb.map(n3)).replace(/"/g, "")}" data-w="${n3(axes[i])}" style="left:${n3(x)}em;--w:${n3(axes[i])};--l:${i ? 0 : n3(width(lsb, axes[i]))}">${esc(c)}</span>`;
      x += w;
      return s;
    }).join("");
    html += `<span class="word">${letters}</span>`;
  });
  return { html, indent, rows: words.length };
}

/* ---------- images ---------- */

// Pixel size from the webp header, so the space is reserved before the file loads.
function size(src) {
  const at = process.argv.indexOf("--images");
  const files = [at > 0 && `${process.argv[at + 1]}/${basename(src)}`, src].filter(f => f && existsSync(f));
  if (!files.length) return null;
  const b = Buffer.alloc(30), fd = openSync(files[0]);
  readSync(fd, b, 0, 30, 0); closeSync(fd);
  const kind = b.toString("latin1", 12, 16);
  if (kind === "VP8 ") return [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383];
  if (kind === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (kind === "VP8L") { const v = b.readUInt32LE(21); return [(v & 16383) + 1, ((v >> 14) & 16383) + 1]; }
  return null;
}
const picture = ({ src, alt }) => {
  const s = size(src) ?? [3, 2];
  return `<div class="shot" style="--a:${n3(s[0] / s[1])}"><img src="${esc(src)}" alt="${esc(alt)}" width="${s[0]}" height="${s[1]}" loading="lazy" decoding="async"></div>`;
};

/* ---------- panels ---------- */

const COLOURS = 5;

function exhibit(p) {
  if (p.images?.length) return picture(p.images[0]);
  const d = p.decision;
  if (p.code?.length) {
    const code = fit([p.code], { boxRatio: 0.1, pitch: 1.1 });
    return `<div class="words"><div class="code"><pre class="sr"><code>${esc(p.code.join("\n"))}</code></pre>${fitted(code, "fit-code")}</div>
      ${d ? `<p>${esc(d.title)}. ${esc(d.body)}</p>` : ""}</div>`;
  }
  return d ? `<div class="words"><p class="big">${esc(d.title)}</p><p>${esc(d.body)}</p></div>` : "";
}

function panel(p, i) {
  const links = (p.links ?? []).filter(l => l.href);
  const wide = fit(lineSets(p.name, 2), { boxRatio: 4 });
  const tall = fit(lineSets(p.name, 5), { boxRatio: 1.25 });
  return `<div class="mark" id="project-${esc(p.id)}"></div>
<article class="panel c${i % COLOURS}" style="--i:${i};--shot:${wide.lines.length > 1 ? 36 : 42}svh">
  <p class="credit">${[p.year, p.teamShort ?? p.team].filter(Boolean).map(esc).join(". ").replace(/\bI /g, "I&nbsp;")}</p>
  <h3><span class="sr">${esc(p.name)}</span>${fitted(wide, "fit-wide")}${fitted(tall, "fit-tall")}</h3>
  <div class="body">
    <div class="text">
      <p class="one">${esc(p.oneLine)}</p>
      <p>${esc(p.did)}${links.length || !p.result ? "" : ` ${esc(p.result)}`}</p>
      ${p.stack?.length ? `<p>Built with ${esc(p.stack.join(", "))}.</p>` : ""}
      ${links.length ? `<p class="links">${links.map((l, k) => `<a class="${k ? "link" : "button"}" href="${esc(l.href)}">${esc(l.label)}<span class="sr">, ${esc(p.name)}</span></a>`).join("")}</p>` : ""}
    </div>
    ${exhibit(p)}
  </div>
</article>`;
}

/* ---------- page ---------- */

export default site => {
  const { person } = site;
  const list = site.projects.filter(p => p.featured);
  const mark = wordmark(person.name);
  const line = esc(person.line).replace(/build software|dig through data|(?<=for )a software or data internship for summer 2027/g, "<strong>$&</strong>");
  const years = list.map(p => +p.year).filter(Boolean).sort();
  const noun = list.length === 1 ? "project" : "projects";
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(person.name)}, software and data</title>
<meta name="description" content="${esc(person.line)}">
<meta name="theme-color" content="#ff6a2b">
<link rel="preload" href="assets/fonts/anybody-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script type="module" src="main.js"></script>
</head>
<body>
<a class="skip" href="#projects">Skip to the projects</a>
<header class="bar">
  <p class="who"><a href="#top">${esc(person.name)}</a></p>
  <p class="open">Looking for a summer 2027 internship</p>
  <nav aria-label="Main"><a href="#projects">Projects</a><a href="${esc(person.links.github)}">GitHub</a><a href="${esc(person.links.linkedin)}">LinkedIn</a></nav>
</header>
<main id="top">
  <section class="first" aria-label="Introduction">
    <div class="name" style="--ratio:${RATIO};--rows:${mark.rows};--indent:${n3(mark.indent)}">
      <h1><span class="sr">${esc(person.name)}</span><span class="letters" aria-hidden="true">${mark.html}</span></h1>
      <p class="intro">${line}</p>
    </div>
    <ul class="strip" data-n="${list.length}" style="--n:${Math.min(list.length, 5)}">
      ${list.map((p, i) => `<li class="c${i % COLOURS}"><a href="#project-${esc(p.id)}"><strong>${esc(p.name)}</strong> <span>${esc(p.oneLine)}</span></a></li>`).join("\n      ")}
    </ul>
  </section>
  <section id="projects" class="projects" aria-labelledby="projects-title">
    <div class="statement">
      <h2 id="projects-title">${count(list.length)} ${noun}${years.length > 1 && years[0] !== years.at(-1) ? ` from ${years[0]} to ${years.at(-1)}` : ""}, and which part of each one was mine.</h2>
      ${person.interests ? `<p>${esc(person.interests)}</p>` : ""}
    </div>
    <div class="stack">
${list.map(panel).join("\n")}
    </div>
  </section>
</main>
<footer><p>More of my code is on <a href="${esc(person.links.github)}">GitHub</a>, and I'm on <a href="${esc(person.links.linkedin)}">LinkedIn</a>.</p></footer>
</body>
</html>
`;
};
