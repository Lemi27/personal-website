const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
  .replace(/ ([=<>]) (?=\d)/g, "\u00a0$1\u00a0");

// "Name, a short description": only words that are never proper nouns are lowered.
const lower = (s) => s.replace(/^(A|An|The|What|How|Why|Where|When|Who)(?= )/, (w) => w.toLowerCase());
const trim = (s) => String(s ?? "").replace(/\.$/, "");

// Reading time is counted from the words that are really on the page, at 240 words a minute.
const WPM = 240;
const words = (html) => html
  .replace(/<span class="sr">.*?<\/span>/g, "")
  .replace(/<[^>]+>/g, " ")
  .split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

// Always rounded up, so nobody is promised less reading than they get.
function timeLabels(counts) {
  const seconds = counts.map((n) => (n / WPM) * 60);
  const label = (s, step) => {
    if (Math.ceil(s / step) * step < 60) return `${Math.max(step, Math.ceil(s / step) * step)} seconds`;
    const halves = Math.max(2, Math.ceil(s / 30));
    const whole = Math.floor(halves / 2);
    return `${whole}${halves % 2 ? "½" : ""} ${halves === 2 ? "minute" : "minutes"}`;
  };
  for (const step of [10, 5, 1]) {
    const out = seconds.map((s) => label(s, step));
    if (new Set(out).size === out.length) return out;
  }
  return ["a moment", "a little longer", "time for all of it"];
}

const line = (label, body, cls = "") => `<div class="line ${cls}"><h4>${label}</h4><div class="text">${body}</div></div>`;

function project(p, i) {
  const id = `p${i + 1}`;
  const stop = /[?!.]$/.test(p.name);
  const links = (p.links ?? []).map((l) => `<a href="${esc(l.href)}">${esc(l.label)}<span class="sr">, ${esc(p.name)}</span></a>`).join("\n");
  const head = `<div class="head">
  <h3><span class="name">${esc(p.name)}</span><span class="stop">${stop ? "" : ","}</span> <span class="what">${esc(stop ? trim(p.oneLine) : lower(trim(p.oneLine)))}</span></h3>
  <p class="value">${esc(p.year)}</p>
  <p class="team">${esc(trim(p.teamShort ?? p.team))}</p>
  <div class="links">${links}<button type="button" aria-expanded="true" aria-controls="${id}-did ${id}-rest" hidden><span class="word">Less</span><span class="sr"> about ${esc(p.name)}</span></button></div>
</div>`;
  const did = p.did ? line("What I did", `<p>${esc(p.did)}</p>`) : "";
  const images = (p.images ?? []).map((m) => `<a href="${esc(m.src)}"><img src="${esc(m.src)}" alt="${esc(m.alt)}" loading="lazy" decoding="async"></a>`).join("");
  const rest = [
    p.decision && line("One decision", `<p><strong>${esc(trim(p.decision.title))}.</strong> ${esc(p.decision.body)}</p>${p.code?.length ? `<pre tabindex="0" role="region" aria-label="Code"><code>${esc(p.code.join("\n"))}</code></pre>` : ""}`),
    p.result && line("Result", `<p>${esc(p.result)}</p>`),
    p.stack?.length && line("Built with", `<p>${esc(p.stack.join(", "))}</p>`),
    images && line("Pictures", `<div class="pictures">${images}</div>`, "wide"),
    p.credit && line("Credit", `<p>${esc(p.credit)}</p>`),
  ].filter(Boolean).join("\n");
  const w1 = words(head), w2 = w1 + words(did), w3 = w2 + words(rest);
  return {
    counts: [w1, w2, w3],
    html: `<article class="row" id="${id}" data-words="${w1} ${w2} ${w3}">
${head}
<div class="fold did" id="${id}-did"><div>${did}</div></div>
<div class="fold rest" id="${id}-rest"><div>${rest}</div></div>
</article>`,
  };
}

const handle = (url) => url.replace(/\/$/, "").split("/").pop();
const networks = { github: "GitHub", linkedin: "LinkedIn" };

export default (site) => {
  const me = site.person;
  const rows = site.projects.filter((p) => p.featured).map(project);
  const counts = [0, 1, 2].map((k) => rows.reduce((n, r) => n + r.counts[k], 0));
  const times = timeLabels(counts);
  const first = me.line.split(/(?<=\.)\s/)[0];
  const job = site.experience.find((e) => / to now$/.test(e.when));

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(me.name)}, software and data</title>
<meta name="description" content="${esc(me.line)}">
<meta name="theme-color" content="#E4EBE6">
<link rel="icon" href="data:,">
<link rel="preload" href="assets/fonts/schibsted-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="index.css">
<script>document.documentElement.dataset.level = "1";</script>
<script src="index.js" defer onerror="delete document.documentElement.dataset.level"></script>
</head>
<body>
<a class="skip" href="#projects">Skip to projects</a>
<div class="sheet">
<header>
  <h1>${esc(me.name)}</h1>
  <nav aria-label="Page"><a href="#projects">Projects</a></nav>
</header>
<main>
<p class="voice">${esc(first)} <span>I’m looking for a software or data internship for summer 2027.</span></p>

<section class="group" aria-labelledby="now">
  <h2 id="now">Now</h2>
  <ul class="plain">
    <li><span><b>${esc(me.school)}<span class="stop">,</span></b> <span class="what">Software Engineering student</span></span> <span class="value">Graduating ${esc(me.graduates)}</span></li>
    ${job ? `<li><span><b>${esc(job.org)}<span class="stop">,</span></b> <span class="what">${esc(job.role.toLowerCase())}</span></span> <span class="value">Since ${esc(job.when.replace(" to now", ""))}</span></li>` : ""}
    <li><span><b>Soccer and hockey<span class="stop">,</span></b> <span class="what">and the analytics side of both</span></span></li>
  </ul>
</section>

<section class="projects" id="projects" aria-labelledby="projects-title" tabindex="-1">
  <div class="group bar">
    <h2 id="projects-title">Projects</h2>
    <fieldset id="time" hidden>
      <legend>You have<span class="sr"> this long to read about the projects</span></legend>
      ${times.map((t, k) => `<label><input type="radio" name="time" value="${k + 1}" data-words="${counts[k]}"${k ? "" : " checked"}><span data-t="${t}">${t}</span></label>`).join("\n      ")}
      <output for="time" aria-live="polite">${counts[0]} words</output>
    </fieldset>
  </div>
  ${rows.map((r) => r.html).join("\n")}
</section>
</main>

<footer class="group">
  <h2>Elsewhere</h2>
  <ul class="plain">
    ${Object.entries(me.links).filter(([, u]) => u).map(([k, u]) => `<li><a href="${esc(u)}"><b>${networks[k] ?? esc(k)}<span class="stop">,</span></b> <span class="what">${esc(handle(u))}</span></a></li>`).join("\n    ")}
  </ul>
</footer>
</div>
</body>
</html>
`;
};
