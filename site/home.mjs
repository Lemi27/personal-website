import { esc, files, grow, links, page, paragraphs, picture, shaped } from "./parts.mjs";

const COUNT = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

// Same rule as switch.js: the first tile leads, the rest sit in uneven pairs, and a small project stays small.
const place = (list) => list.map((p, i) => {
  if (i === 0) return "lead";
  const pair = list[i % 2 ? i + 1 : i - 1];
  if (!pair) return "full";
  if (p.small) return "small";
  if (pair.small) return "large";
  return (i % 4 === 1 || i % 4 === 0) ? "wide" : "narrow";
});

// A project with only small photos shows its first two side by side, filling the picture area.
const top = (p, i) => {
  const img = p.images?.[0];
  if (!img) return "";
  if (img.small) return `<div class="pic"><div class="duo">${p.images.slice(0, 2).map((m, n) => `<img src="assets/img/${m.src}.webp" width="${m.small[0]}" height="${m.small[1]}" alt="${esc(m.alt)}" loading="lazy" class="can-grow" style="object-position:${esc(m.focus)};${grow(p, n)}">`).join("")}</div></div>`;
  // data-next is the picture on the project's page, fetched early when someone is about to open it.
  return `<div class="pic can-grow${img.chart ? " chart" : ""}" style="${grow(p)}"${img.chart ? "" : ` data-next="${files(img.src, "")}"`}>${img.shapes ? shaped(img, { eager: i === 0 }) : picture(img, { root: "", eager: i === 0 })}</div>`;
};

const tile = (p, slot, i) => `
<li class="tile${p.images?.[0] ? "" : " words"}" data-kind="${esc(p.kind.join(" "))}" data-id="${esc(p.id)}" data-at="${i}" data-slot="${slot}"${p.small ? " data-small" : ""}>
  ${top(p, i)}
  <div class="say">
    <h3><a href="${esc(p.id)}/">${esc(p.name)}</a></h3>
    <p class="one">${esc(p.oneLine)}</p>
    ${p.summary ? `<p>${esc(p.summary)}</p>` : ""}
    <p class="who">${esc(p.teamShort)}, ${esc(p.year)}</p>
    ${i === 0 && p.links?.length ? `<p class="links">${links({ ...p, links: p.links.slice(0, 1) })}</p>` : ""}
  </div>
</li>`;

export default (site) => {
  const me = site.person;
  const slots = place(site.projects);
  return page(site, {
    root: "", path: "", home: true,
    title: `${me.name}, software and data`,
    description: me.line,
    skip: { href: "#projects", label: "Skip to the projects" },
    script: "switch.js",
    body: `<main>
  <div class="intro">
    <h1 class="big">
      <span class="line"><span>I’m ${esc(me.name)}.</span> <span>I build software</span></span>
      <span class="line"><span>and dig through</span> <span>data. I’m looking</span></span>
      <span class="line"><span>for a <span class="word" data-pick="software">software</span></span> <span>or <span class="word" data-pick="data">data</span> internship</span></span>
      <span class="line"><span>for summer 2027.</span></span>
    </h1>
    <p class="school">I study Software Engineering at the ${esc(me.school)} and graduate in ${esc(me.graduates)}.</p>
    <div class="under"><a href="#projects">See the ${COUNT[site.projects.length] ?? site.projects.length} projects</a><p role="status" id="status"></p></div>
  </div>
  <section id="projects" tabindex="-1" aria-labelledby="h-projects">
    <h2 class="sr" id="h-projects">Projects</h2>
    <ul class="wall">${site.projects.map((p, i) => tile(p, slots[i], i)).join("")}</ul>
  </section>
  <section class="plain" aria-labelledby="h-about">
    <h2 id="h-about">About</h2>
    <div class="text">${paragraphs(me.about)}
      <dl class="skills">${site.skills.map((s) => `<div><dt>${esc(s.name)}</dt><dd>${esc(s.items.join(", "))}</dd></div>`).join("")}</dl>
    </div>
  </section>
  <section class="plain" aria-labelledby="h-experience">
    <h2 id="h-experience">Experience</h2>
    <ul class="text jobs">${site.experience.map((e) => `
      <li><h3>${esc(e.role)}</h3><p class="who">${esc(e.org)}<br>${esc(e.when)}</p><p>${esc(e.what)}</p></li>`).join("")}
    </ul>
  </section>
</main>`,
  });
};
