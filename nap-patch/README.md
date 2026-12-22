# Nap Patch

Every cat wants a patch to itself. Find where all of them can sleep.

[Play](https://jernejk.github.io/jk-arcade/nap-patch/) · [Tonight’s quilt](https://jernejk.github.io/jk-arcade/nap-patch/#tonight) · [Trailer](https://jernejk.github.io/jk-arcade/videos/nap-patch.mp4) · [Version 1](https://jernejk.github.io/jk-arcade/nap-patch/v1/)

## The rules

One cat in every row, every column and every patch. No two cats touch, not even at the corners. Tap a square to sew a cross, tap it again to call a cat, drag to sew a whole row or to carry a cat. Arrows, Space, Enter, Z and H do the same on a keyboard.

Rooms add one thing at a time:

| Room | What’s new |
| --- | --- |
| The Airing Cupboard | Just cats |
| The Kitchen | Somebody is asleep already |
| The Bay Window | A goldfish bowl counts the cats around it |
| The Kitchen Garden | No cat sleeps next to a cucumber |
| The Hallway | Some of the cats must be in boxes |
| The Attic | Some patches take two |
| The Library, the Harbour, the Rooftops | Harder quilts, then goldfish and boxes again |
| The Moon | Everything at once, in pairs |

Each quilt is one patch of the room’s picture. Twelve quilts finish it. You get a moon for finishing, one if nobody woke up and one if you used no hints. Moons, nights and quilts bring new cats, twenty in all.

**Tonight** is one quilt a night, the same for everybody, and any night you missed can still be played. **Candle** is a race: small quilts one after the other, and every cat you tuck in keeps the flame alive a little longer.

## How it’s made

Plain ES modules, no build step. Serve the folder or the repository and open it.

| File | What it does |
| --- | --- |
| `rules.js` | The rules, a solver that reasons like a player, hints. No drawing |
| `quilt.js` | Draws the quilt in WebGL: fabric, padding, seams, light, taken squares |
| `scene.js` | Cats, props, the room, sparks and thread, in one place |
| `play.js` | Taps, drags, keys, undo, hints and the end of a quilt |
| `main.js` | The rooms, tonight, the candle and the way between them |
| `sheets.js`, `words.js` | Dialogs and everything the game says |
| `sounds.js` | Effects, and a lullaby that gains a part with every cat |
| `cast.js`, `nights.js`, `save.js`, `layout.js` | The cats and rooms, the calendar, the save, where things go |
| `kit/` | Shared by the remade games. The originals are in [`../kit`](../kit/README.md) |

`node tools/forge.mjs` makes `levels.json`: 120 quilts for the rooms, 364 nights and 180 for the candle. Every quilt has one answer, and the solver has to reach it by steps the hints can explain. The effort of those steps sets the difficulty. Mondays are gentle and Sundays are long.

The cats, fabrics and rooms were painted with Codex image generation, then cut out and matched in colour. Every sound and every note is a recording under CC0, listed in [`sounds/SOURCES.md`](sounds/SOURCES.md).

## Checks

```sh
node --test test/layout.test.mjs test/rules.test.mjs
ARCADE_MODULES=/path/to/node_modules node --test test/play.test.mjs
```

The first line proves every quilt and tries the layout on fifteen screens. The second plays the game with taps, drags and keys in Chromium and WebKit, folds the phone in the middle of a drag, breaks the save and goes offline.
