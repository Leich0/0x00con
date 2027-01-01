# 0x00con

A tiny static site for useful, weird, and slightly haunted scripts.

- `scripts/` the actual scripts, grouped by language (`bash/`, `python/`, `js/`, ...)
- `scripts.json` generated index of every script (title, description, tags, code, ...)
- `index.html`, `style.css`, `app.js` the site (plain HTML/CSS/JS, no framework)
- `build.mjs` scans `scripts/` and bakes `scripts.json`
- `.github/workflows/pages.yml` builds and deploys to GitHub Pages on push

## Adding a script

Fastest way: use the **Submit a script** form on the site. It fills in the metadata header for you and opens GitHub with the file ready to propose as a pull request (no cloning needed).

Prefer to do it by hand? Drop a file in `scripts/<language>/` with a header comment at the top:

```bash
#!/usr/bin/env bash
# @title: Scream
# @description: Runs any command and yells its output in ALL CAPS.
# @tags: fun, prank, terminal
# @thumbnail: assets/thumbnails/scream.png
# @run: ./scream.sh echo "hello world"
# @date: MM/DD/YYYY
```

Use `#` for Bash/Python, `//` for JS/CSS, `--` for Lua/SQL the parser accepts all three.
Only `@title` and `@description` are required; the rest are optional.

### Thumbnails

Every script can have its own card thumbnail. The **Submit a script** form includes a thumbnail maker with style presets, icon, accent color and an optional image upload. Generated thumbnails are stored inline in the script's `@thumbnail` header so a single pull request ships both the script and its thumbnail.

Prefer doing it by hand? Either reference an image path in `@thumbnail` (for example `assets/thumbnails/my-script.png`), or drop an image into `assets/thumbnails/` named after the script's id or file name (`assets/thumbnails/my_script.svg` for `scripts/bash/my_script.sh`). `build.mjs` picks it up automatically. Scripts without a thumbnail keep the little code-preview window.

2. Run `node build.mjs`.
3. Preview with `node build.mjs --serve` and open <http://localhost:4173>.

That's it search, filters, previews, the modal and the copy button pick it up automatically.

## Deploying

Push to `main` (or `master`) and enable **Settings ==> Pages ==> Source: GitHub Actions**.
The workflow runs `node build.mjs` and publishes the folder.

## Commands

| Command | What it does |
| --- | --- |
| `node build.mjs` | Regenerates `scripts.json` from `scripts/` |
| `node build.mjs --serve` | Builds, then serves the site on port 4173 |

## Notes

- "Popular" is ranked by how many times you opened/copied scripts (stored locally in your browser).
- `scripts.json` is a plain static file, so it also works as a tiny raw feed.
- No build dependencies Node 18+ only.
