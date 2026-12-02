# Clinkwell

Coins drop from a hopper into a riveted well. Every pad strike pays clinks. Two of a kind become a heavier tier, more bumpers open, and clearing the goal changes the well's shape.

Two modes, picked on the title screen. **Classic** (the default) keeps up to 50 coins on the board for good and merges them slowly on its own. **Continuous** fires coins from the hopper and carries the wallet between wells. See `DESIGN.md`.

No accounts, ads, or real-money shop. Progress stays in this browser: `clinkwell-save-classic` for Classic, `clinkwell-save` for Continuous.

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

`npm test` runs the same command. The checks cover tier pay, upgrade prices, merge rules, goal math, save and load, tunnelling, coin collisions, and a short run in every well. They need only Node.
