# Grokstone

Bring down the red banner while the teal one stays standing. The diamonds show which stones hold it up. The shields mark your own supports. Each bar measures the strength left in those supports.

## Take a turn

Tap a stone, compare crews and press Fire. You can also drag and release. Slide back to where you started to cancel. The outline shows what the shot will hit first. The readout estimates the direct effect. Splashes, falling blocks and loose pieces can change the result.

The captain commits to a reply before you aim. A red mark shows where it should land. Patch marks a repair with a green cross. An entire stone lost before the repair stays gone.

From the second keep you have a pennant. Spend it on **Boost** for 110 extra damage on impact or **Guard** to block a shot. Tap an order again to cancel before firing. A direct hit on the bell earns another pennant and makes the captain skip the marked reply. If the wall collapses under a bell before you hit it, that chance is gone.

| Input | Action |
| --- | --- |
| Q / E | Cycle between marked supports and the bell |
| Left / Right or A / D | Adjust angle |
| Up / Down or W / S | Adjust power |
| 1–4 | Pick Ida, Puck, Sable or Bram |
| B / G | Toggle Boost or Guard |
| Space / Enter | Fire, or activate a focused button |
| M | Mute or restore sound |
| Esc | Pause or resume |
| R then Enter | Retry the keep |

## Pick a route

- **Campaign** has eight handmade sieges and 32 seeded rematches. Win within par and meet the star condition for three stars. Each new clear pays rubble. The first two pay eight and twelve, enough to hire Puck and Sable. If you spent the rubble on better walls, the specialist you need for an early star joins as a guest. A hire stays available across the eight opening sieges.
- **Today's keep** lends Ida and one other crew. A fresh win today pays eight rubble once. Dated links reopen old puzzles.
- **Bell Road** changes each Monday. Bring two pennants across three different walls. After a win, keep your specialist and take a pennant, or swap specialists and carry only what you saved. Choosing the next crew saves your checkpoint. Retry begins the current keep with the same supplies. Fewest total shots wins, then most stars.
- **Shared keeps** reopen from `#s=<base36 seed>`, `#l=<number>`, `#daily` and `#daily=YYYY-MM-DD`.

Progress, hired crews, best results, audio and motion preferences still use `grokstone-v1`. Older saves work without a weekly record. Turns stay intact during resize. The weekly checkpoint stores the crew, pennants and total at the start of the next stop.

**Pause** shows the last four completed turns. Each completed turn puts one bookmark on the title screen, stored separately as `grokstone-turn-v1`. Choose **Resume** to return to that table, even offline. Leaving during a collapse returns you to the last settled turn. Playing a full turn in a different keep replaces the bookmark. Bell Road bookmarks expire with their weekly route. Dated keeps keep their original date.

## Run and check

Serve this directory or the arcade root over localhost or HTTPS. The page has no build step. The service worker saves the game after the first online visit. Update its cache version and list whenever the shipped files change. The game has no external runtime requests.

With Node 24 in this folder, run the following commands.

```sh
npm ci
npx playwright-core install chromium webkit
npm test
```

The Chromium suite can also use Google Chrome or an executable selected with `GROKSTONE_CHROME`. The WebKit test runs when its Playwright binary is installed. `node --test test/logic.test.js test/physics.test.js test/duel.test.js` runs the rules, Matter playthroughs, generated bell checks and save tests without a browser.

- `logic.js` owns layouts, aiming, the yard, saves and existing links.
- `duel.js` owns rival plans, orders and star conditions. `road.js` builds the weekly route and its two supply choices.
- `physics.js` handles contact, damage, structural release and settlement using the vendored Matter library.
- `main.js` coordinates turns, input and the table. `illustration.js` paints the scenery, captain portraits and pieces. `audio.js` synthesizes the effects locally.

The keeps, cast, illustrations and sound are original. See [Matter's licence](vendor/LICENSE) and [Calistoga's font licence](fonts/OFL-Calistoga.txt).
