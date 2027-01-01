# personal-website

Lemi Miyu's portfolio. Plain HTML, CSS and a little JavaScript, built by one script with no dependencies.

```
node build.mjs        # writes dist/
```

- `content/site.json` holds every word on the site. `check` and `open` are notes and are never published.
- `site/` holds the templates, styles and the software/data switch.
- To add the resume, put the PDF at `assets/lemi-miyu-resume.pdf` and build again. Until then no link is shown.
- To add a robot photo, save it as `assets/img/robot.webp` and `assets/img/robot-800.webp` (800 pixels wide), then fill in `images` for the robot in `content/site.json`.
- Link previews need the public address. On Vercel it's picked up by itself; anywhere else set `SITE_URL`.
