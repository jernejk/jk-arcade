# Clinkwell

Coins drop from a hopper into a riveted well. Every pad strike pays clinks. Two of a kind become a heavier tier, more bumpers open, and clearing the goal changes the well's shape.

Four modes share the cabinet. **Moon Mint** is pinball. **Mint Trials** offers six-drop challenges. **Classic** keeps up to 50 coins on the board for good and merges them slowly on its own. **Continuous** fires coins from the hopper and carries the wallet between wells. See `DESIGN.md`.

No accounts, ads, or real-money shop. Progress stays in this browser. Classic uses `clinkwell-save-classic`, Continuous uses `clinkwell-save`, and completed trials and coin selection use `clinkwell-mint-v1`. Trick shots keep personal bests in `clinkwell-tricks-v1`.

## Moon Mint

For pinball, open [Moon Mint](pinball.html). Use **Lift** (L) once per drop to send every live coin up and inwards. Keep it for a drain rescue or use it in multiball. The sun still needs a return from a fully charged flipper.

Switching tables, pausing and leaving save the active coins. Reloading holds them still until you press Resume or a flipper. Each table has its own active save, with a single rolling daily slot. Restart clears the run and keeps the high score.

## Try Mint Trials

Choose **Mint Trials → Sun Harbour**. Drag across the glass to put the dotted line just off the edge of a gold seal. Drop the coin, then tap the left or right half of the glass to kick up in that direction. Aim for new pegs and time the moving cup for 300 points. After three drops, choose a second kick per coin or a wider cup. Six drops finish the trial.

Each table awards a star for lighting every seal, one for points and one for catches. Collect stars across attempts to unlock different coins. A crown needs all three in the same attempt. Daily mint uses the UTC date and the standard Sun coin. You can retry it offline.

Use **← / →** to aim or kick, **Space** to drop, **M** for sound and **Esc** to pause. Use Tab and Enter for menus. The question mark explains scoring. Leaving an unfinished trial discards its six-drop session.

### Trick shots

Open **Mint Trials → Trick shots → Sun Skip**. Drag until the dots skim the right edge of seal 1, then drop. A single Sun coin lights the seals in order for bronze. Catch it for silver, or hit the gold stripe in the centre for gold. Retry immediately or change the aim one notch with an arrow. All six shots are open, with a different one marked Today each UTC day.

In flight, tap either side to kick once. For more control, tap **Focus** or press Space. The coin stops and both kick paths appear. Adjust the moment with **Earlier / Later** or **↑ / ↓**, then kick with **← / →** or resume with Space. The blue line follows your best shot. **Replay** repeats it, including the kick. Practice never changes your stars, coin selection or daily record.

## Play

From the arcade repository root:

```sh
npx serve
```

Open `/clinkwell/`. The game is static files and does not need a build.

| Action | Touch | Keyboard |
| --- | --- | --- |
| Add Pad, Add Coin, Merge (Continuous) or Hopper (Classic) | Bottom buttons | 1, 2, 3 |
| Nudge coins (Classic) | Tap the pit | — |
| Mute | Speaker | M |
| Settings, temper, reset | Wrench | Esc closes |
| Next well | Banner button | N |

The cabinet is portrait-first, including narrow phones. On a wide screen it sits in the middle of the bay.

## Tests

```sh
node --test
```

`npm test` runs the same command. The checks cover tier pay, upgrade prices, merge rules, goal math, save and load, tunnelling, coin collisions, campaign simulations, trial trajectories, boosts, collection saves and a perfect route on all six tables. They need only Node.

Run `node --test test/trials.test.js` for the Mint checks alone. They include a simulated crown on every UTC date in 2026 and 2027 using the Sun coin and keyboard aim positions.

Run `node tools/browser.mjs` with Node 24, Chrome and Playwright to test touch, keyboard, reduced motion, offline reloads, old campaign saves and resetting one mode. Set `PLAYWRIGHT_PATH` to the absolute Playwright package directory if needed. The test serves this checkout on a temporary loopback port and uses an isolated browser context.

Run `node --test test/tricks.test.js` for fast route, Focus, medal and ghost checks. With Playwright and its Chromium and WebKit browsers already available, `node tools/trick-browser.mjs` exercises both engines in sequence. Pass `chromium` or `webkit` to run one. Set `MINT_EVIDENCE` to a directory to capture the viewport checks, screenshots and replay timings.
