# Clinkwell

Coins drop from a hopper into a riveted well. Every pad strike pays clinks. Two of a kind become a heavier tier, more bumpers open, and clearing the goal changes the well's shape.

Three modes share the cabinet. **Mint Trials** is the hands-on challenge. **Classic** keeps up to 50 coins on the board for good and merges them slowly on its own. **Continuous** fires coins from the hopper and carries the wallet between wells. See `DESIGN.md`.

No accounts, ads, or real-money shop. Progress stays in this browser: `clinkwell-save-classic` for Classic, `clinkwell-save` for Continuous, and `clinkwell-mint-v1` for completed trials and coin selection.

## Try Mint Trials

Choose **Mint Trials → Sun Harbour**. Drag across the glass to put the dotted line just off the edge of a gold seal. Drop the coin, then tap the left or right half of the glass to kick up in that direction. Aim for new pegs and time the moving cup for 300 points. After three drops, choose a second kick per coin or a wider cup. Six drops finish the trial.

Each table awards a star for lighting every seal, one for points and one for catches. Collect stars across attempts to unlock different coins. A crown needs all three in the same attempt. Daily mint uses the UTC date and the standard Sun coin. You can retry it offline.

Use **← / →** to aim or kick, **Space** to drop, **M** for sound and **Esc** to pause. Use Tab and Enter for menus. The question mark explains scoring. Leaving an unfinished trial discards its six-drop session.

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
