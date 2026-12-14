# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Playables is a static catalog of browser games, served by GitHub Pages from `main` at `/ (root)`. Plain HTML + CSS + vanilla JS: no build step, no dependencies, no package.json. All content and UI text is in Spanish; keep new text, comments and commit messages in Spanish.

## Commands

- Validate data (the only check there is): `node scripts/validate.mjs`
- Run locally (opening the HTML directly fails because `fetch('games.json')` needs HTTP): `python -m http.server 8000`, then open http://localhost:8000

There are no tests, linter or build. `.github/workflows/validate.yml` runs the validator on GitHub (Node 22) for pushes and pull requests that touch `games.json`, `img/**`, the validator or the workflow itself.

## Architecture

- `games.json` is the single source of data: a `studio` object (name) and a `games` list. Field reference and rules are in README.md ("Campos de cada juego"); `scripts/validate.mjs` enforces them (required fields, `id` as kebab-case and unique, http(s) URLs, `addedAt` as `AAAA-MM-DD`, list fields are arrays, local image paths must exist under the repo and may not contain `..`).
- Two pages, both fully rendered client-side from `games.json`:
  - `index.html` + `js/index.js`: the list, sorted newest `addedAt` first, showing the first two screenshots per game.
  - `juego.html?id=<id>` + `js/juego.js`: one detail page for every game (gallery, paragraphs split on blank lines, controls, and an «Opiniones» section at `#opiniones`).
- The detail page reads the live version from `version.json` next to each game's `playUrl` (Godot and Flutter web builds publish one with a `version` field; GitHub Pages allows the cross-origin fetch). It overrides `version` from `games.json`, which stays as the fallback when the file is missing or unreachable.
- Comments and reactions use Giscus (GitHub Discussions of `apergas/playables`, category Announcements; the giscus GitHub App must be installed on the repo). Since every detail page shares one URL, each game maps to its own discussion with `data-mapping="specific"` and `data-term=<id>`; never switch to pathname/URL mapping. The widget is an iframe, so no comment content touches our DOM.
- `js/common.js` defines the global `Playables` (IIFE) with the shared helpers both pages destructure: `el`, `safeUrl`, `shot`, `loadData`, `applyStudio`, `sortGames`, etc. It must load before the page script.
- Studio branding is filled into any element with `data-studio="<key>"` by `applyStudio`.
- Screenshots live in `img/<id>/1.jpg, 2.jpg...`; `cover` is the fallback when there are none.

## Conventions that matter

- **Never use `innerHTML` with data from `games.json`.** Everything is built with `el()` (textContent / setAttribute), and every URL goes through `safeUrl()`, which allows only relative paths and http(s). The validator mirrors this for images.
- All paths are relative so the site works both at `<user>.github.io/` and `<user>.github.io/<repo>/`; don't introduce root-absolute (`/...`) paths.
- `.nojekyll` must stay so GitHub Pages serves files as-is.
- `ejemplo-1` and `ejemplo-2` in `games.json` are placeholders, to be deleted when the first real game is added.

## Adding a game from a link (from README)

1. Open the link and collect title, description, engine and controls; if something isn't there, ask instead of inventing it.
2. Save screenshots to `img/<id>/` as `1.jpg`, `2.jpg`... (16:9 or 4:3, JPG/WebP, ideally under 300 KB).
3. Add **one** block to `games` in `games.json`; don't touch existing games.
4. Run `node scripts/validate.mjs` and fix what fails.
5. Commit on a branch and open a pull request, or push to `main` only when explicitly asked.
