# Tumbleverse · Starfall

Open [Starfall](./) to play from the last stage, [Fireworks](./#stage-12) for a chain reaction, [the daily](./#daily) for today's stage, or [Classic](./classic.html) for the original free play, packs, daily and sandbox.

## Playing

- Land each red star on the table. Collecting a star removes it from the simulation, so a second star can reach the same patch of table.
- Pip is a porcelain cat. Moving or tipping Pip ends the attempt. A purple moon can move, but costs the optional comet medal. Open **?** to see the medal condition and a hint for the current stage.
- Tap or click a blue block, orange sun or pink bow. Hold to see the affected supports and slide onto open space to cancel. The preview shows the initial connections. A loose block can move before a chain reaches it.
- A sun starts a local chain. The pink ribbon connects every bow. Striped piers stay fixed. Gold pins hold a gate in midair.
- Flip reverses gravity for bells. Free a bell above an open basket before sending the other bells upwards.
- In Sunball Citadel you can charge one shot per attempt. It turns a blue block into a sun. Tap the button again to cancel.
- In [Photo finish](./#stage-31) and [Bell ballet](./#stage-37), land the stars and bells in order. The next one wears a gold ring. Arrivals on the same simulation tick count as a tie.
- Choose Replay (P) after a win or loss. Use Space to pause, left or right to inspect a move, and Try here to play from just before it. Escape returns to the original result.
- Arrow keys cycle through targets. Space or Enter fires. F flips, S charges, H opens help, Z undoes, R retries, M toggles sound and Escape opens the stage list. Retry and undo work mid-collapse.

The stage list is open from the start. A cleared stage gets a checkmark. Earn a comet by meeting its move target and extra condition. The daily changes at local midnight and alternates between bell gates and a Sunball skyline. A stage already in play keeps its date.

## Source and saves

The site serves static files. Use a local HTTP server at the arcade root. No bundler or runtime service is needed. The scoped worker caches both modes on first load. Bump its version when shipping file changes.

| File | Purpose |
| --- | --- |
| [levels.js](src/levels.js) | 42 layouts and dated stage generators. Coordinates are in blocks, y is up and z points towards the player. |
| [physics.js](src/physics.js) | Fixed 90 Hz turns, chain propagation, table contact, gravity, medals and move replay |
| [scene.js](src/scene.js) and [art.js](src/art.js) | Projection of oriented 3D boxes onto Canvas 2D, hand-drawn toy faces, scenery, aim and effects |
| [game.js](src/game.js) | Controls, turn history and feedback. Resize only changes the projection. |
| [save.js](src/save.js) and [sound.js](src/sound.js) | Local progress and synthesized effects |

Starfall stores the last campaign stage, medals, daily results and sound preference under `tumbleverse.starfall.v1`. Returning starts that stage afresh. Undo history lasts for the current attempt. The original build files in `assets/` are unchanged. Classic uses its own existing keys, including `tumbleverse.save.v1` and `tumbleverse.sandbox.scenes`. The Classic HTML wrapper adds a return link and worker registration. Original mode URLs still open Classic with their parameters.

The game uses the existing Tumbleverse panoramas, logo and [Fredoka](fonts/OFL.txt). The local physics dependency is [cannon-es 0.20.0](vendor/cannon-es.js), the ES module from the package distribution under its [MIT licence](../licences/tumbleverse/cannon-es-LICENSE.txt).

## Verification

With Node 24, run `npm test` from this directory. Set `ARCADE_MODULES` to an absolute path to a node_modules directory with Playwright and install its Chromium and WebKit binaries to enable the two browser tests. The rules suite replays a comet solution for every stage, independently plans exits for a leap year of daily layouts and checks failed attempts and undo. The browser tests play through the stages using projected target positions, real pointer and keyboard events, fold changes, the worker and returning saves. Classic's offline smoke test uses the original build's headless mode.
