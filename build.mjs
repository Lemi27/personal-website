// Builds the site to dist/. No dependencies: node build.mjs [--content file.json] [--out dir]
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { parseArgs } from "node:util";
import home from "./site/home.mjs";
import project from "./site/project.mjs";
import missing from "./site/missing.mjs";

const { values } = parseArgs({ options: { content: { type: "string" }, out: { type: "string" } } });
const out = values.out ?? "dist";
const site = JSON.parse(await readFile(values.content ?? "content/site.json", "utf8"));

// Notes for Lemi stay out of anything that gets published.
delete site._about;
delete site.person.open;
for (const p of site.projects) { delete p.check; delete p.open; }

// The resume link exists only when the file does.
const resume = "assets/lemi-miyu-resume.pdf";
site.person.resume = existsSync(resume) ? resume : null;

// Link previews need full addresses. Vercel provides the production domain at build time.
const domain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
site.origin = process.env.SITE_URL ?? (domain ? `https://${domain}` : "");

await mkdir(out, { recursive: true });
for (const name of await readdir(out)) await rm(`${out}/${name}`, { recursive: true, force: true });
await cp("assets", `${out}/assets`, { recursive: true });
await cp("site/static", out, { recursive: true });
await writeFile(`${out}/index.html`, home(site));
await writeFile(`${out}/404.html`, missing(site));
for (const p of site.projects) {
  await mkdir(`${out}/${p.id}`, { recursive: true });
  await writeFile(`${out}/${p.id}/index.html`, project(site, p));
}
console.log(`built ${out}: home, ${site.projects.length} projects, 404`);
