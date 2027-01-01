import { layout, tally } from "./static/layout.js";
import { schedule, hitters, gates, drive } from "./figures.mjs";

const r1 = (v) => Math.round(v * 10) / 10;
const START = 7;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/'/g, "’");

// Zero-length strokes with round caps draw as dots, so each group is one small path.
function dotPath(dots, route) {
  return dots.filter((d) => d.p[2] === route).map((d) => `M${r1(d.x)} ${r1(d.y)}h0`).join("");
}

const NAMES = ["Hank Aaron", "Willie Mays", "Pete Rose", "Barry Bonds", "Mark McGwire"];

function chart(careers, kind) {
  const L = layout(careers.players, kind), wide = kind === "wide";
  const px = (v) => `${r1((v / L.W) * 1000) / 10}%`, py = (v) => `${r1((v / L.H) * 1000) / 10}%`;
  const at = L.lines[START], { all, got } = tally(careers.players, START);
  const named = NAMES.map((n) => L.dots.find((d) => d.p[0] === n));
  let leaders = "", names = "";
  named.forEach((d, i) => {
    const not = d.p[2] ? "" : ", not in";
    if (wide) {
      const y = 236 + i * 27;
      leaders += `<path d="M${r1(d.x)} ${y}V${r1(d.y - 7)}"/>`;
      names += `<span class="name" style="right:${px(L.W - d.x + 6)};top:${py(y)}">${esc(d.p[0])}${not}</span>`;
    } else {
      const pile = L.piles[d.p[1]];
      names += `<span class="name" style="left:${px(L.base + pile.len + 7)};top:${py(pile.mid)}">${esc(d.p[0])}${not}</span>`;
    }
  });
  const ticks = L.piles.map((q) => wide
    ? `<span class="tick" style="left:${px(q.mid)};top:${py(L.base + 6)}">${q.n}</span>`
    : `<span class="tick" style="left:${px(L.base - 10)};top:${py(q.mid)}">${q.n}</span>`).join("");
  const zero = L.piles[0];
  const pos = wide ? `left:${px(at)}` : `top:${py(at)}`;
  return `<div class="plot ${kind}" data-kind="${kind}" style="aspect-ratio:${L.W}/${L.H};--clear:${px(zero.end + 14)}">
  <svg viewBox="0 0 ${L.W} ${L.H}" aria-hidden="true" focusable="false">
    <g fill="none" stroke-linecap="round" stroke-width="${L.dot}">
      <path class="d0" d="${dotPath(L.dots, 0)}"/><path class="d1" d="${dotPath(L.dots, 1)}"/><path class="d2" d="${dotPath(L.dots, 2)}"/>
    </g>
    <g class="leader">${leaders}</g>
    <circle class="ring" r="${L.dot / 2 + 2.5}" cx="-50" cy="-50"/>
  </svg>
  <div class="labels" aria-hidden="true">${ticks}${names}</div>
  <div class="cut" style="${pos}"><span class="knob"></span></div>
  <p class="flag" style="${pos}"><span class="flag-n">${START} or more selections:</span> <strong><b>${got}</b> of <b>${all}</b> got in</strong></p>
  <p class="tip" hidden></p>
</div>`;
}

const ext = (l) => `<a href="${l.href}">${esc(l.label)}</a>`;

export default function page({ site, careers }) {
  const { person } = site;
  const P = Object.fromEntries(site.projects.map((p) => [p.id, p]));
  const sr = P["study-runner"], hof = P["hall-of-fame"], vh = P.volunteerhub, bot = P.robot, cc = P["campus-connect"];
  const [who, seek] = person.line.split(/(?<=data\.) /);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${person.name}, software and data</title>
<meta name="description" content="${esc(person.line)}">
<link rel="preload" href="assets/fonts/instrument-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script type="module" src="main.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to projects</a>
<header class="top">
  <div class="who">
    <h1>${person.name}</h1>
    <p>${esc(who)} ${esc(seek)}</p>
    <nav aria-label="Main"><a href="#main">Projects</a><a href="#experience">Experience</a><a href="${person.links.github}">GitHub</a><a href="${person.links.linkedin}">LinkedIn</a></nav>
  </div>
  <div class="lead">
    <a class="lead-img" href="${sr.links[0].href}" tabindex="-1" aria-hidden="true"><img src="assets/img/study-runner-dodge.webp" alt="" width="1100" height="700"></a>
    <p><strong>${sr.name}</strong> <span class="lead-one">${esc(sr.oneLine)}</span> <span class="lead-solo">I built all of it.</span>
    <a class="go" href="${sr.links[0].href}">${sr.links[0].label}</a></p>
  </div>
</header>

<section class="hero" aria-labelledby="finding">
  <h2 id="finding">Below three All-Star selections, almost nobody gets into baseball’s Hall of Fame. From seven up, most do.</h2>
  <p class="sr-only">A chart of 2,110 baseball careers, one dot each, piled by number of All-Star selections from 0 to 21. 1,035 careers have none. 131 players were inducted: 98 by the writers and 33 by a committee. Of the 135 players with seven or more selections, 99 got in.</p>
  ${chart(careers, "wide")}
  ${chart(careers, "tall")}
  <div class="under">
    <p class="key"><span class="axis">All-Star selections,</span> one dot per career: <span class="k k1">voted in by the writers (98)</span> <span class="k k2">picked by a committee (33)</span> <span class="k k0">not inducted (1,979)</span></p>
    <p class="find" hidden><label for="pick"></label> <select id="pick"></select></p>
    <p class="source">All 2,110 careers of 10 or more AL/NL seasons that ended between 1946 and 2010. Piles keep the same proportions, so compare areas. ${esc(hof.credit)} Team course project: exploratory analysis and charts by me, models by teammates. <a href="#hall-of-fame">About the project</a></p>
  </div>
</section>

<main id="main" tabindex="-1">
<section class="runner" id="study-runner">
  <div class="runner-text">
    <h2><span>${sr.name}</span> brings a card back later each time you get it right</h2>
    <p>${esc(sr.how)}</p>
    <p>${esc(sr.did)}</p>
    <p class="links"><a class="go" href="${sr.links[0].href}">${sr.links[0].label}</a>${ext(sr.links[1])}</p>
    <p class="meta">${sr.team}, ${sr.when}. The demo needs no account.</p>
  </div>
  <img src="assets/img/study-runner-gate.webp" width="1100" height="700" alt="Study Runner gameplay: a backpack character runs down a notebook-paper track toward a study gate with three doors marked A, B and C.">
  <figure class="sched">
    <figcaption>When a card comes back after each right answer in a row</figcaption>
    ${schedule("wide")}${schedule("tall")}
    <p class="note">Intervals are 1 day, 3 days, then the last interval times an ease, drawn here at its starting value of 2.3 and rounded to whole days. The cap is 180 days.</p>
  </figure>
  <div class="aside">
    <h3>A bot plays 400 runs to check each one can be finished</h3>
    <p>${esc(sr.decision.body)}</p>
    <p class="meta">${sr.stack.join(", ")}.</p>
  </div>
</section>

<section class="hof" id="hall-of-fame">
  <figure>
    <figcaption>Designated hitters in the data, and how many were inducted</figcaption>
    ${hitters()}
  </figure>
  <div>
    <h2><span>Hall of Fame:</span> a significant result came down to 14 players</h2>
    <p>${esc(hof.decision.body)}</p>
    <p>${esc(hof.did)}</p>
    <p>${esc(hof.result)}</p>
    <p class="links">${hof.links.map(ext).join("")}</p>
    <p class="meta">${esc(hof.team)} ${hof.when}. ${hof.stack.join(", ")}.</p>
  </div>
</section>

<section class="hub" id="volunteerhub">
  <div class="hub-text">
    <h2><span>${vh.name}</span> keeps one review per completed shift, even if two arrive at once</h2>
    <p>${esc(vh.oneLine)} ${esc(vh.did)}</p>
    <p>${esc(vh.how)}</p>
    <p class="meta">${esc(vh.team)} ${vh.when}. ${vh.stack.join(", ")}. The code is on the university’s private GitLab, so there’s no public link.</p>
  </div>
  <figure class="hub-fig">
    <figcaption>Where each attempt to post a review stops</figcaption>
    ${gates("wide")}${gates("tall")}
  </figure>
  <figure class="hub-shot">
    <img src="assets/img/volunteerhub-completed.webp" width="900" height="560" alt="VolunteerHub’s Completed tab: one shift is marked Reviewed, the other has a Write Review button.">
    <figcaption>The same rule on screen. A reviewed shift can’t be reviewed again.</figcaption>
  </figure>
</section>

<section class="bot" id="robot">
  <figure>
    <figcaption>Motor output as the joystick turns, throttle held at 0.5</figcaption>
    ${drive("wide")}${drive("tall")}
  </figure>
  <div>
    <h2><span>Robot:</span> once turn outweighs throttle, the two motors fight and it spins</h2>
    <p>${esc(bot.problem)}</p>
    <pre><code>${bot.code.join("\n")}</code></pre>
    <p>${esc(bot.did)} ${esc(bot.result)}</p>
    <p class="links">${bot.links.map(ext).join("")}</p>
    <p class="meta">${esc(bot.team)} ${esc(bot.formalName)}.</p>
  </div>
</section>
</main>

<section class="rest" id="experience">
  <div>
    <h2>Experience</h2>
    ${site.experience.map((e) => `<h3>${e.role}, ${e.org}</h3>
    <p class="meta">${e.when}. ${e.place}.</p>
    <p>${esc(e.what)}</p>`).join("\n    ")}
  </div>
  <div>
    <h2>About</h2>
    <p>${person.degree}, ${person.school}. I graduate in ${person.graduates}.</p>
    <p>${esc(person.interests)}</p>
    <p>I write ${site.skills.languages.slice(0, -1).join(", ")} and ${site.skills.languages.at(-1)}.</p>
    <p>Also: <a href="${cc.links[0].href}">${cc.name}</a>, roommate matching with the Gemini API, a two-person hackathon project from ${cc.when}.</p>
  </div>
</section>
<footer>
  <p>I’m looking for a software or data internship for summer 2027.</p>
  <p class="links"><a href="${person.links.linkedin}">Message me on LinkedIn</a><a href="${person.links.github}">See my GitHub</a></p>
</footer>
</body>
</html>
`;
}
