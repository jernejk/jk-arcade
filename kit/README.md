# Arcade kit

Small modules the version 2 games share. This folder is the original. Each game keeps its own copy in `<game>/kit/`, so a game folder also works alone on its own site.

| File | What it does |
| --- | --- |
| `motion.js` | Easing, springs, a timeline, seeded chance |
| `store.js` | One versioned save per game, checked when it loads and merged between tabs |
| `sound.js` | Recorded sounds with variations, loops without a seam, buses and a limiter |
| `gl.js`, `sprites.js` | WebGL 2 helpers and one batch of soft, breathing pictures |
| `page.js` | Safe areas, dialogs, sharing and the offline worker |
| `sw-kit.js` | The offline worker itself |

Change a file here, then run `node kit/copy.mjs`. `node kit/copy.mjs --check` fails when a copy is stale, and `test/kit.test.mjs` runs it.
