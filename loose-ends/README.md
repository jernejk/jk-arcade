# Loose Ends

Somebody has wound every cord in the house around the china. Take them off in the right order.

[Play](https://jernejk.github.io/jk-arcade/loose-ends/) · [Today’s knot](https://jernejk.github.io/jk-arcade/loose-ends/#today) · [Trailer](https://jernejk.github.io/jk-arcade/videos/loose-ends.mp4) · [Version 1](https://jernejk.github.io/jk-arcade/loose-ends/v1/)

## The rules

Tap a cord and it slides off the way its arrow points, as long as its way to the edge is clear. It winds onto a spool of its own colour. Three cords fill a spool, and the next one in line rolls up. A cord that no spool wants waits on a peg, and there are only a few of those. With every peg taken, only a cord with a spool waiting can go.

Drag to turn the figure, pinch to come closer, hold a cord to see its way out. On a keyboard the arrows turn, N picks the next cord that can go, Enter pulls it, Z goes back and H gives a hint.

Shelves add one thing at a time:

| Shelf | What’s new |
| --- | --- |
| The kitchen | Just cords, spools and pegs |
| The farm | A bow ties two cords, and they go together |
| The town | Cords go round a gold edge instead of slipping off |
| The sea | A locked cord waits for the one with its key |
| The garden | A thick cord takes two places on a spool |
| The toy box | Everything at once |

Each of the 36 figures comes loose, tight and knotted. A loose one forgives a lot. A tight one wants a look at the pegs first. In a knotted one, pulling whatever is free ends in a corner nearly every time. You get a button for undoing it, one if you asked for no hints and one if you never went back. Buttons bring new sets of cords.

**Today** is one knot a day, the same for everybody, harder towards Sunday, and any day you missed can still be played. **The basket** is endless: one figure after another, no hints, and ten steps back for all of them.

## How it’s made

Plain ES modules and WebGL, no build step. Serve the folder or the repository and open it.

| File | What it does |
| --- | --- |
| `rules.js` | Bodies made of boxes, cords on their faces, spools and pegs. No drawing |
| `solver.js`, `guide.js` | Finds a way out, and thinks about hints in small slices while the game goes on |
| `bodies.js`, `figure.js`, `level.js` | The 36 figures, their glazes, and how a knot is written down |
| `mesh.js`, `stage.js`, `flight.js` | Glazed china, braided rope, light and shadow, and the way a cord takes through the air |
| `show.js`, `rack.js`, `charms.js` | What is to be seen of a knot: cords, spools, pegs, bows, locks and gold edges |
| `play.js` | Taps, drags, keys, hints and going back |
| `main.js`, `cabinet.js`, `sheets.js` | The shelves, today, the basket, dialogs and the way between them |
| `sounds.js` | Effects, and a string band that gains a player as the cords come off |
| `days.js`, `save.js`, `layout.js`, `ropes.js` | The calendar, the save, where things go, the sets of cords |
| `kit/` | Shared by the remade games. The originals are in [`../kit`](../kit/README.md) |

`node tools/forge.mjs` makes `knots.json` and `days.json`: 108 knots for the shelves and a year of days. It winds a figure, lets players of different patience loose on it and keeps what is as hard as it should be: a careless one, one who looks at the pegs and one who thinks ahead. The solver proves that every knot comes undone.

`node tools/bake.mjs` photographs the game’s own figures for the shelves, icons and covers. Every sound and every note is a recording under CC0, listed in [`sounds/SOURCES.md`](sounds/SOURCES.md).

## Checks

```sh
node --test test/layout.test.mjs test/rules.test.mjs
ARCADE_MODULES=/path/to/node_modules node --test test/play.test.mjs
```

The first line undoes every knot of the shelves and the year and tries the layout on fifteen screens. The second plays the game with taps, drags and keys in Chromium and WebKit, folds the phone in the middle of a drag, takes the graphics card away, opens a second window, breaks the save and goes offline.
