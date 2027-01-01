// Builds each homepage direction to dist/<name>/. No dependencies.
// A direction is directions/<name>/page.mjs, exporting default ({ site, careers }) => html.
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const json = async (path) => JSON.parse(await readFile(path, "utf8"));
const site = await json("content/site.json");
const careers = await json("data/careers.json");
// Notes for Lemi stay out of anything that gets published.
delete site._about;
delete site.person.open;
for (const p of site.projects) { delete p.check; delete p.open; delete p.why_not_featured; }

const only = process.argv[2];
for (const name of await readdir("directions")) {
  if (only && name !== only) continue;
  if (!existsSync(`directions/${name}/page.mjs`)) continue;
  const out = `dist/${name}`;
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  const { default: render } = await import(`./directions/${name}/page.mjs`);
  await writeFile(`${out}/index.html`, render({ site, careers }));
  if (existsSync(`directions/${name}/static`)) await cp(`directions/${name}/static`, out, { recursive: true });
  await cp("assets", `${out}/assets`, { recursive: true });
  await cp("data/careers.json", `${out}/careers.json`);
  console.log("built", out);
}
