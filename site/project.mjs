import { esc, grow, links, page, paragraphs, picture } from "./parts.mjs";

const frame = (pic, name) => name ? `<div class="grow" style="${name}">${pic}</div>` : pic;

const own = (p) => (img, i) => `
  <figure>${frame(picture(img, { root: "../" }), grow(p, i))}<figcaption>${esc(img.note)}${img.credit ? `<small>${esc(img.credit)}</small>` : ""}</figcaption></figure>`;

// Two small originals share one row with the award text.
const pair = (p) => `
<section class="pair">${p.images.map(own(p)).join("")}
  <div class="won"><h2>${esc(p.award.title)}</h2><p>${esc(p.award.text)}</p></div>
</section>`;

const figure = (img, name) => `
<figure class="${img.chart ? "chart" : "shot"}">
  ${frame(picture(img, { root: "../", eager: !!name, sizes: "(min-width: 1100px) 75vw, 100vw" }), name)}
  <figcaption>${esc(img.note)}</figcaption>
</figure>`;

const part = (title, body, extra = "") => `
<section class="plain">
  <h2>${title}</h2>
  <div class="text">${paragraphs(body)}${extra}</div>
</section>`;

export default (site, p) => {
  const at = site.projects.indexOf(p);
  const next = site.projects[(at + 1) % site.projects.length];
  const [first, second] = p.images ?? [];
  const code = p.code ? `<pre tabindex="0" aria-label="Drive code"><code>${p.code.map(esc).join("\n")}</code></pre>` : "";
  return page(site, {
    root: "../", path: `${p.id}/`,
    title: `${p.name.replace(/\?$/, "")}, a project by ${site.person.name}`,
    description: p.oneLine,
    skip: { href: "#main", label: "Skip to the project" },
    body: `<main id="main" tabindex="-1" class="project">
<div class="intro">
  <h1 class="big">${esc(p.name)}</h1>
  <p class="lead">${esc(p.oneLine)}</p>
  ${p.links?.length ? `<p class="links">${links(p)}</p>` : ""}
</div>
${p.award ? pair(p) : first ? figure(first, grow(p)) : ""}
<dl class="facts">
  <div><dt>Who</dt><dd>${esc(p.team)}</dd></div>
  <div><dt>When</dt><dd>${esc(p.when)}</dd></div>
  <div><dt>Built with</dt><dd>${esc(p.stack.join(", "))}</dd></div>
</dl>
${part("The problem", p.problem)}
${part("What I did", p.did)}
${part(esc(p.howTitle ?? "How it works"), p.how, code)}
${second && !p.award ? figure(second) : ""}
<section class="decision">
  <h2><span>A decision</span> ${esc(p.decision.title)}</h2>
  <p>${esc(p.decision.body)}</p>
</section>
${part("The result", p.result, p.credit ? `<p class="credit">${esc(p.credit)}</p>` : "")}
<nav class="next" aria-label="Projects"><a href="../${esc(next.id)}/"><span>Next project</span> <b>${esc(next.name)}</b></a><a href="../#projects">All projects</a></nav>
</main>`,
  });
};
