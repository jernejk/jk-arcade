---
name: jk-arcade
description: Build, change or review a game in JK's Arcade (the jk-arcade repository with Coinworks, Tideline, Clinkwell, Vector Tide and the rest) for its target phones, the iPhone Duo and the iPhone 18 Pro. Use for any JK Arcade game, layout, control, dialog, phone screenshot or release.
---

# JK’s Arcade on its target phones

The targets are the **iPhone Duo** and the **iPhone 18 Pro**, in Safari and from the Home Screen. Read [AGENTS.md](../../../AGENTS.md) at the repository root for the release rules. Run the commands below from that root.

## What the phones do

[`test/devices.mjs`](../../../test/devices.mjs) has every size and safe area. These are the parts that catch games out:

- Safari keeps its own controls outside the page, so the safe-area insets are zero. From the Home Screen a page with `viewport-fit=cover` gets the whole display and has to stay clear of the insets itself.
- On the Duo those insets are lopsided. An 84 px status column runs down one side, and it can change sides when the phone turns.
- The Duo folds down the middle of its open screen, 951 px wide on its side.
- Folding, unfolding and turning resize the page while it runs. A half turn swaps the insets without a resize event.
- After a turn or an app switch, a Home Screen page can come back 82 px short ([WebKit bug 313800](https://bugs.webkit.org/show_bug.cgi?id=313800)).
- Safari 27.1 keeps Viewport Segments and Device Posture behind feature flags. Work from the size of the page.

## Rules

1. Handle each edge on its own. Never mirror the left inset to the right or centre on the whole width.
2. Give a modal `<dialog>` the insets too. It is placed against the display, not inside the padded page.
3. Make everything you tap at least 44 × 44 px. Keep text at 11 px or more, measured on the screen.
4. Use the space. On its side, put the board next to the controls and let both grow until they fill the safe area.
5. On an open Duo on its side, put the gap between board and controls on the fold. Keep anything you tap about 24 px clear of the middle.
6. Lay out from a measured box that sits inside the insets, and watch it with a `ResizeObserver`. Don’t check the device name.
7. A fold must not reload the page or lose the run, a held finger or an open dialog.
8. Try the longest text the game can show, such as late-game prices. Layouts that fit at the start often spill later.
9. Let the main button of a long dialog show without scrolling, or at least peek in at the edge. A card that sticks to the edge must not hide what is behind it.

## Check

```sh
node test/device-shots.mjs coinworks/
node test/device-shots.mjs coinworks/ --tap '#pause' --storage save.json --only duo-app
```

The tool takes a picture of every pose and joins them in `sheet.png` with the insets in red. It lists controls that are out of reach, too small or partly covered, text that is too small, and taps that landed on something else. Then look at the pictures at full size, because the sheet hides small faults. The list can’t see crowded text, a button you have to scroll for, anything drawn on a canvas or a dull layout. Check the first visit, the middle of a game, the return after a break, each dialog and the ending.

It needs `ARCADE_MODULES`, a `node_modules` folder with Playwright, plus its WebKit. On JK’s Mac mini, `. ../coinworks-build/env.sh` sets that up.

In a game’s browser test, use `TARGETS`, `serveInsets` and `setPose` from `test/devices.mjs`. [`coinworks/test/play.test.mjs`](../../../coinworks/test/play.test.mjs) checks reach on every pose and unfolds the phone with a finger on the button.

This is a desktop browser engine at a phone’s size, not Mobile Safari. Say so when you hand over. Use a simulator or a real phone when you have one. If you measure a pose marked `estimate`, put the real numbers in `test/devices.mjs`.
