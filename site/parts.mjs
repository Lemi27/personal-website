export const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]).replace(/'/g, "’").replace(/ = /g, "\u00a0=\u00a0");

export const paragraphs = (list) => (list ?? []).map((t) => `<p>${esc(t)}</p>`).join("");

// Charts have their own phone version with larger text; photos only get a smaller file.
export const picture = (img, { root, sizes, eager }) => {
  const at = (suffix) => `${root}assets/img/${img.src}${suffix}.webp`;
  // A small original is shown at its own size or less, never enlarged.
  if (img.small) return `<img class="snap" style="--w:${img.small[0]}px" src="${at("")}" width="${img.small[0]}" height="${img.small[1]}" alt="${esc(img.alt)}">`;
  const load = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  return img.chart
    ? `<picture><source media="(max-width: 639px)" srcset="${at("-800")}"><img src="${at("")}" alt="${esc(img.alt)}" ${load}></picture>`
    : `<img src="${at("")}" srcset="${at("-800")} 800w, ${at("")} 1600w" sizes="${sizes}" alt="${esc(img.alt)}" ${load}>`;
};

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
<meta name="theme-color" content="#4A1030">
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
