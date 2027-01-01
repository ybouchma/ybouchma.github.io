# Project Guide (`ybouchma.github.io`)

Handwritten personal portfolio for Youssef Bouchmama (AI engineer in Morocco), featuring a projects dialog, résumé link, themeable ink colors, and an interactive canvas sketchpad.

## Stack & Commands

- **Stack:** Static site built with Vite 7 (`"type": "module"`), vanilla HTML, CSS, and ES modules. No frameworks or runtime dependencies.
- **Node version:** Node.js 24 (matches deployment workflow).
- **Asset base:** `base: './'` in `vite.config.js` so builds use relative URLs (works for both root Pages sites and subpaths).
- **Commands:**
  - `npm ci` — install dependencies
  - `npm run dev` — start Vite dev server on `127.0.0.1`
  - `npm run build` — build production bundle into `dist/`
  - `npm run preview` — preview `dist/` locally on `127.0.0.1`

## File Map

- `index.html` — Single-page markup: hero signature, social/contact links, sketch canvas (`#sketch-canvas`), drawing/ink controls, `<noscript>` fallback, and `<dialog id="projects">`.
- `src/main.js` — App entry point: initializes sketchpad, wires `#projects` modal (backdrop click to close), renders `featured` projects into `#featured`, and manages ink theme cycling + `localStorage` persistence (`portfolio-ink`).
- `src/projects.js` — Exports `featured` array (`{ name, summary, repo }`) pointing to repos under `https://github.com/7h3Y055/`.
- `src/sketch.js` — Exports `setupSketchpad()` returning `refreshInk()`. Full-sheet `<canvas>` with freehand pointer drawing (`getCoalescedEvents` + quadratic curve smoothing), procedural animated flowers (`flowerSpots`), undo/clear, `ResizeObserver` HiDPI scaling (capped at `devicePixelRatio` 2), `Escape` to exit drawing mode, and `prefers-reduced-motion` support. Marks are stored in memory only (cleared on reload) as normalized `[0, 1]` coordinates.
- `src/style.css` — All styles, `@font-face` for `"Reenie Beanie"`, ink theme custom properties (`--paper`, `--ink`, `--rule`, `--hand`), inline SVG doodle sizing (`stroke="currentColor"`), dialog styles, responsive breakpoints (`520px`, `360px`), and reduced-motion rules.
- `public/fonts/` — `reenie-beanie.woff2` (preloaded in `index.html`) and license `Reenie-Beanie-OFL.txt`.
- `public/ink/` — Monochrome PNG masks (`sprout.png`, `paper.png`, `code.png`, `letter.png`, `swash.png`). `sprout.png` is also the favicon.
- `public/youssef-bouchmama-resume.pdf` — Public résumé linked from the homepage.
- `README.md` — Local run and GitHub Pages deployment instructions.

## Ink Themes

Defined in both `src/style.css` (`:root[data-ink="..."]`) and `src/main.js` (`inks` array, synced with `<meta name="theme-color">`):
- `blue` (default): `#fdfdfc` paper / `#2434d9` ink (light)
- `rose`: `#fff8f6` paper / `#a92651` ink (light)
- `pine`: `#f7fbf4` paper / `#18573c` ink (light)
- `chalk`: `#1c202a` paper / `#e9e5fe` ink (dark)

When adding or editing an ink theme, update both `inks` in `src/main.js` and the matching `:root[data-ink="..."]` block in `src/style.css`.

## Common Edits

- **Projects list:** Edit `src/projects.js`.
- **Homepage copy & links (GitHub, LinkedIn, Email, Résumé):** Edit `index.html`.
- **Résumé PDF:** Replace `public/youssef-bouchmama-resume.pdf`.
- **Doodle icons:** Inline hand-drawn `<svg>` elements in `index.html` using `stroke="currentColor"` so they follow `--ink` and work without CSS mask loading issues. Original PNGs remain in `public/ink/` (`sprout.png` is used as the favicon).
- **Accessibility:** Preserve `#ink-status` / `#sketch-status` `role="status"` live regions, `:focus-visible` outlines, `aria-expanded` on `#toggle-doodle`, and `dialog` keyboard/backdrop dismissal.

## Notes

- No test suite, linter, or formatter is configured in `package.json`. Verify changes with `npm run build` (and `npm run preview` when checking UI behavior).
- `dist/` is present locally as a build output directory; do not edit files inside it directly.
- Deployment targets GitHub Pages via GitHub Actions on pushes to `main`.
