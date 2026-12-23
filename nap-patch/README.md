# Nap Patch

Everybody wants a patch to themselves. Find where all of them can sleep.

[Play](https://jernejk.github.io/jk-arcade/nap-patch/) · [Tonight’s quilt](https://jernejk.github.io/jk-arcade/nap-patch/#tonight) · [Trailer](https://jernejk.github.io/jk-arcade/videos/nap-patch.mp4) · [Version 1](https://jernejk.github.io/jk-arcade/nap-patch/v1/)

## The rules

One sleeper in every row, every column and every patch. No two touch, not even at the corners. Tap a square to sew a cross, tap it again to call somebody to bed, drag to sew a whole row or to carry a sleeper. Arrows, Space, Enter, Z and H do the same on a keyboard.

Rooms add one thing at a time:

| Room | What’s new |
| --- | --- |
| The Airing Cupboard | Just sleepers |
| The Kitchen | Somebody is asleep already |
| The Bay Window | A goldfish bowl counts the sleepers around it |
| The Kitchen Garden | Nobody sleeps next to a cucumber |
| The Hallway | Some of them must be in boxes |
| The Attic | Some patches take two |
| The Library, the Harbour, the Rooftops | Harder quilts, then goldfish and boxes again |
| The Moon | Everything at once, in pairs |

Each quilt is one patch of the room’s picture. Twelve quilts finish it. You get a moon for finishing, one if nobody woke up and one if you used no hints. Moons, nights and quilts bring new friends.

## The friends

Thirty-two in all. A koala, an otter, a wombat, a ginger cat, a quokka and a corgi are there from the start. The others move in as you sew: a penguin and a platypus soon, a Tasmanian devil, a bilby, a numbat and a kookaburra later, and four who only come for something special. Eight of them are cats. Everybody has a name, a line about their sleep and a voice of their own.

**Tonight** is one quilt a night, the same for everybody, and any night you missed can still be played. **Candle** is a race: small quilts one after the other, and everybody you tuck in keeps the flame alive a little longer.

## How it’s made

Plain ES modules, no build step. Serve the folder or the repository and open it.

| File | What it does |
| --- | --- |
| `rules.js` | The rules, a solver that reasons like a player, hints. No drawing |
| `quilt.js` | Draws the quilt in WebGL: fabric, padding, seams, light, taken squares |
| `scene.js` | Sleepers, props, the room, sparks and thread, in one place |
| `play.js` | Taps, drags, keys, undo, hints and the end of a quilt |
| `main.js` | The rooms, tonight, the candle and the way between them |
| `sheets.js`, `words.js` | Dialogs and everything the game says |
| `sounds.js` | Effects, a voice for everybody, and a lullaby that gains a part with every sleeper |
| `cast.js`, `nights.js`, `save.js`, `layout.js` | The sleepers and rooms, the calendar, the save, where things go. The code says “cat” for all of them |
| `kit/` | Shared by the remade games. The originals are in [`../kit`](../kit/README.md) |

`node tools/forge.mjs` makes `levels.json`: 120 quilts for the rooms, 364 nights and 180 for the candle. Every quilt has one answer, and the solver has to reach it by steps the hints can explain. The effort of those steps sets the difficulty. Mondays are gentle and Sundays are long.

The animals, fabrics and rooms were painted with Codex image generation, then cut out and matched in colour. Every sound and every note is a recording under CC0, listed in [`sounds/SOURCES.md`](sounds/SOURCES.md).

## Checks

```sh
node --test test/layout.test.mjs test/rules.test.mjs
ARCADE_MODULES=/path/to/node_modules node --test test/play.test.mjs
```

The first line proves every quilt and tries the layout on fifteen screens. The second plays the game with taps, drags and keys in Chromium and WebKit, folds the phone in the middle of a drag, breaks the save and goes offline.
