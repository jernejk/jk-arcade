# Tallywell

Lift carved stones from an Australian creek and match them in a ceramic tray. Ten hand-authored levels introduce deeper stacks, sealed wells, and longer supplies at your own pace. See [RULES.md](RULES.md) for the full rules.

## Play locally

From the arcade root, run `npx serve` and open `/tallywell/` on the URL it prints. The game is a static page with native JavaScript modules. There is no build step.

| Action | Touch or mouse | Keyboard |
|---|---|---|
| Move well focus | Tap a well | Arrow keys or WASD |
| Lift or place | Tap the source, then tap a destination | Enter or Space |
| Cancel the lift | Tap the selected well again | Esc |
| Seat the next wave | Pour | P |
| Reverse the last turn | Undo | Z or Ctrl+Z |
| Reset this level | Restart | R |
| Toggle audio | Sound button | M |

Tab moves between the tray and other controls. Tallywell honours the system reduced-motion setting. The browser stores campaign unlocks, the last level, and the mute preference under `jk-arcade:tallywell:v1`. A reload starts a fresh tray at the saved level. After a new clear, that means the next level where available.

## Tests

```sh
cd tallywell && npm test
```

The dependency-free Node suite checks moves, pairs, pour order, sealed wells, win and stuck states, and undo. It also checks the stone counts and plays a legal winning sequence for each of the ten levels.

## Originality

Tallywell is an original take on top-of-stack pair sorting, inspired by the public mechanic of Pocket Sort. Tallywell's level layouts, palette, carved marks, tray, artwork, text, and synthesized chimes were created for this game. It uses system fonts.
