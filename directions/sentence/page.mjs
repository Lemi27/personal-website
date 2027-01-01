const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]).replace(/ = /g, "\u00a0=\u00a0");
const COUNT = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const num = (n) => COUNT[n] ?? n;

// The opening sentence of a result: enough for a caption. Very short openers keep their follow-up.
const opening = (text) => {
  const parts = String(text ?? "").split(/(?<=[.!?])\s+(?=[A-Z])/);
  let out = parts.shift() ?? "";
  while (out.length < 30 && parts.length) out += " " + parts.shift();
  return out;
};

// Columns that fill every row for a given number of tiles. The last tile widens if a row is short.
const columns = (n) => (n <= 5 ? n : n % 4 === 0 ? 4 : n % 3 === 0 ? 3 : n % 5 === 0 ? 5 : 4);

// Where a line of big type may break: code only before a dot, so calls stay whole; words at spaces.
const pieces = (line, code) => {
  const calls = line.split(/(?=\.\w)/);
  return code && calls.every((c) => c.length <= 24) ? calls : line.split(/\s+/).filter(Boolean);
};
// Largest type size (in cqw) at which these lines fit a box.
const CHAR = 0.58, LEAD = 1.12;
const fit = (lines, width, height, max, code) => {
  const words = lines.map((l) => pieces(l, code));
  for (let size = max; size > 4; size -= 0.25) {
    const room = width / (size * CHAR);
    if (words.flat().some((w) => w.length > room)) continue;
    const rows = words.reduce((total, line) => {
      let used = 0, n = 1;
      for (const w of line) {
        if (used && used + 1 + w.length > room) { n++; used = w.length; } else used += (used ? 1 : 0) + w.length;
      }
      return total + n;
    }, 0);
    if (rows * size * LEAD <= height) return size;
  }
  return 4;
};
const typeTile = (lines, height, max, code) =>
  `<div class="pic type${code ? " code" : ""}"><div style="--size:${fit(lines, 82, height, max, code)}cqw">${lines
    .map((l) => `<p>${pieces(l, code).map((w) => `<span>${esc(w)}</span>`).join(/\.\w/.test(l) && code ? "<wbr>" : " ")}</p>`).join("")}</div></div>`;

const picture = (img) =>
  `<div class="pic"><img src="${esc(img.src)}" alt="${esc(img.alt)}"></div>`;

const links = (p) => p.links?.length
  ? `<p class="links">${p.links.map((l) => `<a href="${esc(l.href)}">${esc(l.label)}<span class="sr">, ${esc(p.name)}</span></a>`).join(" ")}</p>`
  : "";

const attrs = (p, i) => `data-kind="${esc((p.kind ?? []).join(" "))}" data-at="${i}"`;

const tile = (p, i) => `
<li class="tile" ${attrs(p, i)}>
  ${p.images?.[0] ? picture(p.images[0]) : p.code?.length ? typeTile(p.code, 58, 17, true) : typeTile(p.stack?.length ? p.stack.slice(0, 4) : [p.name], 58, 17)}
  <div class="say">
    <h3>${esc(p.name)}</h3>
    <p data-say="both">${esc(p.oneLine)}</p>
    ${p.decision ? `<p data-say="software"><b>Decision:</b> ${esc(p.decision.title)}.</p>` : ""}
    ${p.result ? `<p data-say="data"><b>Result:</b> ${esc(opening(p.result))}</p>` : ""}
  </div>
  <div class="foot"><p>${esc(p.teamShort)}, ${esc(p.year)}</p>${links(p)}</div>
</li>`;

const look = (p, i) => {
  const extra = p.images?.slice(1) ?? [];
  const words = `
  <div class="say"><h3>${esc(p.name)}</h3><p>${esc(p.did)}</p>${p.decision ? `<p>${esc(p.decision.body)}</p>` : ""}</div>
  <div class="foot">${p.stack?.length ? `<p>Built with ${esc(p.stack.join(", "))}.</p>` : ""}${p.credit ? `<p>${esc(p.credit)}</p>` : ""}</div>`;
  const first = `<li class="tile" ${attrs(p, i)}>${extra[0] ? picture(extra[0]) : typeTile([p.decision?.title ?? p.oneLine], 42, 11)}${words}</li>`;
  return [first, ...extra.slice(1).map((img) => `<li class="tile" ${attrs(p, i)}>${picture(img)}<div class="say"><h3>${esc(p.name)}</h3><p>${esc(img.alt)}</p></div><div class="foot"></div></li>`)];
};

const wall = (tiles, cols, name) => {
  const gap = tiles.length % cols ? cols - (tiles.length % cols) : 0;
  return `<ul class="wall ${name} cols-${cols}${gap ? " short" : ""}${tiles.length % 2 ? " odd" : ""}" style="--cols:${cols};--last:${gap + 1}">${tiles.join("")}</ul>`;
};

export default (site) => {
  const me = site.person;
  const shown = site.projects.filter((p) => p.featured);
  const looks = shown.flatMap(look);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(me.name)}, software and data</title>
<meta name="description" content="${esc(me.line)}">
<meta name="theme-color" content="#4A1030">
<link rel="icon" href="data:,">
<link rel="preload" href="assets/fonts/besley-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="sentence.css">
</head>
<body>
<a class="skip" href="#projects">Skip to the projects</a>
<header>
  <nav aria-label="Elsewhere"><a href="${esc(me.links.github)}">GitHub</a> <a href="${esc(me.links.linkedin)}">LinkedIn</a></nav>
</header>
<main>
  <div class="intro">
    <h1 class="big">
      <span class="line"><span>I’m ${esc(me.name)}.</span> <span>I build software</span></span>
      <span class="line"><span>and dig through</span> <span>data. I’m looking</span></span>
      <span class="line"><span>for a <span class="word" data-pick="software">software</span></span> <span>or <span class="word" data-pick="data">data</span> internship</span></span>
      <span class="line"><span>for summer 2027.</span></span>
    </h1>
    <p class="school">I study Software Engineering at the ${esc(me.school)} and graduate in ${esc(me.graduates)}.</p>
    <div class="under"><a href="#projects">See the ${num(shown.length)} projects</a><p role="status" id="status"></p></div>
  </div>
  <section id="projects" tabindex="-1" aria-labelledby="h-projects">
    <h2 class="sr" id="h-projects">Projects</h2>
    ${wall(shown.map(tile), columns(shown.length), "first")}
  </section>
  <section aria-labelledby="h-looks">
    <h2 class="big" id="h-looks">
      <span class="line"><span>Here is my part</span> <span>in each one,</span></span>
      <span class="line"><span>and a decision</span> <span>behind it.</span></span>
    </h2>
    ${wall(looks, 2, "second")}
  </section>
</main>
<footer><p>${esc(me.interests)}</p><p>${esc(me.name)} is on <a href="${esc(me.links.github)}">GitHub</a> and <a href="${esc(me.links.linkedin)}">LinkedIn</a>.</p></footer>
<script src="sentence.js"></script>
</body>
</html>`;
};
