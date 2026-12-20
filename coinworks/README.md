# Coinworks

[Play in JK’s Arcade](https://jernejk.github.io/jk-arcade/coinworks/) · [See the machine in action](../shots/coinworks.webp)

Tap the machine or **Drop coin** eight times. Let the starter pile fall through the grinders, then spend your first 20 gold on **Auto drop**. Try to earn the first stamp with just those eight taps.

## Building the factory

- Auto drop starts at one coin every two seconds. Upgrade it to reach 20 coins per second. **Coin value** raises the value of new coins and **Multi-drop** increases the number released by each tap.
- Upgrade a shelf to move coins faster and add a bonus the first time a coin lands there. That upgrade stays with the floor when the next layout arrives.
- Every 20 taps sends ten blue coins into the machine. Blue coins pay triple and red coins pay eight times as much. Hit a moving star to change a gold coin to blue or a blue one to red.
- The stage meter counts coins ground. Spend gold freely. Tap the meter to choose a stamp. There are 12 stamps to earn and the layouts repeat with higher goals after Crown Foundry.
- At Stage 4, tap the robot to turn on **Auto-buy**. Every four seconds the mechanic checks whether you can afford the cheapest upgrade. You can switch it off at any time.

| Key | Action |
| --- | --- |
| Space | Drop coins |
| 1, 2, 3 | Buy Auto drop, Coin value or Multi-drop |
| 4, 5, 6 | Upgrade the top, middle or bottom floor |
| M | Toggle sound |
| Esc or P | Pause or resume |

## Saves and offline play

The game has no ads, purchases or accounts. It saves the factory and moving coins in this browser under `jk.coinworks.v1`. In the pause menu, **Start over** asks for confirmation and clears only this factory. Sound preferences carry over.

Once the first online visit finishes caching, you can play offline. Auto drop earns up to two hours of ordinary gold while you’re away. Stages and automatic purchases wait until you’re playing again.

## Development

Serve the repository root with `npx serve .` and open `/coinworks/`. The game uses native JavaScript modules, Canvas and Web Audio. `mill.mjs` runs the simulation in 1/120 second steps. `game.mjs` handles controls and saves. `art.mjs`, `room.mjs` and `view.mjs` draw the factory and effects. The skyline, lettering, robot, glove, upgrade icons and Arcade cover use original generated artwork. [Lilita One](../kitebell/fonts/OFL-lilita-one.txt) and [Rubik](../kitebell/fonts/OFL-rubik.txt) are served locally.

Run the checks from the repository root with Node 24. The browser tests use `ARCADE_MODULES` as described in the [launcher instructions](../README.md#launcher-checks). Install Chromium and WebKit for Playwright, or select one with `ARCADE_BROWSER=chromium` or `ARCADE_BROWSER=webkit`.

```sh
node --test coinworks/test/mill.test.mjs
node --test coinworks/test/play.test.mjs
node --test test/catalog.test.mjs
node test/tap-guard.cjs --check
```

Update the asset list and cache version in `coinworks/sw.js` for game releases. If you change the listing, cover or screenshot, also bump the launcher cache in the root `sw.js`.
