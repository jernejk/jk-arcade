# JK's Arcade

Small browser games I built with AI coding tools. Free, no accounts, and most of them play fine on a phone.

**Play: https://jernejk.github.io/jk-arcade/** — installable as an app (Add to Home Screen, or Install in Chrome/Edge).

Browse by genre, press `/` to search, or tap a heart to save a favorite in this browser. The info button on a cover opens a gameplay screenshot and controls. **Surprise me** chooses from the games currently visible.

[Night Train](https://jernejk.github.io/jk-arcade/night-train.html) is a railway campaign across seven islands. Draw tracks, deliver gifts to seven residents and collect illustrated postcards. Start straight away on any island. Each daily puzzle in Tideline, Jewel Swap, Sky Mail and Key Pals earns a spark for longer routes. Three different finishes earn a ticket. All four turn it gold. The book shows the last 28 days and missed days cost nothing. See the [conductor’s guide](./NIGHT-TRAIN.md) for controls, offline play and backups.

| Game | Play |
|---|---|
| Vector Tide — eight hover pilots, sixteen 3D circuits and local time trial ghosts | [vector-tide/](https://jernejk.github.io/jk-arcade/vector-tide/) |
| Tideline — twelve casts, shifting tides and pearl chains | [tideline/](https://jernejk.github.io/jk-arcade/tideline/) |
| Craterwake — two wind-up rivals on the Saltpan Twins | [craterwake/](https://jernejk.github.io/jk-arcade/craterwake/) |
| Squash & Merge — ship PRs in fours past picky desk-bot reviewers before the merge queue jams | [squash-merge/](https://jernejk.github.io/jk-arcade/squash-merge/) |
| Clinkwell — earn stars in Mint Trials or build a coin machine in Classic and Continuous | [clinkwell/](https://jernejk.github.io/jk-arcade/clinkwell/) |
| Agentic Attack — AI coding agents hold the Harness against a worm of work items (plays on surge.sh) | [agentic-attack-jk.surge.sh](https://agentic-attack-jk.surge.sh/) |
| Nap Patch — tuck sleepy bush critters into a patchwork quilt, one per patch, row and column | [nap-patch/](https://jernejk.github.io/jk-arcade/nap-patch/) |
| Piece by Pixel — plan a Sky Mail delivery or rebuild a pixel-art postcard | [piece-by-pixel/](https://jernejk.github.io/jk-arcade/piece-by-pixel/) |
| Tumbleverse — land stars, protect Pip and flip bells in 30 stages, daily puzzles and Classic free play | [tumbleverse/](https://jernejk.github.io/jk-arcade/tumbleverse/) |
| Loose Ends — untangle porcelain shapes wrapped in arrow cords | [loose-ends/](https://jernejk.github.io/jk-arcade/loose-ends/) |
| Jewel Swap — lift a few jewels and let the rest flow home in a chain reaction | [jewel-swap/](https://jernejk.github.io/jk-arcade/jewel-swap/) |
| Shiftworks — draft a machine a shift and out-earn a climbing quota | [shiftworks/](https://jernejk.github.io/jk-arcade/shiftworks/) |
| Block Loop Shooter — drain a bead loop with limited-ammo shooters | [block-loop-shooter/](https://jernejk.github.io/jk-arcade/block-loop-shooter/) |
| Leadlight — slide stained-glass panes out of a leaded window, one clear path at a time | [leadlight/](https://jernejk.github.io/jk-arcade/leadlight/) |
| Grokstone — outwit six captains and take a crew down the weekly Bell Road | [grokstone/](https://jernejk.github.io/jk-arcade/grokstone/) |
| Tallywell — match stones and grow lilies along 34 creek trays and a daily puzzle | [tallywell/](https://jernejk.github.io/jk-arcade/tallywell/) |
| Prism Pop Painter — fill in pixel art with jewel bubbles | [prism-pop-painter-20260613.surge.sh](https://prism-pop-painter-20260613.surge.sh/#play) |
| The Curator of Impossibilities — explore a cosmic museum and choose an ending | [curator-of-impossibilities.surge.sh](https://curator-of-impossibilities.surge.sh/) |

Tideline, Clinkwell, Piece by Pixel, Craterwake, Leadlight, Tumbleverse Starfall, Grokstone and Tallywell include editable source and tests. Some other folders contain only a static build. Run the launcher locally with `npx serve .` or open Tideline’s index directly.

Each game saves progress in your browser, per site. The [Surge launcher](https://jk-arcade.surge.sh/) keeps existing players on the original game domains using the `surgeUrl` entries in `games.json`. The Piece by Pixel info panel also links to [the original Classic site](https://piece-by-pixel-jk.surge.sh/#gull-harbor@master) for older saves.

## Launcher checks

Use Node 24. Run `node --test test/catalog.test.mjs` for catalog and offline asset checks. To exercise browser upgrades, navigation, favorites and search, set `ARCADE_MODULES` to a `node_modules` directory containing Playwright with Chromium installed and run `node --test test/browser.test.mjs`. The upgrade test reads earlier releases from Git history.

Each game has a cover in `art/covers/` and a gameplay screenshot in `shots/`. A featured game also has a short description under `feature` and a wide image in `art/`. Update the cache version and file list in `sw.js` when changing the launcher.

## Licences

No licence is granted for the games, art or code in this repo yet; ask before reusing anything. Third-party notices for bundled libraries and fonts are in [`licences/`](licences/), next to each game's own font notices (`fonts/OFL-Bungee.txt`, `tumbleverse/fonts/OFL.txt`, `nap-patch/assets/fonts/OFL-Nunito.txt`, `grokstone/fonts/OFL-Calistoga.txt`).
