// Builds each homepage direction to dist/<name>/. No dependencies.
// node build.mjs [name] [--content file.json] [--out dir] [--images dir]
// A direction is directions/<name>/page.mjs, exporting default (site) => html.
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { parseArgs } from "node:util";

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { content: { type: "string" }, out: { type: "string" }, images: { type: "string" } },
});
const site = JSON.parse(await readFile(values.content ?? "content/site.json", "utf8"));
// Notes for Lemi stay out of anything that gets published.
delete site._about;
delete site.person.open;
for (const p of site.projects) { delete p.check; delete p.open; delete p.why_not_featured; }

for (const name of await readdir("directions")) {
  if (positionals[0] && name !== positionals[0]) continue;
  if (!existsSync(`directions/${name}/page.mjs`)) continue;
  const out = `${values.out ?? "dist"}/${name}`;
  await rm(out, { recursive: true, force: true });
  await mkdir(out, { recursive: true });
  const { default: render } = await import(`./directions/${name}/page.mjs`);
  await writeFile(`${out}/index.html`, render(site));
  if (existsSync(`directions/${name}/static`)) await cp(`directions/${name}/static`, out, { recursive: true });
  await cp("assets", `${out}/assets`, { recursive: true });
  if (values.images) await cp(values.images, `${out}/assets/img`, { recursive: true });
  console.log("built", out);
}
