# Kuromi birthday website (static)

Plain HTML + CSS + Bootstrap 5.3.3 + vanilla JavaScript. No build step, no framework, no `node_modules`.

## Run
- Quick: double-click `index.html`.
- Better (recommended, avoids browser file:// limits): `python3 -m http.server 8000` in this folder, then open http://localhost:8000
- Needs internet only for Google Fonts (falls back to system fonts offline). Bootstrap is bundled in `vendor/`.

## Pages (mobile + desktop are the same pages, adapted with Bootstrap classes)
| File | What it has |
|---|---|
| `index.html` | Hero, live countdown, nav tiles, **Dec 07 birthday takeover** (hidden until the date) |
| `memories.html` | Bento collage, lightbox (prev/next, arrow keys), add/remove her own photos |
| `songs.html` | Now-playing card, track list with memory notes, favorites, add/remove songs |
| `verse-jar.html` | Random verse (no repeats until all drawn), save, share, saved list, add your own verse, shake-to-pull on phones |

Mobile uses a bottom tab bar; desktop uses the top nav (`d-lg-none` / `d-none d-lg-block`).

## Replace placeholder images
See **ASSETS-TO-REPLACE.md** (table of every file, where it is used and which Figma node to export).
Open any page with `?assets=1` to show a yellow badge on each image still to replace.

## Countdown + deferred animations
- `COUNTDOWN_TARGET = "2026-12-07T00:00:00"` in `js/config.js` (local time). Change the year/time there only.
- `js/core/countdown.js` ticks every second, stops permanently at zero and fires a `countdown:finished` event.
- `js/core/animation-gate.js` is the gate. Before the target: no extra animations. On/after: it adds `body.animations-enabled`.
  Visitors with `prefers-reduced-motion` never get that class (they get `reduced-motion` and see the final celebration state without motion).
- All extra-animation CSS lives in `css/animations.css`, every rule scoped to `.animations-enabled`.
- If the page is open while the clock hits zero, the gate opens live and the celebration starts.

**Deferred until Dec 07 (disabled now):**
1. Birthday takeover sequence A (00:00:00:00) > B (confetti burst + big "Happy Birthday,") > C (bunting, balloons, hero card, buttons). It also never shows before the date; it plays once per browser session, with a "Replay the party" button.
2. Confetti burst on load (home page).
3. Vinyl record spin while a song plays.
4. Jar shake before a verse appears, verse card pop-in.
5. Photo tile press tilt, floating balloons.

**Test it without waiting:** add `?simulate=2026-12-06T23:59:50` to any URL (the clock still ticks from that moment), or `?simulate=2026-12-07T00:00:01` to jump straight in. Use a private window or clear `sessionStorage` to see the takeover again.

## Rules followed
- Zero CSS media queries and no `@media` in custom CSS. Responsive behavior = Bootstrap grid + breakpoint utilities (+ `clamp()` for fluid type).
- The only `matchMedia` call is the reduced-motion preference check in `animation-gate.js` (not used for layout).
- Only Bootstrap as a library. Mock data + `localStorage`; all data access goes through `js/services/api.js` (async methods) so a real backend can replace the bodies later.

## Project layout
```
index.html  memories.html  songs.html  verse-jar.html
css/        styles.css (all custom styles)  animations.css (gated)
js/config.js                   target date, default name
js/data/mock-data.js           photos, songs, verses
js/services/api.js             service layer (localStorage today)
js/core/                       animation-gate, countdown, site (nav, toast, personalize, icons)
js/features/                   confetti, celebration (Dec 07 takeover)
js/pages/                      home, memories, songs, verse-jar
assets/images/                 placeholders to replace + favicon
assets/audio/                  optional song files
vendor/bootstrap/              Bootstrap 5.3.3 CSS + JS bundle
```

## Assumptions (no designs said otherwise)
- Year is 2026 (from the designs). Birthday shown as 07 · 12 · 2026.
- "Confetti on load" is treated as a deferred extra animation, so before Dec 07 the home page shows only a static scatter of confetti shapes (no motion). To change this, call `Confetti.burst(...)` in `js/pages/home.js` outside the gate.
- Bento is built twice (mobile and desktop layouts) from the same data, toggled by `d-lg-none` / `d-none d-lg-block`; the hidden copy is `display:none`, so screen readers only see one.
- Song playback is a silent demo timer unless a song has an `audio` file. "Spark" button = next song, "heart" = favorite.
- Uploaded photos/songs/verses/name live in this browser's `localStorage` only.
- Verses are KJV (public domain).
