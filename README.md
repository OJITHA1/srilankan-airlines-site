# SriLankan Airlines — website redesign

Sky-themed redesign with a real-time 3D intro, live 3D hero, interactive fleet viewer and 3D seat selection with a true window view.

## Run locally
Use any static web server (ES modules don't load from `file://` in some browsers):
- VS Code → *Open with Live Server*, or
- `npx serve .`, or
- copy the folder into XAMPP `htdocs`.

## Structure
- `index.html` / `js/home.js` — home page, intro fly-by, hero, fleet viewer
- `seats.html` / `js/seats.js` — flight select → 3D seats → passengers → confirm
- `js/aircraft.js` — to-scale A330-300, A320neo, A321neo models + SriLankan cabin layouts
- `js/skyworld.js` — sky, sun/moon, clouds, time of day
- `js/common.js` — shared helpers, sound (synthesised, no audio files)
- `vendor/` — three.js r160 (MIT), `fonts/` — Manrope & Fraunces (SIL OFL)
- `.htaccess`, `nginx-security.conf`, `_headers` — security headers for hosting
- `SECURITY.md` — security review and go-live checklist

## Brand assets
Put the airline-supplied logo files in `assets/` (`logo.png`, `logo-white.png`). The placeholder emblem is replaced automatically.
