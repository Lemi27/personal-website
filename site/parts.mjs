import { readFileSync } from "node:fs";

export const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]).replace(/'/g, "’").replace(/ = /g, "\u00a0=\u00a0");

export const paragraphs = (list) => (list ?? []).map((t) => `<p>${esc(t)}</p>`).join("");

// Real pixel sizes, so the browser can reserve the right space before a picture arrives.
const size = (file) => {
  const b = readFileSync(`assets/img/${file}.webp`);
  const at = b.toString("latin1", 12, 16);
  return at === "VP8X" ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1]
    : at === "VP8L" ? [(b.readUInt32LE(21) & 16383) + 1, ((b.readUInt32LE(21) >> 14) & 16383) + 1]
    : [b.readUInt16LE(26) & 16383, b.readUInt16LE(28) & 16383];
};
const box = (file) => { const [w, h] = size(file); return `width="${w}" height="${h}"`; };
export const files = (file, root) => [`${file}-800`, file].map((f) => `${root}assets/img/${f}.webp ${size(f)[0]}w`).join(", ");

// The picture that grows from a tile into its project page has the same name on both.
export const grow = (p, i = 0) => `--grow:pic-${p.id}${i ? `-${i + 1}` : ""}`;

// Charts have their own phone version with larger text; photos only get a smaller file.
export const picture = (img, { root, sizes, eager }) => {
  const at = (suffix) => `${root}assets/img/${img.src}${suffix}.webp`;
  // A small original is kept small by the styles around it.
  if (img.small) return `<img src="${at("")}" width="${img.small[0]}" height="${img.small[1]}" alt="${esc(img.alt)}">`;
  const load = eager ? 'fetchpriority="high" decoding="sync"' : 'loading="lazy"';
  return img.chart
    ? `<picture><source media="(max-width: 639px)" srcset="${at("-800")}" ${box(`${img.src}-800`)}><img src="${at("")}" ${box(img.src)} alt="${esc(img.alt)}" ${load}></picture>`
    : `<img src="${at("")}" srcset="${files(img.src, root)}" sizes="${sizes}" ${box(img.src)} alt="${esc(img.alt)}" ${load}>`;
};

// A tile's picture, taken at the shape of the place it fills, so nothing in it is cut off.
// "any" is the usual set. A set named after a slot replaces it there. Keys are the screen widths each file starts at.
const SIZES = { lead: "(min-width: 1100px) 67vw, 100vw", narrow: "(min-width: 640px) 42vw, 100vw", any: "(min-width: 640px) 67vw, 100vw" };
export const shaped = (img, { eager }) => Object.entries(img.shapes)
  .sort(([a], [b]) => (a === "any") - (b === "any"))
  .map(([slot, set]) => {
    const widths = Object.keys(set).map(Number).filter(Boolean).sort((a, b) => b - a);
    const base = set[0] ?? img.src;
    const first = eager && slot === "lead";
    return `<picture${slot === "any" ? "" : ` class="alt" data-for="${slot}"`}>${widths.map((w) => `<source media="(min-width: ${w}px)" srcset="${files(set[w], "")}" sizes="${SIZES[slot]}" ${box(set[w])}>`).join("")}<img src="assets/img/${base}.webp" srcset="${files(base, "")}" sizes="${SIZES[slot]}" ${box(base)} alt="${esc(img.alt)}" ${first ? 'fetchpriority="high"' : 'loading="lazy"'}></picture>`;
  }).join("");

export const links = (p) => (p.links ?? []).map((l) => `<a href="${esc(l.href)}">${esc(l.label)}<span class="sr">, ${esc(p.name)}</span></a>`).join(" ");

const contact = (me, root) => `<a href="mailto:${esc(me.email)}">${esc(me.email)}</a>${me.resume ? ` <a href="${root}${me.resume}">Resume (PDF)</a>` : ""}`;
const elsewhere = (me) => `<a href="${esc(me.links.github)}">GitHub</a> <a href="${esc(me.links.linkedin)}">LinkedIn</a>`;

export const page = (site, { root, path, title, description, body, script, skip, home }) => {
  const me = site.person;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#0b1f3f">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
${site.origin ? `<meta property="og:url" content="${site.origin}/${path}">\n<link rel="canonical" href="${site.origin}/${path}">\n` : ""}<meta property="og:image" content="${site.origin || ""}/assets/preview.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(me.name)}. I build software and dig through data.">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${root}assets/icon.svg" type="image/svg+xml">
<link rel="preload" href="${root}assets/fonts/besley-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}site.css">
<script src="${root}motion.js"></script>
</head>
<body>
<a class="skip" href="${skip.href}">${skip.label}</a>
<header>
  <nav aria-label="${home ? "Contact" : "Main"}">${home ? "" : `<a class="home" href="${root}">${esc(me.name)}</a> `}${contact(me, root)} ${elsewhere(me)}</nav>
</header>
${body}
<footer id="contact">
  <h2 class="big"><span class="line"><span>Looking for an intern</span></span><span class="line"><span>for summer 2027?</span></span></h2>
  <p class="reach">Write to me at ${contact(me, root)}</p>
  <p>I’m also on ${elsewhere(me).replace("</a> <a", "</a> and <a")}.</p>
</footer>
${script ? `<script src="${root}${script}"></script>\n` : ""}</body>
</html>
`;
};
