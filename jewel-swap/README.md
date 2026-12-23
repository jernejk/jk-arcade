# Jewel Swap

Match three, and every jewel flies home into the brooch you are making.

[Play](https://jernejk.github.io/jk-arcade/jewel-swap/) · [Today’s piece](https://jernejk.github.io/jk-arcade/jewel-swap/#today) · [Closing time](https://jernejk.github.io/jk-arcade/jewel-swap/#rush) · [Trailer](https://jernejk.github.io/jk-arcade/videos/jewel-swap.mp4) · [Version 1](https://jernejk.github.io/jk-arcade/jewel-swap/v1/)

## The rules

Swap two neighbours to line up three or more of the same jewel. Drag one, flick it, or tap both. Each jewel you match goes to an empty socket of its own colour. Once a colour is complete it leaves the tray, so there are fewer colours to match, and the end of a piece comes down in one long avalanche.

| Line up | You get | Matched, it takes |
| --- | --- | --- |
| Four in a line | A flare | Its whole row or column, whichever way your finger went |
| A square | A moth | The jewel you need most, and its neighbours |
| An L or a T | A burst | Everything around it |
| Five in a line | A prism | Every jewel of the colour you swap it with |

Swap two of these with each other for something bigger. There are ten pairs.

You can’t lose a piece. Fewer moves earn more sparkles, up to three, and sparkles buy other metals for the gold. The collections add one thing at a time:

| Collection | What’s new |
| --- | --- |
| The Garden | Just jewels |
| Wings | Trays of every shape |
| The Deep | Pearls match nothing. Bring them down to the rim |
| Frost in the Orchard | Frozen jewels have to be matched twice |
| The Aviary | All seven jewels at once |
| The Toy Box | The tray tips over every few moves |
| The Night Sky | Pearls in odd trays |
| The Deep Wood | Geodes crack open for three jewels you need |
| The Masquerade | Some jewels change with every swap |
| Legends | Everything at once |

Eight finished pieces open the next collection. There are 120 in all.

**Today** is one piece a day, the same for everybody, with a twist for each weekday. Any day you missed can still be made. **Closing time** is a race: the shop shuts in ninety seconds, and each small piece you finish buys twelve more.

## How it’s made

Plain ES modules, no build step. Serve the folder or the repository and open it.

| File | What it does |
| --- | --- |
| `rules.js` | The tray: matches, specials, falling, tipping. No drawing, no clock. The same swaps always give the same game |
| `pieces.js`, `pieces.json` | The collections, and every stone of the 120 brooches |
| `days.js`, `days.json` | A new rosette for every day, and its marks |
| `jewels.js` | Cuts the seven jewels as real solids and traces light through them in a shader |
| `gold.js` | Casts the gold for a brooch: a height map with a claw for every stone, lit with the same room |
| `bench.js`, `fx.js`, `scene.js` | Velvet, brass, beams, sparks, and the one canvas they share |
| `show.js`, `play.js` | What the rules say, as motion, and what your finger says, as swaps |
| `cabinet.js`, `main.js`, `sheets.js` | The cabinet, the way between places, dialogs |
| `sounds.js` | Effects in the key of the music, and a band that gains a player with every colour |
| `save.js`, `layout.js` | The save, and where everything goes on any screen |
| `kit/` | Shared by the remade games. The originals are in [`../kit`](../kit/README.md) |

`node tools/forge.mjs --pack --par` fills a drawing with stones and lets two simulated players make each piece 32 times. What the sharp one needs sets the mark for three sparkles, and what the other one needs sets it for two. `node tools/days.mjs` does the same for the days.

The drawings under the stones were painted with Codex image generation. Every sound and every note is a recording under CC0, listed in [`sounds/SOURCES.md`](sounds/SOURCES.md).

## Checks

```sh
node --test test/layout.test.mjs test/rules.test.mjs
ARCADE_MODULES=/path/to/node_modules node --test test/play.test.mjs
```

The first line finishes all 120 pieces with a sharp player and a careless one, replays unfinished ones, and tries the layout on twenty-one screens. The second plays in Chromium and WebKit with drags, flicks, taps and keys, folds the phone with a jewel in hand, opens two windows, loses the graphics card, breaks the save and goes offline.
