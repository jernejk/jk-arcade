# Coinworks

[Play in JK’s Arcade](https://jernejk.github.io/jk-arcade/coinworks/) · [See the machine in action](../shots/coinworks.webp)

Hold the big orange button and coins fuse in the press. Let go as the bell rings for a perfect strike. Grind enough gold and the factory moves up a stage. Sooner or later a vault leaks faster than you can fill it. Melt the factory down, spend the ingots on permanent boosts and start again stronger.

## One run

- The hopper holds eight coins and refills one a second. Eight coins struck together are worth twice as much as eight dropped one by one, and a perfect strike adds at least half again. Five perfect strikes bring a coin shower.
- **Auto drop** starts at one coin every two seconds. **Coin value** and the three floors double their bonus at every tenth level. **Press power** lifts the coins you drop by hand. Hold a price to keep buying.
- Capsules arrive three times in every five stages. Each offers a choice of gadgets. You have four brackets, so decide what to build around. A repeat raises a gadget’s level, up to five.
- Every fifth stage is a vault. Its meter drains in proportion to how full it is, so a weak factory can run all night and never fill one. Vaults pay ingots, doubled the first time you open each one.

## Melting down

Melting the factory sends you back to Stage 1. Gold, upgrades and gadgets go. Ingots, stamps, the workshop and one gadget stay.

- The workshop sells 16 permanent boosts, including a second coin in every drop, a stronger alloy, a deeper hopper, extra brackets and a mechanic who buys upgrades for you.
- Stamps unlock as you climb. The one you choose is struck into every coin of the next run and changes how it plays.
- The Royal Mint waits at Stage 100. The stages carry on after it.

A first factory slows to a crawl around Stage 25. Simulated players who melt down when they get stuck open the Royal Mint after about 8 to 14 hours of play, spread over 25 to 45 runs.

| Key | Action |
| --- | --- |
| Space | Hold to load, let go to strike |
| 1, 2, 3 | Buy Auto drop, Coin value or Press power |
| 4, 5, 6 | Upgrade the top, middle or bottom floor |
| C | Open a capsule or see your gadgets |
| W | Open the workshop |
| M | Toggle sound |
| Esc or P | Pause or resume |

## Saves and offline play

The game has no ads, purchases or accounts. It saves the factory and moving coins in this browser under `jk.coinworks.v2`. In the pause menu, **Start over** asks for confirmation and clears only this game.

A factory from the first edition becomes ingots, one for each stage and two on top, up to 20. Its save under `jk.coinworks.v1` is read once and left alone.

Once the first online visit finishes caching, you can play offline. Auto drop earns gold for up to two hours while you’re away, or a full day with every Night shift boost. Stages and purchases wait until you’re back.

## Development

Serve the repository root with `npx serve .` and open `/coinworks/`. The game uses native JavaScript modules, Canvas and Web Audio.

| File | What it does |
| --- | --- |
| `economy.mjs` | Every price, goal, gadget, stamp and workshop boost |
| `mill.mjs` | The simulation, in steps of 1/120 second, and the save format |
| `game.mjs` | Controls, saves, tips and the clock |
| `panels.mjs` | Dialogs |
| `view.mjs`, `room.mjs`, `art.mjs` | The factory, its rooms and its coins |
| `sound.mjs` | Sound effects, all synthesised |

The skyline, lettering, glove, icons and Arcade cover use original generated artwork. [Lilita One](../kitebell/fonts/OFL-lilita-one.txt) and [Rubik](../kitebell/fonts/OFL-rubik.txt) are served locally.

Run the checks from the repository root with Node 24. The browser tests use `ARCADE_MODULES` as described in the [launcher instructions](../README.md#launcher-checks). Install Chromium and WebKit for Playwright, or select one with `ARCADE_BROWSER=chromium` or `ARCADE_BROWSER=webkit`.

```sh
node --test coinworks/test/mill.test.mjs
node --test coinworks/test/pace.test.mjs
node --test coinworks/test/play.test.mjs
node --test test/catalog.test.mjs
node test/tap-guard.cjs --check
```

`play.test.mjs` runs the game on every pose of an [iPhone Duo and an iPhone 18 Pro](../README.md#target-phones), and folds the phone while the press is held. To see them, run `node test/device-shots.mjs coinworks/`.

`pace.test.mjs` plays whole careers on expected income. Run it after touching a number in `economy.mjs`. It fails if a first factory can finish on its own, if melting down stops paying off or if new vaults drift too far apart.

Update the asset list and cache version in `coinworks/sw.js` for game releases. If you change the listing, cover or screenshot, also bump the launcher cache in the root `sw.js`.
