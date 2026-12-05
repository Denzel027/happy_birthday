# Assets to replace

Every image below is a **labeled placeholder** (it literally says "REPLACE WITH <filename>").
Export the matching layer from Figma, give it **exactly the same file name**, and overwrite the file in `assets/images/`.
Tip: open any page with `?assets=1` (e.g. `index.html?assets=1`) to see a yellow file-name badge on every image that still needs replacing.

**Figma export:** select the node (or paste the node id in the Figma URL as `?node-id=28-7`), Export panel > PNG > 2x.
Keep the same extension. If you export `.jpg` instead, either rename the references in `js/data/mock-data.js` (gallery) / the `<img>` tag in `index.html` (hero, party), or convert to PNG.

| # | File to replace | Used on | Figma source (Bday-Design file) | Node id | Placeholder size | Notes |
|---|---|---|---|---|---|---|
| 1 | `assets/images/hero-kuromi.png` | Home hero (index.html) + desktop hero | 1 · Home > Hero card > Hero image (Kuromi) | `28:7` | 900x900 | Transparent PNG, square, export @2x |
| 2 | `assets/images/party-hat-kuromi.png` | Birthday celebration card (Dec 07 takeover) | Gallery tile 'party!' (party-hat Kuromi) | `29:13` | 746x1328 | PNG, tall 9:16 |
| 3 | `assets/images/gallery-01.png` | memories.html big square tile | Bento tile 'us, always' | `29:25` | 912x912 | PNG/JPG, square |
| 4 | `assets/images/gallery-02.png` | memories.html small square | Bento tile 'my fav' | `27:3` | 546x546 | square |
| 5 | `assets/images/gallery-03.png` | memories.html small square | Bento tile 'soft day' | `29:28` | 592x592 | square |
| 6 | `assets/images/gallery-04.png` | memories.html tall tile | Bento tile 'party!' | `29:13` | 746x1328 | tall 9:16 |
| 7 | `assets/images/gallery-05.png` | memories.html wide tile | Bento tile 'that laugh' | `29:22` | 1110x832 | landscape 4:3 |
| 8 | `assets/images/gallery-06.png` | memories.html small portrait | Bento tile 'cozy' | `29:19` | 668x1002 | portrait 2:3 |
| 9 | `assets/images/gallery-07.png` | memories.html small portrait | Bento tile 'cutie' | `29:16` | 668x1002 | portrait 2:3 |
| 10 | `assets/images/gallery-08.png` | memories.html bottom-left tile | Bento tile '~ you ~' | `29:31` | 714x714 | square |

## Not images, but also yours to change

| What | Where |
|---|---|
| Her name | Footer button "Personalize name" on any page, or `HER_NAME` in `js/config.js` |
| Birthday date / countdown stop | `COUNTDOWN_TARGET` in `js/config.js` (also the date pill text in `index.html`, search `07 · 12 · 2026`) |
| Real photos in the gallery | Replace `gallery-01..08.png`; captions/frames in `js/data/mock-data.js` > `photos` |
| Your songs (titles, artists, memory notes, Spotify/YouTube links) | `js/data/mock-data.js` > `songs`, or use "a song I just remembered…" on the Songs page |
| Song audio (optional) | Put `.mp3` in `assets/audio/` and set `audio: "assets/audio/xxx.mp3"` on that song |
| Bible verses | `js/data/mock-data.js` > `verses`, or "Add a verse" on the Verse Jar page |

## Already real (no download needed)
Icons (inline SVG sprite in `js/core/site.js`), favicon (`assets/images/favicon.svg`), bunting, balloons, vinyl, jar and confetti are all code/SVG/CSS.
Fonts (Caveat, Nunito, Fredoka) load from Google Fonts; download and self-host them if you need offline use.
