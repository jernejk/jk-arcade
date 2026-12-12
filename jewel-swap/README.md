# Jewel Swap

The game has two entries. Open **Mothlight** from the folder or **Classic** from the top bar. Both work under a subdirectory on a static host. There is no build, account, network service or runtime package.

## Classic

[Classic](classic.html) immediately opens the restored picture. The house opens the original home, daily calendar, Journey, gallery, Jewel box, Auto-flow and options. Use the moth in either the play view or home to return to Mothlight.

* Tap a group and tap **Lift**, or drag it to the tray. Hold and slide to aim with the magnifier on small cells. Drag to an empty matching socket to move a group there.
* Tap a matching space or use **Flow** to send home everything that can go. The percentage shows how much of the picture is complete. Undo works on the original move history.
* The question mark opens the controls, sound, shapes, motion and the optional faceted rendering of the standard round cut. Earned special cuts keep their original art. Hints retain the original third-star cost.
* Space lifts a selection when the board has focus. The original shortcuts include H for hint, F for Flow, Ctrl/Cmd Z for undo and R for restart.
* Use [home](classic.html#home), [gallery](classic.html#gallery) or [Jewel box](classic.html#cabinet) to go directly to those screens. The index also forwards `#classic` and `?classic`.

[Classic controls](classic.js) attach to the distributed game's existing interface after startup. The original engine still handles all rule decisions, hints, scores, unlocks, migration and saved pictures. No tool here rewrites the generated files under `assets/`. The optional presentation settings live under `jewel-swap.classic-view.v1`.

## Mothlight

* Swap neighbours by swiping or tapping twice. Hold a swipe to see the first burst, total score gain and lantern count. Slide off the board to cancel. A rejected swap costs nothing. After two misses an outline suggests a legal move.
* Match at least three in a line, or four in a square. Four in line clear the lane. Five or more remove that colour. A square also clears its immediate neighbours.
* Clearing a jewel on gold fires light along the marked axis. The beam can hit other lanterns and set them off. When the last light in a flight is lit and all cascades settle, a fresh pattern lands. Light all flights before running out of moves.
* Every 18 jewels fill the moth. Tap **Fly!** then a gem to clear its colour for one move. The initial burst of a moth flight cannot recharge it. Each new cascade scores a larger multiplier up to six. Every lantern adds 60, each spare move adds 100.
* The map has eight illustrated gardens of twelve boards each. All are open for practice. [Daily](index.html#daily) uses the local date. [Garden 13](index.html#garden-13) illustrates the numbered links. Daily and garden progress are independent.
* Arrows move around the board. Enter or Space selects. Escape cancels. Z undoes, H suggests a move, F selects the moth, M toggles sound and ? opens help and settings. The system reduced motion preference overrides full animation.

[Rules](light.js) derive a board, lamps, refills and a reference route from the identifier. The reference player evaluates legal moves including available moth flights, preferring lamps, score and charge. Its winning move count sets three-star par. The allowed moves add a cushion of three to six. A player can beat the route. Dead boards refill deterministically at no cost. Undo and retries preserve best results.

[Interface](flight.js), [gem painting](gems.js), [landscape](garden.js), [moth](moth.svg) and [styles](night.css) are editable. The interface stores compact move lists, records and settings under `jewel-swap.mothlight.v1`. Storage is local to each browser and origin. Mothlight can run in memory if storage is unavailable. [Bricolage Grotesque](fonts/bricolage.woff2) is bundled locally under the [SIL Open Font License](fonts/OFL-Bricolage.txt).

## Offline and verification

On HTTPS or localhost, [the worker](sw.js) precaches both modes after the first successful install. It only handles listed URLs inside its scope. Increase its version when changing a cached resource. Serve the game over HTTP(S) for Classic's module and worker support.

Run with Node and an existing Playwright installation. No package installation is needed in this repository.

```powershell
node test/rules.cjs
$env:NODE_PATH = 'path/to/node_modules' # folder containing Playwright
node test/browser.cjs chromium
node test/browser.cjs webkit
node test/offline.cjs
```

The rules suite plays 96 numbered boards and a leap year of dailies. The browser suite uses local route fulfilment, tests touch across folds, checks a Classic move and undo, and completes a Mothlight garden. Set EVIDENCE to an existing folder for screenshots. The offline test briefly binds an ephemeral loopback port to install a real service worker. It checks desktop gameplay, motion, the magnifier, picture progress, deep links and offline relaunches.
