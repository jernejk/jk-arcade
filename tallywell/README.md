# Tallywell

Lift carved stones, pair their marks and decide when to let the creek in. The original ten untimed trays lead to 24 more in four illustrated reaches. Open **Creek map → Bell pool** to try a spring immediately. **Daily** offers a new tray at local midnight. Return takes you back to your previous route.

A matching pour onto a blue spring clears a pair and grows a lily. A different mark covers the stone and blocks the spring. Gold reed wells leave room for a lift. In tidal reaches the two kinds of well swap with each pour. The small marks on the tray preview the exact landing order. See [the rules](RULES.md) for examples.

## Play

Tap twice or drag between wells. **Preview** (V) shows the tray after a pour, including every catch and the next tide. Use **See 2nd** to try a second pour if it fits. Back or Escape leaves the real tray alone. Pour both records two turns, so Undo still works one pour at a time.

Serve the arcade root with a static server such as `npx serve` and open `/tallywell/`. No build step or runtime dependencies are required. On HTTPS or localhost, a successful first load installs the game's scoped offline cache. Bump the cache name in [sw.js](sw.js) when shipping changes to the game.

| Action | Touch or mouse | Keyboard |
|---|---|---|
| Move well focus | Tap a well | Arrows or WASD |
| Lift or place | Tap the source, then a destination | Enter or Space |
| Cancel the lift | Tap the selected well again | Esc |
| Seat the next wave | Pour | P |
| Reverse the last turn | Undo | Z or Ctrl+Z |
| Reset this tray | Restart | R |
| Toggle audio | Sound button | M |

Tab moves between the tray and other controls. Left and right wrap in reading order, skipping sealed wells. Tallywell respects the system setting for reduced motion.

Original unlocks, last tray and mute preference stay under `jk-arcade:tallywell:v1` with the original schema. Journey progress, flower history, today's local puzzle and one turn log per route use `jk-arcade:tallywell:creek-v1`. Reopening a tray rebuilds its undo history from legal turns. Clearing a new campaign tray advances the saved position. If browser storage is unavailable, the game works for the session.

## Editable source and checks

Run `npm test` here with Node 24. The dependency-free tests include legal playthroughs of all ten originals and every generated layout. Set `ARCADE_MODULES` to a directory named `node_modules` containing Playwright with Chromium and WebKit installed to run the browser cases too. The tests serve this folder on loopback, take the browser offline, and play all 34 trays and the daily through touch, keyboard and mouse at 382×580, 951×585 and 669×867. They also cover resize during a lift, a returning v1 save and undo after offline reload.

- [board.js](src/board.js) handles moves and undo. Forecast and pour use the same wave plan.
- [levels.js](src/levels.js) contains the original ten. [creek.js](src/creek.js) builds additional trays deterministically from [seeds.js](src/seeds.js).
- [tools/curate.js](tools/curate.js) builds the seed bank. Run `node tools/curate.js` only when changing the layouts intentionally. Changing seeds can invalidate saved turn logs. The [bounded solver](tools/solve.js) discards candidates without a winning sequence that also earns the flower. Curation also rejects candidates that reward one of three simple habits with the flower, such as always pouring first.
- Each of the 24 rows holds one campaign seed and 24 daily seeds. The daily index advances by seven through the 24 rows, changing seed on each 24-day pass. Every 576 days the layouts repeat with date-dependent permutations of the carvings. Relabelling preserves equality and therefore every legal move. [The tests](test/creek.test.js) replay wins through the game engine for all 600 seeds and an entire 576-day rotation, including their flower goals.
- [landscape.js](src/landscape.js) draws the creek, wildlife and water with original SVG shapes. [stones.js](src/stones.js) draws the carvings and animates landings. Chimes are synthesized in [audio.js](src/audio.js). The game uses system fonts.

Tallywell is an original take on top-of-stack pair sorting, inspired by the public mechanic of Pocket Sort. Its trays, spring and tide rules, illustrations, carved marks and sounds are original to this game.
