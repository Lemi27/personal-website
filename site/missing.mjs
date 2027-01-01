import { page } from "./parts.mjs";

// Served for any address, so its links start from the top of the site.
export default (site) => page(site, {
  root: "/", path: "404.html",
  title: `Page not found, ${site.person.name}`,
  description: site.person.line,
  skip: { href: "#main", label: "Skip to the message" },
  body: `<main id="main" tabindex="-1"><div class="intro">
  <h1 class="big">There’s no page here.</h1>
  <p class="lead"><a href="/">Go to the homepage</a>, where the projects are.</p>
</div></main>`,
});
