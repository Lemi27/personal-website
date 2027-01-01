# personal-website

My portfolio: who I am, the projects I've built and what I did on each one.

**Live at https://lemi-miyu.vercel.app**

It's plain HTML, CSS and a little JavaScript. One Node script builds it, with no dependencies to install.

## Build it

You need a recent version of [Node.js](https://nodejs.org).

```
node build.mjs
```

This writes the finished site to `dist/`. To look at it locally, serve that folder with any static file server, for example:

```
python3 -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Vercel runs the same build, using the settings in `vercel.json`.

## Where things are

- `content/site.json`: the text on the site
- `site/`: page templates, styles and the software/data switch
- `assets/`: images, fonts and the icon

## Notes

- To add a resume, put the PDF at `assets/lemi-miyu-resume.pdf` and build again. Until then no link is shown.
- Images smaller than about 800 pixels wide get `"small": [width, height]` in `content/site.json`, so they are never enlarged.
- Link previews need the site's public address. Vercel provides it; anywhere else, set `SITE_URL` when building.
