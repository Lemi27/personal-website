const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const tape = `<i class="t t-top"></i><i class="t t-right"></i><i class="t t-bottom"></i><i class="t t-left"></i>`;

// Share of players inducted, by number of All-Star selections. Ten and over are grouped.
function chart(counts) {
  const rows = Array.from({ length: 11 }, (_, n) => {
    const hit = counts.filter((c) => (n === 10 ? c[0] >= 10 : c[0] === n));
    const all = hit.reduce((s, c) => s + c[1], 0);
    const inn = hit.reduce((s, c) => s + c[2], 0);
    return { n: n === 10 ? "10+" : String(n), all, inn, share: inn / all };
  });
  const bars = rows.map((r) => `<span class="bar" title="${r.n} selections: ${r.inn} of ${r.all} inducted"><i style="height:${(r.share * 100).toFixed(1)}%"></i></span>`).join("");
  return `<div class="chart" role="img" aria-label="Bar chart of the share of players voted in, by All-Star selections. Below three selections almost nobody gets in. From seven up, most do.">
      <p>Share voted in</p>
      <div class="plot">${bars}<b class="half">50%</b></div>
      <div class="ticks"><span>0</span><span>3</span><span>7</span><span>10+</span></div>
      <p>All-Star selections</p>
    </div>`;
}

const wheel = (x, y, side) => `<g><rect x="${x}" y="${y}" width="11" height="22" rx="2.5" fill="#1b1d1f"/><path class="tread ${side}" d="M${x + 5.5} ${y + 1}v20" stroke="#8b8f8c" stroke-width="7" stroke-dasharray="1.6 4.4" fill="none"/></g>`;
const robot = `<svg viewBox="0 0 100 112" aria-hidden="true" focusable="false">
  <path d="M9 2.5 90.5 2 98 9.5 97.6 103 90.8 110 9.4 109.6 2 102.4 2.4 9.6Z" fill="var(--bumper)"/>
  <path d="M2.3 15.5 15 15.3M97.8 15.6 85 15.2M2.2 97 15 96.6M97.7 96.8 85 96.6" stroke="#fff" stroke-width="1.6"/>
  <path d="M15 15 85 14.8 85.2 97 14.8 97.2Z" fill="#e3e4e1"/>
  ${[18, 45, 72].map((y) => wheel(18, y, "wl") + wheel(71, y, "wr")).join("")}
  <path d="M32 17.5h3.4v77H32zM64.6 17.5H68v77h-3.4z" fill="#8b8f8c"/>
  <path d="M35.4 52h29.2v4H35.4z" fill="#8b8f8c"/>
  <path d="M39 62.4 61.4 62l.3 25.6-22.5.4Z" fill="#1b1d1f"/><path d="M43 66.2h5M52.6 66h5" stroke="#fff" stroke-width="2.6"/>
  <path d="M40 34.2 60.2 34v13.6L40 48Z" fill="#fff" stroke="#1b1d1f" stroke-width="1.6"/>
  <path d="M43.6 38h9M43.6 41.6h13" stroke="#8b8f8c" stroke-width="1.6"/>
  <path d="M47 62c-1-5 2-8 1-14M54 62c2-5-1-9 1-14" stroke="var(--bumper)" stroke-width="1.8" fill="none"/>
  <path d="M33 23.5h34" stroke="#1b1d1f" stroke-width="3"/>
  <path d="M37 19h5v9h-5zM47.5 19h5v9h-5zM58 19h5v9h-5z" fill="#f0a51e" stroke="#1b1d1f" stroke-width="1.2"/>
</svg>`;

export default ({ site, careers }) => {
  const P = Object.fromEntries(site.projects.map((p) => [p.id, p]));
  const sr = P["study-runner"], hof = P["hall-of-fame"], vh = P.volunteerhub, rb = P.robot, cc = P["campus-connect"];
  const { person, experience, skills } = site;
  const link = (l, cls = "") => `<a${cls ? ` class="${cls}"` : ""} href="${esc(l.href)}">${esc(l.label)}</a>`;
  const list = (a) => a.slice(0, -1).join(", ") + " and " + a.at(-1);

  // Shortened from content/site.json for the homepage.
  const rows = [
    { p: sr, who: "Solo project, 2026", problem: sr.problem,
      did: sr.did,
      title: sr.decision.title, decision: "The rules are plain TypeScript in fixed steps of 1/120 of a second, and the 3D view only draws the result. So a test bot can play 400 generated runs with no screen and check that each one can be finished. The cost is a second layer that has to mirror the game's state." },
    { p: hof, who: "Four-person course project, fall 2026", problem: hof.problem,
      did: "I explored the 2,110 eligible careers, made 11 charts and wrote up what each one meant for the models. Teammates built the data pipeline, the models and the evaluation.",
      title: hof.decision.title, decision: hof.decision.body, note: hof.credit },
    { p: vh, who: "Team course project, fall 2026", problem: vh.problem,
      did: vh.did + " The team showed the client three demos.",
      title: vh.decision.title, decision: vh.decision.body, note: "The code is on the university's private GitLab, so there's no public link." },
    { p: rb, who: "Team project with FRC Team 4015, 2022", problem: rb.problem,
      did: rb.did + " Others extended it later.",
      title: rb.decision.title, decision: rb.decision.body },
  ];
  const row = (r) => `<article class="row" id="${r.p.id}" tabindex="-1">
      <div class="row-name"><h3>${esc(r.p.name)}</h3><p>${esc(r.who)}</p>${r.p.links.length ? `<p class="links">${r.p.links.map((l) => link(l)).join("")}</p>` : ""}${r.note ? `<p class="note">${esc(r.note)}</p>` : ""}</div>
      <div><h4>The problem</h4><p>${esc(r.problem)}</p></div>
      <div><h4>What I did</h4><p>${esc(r.did)}</p></div>
      <div><h4>A decision</h4><p><strong>${esc(r.title)}.</strong> ${esc(r.decision)}</p></div>
    </article>`;

  const code = (which, line) => `<div class="motor"><code>${esc(line)}</code><output id="${which}" aria-live="off">0.00 ${which === "right" ? "+" : "\u2212"} 0.00 = <b>0.00</b></output></div>`;

  return `<!doctype html>
<html lang="en" data-bumper="red">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Lemi Miyu, Software Engineering student at Guelph</title>
<meta name="description" content="${esc(person.line)}">
<meta name="theme-color" content="#B3261E">
<link rel="preload" href="assets/fonts/overpass-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script>document.documentElement.classList.add("js");try{if(localStorage.getItem("bumper")==="blue")document.documentElement.dataset.bumper="blue"}catch(e){}</script>
<script src="main.js" defer></script>
</head>
<body>
<a class="skip" href="#projects">Skip to the project list</a>
<main>
<div class="floor" id="floor">
  <i class="line line-b"></i><i class="line line-c"></i>

  <header class="plate" data-solid>
    <h1>${esc(person.name)}</h1>
    <p>I build software and dig through data. I'm a Software Engineering student at the University of Guelph.</p>
    <p><strong>I'm looking for a software or data internship for summer 2027.</strong></p>
    <nav aria-label="Profiles and site colour"><a href="${person.links.github}">GitHub</a><a href="${person.links.linkedin}">LinkedIn</a><button type="button" class="swap">Swap bumpers</button></nav>
  </header>

  <article class="area sr" data-area="study-runner" data-name="${esc(sr.name)}" data-href="${esc(sr.links[0].href)}" data-label="${esc(sr.links[0].label)}">${tape}
    <h2><a href="#study-runner">${esc(sr.name)}</a></h2>
    <a class="shot" href="${esc(sr.links[0].href)}"><img src="assets/img/study-runner-dodge.webp" width="1100" height="700" alt="Play the Study Runner demo. The screenshot shows a backpack character running at a coffee cup, with a study gate ahead." fetchpriority="high"></a>
    <div class="sr-side">
      <p class="one">${esc(sr.oneLine)}</p>
      <p class="credit">Solo project. No account needed.</p>
      <p class="acts">${link(sr.links[0], "go")}${link(sr.links[1], "plain")}</p>
      <img class="shot2" src="assets/img/study-runner-question.webp" width="1100" height="700" alt="A study gate asking 7 + 5 with three doors: 14, 15 and 12.">
    </div>
  </article>

  <article class="area hof" data-area="hall-of-fame" data-name="the Hall of Fame project" data-href="${esc(hof.links[0].href)}" data-label="${esc(hof.links[0].label)}">${tape}
    <div><h2><a href="#hall-of-fame">${esc(hof.name)}</a></h2>
    <p class="one">${esc(hof.oneLine)}</p>
    <p class="credit">Team of four. I did the analysis and charts.</p></div>
    ${chart(careers.counts)}
  </article>

  <article class="area vh" data-area="volunteerhub" data-name="${esc(vh.name)}">${tape}
    <div><h2><a href="#volunteerhub">${esc(vh.name)}</a></h2>
    <p class="one">${esc(vh.oneLine)}</p>
    <p class="credit">Team project. I built the backend for activity and reviews.</p></div>
    <a class="shot" href="#volunteerhub"><img src="assets/img/volunteerhub-completed.webp" width="900" height="550" alt="VolunteerHub, completed shifts. One is already reviewed, the other has a Write Review button."></a>
  </article>

  <div class="zone">${tape}
    <article class="area rb" data-area="robot" data-name="the 2022 robot" data-href="${esc(rb.links[0].href)}" data-label="${esc(rb.links[0].label)}">${tape}
      <h2><a href="#robot">${esc(rb.name)}</a></h2>
      <p class="one">A teammate and I wrote the first drive code for our robotics team's 2022 robot.<span class="js-only"> These two lines from it steer the one on this floor.</span></p>
    </article>
    <section class="drive" aria-label="Drive the robot" data-solid>
      <div class="motors">${code("right", rb.code[0])}${code("left", rb.code[1])}</div>
      <div class="stick js-only" id="stick" tabindex="0" role="application" aria-label="Joystick. Drive with the arrow keys or W A S D. Press Tab to leave." aria-describedby="hint"><i class="knob"></i></div>
      <p class="offer js-only" id="offer" role="status"><span id="hint">Drag the joystick, or click it and use the arrow keys.</span></p>
    </section>
  </div>

  <i class="start" aria-hidden="true"></i>
  <div class="robot" id="robot-sprite">${robot}</div>
</div>

<section class="full" id="projects" tabindex="-1">
  <h2>The projects in full</h2>
  <div class="heads" aria-hidden="true"><span>Project</span><span>The problem</span><span>What I did</span><span>A decision</span></div>
  ${rows.map(row).join("\n  ")}
  <p class="also">Also: <a href="${esc(cc.links[0].href)}">${esc(cc.name)}</a>, roommate matching with the Gemini API, built in a weekend by two people.</p>
</section>

<section class="full">
  <h2>Work</h2>
  ${experience.map((e) => `<div class="job"><h3>${esc(e.role)}</h3><p>${esc(e.org)}, ${esc(e.place)}<br>${esc(e.when)}</p><p>${esc(e.what)}</p></div>`).join("\n  ")}
</section>

<section class="full about">
  <h2>School and the rest</h2>
  <div><p>${esc(person.degree)}, at the ${esc(person.school)}. I graduate in ${esc(person.graduates)}.</p>
  <p>I write ${esc(list(skills.languages))}.</p>
  <p>${esc(person.interests)}</p></div>
</section>
</main>

<footer class="full contact">
  <h2>Hiring for summer 2027? Find me here.</h2>
  <p class="big"><a href="${person.links.linkedin}">LinkedIn</a><a href="${person.links.github}">GitHub</a></p>
  <p class="swapline js-only"><button type="button" class="swap">Swap bumpers</button> <span>FRC robots change between red and blue bumper covers from match to match. So does this page.</span></p>
</footer>
</body>
</html>`;
};
